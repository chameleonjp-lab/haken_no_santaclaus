import assert from 'node:assert/strict'
import test from 'node:test'
import { applyCommand, createReadyState, startRun } from '../../src/domain/game'
import { awardIndex, highestAwardAt } from '../../src/domain/awards'
import { REFRESH_COOLDOWN } from '../../src/domain/rules'
import { play } from '../../tools/playtest/calibrate'

test('a new set of orders can be drawn only once per cooldown, before and after the first takeoff', () => {
  const s = createReadyState()
  startRun(s, 'cooldown', 'medium', { scene: true, input: true, content: true }, 7)
  let seq = 0
  const refresh = (at: number) => applyCommand(s, { type: 'refreshOffers', id: String(++seq), runId: 'cooldown', at })
  const first = s.offers.map(o => o!.orderId)
  refresh(0)
  const second = s.offers.map(o => o!.orderId)
  assert.notDeepEqual(second, first)
  for (let i = 0; i < 50; i++) refresh(0)
  assert.deepEqual(s.offers.map(o => o!.orderId), second)
  refresh(REFRESH_COOLDOWN - 0.01)
  assert.deepEqual(s.offers.map(o => o!.orderId), second)
  refresh(REFRESH_COOLDOWN)
  assert.notDeepEqual(s.offers.map(o => o!.orderId), second)
})

// The highest title needs near-perfect choices and evasion. Taking orders as they come never reaches it,
// and refreshing for roofs next to the depot no longer beats choosing well from the board.
test('award bands: casual shifts stay below the top title, careful ones sometimes reach it', () => {
  const seeds = [1000, 8919, 16838, 24757, 32676, 40595]
  const scores = (style: 'casual' | 'skilled' | 'grinder') =>
    seeds.flatMap(seed => (['small', 'medium'] as const).map(rental => play(style, rental, seed).score))
  const casual = scores('casual'), skilled = scores('skilled'), grinder = scores('grinder')
  const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[xs.length >> 1]
  assert.ok(Math.max(...casual) < highestAwardAt, String(casual))
  assert.ok(awardIndex(median(casual)) >= 30 && awardIndex(median(casual)) < 70, String(casual))
  assert.ok(Math.max(...skilled) >= highestAwardAt - 500, String(skilled))
  assert.ok(median(grinder) < median(skilled), grinder + ' / ' + skilled)
})

test('before the Krampus introduction, the whole first sortie flies without enemies', () => {
  for (const rental of ['small', 'large'] as const) {
    const calm = play('casual', rental, 4242, 1.6, 15, true).enemies
    const usual = play('casual', rental, 4242).enemies
    assert.equal(calm[0], 0, rental)
    assert.ok(usual[0] > 0, rental + ' ' + usual)
    assert.ok(calm.slice(1).some(n => n > 0), rental + ' ' + calm)
  }
})
