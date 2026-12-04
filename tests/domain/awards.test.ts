import test from 'node:test'
import assert from 'node:assert/strict'
import { awardIndex, pointsToNextAward, awardThresholds, highestAwardAt, referenceShiftScore } from '../../src/domain/awards'
import { awardName } from '../../src/i18n/awards'
import { translator, names, type Lang } from '../../src/i18n'
import { DEPOT, deliveryFee } from '../../src/content/town'

test('100 distinct titles in each locale; the top title begins 2,000 points below the recorded circuit', () => {
  assert.equal(awardName('ja', translator('ja'), referenceShiftScore - 2000), '次のサンタクロースは君だよ')
  assert.equal(highestAwardAt, 34_572)
  assert.equal(awardIndex(34_571), 98)
  assert.equal(awardIndex(34_572), 99)
  assert.equal(awardIndex(referenceShiftScore + 100), 99)
  assert.equal(awardIndex(1345), 49)
  assert.equal(pointsToNextAward(1345), 106)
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
