import { nextThreat } from '../../src/domain/simulation'
import assert from 'node:assert/strict'
import test from 'node:test'
import { DEPOT, HOUSES, HOUSE_BY_ID, RENTALS, deliveryFee } from '../../src/content/town'
import { advanceTo, applyCommand, createReadyState, startRun, type CommandBody, type Rental, type SlotIndex } from '../../src/domain/game'
import { shiftMaximum } from '../../src/domain/awards'

// Any completed round trip must reach each delivered roof and return to the depot.
// Replace its cargo by a full load to its highest-paying address: the trip's optimistic
// score can only increase and the necessary travel time can only decrease.
function upperBound(rental: Rental) {
  const choices = HOUSES.map(h => {
    const outbound = (Math.hypot(h.x - DEPOT.x, h.z - DEPOT.z) - 6) / rental.forwardSpeed
    const points = rental.capacity * (deliveryFee(h) + 3 * Math.max(0, 60 - Math.floor(outbound)))
    return { points, outbound, cycle: 2 * outbound + 3 }
  })
  const scoreLimit = Math.ceil(360 * Math.max(...choices.map(c => c.points / c.cycle)))
  const minimumTime = new Float64Array(scoreLimit + 1).fill(Infinity)
  minimumTime[0] = 0
  let best = 0
  for (let score = 0; score <= scoreLimit; score++) {
    const time = minimumTime[score]
    if (time >= 360) continue
    for (const { points, outbound, cycle } of choices) {
      const next = score + points
      if (time + outbound < 360) best = Math.max(best, next)
      if (next <= scoreLimit) minimumTime[next] = Math.min(minimumTime[next], time + cycle)
    }
  }
  return best
}

test('the full-shift ceiling is attainable with ordinary orders, flight, evasion and return commands', () => {
  assert.equal(Math.max(...Object.values(RENTALS).map(upperBound)), shiftMaximum)
  const s = createReadyState()
  startRun(s, 'perfect', 'large', { scene: true, input: true, content: true }, 14682982)
  let sequence = 0
  const send = (c: CommandBody) => applyCommand(s, { ...c, id: String(++sequence), at: s.now, runId: 'perfect' })
  for (let sortie = 0; sortie < 49; sortie++) {
    const house = HOUSE_BY_ID.get(sortie === 48 ? 'B24' : 'F05')!
    for (let parcel = 0; parcel < 6; parcel++) {
      let slot = s.offers.findIndex(o => o?.houseId === house.id)
      for (let refresh = 0; slot < 0 && refresh < 1000; refresh++) {
        send({ type: 'refreshOffers' })
        slot = s.offers.findIndex(o => o?.houseId === house.id)
      }
      assert.ok(slot >= 0)
      const orderId = s.offers[slot]!.orderId
      send({ type: 'acceptOffer', payload: { slotIndex: slot as SlotIndex, orderId } })
      send({ type: 'receiveParcel', payload: { orderId } })
    }
    send({ type: 'setTrace', payload: { points: [DEPOT, { ...house, houseId: house.id }], routeVersion: s.route.version } })
    for (const type of ['confirmRoute','board'] as const) send({ type, payload: { routeVersion: s.route.version } })
    advanceTo(s, s.vehicle.completesAt!)
    advanceTo(s, s.vehicle.completesAt!)
    const departure = s.now
    const time = (Math.hypot(house.x - DEPOT.x, house.z - DEPOT.z) - 6) / s.rental.forwardSpeed
    const arrival = departure + time + 0.000001
    while (s.now < arrival - 1e-8) {
      const a = nextThreat(s)
      if (a && !a.theftAttempted)
        send({ type: 'setEvasion', payload: { lateral: 0, vertical: a.impact.y > 14 ? -1 : 1 } })
      advanceTo(s, Math.min(arrival, s.now + 0.05))
    }
    assert.equal(s.receipts.length, 6 * (sortie + 1))
    if (sortie < 48) send({ type: 'skipReturn', payload: { routeVersion: s.route.version } })
  }
  send({ type: 'retire' })
  assert.equal(s.result!.finalScore, shiftMaximum)
})
