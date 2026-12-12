import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { runInNewContext } from 'node:vm'
import type { Result } from '../../src/domain/types'
import { createRecords, DEFAULT_PREFS, RULES_VERSION, SCENARIO_ID } from '../../src/integration/ranking'
import { prefix } from '../../src/integration/local'
import type { Entry, Remote } from '../../src/integration/protocol'
import { createProductionRemote } from '../../src/integration/protocol'

const start = '00000000-0000-4000-8000-000000000001'
const later = '00000000-0000-4000-8000-000000000002'
const third = '00000000-0000-4000-8000-000000000003'
const participant = '00000000-0000-4000-8000-000000000004'

function makeStorage() {
  const values = new Map<string, string>()
  return {
    get length() { return values.size },
    key(index: number) { return [...values.keys()][index] ?? null },
    getItem(key: string) { return values.get(key) ?? null },
    setItem(key: string, value: string) { values.set(key, value) },
    removeItem(key: string) { values.delete(key) },
  }
}

function result(runId: string, finalScore = 0, scenarioId = SCENARIO_ID): Result {
  return {
    runId, scenarioId, rulesVersion: RULES_VERSION, rental: { reindeerType: 'large', capacity: 6, forwardSpeed: 9 },
    reason: 'retired', delivered: 0, basePoints: 0, speedPoints: 0, accidents: [], accidentPenalty: 0,
    thefts: [], theftPenalty: 0, quotaShortfall: 8, quotaPenalty: 640, evaluationTotal: -640,
    finalScore, receipts: [], returnSkips: [], skippedSec: 0,
  }
}

test('keeps prefs and last result across loads and does not lower another rental’s best', () => {
  const store = makeStorage()
  let at = 0
  const first = createRecords({ storage: () => store, now: () => ++at })
  assert.equal(first.loadPrefs().lang, '')
  const prefs = { ...DEFAULT_PREFS, lang: 'pt-BR', sound: false, quality: 'low' as const,
    steady: true, keys: { left: 'KeyA' } }
  assert.deepEqual(first.savePrefs(prefs), { ok: true })
  first.onResult(result(start, 90))
  first.onResult({ ...result(later, 20), rental: { reindeerType: 'small', capacity: 2, forwardSpeed: 18 } })
  first.onResult(result(third, 400, 'other-scenario'))

  const anotherTab = createRecords({ storage: () => store })
  assert.deepEqual(anotherTab.loadPrefs(), prefs)
  assert.equal(anotherTab.getBest()?.runId, start)
  assert.equal(anotherTab.getBest(RULES_VERSION, 'other-scenario')?.runId, third)
  assert.equal(anotherTab.getLast()?.runId, third)
  assert.equal(anotherTab.pending, 0)
  assert.equal(anotherTab.unsaved, false)
})

test('unavailable, full or corrupt storage leaves current settings and result usable', async () => {
  const backing = makeStorage()
  backing.setItem(prefix + 'prefs', '{broken')
  const store = { ...backing, setItem() { throw new Error('QuotaExceededError') } }
  const records = createRecords({ storage: () => store })
  assert.equal(records.loadPrefs().lang, '')
  assert.equal(records.unsaved, true)
  assert.equal(records.savePrefs({ ...DEFAULT_PREFS, lang: 'vi' }).ok, false)
  assert.equal(records.loadPrefs().lang, 'vi')
  records.onStart(start, 'large')
  records.onResult(result(start))
  assert.equal(records.pending, 1)
  assert.deepEqual(records.getLast(), result(start))
  assert.deepEqual(records.getBest(), result(start))

  const inaccessible = createRecords({ storage: () => { throw new Error('SecurityError') } })
  inaccessible.onResult(result(later))
  assert.equal(inaccessible.getLast()?.runId, later)
  assert.equal(inaccessible.unsaved, true)
  await assert.rejects(() => inaccessible.getRanking(), /unavailable/)
})

