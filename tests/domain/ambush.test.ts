import assert from 'node:assert/strict'
import test from 'node:test'
import { approachAxis, enemyContact, enemyHand, predictedContact } from '../../src/domain/ambush'
import type { Attack } from '../../src/domain/types'
import { STRIKE_DELAY } from '../../src/domain/rules'

const forward = { x: 0, y: 0, z: -1 }
const pose = (x: number, y: number, z: number) => ({ position: { x, y, z }, forward })
const attack: Attack = { n: 0, attackId: 'a', targetOrderId: 'o', targetParcelId: 'p',
  direction: 'front', phase: 'telegraph', fromForward: forward, impact: { x: 0, y: 12, z: 0 },
  warnedAt: 4, strikeAt: 4 + STRIKE_DELAY, endsAt: 7, theftAttempted: false }

test('敵の手がトナカイだけ・そりだけに触れた場合と、間を抜けた場合を区別する', () => {
  // The hand passes through the origin at strike time. Move each part there separately.
  for (const z of [3.36, -1]) {
    const vehicle = pose(0, 12, z)
    assert.equal(enemyContact(attack, attack.strikeAt, attack.strikeAt, vehicle, vehicle, 'medium'), 0)
  }
  const clear = pose(2, 12, 0)
  assert.equal(enemyContact(attack, attack.strikeAt, attack.strikeAt, clear, clear, 'medium'), Infinity)
})

test('四方向の敵は警告の方向から進み、直進時の最初の接触時刻が描画頻度で変わらない', () => {
  for (const direction of ['front', 'frontLeft', 'frontRight', 'above'] as const) {
    const a = { ...attack, direction }
    const axis = approachAxis(a), hand = enemyHand(a, a.warnedAt)
    assert.equal(Math.sign(hand.x), direction === 'frontRight' ? 1 : direction === 'frontLeft' ? -1 : 0)
    assert.equal(hand.y > 15, direction === 'above')
    assert.ok(axis.z < 0)
    const expected = predictedContact(a, a.warnedAt, pose(0, 12, 12 * STRIKE_DELAY), 12, 'medium')
    assert.ok(expected > a.warnedAt && expected < a.strikeAt)
    for (const hz of [7, 60, 144]) {
      const vehicle = (t: number) => pose(0, 12, 12 * (a.strikeAt - t))
      let first = Infinity
      for (let t = a.warnedAt; t < a.strikeAt && first === Infinity; t += 1 / hz) {
        const end = Math.min(a.strikeAt, t + 1 / hz)
        const hit = enemyContact(a, t, end, vehicle(t), vehicle(end), 'medium')
        if (hit !== Infinity) first = t + (end - t) * hit
      }
      assert.ok(Math.abs(expected - first) < 1e-8)
    }
  }
})

test('接近中も毎回いまの進路を見て、回避・再接近・すれ違いを区別する', () => {
  const now = attack.warnedAt + 1
  const z = 12 * (attack.strikeAt - now)
  assert.ok(Number.isFinite(predictedContact(attack, now, pose(0, 12, z), 12, 'medium')))
  assert.equal(predictedContact(attack, now, pose(0, 15, z), 12, 'medium'), Infinity)
  assert.equal(predictedContact(attack, now, { ...pose(0, 12, z), forward: { x: 1, y: 0, z: 0 } }, 12, 'medium'), Infinity)
  assert.ok(Number.isFinite(predictedContact(attack, now, pose(0, 12, z), 12, 'medium')))
  assert.equal(predictedContact(attack, attack.strikeAt + .3, pose(0, 12, -10), 12, 'medium'), Infinity)
})

test('町の端でソリの前進が止まっても、横から当たる敵の警告を保つ', () => {
  const atEdge = { ...pose(239, 12, 0), forward: { x: 1, y: 0, z: 0 } }
  const crossing = { ...attack, impact: { x: 239, y: 12, z: 0 } }
  const contact = predictedContact(crossing, attack.warnedAt, atEdge, 12, 'medium')
  assert.ok(contact > attack.warnedAt && contact < attack.strikeAt)
})
