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
]

test.use({ serviceWorkers: 'block' })

test('開始の再送待ち中に記名結果を受理し、応答消失と遅着でも1勤務を維持する', async ({ appPage: page, context }) => {
  const db = new PGlite()
  const starts: unknown[] = [], results: unknown[] = [], unexpected: string[] = []
  const dist = resolve('dist')
  const pending = () => page.evaluate(() => {
    const prefix = 'haken-no-santaclaus:v1:'
    const retry = JSON.parse(localStorage.getItem(prefix + 'legacy-start-retry/v1') ?? 'null')
    return {
      delay: retry ? retry.due - Date.now() : null,
      keys: Object.keys(localStorage).filter(k => k.startsWith(prefix + 'outbox/'))
        .map(k => k.slice((prefix + 'outbox/').length)).sort(),
    }
  })
  const snapshot = async () => ({
    runs: (await db.query('select * from santa_records_private.runs')).rows,
    stats: (await db.query('select * from public.santa_play_stats_v1()')).rows,
    board: (await db.query('select * from public.santa_ranking_page_v1(0,20)')).rows,
  })

  try {
    await db.exec('create role anon; create role authenticated; create role service_role bypassrls')
    for (const file of migrations) await db.exec(await readFile(resolve('db', file), 'utf8'))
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
      if (!url.startsWith(rpc) || !['santa_record_start_v1', 'santa_submit_result_v1', 'santa_ranking_page_v1'].includes(endpoint)
          || !['OPTIONS', 'POST'].includes(req.method())) {
        unexpected.push(new URL(url).protocol + new URL(url).pathname)
        return route.abort()
      }
      if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors })
      const p = req.postDataJSON()
      const args = [p.p_game_slug, p.p_rules_version, p.p_scenario_id]
      if (endpoint === 'santa_record_start_v1' && starts.push(p) === 1) {
        return route.fulfill({ status: 503, headers: { ...cors, 'Retry-After': '600' }, body: '' })
      }
      const json = await db.transaction(async tx => {
        await tx.exec('set local role anon')
        if (endpoint === 'santa_ranking_page_v1') {
          return (await tx.query('select * from public.santa_ranking_page_v1($1,$2,$3,$4,$5)',
            [...args, p.p_offset, p.p_limit])).rows
        }
        const response = endpoint === 'santa_record_start_v1'
          ? await tx.query<{ok:boolean}>('select public.santa_record_start_v1($1,$2,$3,$4,$5) as ok',
            [...args, p.p_run_id, p.p_reindeer_type])
          : await tx.query<{ok:boolean}>('select public.santa_submit_result_v1($1,$2,$3,$4,$5,$6,$7::jsonb) as ok',
            [...args, p.p_run_id, p.p_participant_id, p.p_display_name, JSON.stringify(p.p_result)])
        expect(response.rows[0].ok).toBe(true)
        return response.rows[0].ok
      })
      // Lose only the response, after commit. The ranking read still sees the score.
      if (endpoint === 'santa_submit_result_v1' && results.push(p) === 1) return route.abort()
      return route.fulfill({ headers: cors, json })
    })

    await page.goto(game)
    await page.locator('#name').fill('Snow')
    await tap(page, 'chooseRental')
    await page.locator('[data-act=rental][data-value=large]').tap({force:true})
    await expect(act(page, 'start')).toBeEnabled({ timeout: 20000 })
    expect(starts).toHaveLength(0)
    await tap(page, 'start')
    await expect.poll(async () => (await pending()).delay).toBe(600_000)
    expect(starts).toHaveLength(1)
    await expect(act(page, 'accept')).toHaveCount(5)
    const { p_run_id: id } = starts[0] as { p_run_id:string }
    expect(starts[0]).toMatchObject({p_reindeer_type:'large'})
    expect((await pending()).keys).toEqual(['start/' + id])
    expect((await snapshot()).runs).toEqual([])

    for (const action of ['close','pause','retire','retireNow']) await tap(page, action)
    await expect(page.locator('.result')).toBeVisible()
    await expect(page.locator('.result-ranks')).toContainText('Snow')
    expect(results).toHaveLength(1)
    expect(results[0]).toMatchObject({p_run_id:id, p_display_name:'Snow',
      p_result:{runId:id, reason:'retired', finalScore:0, rental:{reindeerType:'large'}}})
    expect((await pending()).keys).toEqual(['result/' + id, 'start/' + id])
    const first = await snapshot()
    expect(first.runs).toEqual([expect.objectContaining({run_id:id,display_name:'Snow',score:0,reindeer_type:'large'})])
    expect(first.board).toEqual([{rank_no:1,display_name:'Snow',score:0,reindeer_type:'large'}])
    expect(first.stats).toEqual([{total_play_count:1,player_count:1}])

    await page.evaluate(() => window.dispatchEvent(new Event('online')))
    await expect.poll(async () => (await pending()).keys).toEqual(['start/' + id])
    expect(results).toEqual([results[0],results[0]])
    expect(starts).toHaveLength(1)
    expect(await snapshot()).toEqual(first)

    await page.clock.fastForward(600_000)
    await page.evaluate(() => window.dispatchEvent(new Event('online')))
    await expect.poll(pending).toEqual({delay:null,keys:[]})
    expect(starts).toEqual([starts[0],starts[0]])
    expect(results).toHaveLength(2)
    expect(await snapshot()).toEqual(first)
    expect(unexpected).toEqual([])
  } finally {
    await page.close()
    await context.unrouteAll({behavior:'wait'})
    await db.close()
  }
})