test('anonymous and abandoned plays record only one start, named zero and retirement submit', async () => {
  const store = makeStorage()
  const calls: Entry[] = []
  const remote: Remote = { async submit(entry) { calls.push(entry) }, async rank() { return [] } }
  const records = createRecords({ storage: () => store, remote, newId: () => participant })
  records.onStart(start, 'large')
  records.onStart(start, 'large')
  records.onResult(result(start), ' \r ')
  records.onStart(later, 'small')
  records.onStart(third, 'large')
  records.onResult(result(third), '  Noël  ')
  await records.flush()
  assert.equal(records.pending, 0)
  assert.deepEqual(calls.filter(entry => entry.kind === 'start').map(entry => entry.runId), [start, later, third])
  assert.deepEqual(calls.filter(entry => entry.kind === 'result'), [
    { kind: 'result', runId: third, name: 'Noël', result: result(third), participantId: participant },
  ])
  assert.equal(records.getLast()?.reason, 'retired')
})

test('in-flight and offline retries reuse exact payload and never overwrite a newer result', async () => {
  const store = makeStorage()
  const attempts: Entry[] = []
  let failOld: () => void = () => {}
  const remote: Remote = { async submit(entry) {
    attempts.push(entry)
    if (entry.runId === start && attempts.length === 1) {
      await new Promise<void>((_resolve, reject) => { failOld = () => reject(new Error('response lost')) })
    }
  }, async rank() { return [] } }
  let at = 0
  const a = createRecords({ storage: () => store, remote, newId: () => participant, now: () => ++at })
  a.onResult(result(start, 90), 'Same name')
  await Promise.resolve()
  const b = createRecords({ storage: () => store, remote, now: () => ++at })
  b.onResult(result(later, 35), 'Same name')
  failOld()
  await Promise.all([a.flush(), b.flush()])
  assert.equal(a.getLast()?.runId, later)
  assert.equal(a.getBest()?.runId, start)
  assert.equal(b.pending, 0)
  assert.equal(attempts.filter(entry => entry.runId === start).length, 2)
  const oldAttempts = attempts.filter(entry => entry.runId === start)
  assert.deepEqual(oldAttempts[0], oldAttempts[1])
})

test('ranking waits for a pending submission, paginates ties, and makes read errors visible', async () => {
  const store = makeStorage()
  let resolved = false
  let release: () => void = () => {}
  const rows = Array.from({ length: 501 }, () => ({ rank: 1, displayName: 'Same name', score: 100, reindeerType: 'large' as const }))
  const remote: Remote = {
    async submit() { await new Promise<void>(resolve => { release = resolve }); resolved = true },
    async rank(offset, limit) {
      assert.equal(resolved, true)
      if (offset === 501) throw new Error('offline')
      return rows.slice(offset, offset + limit)
    },
  }
  const records = createRecords({ storage: () => store, remote, newId: () => participant })
  records.onResult(result(start), 'Player')
  const initial = records.getRanking(0, 500)
  await Promise.resolve()
  assert.equal(records.pending, 1)
  release()
  const page = await initial
  assert.equal(page.rows.length, 500)
  assert.equal(page.nextOffset, 500)
  const next = await records.getRanking(500, 500)
  assert.equal(next.rows.at(0)?.rank, page.rows.at(-1)?.rank)
  assert.equal(next.nextOffset, null)
  await assert.rejects(() => records.getRanking(501, 30), /offline/)
})

