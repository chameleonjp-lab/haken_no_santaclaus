begin;

create or replace function santa_records_private.supported_v1(p_game_slug text, p_rules_version text, p_scenario_id text)
returns boolean
language sql immutable
set search_path = ''
as $sql$
  select p_game_slug is not distinct from 'haken_no_santaclaus'
    and coalesce((p_rules_version, p_scenario_id) in (
      ('santa-autopilot-v1', 'christmas-flight-v1'),
      ('santa-autopilot-v2', 'christmas-flight-v2'),
      ('santa-manual-v3', 'christmas-blocks-v3')
    ), false)
$sql$;

create or replace function public.santa_submit_result_v1(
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
  v_theft_penalty constant integer := case p_rules_version when 'santa-autopilot-v1' then 250 else 90 end;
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
  v_evaluation := v_delivered * 100 + v_speed - v_accidents * 30 - v_thefts * v_theft_penalty - v_shortfall * 80;
  v_score := greatest(0, v_evaluation);
  if v_skipped < 0 or v_skipped > 360.00001
    or p_result->'delivered' is distinct from pg_catalog.to_jsonb(v_delivered)
    or p_result->'basePoints' is distinct from pg_catalog.to_jsonb(v_delivered * 100)
    or p_result->'speedPoints' is distinct from pg_catalog.to_jsonb(v_speed)
    or p_result->'accidentPenalty' is distinct from pg_catalog.to_jsonb(v_accidents * 30)
    or p_result->'theftPenalty' is distinct from pg_catalog.to_jsonb(v_thefts * v_theft_penalty)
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

notify pgrst, 'reload schema';
commit;
