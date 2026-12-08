import test from 'node:test'
import assert from 'node:assert/strict'
import { emptyLedger, createBatch, register, claim, settle, tokyoDay } from '../../src/integration/start-batch.mjs'
const run = (uuid, rental = 'large') => ({
  run_id: uuid, rules_version: 'santa-manual-v8', scenario_id: 'christmas-blocks-v7', reindeer_type: rental,
})
test('explicit opt-in, stable owner, exact wire body, JST, durable same-route retry and enqueue during send', async () => {
  let at = Date.parse('2026-12-06T14:59:59Z')
  const state = emptyLedger(), requests = []
  const browserId = 'e292b1f3-a48f-49e0-9274-2e4f94979cc7'
  assert.equal(tokyoDay(at), '2026-12-06')
  assert.equal(tokyoDay(at + 1000), '2026-12-07')
  const a = run('1fb404a9-6a52-4b05-8ab8-0ff1da84ef31', 'medium')
  const b = run('1332af63-3909-4870-a108-0800fbd714ee', 'small')
  const c = run('5a1503df-20e6-4ca8-b15f-26c662785f41')
  const d = run('b903b4c0-af3e-42a1-9cb4-400039608030')
  const make = () => createBatch({
    transact: async cb => cb(state), now: () => at, newId: () => browserId, jitter: () => 0,
    submit: async (body, keepalive) => {
      requests.push([body, keepalive])
      if (requests.length === 1) {
        await batch.register(d, '2026-12-06', true, false)
        throw Error('response lost despite server receipt')
      }
      return { status: 'accepted', accepted_through: 2 }
    },
  })
  let batch = make()
  assert.equal(await batch.register(a, '2026-12-06', false, false), 'legacy')
  assert.equal(await batch.register(a, '2026-12-06', true, false), 'legacy')
  assert.equal(await batch.register(b, '2026-12-06', true, true), 'legacy')
  assert.equal(await batch.register(c, '2026-12-06', true, false), 'batch')
  assert.equal(await batch.register(c, '2026-12-06', false, false), 'batch')
  at += 59999; await batch.flush(); assert.equal(requests.length, 0)
  at++; await batch.flush(); assert.deepEqual(requests[0], [{
    p_producer_id: browserId, p_play_day: '2026-12-06', p_from: 1, p_runs: [c],
  }, false])
  batch = make() // reconstruct client using same durable-store interface
  await batch.flush(true); assert.equal(requests.length, 1)
  at += 60000; await batch.flush(true)
  assert.deepEqual(requests[1], [{
    p_producer_id: browserId, p_play_day: '2026-12-06', p_from: 1, p_runs: [c, d],
  }, true])
  assert.equal(state.streams[browserId].rows.length, 0)
  assert.equal(state.streams[browserId].next, 3)
})
test('lease fence, stale completion, prefix ack and deterministic exact-ordinal terminal recovery', () => {
  const state = emptyLedger()
  for (let i = 1; i <= 35; i++) register(state, run(String(i)), '2026-12-07', true, false, () => 'old', 0)
  const first = claim(state, 60000, false)
  assert.equal(first.body.p_runs.length, 30)
  assert.equal(claim(state, 61000, true), undefined)
  const second = claim(state, 75100, false)
  settle(state, first, { status: 'accepted', accepted_through: 30 }, 75101, () => 'ignored')
  assert.equal(state.streams.old.rows.length, 35)
  settle(state, second, { status: 'invalid', accepted_through: 2, ordinal: 4, reason: 'receipt_conflict' }, 75102, () => 'replacement')
  assert.equal(state.streams.old.rows.length, 0)
  assert.equal(state.streams.old.rejected.payload.run_id, '4')
  assert.deepEqual(state.streams.replacement.rows.slice(0, 3).map(r => [r.n, r.payload.run_id]), [[1,'3'],[2,'5'],[3,'6']])
  assert.equal(state.streams.replacement.rows.length, 32)
})

test('JST streams share the active send and the minute after acceptance', () => {
  const state = emptyLedger(), at = Date.parse('2026-12-07T14:59:59Z')
  const previous = tokyoDay(at), next = tokyoDay(at + 2000)
  for (let i = 1; i <= 31; i++) register(state, run('prior-' + i), previous, true, false, () => 'prior', at)
  register(state, run('following-1'), next, true, false, () => 'following', at + 2000)
  const sent = claim(state, at + 2000, true)
  assert.equal(sent.body.p_runs.length, 30)
  assert.equal(claim(state, at + 2001, true), undefined)
  settle(state, sent, {status:'accepted', accepted_through:30}, at + 2002, () => 'unused')
  assert.equal(claim(state, at + 2003, true), undefined)
  assert.equal(claim(state, at + 62001, true), undefined)
  const remaining = claim(state, at + 62002, true)
  assert.equal(remaining.body.p_play_day, previous)
  assert.deepEqual(remaining.body.p_runs.map(r => r.run_id), ['prior-31'])
  settle(state, remaining, {status:'accepted', accepted_through:31}, at + 62002, () => 'unused')
  const tomorrow = claim(state, at + 122002, true)
  assert.equal(tomorrow.body.p_play_day, next)
  assert.deepEqual(tomorrow.body.p_runs.map(r => r.run_id), ['following-1'])
})

