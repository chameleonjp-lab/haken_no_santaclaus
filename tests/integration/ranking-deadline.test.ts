import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createProductionRemote } from '../../src/integration/protocol'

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
