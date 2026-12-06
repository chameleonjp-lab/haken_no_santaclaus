import type { ReindeerType } from '../domain/types'
export type BatchRun = { run_id: string; rules_version: string; scenario_id: string; reindeer_type: ReindeerType }
export type BatchBody = { p_producer_id: string; p_play_day: string; p_from: number; p_runs: BatchRun[] }
export type Batch = {
  register(run: BatchRun, day: string, enabled: boolean, legacyQueued: boolean): Promise<'legacy' | 'batch'>
  flush(urgent?: boolean): Promise<void>
}
export function tokyoDay(ms: number): string
export function createLedger(idb: IDBFactory): <T>(action: (state: unknown) => T) => Promise<T>
export function createBatch(options: {
  transact: ReturnType<typeof createLedger>; submit: (body: BatchBody, urgent: boolean) => Promise<unknown>;
  now?: () => number; newId?: () => string; jitter?: () => number;
}): Batch
