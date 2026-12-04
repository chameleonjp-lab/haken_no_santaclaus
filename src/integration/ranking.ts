import type { ReindeerType, Rental, Result } from '../domain/types'
import { createLocal, DEFAULT_PREFS, normalizePrefs, object, prefix, recordBucket, validResult, validStoredResult } from './local'
import type { Prefs, StorageAccess, StoredResult } from './local'
import { createProductionRemote, LEGACY_RULES, LEGACY_SCENARIO, isRental, normalizeName, RULES_VERSION, SCENARIO_ID, uuidPattern } from './protocol'
import type { Entry, RankingPage, Remote } from './protocol'

export { DEFAULT_PREFS, RULES_VERSION, SCENARIO_ID }
export type { Prefs } from './local'
export type { RankingRow, RankingPage } from './protocol'

const validUuid = (value: unknown): value is string => typeof value === 'string' && uuidPattern.test(value)
const entries = 'outbox/'
const journals = 'results/'
const lastKey = 'last'
const localParticipant = 'participant'
const currentResult = (result: Result) => result.rulesVersion === RULES_VERSION && result.scenarioId === SCENARIO_ID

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
}

export function createRecords({
  storage = () => globalThis.localStorage,
  remote,
  now = Date.now,
  newId = () => crypto.randomUUID(),
  locks,
}: Options = {}) {
  const local = createLocal(storage)
  let compacting = false
  const sending = new Map<string, Promise<void>>()
  let participantId: string | undefined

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

  const flush = async () => {
    if (!remote) return
    const pending = local.keys(entries)
    await Promise.all(pending.map(key => {
      const inFlight = sending.get(key)
      if (inFlight) return inFlight
      const entry = local.read(key, validEntry)
      if (!entry) return
      const version = entry.kind === 'start' ? entry : entry.result
      if (version.rulesVersion !== RULES_VERSION || version.scenarioId !== SCENARIO_ID) {
        // Pre-reset entries were accepted under different rules. Keep local bests separately.
        local.remove(key)
        return
      }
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
    }))
  }

  function enqueue(entry: Entry) {
    const key = entries + entry.kind + '/' + entry.runId
    if (!local.read(key, validEntry)) local.write(key, entry)
    void flush()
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
      if (validUuid(runId) && isRental(type)) enqueue({ kind: 'start', runId, rental: type, rulesVersion: RULES_VERSION, scenarioId: SCENARIO_ID })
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
      await flush()
      const fetched = await remote.rank(offset, limit + 1)
      return { rows: fetched.slice(0, limit), nextOffset: fetched.length > limit ? offset + limit : null }
    },
    flush,
    get pending() { return local.keys(entries).filter(key => !!local.read(key, validEntry)).length },
    // True only while a submission is on its way. Pending results that are not sending wait for a retry.
    get sending() { return sending.size > 0 },
    get unsaved() { return local.unsaved },
  }
}

const location = typeof window !== 'undefined' ? window.location : undefined
const remote = createProductionRemote(location)
export const records = createRecords({ remote, locks: globalThis.navigator?.locks })

if (remote && typeof window !== 'undefined') {
  window.addEventListener('online', () => void records.flush())
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void records.flush()
  })
  window.addEventListener('pageshow', () => void records.flush())
  window.setInterval(() => { if (document.visibilityState === 'visible') void records.flush() }, 10_000)
}
