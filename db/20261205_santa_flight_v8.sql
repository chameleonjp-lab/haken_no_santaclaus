-- Version 8: orders refresh at most every 3 s. Results must fit the six-minute shift and the reindeer speed.
-- Apply after 20261204_santa_district_v7.sql.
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
      ('santa-manual-v3', 'christmas-blocks-v3'),
      ('santa-manual-v4', 'christmas-blocks-v4'),
      ('santa-manual-v5', 'christmas-blocks-v5'),
      ('santa-manual-v6', 'christmas-blocks-v5'),
      ('santa-manual-v7', 'christmas-blocks-v7'),
      ('santa-manual-v8', 'christmas-blocks-v7')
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
  v_new_rules constant boolean := p_rules_version in ('santa-manual-v6', 'santa-manual-v7', 'santa-manual-v8');
  v_distance_fee constant boolean := p_rules_version in ('santa-manual-v5', 'santa-manual-v6', 'santa-manual-v7', 'santa-manual-v8');
  v_accident_penalty constant integer := case when v_new_rules then 50 else 30 end;
  v_theft_penalty constant integer := case p_rules_version when 'santa-autopilot-v1' then 250 when 'santa-manual-v6' then 70 when 'santa-manual-v7' then 70 when 'santa-manual-v8' then 70 else 90 end;
  v_speed integer;
  v_base integer := 0;
  v_house text;
  v_block integer;
  v_slot integer;
  v_fee integer;
  v_shortfall integer;
  v_evaluation integer;
  v_score integer;
  v_skipped numeric;
  v_departure numeric;
  v_previous_departure numeric;
  v_sortie_houses text[] := '{}';
  v_one jsonb;
  -- Version 8 checks that every delivery could be flown within the six-minute shift.
  v_checked constant boolean := p_rules_version = 'santa-manual-v8';
  v_speed_mps numeric;
  v_x numeric;
  v_z numeric;
  v_last_x numeric;
  v_last_z numeric;
  v_last_at numeric;
  v_first_departure numeric;
  v_at numeric;
