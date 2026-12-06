import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import test from 'node:test'

const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite')
const fixture = new URL('./', import.meta.url)
const migrations = process.env.SANTA_REPO_FIXTURE
  ? name => readFile(resolve(process.env.SANTA_REPO_FIXTURE, 'db', name), 'utf8')
  : name => readFile(new URL(name, fixture), 'utf8')
const staged = name => readFile(new URL(name, fixture), 'utf8')
const game = 'haken_no_santaclaus'
const rules = 'santa-manual-v8'
const scenario = 'christmas-blocks-v7'
const id = n => '00000000-0000-4000-8000-' + String(n).padStart(12, '0')
const receipt = (n, reindeer_type) => ({ run_id: id(n), rules_version: rules, scenario_id: scenario, reindeer_type })
const rankingResult = n => ({
  runId: id(n), rulesVersion: rules, scenarioId: scenario, reason: 'timeout',
  rental: { reindeerType: 'medium' },
  receipts: [
    { houseId:'F13',basePoints:179,elapsedSec:10,deliveredAt:10,speedPoints:150 },
    { houseId:'F15',basePoints:160,elapsedSec:16,deliveredAt:16,speedPoints:132 },
    { houseId:'G13',basePoints:179,elapsedSec:10,deliveredAt:50,speedPoints:150 },
  ],
  thefts: [], accidents: [], returnSkips: [], skippedSec: 0, delivered: 3, basePoints: 518,
  speedPoints:432, accidentPenalty:0, theftPenalty:0, quotaShortfall:5, quotaPenalty:400, evaluationTotal:550, finalScore:550,
})
test('Santa original ranking and dedicated batch share one primary key and one JST source', async () => {
  const db = new PGlite()
  const row = async (q, params = []) => (await db.query(q, params)).rows[0]
  const anon = async fn => {
    await db.exec('set role anon')
    try { return await fn() } finally { await db.exec('reset role') }
  }
  const batch = async (producer, day, from, records) => (await anon(() => row(
    'select public.santa_record_start_batch_v1($1,$2,$3,$4::jsonb) as ack',
    [id(producer), day, from, JSON.stringify(records)]))).ack
  const legacy = async (n, rental) => (await anon(() => row(
    'select public.santa_record_start_v1($1,$2,$3,$4,$5) as ok', [game, rules, scenario, id(n), rental]))).ok
  const finish = async (n, person, display = 'Fixture Santa') => (await anon(() => row(
    'select public.santa_submit_result_v1($1,$2,$3,$4,$5,$6,$7::jsonb) as ok',
    [game, rules, scenario, id(n), id(person), display, JSON.stringify(rankingResult(n))]))).ok
  const count = async (from, until) => Number((await row(
    'select santa_records_private.play_starts_between_v1($1,$2) as n', [from, until])).n)
  const stats = async () => (await anon(() => row('select * from public.santa_play_stats_v1()')))
  const canonical = async n => row('select * from santa_records_private.runs where run_id=$1', [id(n)])
  try {
    await db.exec('create role anon; create role authenticated; create role service_role bypassrls')
    await db.exec(await migrations('20261201_santa_records_v1.sql'))
    // Make a pre-v8 row through the original RPC before raising write-version gates.
    await anon(() => row('select public.santa_record_start_v1($1,$2,$3,$4,$5) as ok',
      [game, 'santa-autopilot-v1', 'christmas-flight-v1', id(10), 'small']))
    await db.exec(await migrations('20261204_santa_play_stats_v1.sql'))
    await db.exec(await migrations('20261205_santa_flight_v8.sql'))
    await db.exec(await migrations('20261205_santa_current_ranking.sql'))
    await db.exec(await staged('20261207_santa_start_batch_v1.sql'))
    await db.exec(await staged('20261207_santa_start_window_v1.sql'))
    await db.exec("set time zone 'UTC'")
    const acl = await row(`select has_table_privilege('anon','santa_records_private.runs','SELECT') as private_run,
      has_table_privilege('anon','santa_records_private.start_batch_ownership_v1','INSERT') as ownership,
      has_function_privilege('anon','santa_records_private.set_start_batch_v1(boolean)','EXECUTE') as activate,
      has_function_privilege('anon','santa_records_private.play_starts_between_v1(timestamptz,timestamptz)','EXECUTE') as window_allowed,
      has_function_privilege('anon','public.santa_record_start_batch_v1(uuid,date,bigint,jsonb)','EXECUTE') as rpc`)
    assert.deepEqual(acl, { private_run:false, ownership:false, activate:false, window_allowed:false, rpc:true })

    const { today, d1, d2, tomorrow } = await row(`select d::text today,(d-1)::text d1,(d-2)::text d2,(d+1)::text tomorrow
      from (select (now() at time zone 'Asia/Tokyo')::date d) q`)
    const jst = d => d + 'T00:00:00+09:00'
    // Test-only fixed receipt time for a legacy row that has no original day metadata.
    await db.query('update santa_records_private.runs set started_at=$1 where run_id=$2', [jst(d2), id(10)])
    const a = receipt(11, 'medium'), b = receipt(12, 'large'), c = receipt(13, 'small')
    assert.equal((await batch(101, d1, 1, [a])).status, 'disabled')
    assert.deepEqual(await stats().then(x => [Number(x.total_play_count), Number(x.player_count)]), [1,0])
    assert.equal((await row('select santa_records_private.set_start_batch_v1(true) as ok')).ok, true)
    assert.equal((await batch(101,d2,1,[a])).reason, 'before_rollout')
    // Backdated enrollment is synthetic-only; lets the test replay an overnight queue.
    await db.query('update santa_records_private.start_batch_control_v1 set first_day=$1', [d1])
    assert.equal(await finish(11, 901), true)
    assert.equal(await legacy(12, 'large'), true)
    const finishedBefore = await canonical(11)
    const legacyBefore = await canonical(12)
    assert.equal((await batch(101,d1,3,[c])).reason, 'cursor_gap')
    assert.equal((await batch(101,tomorrow,1,[c])).reason, 'future_day')
    assert.deepEqual(await batch(101,d1,1,[a,b,c]), { status:'accepted', accepted_through:3 })
    assert.equal(await legacy(13, 'small'), true)
    assert.equal(await finish(11, 901), true)
    await assert.rejects(finish(11, 901, 'Changed name'), { code: 'PT409' })
    assert.deepEqual(await canonical(11), finishedBefore)
    assert.deepEqual(await canonical(12), legacyBefore)
    assert.equal(Number(finishedBefore.score), 550)
    assert.equal(finishedBefore.display_name, 'Fixture Santa')
    assert.equal(finishedBefore.participant_id, id(901))
    assert.equal(finishedBefore.reindeer_type, 'medium')
    assert.equal((await batch(102,today,1,[a])).accepted_through, 1)
    assert.equal((await batch(101,d1,1,[a,b])).accepted_through, 3)

    const fresh = receipt(14,'small')
    assert.deepEqual(await batch(101,d1,4,[fresh, {...a,reindeer_type:'large'}]), {
      status:'invalid',reason:'receipt_conflict',ordinal:5,accepted_through:3,
    })
    assert.equal(await canonical(14), undefined)
    assert.equal((await batch(101,d1,4,[{...fresh,scenario_id:'different'}])).reason,'invalid_receipt')
    assert.deepEqual(await stats().then(x => [Number(x.total_play_count),Number(x.player_count)]), [4,1])
    const currentBoard = await anon(() => row('select * from public.santa_ranking_page_v1(0,20)'))
    const legacyBoard = await anon(() => row('select * from public.santa_ranking_page_v1($1,$2,$3,0,20)',[game, 'santa-manual-v7', scenario]))
    assert.deepEqual(legacyBoard,currentBoard)
    assert.deepEqual([currentBoard.display_name, Number(currentBoard.score), currentBoard.reindeer_type], ['Fixture Santa',550,'medium'])

    assert.equal(await count(jst(d2),jst(d1)),1)
    assert.equal(await count(jst(d1),jst(today)),3)
    assert.equal(await count(jst(today),jst(tomorrow)),0)
    assert.equal(await count(jst(d2),jst(tomorrow)),4)
    assert.equal(await count(jst(d1),jst(d1)),0)
    assert.equal(await count(d1+'T12:00:00+09:00',d1+'T12:00:01+09:00'),3)
    assert.equal(await count(d2+'T12:00:00+09:00',d2+'T12:00:01+09:00'),0)
    
    await db.exec("update santa_records_private.start_batch_control_v1 set minute_at=date_trunc('minute',clock_timestamp())+interval '1 minute',used=119")
    assert.deepEqual(await batch(101,d1,4,[fresh,receipt(15,'medium')]), {
      status:'accepted',accepted_through:4,retry_after_seconds:60,
    })
    assert.equal((await batch(101,d1,5,[receipt(15,'medium')])).status, 'retry')
    assert.equal(await canonical(15), undefined)
    await db.exec('update santa_records_private.start_batch_control_v1 set minute_at=null,used=0')
    assert.equal((await batch(101,d1,5,[receipt(15,'medium')])).accepted_through,5)
    assert.deepEqual(await stats().then(x => [Number(x.total_play_count),Number(x.player_count)]), [6,1])
    const batchedBefore = await canonical(15)
    assert.equal(batchedBefore.participant_id, null)
    assert.equal(await finish(15, 902, 'Late Santa'), true)
    const batchedAfter = await canonical(15)
    assert.deepEqual([batchedAfter.started_at, batchedAfter.reindeer_type], [batchedBefore.started_at, 'medium'])
    assert.deepEqual([batchedAfter.display_name, Number(batchedAfter.score)], ['Late Santa',550])
    assert.equal(await legacy(15,'medium'), true)
    assert.deepEqual(await stats().then(x => [Number(x.total_play_count),Number(x.player_count)]), [6,2])
    assert.equal(await count(jst(d1),jst(today)),5)
    assert.equal(await count(jst(today),jst(tomorrow)),0)
  } finally { await db.close() }
})
