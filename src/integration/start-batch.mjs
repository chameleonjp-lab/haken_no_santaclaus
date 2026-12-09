/** Receipt queues for exact Santa runs. Never use this as a ranking transport. */
const minute = 60000
const receiptUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
function matchesPinnedReceipt(run) {
  return run !== null && typeof run === 'object' && !Array.isArray(run) &&
    Object.keys(run).length === 4 && typeof run.run_id === 'string' && receiptUuid.test(run.run_id) &&
    run.rules_version === 'santa-manual-v8' && run.scenario_id === 'christmas-blocks-v7' &&
    ['large', 'medium', 'small'].includes(run.reindeer_type)
}
export const tokyoDay = ms => new Date(ms + 9 * 3600000).toISOString().slice(0, 10)
export const emptyLedger = () => ({ routes: {}, streams: {} })
function stream(s, day, id) {
  if (!s.streams[id]) s.streams[id] = { day, next: 1, rows: [], due: 0, failures: 0 }
  return s.streams[id]
}
export function register(s, run, day, batchEnabled, legacyQueued, id, now) {
  const known = s.routes[run.run_id]
  if (known) return known
  if (!batchEnabled || legacyQueued) return s.routes[run.run_id] = 'legacy'
  const existing = Object.keys(s.streams).find(k => s.streams[k].day === day && !s.streams[k].sealed)
  const target = stream(s, day, existing ?? id())
  if (!target.rows.length) target.due = Math.max(target.due, now + minute)
  target.rows.push({ n: target.next++, payload: run })
  return s.routes[run.run_id] = 'batch'
}
export function claim(s, now, urgent) {
  // 日付別の送信枠でも、同じ公式モードの受理待ちと送信間隔を共有する。
  if ((s.rateFloor ?? 0) > now || Object.values(s.streams).some(q => (q.lease ?? 0) > now)) return
  const available = Object.entries(s.streams).find(([, q]) =>
    q.rows.length && (q.backoff ?? 0) <= now && (q.lease ?? 0) <= now && (urgent || q.due <= now))
  if (!available) return
  const [id, q] = available
  const rows = q.rows.slice(0, 30)
  q.lease = now + 15000
  // Fence concurrent requests even if local wall time or lease expiry changes.
  const serial = q.serial = (q.serial ?? 0) + 1
  return { id, serial, body: {
    p_producer_id: id, p_play_day: q.day, p_from: rows[0].n,
    p_runs: rows.map(r => r.payload),
  } }
}
export function settle(s, sent, reply, now, newId, jitter = Math.random) {
  const q = s.streams[sent.id]
  if (!q || q.serial !== sent.serial) return
  q.lease = 0
  const low = sent.body.p_from, high = low + sent.body.p_runs.length - 1
  const cursor = reply?.accepted_through
  const hasOrdinal = Number.isSafeInteger(reply?.ordinal) && reply.ordinal >= low && reply.ordinal <= high
  const hasProvenCursor = Number.isSafeInteger(cursor) && cursor >= low - 1 && hasOrdinal && cursor < reply.ordinal
  const terminal = reply?.status === 'invalid' && hasOrdinal && (
    // A conflict in an already-accepted prefix is an identity mismatch, not an unaccepted slot to remove.
    (reply.reason === 'receipt_conflict' && hasProvenCursor) ||
    // The pinned receiver validates the packet before reading the cursor. Only reject a locally proven malformed row.
    (reply.reason === 'invalid_receipt' && (cursor === undefined || hasProvenCursor) &&
      !matchesPinnedReceipt(sent.body.p_runs[reply.ordinal - low])))
  if (['accepted', 'retry'].includes(reply?.status) || terminal) {
    if (Number.isSafeInteger(cursor) && cursor >= low && cursor <= high && (!terminal || cursor < reply.ordinal)) {
      q.rows = q.rows.filter(row => row.n > cursor)
      s.rateFloor = Math.max(s.rateFloor ?? 0, now + minute)
    }
  }
  if (terminal) {
    const rejected = q.rows.find(r => r.n === reply.ordinal)
    if (rejected) {
      q.rejected = { ...rejected, reason: reply.reason }
      const replacement = q.rows.filter(r => r.n !== reply.ordinal)
      q.rows = []; q.sealed = true
      if (replacement.length) {
        const next = stream(s, q.day, newId())
        next.rows = replacement.map(r => ({ n: next.next++, payload: r.payload }))
        next.due = now + minute
      }
      return
    }
  }
  if (reply?.status === 'invalid' && reply.reason === 'before_rollout') {
    // Retain exact receipts and prevent blind re-routing; operator can reconcile server rollout date.
    q.quarantined = 'before_rollout'; q.backoff = Number.MAX_SAFE_INTEGER
    return
  }
  if (!q.rows.length || (reply?.status === 'accepted' && Number.isSafeInteger(cursor) && cursor >= low && cursor <= high)) {
    q.failures = 0; q.backoff = 0; q.due = now + minute
  } else {
    q.failures++
    const server = Number.isFinite(reply?.retry_after_seconds) ? Math.max(0, reply.retry_after_seconds) * 1000 : 0
    const delay = Math.max(server, Math.min(900000, minute * 2 ** Math.min(4, q.failures - 1))) * (1 + 0.25 * jitter())
    q.backoff = now + delay
    // Contention belongs to the official game, not only the date-specific stream.
    s.rateFloor = Math.max(s.rateFloor ?? 0, q.backoff)
  }
}
/** Cross-tab serializable read+modify+write. Transaction completes before caller acknowledges journal. */
export function createLedger(indexedDB) {
  let opening
  const open = () => opening ??= new Promise((resolve, reject) => {
    const req = indexedDB.open('haken-no-santaclaus-start-batch-v1', 1)
    req.onupgradeneeded = () => req.result.createObjectStore('ledger')
    req.onerror = () => reject(req.error)
    req.onsuccess = () => {
      req.result.onversionchange = () => { req.result.close(); opening = undefined }
      resolve(req.result)
    }
  }).catch(error => { opening = undefined; throw error })
  return async action => {
    const db = await open()
    return new Promise((resolve, reject) => {
      const tx = db.transaction('ledger', 'readwrite')
      const store = tx.objectStore('ledger')
      const req = store.get('global')
      let result, error
      req.onsuccess = () => {
        try {
          const state = req.result ?? emptyLedger()
          result = action(state)
          store.put(state, 'global')
        } catch (e) { error = e; tx.abort() }
      }
      tx.onabort = () => reject(error ?? tx.error ?? new Error('Receipt transaction aborted'))
      tx.oncomplete = () => resolve(result)
    })
  }
}
export function createBatch({ transact, submit, now = Date.now, newId = () => crypto.randomUUID(), jitter }) {
  return {
    register: (run, day, enabled, legacyQueued) =>
      transact(s => register(s, run, day, enabled, legacyQueued, newId, now())),
    async flush(urgent = false) {
      const sent = await transact(s => claim(s, now(), urgent))
      if (!sent) return
      let reply
      try { reply = await submit(sent.body, urgent) } catch { /* retain the entire unacknowledged prefix */ }
      await transact(s => settle(s, sent, reply, now(), newId, jitter))
    },
  }
}
