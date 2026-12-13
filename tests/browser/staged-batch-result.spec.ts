import { PGlite } from '@electric-sql/pglite'
import { readFile } from 'node:fs/promises'
import { resolve, sep } from 'node:path'
import { act, expect, tap, test } from './fixture'

const game = 'https://chameleonjp-lab.github.io/haken_no_santaclaus/'
const rpc = 'https://mlpnjgezrnhdxsxolyzj.supabase.co/rest/v1/rpc/'
const cors = {
  'access-control-allow-origin': new URL(game).origin,
  'access-control-allow-methods': 'POST, OPTIONS',
  'access-control-allow-headers': 'apikey, content-type, accept',
  'access-control-expose-headers': 'Retry-After',
}
// A blob URL's pathname contains the embedded origin. Only a local registry
// lookup is safe to continue; an HTTP URL with the same UUID must still fail.
function isGameBlob(method: string, raw: string) {
  const url = new URL(raw)
  const origin = new URL(game).origin
  const base = 'blob:' + origin + '/'
  return method === 'GET' && url.protocol === 'blob:' && url.origin === origin
    && raw.startsWith(base)
    && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(raw.slice(base.length))
}

const migrations = [
  '20261201_santa_records_v1.sql', '20261204_santa_play_stats_v1.sql',
  '20261205_santa_flight_v8.sql', '20261205_santa_current_ranking.sql',
  '20261207_santa_start_batch_v1.sql', '20261207_santa_start_window_v1.sql',
]

test.use({ serviceWorkers: 'block' })

// Test-only build. Keep the shipped dist (fingerprinted before tests) untouched.
async function stagedBuild(outDir: string) {
  const { build, normalizePath } = await import('vite')
  const target = normalizePath(resolve('src/integration/ranking.ts'))
  const gate = 'const batchOptIn = false // Release gate:'
  let replacements = 0
  await build({
    build: { outDir, emptyOutDir: false },
    plugins: [{
      name: 'isolated-santa-batch-test', enforce: 'pre',
      configResolved(config) {
        expect(resolve(config.root, config.build.outDir)).toBe(resolve(outDir))
        expect(resolve(outDir).startsWith(resolve('dist') + sep)).toBe(false)
        expect(resolve(outDir)).not.toBe(resolve('dist'))
      },
      transform(code, id) {
        if (normalizePath(id) !== target) return
        expect(code.split(gate)).toHaveLength(2)
        replacements++
        return code.replace(gate, 'const batchOptIn = true // Release gate:')
      },
    }],
  })
  expect(replacements).toBe(1)
  expect(await readFile(target, 'utf8')).toContain(gate)
}

type Receipt = {run_id:string; reindeer_type:string; rules_version:string; scenario_id:string}
type Packet = {p_producer_id:string; p_play_day:string; p_from:number; p_runs:Receipt[]}

