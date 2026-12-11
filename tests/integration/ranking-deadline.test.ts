import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createProductionRemote } from '../../src/integration/protocol'
import { createBatch, tokyoDay } from "../../src/integration/start-batch.mjs"

test('legacy and batch keep deadlines without the static AbortSignal helper', async () => {
  const NativeTimeout = AbortSignal.timeout
  const nativeTimer = globalThis.setTimeout
  const nativeFetch = globalThis.fetch
  const seen: { endpoint: string; body: unknown; keepalive?: boolean }[] = []
  const delays: number[] = []
  const remote = createProductionRemote({ origin:'https://chameleonjp-lab.github.io',pathname:'/haken_no_santaclaus/' })!
  const entry = { kind:'start' as const, runId:'08000000-0000-4000-8000-000000000099',rental:'small' as const }
  const stall = (signal: AbortSignal) => new Promise<never>((_,reject) => signal.addEventListener('abort',() => reject(signal.reason),{once:true}))
  let phase = 'headers', fired = 0
  try {
    Reflect.set(AbortSignal,'timeout',undefined)
    globalThis.setTimeout = ((handler: () => void, ms: number) => {
      delays.push(ms)
      return nativeTimer(() => { fired++; handler() },10)
    }) as typeof setTimeout
    globalThis.fetch = async (input, options) => {
      assert.ok(options?.signal,'the fallback must attach an abort signal')
      const signal=options.signal
      assert.equal(options.credentials,'omit')
      assert.equal(options.redirect,'error')
      seen.push({endpoint:new URL(String(input)).pathname.split('/').at(-1)!,body:JSON.parse(String(options.body)),keepalive:options.keepalive})
      if(phase==='headers')return stall(signal)
      if(phase==='body')return new Response(new ReadableStream({
        start(stream) { signal.addEventListener('abort',()=>stream.error(signal.reason),{once:true}) },
      }))
      return Response.json(true)
    }
    await assert.rejects(remote.submit(entry),{name:'AbortError'})
    phase='body'
    const body = { p_producer_id:'09000000-0000-4000-8000-000000000099',p_play_day:'2026-12-11',p_from:1,
      p_runs:[{run_id:entry.runId,rules_version:'santa-manual-v8',scenario_id:'christmas-blocks-v7',reindeer_type:entry.rental}] }
    await assert.rejects(remote.submitStartBatch!(body,true),{name:'AbortError'})
    phase='ok'
    await remote.submit(entry)
    assert.deepEqual(seen[0],seen[2],'retry preserves exact old route and original ID')
    assert.deepEqual(seen[1],{endpoint:'santa_record_start_batch_v1',body,keepalive:true})
    assert.deepEqual(delays,[8000,8000,8000])
    await new Promise(resolve=>nativeTimer(resolve,20))
    assert.equal(fired,2,'a successful response clears the fallback timer')
  } finally {
    Reflect.set(AbortSignal,'timeout',NativeTimeout)
    globalThis.setTimeout=nativeTimer
    globalThis.fetch=nativeFetch
  }
})

test('the browser-native timeout is preferred when available', async () => {
  const NativeTimeout = AbortSignal.timeout
  const nativeTimer = globalThis.setTimeout
  const nativeFetch = globalThis.fetch
  const signal = new AbortController().signal
  let timeoutMs = 0, usedSignal: AbortSignal | null | undefined
  try {
    Reflect.set(AbortSignal,'timeout',(ms: number) => { timeoutMs=ms;return signal })
    Reflect.set(globalThis,'setTimeout',() => assert.fail('native signal must not create a duplicate timer'))
    globalThis.fetch = async (_input, options) => {
      usedSignal=options?.signal
      return Response.json([])
    }
    const remote = createProductionRemote({origin:'https://chameleonjp-lab.github.io',pathname:'/haken_no_santaclaus/'})!
    assert.deepEqual(await remote.rank(0,10),[])
    assert.equal(timeoutMs,8000)
    assert.equal(usedSignal,signal)
  } finally {
    Reflect.set(AbortSignal,'timeout',NativeTimeout)
    globalThis.setTimeout=nativeTimer
    globalThis.fetch=nativeFetch
  }
})

