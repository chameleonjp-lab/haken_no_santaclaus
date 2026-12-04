import assert from 'node:assert/strict'
import test from 'node:test'
import { Vector3 } from 'three'
import { names, type Lang } from '../../src/i18n'
import { santaThanks } from '../../src/i18n/santa-thanks'
import { awardThresholds } from '../../src/domain/awards'
import { SleighTrail } from '../../src/view/sleigh-trail'

test('各言語のお礼は得点帯ごとに5種類あり全20種類を選べる', () => {
  for (const lang of Object.keys(names) as Lang[]) {
    const lines = new Set<string>()
    for (const rank of [0, 25, 50, 80])
      for (let variant = 0; variant < 5; variant++) {
        const line = santaThanks(lang, awardThresholds[rank], () => (variant + .5) / 5)
        assert.ok(line?.trim())
        lines.add(line)
      }
    assert.equal(lines.size, 20)
  }
})

test('飛行の軌跡は配達10件ごとに左右に1本ずつ増え、40件で止まり、最後の通過から5秒で消える', () => {
  const trail = new SleighTrail()
  const point = new Vector3(0, 12, 30)
  for (const count of [0, 9, 10, 19, 20, 30, 39, 40, 100]) {
    trail.reset()
    trail.update(1, point, 0, count, true)
    const pos = trail.mesh.geometry.getAttribute('position')
    let ribbons = 0
    for (let i = 0; i < 40; i += 4) if (pos.getX(i + 1) > pos.getX(i)) ribbons++
    assert.equal(ribbons, 2 * (1 + Math.min(4, Math.floor(count / 10))))
  }
  trail.update(5.99, point, 0, 100, false)
  assert.ok(trail.mesh.visible)
  trail.update(6, point, 0, 100, false)
  assert.equal(trail.mesh.visible, false)
})
