import test from 'node:test'
import assert from 'node:assert/strict'
import {
  createReadyState, startRun, applyCommand, advanceTo, validateContent,
  quoteReturn, liveScore, type CommandBody, type RunState, type ReindeerType, type RoutePoint, type SlotIndex,
} from '../../src/domain/game'
import { clearance, DEPOT, GIFTS, HOUSES, HOUSE_BY_ID, OBSTACLES } from '../../src/content/town'
import { roofEntry, sweepContacts } from '../../src/domain/geometry'
import { enemyHand } from '../../src/domain/ambush'
import { nextThreat, steeringLocked } from '../../src/domain/simulation'
import { plotStops, shift, stick } from '../../tools/playtest/shift'

const ready = { scene: true, input: true, content: true }
const near = (actual: number, expected: number, tolerance = 1e-7) =>
  assert.ok(Math.abs(actual - expected) < tolerance, actual + ' ≠ ' + expected)
let sequence = 0
function run(type: ReindeerType = 'medium') {
  const s = createReadyState()
  startRun(s, 'test', type, ready, 14682982)
  return s
}
function cmd(s: RunState, body: CommandBody) {
  return applyCommand(s, { ...body, id: String(++sequence), runId: 'test', at: s.now })
}
function route(s: RunState, type: 'confirmRoute' | 'summon' | 'board' | 'sightsee' |
  'returnNormally' | 'skipReturn' | 'backToWarehouse') {
  return cmd(s, { type, payload: { routeVersion: s.route.version } })
}
function accept(s: RunState, i: SlotIndex = 0) {
  const id = s.offers[i]!.orderId
  cmd(s, { type: 'acceptOffer', payload: { slotIndex: i, orderId: id } })
  return id
}
function pack(s: RunState, id: string) {
  cmd(s, { type: 'receiveParcel', payload: { orderId: id } })
}
function roof(id: string) {
  const h = HOUSE_BY_ID.get(id)!
  return { x: h.x, z: h.z, houseId: id }
}
function plot(s: RunState, points = [DEPOT, ...s.route.stops.map(h => roof(h.houseId))] as RoutePoint[],
  routeVersion = s.route.version) {
  return cmd(s, { type: 'setTrace', payload: { points, routeVersion } })
}
function depart(s: RunState) {
  route(s, 'confirmRoute')
  route(s, 'summon')
  advanceTo(s, s.vehicle.completesAt!)
  route(s, 'board')
  advanceTo(s, s.vehicle.completesAt!)
  assert.equal(s.vehicle.phase, 'flying')
}
function straight(type: ReindeerType = 'medium', slot: SlotIndex = 0) {
  const s = run(type)
  pack(s, accept(s, slot))
  plot(s)
  depart(s)
  return s
}
const control = (s: RunState, lateral = 0, vertical = 0) =>
  cmd(s, { type: 'setEvasion', payload: { lateral, vertical } })
function pilotToRoof(s: RunState) {
  const deadline = Math.min(s.now + 60, 360)
  while (s.phase === 'active' && s.vehicle.flight?.mode === 'delivery' && s.now < deadline) {
    cmd(s, { type: 'setEvasion', payload: stick(s, 1, 0.1) })
    advanceTo(s, s.now + 0.1)
  }
}

test('T01 T03 T04 T05 T06 readiness, expired offers, duplicate commands, capacity and pause', () => {
  const s = createReadyState()
  startRun(s, 'test', 'small', { ...ready, input: false }, 0)
  advanceTo(s, 20)
  assert.equal(s.now, 0)
  startRun(s, 'test', 'small', ready, 14682982)
  const old = s.offers[0]!
  advanceTo(s, old.expiresAt)
  cmd(s, { type: 'acceptOffer', payload: { slotIndex: 0, orderId: old.orderId } })
  assert.equal(Object.keys(s.orders).length, 0)
  const first = s.offers[0]!
  const acceptOnce = { id: 'once', runId: 'test', at: old.expiresAt, type: 'acceptOffer' as const,
    payload: { slotIndex: 0 as const, orderId: first.orderId } }
  applyCommand(s, acceptOnce)
  const index = s.nextOrderIndex
  applyCommand(s, acceptOnce)
  assert.equal(s.nextOrderIndex, index)
  accept(s)
  accept(s)
  assert.equal(Object.keys(s.orders).length, 2)
  cmd(s, { type: 'pause' })
  advanceTo(s, 300)
  assert.equal(s.now, old.expiresAt)
  cmd(s, { type: 'resume' })
  advanceTo(s, 360)
  assert.equal(s.phase, 'active')
  cmd(s, { type: 'retire' })
  assert.equal(s.result!.evaluationTotal, -640)
  assert.equal(s.result!.finalScore, 0)
  assert.equal(s.orders[first.orderId].phase, 'handedOver')
})

