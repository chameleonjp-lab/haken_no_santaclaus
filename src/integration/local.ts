import type { Result } from '../domain/types'
import { isRental, uuidPattern } from './protocol'

export type Prefs = {
  lang: string
  sound: boolean
  quality: 'normal' | 'low'
  steady: boolean
  keys: Record<string, string>
}

const languages = new Set('ja en es pt-BR zh-Hans fr de ko ru it zh-Hant id tr vi th'.split(' '))
export const DEFAULT_PREFS: Prefs = { lang: '', sound: true, quality: 'normal', steady: false, keys: {} }
export type Outcome = { ok: boolean; reason?: string }
export type StoredResult = { at: number; result: Result }

export function normalizePrefs(value: unknown): Prefs {
  const stored = object(value) ? value : {}
  const keys = object(stored.keys) ? Object.fromEntries(Object.entries(stored.keys)
    .filter((pair): pair is [string, string] =>
      /^[a-zA-Z0-9_-]{1,32}$/.test(pair[0]) && typeof pair[1] === 'string' && pair[1].length <= 32)) : {}
  return {
    lang: typeof stored.lang === 'string' && languages.has(stored.lang) ? stored.lang : DEFAULT_PREFS.lang,
    sound: typeof stored.sound === 'boolean' ? stored.sound : DEFAULT_PREFS.sound,
    quality: stored.quality === 'low' ? 'low' : 'normal',
    steady: typeof stored.steady === 'boolean' ? stored.steady : DEFAULT_PREFS.steady,
    keys,
  }
}

export function object(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)
const str = (value: unknown): value is string => typeof value === 'string'
const list = (value: unknown, check: (item: Record<string, unknown>) => boolean) =>
  Array.isArray(value) && value.every(item => object(item) && check(item))

export function validResult(value: unknown): value is Result {
  if (!object(value) || !str(value.runId) || !uuidPattern.test(value.runId)
    || !str(value.rulesVersion) || !str(value.scenarioId) || !object(value.rental) || !isRental(value.rental.reindeerType)
    || !finite(value.rental.capacity) || !finite(value.rental.forwardSpeed)
    || (value.reason !== 'timeout' && value.reason !== 'retired')) return false
  return ['delivered', 'basePoints', 'speedPoints', 'accidentPenalty', 'theftPenalty', 'quotaShortfall',
    'quotaPenalty', 'evaluationTotal', 'finalScore', 'skippedSec'].every(key => finite(value[key]))
    && list(value.receipts, row => str(row.houseId) && str(row.orderId) && str(row.parcelId)
      && finite(row.pickedUpAt) && finite(row.deliveredAt) && finite(row.elapsedSec) && finite(row.speedPoints))
    && list(value.accidents, row => str(row.accidentId) && finite(row.at) && listOfStrings(row.obstacleIds))
    && list(value.thefts, row => str(row.theftId) && str(row.orderId) && str(row.parcelId) && finite(row.at))
    && list(value.returnSkips, row => str(row.commandId) && finite(row.fromSec) && finite(row.toSec) && finite(row.skippedSec))
}

function listOfStrings(value: unknown): boolean {
  return Array.isArray(value) && value.every(str)
}

export const validStoredResult = (value: unknown): value is StoredResult =>
  object(value) && finite(value.at) && validResult(value.result)

export const prefix = 'haken-no-santaclaus:v1:'
export const recordBucket = (rulesVersion: string, scenarioId: string) =>
  [rulesVersion, scenarioId].map(encodeURIComponent).join('/')

type StoragePort = Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'>
export type StorageAccess = () => StoragePort | undefined

export function createLocal(storage: StorageAccess) {
  const memory = new Map<string, unknown>()
  const failed = new Set<string>()
  const ignored = new Set<string>()
  const read = <T>(key: string, check: (value: unknown) => value is T): T | undefined => {
    try {
      const raw = storage()?.getItem(prefix + key)
      if (raw !== null && raw !== undefined) {
        const value: unknown = JSON.parse(raw)
        if (!check(value)) throw new Error('Invalid saved value')
        if (!failed.has(key)) memory.set(key, value)
      } else if (!failed.has(key)) {
        memory.delete(key)
      }
    } catch {
      if (!ignored.has(key)) failed.add(key)
    }
    const value = memory.get(key)
    return check(value) ? value : undefined
  }
  const write = (key: string, value: unknown): Outcome => {
    memory.set(key, value)
    ignored.delete(key)
    try {
      const target = storage()
      if (!target) throw new Error('Storage unavailable')
      target.setItem(prefix + key, JSON.stringify(value))
      failed.delete(key)
      return { ok: true }
    } catch {
      failed.add(key)
      return { ok: false, reason: 'storage-unavailable' }
    }
  }
  const retryFailedWrite = (key: string, value: unknown): 'ready' | 'deferred' | 'conflict' => {
    if (!failed.has(key) || memory.get(key) !== value) return 'ready'
    try {
      const target = storage()
      if (!target) return 'deferred'
      const raw = target.getItem(prefix + key)
      const encoded = JSON.stringify(value)
      if (raw !== null && raw !== encoded) return 'conflict'
      if (raw === null) target.setItem(prefix + key, encoded)
      failed.delete(key)
      return 'ready'
    } catch {
      return 'deferred'
    }
  }
  const remove = (key: string) => {
    memory.delete(key)
    try {
      storage()?.removeItem(prefix + key)
      failed.delete(key)
    } catch {
      failed.add(key)
      ignored.add(key)
    }
  }
  const keys = (group: string): string[] => {
    const all = new Set(memory.keys())
    try {
      const target = storage()
      if (target) {
        for (let index = 0; index < target.length; index++) {
          const key = target.key(index)
          if (key?.startsWith(prefix + group)) all.add(key.slice(prefix.length))
        }
      }
    } catch {
      failed.add(group)
    }
    return [...all].filter(key => key.startsWith(group) && !ignored.has(key))
  }
  return { read, write, retryFailedWrite, remove, keys, get unsaved() { return failed.size > 0 } }
}
