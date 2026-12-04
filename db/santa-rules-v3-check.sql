-- Use after all Santa migrations in an isolated database.
begin;
set local role anon;
do $test$
declare
  version integer;
  rules text;
  scenario text;
  run uuid;
  expected integer;
  accident_cost integer;
  bonus integer;
  score integer;
  payload jsonb;
  game constant text := 'haken_no_santaclaus';
  person constant uuid := '00000000-0000-4000-8000-000000000004';
begin
  for version in 1..7 loop
    rules := case when version >= 3 then 'santa-manual-v' || version else 'santa-autopilot-v' || version end;
    scenario := case when version = 7 then 'christmas-blocks-v7' when version >= 3 then 'christmas-blocks-v' || least(version,5) else 'christmas-flight-v' || version end;
    run := ('00000000-0000-4000-8000-00000000000' || version)::uuid;
    expected := case version when 1 then 250 when 6 then 70 when 7 then 70 else 90 end;
    accident_cost := case when version>=6 then 100 else 60 end;
    bonus := case when version>=6 then 120 else 40 end;
    score := 600 + 6 * bonus + (case when version>=5 then 6*239 else 0 end) - accident_cost - expected - 160;
    payload := jsonb_build_object(
      'runId', run, 'rulesVersion', rules, 'scenarioId', scenario, 'reason', 'retired',
      'rental', jsonb_build_object('reindeerType','medium'),
      'receipts', (select jsonb_agg(jsonb_build_object('speedPoints',bonus,'elapsedSec',20,'deliveredAt',index*44,'basePoints',339,'houseId','A01') order by index) from generate_series(1,6) as r(index)),
      'thefts', jsonb_build_array(jsonb_build_object('penalty',expected)),
      'accidents','[{},{}]'::jsonb,'returnSkips','[]'::jsonb,'skippedSec',0,
      'delivered',6,'basePoints',case when version>=5 then 6*339 else 600 end,'speedPoints',6*bonus,'accidentPenalty',accident_cost,
      'theftPenalty',expected,'quotaShortfall',2,'quotaPenalty',160,
      'evaluationTotal',score,'finalScore',score);
    begin
      perform public.santa_submit_result_v1(game,rules,scenario,run,person,'Santa',
        payload || jsonb_build_object('theftPenalty',340 - expected));
      raise exception 'Accepted penalty for another version';
    exception when sqlstate '22023' then null;
    end;
    if version = 7 then
      begin
        perform public.santa_submit_result_v1(game,rules,scenario,run,person,'Santa',
          jsonb_set(payload, '{receipts,1,deliveredAt}', payload #> '{receipts,0,deliveredAt}'));
        raise exception 'Accepted the same house twice in one sortie';
      exception when sqlstate '22023' then null;
      end;
    end if;
    perform public.santa_submit_result_v1(game,rules,scenario,run,person,'Santa',payload);
    perform public.santa_record_start_v1(game,rules,scenario,run,'medium');
  end loop;
  for version in 1..7 loop
    rules := case when version >= 3 then 'santa-manual-v' || version else 'santa-autopilot-v' || version end;
    scenario := case when version = 7 then 'christmas-blocks-v7' when version >= 3 then 'christmas-blocks-v' || least(version,5) else 'christmas-flight-v' || version end;
    select p.score into strict score from public.santa_ranking_page_v1(
      game,rules,scenario,0,30) p;
    if score <> (case version when 1 then 370 when 5 then 1964 when 6 then 2424 when 7 then 2424 else 530 end) then
      raise exception 'Ranking mixed rule versions';
    end if;
  end loop;
end;
$test$;
rollback;