test('Refreshing available requests preserves accepted orders, parcels and an existing route', () => {
  const s = run()
  pack(s, accept(s))
  plot(s)
  const waiting = accept(s)
  const old = s.offers.map(o => o!.orderId)
  const routeBefore = structuredClone(s.route), parcels = structuredClone(s.parcels)
  cmd(s, { type: 'refreshOffers' })
  assert.ok(s.offers.every(o => o && !old.includes(o.orderId)))
  cmd(s, { type: 'acceptOffer', payload: { slotIndex: 0, orderId: old[0] } })
  assert.equal(Object.keys(s.orders).length, 2)
  assert.equal(s.orders[waiting].phase, 'awaitingPickup')
  assert.deepEqual(s.route, routeBefore)
  assert.deepEqual(s.parcels, parcels)
})

test('Five slots draw new addresses and gifts across the whole town and respect held neighbors', () => {
  const seen = new Map<string, Set<string>>()
  for (const seed of [0, 17, 0xffffffff]) {
    const s = createReadyState()
    startRun(s, 'test', 'large', ready, seed)
    const held = [accept(s, 4), accept(s, 3)]
    pack(s, held[0])
    for (let turn = 0; turn < 500; turn++) {
      const previous = s.offers.map(o => o!.houseId)
      if (turn % 2) advanceTo(s, Math.min(...s.offers.map(o => o!.expiresAt)))
      else cmd(s, { type: 'refreshOffers' })
      assert.equal(s.offers.length, 5)
      assert.equal(new Set(s.offers.map(o => o!.houseId)).size, 5)
      for (const offer of s.offers) {
        assert.ok(offer && HOUSE_BY_ID.has(offer.houseId))
        if (!(turn % 2)) assert.ok(!previous.includes(offer.houseId))
        for (const id of held) {
          const address = s.orders[id].houseId
          if (address[0] === offer.houseId[0])
            assert.ok(Math.abs(Number(address.slice(1)) - Number(offer.houseId.slice(1))) > 1)
        }
        if (!seen.has(offer.houseId)) seen.set(offer.houseId, new Set())
        seen.get(offer.houseId)!.add(offer.gift)
        near(offer.expiresAt - offer.openedAt, 14 + 2 * (offer.n % 3))
      }
    }
  }
  assert.equal(seen.size, HOUSES.length)
  assert.deepEqual(new Set([...seen.values()].flatMap(gifts => [...gifts])), new Set(GIFTS))
})

test('refresh excludes the held house and both neighbors in its district until the order is finished', () => {
  // This test draws hundreds of boards. Lift the refresh cooldown, which shift-benchmark.test.ts covers.
  const refreshNow = (s: RunState) => { s.refreshReadyAt = s.now; cmd(s, { type: 'refreshOffers' }) }
  for (const address of ['A01', 'A12', 'H25']) {
    const s = run('large')
    s.offers[0] = { ...s.offers[0]!, houseId: address }
    const id = accept(s)
    const eligible = new Set<string>()
    for (let refresh = 0; refresh < 140; refresh++) {
      if (refresh === 70) pack(s, id)
      refreshNow(s)
      for (const offer of s.offers) eligible.add(offer!.houseId)
    }
    const excluded = HOUSES.filter(h => h.id[0] === address[0] &&
      Math.abs(Number(h.id.slice(1)) - Number(address.slice(1))) <= 1)
    for (const h of excluded) assert.ok(!eligible.has(h.id), h.id)
    assert.ok([...eligible].some(id => id[0] !== address[0] && id.slice(1) === address.slice(1)))
    plot(s)
    depart(s)
    pilotToRoof(s)
    route(s, 'skipReturn')
    assert.ok(['delivered', 'stolen'].includes(s.orders[id].phase))
    let found = false
    for (let refresh = 0; refresh < 400 && !found; refresh++) {
      refreshNow(s)
      found = s.offers.some(o => o?.houseId === address)
    }
    assert.ok(found, address)
  }
})

test('Accepting a card replaces its address even when the next draw would repeat it', () => {
  const s = createReadyState()
  startRun(s, 'test', 'large', ready, 12)
  const before = s.offers.map(o => o!.houseId)
  const id = accept(s)
  assert.equal(s.orders[id].houseId, before[0])
  assert.ok(!before.includes(s.offers[0]!.houseId))
  assert.deepEqual(s.offers.slice(1).map(o => o!.houseId), before.slice(1))
})

