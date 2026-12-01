-- Dedicated Santa records in the existing Lab database.
-- Apply as database owner. This migration does not publish a Lab catalog entry.
begin;

create schema santa_records_private;
revoke all on schema santa_records_private from public, anon, authenticated;

create table santa_records_private.runs (
  run_id uuid primary key,
  rules_version text not null,
  scenario_id text not null,
  reindeer_type text not null check (reindeer_type in ('large', 'medium', 'small')),
  started_at timestamptz not null default pg_catalog.now(),
  participant_id uuid,
  display_name text,
  score integer check (score >= 0),
  result jsonb,
  finished_at timestamptz,
  check (
    (participant_id is null and display_name is null and score is null and result is null and finished_at is null)
    or
    (participant_id is not null and display_name is not null and score is not null and result is not null and finished_at is not null)
  )
);

alter table santa_records_private.runs enable row level security;
revoke all on santa_records_private.runs from public, anon, authenticated;
create index santa_standings_v1 on santa_records_private.runs
  (rules_version, scenario_id, participant_id, score desc, finished_at, run_id)
  where score is not null;

create function santa_records_private.supported_v1(p_game_slug text, p_rules_version text, p_scenario_id text)
returns boolean
language sql immutable
set search_path = ''
as $sql$
  select p_game_slug is not distinct from 'haken_no_santaclaus'
    and p_rules_version is not distinct from 'santa-autopilot-v1'
    and p_scenario_id is not distinct from 'christmas-flight-v1'
$sql$;

create function public.santa_record_start_v1(
  p_game_slug text, p_rules_version text, p_scenario_id text, p_run_id uuid, p_reindeer_type text
)
returns boolean
language plpgsql security definer
set search_path = ''
as $sql$
begin
  if not santa_records_private.supported_v1(p_game_slug, p_rules_version, p_scenario_id)
    or p_run_id is null or p_run_id::text !~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
    or p_reindeer_type is null or p_reindeer_type not in ('large', 'medium', 'small') then
    raise exception using errcode = '22023', message = 'Invalid Santa start';
  end if;

  insert into santa_records_private.runs(run_id, rules_version, scenario_id, reindeer_type)
  values (p_run_id, p_rules_version, p_scenario_id, p_reindeer_type)
  on conflict (run_id) do nothing;
  if not exists (
    select 1 from santa_records_private.runs r
    where r.run_id = p_run_id and r.rules_version = p_rules_version
      and r.scenario_id = p_scenario_id and r.reindeer_type = p_reindeer_type
  ) then
    raise exception using errcode = 'PT409', message = 'Santa start conflicts with this run ID';
  end if;
  return true;
end;
$sql$;

create function public.santa_submit_result_v1(
  p_game_slug text, p_rules_version text, p_scenario_id text, p_run_id uuid,
  p_participant_id uuid, p_display_name text, p_result jsonb
)
returns boolean
language plpgsql security definer
set search_path = ''
as $sql$
declare
  v_rental text := p_result #>> '{rental,reindeerType}';
  v_delivered integer;
  v_accidents integer;
  v_thefts integer;
  v_speed integer;
  v_shortfall integer;
  v_evaluation integer;
  v_score integer;
  v_skipped numeric;
  v_one jsonb;
