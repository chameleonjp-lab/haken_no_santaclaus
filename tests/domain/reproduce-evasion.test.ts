import { nextThreat } from '../../src/domain/simulation'
import test from 'node:test'
import { DEPOT, HOUSE_BY_ID } from '../../src/content/town'
import assert from 'node:assert/strict'
import { startRun, createReadyState, applyCommand, advanceTo, type CommandBody } from '../../src/domain/game'

// 実際の接触より前に高度を変えると荷物を守れる。
test('中型で遠い屋根に向かい、上を離した時刻と盗難を比較する', () => {
  for (const [held, stolen] of [[0, 1], [1, 0], [1.4, 0], [1.5, 0]]) {
    const s = createReadyState()
    let seq = 0
    const send = (body: CommandBody) => applyCommand(s, {
      ...body, runId: 'repro', id: String(++seq), at: s.now,
    })
    startRun(s, 'repro', 'medium', { scene: true, input: true, content: true }, 14682982)
    const orderId = s.offers[2]!.orderId
    send({ type: 'acceptOffer', payload: { slotIndex: 2, orderId } })
    send({ type: 'receiveParcel', payload: { orderId } })
    const house = HOUSE_BY_ID.get(s.orders[orderId].houseId)!
    send({ type: 'setTrace', payload: { routeVersion: s.route.version, points: [
      DEPOT, { x: house.x, z: house.z, houseId: house.id },
    ] } })
    for (const type of ['confirmRoute', 'summon', 'board'] as const) {
      send({ type, payload: { routeVersion: s.route.version } })
      if (type !== 'confirmRoute') advanceTo(s, s.vehicle.completesAt!)
    }
    advanceTo(s, s.now + 4)
    const a = nextThreat(s)!
    assert.equal(a.direction, 'front')
    assert.equal(s.now, a.warnedAt)
    send({ type: 'setEvasion', payload: { lateral: 0, vertical: 1 } })
    advanceTo(s, a.warnedAt + held)
    send({ type: 'setEvasion', payload: { lateral: 0, vertical: 0 } })
    advanceTo(s, a.strikeAt)
    if (!stolen) assert.ok(Math.abs(s.vehicle.position.y - (12 + held * 2.5)) < 1e-8)
    assert.equal(s.thefts.length, stolen)
    send({ type: 'retire' })
    assert.equal(s.result!.theftPenalty, stolen * 70)
    assert.equal(s.result!.evaluationTotal, -640 - stolen * 70)
  }
})