test('T07 T08 T09 T31 warehouse requires a complete manual trace, snaps and copies points, rejects stale maps', () => {
  const s = run()
  const first = accept(s), second = accept(s, 1)
  pack(s, first)
  pack(s, first)
  assert.equal(s.route.stops[0].orderIds.length, 1)
  route(s, 'confirmRoute')
  route(s, 'summon')
  assert.equal(s.vehicle.phase, 'warehouse')
  assert.equal(s.route.confirmed, false)
  const h1 = roof(s.orders[first].houseId), h2 = roof(s.orders[second].houseId)
  plot(s)
  route(s, 'confirmRoute')
  const revision = s.route.version
  pack(s, second)
  assert.equal(s.route.confirmed, false)
  assert.deepEqual(s.route.trace, [])
  for (const invalid of [
    [DEPOT, h1], [DEPOT, h1, h1, h2], [DEPOT, h1, h2, roof('A01')],
    [{ x: 70, z: 18 }, h1, h2], [DEPOT, { ...h1, z: h1.z + 8 }, h2], [DEPOT, { x: NaN, z: 0 }, h1, h2],
    [DEPOT, { x: 241, z: 10 }, h1, h2], [DEPOT, ...Array.from({ length: 510 }, () => DEPOT), h1, h2],
  ]) plot(s, invalid)
  plot(s, [DEPOT, h2, h1], revision)
  assert.deepEqual(s.route.trace, [])
  const bend = { x: 7, z: 20 }
  plot(s, [{ x: 0, z: 20 }, bend, { ...h2, z: h2.z + 2 }, h1])
  bend.x = 99
  assert.deepEqual(s.route.trace, [{ x: DEPOT.x, z: DEPOT.z }, { x: 7, z: 20 }, h2, h1])
  assert.deepEqual(s.route.stops.map(stop => stop.houseId), [h2.houseId, h1.houseId])
  route(s, 'confirmRoute')
  route(s, 'summon')
  advanceTo(s, s.vehicle.completesAt!)
  route(s, 'backToWarehouse')
  assert.equal(s.route.confirmed, false)
  depart(s)
  const locked = s.route.version
  plot(s, [DEPOT, h1, h2])
  assert.equal(s.route.version, locked)
  assert.equal(s.vehicle.flight!.leg.targetHouseId, h2.houseId)
})

test('T02 T10 T11 T17 T32 direct flight at all rental speeds delivers on roof entry before returning from that point', () => {
  for (const rental of ['small', 'medium', 'large'] as const) {
    const s = straight(rental)
    const to = roof(s.route.stops[0].houseId)
    const expectedAt = s.now + (Math.hypot(to.x - DEPOT.x, to.z - DEPOT.z) - 6) / s.rental.forwardSpeed
    const events = []
    while (s.now < expectedAt + 0.009) {
      const a = nextThreat(s)
      control(s, 0, a && !a.theftAttempted ? (a.impact.y > 14 ? -1 : 1) : 0)
      events.push(...advanceTo(s, Math.min(expectedAt + 0.01, s.now + 0.05)).effects)
    }
    const delivery = events.find(e => e.type === 'delivered')!
    assert.equal(delivery.receipt.pickedUpAt, 0)
    near(delivery.receipt.deliveredAt, expectedAt)
    near(delivery.receipt.elapsedSec, expectedAt - s.currentSortie!.departedAt)
    assert.equal(delivery.receipt.speedPoints, 3 * (60 - Math.floor(delivery.receipt.elapsedSec)))
    near(Math.hypot(delivery.vehiclePose.position.x - to.x, delivery.vehiclePose.position.z - to.z), 6)
    assert.ok(events.some(e => e.type === 'cargoEmpty' && e.deliveredAll && e.perfect))
    assert.equal(s.vehicle.flight!.mode, 'safeReturn')
    assert.equal(s.thefts.length, 0)
    const q = quoteReturn(s)!
    const normal = structuredClone(s)
    advanceTo(normal, q.arrivalAt)
    route(s, 'skipReturn')
    assert.equal(s.vehicle.phase, 'warehouse')
    assert.equal(normal.vehicle.phase, 'warehouse')
    assert.deepEqual(s.receipts, normal.receipts)
    assert.deepEqual(s.offers, normal.offers)
    assert.deepEqual(s.vehicle.position, DEPOT)
    assert.ok(liveScore(s) > 100)
  }
})

test('Heading and altitude persist on release; waypoint guidance advances without steering; a missed roof can be revisited', () => {
  const s = run('small')
  const id = accept(s)
  pack(s, id)
  plot(s, [DEPOT, { x: 10, z: DEPOT.z }, roof(s.orders[id].houseId)])
  depart(s)
  const departure = s.now
  advanceTo(s, departure + 1)
  assert.equal(s.vehicle.flight!.waypointIndex, 2)
  near(s.vehicle.position.x, 18)
  near(s.vehicle.position.z, DEPOT.z)
  control(s, 1)
  advanceTo(s, departure + 2)
  near(s.vehicle.forward.x, 0)
  near(s.vehicle.forward.z, 1)
  control(s, 0, 1)
  advanceTo(s, departure + 3)
  near(s.vehicle.position.y, 14.5)
  control(s)
  const heading = { ...s.vehicle.forward }
  advanceTo(s, departure + 4)
  near(s.vehicle.position.y, 14.5)
  near(s.vehicle.forward.x, heading.x)
  near(s.vehicle.forward.z, heading.z)
  assert.equal(s.receipts.length, 0)
  pilotToRoof(s)
  assert.equal(s.orders[id].phase, 'delivered')
})

