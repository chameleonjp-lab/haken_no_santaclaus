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
      ('santa-manual-v4', 'christmas-blocks-v4')
    ), false)
$sql$;

commit;