begin
  if not santa_records_private.supported_v1(p_game_slug, p_rules_version, p_scenario_id)
    or p_run_id is null or p_run_id::text !~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
    or p_participant_id is null or p_participant_id::text !~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
    or p_display_name is null or pg_catalog.char_length(p_display_name) not between 1 and 20
    or pg_catalog.btrim(p_display_name) <> p_display_name or p_display_name ~ '[[:cntrl:]]'
    or pg_catalog.jsonb_typeof(p_result) is distinct from 'object'
    or pg_catalog.octet_length(p_result::text) > 131072
    or p_result->>'runId' is distinct from p_run_id::text
    or p_result->>'rulesVersion' is distinct from p_rules_version
    or p_result->>'scenarioId' is distinct from p_scenario_id
    or p_result->>'reason' is null or p_result->>'reason' not in ('timeout', 'retired')
    or v_rental is null or v_rental not in ('large', 'medium', 'small')
    or pg_catalog.jsonb_typeof(p_result->'receipts') is distinct from 'array'
    or pg_catalog.jsonb_typeof(p_result->'accidents') is distinct from 'array'
    or pg_catalog.jsonb_typeof(p_result->'thefts') is distinct from 'array'
    or pg_catalog.jsonb_typeof(p_result->'returnSkips') is distinct from 'array'
    or pg_catalog.jsonb_typeof(p_result->'skippedSec') is distinct from 'number' then
    raise exception using errcode = '22023', message = 'Invalid Santa result';
  end if;

  v_delivered := pg_catalog.jsonb_array_length(p_result->'receipts');
  v_accidents := pg_catalog.jsonb_array_length(p_result->'accidents');
  v_thefts := pg_catalog.jsonb_array_length(p_result->'thefts');
  if v_delivered > 180 or v_accidents > 360 or v_thefts > 60
    or pg_catalog.jsonb_array_length(p_result->'returnSkips') > 180 then
    raise exception using errcode = '22023', message = 'Santa result has too many events';
  end if;

  v_speed := 0;
  for v_one in select item from pg_catalog.jsonb_array_elements(p_result->'receipts') as q(item) loop
    if pg_catalog.jsonb_typeof(v_one->'speedPoints') is distinct from 'number'
      or (v_one->>'speedPoints') !~ '^([0-9]|[1-5][0-9]|60)$' then
      raise exception using errcode = '22023', message = 'Invalid Santa delivery bonus';
    end if;
    v_speed := v_speed + (v_one->>'speedPoints')::integer;
  end loop;

  v_skipped := (p_result->>'skippedSec')::numeric;
  v_shortfall := greatest(0, 8 - v_delivered);
  v_evaluation := v_delivered * 100 + v_speed - v_accidents * 30 - v_thefts * 250 - v_shortfall * 80;
  v_score := greatest(0, v_evaluation);
  if v_skipped < 0 or v_skipped > 360.00001
    or p_result->'delivered' is distinct from pg_catalog.to_jsonb(v_delivered)
    or p_result->'basePoints' is distinct from pg_catalog.to_jsonb(v_delivered * 100)
    or p_result->'speedPoints' is distinct from pg_catalog.to_jsonb(v_speed)
    or p_result->'accidentPenalty' is distinct from pg_catalog.to_jsonb(v_accidents * 30)
    or p_result->'theftPenalty' is distinct from pg_catalog.to_jsonb(v_thefts * 250)
    or p_result->'quotaShortfall' is distinct from pg_catalog.to_jsonb(v_shortfall)
    or p_result->'quotaPenalty' is distinct from pg_catalog.to_jsonb(v_shortfall * 80)
    or p_result->'evaluationTotal' is distinct from pg_catalog.to_jsonb(v_evaluation)
    or p_result->'finalScore' is distinct from pg_catalog.to_jsonb(v_score) then
    raise exception using errcode = '22023', message = 'Inconsistent Santa score';
  end if;

  -- An early result creates its start. The row is locked on conflict, so
  -- independent start/result retries can never create a second run.
  insert into santa_records_private.runs as r
    (run_id, rules_version, scenario_id, reindeer_type, participant_id, display_name, score, result, finished_at)
  values
    (p_run_id, p_rules_version, p_scenario_id, v_rental, p_participant_id, p_display_name, v_score, p_result, pg_catalog.now())
  on conflict (run_id) do update set
    participant_id = excluded.participant_id, display_name = excluded.display_name, score = excluded.score,
    result = excluded.result, finished_at = excluded.finished_at
  where r.rules_version = excluded.rules_version and r.scenario_id = excluded.scenario_id
    and r.reindeer_type = excluded.reindeer_type and r.finished_at is null;

  if not found and not exists (
    select 1 from santa_records_private.runs r
    where r.run_id = p_run_id and r.rules_version = p_rules_version and r.scenario_id = p_scenario_id
      and r.reindeer_type = v_rental and r.participant_id = p_participant_id and r.display_name = p_display_name
      and r.score = v_score and r.result = p_result
  ) then
    raise exception using errcode = 'PT409', message = 'Santa result conflicts with this run ID';
  end if;
  return true;
end;
$sql$;

create function public.santa_ranking_page_v1(
  p_game_slug text, p_rules_version text, p_scenario_id text, p_offset integer, p_limit integer
)
returns table (rank_no bigint, display_name text, score integer, reindeer_type text)
language plpgsql stable security definer
set search_path = ''
as $sql$
begin
  if not santa_records_private.supported_v1(p_game_slug, p_rules_version, p_scenario_id)
    or p_offset is null or p_offset < 0 or p_limit is null or p_limit not between 1 and 501 then
    raise exception using errcode = '22023', message = 'Invalid Santa ranking page';
  end if;
  return query
    with best as (
      select distinct on (r.participant_id)
        r.display_name, r.score, r.reindeer_type, r.finished_at, r.run_id
      from santa_records_private.runs r
      where r.rules_version = p_rules_version and r.scenario_id = p_scenario_id and r.score is not null
      order by r.participant_id, r.score desc, r.finished_at, r.run_id
    ), ranked as (
      select pg_catalog.rank() over (order by b.score desc) as place, b.* from best b
    )
    select r.place, r.display_name, r.score, r.reindeer_type from ranked r
    order by r.place, r.finished_at, r.run_id
    offset p_offset limit p_limit;
end;
$sql$;

revoke all on function public.santa_record_start_v1(text, text, text, uuid, text)
  from public, anon, authenticated;
revoke all on function public.santa_submit_result_v1(text, text, text, uuid, uuid, text, jsonb)
  from public, anon, authenticated;
revoke all on function public.santa_ranking_page_v1(text, text, text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.santa_record_start_v1(text, text, text, uuid, text) to anon;
grant execute on function public.santa_submit_result_v1(text, text, text, uuid, uuid, text, jsonb) to anon;
grant execute on function public.santa_ranking_page_v1(text, text, text, integer, integer) to anon;
notify pgrst, 'reload schema';

commit;
