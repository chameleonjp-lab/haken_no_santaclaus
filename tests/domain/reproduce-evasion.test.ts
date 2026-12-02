import test from 'node:test'
import { DEPOT, HOUSE_BY_ID } from '../../src/content/town'
import assert from 'node:assert/strict'
import { startRun, createReadyState, applyCommand, advanceTo, makePickupChoices, type CommandBody } from '../../src/domain/game'

// 警告時の位置は中心。境界1.4mは円内に含む。
test('中型で遠い屋根に向かい、上を離した時刻と盗難を比較する', () => {
  for (const [held, stolen] of [[0, 1], [0.55, 1], [0.56, 1], [0.57, 0], [1, 0], [1.6, 0], [2, 0]]) {
    const s = createReadyState()
    let seq = 0
    const send = (body: CommandBody) => applyCommand(s, {
      ...body, runId: 'repro', id: String(++seq), at: s.now,
    })
    startRun(s, 'repro', 'medium', { scene: true, input: true, content: true })
    const orderId = s.offers[2]!.orderId
    send({ type: 'acceptOffer', payload: { slotIndex: 2, orderId } })
    const parcel = makePickupChoices(s.orders[orderId]).find(p => p.orderId === orderId)!
    send({ type: 'receiveParcel', payload: { orderId, packageId: parcel.packageId } })
    const house = HOUSE_BY_ID.get(s.orders[orderId].houseId)!
    send({ type: 'setTrace', payload: { routeVersion: s.route.version, points: [
      DEPOT, { x: house.x, z: house.z, houseId: house.id },
    ] } })
    for (const type of ['confirmRoute', 'summon', 'board'] as const) {
      send({ type, payload: { routeVersion: s.route.version } })
      if (type !== 'confirmRoute') advanceTo(s, s.now + 1)
    }
    advanceTo(s, s.now + 6)
    const a = s.attacks.current!
    assert.equal(a.direction, 'front')
    assert.equal(s.now, a.warnedAt)
    send({ type: 'setEvasion', payload: { lateral: 0, vertical: 1 } })
    advanceTo(s, a.warnedAt + held)
    send({ type: 'setEvasion', payload: { lateral: 0, vertical: 0 } })
    advanceTo(s, a.strikeAt)
    assert.ok(Math.abs(s.vehicle.position.y - (12 + held * 2.5)) < 1e-8)
    assert.equal(s.thefts.length, stolen)
    send({ type: 'retire' })
    assert.equal(s.result!.theftPenalty, stolen * 90)
    assert.equal(s.result!.evaluationTotal, -640 - stolen * 90)
  }
})
