import test from 'node:test'
import assert from 'node:assert/strict'
import {
  createReadyState,
  startRun,
  applyCommand,
  advanceTo,
  makePickupChoices,
  getPath,
  samplePath,
  validateContent,
  quoteReturn,
  liveScore,
} from '../../src/domain/game'
import { roofEntry, sweepContacts } from '../../src/domain/geometry'
import type { CommandBody, RunState, ReindeerType } from '../../src/domain/game'
let sequence = 0
const ready = { scene: true, input: true, content: true }
function run(t: ReindeerType = 'medium') {
  const s = createReadyState()
  startRun(s, 'test', t, ready)
  return s
}
function cmd(s: RunState, b: CommandBody) {
  return applyCommand(s, {
    ...b,
    id: String(++sequence),
    runId: 'test',
    at: s.now,
  })
}
function route(
  s: RunState,
  type:
    | 'confirmRoute'
    | 'summon'
    | 'board'
    | 'sightsee'
    | 'returnNormally'
    | 'skipReturn'
    | 'backToWarehouse',
) {
  return cmd(s, { type, payload: { routeVersion: s.route.version } })
}
function accept(s: RunState, i: 0 | 1 | 2 = 0) {
  const id = s.offers[i]!.orderId
  cmd(s, { type: 'acceptOffer', payload: { slotIndex: i, orderId: id } })
  return id
}
function pack(s: RunState, id: string) {
  const o = s.orders[id]
  cmd(s, {
    type: 'receiveParcel',
    payload: {
      orderId: id,
      packageId: makePickupChoices(o).find((p) => p.orderId === id)!.packageId,
    },
  })
}
function takeoff(s: RunState) {
  route(s, 'confirmRoute')
  route(s, 'summon')
  advanceTo(s, s.now + 1)
  route(s, 'board')
  advanceTo(s, s.now + 1)
}
test('T01 T03 T04 T05 T06 readiness, deadline, immutable order identities, capacity, pause', () => {
  const s = createReadyState()
  assert.equal(
    startRun(s, 'test', 'small', { ...ready, input: false }).effects.length,
    0,
  )
  advanceTo(s, 20)
  assert.equal(s.now, 0)
  startRun(s, 'test', 'small', ready)
  const old = s.offers[0]!
  advanceTo(s, 8)
  cmd(s, {
    type: 'acceptOffer',
    payload: { slotIndex: 0, orderId: old.orderId },
  })
  assert.equal(Object.keys(s.orders).length, 0)
  accept(s)
  accept(s)
  accept(s)
  assert.equal(Object.keys(s.orders).length, 2)
  cmd(s, { type: 'pause' })
  advanceTo(s, 300)
  assert.equal(s.now, 8)
  cmd(s, { type: 'resume' })
  advanceTo(s, 360)
  assert.equal(s.result!.evaluationTotal, -640)
  assert.equal(s.result!.finalScore, 0)
})
test('T02 T07 T08 T10 T11 T17 T31 T32 first sortie, verify labels, no-input delivery, automatic return', () => {
  const s = run(),
    id = accept(s),
    wrong = makePickupChoices(s.orders[id]).find((p) => p.orderId !== id)!
  assert.equal(
    cmd(s, {
      type: 'receiveParcel',
      payload: { orderId: id, packageId: wrong.packageId },
    }).effects[0].type,
    'notice',
  )
  pack(s, id)
  pack(s, id)
  route(s, 'summon')
  assert.equal(s.vehicle.phase, 'warehouse')
  route(s, 'confirmRoute')
  route(s, 'summon')
  advanceTo(s, 1)
  route(s, 'backToWarehouse')
  assert.equal(s.route.confirmed, false)
  takeoff(s)
  assert.equal(s.vehicle.phase, 'flying')
  advanceTo(s, 20)
  assert.equal(s.receipts.length, 1)
  assert.equal(s.receipts[0].pickedUpAt, 0)
  assert.equal(s.thefts.length, 0)
  assert.equal(s.vehicle.phase, 'warehouse')
  assert.ok(liveScore(s) >= 100)
})
test('T09 T33 T34 locked oldest, deadline, safe escape, direction sequence', () => {
  const s = run('large')
  const a = accept(s, 2),
    b = accept(s, 1)
  pack(s, a)
  pack(s, b)
  takeoff(s)
  advanceTo(s, 8)
  const attack = s.attacks.current!
  assert.equal(attack.direction, 'left')
  assert.equal(attack.targetOrderId, b) // simultaneous pickup uses order sequence
  advanceTo(s, 9.5)
  assert.equal(s.attacks.current!.phase, 'lunge')
  advanceTo(s, 10)
  assert.equal(s.thefts.length, 1)
  assert.equal(s.orders[b].phase, 'stolen')
  assert.equal(s.orders[a].phase, 'carrying')
  const far = run('large')
  pack(far, accept(far, 2))
  takeoff(far)
  advanceTo(far, 8)
  cmd(far, { type: 'setEvasion', payload: { lateral: 1, vertical: 0 } })
  advanceTo(far, 10)
  assert.equal(far.thefts.length, 0)
})
test('T13 validation and swept rounded box faces/edges/corners; T10 roof cylinder', () => {
  assert.deepEqual(validateContent(), [])
  const p = (x: number, y: number, z: number) => ({ x, y, z })
  assert.equal(
    sweepContacts(p(-37.2, 12, -67.2), p(-37.2, 12, -67.2), 0, 1).length,
    0,
  )
  assert.equal(
    sweepContacts(p(-50, 12, -60), p(-20, 12, -60), 0, 30)[0].at,
    12.75,
  )
  assert.equal(roofEntry(p(-15, 10, 0), p(15, 10, 0), p(0, 12, 0)), 0.3)
  assert.equal(roofEntry(p(6.001, 12, 0), p(6.001, 12, 0), p(0, 12, 0)), null)
  const path = getPath('W', '03')
  assert.ok(Math.abs(samplePath(path, path.length).position.z + 45) < 1e-8)
})
test('T16 T35 T36 sightseeing loops, normal and skipped returns agree', () => {
  const s = run()
  pack(s, accept(s))
  takeoff(s)
  advanceTo(s, 9)
  assert.equal(s.vehicle.flight!.mode, 'safeReturn')
  route(s, 'sightsee')
  advanceTo(s, 45)
  assert.equal(s.vehicle.flight!.mode, 'sightseeing')
  const normal = structuredClone(s),
    q = quoteReturn(s)!
  route(s, 'skipReturn')
  route(normal, 'returnNormally')
  advanceTo(normal, q.arrivalAt)
  assert.equal(s.vehicle.phase, 'warehouse')
  assert.equal(normal.vehicle.phase, 'warehouse')
  assert.equal(s.now, normal.now)
  assert.deepEqual(s.offers, normal.offers)
  assert.deepEqual(s.receipts, normal.receipts)
})
test('T15 T35 exact 360 boundary and skipped time captured in result', () => {
  const s = run()
  advanceTo(s, 345)
  pack(s, accept(s))
  takeoff(s)
  // Reach the empty-cargo transition for the current order, evading an attack if needed.
  while (s.now < 359.8 && s.vehicle.flight?.mode === 'delivery')
    advanceTo(s, s.now + 0.05)
  assert.equal(s.vehicle.flight?.mode, 'safeReturn')
  const q = quoteReturn(s)!
  assert.ok(q.arrivalAt >= 360)
  route(s, 'skipReturn')
  assert.equal(s.result!.returnSkips.length, 1)
  assert.equal(s.result!.returnSkips[0].reachedWarehouse, false)
  assert.equal(s.now, 360)
})
test('T14 a playable collision stops forward progress, pauses attacks, and re-arms once after clearance', () => {
  const s = run('small')
  // Wait for the fixed 11th destination on the terminal, without test-only state setters.
  let id: string | undefined
  while (!id && s.now < 100) {
    const i = s.offers.findIndex((o) => o?.houseId === '11')
    if (i >= 0) id = accept(s, i as 0 | 1 | 2)
    else advanceTo(s, Math.min(...s.offers.map((o) => o!.expiresAt)))
  }
  assert.ok(id)
  pack(s, id)
  takeoff(s)
  cmd(s, { type: 'setEvasion', payload: { lateral: -1, vertical: 0 } })
  const departure = s.now
  while (!s.accidents.length && s.now < departure + 12)
    advanceTo(s, s.now + 0.01)
  assert.equal(s.accidents.length, 1)
  assert.equal(s.attacks.eligibleSec, 0)
  const hit = s.accidents[0],
    d = s.vehicle.flight!.distance
  assert.deepEqual(hit.obstacleIds, ['O02'])
  advanceTo(s, hit.at + 0.399)
  assert.equal(s.vehicle.flight!.distance, d)
  assert.equal(s.collision.armed, false)
  advanceTo(s, hit.at + 0.899)
  assert.equal(s.collision.armed, false)
  advanceTo(s, hit.at + 0.9)
  assert.equal(s.collision.armed, true)
  assert.equal(s.accidents.length, 1)
})
test('T17 T18 penalties, time bonuses, 370 point worked example and final clamp', () => {
  const s = run()
  for (let n = 0; n < 6; n++)
    s.receipts.push({
      runId: 'test',
      orderId: 'o' + n,
      parcelId: 'p' + n,
      houseId: '01',
      pickedUpAt: 0,
      deliveredAt: 20,
      elapsedSec: 20,
      basePoints: 100,
      speedPoints: 40,
    })
  for (let n = 0; n < 2; n++)
    s.accidents.push({
      accidentId: 'a' + n,
      at: n,
      obstacleIds: ['O01'],
      penalty: 30,
    })
  s.thefts.push({
    runId: 'test',
    theftId: 't',
    attackId: 'a',
    orderId: 'lost',
    parcelId: 'lost',
    at: 20,
    penalty: 250,
  })
  cmd(s, { type: 'retire' })
  assert.equal(s.result!.finalScore, 370)
  assert.equal(s.result!.quotaShortfall, 2)
})
test('T03 T30 all rentals deliver to all twelve houses and can achieve quota', () => {
  for (const rental of ['small', 'medium', 'large'] as const) {
    const seen = new Set<string>()
    for (const h of Array.from({ length: 12 }, (_, i) =>
      String(i + 1).padStart(2, '0'),
    )) {
      const s = run(rental)
      let i = s.offers.findIndex((o) => o!.houseId === h)
      while (i < 0) {
        advanceTo(s, Math.min(...s.offers.map((o) => o!.expiresAt)))
        i = s.offers.findIndex((o) => o!.houseId === h)
      }
      pack(s, accept(s, i as 0 | 1 | 2))
      takeoff(s)
      let last = '',
        quota = 0
      while (
        s.vehicle.phase === 'flying' &&
        s.vehicle.flight?.mode === 'delivery' &&
        s.now < 200
      ) {
        const a = s.attacks.current
        if (a && a.attackId !== last) {
          cmd(s, {
            type: 'setEvasion',
            payload: {
              lateral: 0,
              vertical: a.dangerCenter.vertical > 0 ? -1 : 1,
            },
          })
          last = a.attackId
        }
        quota += advanceTo(s, s.now + 0.2).effects.filter(
          (e) => e.type === 'quotaReached',
        ).length
      }
      assert.equal(quota, 0)
      assert.equal(s.receipts.length, 1, rental + ' ' + h)
      seen.add(h)
    }
    assert.equal(seen.size, 12)
  }
  const s = run('small')
  let quota = 0
  while (s.receipts.length < 9 && s.now < 330) {
    pack(s, accept(s))
    takeoff(s)
    let last = ''
    while (s.vehicle.flight?.mode === 'delivery') {
      const a = s.attacks.current
      if (a && a.attackId !== last) {
        cmd(s, {
          type: 'setEvasion',
          payload: {
            lateral: 0,
            vertical: a.dangerCenter.vertical > 0 ? -1 : 1,
          },
        })
        last = a.attackId
      }
      quota += advanceTo(s, s.now + 0.15).effects.filter(
        (e) => e.type === 'quotaReached',
      ).length
    }
    route(s, 'skipReturn')
  }
  assert.equal(s.receipts.length, 9)
  assert.equal(quota, 1)
  cmd(s, { type: 'retire' })
  assert.equal(s.result!.quotaPenalty, 0)
})
test('T35 T36 returning at the sightseeing entrance cancels a turn without starting another lap', () => {
  const s = run()
  pack(s, accept(s))
  takeoff(s)
  advanceTo(s, 9)
  route(s, 'sightsee')
  while (!s.vehicle.flight?.turning?.nextLeg.pathId.startsWith('W>V1'))
    advanceTo(s, s.now + 0.1)
  const at = s.now,
    q = quoteReturn(s)!
  assert.ok(Math.abs(q.arrivalAt - at - 1) < 1e-8)
  route(s, 'skipReturn')
  assert.equal(s.vehicle.phase, 'warehouse')
  assert.ok(Math.abs(s.now - at - 1) < 1e-8)
})
test('T33 T34 five warnings advance once per scheduled attack, only this sortie determines the empty notice', () => {
  const s = run('large')
  const observed: string[] = []
  // Send the oldest package to a remote destination; each new sortie retains the direction index.
  for (let n = 0; n < 5; n++) {
    let i = s.offers.findIndex(
      (o) => o!.houseId === '02' || o!.houseId === '05' || o!.houseId === '09',
    )
    while (i < 0) {
      advanceTo(s, Math.min(...s.offers.map((o) => o!.expiresAt)))
      i = s.offers.findIndex(
        (o) =>
          o!.houseId === '02' || o!.houseId === '05' || o!.houseId === '09',
      )
    }
    pack(s, accept(s, i as 0 | 1 | 2))
    takeoff(s)
    const result = advanceTo(s, s.now + 8)
    for (const e of result.effects)
      if (e.type === 'attackWarning') observed.push(e.attack.direction)
    const empty = result.effects.find((e) => e.type === 'cargoEmpty')
    assert.ok(
      empty?.type === 'cargoEmpty' &&
        !empty.deliveredAll &&
        empty.stolenCount === 1,
    )
    route(s, 'skipReturn')
  }
  assert.deepEqual(observed, ['left', 'right', 'front', 'back', 'above'])
  const i = s.offers.findIndex((o) => o!.houseId === '03')
  if (i < 0)
    while (!s.offers.some((o) => o!.houseId === '03'))
      advanceTo(s, Math.min(...s.offers.map((o) => o!.expiresAt)))
  pack(
    s,
    accept(s, s.offers.findIndex((o) => o!.houseId === '03') as 0 | 1 | 2),
  )
  takeoff(s)
  advanceTo(s, s.now + 6)
  cmd(s, { type: 'setEvasion', payload: { lateral: 0, vertical: 1 } })
  const e = advanceTo(s, s.now + 4).effects.find((e) => e.type === 'cargoEmpty')
  assert.ok(e?.type === 'cargoEmpty' && e.deliveredAll && e.stolenCount === 0)
  assert.equal(s.thefts.length, 5)
})
test('T15 T16 terminal-time precedence and deterministic short display intervals', () => {
  function replay(frames: number) {
    const s = run()
    pack(s, accept(s))
    takeoff(s)
    const initial = s.now
    for (let i = 1; i <= Math.ceil(15 * frames); i++)
      advanceTo(s, initial + i / frames)
    return s
  }
  const fast = replay(144),
    slow = replay(7)
  assert.deepEqual(fast.receipts, slow.receipts)
  assert.equal(fast.now, slow.now)
  assert.deepEqual(fast.vehicle.position, slow.vehicle.position)
  for (const elapsed of [0.001, 0]) {
    const s = run()
    pack(s, accept(s))
    takeoff(s)
    const p = getPath('W', '03'),
      f = s.vehicle.flight!
    s.now = 359.9
    f.distance = p.length - 6 - (0.1 - elapsed) * s.rental.forwardSpeed
    s.vehicle.position = samplePath(p, f.distance).position
    advanceTo(s, 360.2)
    assert.equal(s.phase, 'finished')
    assert.equal(s.receipts.length, elapsed ? 1 : 0)
  }
})
test('T04 T05 retained identities survive expiry and duplicate commands are idempotent across two offer cycles', () => {
  const s = run('large'),
    seen = new Map<number, string>()
  const houses = [
    '03',
    '01',
    '02',
    '04',
    '05',
    '06',
    '07',
    '08',
    '09',
    '10',
    '11',
    '12',
  ]
  const first = s.offers[0]!
  const c = {
    id: 'held',
    runId: 'test',
    at: 7.999,
    type: 'acceptOffer' as const,
    payload: { slotIndex: 0 as const, orderId: first.orderId },
  }
  applyCommand(s, c)
  const next = s.nextOrderIndex
  applyCommand(s, c)
  assert.equal(next, s.nextOrderIndex)
  while (s.nextOrderIndex < 30) {
    for (const offer of s.offers)
      if (offer) {
        assert.equal(offer.houseId, houses[offer.n % 12])
        assert.ok(
          Math.abs(offer.expiresAt - offer.openedAt - (8 + 2 * (offer.n % 3))) <
            1e-9,
        )
        const old = seen.get(offer.n)
        if (old) assert.equal(old, offer.orderId)
        seen.set(offer.n, offer.orderId)
      }
    advanceTo(s, Math.min(...s.offers.map((o) => o!.expiresAt)))
  }
  assert.equal(s.orders[first.orderId].phase, 'awaitingPickup')
})
test('T07 T09 T31 duplicate destinations group, all parcels count separately, route changes preserve pickup clocks', () => {
  const s = run('large'),
    first = accept(s)
  pack(s, first)
  while (!s.offers.some((o) => o!.houseId === '03'))
    advanceTo(s, Math.min(...s.offers.map((o) => o!.expiresAt)))
  const i = s.offers.findIndex((o) => o!.houseId === '03') as 0 | 1 | 2,
    second = accept(s, i)
  pack(s, second)
  assert.equal(s.route.stops.length, 1)
  assert.deepEqual(s.route.stops[0].orderIds, [first, second])
  const third = accept(s, i === 0 ? 1 : 0)
  pack(s, third)
  const original = s.route.stops.map((h) => h.houseId),
    v = s.route.version
  cmd(s, {
    type: 'setRouteOrder',
    payload: { houseIds: [original[0], original[0]], routeVersion: v },
  })
  assert.equal(s.route.version, v)
  cmd(s, {
    type: 'setRouteOrder',
    payload: { houseIds: [...original].reverse(), routeVersion: v },
  })
  assert.equal(s.route.stops[1].houseId, '03')
  cmd(s, {
    type: 'setRouteOrder',
    payload: { houseIds: original, routeVersion: s.route.version },
  })
  takeoff(s)
  const start = s.now
  advanceTo(s, start + 6)
  cmd(s, { type: 'setEvasion', payload: { lateral: 0, vertical: 1 } })
  advanceTo(s, start + 10)
  assert.deepEqual(
    s.receipts.map((r) => r.orderId),
    [first, second],
  )
  assert.equal(s.receipts[0].pickedUpAt, 0)
  assert.ok(s.receipts[1].pickedUpAt > 0)
})

test('配達した瞬間のそりの位置は、次の画面を描くまでに進んでも変わらない', () => {
  const s = run('small')
  pack(s, accept(s))
  takeoff(s)
  const event = advanceTo(s, 20).effects.find((e) => e.type === 'delivered')
  assert.ok(event?.type === 'delivered')
  assert.ok(event.vehiclePose)
  const other = run('small')
  pack(other, accept(other))
  takeoff(other)
  advanceTo(other, event.receipt.deliveredAt)
  assert.deepEqual(event.vehiclePose.position, other.vehicle.position)
  assert.notDeepEqual(event.vehiclePose.position, s.vehicle.position)
})
