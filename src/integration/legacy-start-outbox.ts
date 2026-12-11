import type { StartEntry } from './protocol'

export type LegacyReceipt = { entry: StartEntry; day: string }
export type LegacyRetry = { due: number; failures: number }
export const validLegacyRetry = (v: unknown): v is LegacyRetry => {
  if (!v || typeof v !== 'object') return false
  const {due,failures} = v as Partial<LegacyRetry>
  return typeof due === 'number' && Number.isSafeInteger(due) && due >= 0 &&
    typeof failures === 'number' && Number.isInteger(failures) && failures >= 1 && failures <= 5
}
export type LegacyOutbox = {
  save(receipt: LegacyReceipt): Promise<void>
  list(): Promise<unknown[]>
  remove(runId: string): Promise<void>
  readRetry?(): Promise<unknown>
  saveRetry?(retry: LegacyRetry): Promise<void>
  clearRetry?(expected: LegacyRetry): Promise<void>
}

export function createLegacyOutbox(factory: IDBFactory): LegacyOutbox {
  let connection: Promise<IDBDatabase> | undefined
  const open = () => connection ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = factory.open('haken-no-santaclaus-legacy-starts', 2)
    let blocked = false
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains('starts'))
        request.result.createObjectStore('starts', {keyPath:'entry.runId'})
      request.result.createObjectStore('meta')
    }
    request.onblocked = () => { blocked = true; reject(new Error('Legacy outbox blocked')) }
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result
      if (blocked) { db.close(); return }
      db.onversionchange = () => { db.close(); connection = undefined }
      resolve(db)
    }
  }).catch(error => { connection = undefined; throw error })
  const transaction = async <T>(mode: IDBTransactionMode, op: (store: IDBObjectStore) => IDBRequest<T>, storeName = 'starts') => {
    const db = await open()
    return new Promise<T>((resolve, reject) => {
      const tx = db.transaction(storeName, mode)
      const result = op(tx.objectStore(storeName))
      tx.oncomplete = () => resolve(result.result)
      tx.onabort = () => reject(tx.error)
      tx.onerror = () => reject(tx.error)
    })
  }
  return {
    async save(receipt) {
      await transaction('readwrite', store => {
        const existing = store.get(receipt.entry.runId)
        existing.onsuccess = () => { if (existing.result === undefined) store.add(receipt) }
        return existing
      })
    },
    list: () => transaction('readonly', store => store.getAll()),
    async remove(runId) { await transaction('readwrite', store => store.delete(runId)) },
    readRetry: () => transaction('readonly', store => store.get('retry'), 'meta'),
    async saveRetry(retry) {
      await transaction('readwrite', store => {
        const old = store.get('retry')
        old.onsuccess = () => {
          if (!validLegacyRetry(old.result) || old.result.due <= retry.due) store.put(retry,'retry')
        }
        return old
      }, 'meta')
    },
    async clearRetry(expected) {
      await transaction('readwrite', store => {
        const old = store.get('retry')
        old.onsuccess = () => {
          if (validLegacyRetry(old.result) && old.result.due === expected.due && old.result.failures === expected.failures)
            store.delete('retry')
        }
        return old
      }, 'meta')
    },
  }
}