test('隔離版だけで2勤務を一括送信し、日付またぎ・応答消失・再読込でも記名結果を重複させない', async ({ appPage: page, context }, info) => {
  const dist = info.outputPath('isolated-santa')
  await stagedBuild(dist)
  const db = new PGlite()
  const packets: Packet[] = [], results: string[] = [], unexpected: string[] = []
  // Read only; never seed the queue or fake a browser receipt.
  const ledger = () => page.evaluate(() => new Promise<{
    id: string; day: string; ids: string[]; failures: number; retryIn: number
  }>((done, fail) => {
    const open = indexedDB.open('haken-no-santaclaus-start-batch-v1')
    open.onupgradeneeded = () => open.transaction!.abort()
    open.onerror = () => fail(open.error)
    open.onsuccess = () => {
      const tx = open.result.transaction('ledger', 'readonly')
      const request = tx.objectStore('ledger').get('global')
      tx.onabort = () => fail(tx.error)
      tx.oncomplete = () => {
        open.result.close()
        const streams = request.result?.streams ?? {}
        const [id] = Object.keys(streams)
        if (Object.keys(streams).length !== 1) return fail(new Error('expected exactly one stream'))
        const s = streams[id]
        done({id, day:s.day, ids:s.rows.map((r: {payload:{run_id:string}}) => r.payload.run_id),
          failures:s.failures, retryIn:(s.backoff ?? 0) - Date.now()})
      }
    }
  }))
  const owners = () => page.evaluate(() => Object.keys(localStorage).filter(k =>
    k.startsWith('haken-no-santaclaus:v1:start-route-owner/') && localStorage.getItem(k) === '"batch"').length)
  const snapshot = async () => ({
    runs: (await db.query('select * from santa_records_private.runs order by run_id')).rows,
    stats: (await db.query('select * from public.santa_play_stats_v1()')).rows,
    board: (await db.query('select * from public.santa_ranking_page_v1(0,20)')).rows,
    days: (await db.query('select play_day::text as day,total from santa_records_private.start_count_days_v1')).rows,
    owners: (await db.query('select producer_id,play_day::text as day,ordinal,run_id from santa_records_private.start_batch_ownership_v1 order by ordinal')).rows,
  })

  try {
    await db.exec('create role anon; create role authenticated; create role service_role bypassrls')
    for (const file of migrations) await db.exec(await readFile(resolve('db', file), 'utf8'))
    // Simulate yesterday's rollout in this disposable store, relative to SQL's clock.
    expect((await db.query('select santa_records_private.set_start_batch_v1(true) as ok')).rows).toEqual([{ok:true}])
    const [{day}] = (await db.query<{day:string}>(`update santa_records_private.start_batch_control_v1
      set first_day=first_day-1 where singleton returning first_day::text as day`)).rows
    await page.clock.setSystemTime(new Date(day + 'T23:59:30+09:00'))
    // No HTTP passthrough: even the official origin is served from disk.
    await context.routeWebSocket('**/*', ws => { unexpected.push('websocket'); void ws.close() })
    await context.route('**/*', async route => {
      const req = route.request(), url = req.url()
      if (isGameBlob(req.method(), url)) return route.continue()
      if (req.method() === 'GET' && url.startsWith(game)) {
        const file = resolve(dist, decodeURIComponent(new URL(url).pathname.slice(new URL(game).pathname.length)) || 'index.html')
        if (file.startsWith(dist + sep)) return route.fulfill({ path: file })
      }
      const endpoint = url.slice(rpc.length)
      if (!url.startsWith(rpc) || !['santa_record_start_batch_v1', 'santa_submit_result_v1', 'santa_ranking_page_v1'].includes(endpoint)
          || !['OPTIONS', 'POST'].includes(req.method())) {
        unexpected.push(new URL(url).protocol + new URL(url).pathname)
        return route.abort()
      }
      if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors })
      const p = req.postDataJSON()
      const args = [p.p_game_slug, p.p_rules_version, p.p_scenario_id]
      const json = await db.transaction(async tx => {
        await tx.exec('set local role anon')
        if (endpoint === 'santa_record_start_batch_v1') {
          const {rows:[{ack}]} = await tx.query<{ack:unknown}>(
            'select public.santa_record_start_batch_v1($1,$2,$3,$4::jsonb) as ack',
            [p.p_producer_id, p.p_play_day, p.p_from, JSON.stringify(p.p_runs)])
          expect(ack).toEqual({status:'accepted',accepted_through:2})
          return ack
        }
        if (endpoint === 'santa_ranking_page_v1') {
          return (await tx.query('select * from public.santa_ranking_page_v1($1,$2,$3,$4,$5)',
            [...args, p.p_offset, p.p_limit])).rows
        }
        const response = await tx.query<{ok:boolean}>('select public.santa_submit_result_v1($1,$2,$3,$4,$5,$6,$7::jsonb) as ok',
          [...args, p.p_run_id, p.p_participant_id, p.p_display_name, JSON.stringify(p.p_result)])
        expect(response.rows[0].ok).toBe(true)
        results.push(p.p_run_id)
        return response.rows[0].ok
      })
      if (endpoint === 'santa_record_start_batch_v1' && packets.push(p) === 1) return route.abort()
      return route.fulfill({headers:cors, json})
    })

    await page.goto(game)
    await page.locator('#name').fill('Snow')
    await tap(page, 'chooseRental')
    for (const [i, rental] of ['large','medium'].entries()) {
      await page.locator('[data-act=rental][data-value=' + rental + ']').tap({force:true})
      await expect(act(page, 'start')).toBeEnabled({timeout:20000})
      await tap(page, 'start')
      await expect(act(page, 'accept')).toHaveCount(5)
      await expect.poll(owners).toBe(i+1)
      if (i === 0) {
        for (const action of ['close','pause','retire','retireNow']) await tap(page, action)
        await expect(page.locator('.result-ranks')).toContainText('Snow')
        await tap(page, 'again')
      }
    }
    const queued = await ledger()
    expect(queued.day).toBe(day)
    expect(queued.ids).toHaveLength(2)
    expect(new Set(queued.ids).size).toBe(2)
    expect(results).toEqual([queued.ids[0]])
    const named = await snapshot()
    expect(named.stats).toEqual([{total_play_count:1,player_count:1}])
    expect(named.board).toEqual([{rank_no:1,display_name:'Snow',score:0,reindeer_type:'large'}])
    expect(packets).toEqual([])

    await page.clock.fastForward(60_000)
    await expect.poll(async () => (await ledger()).failures).toBe(1)
    const retained = await ledger()
    expect(retained.ids).toEqual(queued.ids)
    expect(retained.retryIn).toBeGreaterThanOrEqual(60_000)
    expect(retained.retryIn).toBeLessThanOrEqual(75_000)
    expect(packets).toEqual([{p_producer_id:queued.id,p_play_day:day,p_from:1,
      p_runs:queued.ids.map((run_id,i) => ({run_id,rules_version:'santa-manual-v8',
        scenario_id:'christmas-blocks-v7',reindeer_type:i ? 'medium' : 'large'}))}])
    const committed = await snapshot()
    expect(committed.runs).toHaveLength(2)
    expect(committed.runs).toContainEqual(named.runs[0])
    expect(committed.board).toEqual(named.board)
    expect(committed.stats).toEqual([{total_play_count:2,player_count:1}])
    expect(committed.days).toEqual([{day,total:2}])
    expect(committed.owners).toEqual(queued.ids.map((run_id,i) =>
      ({run_id,ordinal:i+1,day,producer_id:queued.id})))

    await page.reload()
    await expect(act(page, 'chooseRental')).toBeVisible({timeout:20000})
    await page.evaluate(() => window.dispatchEvent(new Event('online')))
    expect((await ledger()).ids).toEqual(queued.ids)
    expect(packets).toHaveLength(1)
    await page.clock.fastForward(80_000)
    await expect.poll(async () => (await ledger()).ids).toEqual([])
    expect(packets).toEqual([packets[0],packets[0]])
    expect(results).toEqual([queued.ids[0]])
    expect(await snapshot()).toEqual(committed)
    expect(unexpected).toEqual([])
  } finally {
    await page.close()
    await context.unrouteAll({behavior:'wait'})
    await db.close()
  }
})