test('再登録後は旧版の送信待ちをそのまま保持し、現行版だけを再送する', async () => {
  const { createProductionRemote, LEGACY_RULES, LEGACY_SCENARIO } = await import('../../src/integration/protocol')
  const store = makeStorage()
  const legacy = { ...result(start, 0, LEGACY_SCENARIO), rulesVersion: LEGACY_RULES }
  store.setItem(prefix + 'outbox/start/' + start, JSON.stringify({ kind: 'start', runId: start, rental: 'large' }))
  store.setItem(prefix + 'outbox/result/' + start, JSON.stringify({
    kind: 'result', runId: start, name: 'Santa', participantId: participant, result: legacy,
  }))
  const secondRules = { rulesVersion: 'santa-autopilot-v2', scenarioId: 'christmas-flight-v2' }
  store.setItem(prefix + 'outbox/start/' + later, JSON.stringify({
    kind: 'start', runId: later, rental: 'large', ...secondRules,
  }))
  store.setItem(prefix + 'outbox/result/' + later, JSON.stringify({
    kind: 'result', runId: later, name: 'Santa', participantId: participant,
    result: { ...result(later), ...secondRules },
  }))
  const recentManual = [
    { id: '00000000-0000-4000-8000-000000000005', rulesVersion: 'santa-manual-v5' },
    { id: '00000000-0000-4000-8000-000000000006', rulesVersion: 'santa-manual-v6' },
  ]
  for (const { id, rulesVersion } of recentManual) {
    const previous = { rulesVersion, scenarioId: 'christmas-blocks-v5' }
    store.setItem(prefix + 'outbox/start/' + id, JSON.stringify({ kind: 'start', runId: id, rental: 'large', ...previous }))
    store.setItem(prefix + 'outbox/result/' + id, JSON.stringify({
      kind: 'result', runId: id, name: 'Santa', participantId: participant, result: { ...result(id), ...previous },
    }))
  }
  const v7 = { rulesVersion: 'santa-manual-v7', scenarioId: 'christmas-blocks-v7' }
  const v7Id = '00000000-0000-4000-8000-000000000007'
  store.setItem(prefix + 'outbox/result/' + v7Id, JSON.stringify({
    kind: 'result', runId: v7Id, name: 'Santa', participantId: participant, result: { ...result(v7Id), ...v7 },
  }))
  const retainedBefore = Object.fromEntries(Array.from({ length: store.length }, (_, i) => {
    const key = store.key(i)!
    return [key, store.getItem(key)]
  }))
  assert.equal(Object.keys(retainedBefore).length, 9)
  const current = result(third)
  const currentKey = prefix + 'outbox/result/' + third
  const currentValue = JSON.stringify({
    kind: 'result', runId: third, name: 'Santa', participantId: participant, result: current,
  })
  store.setItem(currentKey, currentValue)
  const realFetch = globalThis.fetch
  const sent: [string, string][] = []
  try {
    globalThis.fetch = async (url, init) => {
      sent.push([String(url).split('/').pop()!, String(init?.body)])
      if (sent.length === 1) throw Error('lost response')
      return new Response('true')
    }
    const remote = createProductionRemote({ origin: 'https://chameleonjp-lab.github.io', pathname: '/haken_no_santaclaus/' })
    const records = createRecords({ storage: () => store, remote })
    assert.equal(records.pending, 1)
    assert.equal(records.retainedRetired, 9)
    await records.flush()
    assert.equal(records.pending, 1)
    assert.equal(store.getItem(currentKey), currentValue)

    const resumed = createRecords({ storage: () => store, remote })
    await resumed.flush()
    await resumed.flushStarts(true)
    assert.equal(resumed.pending, 0)
    assert.equal(resumed.retainedRetired, 9)
    assert.deepEqual(sent.map(([rpc, body]) => {
      const payload = JSON.parse(body)
      return [rpc, payload.p_run_id, payload.p_rules_version, payload.p_scenario_id, payload.p_result]
    }), [
      ['santa_submit_result_v1', third, RULES_VERSION, SCENARIO_ID, current],
      ['santa_submit_result_v1', third, RULES_VERSION, SCENARIO_ID, current],
    ])
    assert.deepEqual(sent[0], sent[1])
    assert.equal(store.getItem(currentKey), null)
    assert.equal(store.length, 9)
    for (const [key, original] of Object.entries(retainedBefore)) assert.equal(store.getItem(key), original, key)
  } finally {
    globalThis.fetch = realFetch
  }
})

