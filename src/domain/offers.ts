import { GIFTS, HOUSES } from '../content/town'
import type { OfferSlots, RunState, SlotIndex } from './types'

export const emptyOffers = (): OfferSlots => [null, null, null, null, null]

// Keep the random stream in the shift so skipping a return draws the same orders as flying it.
function drawIndex(s: RunState, length: number) {
  s.offerSeed = (Math.imul(s.offerSeed, 1664525) + 1013904223) >>> 0
  return Math.floor(s.offerSeed / 0x100000000 * length)
}

function excludeAddressAndNeighbors(unavailable: Set<string>, id: string) {
  const block = id[0]
  const number = Number(id.slice(1))
  for (const neighbor of [number - 1, number, number + 1])
    unavailable.add(block + String(neighbor).padStart(2, '0'))
}

export function refill(s: RunState, replace?: 'all' | SlotIndex) {
  if (replace === undefined && s.offers.every(o => o && o.expiresAt > s.now)) return

  // Each replacement must also differ from every address on the outgoing board.
  const unavailable = new Set(s.offers.flatMap(o => o ? [o.houseId] : []))
  for (const order of Object.values(s.orders))
    if (order.phase === 'awaitingPickup' || order.phase === 'carrying')
      excludeAddressAndNeighbors(unavailable, order.houseId)
  const keep = (i: number) => replace !== 'all' && replace !== i && (s.offers[i]?.expiresAt ?? 0) > s.now
  for (const [i, offer] of s.offers.entries())
    if (offer && keep(i))
      excludeAddressAndNeighbors(unavailable, offer.houseId)

  for (const i of s.offers.keys()) {
    if (keep(i)) continue
    const candidates = HOUSES.filter(h => !unavailable.has(h.id))
    const house = candidates[drawIndex(s, candidates.length)]
    const n = s.nextOrderIndex++
    s.offers[i] = {
      n, orderId: s.runId + ':' + n, houseId: house.id,
      gift: GIFTS[drawIndex(s, GIFTS.length)],
      openedAt: s.now,
      expiresAt: Math.round((s.now + 14 + 2 * (n % 3)) * 1e10) / 1e10,
    }
    excludeAddressAndNeighbors(unavailable, house.id)
  }
}
