import { createLegacyOutbox, validLegacyRetry, type LegacyOutbox, type LegacyReceipt } from './legacy-start-outbox'
import { createBatch, createLedger, tokyoDay } from './start-batch.mjs'
import type { Batch } from './start-batch.mjs'
import type { ReindeerType, Rental, Result } from '../domain/types'
import { createLocal, DEFAULT_PREFS, normalizePrefs, object, prefix, recordBucket, validResult, validStoredResult } from './local'
import type { Prefs, StorageAccess, StoredResult } from './local'
import { createProductionRemote, LegacyStartRetry, LEGACY_RULES, LEGACY_SCENARIO, isRental, normalizeName, RULES_VERSION, SCENARIO_ID, uuidPattern } from './protocol'
import type { Entry, RankingPage, Remote } from './protocol'

export { DEFAULT_PREFS, RULES_VERSION, SCENARIO_ID }
export type { Prefs } from './local'
export type { RankingRow, RankingPage } from './protocol'

const validUuid = (value: unknown): value is string => typeof value === 'string' && uuidPattern.test(value)
const entries = 'outbox/'
const journals = 'results/'
const legacyRetryKey = 'legacy-start-retry/v1'
const startJournal = 'start-route-journal/'
const startOwnership = 'start-route-owner/'
const batchOptIn = false // Release gate: set only after isolated SQL and Pages integration verification.
const route = (v: unknown): v is 'legacy' | 'batch' => v === 'legacy' || v === 'batch'
type StartJournal = { entry: Extract<Entry, { kind: 'start' }>; day: string; enabled: boolean }
const validJournal = (v: unknown): v is StartJournal => object(v) && validEntry(v.entry) &&
  v.entry.kind === 'start' && typeof v.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.day) && typeof v.enabled === 'boolean'
const lastKey = 'last'
const localParticipant = 'participant'
const currentResult = (result: Result) => result.rulesVersion === RULES_VERSION && result.scenarioId === SCENARIO_ID
function currentEntry(entry: Entry) {
  const version = entry.kind === 'start' ? entry : entry.result
  return version.rulesVersion === RULES_VERSION && version.scenarioId === SCENARIO_ID
}


function supportedPair(rules: unknown, scenario: unknown) {
  return (rules === RULES_VERSION && scenario === SCENARIO_ID) ||
    (rules === 'santa-manual-v7' && scenario === 'christmas-blocks-v7') ||
    (rules === 'santa-manual-v6' && scenario === 'christmas-blocks-v5') ||
    (rules === 'santa-manual-v5' && scenario === 'christmas-blocks-v5') ||
    (rules === 'santa-manual-v4' && scenario === 'christmas-blocks-v4') ||
    (rules === 'santa-manual-v3' && scenario === 'christmas-blocks-v3') ||
    (rules === LEGACY_RULES && scenario === LEGACY_SCENARIO) ||
    (rules === 'santa-autopilot-v2' && scenario === 'christmas-flight-v2')
}
function validEntry(value: unknown): value is Entry {
  if (!object(value) || !validUuid(value.runId)) return false
  if (value.kind === 'start') return isRental(value.rental) && (
    (value.rulesVersion === undefined && value.scenarioId === undefined) ||
    supportedPair(value.rulesVersion, value.scenarioId)
  )
  return value.kind === 'result' && validUuid(value.participantId)
    && typeof value.name === 'string' && !!normalizeName(value.name)
    && validResult(value.result) && supportedPair(value.result.rulesVersion, value.result.scenarioId) && value.runId === value.result.runId
}

const resultOrder = (a: StoredResult, b: StoredResult) =>
  a.at - b.at || a.result.runId.localeCompare(b.result.runId)

type Options = {
  storage?: StorageAccess
  remote?: Remote
  now?: () => number
  newId?: () => string
  locks?: Pick<LockManager, 'request'>
  batch?: Batch
  batchEnabled?: boolean
  legacyOutbox?: LegacyOutbox
}

