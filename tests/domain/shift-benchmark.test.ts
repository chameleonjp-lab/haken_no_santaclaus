import assert from 'node:assert/strict'
import test from 'node:test'
import { DEPOT, HOUSE_BY_ID } from '../../src/content/town'
import { advanceTo, applyCommand, createReadyState, startRun, type CommandBody, type SlotIndex } from '../../src/domain/game'
import { awardIndex, referenceShiftScore } from '../../src/domain/awards'
import { TURN_RATE } from '../../src/domain/manual-flight'

// One reproducible six-minute run. Every refresh, pickup, flight input and return uses the normal commands.
test('a six-minute four-address route scores 36,572 without repeating an address in a load', () => {
  const corners = [
    { id: 'G01', x: 11.42677, z: 41.26795 }, { id: 'G06', x: 10.62497, z: 58.67395 },
    { id: 'F10', x: -12.72814, z: 52.85580 }, { id: 'F05', x: -10.30307, z: 38.18708 },
  ]
  const first = corners[0]
  const heading = Math.atan2(first.z - DEPOT.z, first.x - DEPOT.x) + .07722
  const headingPoint = { x: DEPOT.x + 5 * Math.cos(heading), z: DEPOT.z + 5 * Math.sin(heading) }
  const state = createReadyState()
  startRun(state, 'circuit', 'medium', { scene: true, input: true, content: true }, 14682982)
  let sequence = 0
  const send = (c: CommandBody) => applyCommand(state, { ...c, id: String(++sequence), runId: 'circuit', at: state.now })
  for (let sortie = 0; sortie < 100 && state.phase === 'active'; sortie++) {
    for (const { id } of corners) {
      let slot = state.offers.findIndex(o => o?.houseId === id)
      for (let count = 0; slot < 0 && count < 1000; count++) {
        send({ type: 'refreshOffers' })
        slot = state.offers.findIndex(o => o?.houseId === id)
      }
      assert.notEqual(slot, -1, id)
      const orderId = state.offers[slot]!.orderId
      send({ type: 'acceptOffer', payload: { slotIndex: slot as SlotIndex, orderId } })
      send({ type: 'receiveParcel', payload: { orderId } })
    }
    send({ type: 'setTrace', payload: { routeVersion: state.route.version,
      points: [DEPOT, headingPoint, ...corners.map(c => ({ ...HOUSE_BY_ID.get(c.id)!, houseId: c.id }))] } })
    for (const type of ['confirmRoute', 'board'] as const) send({ type, payload: { routeVersion: state.route.version } })
    for (let leg = 0; leg < 2 && state.vehicle.completesAt !== null; leg++)
      advanceTo(state, state.vehicle.completesAt)
    while (state.phase === 'active' && state.vehicle.flight?.mode === 'delivery') {
      const goal = corners.find(c => c.id === state.vehicle.flight!.leg.targetHouseId)!
      const { forward, position } = state.vehicle
      const dx = goal.x - position.x, dz = goal.z - position.z
      const angle = Math.atan2(forward.x * dz - forward.z * dx, forward.x * dx + forward.z * dz)
      const dt = .035
      send({ type: 'setEvasion', payload: { lateral: Math.max(-1, Math.min(1, angle / (TURN_RATE * dt))),
        vertical: 0 } })
      advanceTo(state, state.now + dt)
    }
    if (state.phase === 'active') send({ type: 'skipReturn', payload: { routeVersion: state.route.version } })
  }
  assert.equal(state.result!.reason, 'timeout')
  assert.equal(state.receipts.length, 121)
  assert.equal(state.accidents.length + state.thefts.length, 0)
  assert.equal(state.result!.evaluationTotal, 36_572)
  assert.equal(state.result!.finalScore, referenceShiftScore)
  assert.equal(awardIndex(state.result!.finalScore), 99)
})