test('another day cannot send early when the server postponed the same game', () => {
 const state=emptyLedger(), at=Date.parse('2026-12-07T14:59:59Z');
 const prior=tokyoDay(at), next=tokyoDay(at+2000);
 register(state,run('prior-retry'),prior,true,false,()=> 'prior',at);
 const sent=claim(state,at,true);
 settle(state,sent,{status:'retry',retry_after_seconds:180},at,()=> 'unused',()=>0);
 register(state,run('next-retry'),next,true,false,()=> 'next',at+2000);
 assert.equal(claim(state,at+2000,true),undefined);
 assert.equal(claim(state,at+179999,true),undefined);
 const replay=claim(state,at+180000,true);
 assert.deepEqual(replay.body,sent.body);
 settle(state,replay,{status:'accepted',accepted_through:1},at+180000,()=> 'unused',()=>0);
 const follow=claim(state,at+240000,true);
 assert.equal(follow.body.p_play_day,next);
 assert.equal(follow.body.p_runs[0].run_id,'next-retry');
});

test('a throttled partial receipt keeps the valid uncredited tail and the shared server wait', () => {
 const s=emptyLedger(), at=Date.parse('2026-12-07T14:59:59Z');
 const prior=tokyoDay(at), following=tokyoDay(at+2000);
 const first=run('already-credited','medium'), tail=run('still-due','small');
 register(s,first,prior,true,false,()=> 'prior',at);
 register(s,tail,prior,true,false,()=> 'prior',at);
 const sent=claim(s,at,true);
 settle(s,sent,{status:'retry',accepted_through:1,retry_after_seconds:180},at,()=> 'unused',()=>0);
 register(s,run('next-date'),following,true,false,()=> 'following',at+2000);
 assert.equal(claim(s,at+60000,true),undefined);
 const retry=claim(s,at+180000,true);
 assert.equal(retry.body.p_producer_id,sent.body.p_producer_id);
 assert.equal(retry.body.p_play_day,prior);
 assert.equal(retry.body.p_from,2);
 assert.deepEqual(retry.body.p_runs,[tail]);
 settle(s,retry,{status:'accepted',accepted_through:2},at+180000,()=> 'unused',()=>0);
 assert.equal(claim(s,at+239999,true),undefined);
 assert.equal(claim(s,at+240000,true).body.p_play_day,following);
});

test('unproven slot rejection never reassigns a durable start or accepts a contradictory cursor', () => {
  for (const reply of [
    { reason:'receipt_conflict', ordinal:1 },
    { reason:'receipt_conflict', ordinal:1, accepted_through:1 },
    { reason:'receipt_conflict', ordinal:1, accepted_through:2 },
    { reason:'invalid_receipt', ordinal:1 },
    { reason:'invalid_receipt', ordinal:1, accepted_through:2 },
  ]) {
    const s=emptyLedger(), a=run('1fb404a9-6a52-4b05-8ab8-0ff1da84ef31'), b=run('1332af63-3909-4870-a108-0800fbd714ee')
    register(s,a,'2026-12-09',true,false,()=> 'original',1)
    register(s,b,'2026-12-09',true,false,()=> 'original',2)
    const sent=claim(s,60001,false)
    settle(s,sent,{status:'invalid',...reply},60002,()=> 'replacement',()=>0)
    assert.deepEqual(s.streams.original.rows.map(x => x.payload),[a,b])
    assert.equal(s.streams.original.rejected,undefined)
    assert.equal(s.streams.replacement,undefined)
    assert.equal(claim(s,120001,true),undefined)
    assert.deepEqual(claim(s,120002,false).body,sent.body)
  }
})

test('pinned receiver can prove a malformed row without a cursor while preserving its sibling', () => {
  const s=emptyLedger(), a={...run('1fb404a9-6a52-4b05-8ab8-0ff1da84ef31'), scenario_id:'unknown'}, b=run('1332af63-3909-4870-a108-0800fbd714ee')
  register(s,a,'2026-12-09',true,false,()=> 'original',1)
  register(s,b,'2026-12-09',true,false,()=> 'original',2)
  const sent=claim(s,60001,false)
  settle(s,sent,{status:'invalid',reason:'invalid_receipt',ordinal:1},60002,()=>'replacement',()=>0)
  assert.deepEqual(s.streams.original.rejected.payload,a)
  assert.deepEqual(s.streams.replacement.rows.map(x => x.payload),[b])
  assert.equal(s.routes[a.run_id],'batch')
})
