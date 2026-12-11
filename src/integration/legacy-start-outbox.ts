import type { StartEntry } from './protocol'

export type LegacyReceipt = { entry: StartEntry; day: string }
export type LegacyOutbox = {
  save(receipt: LegacyReceipt): Promise<void>
  list(): Promise<unknown[]>
  remove(runId: string): Promise<void>
}

export function createLegacyOutbox(factory: IDBFactory): LegacyOutbox {
  let connection: Promise<IDBDatabase> | undefined
  const open = () => connection ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = factory.open('haken-no-santaclaus-legacy-starts', 1)
    let blocked = false
    request.onupgradeneeded = () => { request.result.createObjectStore('starts', {keyPath:'entry.runId'}) }
    request.onblocked = () => { blocked = true; reject(new Error('Legacy outbox blocked')) }
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result
      if (blocked) { db.close(); return }
      db.onversionchange = () => { db.close(); connection = undefined }
      resolve(db)
    }
  }).catch(error => { connection = undefined; throw error })
  const transaction = async <T>(mode: IDBTransactionMode, op: (store: IDBObjectStore) => IDBRequest<T>) => {
    const db = await open()
    return new Promise<T>((resolve, reject) => {
      const tx = db.transaction('starts', mode)
      const result = op(tx.objectStore('starts'))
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
  }
}