begin
  if not santa_records_private.supported_v1(p_game_slug, p_rules_version, p_scenario_id)
    or p_run_id is null or p_run_id::text !~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
    or p_participant_id is null or p_participant_id::text !~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
    or p_display_name is null or pg_catalog.char_length(p_display_name) not between 1 and 20
    or pg_catalog.btrim(p_display_name) <> p_display_name or p_display_name ~ '[[:cntrl:]]'
    or pg_catalog.jsonb_typeof(p_result) is distinct from 'object'
    or pg_catalog.octet_length(p_result::text) > (case when v_distance_fee then 262144 else 131072 end)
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
  if v_delivered > (case when v_distance_fee then 294 else 180 end) or v_accidents > 360 or v_thefts > (case when v_distance_fee then 220 else 60 end)
    or pg_catalog.jsonb_array_length(p_result->'returnSkips') > 180 then
    raise exception using errcode = '22023', message = 'Santa result has too many events';
  end if;

  v_speed := 0;
  for v_one in select item from pg_catalog.jsonb_array_elements(p_result->'receipts') as q(item) loop
    if pg_catalog.jsonb_typeof(v_one->'speedPoints') is distinct from 'number'
      or (v_one->>'speedPoints') !~ '^[0-9]{1,3}$'
      or (v_one->>'speedPoints')::integer > (case when v_new_rules then 180 else 60 end) then
      raise exception using errcode = '22023', message = 'Invalid Santa delivery bonus';
    end if;
    if v_new_rules and (pg_catalog.jsonb_typeof(v_one->'elapsedSec') is distinct from 'number'
        or (v_one->>'elapsedSec')::numeric < 0
        or (v_one->>'speedPoints')::numeric <> 3 * greatest(0, 60 - floor((v_one->>'elapsedSec')::numeric))) then
      raise exception using errcode = '22023', message = 'Incorrect flight time bonus';
    end if;
    v_fee := 100;
    if v_distance_fee then
      v_house := v_one->>'houseId';
      if v_house is null or v_house !~ '^[A-H](0[1-9]|1[0-9]|2[0-5])$' then
        raise exception using errcode = '22023', message = 'Invalid delivery address';
      end if;
      v_block := ascii(left(v_house,1)) - ascii('A');
      v_slot := right(v_house,2)::integer - 1;
      if p_rules_version in ('santa-manual-v7', 'santa-manual-v8') then
        if pg_catalog.jsonb_typeof(v_one->'deliveredAt') is distinct from 'number' then
          raise exception using errcode = '22023', message = 'Missing delivery time';
        end if;
        v_departure := (v_one->>'deliveredAt')::numeric - (v_one->>'elapsedSec')::numeric;
        if v_previous_departure is null or v_departure > v_previous_departure + 0.000001 then
          v_sortie_houses := '{}';
          v_previous_departure := v_departure;
        elsif v_departure < v_previous_departure - 0.000001 then
          raise exception using errcode = '22023', message = 'Unordered sortie times';
        end if;
        if exists (select 1 from pg_catalog.unnest(v_sortie_houses) as h(id)
          where left(h.id, 1) = left(v_house, 1) and abs(right(h.id, 2)::integer - (v_slot + 1)) <= 1) then
          raise exception using errcode = '22023', message = 'Conflicting addresses in one sortie';
        end if;
        v_sortie_houses := pg_catalog.array_append(v_sortie_houses, v_house);
      end if;
      v_fee := 100 + floor(sqrt(
        power(-162 + 108 * (v_block % 4) + 19 * (v_slot % 5 - 2), 2) +
        power((case when v_block < 4 then -76 else 76 end) + 19 * (v_slot / 5 - 2) - 18, 2)
      ))::integer;
      if v_one->'basePoints' is distinct from pg_catalog.to_jsonb(v_fee) then
        raise exception using errcode = '22023', message = 'Incorrect distance fee';
      end if;
      if v_checked then
        -- Roof centers and the depot at (0, 18). A roof counts within 6 m; returns, landing and boarding take at least 3 s.
        v_speed_mps := case v_rental when 'large' then 9 when 'medium' then 12 else 18 end;
        v_x := -162 + 108 * (v_block % 4) + 19 * (v_slot % 5 - 2);
        v_z := (case when v_block < 4 then -76 else 76 end) + 19 * (v_slot / 5 - 2);
        v_at := (v_one->>'deliveredAt')::numeric;
        v_first_departure := coalesce(v_first_departure, v_departure);
        if v_at > v_first_departure + 360.000001
          or (v_one->>'elapsedSec')::numeric < (sqrt(v_x * v_x + (v_z - 18) * (v_z - 18)) - 6) / v_speed_mps - 0.05 then
          raise exception using errcode = '22023', message = 'Delivery outside the flight time';
        end if;
        if v_last_at is not null then
          if pg_catalog.cardinality(v_sortie_houses) = 1 then
            if v_departure < v_last_at + (sqrt(v_last_x * v_last_x + (v_last_z - 18) * (v_last_z - 18)) - 6) / v_speed_mps + 2.99 then
              raise exception using errcode = '22023', message = 'Departure before the sleigh returned';
            end if;
          elsif v_at - v_last_at < (sqrt((v_x - v_last_x) ^ 2 + (v_z - v_last_z) ^ 2) - 12) / v_speed_mps - 0.05 then
            raise exception using errcode = '22023', message = 'Deliveries too close in time';
          end if;
        end if;
        v_last_x := v_x;
        v_last_z := v_z;
        v_last_at := v_at;
      end if;
    end if;
    v_base := v_base + v_fee;
    v_speed := v_speed + (v_one->>'speedPoints')::integer;
  end loop;

  v_skipped := (p_result->>'skippedSec')::numeric;
  v_shortfall := greatest(0, 8 - v_delivered);
  v_evaluation := v_base + v_speed - v_accidents * v_accident_penalty - v_thefts * v_theft_penalty - v_shortfall * 80;
  v_score := greatest(0, v_evaluation);
  if (p_rules_version = 'santa-manual-v5' and v_score > 53436) or (p_rules_version = 'santa-manual-v6' and v_score > 88080)
    or (v_checked and v_score > 20000)
    or v_skipped < 0 or v_skipped > 360.00001
    or p_result->'delivered' is distinct from pg_catalog.to_jsonb(v_delivered)
    or p_result->'basePoints' is distinct from pg_catalog.to_jsonb(v_base)
    or p_result->'speedPoints' is distinct from pg_catalog.to_jsonb(v_speed)
    or p_result->'accidentPenalty' is distinct from pg_catalog.to_jsonb(v_accidents * v_accident_penalty)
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