test('Only the next roof accepts parcels; duplicate destinations share a stop; shortcut delivery advances the guide', () => {
  const s = run('large')
  const a = accept(s)
  pack(s, a)
  advanceTo(s, 1)
  const b = accept(s, 1)
  pack(s, b)
  // Place a second valid order for the same address in this fixture.
  s.offers[0] = { ...s.offers[0]!, houseId: s.orders[a].houseId }
  const duplicate = accept(s)
  pack(s, duplicate)
  const first = roof(s.orders[a].houseId), second = roof(s.orders[b].houseId)
  assert.deepEqual(s.route.stops[0].orderIds, [a, duplicate])
  plot(s, [DEPOT, { x: 20, z: 100 }, first, second])
  depart(s)
  s.vehicle.position = { ...second, y: 12 }
  advanceTo(s, s.now + 0.01)
  assert.equal(s.receipts.length, 0)
  s.vehicle.position = { ...first, x: first.x + 12, y: 24 }
  advanceTo(s, s.now + 0.1)
  assert.equal(s.receipts.length, 0)
  s.vehicle.position = { ...first, y: 24 }
  advanceTo(s, s.now + 0.1)
  assert.deepEqual(s.receipts.map(r => r.orderId), [a, duplicate])
  assert.deepEqual(s.receipts.map(r => r.pickedUpAt), [0, 1])
  assert.equal(s.vehicle.flight!.leg.targetHouseId, second.houseId)
  assert.equal(s.vehicle.flight!.waypointIndex, 3)
})

test('T13 town validation and swept rounded obstacles and roof boundaries', () => {
  assert.deepEqual(validateContent(), [])
  const p = (x: number, y: number, z: number) => ({ x, y, z })
  const o = OBSTACLES[0]
  const corner = p(o.x - 7.2, 12, o.z - 7.2)
  assert.equal(sweepContacts(corner, corner, 0, 1).length, 0)
  assert.equal(sweepContacts(p(o.x - 20, 12, o.z), p(o.x + 10, 12, o.z), 0, 30)[0].at, 12.75)
  assert.equal(roofEntry(p(-15, 10, 0), p(15, 10, 0), p(0, 12, 0)), 0.3)
  assert.equal(roofEntry(p(6, 14, 0), p(6, 14, 0), p(0, 12, 0)), 0)
  assert.equal(roofEntry(p(6.001, 12, 0), p(6.001, 12, 0), p(0, 12, 0)), null)
})

test('T14 a playable tower collision freezes for 0.4 seconds, rebounds and rearms after 0.5 seconds clear', () => {
  const s = run('small')
  pack(s, accept(s))
  plot(s, [DEPOT, { x: 0, z: -210 }, roof(s.route.stops[0].houseId)])
  depart(s)
  const obstacle = OBSTACLES.find(o => o.x === 0)!
  // Evade the earlier frontal attack while staying below the tower roof.
  const hitAt = s.now + (DEPOT.z - obstacle.z - 7.25) / s.rental.forwardSpeed
  while (s.now < hitAt + 0.009) {
    const a = nextThreat(s)
    control(s, 0, a && !a.theftAttempted ? (a.impact.y >= 14 ? -1 : 1) : 0)
    advanceTo(s, Math.min(hitAt + 0.01, s.now + .025))
  }
  assert.equal(s.accidents.length, 1)
  assert.deepEqual(s.accidents[0].obstacleIds, [obstacle.id])
  near(s.accidents[0].at, hitAt)
  assert.equal(s.attacks.eligibleSec, 0)
  const d = s.vehicle.flight!.distance
  advanceTo(s, hitAt + 0.399)
  near(s.vehicle.flight!.distance, d)
  assert.equal(s.collision.armed, false)
  advanceTo(s, hitAt + 0.899)
  assert.equal(s.collision.armed, false)
  advanceTo(s, hitAt + 0.901)
  assert.equal(s.collision.armed, true)
  assert.equal(s.accidents.length, 1)
  assert.ok(s.vehicle.forward.z > 0.99)
})

test('T14 after a tower wall hit the sleigh flies straight away for 0.8 seconds before steering returns', () => {
  const s = run('small')
  pack(s, accept(s))
  plot(s, [DEPOT, { x: 0, z: -210 }, roof(s.route.stops[0].houseId)])
  depart(s)
  const obstacle = OBSTACLES.find(o => o.x === 0)!
  const hitAt = s.now + (DEPOT.z - obstacle.z - 7.25) / s.rental.forwardSpeed
  while (s.now < hitAt + 0.009) {
    const a = nextThreat(s)
    control(s, 0, a && !a.theftAttempted ? (a.impact.y >= 14 ? -1 : 1) : 0)
    advanceTo(s, Math.min(hitAt + 0.01, s.now + .025))
  }
  assert.equal(s.accidents.length, 1)
  advanceTo(s, hitAt + 0.5)
  assert.equal(steeringLocked(s), true)
  const z = s.vehicle.position.z
  // Turning back toward the tower is ignored while the sleigh clears the wall.
  control(s, -1, 0)
  advanceTo(s, hitAt + 1.15)
  assert.ok(s.vehicle.forward.z > 0.99)
  assert.ok(s.vehicle.position.z > z + 0.6 * s.rental.forwardSpeed)
  advanceTo(s, hitAt + 1.21)
  assert.equal(steeringLocked(s), false)
  control(s, -1, 0)
  advanceTo(s, hitAt + 1.6)
  assert.ok(s.vehicle.forward.x !== 0 && s.vehicle.forward.z < 0.99)
  assert.equal(s.accidents.length, 1)
})