test('legacy overload keeps both starts and gates retries across reopen without blocking named results', async () => {
  const native = globalThis.fetch
  const store = makeStorage()
  const seen: {method:string; body:unknown}[] = []
  let at = Date.parse('2026-12-11T23:59:00+09:00')
  const remote = createProductionRemote({origin:'https://chameleonjp-lab.github.io',pathname:'/haken_no_santaclaus/'})!
  const reopen = () => createRecords({storage:()=>store, remote, now:()=>at, newId:()=>participant})
  let congested = true
  try {
    globalThis.fetch = async (url, options) => {
      const method = new URL(String(url)).pathname.split('/').at(-1)!
      assert.ok(method==='santa_record_start_v1'||method==='santa_submit_result_v1')
      seen.push({method,body:JSON.parse(String(options?.body))})
      if(congested&&method==='santa_record_start_v1') return new Response('gateway busy',{status:429,headers:{'Retry-After':'600'}})
      return Response.json(true)
    }
    const first = reopen()
    first.onStart(start,'small')
    await first.flush()
    assert.equal(seen.length,1)
    congested = false
    at += 120000
    const second = reopen()
    second.onStart(later,'large')
    second.onResult(result(third),'Test')
    await second.flush()
    await first.flush()
    assert.deepEqual(seen.map(c=>c.method),['santa_record_start_v1','santa_submit_result_v1'])
    assert.equal(second.pending,2)
    at += 480000 - 1
    await second.flush()
    assert.equal(seen.length,2,'neither tab may retry a millisecond too early')
    at++
    await second.flush()
    assert.equal(seen.length,4)
    const recovered = seen.slice(2)
    assert.ok(recovered.some(v=>JSON.stringify(v)===JSON.stringify(seen[0])),'resend the exact old packet')
    assert.deepEqual(recovered.map(v=>(v.body as {p_run_id:string}).p_run_id).sort(),[start,later])
    assert.equal(second.pending,0)
    await first.flush()
    assert.equal(seen.length,4,'confirmed receipts are not resent')
  } finally { globalThis.fetch = native }
})

test('legacy network failures back off without a header and a stalled start does not block ranking reads', {timeout:2000}, async () => {
  const store = makeStorage()
  let at = 0, tries = 0
  let release = () => {}, signalStarted = () => {}
  const started = new Promise<void>(resolve => { signalStarted = resolve })
  const remote: Remote = {
    async submit(entry) {
      assert.equal(entry.runId,start)
      if (++tries < 3) throw new Error('network down')
      await new Promise<void>(resolve => { release = resolve; signalStarted() })
    },
    async rank() { return [] },
  }
  const open = () => createRecords({ storage:()=>store, remote, now:()=>at })
  const first = open()
  first.onStart(start,'small')
  await first.flush()
  const second = open()
  at = 59999
  await second.flush()
  assert.equal(tries,1)
  at = 60000
  await second.flush()
  assert.equal(tries,2)
  at = 179999
  await second.flush()
  assert.equal(tries,2)
  at = 180000
  const flush = second.flush()
  await started
  try {
    assert.equal(tries,3)
    assert.equal(second.sending,true)
    assert.deepEqual(await second.getRanking(),{rows:[],nextOffset:null})
    assert.equal(second.sending,true,'reading ranking must finish while the start request remains blocked')
  } finally {
    release()
    await flush
  }
  assert.equal(second.pending,0)
})

test('the result screen fetch paints rankings without waiting for old start uploads', async () => {
  const source = await readFile(new URL('../../src/main.ts',import.meta.url),'utf8')
  const actualCaller = source.match(/^async function fetchTop\(\) \{[\s\S]*?^\}/m)?.[0]
  assert.ok(actualCaller, 'exercise the actual result-screen ranking caller')
  const calls: string[] = []
  let releaseStart = () => {}, releaseScore = () => {}
  const startInFlight = new Promise<void>(r=>{releaseStart=r})
  const scoreInFlight = new Promise<void>(r=>{releaseScore=r})
  const row = {rank:1,displayName:'Already accepted',score:42,reindeerType:'large' as const}
  const stableStore = makeStorage()
  const records=createRecords({storage:()=>stableStore,newId:()=>participant,remote:{
    async submit(e) {
      calls.push(e.kind)
      await (e.kind==='start'?startInFlight:scoreInFlight)
    },
    async rank() { calls.push('rank');return [row] },
  }})
  // The caller is the exact shipped function; DOM paint and transport are isolated.
  const state = {records,topRequest:0,topStatus:'idle',topRows:[] as typeof row[],paint:()=>{calls.push('paint')}}
  const fetchTop = runInNewContext(actualCaller+'; fetchTop',state) as ()=>Promise<void>
  state.records.onStart(start,'small')
  state.records.onResult(result(later,42),'Fixture')
  const pendingFetch = fetchTop()
  const tick = ()=>new Promise<void>(r=>setImmediate(r))
  try {
    await tick()
    assert.ok(calls.includes('start')&&calls.includes('result'))
    assert.ok(!calls.includes('rank'),'pending named score must still be submitted before the read')
    releaseScore()
    await tick()
    assert.equal(state.topStatus,'loaded','held old start may not block the real results caller')
    assert.deepEqual(state.topRows,[row])
    assert.deepEqual(calls.slice(-2),['rank','paint'])
    assert.equal(state.records.sending,true,'old start response is still held')
  } finally {
    releaseStart()
    releaseScore()
    await pendingFetch
    await state.records.flush()
  }
})