export function createRecords({
  storage = () => globalThis.localStorage,
  remote,
  now = Date.now,
  newId = () => crypto.randomUUID(),
  locks,
  batch,
  batchEnabled = false,
  legacyOutbox,
}: Options = {}) {
  const local = createLocal(storage)
  let compacting = false
  const sending = new Map<string, Promise<void>>()
  let participantId: string | undefined
  let processingJournal: Promise<void> | undefined
  let drainingLegacy: Promise<void> | undefined
  let legacySending = false
  const pendingLegacySaves = new Map<string, Promise<void>>()
  const savedInFallbackHere = new Set<string>()
  const durableReceipt = (r: unknown): r is LegacyReceipt =>
    object(r) && validEntry(r.entry) && r.entry.kind === 'start' && currentEntry(r.entry) &&
    typeof r.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.day)
  const listDurable = async () => (await legacyOutbox?.list() ?? []).filter(durableReceipt)
  const readRetry = async () => {
    const onLocal = local.read(legacyRetryKey, validLegacyRetry)
    try {
      const onFallback = await legacyOutbox?.readRetry?.()
      const gate = validLegacyRetry(onFallback) && (!onLocal || onFallback.due > onLocal.due) ? onFallback : onLocal
      return { gate, readable: true }
    } catch {
      // An older LocalStorage view cannot prove the fallback lacks a newer wait.
      return { gate: onLocal, readable: false }
    }
  }
  const routeStarts = () => processingJournal ??= (async () => {
    if (!batch) return
    const scanned = new Set<string>()
    for (;;) {
      const fresh = local.keys(startJournal).filter(key => !scanned.has(key))
      if (!fresh.length) break
      for (const key of fresh) {
        scanned.add(key)
        const saved = local.read(key, validJournal)
        if (!saved) continue
        const e = saved.entry
        // A sibling may have finished while this tab's original write was denied.
        // Do not copy a memory receipt over the sibling's completed route.
        if (local.read(startOwnership + e.runId, route)) continue
        // A memory-only staged journal may outlive a transient write denial,
        // but not this tab. Retry its original receipt before waiting for IDB.
        if (local.retryFailedWrite(key, saved) === 'conflict') continue
        const legacy = entries + 'start/' + e.runId
        try {
          if ((await listDurable()).some(r => r.entry.runId === e.runId)) continue
        } catch { continue } // Unknown ownership is never permission to batch.
        const owner = await batch.register({
          run_id: e.runId, rules_version: e.rulesVersion ?? LEGACY_RULES,
          scenario_id: e.scenarioId ?? LEGACY_SCENARIO, reindeer_type: e.rental,
        }, saved.day, saved.enabled, !!local.read(legacy, validEntry))
        if (owner === 'legacy' && !local.read(legacy, validEntry) && !local.write(legacy, e).ok) continue
        if (local.write(startOwnership + e.runId, owner).ok) local.remove(key)
      }
    }
  })().catch(() => { /* captured journal remains intact for the next durable transfer */ })
    .finally(() => { processingJournal = undefined })

  async function flushStarts(urgent = false) {
    if (!batch) return
    await routeStarts()
    try { await batch.flush(urgent) } catch { /* leases expire and receipts remain available */ }
  }

  const journalsIn = () => local.keys(journals)
    .map(key => ({ key, data: local.read(key, validStoredResult) }))
    .filter((entry): entry is { key: string; data: StoredResult } => entry.data !== undefined)
  const bestKey = (result: Pick<Result, 'rulesVersion' | 'scenarioId'>) =>
    'best/' + recordBucket(result.rulesVersion, result.scenarioId)

  const compact = () => {
    for (const { key, data } of journalsIn()) {
      const priorLast = local.read(lastKey, validStoredResult)
      const priorBest = local.read(bestKey(data.result), validStoredResult)
      const newLast = !priorLast || resultOrder(data, priorLast) > 0
      const newBest = !priorBest || data.result.finalScore > priorBest.result.finalScore
      const lastSaved = !newLast || local.write(lastKey, data).ok
      const bestSaved = !newBest || local.write(bestKey(data.result), data).ok
      // Verify durable writes, including a previous failure held in memory.
      if (lastSaved && bestSaved && !local.unsaved) local.remove(key)
    }
  }

  function compactResults() {
    // Each result is first written under its own ID. A single tab compacts
    // those entries whenever Web Locks is available. Otherwise reads merge
    // all independent entries so two tabs cannot overwrite each other's best.
    if (!locks || compacting) return
    compacting = true
    void locks.request(prefix + 'compact', () => compact()).catch(() => {}).finally(() => { compacting = false })
  }

  const flush = async (waitForStarts = true) => {
    if (!remote) return
    const tryLegacy = (): Promise<void> => drainingLegacy ??= Promise.resolve().then(async () => {
      const work = async () => {
        const attempted = new Set<string>()
        const recovered = new Map<string, LegacyReceipt>()
        const initial = await readRetry()
        if (!initial.readable || (initial.gate?.due ?? 0) > now()) return
        if (pendingLegacySaves.size) await Promise.all(pendingLegacySaves.values())
        try {
          const knownBeforeRead = [...savedInFallbackHere]
          for (const receipt of await listDurable()) recovered.set(entries+'start/'+receipt.entry.runId, receipt)
          for (const key of knownBeforeRead) {
            if (!recovered.has(key)) {
              // Another tab may already have received the acknowledgement.
              savedInFallbackHere.delete(key)
              local.remove(key)
            }
          }
        } catch { /* LocalStorage and in-memory receipts remain available. */ }
        for (;;) {
          const { gate, readable } = await readRetry()
          if (!readable || (gate && gate.due > now())) return
          const next = [...new Set([...local.keys(entries+'start/'), ...recovered.keys()])].find(key => {
            const e = recovered.get(key)?.entry ?? local.read(key, validEntry)
            return !attempted.has(key) && e?.kind === 'start' && currentEntry(e)
          })
          if (!next) return
          attempted.add(next)
          const receipt = recovered.get(next)
          const entry = receipt?.entry ?? local.read(next, validEntry)
          if (entry?.kind !== 'start' || !currentEntry(entry)) continue
          try {
            legacySending = true
            await remote.submit(entry)
            if (receipt) {
              await legacyOutbox?.remove(entry.runId)
              savedInFallbackHere.delete(next)
              recovered.delete(next)
            }
            if (JSON.stringify(local.read(next, validEntry)) === JSON.stringify(entry)) local.remove(next)
            if (gate && JSON.stringify(local.read(legacyRetryKey, validLegacyRetry)) === JSON.stringify(gate)) local.remove(legacyRetryKey)
            if (gate) { try { await legacyOutbox?.clearRetry?.(gate) } catch { /* An expired deadline is safe to retain. */ } }
          } catch (error) {
            const { gate: latest } = await readRetry()
            const failures = Math.min(5, Math.max(gate?.failures ?? 0, latest?.failures ?? 0) + 1)
            const minimum = error instanceof LegacyStartRetry ? error.seconds * 1000 : 0
            const delay = Math.max(minimum, Math.min(900_000, 60_000 * 2 ** (failures - 1)))
            const retry = {due:Math.max(latest?.due ?? 0, now() + delay),failures}
            if (!local.write(legacyRetryKey, retry).ok) {
              try { await legacyOutbox?.saveRetry?.(retry) } catch { /* Keep the active-tab deadline. */ }
            }
            return
          } finally { legacySending = false }
        }
      }
      if (!locks) return work()
      // Keep result uploads independent, and never queue page-exit lock waits.
      await locks.request(prefix+'legacy-start-send',{ifAvailable:true}, lock => lock ? work() : undefined)
    }).catch(() => { /* unchanged receipt remains available */ })
      .finally(() => { drainingLegacy = undefined })
    const pending = local.keys(entries+'result/')
    const startTask = tryLegacy()
    await Promise.all([waitForStarts ? startTask : undefined, ...pending.map(key => {
      const inFlight = sending.get(key)
      if (inFlight) return inFlight
      const entry = local.read(key, validEntry)
      if (entry?.kind !== 'result' || !currentEntry(entry)) return
      const task = Promise.resolve().then(async () => {
        try {
          await remote.submit(entry)
          const latest = local.read(key, validEntry)
          if (latest && JSON.stringify(latest) === JSON.stringify(entry)) local.remove(key)
        } catch {
          // A lost response is retried with the same run ID and payload.
        }
      }).finally(() => sending.delete(key))
      sending.set(key, task)
      return task
    })])
  }

  function enqueue(entry: Entry) {
    const key = entries + entry.kind + '/' + entry.runId
    const prior = local.read(key, validEntry)
    const durable = prior ? !local.unsaved : local.write(key, entry).ok
    if (!durable && entry.kind === 'start' && legacyOutbox && !pendingLegacySaves.has(entry.runId)) {
      const save = legacyOutbox.save({entry,day:tokyoDay(now())})
        .then(() => { savedInFallbackHere.add(key) })
        .catch(() => { /* Keep the LocalStorage adapter's memory copy. */ })
        .finally(() => { pendingLegacySaves.delete(entry.runId) })
      pendingLegacySaves.set(entry.runId,save)
    }
    void flush()
    return durable
  }

  function getParticipant() {
    const stored = local.read(localParticipant, validUuid)
    if (stored) return stored
    participantId ??= newId()
    local.write(localParticipant, participantId)
    return participantId
  }

  return {
    loadPrefs: () => normalizePrefs(local.read('prefs', object)),
    savePrefs: (prefs: Prefs) => local.write('prefs', normalizePrefs(prefs)),
    onStart(runId: string, rental: Rental | ReindeerType) {
      const type = typeof rental === 'string' ? rental : rental.reindeerType
      if (!validUuid(runId) || !isRental(type)) return
      const entry = { kind: 'start', runId, rental: type, rulesVersion: RULES_VERSION, scenarioId: SCENARIO_ID } as const
      const owner = local.read(startOwnership + runId, route)
      if (owner) return
      const key = startJournal + runId
      if (local.read(key, validJournal)) { void flushStarts(); return }
      if (!batch || !batchEnabled || local.read(entries + 'start/' + runId, validEntry)) {
        const durable = enqueue(entry)
        // Track previously routed old-client starts so the staged flag cannot reroute them.
        if (batch && durable) local.write(startOwnership + runId, 'legacy')
        return
      }
      local.write(key, { entry, day: tokyoDay(now()), enabled: true })
      void flushStarts()
    },
    onResult(result: Result, name = '') {
      if (!validResult(result)) return
      const key = journals + result.runId
      if (!local.read(key, validStoredResult) && local.read(lastKey, validStoredResult)?.result.runId !== result.runId) {
        local.write(key, { at: now(), result })
      }
      compactResults()
      const displayName = normalizeName(name)
      if (displayName && currentResult(result)) {
        enqueue({ kind: 'result', runId: result.runId, result, name: displayName, participantId: getParticipant() })
      }
    },
    getLast(): Result | null {
      const saved = local.read(lastKey, validStoredResult)
      const recent = journalsIn().reduce<StoredResult | undefined>(
        (latest, { data }) => !latest || resultOrder(data, latest) > 0 ? data : latest, saved)
      return recent?.result ?? null
    },
    getBest(rulesVersion = RULES_VERSION, scenarioId = SCENARIO_ID): Result | null {
      const saved = local.read(bestKey({ rulesVersion, scenarioId }), validStoredResult)
      const best = journalsIn()
        .map(({ data }) => data)
        .filter(({ result }) => result.rulesVersion === rulesVersion && result.scenarioId === scenarioId)
        .reduce((best, next) => !best || next.result.finalScore > best.result.finalScore ? next : best, saved)
      return best?.result ?? null
    },
    async getRanking(offset = 0, limit = 30): Promise<RankingPage> {
      if (!remote) throw new Error('Ranking unavailable')
      if (!Number.isSafeInteger(offset) || offset < 0 || offset > 2_147_483_147 || !Number.isInteger(limit)
        || limit < 1 || limit > 500) throw new RangeError('Invalid ranking page')
      await flush(false)
      const fetched = await remote.rank(offset, limit + 1)
      return { rows: fetched.slice(0, limit), nextOffset: fetched.length > limit ? offset + limit : null }
    },
    flush,
    flushStarts,
    // Retired receipts are recoverable, but the player must not see an indefinite "will send later".
    get pending() {
      return local.keys(entries).filter(key => {
        const entry = local.read(key, validEntry)
        return entry !== undefined && currentEntry(entry)
      }).length
    },
    get retainedRetired() {
      return local.keys(entries).filter(key => {
        const entry = local.read(key, validEntry)
        return entry !== undefined && !currentEntry(entry)
      }).length
    },
    // True only while a submission is on its way. Pending results that are not sending wait for a retry.
    get sending() { return legacySending || sending.size > 0 },
    get unsaved() { return local.unsaved },
  }
}

const location = typeof window !== 'undefined' ? window.location : undefined
const remote = createProductionRemote(location)
let batch: Batch | undefined
try {
  if (remote?.submitStartBatch && globalThis.indexedDB) {
    batch = createBatch({ transact: createLedger(globalThis.indexedDB), submit: remote.submitStartBatch })
  }
} catch { /* existing non-batched route remains available when IndexedDB cannot be accessed */ }
let legacyOutbox: LegacyOutbox | undefined
try {
  if (remote && globalThis.indexedDB) legacyOutbox = createLegacyOutbox(globalThis.indexedDB)
} catch { /* Browser storage may be unavailable. */ }
export const records = createRecords({ remote, locks: globalThis.navigator?.locks, batch, batchEnabled: batchOptIn, legacyOutbox })

if (remote && typeof window !== 'undefined') {
  const resume = () => { void records.flush(); void records.flushStarts() }
  window.addEventListener('online', resume)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') resume()
    else void records.flushStarts(true)
  })
  window.addEventListener('pageshow', resume)
  window.addEventListener('pagehide', () => void records.flushStarts(true))
  window.setInterval(() => { if (document.visibilityState === 'visible') resume() }, 10_000)
}