test('T14 repeated roof contact during recovery clearance blocks descent without charging or freezing again', () => {
  const s = run('large')
  const tower = OBSTACLES.find(o => o.x === 0)!
  pack(s, accept(s, 1))
  plot(s, [DEPOT, { x: 0, z: -210 }, roof(s.route.stops[0].houseId)])
  depart(s)
  const departure = s.now
  // This fixture isolates a tower recontact at t=14 from unrelated thefts.
  s.attacks.eligibleSec = -20
  control(s, 0, 1)
  advanceTo(s, departure + 6)
  control(s, 0, -1)
  advanceTo(s, departure + 6.6)
  control(s)
  advanceTo(s, departure + 7.4)
  control(s, 0, 1)
  advanceTo(s, departure + 8)
  control(s)
  advanceTo(s, departure + 9.6)
  control(s, 0, -1)
  advanceTo(s, departure + 10.2)
  control(s)
  advanceTo(s, departure + 11.5)
  control(s, 0, -1)
  advanceTo(s, departure + 12.41)
  assert.equal(s.thefts.length, 0)
  near(s.accidents[0].at, departure + 12)
  assert.equal(s.accidents.length, 1)
  assert.equal(s.collision.recoveringUntil, null)
  const afterFreeze = s.vehicle.position
  control(s, 0.1, -1)
  for (let i = 1; i <= 160; i++) {
    advanceTo(s, departure + 12.41 + i / 100)
    assert.ok(clearance(s.vehicle.position, tower) >= -1e-7, 'swept hull enters tower at ' + s.now)
    assert.equal(s.collision.recoveringUntil, null)
    assert.equal(s.accidents.length, 1)
  }
  assert.ok(s.vehicle.position.z < afterFreeze.z - 12)
  assert.ok(s.vehicle.forward.x > 0.1)
  advanceTo(s, departure + 15)
  assert.equal(s.collision.armed, true)
})

test('Bounds keep the sleigh in town and the stick can turn it back into play', () => {
  const s = straight('small', 1)
  s.attacks.eligibleSec = -20 // Isolate the town-edge steering limits.
  s.vehicle.position = { x: 239, y: 23.9, z: 0 }
  s.vehicle.forward = { x: 1, y: 0, z: 0 }
  control(s, 0, 1)
  advanceTo(s, s.now + 1)
  assert.deepEqual(s.vehicle.position, { x: 240, y: 24, z: 0 })
  control(s, 1)
  advanceTo(s, s.now + 2)
  assert.ok(s.vehicle.position.x < 230)
  near(s.vehicle.position.y, 24)
  control(s, 0, -1)
  advanceTo(s, s.now + 8)
  near(s.vehicle.position.y, 9.5)
})

test('T33 T34 approaching threats lock the last scheduled package and attempt theft once; turning or altitude avoids them', () => {
  for (const action of ['none', 'right', 'left', 'up', 'down'] as const) {
    const s = run('large')
    const younger = accept(s, 2), older = accept(s, 1)
    pack(s, younger)
    pack(s, older)
    plot(s)
    depart(s)
    advanceTo(s, s.now + 4)
    const a = nextThreat(s)!
    assert.equal(a.targetOrderId, older) // last stop on this route
    assert.equal(a.direction, 'front')
    assert.deepEqual(a.fromForward, s.vehicle.forward)
    near(a.impact.x, s.vehicle.position.x + 2.2 * s.rental.forwardSpeed * a.fromForward.x)
    near(a.impact.z, s.vehicle.position.z + 2.2 * s.rental.forwardSpeed * a.fromForward.z)
    const fixed = structuredClone(a.impact)
    const atWarning = { ...s.vehicle.position }
    cmd(s, { type: 'pause' })
    advanceTo(s, 50)
    assert.deepEqual(s.vehicle.position, atWarning)
    assert.equal(s.now, a.warnedAt)
    cmd(s, { type: 'resume' })
    control(s, Number(action === 'right') - Number(action === 'left'), Number(action === 'up') - Number(action === 'down'))
    advanceTo(s, a.strikeAt - .5/1.3 + 1e-9)
    assert.equal(a.phase, 'lunge')
    assert.deepEqual(a.impact, fixed)
    advanceTo(s, a.strikeAt)
    assert.equal(s.thefts.length, Number(action === 'none'))
    advanceTo(s, a.endsAt)
    assert.equal(s.thefts.length, Number(action === 'none'))
    assert.equal(s.orders[younger].phase, 'carrying')
  }
})

test('T16 T35 T36 sightseeing returns immediately from its real position, normal and skip agree', () => {
  const s = straight()
  control(s, 0, 1)
  advanceTo(s, s.now + 6)
  route(s, 'sightsee')
  advanceTo(s, 65)
  assert.equal(s.vehicle.flight!.mode, 'sightseeing')
  const at = { ...s.vehicle.position }
  const normal = structuredClone(s)
  const q = quoteReturn(s)!
  route(normal, 'returnNormally')
  assert.deepEqual(normal.vehicle.position, at)
  near(quoteReturn(normal)!.durationSec, q.durationSec)
  route(s, 'skipReturn')
  advanceTo(normal, q.arrivalAt)
  assert.equal(normal.vehicle.phase, 'warehouse')
  assert.equal(s.vehicle.phase, 'warehouse')
  assert.deepEqual(normal.offers, s.offers)
  assert.deepEqual(normal.receipts, s.receipts)
  near(s.now, normal.now)
  assert.equal(s.accidents.length, 0)
})

