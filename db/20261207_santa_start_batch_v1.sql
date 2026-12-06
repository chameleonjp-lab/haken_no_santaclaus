-- Owner-applied after all existing Santa migrations; new admission stays off.
begin;

create table santa_records_private.start_batch_control_v1 (
 singleton boolean primary key default true check (singleton),
 accepting boolean not null default false,
 first_day date,
 minute_at timestamptz,
 used integer not null default 0 check (used between 0 and 120)
);
insert into santa_records_private.start_batch_control_v1(singleton) values (true);

create table santa_records_private.start_batch_cursor_v1 (
 producer_id uuid not null, play_day date not null,
 accepted_through bigint not null check (accepted_through between 1 and 2147483647),
 primary key(producer_id, play_day)
);

create table santa_records_private.start_batch_ownership_v1 (
 producer_id uuid not null, play_day date not null,
 ordinal bigint not null check (ordinal between 1 and 2147483647),
 run_id uuid not null references santa_records_private.runs(run_id),
 primary key(producer_id, play_day, ordinal)
);
create table santa_records_private.start_batch_run_days_v1 (
 run_id uuid primary key references santa_records_private.runs(run_id),
 play_day date not null
);
alter table santa_records_private.start_batch_run_days_v1 enable row level security;
alter table santa_records_private.start_batch_control_v1 enable row level security;
alter table santa_records_private.start_batch_cursor_v1 enable row level security;
alter table santa_records_private.start_batch_ownership_v1 enable row level security;
revoke all on santa_records_private.start_batch_control_v1, santa_records_private.start_batch_cursor_v1,
 santa_records_private.start_batch_ownership_v1, santa_records_private.start_batch_run_days_v1
 from public, anon, authenticated, service_role;

-- A future Lab date reader may count this relation. Never add it to runs.
create view santa_records_private.start_count_days_v1 as
select coalesce(o.play_day, (r.started_at at time zone 'Asia/Tokyo')::date) as play_day, count(*) as total
from santa_records_private.runs r
left join santa_records_private.start_batch_run_days_v1 o using (run_id)
group by 1;
revoke all on santa_records_private.start_count_days_v1 from public, anon, authenticated, service_role;

create function santa_records_private.set_start_batch_v1(p_accepting boolean)
returns boolean language plpgsql set search_path='' as $fn$
begin
 if p_accepting is null or not pg_try_advisory_xact_lock(hashtextextended('santa-start-batch-v1',0)) then
  return false;
 end if;
 update santa_records_private.start_batch_control_v1
 set accepting=p_accepting,
     first_day=case when p_accepting then coalesce(first_day,(statement_timestamp() at time zone 'Asia/Tokyo')::date) else first_day end
 where singleton;
 return found;
end;
$fn$;
revoke all on function santa_records_private.set_start_batch_v1(boolean) from public, anon, authenticated, service_role;

create function public.santa_record_start_batch_v1(p_producer_id uuid,p_play_day date,p_from bigint,p_runs jsonb)
returns jsonb language plpgsql security definer set search_path='' set lock_timeout='100ms' as $fn$
declare
 v_today date := (statement_timestamp() at time zone 'Asia/Tokyo')::date;
 v_uuid constant text := '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$';
 v_control santa_records_private.start_batch_control_v1;
 v_n integer;
 v_position bigint;
 v_cursor bigint := 0;
 v_row record;
 v_id uuid;
 v_old uuid;
 v_rule text;
 v_scenario text;
 v_rental text;
 v_minute timestamptz;
 v_used integer;
 v_new integer := 0;