test('HTTP overload waits across date streams and reopens without dropping the original packet', async () => {
  const nativeFetch = globalThis.fetch
  const originalNow = Date.now
  const remote = createProductionRemote({ origin:'https://chameleonjp-lab.github.io', pathname:'/haken_no_santaclaus/' })!
  const first = Date.parse('2026-12-11T23:58:00+09:00')
  let t = first
  Date.now = () => t
  try {
    for (const status of [429, 503]) {
      t = first
      const ledger = {routes:{}, streams:{}}
      const seen: unknown[] = []
      let sequence = 0
      const reopen = () => createBatch({
        transact: async action => action(ledger), now: () => t, jitter: () => 0,
        newId: () => '09000000-0000-4000-8000-00000000000' + ++sequence,
        submit: remote.submitStartBatch!,
      })
      globalThis.fetch = async (url, options) => {
        assert.match(String(url), /\/santa_record_start_batch_v1$/)
        seen.push(JSON.parse(String(options?.body)))
        if (seen.length === 1) return new Response('overloaded without JSON', {status, headers: {
          'Retry-After': status === 429 ? '600' : new Date(t + 600000).toUTCString(),
        }})
        return Response.json({ status:'accepted', accepted_through:1 })
      }
      const record = {run_id:'08000000-0000-4000-8000-000000000099',rules_version:'santa-manual-v8',scenario_id:'christmas-blocks-v7',reindeer_type:'small' as const}
      const old = reopen()
      await old.register(record, tokyoDay(t), true, false)
      t += 60000
      await old.flush()
      assert.equal(seen.length,1)
      const next = reopen()
      t += 120000
      await next.register({...record,run_id:'08000000-0000-4000-8000-000000000098'},tokyoDay(t),true,false)
      await next.flush(true)
      assert.equal(seen.length,1,'the next tab and JST date must obey the declared floor')
      t = first + 660000 - 1
      await next.flush(true)
      assert.equal(seen.length,1)
      t++
      await next.flush(true)
      assert.deepEqual(seen[1],seen[0],'retry keeps producer, original JST day, ordinal and run ID')
      await next.flush(true)
      assert.equal(seen.length,2,'confirmed receipt cannot be repeated')
      t += 60000
      await next.flush(true)
      assert.equal(seen.length,3,'later valid date resumes normally')
    }
  } finally {
    globalThis.fetch = nativeFetch
    Date.now = originalNow
  }
})

test('batch ignores unavailable or invalid hints, and does not acknowledge legacy or ranking', async () => {
  const nativeFetch = globalThis.fetch
  const remote = createProductionRemote({ origin:'https://chameleonjp-lab.github.io', pathname:'/haken_no_santaclaus/' })!
  const body = { p_producer_id:'09000000-0000-4000-8000-000000000099',p_play_day:'2026-12-11',p_from:1,p_runs:[] }
  try {
    for (const headers of [{}, {'Retry-After':'1.5'}, {'Retry-After':'Fri, 2026 GMT'}, {'Retry-After':'360, 720'}]) {
      globalThis.fetch = async () => new Response('no valid header', {status:503,headers:headers as HeadersInit})
      await assert.rejects(remote.submitStartBatch!(body,false), /503/)
    }
    globalThis.fetch = async () => new Response('not a temporary overload', {status:400,headers:{'Retry-After':'600'}})
    await assert.rejects(remote.submitStartBatch!(body,false), /400/)
    globalThis.fetch = async () => new Response('large hint', {status:503,headers:{'Retry-After':'999999999'}})
    assert.deepEqual(await remote.submitStartBatch!(body,false),{status:'retry',retry_after_seconds:86400})
    await assert.rejects(remote.submit({kind:'start',runId:'08000000-0000-4000-8000-000000000099',rental:'small'}), {message:'Start recording is temporarily unavailable'})
    await assert.rejects(remote.rank(0,10),/503/)
    globalThis.fetch = async () => Response.json({status:'accepted',accepted_through:1},{headers:{'Retry-After':'600'}})
    assert.deepEqual(await remote.submitStartBatch!(body,false),{status:'accepted',accepted_through:1})
  } finally { globalThis.fetch = nativeFetch }
})