test('初回離陸で6分の勤務時計を始め、注文の更新と再出発を別に扱う', () => {
  const s = run()
  advanceTo(s, 410)
  assert.equal(s.phase, 'active')
  assert.equal(s.firstDepartureAt, null)
  assert.ok(s.nextOrderIndex > 3)
  pack(s, accept(s))
  plot(s)
  route(s, 'confirmRoute')
  route(s, 'board')
  advanceTo(s, 411.6)
  assert.equal(s.vehicle.phase, 'boarding')
  assert.equal(s.firstDepartureAt, null)
  advanceTo(s, 414)
  assert.equal(s.firstDepartureAt, 414)
  advanceTo(s, 773.99)
  assert.equal(s.phase, 'active')
  advanceTo(s, 780)
  assert.equal(s.result?.reason, 'timeout')
  assert.equal(s.now, 774)
})

test('T15 T35 at the 360-second boundary timeout precedes delivery and paid return skip', () => {
  for (const early of [0.001, 0]) {
    const s = run()
    // A later sortie in an already-running shift.
    s.firstDepartureAt = 0
    advanceTo(s, 357.8)
    const id = accept(s)
    pack(s, id)
    plot(s)
    depart(s)
    const h = HOUSE_BY_ID.get(s.orders[id].houseId)!
    s.vehicle.forward = { x: 1, y: 0, z: 0 }
    s.vehicle.position = { x: h.x - 6 - (360 - early - s.now) * s.rental.forwardSpeed, y: 12, z: h.z }
    advanceTo(s, 360 - early)
    if (early) {
      assert.ok(quoteReturn(s)!.arrivalAt > 360)
      route(s, 'skipReturn')
      assert.equal(s.result!.returnSkips[0].reachedWarehouse, false)
      near(s.result!.returnSkips[0].skippedSec, early)
    }
    assert.equal(s.phase, 'finished')
    assert.equal(s.receipts.length, Number(early > 0))
    assert.equal(s.now, 360)
  }
})

test('T15 T16 a delivery pose and time are independent of frame intervals, including its opening approach', () => {
  const replay = (hz: number) => {
    const s = straight('small')
    control(s, 0, 1)
    let pose
    for (let i = 1; i <= 12 * hz; i++) {
      const delivery = advanceTo(s, s.firstDepartureAt! + i / hz).effects.find(e => e.type === 'delivered')
      if (delivery) pose = delivery.vehiclePose
    }
    return { s, pose: pose! }
  }
  const fast = replay(144), slow = replay(7)
  assert.deepEqual(fast.s.receipts, slow.s.receipts)
  near(fast.pose.position.x, slow.pose.position.x)
  near(fast.pose.position.z, slow.pose.position.z)
  assert.notDeepEqual(fast.pose.position, fast.s.vehicle.position)
})

test('T17 T18 historical penalties, time bonuses and final score clamp', () => {
  const s = run()
  for (let n = 0; n < 6; n++) s.receipts.push({runId: 'test', orderId: 'o' + n, parcelId: 'p' + n,
    houseId: 'F08', pickedUpAt: 0, deliveredAt: 20, elapsedSec: 20, basePoints: 100, speedPoints: 40 })
  for (let n = 0; n < 2; n++) s.accidents.push({accidentId: 'a' + n, at: n, obstacleIds: ['O01'], penalty: 30})
  s.thefts.push({runId: 'test', theftId: 't', attackId: 'a', orderId: 'lost', parcelId: 'lost', at: 20, penalty: 250})
  cmd(s, { type: 'retire' })
  assert.equal(s.result!.finalScore, 370)
  assert.equal(s.result!.quotaShortfall, 2)
})

test('T03 T30 manual steering can reach quota with each rental and emits the quota effect once', () => {
  for (const rental of ['small', 'medium', 'large'] as const) {
    const result = shift(rental, 1, false)
    assert.ok(result.delivered >= 8, JSON.stringify(result))
    assert.equal(result.quotaEvents, 1)
  }
})

test('Each departure has four safe seconds, then enemies appear twice as often and overlap', () => {
  const s = run('large')
  pack(s, accept(s, 1))
  plot(s, [DEPOT, { x: 210, z: 190 }, roof(s.route.stops[0].houseId)])
  depart(s)
  const warnings: number[] = []
  let peak = 0
  while (s.now < 25) {
    peak = Math.max(peak, s.attacks.active.length)
    control(s, .9, 0)
    for (const e of advanceTo(s, s.now + .05).effects)
      if (e.type === 'attackWarning') warnings.push(e.attack.warnedAt)
  }
  assert.equal(peak, 2)
  near(warnings[0], s.firstDepartureAt! + 4)
  for (const [i, oldRest] of [4, 5, 4.5].entries())
    near(warnings[i + 1] - warnings[i], (2.2 + 1/1.3 + oldRest) / 4)
  assert.equal(s.thefts.length, 0)
})

