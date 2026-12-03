import assert from 'node:assert/strict'
import test from 'node:test'
import { createReadyState } from '../../src/domain/game'
import {
  CargoSlots,
  attackPose,
  HomeClock,
  gaitTime,
  MotionCues,
  leavingWithLastParcel,
} from '../../src/view/motion-state'

test('荷物を識別し、同時に配達しても元の枠をたどれる', () => {
  const state = createReadyState(),
    cargo = new CargoSlots()
  for (const id of ['a', 'b', 'c'])
    state.parcels[id] = {
      parcelId: id,
      orderId: id,
      gift: 'book',
      houseId: 'H01',
      phase: 'carried',
    }
  cargo.sync(state)
  assert.deepEqual(cargo.slots, ['a', 'b', 'c', null, null, null])
  state.parcels.a.phase = 'stolen'
  state.parcels.b.phase = 'delivered'
  cargo.sync(state)
  assert.deepEqual(cargo.slots, [null, null, 'c', null, null, null])
  assert.equal(cargo.origin('b'), 1)
  state.parcels.d = { ...state.parcels.c, parcelId: 'd' }
  cargo.sync(state)
  assert.equal(cargo.origin('d'), 0)
  assert.equal(cargo.origin('b'), 1)
  state.runId = 'next'
  state.parcels = {}
  cargo.sync(state)
  assert.equal(cargo.origin('b'), undefined)
})

test('攻撃は勤務時計で復元でき、成功と空振りを別の姿勢で終える', () => {
  assert.deepEqual(attackPose(1.75, false), { clip: 'lunge', fraction: 0.5 })
  assert.equal(attackPose(2, true).clip, 'steal')
  assert.equal(attackPose(2, false).clip, 'retreat')
  assert.equal(attackPose(2.4, true).clip, 'retreat')
  assert.equal(attackPose(3, true).fraction, 1)
})

test('ホーム時計は描画間引きやリフレッシュ頻度に依存せず、非表示時間を除く', () => {
  for (const hz of [60, 120]) {
    const clock = new HomeClock()
    let time = 0
    for (let i = 0; i <= hz; i++) time = clock.sample((i * 1000) / hz, true)
    assert.ok(Math.abs(time - 1) < 1e-9)
    clock.sample(1100, false)
    assert.equal(clock.sample(20100, true), time)
    assert.ok(Math.abs(clock.sample(20200, true) - 1.1) < 1e-9)
  }
})
test('帰還の歩幅を保ったまま、着地の最初の姿勢へつながる', () => {
  const s = createReadyState()
  s.currentSortie = { sortieId: 'x', departedAt: 10, parcelIds: ['p'] }
  s.now = 40
  s.vehicle.phase = 'flying'
  s.vehicle.flight = { mode: 'safeReturn', distance: 20 } as NonNullable<
    typeof s.vehicle.flight
  >
  const flying = gaitTime(s, 'medium', 40, 1, 20)
  s.vehicle.phase = 'landing'
  s.vehicle.flight = null
  const landing = gaitTime(s, 'medium', 40, 0, 20)
  assert.equal(flying, landing)
  assert.ok(Math.abs(landing - (.62 + 20/5.5)) < 1e-9)
})
test('飛行中の脚は移動距離に同期し、停止中は進まず、速いレンタルほど周期が短い', () => {
  const state = createReadyState()
  state.vehicle.phase = 'flying'
  let previous = 0
  for (const [kind, meters] of [['large', 9], ['medium', 12], ['small', 18]] as const) {
    state.vehicle.flight = { distance: meters } as NonNullable<typeof state.vehicle.flight>
    const phase = gaitTime(state, kind, 1, 1, 0)
    assert.equal(gaitTime(state, kind, 1.4, 1, 0), phase)
    assert.ok(phase > previous)
    previous = phase
  }
})

test('描画を作り直しても最後の盗難の退去だけを引き継ぎ、事故・再戦で消える', () => {
  const s = createReadyState(),
    cues = new MotionCues()
  s.runId = 'r'
  s.now = 2.3
  const warning = {
    attackId: 'r:attack:0',
    n: 0,
    direction: 'front' as const,
    phase: 'telegraph' as const,
    targetOrderId: 'o',
    targetParcelId: 'p',
    impact: { x: 0, y: 12, z: -24 },
    fromForward: { x: 0, y: 0, z: -1 },
    warnedAt: 0,
    strikeAt: 2,
    endsAt: 3,
    theftAttempted: false,
  }
  cues.lastTheft = warning
  s.thefts.push({
    theftId: 't',
    attackId: warning.attackId,
    runId: 'r',
    orderId: 'o',
    parcelId: 'p',
    at: 2,
    penalty: 250,
  })
  s.vehicle.flight = { mode: 'safeReturn', distance: 20 } as NonNullable<
    typeof s.vehicle.flight
  >
  assert.equal(leavingWithLastParcel(s, cues.lastTheft), true)
  s.vehicle.flight.mode = 'delivery'
  assert.equal(leavingWithLastParcel(s, cues.lastTheft), false)
  s.vehicle.flight.mode = 'safeReturn'
  s.accidents.push({ accidentId: 'r:a', at: 2.1, obstacleIds: [], penalty: 30 })
  assert.equal(leavingWithLastParcel(s, cues.lastTheft), false)
  cues.reset()
  assert.equal(leavingWithLastParcel(s, cues.lastTheft), false)
})
