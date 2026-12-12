import type { BatchBody } from './start-batch.mjs'
import type { ReindeerType, Result } from '../domain/types'

import { RULES_VERSION, SCENARIO_ID } from '../domain/rules'

export { RULES_VERSION, SCENARIO_ID }
export const GAME_ID = 'haken_no_santaclaus'
export const LEGACY_RULES = 'santa-autopilot-v1'
export const LEGACY_SCENARIO = 'christmas-flight-v1'
const project = 'https://mlpnjgezrnhdxsxolyzj.supabase.co'
const publishableKey = 'sb_publishable_drzcy0v97knU6FgjqSgBHw_0A9XPdFM'
const officialOrigin = 'https://chameleonjp-lab.github.io'
const officialPath = '/haken_no_santaclaus/'

export const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
export const isRental = (value: unknown): value is ReindeerType =>
  value === 'large' || value === 'medium' || value === 'small'

export type StartEntry = { kind: 'start'; runId: string; rental: ReindeerType; rulesVersion?: string; scenarioId?: string }
export type ResultEntry = { kind: 'result'; runId: string; result: Result; name: string; participantId: string }
export type Entry = StartEntry | ResultEntry
export type RankingRow = { rank: number; displayName: string; score: number; reindeerType: ReindeerType }
export type RankingPage = { rows: RankingRow[]; nextOffset: number | null }
export type Remote = {
  submit(entry: Entry): Promise<void>
  submitStartBatch?(body: BatchBody, keepalive: boolean): Promise<unknown>
  rank(offset: number, limit: number): Promise<RankingRow[]>
}

export function normalizeName(value: string) {
  return [...value.replace(/[\u0000-\u001f\u007f-\u009f]/g, '').trim()].slice(0, 20).join('').trimEnd()
}

function retryAfterSeconds(header: string | null): number | undefined {
  const value = header?.trim()
  if (!value) return
  // Do not interpret an arbitrary string (including a fractional number) as a date.
  const isHttpDate = /^(?:[A-Za-z]{3}, \d{2} [A-Za-z]{3} \d{4} \d{2}:\d{2}:\d{2} GMT|[A-Za-z]+, \d{2}-[A-Za-z]{3}-\d{2} \d{2}:\d{2}:\d{2} GMT|[A-Za-z]{3} [A-Za-z]{3} {1,2}\d{1,2} \d{2}:\d{2}:\d{2} \d{4})$/
  const seconds = /^\d+$/.test(value) ? Number(value)
    : isHttpDate.test(value) ? Math.ceil((Date.parse(value.endsWith(' GMT') ? value : value + ' GMT') - Date.now()) / 1000) : NaN
  if (Number.isFinite(seconds)) return Math.min(86400, Math.max(0, seconds))
}

export class LegacyStartRetry extends Error {
  constructor(readonly seconds: number) { super('Start recording is temporarily unavailable') }
}

export function createProductionRemote(location: Pick<Location, 'origin' | 'pathname'> | undefined): Remote | undefined {
  if ((location?.origin !== officialOrigin && location?.origin !== 'https://chameleonjp.com') || !location.pathname.startsWith(officialPath)) return
  const identifiers = { p_game_slug: GAME_ID, p_rules_version: RULES_VERSION, p_scenario_id: SCENARIO_ID }
  const rpc = async (endpoint: string, body: object, batch = false, keepalive = false): Promise<unknown> => {
    const native = globalThis.AbortSignal?.timeout?.(8000)
    const controller = !native && typeof AbortController === 'function' ? new AbortController() : null
    const timer = controller ? setTimeout(() => controller.abort(),8000) : undefined
    try {
      const response = await fetch(`${project}/rest/v1/rpc/${endpoint}`, {
        method: 'POST',
        headers: { apikey: publishableKey, 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify(batch ? body : { ...identifiers, ...body }),
        keepalive,
        credentials: 'omit',
        redirect: 'error',
        signal: native ?? controller?.signal,
      })
      if ((batch || endpoint === 'santa_record_start_v1') && (response.status === 429 || response.status === 503)) {
        const seconds = retryAfterSeconds(response.headers.get('Retry-After'))
        if (seconds !== undefined) {
          // The HTTP response gives delay only, not receipt acceptance.
          void response.body?.cancel().catch(() => {})
          if (!batch) throw new LegacyStartRetry(seconds)
          return { status: 'retry', retry_after_seconds: seconds }
        }
      }
      if (!response.ok) throw new Error(`Ranking request failed (${response.status})`)
      return await response.json()
    } finally {
      if (timer !== undefined) clearTimeout(timer)
    }
  }
  return {
    submitStartBatch: (body, keepalive) => rpc('santa_record_start_batch_v1', body, true, keepalive),
    async submit(entry) {
      const body = {
        p_run_id: entry.runId,
        p_rules_version: entry.kind === 'start' ? entry.rulesVersion ?? LEGACY_RULES : entry.result.rulesVersion,
        p_scenario_id: entry.kind === 'start' ? entry.scenarioId ?? LEGACY_SCENARIO : entry.result.scenarioId,
      }
      const accepted = entry.kind === 'start'
        ? await rpc('santa_record_start_v1', { ...body, p_reindeer_type: entry.rental })
        : await rpc('santa_submit_result_v1', {
          ...body, p_participant_id: entry.participantId, p_display_name: entry.name, p_result: entry.result,
        })
      if (accepted !== true) throw new Error('Ranking submission was not acknowledged')
    },
    async rank(offset, limit) {
      const result = await rpc('santa_ranking_page_v1', { p_offset: offset, p_limit: limit })
      if (!Array.isArray(result) || result.length > limit) throw new Error('Invalid ranking response')
      return result.map(row => {
        if (!Number.isSafeInteger(row?.rank_no) || row.rank_no < 1 || typeof row?.display_name !== 'string'
          || !Number.isSafeInteger(row?.score) || row.score < 0 || !isRental(row?.reindeer_type)) {
          throw new Error('Invalid ranking row')
        }
        return { rank: row.rank_no, displayName: row.display_name, score: row.score, reindeerType: row.reindeer_type }
      })
    },
  }
}