test('Each rental can fly from the depot to every address with a player-drawn route and stick input', () => {
  const failures = []
  for (const rental of ['small', 'medium', 'large'] as const) {
    for (const h of HOUSES) {
      const s = run(rental)
      s.offers[0] = { ...s.offers[0]!, houseId: h.id }
      pack(s, accept(s))
      plot(s, plotStops(s, false))
      depart(s)
      pilotToRoof(s)
      if (s.receipts[0]?.houseId !== h.id) failures.push({ rental, id: h.id, phase: s.orders['test:0'].phase })
    }
  }
  assert.deepEqual(failures, [])
})

test('T33 T34 the empty notice counts just this sortie and never redirects an attack whose target was delivered', () => {
  const s = run('large')
  pack(s, accept(s, 1))
  plot(s)
  depart(s)
  const lost = advanceTo(s, s.now + 8).effects
  assert.ok(lost.some(e => e.type === 'cargoEmpty' && !e.deliveredAll && !e.perfect && e.stolenCount === 1))
  route(s, 'skipReturn')
  const first = accept(s), second = accept(s, 1)
  pack(s, first)
  advanceTo(s, s.now + 0.1)
  pack(s, second)
  // Deliver the first stop during the attack; the last stop remains the target.
  const firstHouse = HOUSE_BY_ID.get(s.orders[first].houseId)!
  const secondHouse = HOUSE_BY_ID.get(s.orders[second].houseId)!
  plot(s, [DEPOT, { x: 160, z: DEPOT.z }, roof(firstHouse.id), roof(secondHouse.id)])
  depart(s)
  advanceTo(s, s.now + 4)
  const attack = nextThreat(s)!
  assert.equal(attack.targetOrderId, second)
  control(s, 0, 1)
  advanceTo(s, attack.strikeAt - 0.01)
  s.vehicle.position = { x: firstHouse.x, y: 12, z: firstHouse.z }
  advanceTo(s, attack.strikeAt - 0.005)
  assert.equal(s.orders[first].phase, 'delivered')
  s.vehicle.position = attack.impact
  assert.equal(nextThreat(s)?.targetOrderId, second)
  s.vehicle.position = { x: secondHouse.x, y: 12, z: secondHouse.z }
  const events = advanceTo(s, attack.strikeAt).effects
  assert.equal(s.orders[first].phase, 'delivered')
  assert.equal(s.orders[second].phase, 'delivered')
  assert.equal(s.thefts.length, 1)
  assert.ok(events.some(e => e.type === 'cargoEmpty' && e.deliveredAll && e.stolenCount === 0))
})

test('Straight flight can lose successive parcels to overlapping attackers', () => {
  const s = run('large')
  const firstOrder = accept(s, 1), nextOrder = accept(s, 2)
  pack(s, firstOrder)
  pack(s, nextOrder)
  plot(s, [DEPOT, { x: 210, z: 190 }, ...s.route.stops.map(stop => roof(stop.houseId))])
  depart(s)
  advanceTo(s, s.now + 4)
  const first = nextThreat(s)!
  assert.equal(first.targetOrderId, nextOrder)
  advanceTo(s, first.endsAt)
  assert.deepEqual(s.thefts.map(hit => hit.orderId), [nextOrder])
  assert.ok(nextThreat(s)!.warnedAt < first.endsAt)
  const next = nextThreat(s)!
  assert.equal(next.targetOrderId, firstOrder)
  advanceTo(s, next.strikeAt)
  assert.deepEqual(s.thefts.map(hit => hit.orderId), [nextOrder, firstOrder])
  assert.equal(s.vehicle.flight!.mode, 'safeReturn')
  assert.equal(nextThreat(s), null)
})

test('倉庫で60秒待っても同じ便の速さ加点は減らない', () => {
  const withWait = (wait: number) => {
    const s = run('medium')
    pack(s, accept(s))
    advanceTo(s, s.now + wait)
    plot(s)
    depart(s)
    advanceTo(s, s.now + 6)
    const receipt = s.receipts[0]
    assert.ok(receipt)
    return receipt
  }
  const immediate = withWait(0), delayed = withWait(60)
  near(delayed.deliveredAt - immediate.deliveredAt, 60)
  near(delayed.elapsedSec, immediate.elapsedSec)
  assert.equal(delayed.speedPoints, immediate.speedPoints)
})

