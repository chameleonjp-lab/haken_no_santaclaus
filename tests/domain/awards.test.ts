import test from 'node:test'
import assert from 'node:assert/strict'
import { awardIndex, highestAwardAt, shiftMaximum } from '../../src/domain/awards'
import { awardName } from '../../src/i18n/awards'
import { translator, names, type Lang } from '../../src/i18n'
import { DEPOT, deliveryFee } from '../../src/content/town'

test('100 distinct titles in each locale and inclusive top 800-point band', () => {
  assert.equal(awardName('ja', translator('ja'), shiftMaximum - 800), '次のサンタクロースは君だよ')
  assert.equal(awardIndex(shiftMaximum - 801), 98)
  assert.equal(awardIndex(shiftMaximum - 800), 99)
  assert.equal(awardIndex(shiftMaximum + 100), 99)
  for (const lang of Object.keys(names) as Lang[]) {
    const t = translator(lang)
    const awards = Array.from({length: 100}, (_, i) => awardName(lang,t,Math.ceil(i * highestAwardAt / 99)))
    assert.equal(new Set(awards).size, 100, lang)
  }
  assert.equal(deliveryFee({ x: DEPOT.x + 30, z: DEPOT.z + 40 }), 150)
})
