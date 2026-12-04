import test from 'node:test'
import assert from 'node:assert/strict'
import { awardIndex, pointsToNextAward, awardThresholds, highestAwardAt } from '../../src/domain/awards'
import { awardName } from '../../src/i18n/awards'
import { translator, names, type Lang } from '../../src/i18n'
import { DEPOT, deliveryFee } from '../../src/content/town'

test('100 distinct titles in each locale; the top title begins at 9,000 points', () => {
  assert.equal(awardName('ja', translator('ja'), 9000), '次のサンタクロースは君だよ')
  assert.equal(highestAwardAt, 9_000)
  assert.equal(awardIndex(8_999), 98)
  assert.equal(awardIndex(9_000), 99)
  assert.equal(awardIndex(40_000), 99)
  assert.equal(awardIndex(4500), 49)
  assert.equal(pointsToNextAward(4500), 90)
  assert.equal(pointsToNextAward(highestAwardAt), null)
  for (let i = 1; i < awardThresholds.length; i++) {
    assert.equal(pointsToNextAward(awardThresholds[i] - 1), 1)
    assert.equal(awardIndex(awardThresholds[i]), i)
  }
  for (const lang of Object.keys(names) as Lang[]) {
    const t = translator(lang)
    const awards = Array.from({length: 100}, (_, i) => awardName(lang,t,awardThresholds[i]))
    assert.equal(new Set(awards).size, 100, lang)
  }
  assert.equal(deliveryFee({ x: DEPOT.x + 30, z: DEPOT.z + 40 }), 150)
})