test('staged starts survive closing after LocalStorage returns before IndexedDB', async () => {
  const backing = makeStorage()
  const registrations: Array<{runId: string, day: string}> = []
  let writes = false
  let durable = false
  let t = Date.parse('2026-12-06T23:59:50+09:00')
  const storage = () => ({ ...backing, setItem(k: string, v: string) {
    if (!writes) throw new Error('fixture LocalStorage unavailable')
    backing.setItem(k, v)
  } })
  const batch = {
    async register(run: {run_id:string}, day:string) {
      if(!durable) throw new Error('fixture IndexedDB unavailable')
      registrations.push({runId:run.run_id,day})
      return 'batch' as const
    },
    async flush() {}
  }
  const tab = createRecords({storage, now:()=>t, batch, batchEnabled:true})
  tab.onStart(start,'medium')
  await tab.flushStarts()
  assert.deepEqual(registrations,[])
  writes=true
  t+=20000 // next JST date
  await tab.flushStarts()
  assert.deepEqual(registrations,[])
  durable=true
  const reopened=createRecords({storage,now:()=>t,batch,batchEnabled:true})
  await reopened.flushStarts()
  await reopened.flushStarts()
  assert.deepEqual(registrations,[{runId:start,day:'2026-12-06'}])
})

test('a staged journal cannot route a receipt a sibling already claimed as legacy', async () => {
  const backing=makeStorage()
  let writes=false, ledgerAvailable=false
  const seen: string[]=[]
  const storage=()=>({...backing,setItem(k:string,v:string){
    if(!writes)throw Error('fixture LocalStorage unavailable')
    backing.setItem(k,v)
  }})
  const batch={
    async register(run:{run_id:string}){
      if(!ledgerAvailable)throw Error('fixture IDB unavailable')
      seen.push(run.run_id)
      return 'batch' as const
    },
    async flush(){}
  }
  const client=createRecords({storage,batch,batchEnabled:true})
  client.onStart(start,'large')
  await client.flushStarts()
  writes=true
  // An older tab has already submitted this exact receipt, so only ownership remains.
  backing.setItem(prefix+'start-route-owner/'+start,JSON.stringify('legacy'))
  ledgerAvailable=true
  await client.flushStarts()
  client.onStart(later,'medium')
  await client.flushStarts()
  assert.deepEqual(seen,[later])
  assert.equal(backing.getItem(prefix+'start-route-owner/'+start),JSON.stringify('legacy'))
  assert.equal(backing.getItem(prefix+'start-route-journal/'+start),null)
})

test('a hidden legacy retry deadline does not pause the separate result registration', async () => {
  const store=makeStorage()
  const calls: Entry[]=[]
  const remote:Remote={async submit(entry){calls.push(entry)},async rank(){return []}}
  const legacyOutbox={save:async()=>{},list:async()=>[],remove:async()=>{},readRetry:async()=>{throw new Error('pending retry deadline cannot be read')}}
  const records=createRecords({storage:()=>store,remote,legacyOutbox,newId:()=>participant})
  records.onStart(start,'large')
  records.onResult(result(later,30),'Player')
  await records.flush()
  assert.deepEqual(calls.map(x=>[x.kind,x.runId]),[['result',later]])
})
