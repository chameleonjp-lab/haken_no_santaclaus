-- Run after the migration in an isolated PostgreSQL instance with the anon
-- and authenticated roles. Synthetic calls are rolled back.
begin;

do $test$
declare
  g constant text := 'haken_no_santaclaus';
  r constant text := 'santa-autopilot-v1';
  s constant text := 'christmas-flight-v1';
  a constant uuid := '00000000-0000-4000-8000-000000000001';
  b constant uuid := '00000000-0000-4000-8000-000000000002';
  c constant uuid := '00000000-0000-4000-8000-000000000003';
  d constant uuid := '00000000-0000-4000-8000-000000000004';
  person_a constant uuid := '00000000-0000-4000-8000-000000000005';
  person_b constant uuid := '00000000-0000-4000-8000-000000000006';
  payload jsonb := '{"rulesVersion":"santa-autopilot-v1","scenarioId":"christmas-flight-v1",
    "rental":{"reindeerType":"large"},"reason":"retired","receipts":[],"accidents":[],"thefts":[],
    "returnSkips":[],"skippedSec":0,"delivered":0,"basePoints":0,"speedPoints":0,"accidentPenalty":0,
    "theftPenalty":0,"quotaShortfall":8,"quotaPenalty":640,"evaluationTotal":-640,"finalScore":0}';
  row_a jsonb;
  row_b jsonb;
begin
  if pg_catalog.has_schema_privilege('anon', 'santa_records_private', 'USAGE')
    or pg_catalog.has_table_privilege('anon', 'santa_records_private.runs', 'SELECT')
    or pg_catalog.has_table_privilege('authenticated', 'santa_records_private.runs', 'INSERT') then
    raise exception 'Private Santa rows are exposed';
  end if;

  set local role anon;
  perform public.santa_record_start_v1(g, r, s, a, 'small');
  perform public.santa_record_start_v1(g, r, s, a, 'small');
  perform public.santa_submit_result_v1(g, r, s, b, person_a, 'Same name', payload || jsonb_build_object('runId', b));
  perform public.santa_record_start_v1(g, r, s, b, 'large');
  perform public.santa_submit_result_v1(g, r, s, b, person_a, 'Same name', payload || jsonb_build_object('runId', b));
  perform public.santa_submit_result_v1(g, r, s, c, person_b, 'Same name',
    jsonb_set(payload, '{rental,reindeerType}', '"small"') || jsonb_build_object('runId', c));
  perform public.santa_submit_result_v1(g, r, s, d, person_b, 'Changed display name', payload || jsonb_build_object('runId', d));

  begin
    perform public.santa_record_start_v1(g, r, s, b, 'medium');
    raise exception 'Changed rental accepted';
  exception when sqlstate 'PT409' then null;
  end;
  begin
    perform public.santa_submit_result_v1(g, r, s, b, person_a, 'Changed name', payload || jsonb_build_object('runId', b));
    raise exception 'Changed payload accepted';
  exception when sqlstate 'PT409' then null;
  end;
  begin
    perform public.santa_submit_result_v1(g, r, s, b, person_a, 'Same name',
      payload || jsonb_build_object('runId', b, 'finalScore', 1000));
    raise exception 'Inconsistent score accepted';
  exception when sqlstate '22023' then null;
  end;
  begin
    perform public.santa_ranking_page_v1(g, 'old-rules', s, 0, 1);
    raise exception 'Wrong rule accepted';
  exception when sqlstate '22023' then null;
  end;
  select to_jsonb(p) into row_a from public.santa_ranking_page_v1(g, r, s, 0, 1) p;
  select to_jsonb(p) into row_b from public.santa_ranking_page_v1(g, r, s, 1, 1) p;
  if row_a->>'rank_no' is distinct from '1' or row_b->>'rank_no' is distinct from '1'
    or row_a->>'display_name' is distinct from 'Same name' or row_b->>'display_name' is distinct from 'Same name'
    or row_a->>'reindeer_type' is distinct from 'large' or row_b->>'reindeer_type' is distinct from 'small'
    or exists (select 1 from public.santa_ranking_page_v1(g, r, s, 2, 1)) then
    raise exception 'Tie, portable display name or best-per-participant regression';
  end if;

  if not exists (select from public.santa_play_stats_v1() where total_play_count = 4 and player_count = 2) then
    raise exception 'Each shift must count once, including an anonymous unfinished shift';
  end if;
  reset role;
  if (select count(*) from santa_records_private.runs) <> 4
    or (select count(*) from santa_records_private.runs where finished_at is null) <> 1
    or (select count(*) from santa_records_private.runs where score = 0) <> 3 then
    raise exception 'Run count, abandoned start or named retirement regression';
  end if;
end;
$test$;

rollback;