test('通過中も接触の可能性がある間は警告を保ち、安全になったときだけ回避音を出す', () => {
  for (const intercept of [false, true]) {
    const s = straight('medium', 2)
    s.vehicle.position = { x: -80, y: 12, z: 150 }
    s.vehicle.forward = { x: 0, y: 0, z: -1 }
    advanceTo(s, s.now + 4)
    const foe = nextThreat(s)!
    control(s, 0, 1)
    const approach = advanceTo(s, foe.strikeAt)
    assert.equal(s.thefts.length, 0)
    assert.equal(nextThreat(s)?.attackId, foe.attackId)
    assert.ok(!approach.effects.some(e => e.type === 'dodged'))
    if (intercept) {
      const cross = enemyHand(foe, foe.strikeAt + .4)
      s.vehicle.position = { x: cross.x - .4 * s.rental.forwardSpeed, y: cross.y - .82, z: cross.z }
      s.vehicle.forward = { x: 1, y: 0, z: 0 }
      control(s)
    }
    const pass = advanceTo(s, foe.endsAt + .01)
    assert.equal(s.thefts.length, Number(intercept))
    assert.equal(pass.effects.filter(e => e.type === 'dodged').length, Number(!intercept))
    assert.notEqual(nextThreat(s)?.attackId, foe.attackId)
  }
})

test('出現後に旋回・昇降しても4方向とも最後まで同じ直線を同じ速さで進む', () => {
  for (let direction = 0; direction < 4; direction++) {
    const s = straight('medium', 2)
    s.attacks.nextIndex = direction
    advanceTo(s, s.now + 4)
    const foe = nextThreat(s)!
    const start = enemyHand(foe, s.now)
    const step = enemyHand(foe, s.now + 1)
    for (const [elapsed, turn, climb] of [[.5, 1, 1], [1.5, -1, .5], [2.2, 1, -1], [2.85, 0, 0]]) {
      control(s, turn, climb)
      advanceTo(s, foe.warnedAt + elapsed)
      const observed = enemyHand(foe, s.now)
      for (const axis of ['x','y','z'] as const)
        near(observed[axis], start[axis] + elapsed * (step[axis] - start[axis]))
    }
    assert.ok(s.thefts.every(hit => hit.attackId !== foe.attackId))
  }
})

test('受注と逆の順でルートを確定しても最後の家から盗み、次の家は案内し続ける', () => {
  const s = run('large')
  const ids = [accept(s, 0), accept(s, 1), accept(s, 2)]
  for (const id of ids) pack(s, id)
  const [last, middle, first] = ids.map(id => roof(s.orders[id].houseId))
  plot(s, [DEPOT, { x: 210, z: 190 }, first, middle, last])
  depart(s)
  advanceTo(s, s.now + 7)
  assert.deepEqual(s.thefts.map(hit => hit.orderId), [ids[0]])
  assert.equal(s.vehicle.flight!.leg.targetHouseId, first.houseId)
  assert.deepEqual(s.route.stops.map(stop => stop.houseId), [first.houseId, middle.houseId])
})

test('塔の中と町外から敵を出さず、安全な向きに変えたら同じ方向番号で出す', () => {
  for (const [z, heading] of [[-58, -1], [207, 1]]) {
    const s = straight('medium', 2)
    s.vehicle.position = { x: 0, y: 12, z }
    s.vehicle.forward = { x: 0, y: 0, z: heading }
    s.attacks.eligibleSec = 4
    advanceTo(s, s.now + .01)
    assert.equal(s.attacks.active.length, 0)
    assert.equal(s.attacks.nextIndex, 0)
    s.vehicle.forward = { x: 1, y: 0, z: 0 }
    advanceTo(s, s.now + .01)
    assert.equal(nextThreat(s)?.direction, 'front')
  }
})

test('2体が同じ時刻に触れたら、その時刻で盗難をまとめて確定し、最後の荷物から順に数える', () => {
  const s = run('large')
  const orders = [accept(s, 1), accept(s, 2)]
  for (const order of orders) pack(s, order)
  plot(s, [DEPOT, { x: 210, z: 190 }, ...s.route.stops.map(stop => roof(stop.houseId))])
  depart(s)
  advanceTo(s, s.now + 4)
  const first = nextThreat(s)!
  const reference = structuredClone(s)
  advanceTo(reference, first.strikeAt)
  const hitAt = reference.thefts[0].at
  s.attacks.active.push({ ...first, n: 1, attackId: 'simultaneous' })
  const result = advanceTo(s, hitAt)
  assert.deepEqual(result.effects.filter(e => e.type === 'stolen').map(e => e.theft.orderId), [...orders].reverse())
  assert.deepEqual(s.thefts.map(x => x.at), [hitAt, hitAt])
  assert.equal(result.effects.filter(e => e.type === 'cargoEmpty').length, 1)
  advanceTo(s, hitAt + .01)
  assert.equal(s.thefts.length, 2)
})

test('祝福のベルは同じ便の事故だけで取り消す', () => {
  for (const during of [false, true]) {
    const s = straight('medium')
    const departure = s.currentSortie!.departedAt
    s.accidents.push({ accidentId: 'incident', obstacleIds: ['O01'], at: departure + (during ? 0 : -.01), penalty: 50 })
    const target = roof(s.route.stops[0].houseId)
    s.vehicle.position = { x: target.x, y: 12, z: target.z }
    const empty = advanceTo(s, departure + .1).effects.find(e => e.type === 'cargoEmpty')
    assert.ok(empty?.deliveredAll)
    assert.equal(empty.perfect, !during)
  }
})
