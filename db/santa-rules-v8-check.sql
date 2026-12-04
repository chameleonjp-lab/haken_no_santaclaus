-- Use after all Santa migrations in an isolated database.
-- Version 8 accepts a result that the sleigh could fly, and refuses impossible times.
begin;
set local role anon;
do $test$
declare
  game constant text := 'haken_no_santaclaus';
  rules constant text := 'santa-manual-v8';
  scenario constant text := 'christmas-blocks-v7';
  person constant uuid := '00000000-0000-4000-8000-000000000008';
  run constant uuid := '00000000-0000-4000-8000-000000000080';
  payload jsonb;
  bad jsonb;
  receipt jsonb;
  label text;
begin
  -- Two houses in the first sortie, one in the second. Medium reindeer flies 12 m/s.
  payload := jsonb_build_object(
    'runId', run, 'rulesVersion', rules, 'scenarioId', scenario, 'reason', 'timeout',
    'rental', jsonb_build_object('reindeerType','medium'),
    'receipts', jsonb_build_array(
      jsonb_build_object('houseId','F13','basePoints',179,'elapsedSec',10,'deliveredAt',10,'speedPoints',150),
      jsonb_build_object('houseId','F15','basePoints',160,'elapsedSec',16,'deliveredAt',16,'speedPoints',132),
      jsonb_build_object('houseId','G13','basePoints',179,'elapsedSec',10,'deliveredAt',50,'speedPoints',150)),
    'thefts','[]'::jsonb,'accidents','[]'::jsonb,'returnSkips','[]'::jsonb,'skippedSec',0,
    'delivered',3,'basePoints',518,'speedPoints',432,'accidentPenalty',0,
    'theftPenalty',0,'quotaShortfall',5,'quotaPenalty',400,
    'evaluationTotal',550,'finalScore',550);
  for label, receipt in values
    ('faster than the reindeer', '{"houseId":"F13","basePoints":179,"elapsedSec":4,"deliveredAt":4,"speedPoints":168}'::jsonb),
    ('two roofs too close in time', '{"houseId":"F15","basePoints":160,"elapsedSec":10.5,"deliveredAt":10.5,"speedPoints":150}'::jsonb),
    ('departure before the return', '{"houseId":"G13","basePoints":179,"elapsedSec":10,"deliveredAt":30,"speedPoints":150}'::jsonb),
    ('after the six-minute shift', '{"houseId":"G13","basePoints":179,"elapsedSec":10,"deliveredAt":400,"speedPoints":150}'::jsonb)
  loop
    bad := jsonb_set(payload, array['receipts', case when receipt->>'houseId' = 'F13' then '0' when receipt->>'houseId' = 'F15' then '1' else '2' end], receipt);
    begin
      perform public.santa_submit_result_v1(game,rules,scenario,run,person,'Santa',bad);
      raise exception 'Accepted a delivery %', label;
    exception when sqlstate '22023' then null;
    end;
  end loop;
  -- Results and their retries may arrive before the start.
  perform public.santa_submit_result_v1(game,rules,scenario,run,person,'Santa',payload);
  perform public.santa_record_start_v1(game,rules,scenario,run,'medium');
  perform public.santa_submit_result_v1(game,rules,scenario,run,person,'Santa',payload);
  begin
    perform public.santa_record_start_v1(game,'santa-manual-v7',scenario,run,'medium');
    raise exception 'Retired rules were accepted for a start';
  exception when sqlstate '22023' then null;
  end;
  begin
    perform public.santa_submit_result_v1(game,'santa-manual-v7',scenario,run,person,'Santa',
      jsonb_set(payload, '{rulesVersion}', '"santa-manual-v7"'));
    raise exception 'Retired rules were accepted for a result';
  exception when sqlstate '22023' then null;
  end;
  if (select total_play_count from public.santa_play_stats_v1()) is distinct from 1
    or (select player_count from public.santa_play_stats_v1()) is distinct from 1
    or (select score from public.santa_ranking_page_v1(0,501)) is distinct from 550
    or (select score from public.santa_ranking_page_v1(game,'santa-manual-v7',scenario,0,501)) is distinct from 550 then
    raise exception 'Current and published ranking pages must show the same single shift';
  end if;
  if (select p.score from public.santa_ranking_page_v1(game,rules,scenario,0,30) p) is distinct from 550 then
    raise exception 'Version 8 result missing from the ranking';
  end if;
end;
$test$;
rollback;
