-- Apply after the flight-v8 migration. Applying this file never clears plays.
begin;

create or replace function santa_records_private.supported_v1(p_game_slug text, p_rules_version text, p_scenario_id text)
returns boolean language sql immutable set search_path = '' as $sql$
  select p_game_slug is not distinct from 'haken_no_santaclaus'
     and p_rules_version is not distinct from 'santa-manual-v8'
     and p_scenario_id is not distinct from 'christmas-blocks-v7'
$sql$;

-- The Lab asks for the current board without embedding the game's rules version.
create or replace function public.santa_ranking_page_v1(p_offset integer, p_limit integer)
returns table (rank_no bigint, display_name text, score integer, reindeer_type text)
language plpgsql stable security definer set search_path = '' as $sql$
begin
  if p_offset is null or p_offset < 0 or p_limit is null or p_limit not between 1 and 501 then
    raise exception using errcode = '22023', message = 'Invalid Santa ranking page';
  end if;
  return query
    with best as (
      select distinct on (r.participant_id) r.display_name, r.score, r.reindeer_type, r.finished_at, r.run_id
      from santa_records_private.runs r
      where santa_records_private.supported_v1('haken_no_santaclaus', r.rules_version, r.scenario_id)
        and r.score is not null
      order by r.participant_id, r.score desc, r.finished_at, r.run_id
    ), ranked as (
      select rank() over (order by b.score desc) as place, b.* from best b
    )
    select r.place, r.display_name, r.score, r.reindeer_type from ranked r
    order by r.place, r.finished_at, r.run_id offset p_offset limit p_limit;
end;
$sql$;
revoke all on function public.santa_ranking_page_v1(integer, integer) from public, anon, authenticated;
grant execute on function public.santa_ranking_page_v1(integer, integer) to anon;

-- The already published Lab sends the v7 pair. Accept it for reads only.
create or replace function public.santa_ranking_page_v1(
  p_game_slug text, p_rules_version text, p_scenario_id text, p_offset integer, p_limit integer
)
returns table (rank_no bigint, display_name text, score integer, reindeer_type text)
language plpgsql stable security invoker set search_path = '' as $sql$
begin
  if p_game_slug is distinct from 'haken_no_santaclaus'
    or p_rules_version is null or p_rules_version not in ('santa-manual-v7', 'santa-manual-v8')
    or p_scenario_id is distinct from 'christmas-blocks-v7' then
    raise exception using errcode = '22023', message = 'Invalid Santa ranking page';
  end if;
  return query select * from public.santa_ranking_page_v1(p_offset, p_limit);
end;
$sql$;

notify pgrst, 'reload schema';
commit;