begin
 if p_producer_id is null or p_producer_id::text !~ v_uuid or p_play_day is null
    or not isfinite(p_play_day) or p_from is null or p_from not between 1 and 2147483647
    or jsonb_typeof(p_runs) is distinct from 'array' or octet_length(p_runs::text)>12000 then
  return jsonb_build_object('status','invalid','reason','invalid_input');
 end if;
 v_n := jsonb_array_length(p_runs);
 if v_n not between 1 and 30 or p_from + v_n - 1 > 2147483647 then
  return jsonb_build_object('status','invalid','reason','size_or_cursor');
 end if;
 -- Validate the whole submitted chunk before any writes. A malformed record
 -- can be identified explicitly; the client must preserve the other records.
 for v_row in select value,ordinality from jsonb_array_elements(p_runs) with ordinality loop
  if jsonb_typeof(v_row.value) is distinct from 'object' then
   return jsonb_build_object('status','invalid','reason','invalid_receipt','ordinal',p_from+v_row.ordinality-1);
  end if;
  if (select count(*) from jsonb_object_keys(v_row.value))<>4
     or coalesce(v_row.value->>'run_id','') !~ v_uuid
     -- Snapshot the admitted v8 pair; future leaderboard rotation must not
     -- invalidate a durable v8 receipt. New rules need an additive reviewed pair.
     or (v_row.value->>'rules_version') is distinct from 'santa-manual-v8'
     or (v_row.value->>'scenario_id') is distinct from 'christmas-blocks-v7'
     or coalesce(v_row.value->>'reindeer_type','') not in ('large','medium','small') then
   return jsonb_build_object('status','invalid','reason','invalid_receipt','ordinal',p_from+v_row.ordinality-1);
  end if;
 end loop;
 if not pg_try_advisory_xact_lock(hashtextextended('santa-start-batch-v1',0)) then
  return jsonb_build_object('status','retry','retry_after_seconds',2);
 end if;
 select * into strict v_control from santa_records_private.start_batch_control_v1 where singleton;
 if not v_control.accepting then
  return jsonb_build_object('status','disabled','retry_after_seconds',300);
 end if;
 if p_play_day > v_today then
  return jsonb_build_object('status','retry','reason','future_day','retry_after_seconds',300);
 elsif p_play_day < v_control.first_day then
  return jsonb_build_object('status','invalid','reason','before_rollout');
 end if;
 select accepted_through into v_cursor from santa_records_private.start_batch_cursor_v1
 where producer_id=p_producer_id and play_day=p_play_day;
 v_cursor := coalesce(v_cursor,0);
 if p_from > v_cursor+1 then
  return jsonb_build_object('status','retry','reason','cursor_gap','accepted_through',v_cursor,'retry_after_seconds',60);
 end if;
 v_minute := greatest(date_trunc('minute',clock_timestamp()),v_control.minute_at);
 v_used := case when v_control.minute_at=v_minute then v_control.used else 0 end;
 -- This nested transaction rolls back all writes from this request if even
 -- one ID changes its immutable tuple, including a conflicting v1/finish.
 begin
  for v_row in select value,ordinality from jsonb_array_elements(p_runs) with ordinality loop
   v_position := p_from + v_row.ordinality - 1;
   v_id := (v_row.value->>'run_id')::uuid;
   v_rule := v_row.value->>'rules_version';
   v_scenario := v_row.value->>'scenario_id';
   v_rental := v_row.value->>'reindeer_type';
   if v_position<=v_cursor then
    select run_id into v_old from santa_records_private.start_batch_ownership_v1
    where producer_id=p_producer_id and play_day=p_play_day and ordinal=v_position;
    if v_old is distinct from v_id or not exists (
      select 1 from santa_records_private.runs
      where run_id=v_id and rules_version=v_rule and scenario_id=v_scenario and reindeer_type=v_rental
    ) then raise exception using errcode='PT409',message='receipt_conflict'; end if;
    continue;
   end if;
   exit when v_used+v_new >= 120;
   -- Existing PK arbitrates with legacy start and either arrival order of finish.
   -- Never change started_at or any named/result fields in an existing row.
   insert into santa_records_private.runs(run_id,rules_version,scenario_id,reindeer_type)
   values(v_id,v_rule,v_scenario,v_rental) on conflict(run_id) do nothing;
   if not exists (
    select 1 from santa_records_private.runs
    where run_id=v_id and rules_version=v_rule and scenario_id=v_scenario and reindeer_type=v_rental
   ) then raise exception using errcode='PT409',message='receipt_conflict'; end if;
   insert into santa_records_private.start_batch_ownership_v1(producer_id,play_day,ordinal,run_id)
   values(p_producer_id,p_play_day,v_position,v_id);
   insert into santa_records_private.start_batch_run_days_v1(run_id,play_day)
   values(v_id,p_play_day) on conflict(run_id) do nothing;
   v_new := v_new+1;
  end loop;
 exception when sqlstate 'PT409' or unique_violation then
  return jsonb_build_object('status','invalid','reason','receipt_conflict','ordinal',v_position,'accepted_through',v_cursor);
 end;
 if v_new>0 then
  v_cursor := v_cursor+v_new;
  insert into santa_records_private.start_batch_cursor_v1(producer_id,play_day,accepted_through)
  values(p_producer_id,p_play_day,v_cursor)
  on conflict(producer_id,play_day) do update set accepted_through=excluded.accepted_through;
  update santa_records_private.start_batch_control_v1
  set minute_at=v_minute,used=v_used+v_new where singleton;
 end if;
 if v_cursor < p_from+v_n-1 then
  return jsonb_build_object('status',case when v_new=0 then 'retry' else 'accepted' end,
                           'accepted_through',v_cursor,'retry_after_seconds',60);
 end if;
 return jsonb_build_object('status','accepted','accepted_through',v_cursor);
exception when lock_not_available or serialization_failure or deadlock_detected then
 return jsonb_build_object('status','retry','retry_after_seconds',2);
end;
$fn$;
revoke all on function public.santa_record_start_batch_v1(uuid,date,bigint,jsonb) from public, anon, authenticated, service_role;
grant execute on function public.santa_record_start_batch_v1(uuid,date,bigint,jsonb) to anon;
notify pgrst, 'reload schema';
commit;
