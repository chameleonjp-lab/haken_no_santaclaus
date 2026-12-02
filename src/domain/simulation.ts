import {
  clearance,
  DEPOT,
  GIFTS,
  getPath,
  HOUSES,
  lerp,
  LOOP,
  OBSTACLES,
  ORDER_HOUSES,
  RENTALS,
  samplePath,
} from '../content/town'
import { roofEntry, sweepContacts } from './geometry'
import type {
  AttackDirection,
  Command,
  Effect,
  Flight,
  FlightPath,
  Offset,
  Order,
  PackageLabel,
  ReindeerType,
  ReturnQuote,
  RunState,
  Transition,
  Vec3,
} from './types'
const ZERO: Offset = { lateral: 0, vertical: 0 },
  EPS = 1e-9
const clean = (n: number) => Math.round(n * 1e10) / 1e10
const validTime = (n: number) => Number.isFinite(n) && n >= 0
const carried = (s: RunState) =>
  Object.values(s.orders).filter((o) => o.phase === 'carrying')
const pathFor = (f: Flight) => {
  const [a, b] = f.leg.pathId.split('>')
  return getPath(a, b)
}
const stopIds = (s: RunState) => s.route.stops.map((x) => x.houseId)
const active = (s: RunState) => s.phase === 'active' && s.now < 360
const resetCollision = () => ({
  armed: true,
  clearSince: null,
  recoveringUntil: null,
  touchingIds: [],
})
export function createReadyState(): RunState {
  return {
    phase: 'ready',
    runId: null,
    rulesVersion: 'santa-autopilot-v1',
    scenarioId: 'christmas-flight-v1',
    now: 0,
    rental: RENTALS.medium,
    nextOrderIndex: 0,
    offers: [null, null, null],
    orders: {},
    parcels: {},
    currentSortie: null,
    route: { version: 0, stops: [], confirmed: false },
    vehicle: {
      phase: 'warehouse',
      completesAt: null,
      position: DEPOT,
      forward: { x: 0, y: 0, z: -1 },
      flight: null,
    },
    collision: resetCollision(),
    attacks: { current: null, nextIndex: 0, eligibleSec: 0 },
    receipts: [],
    accidents: [],
    thefts: [],
    returnSkips: [],
    processedCommandIds: new Set(),
    result: null,
  }
}
function refill(s: RunState) {
  for (let i = 0; i < 3; i++)
    if (!s.offers[i] || s.offers[i]!.expiresAt <= s.now) {
      const n = s.nextOrderIndex++
      s.offers[i] = {
        n,
        orderId: s.runId + ':' + n,
        houseId: ORDER_HOUSES[n % 12],
        gift: GIFTS[n % 12],
        openedAt: s.now,
        expiresAt: clean(s.now + 8 + 2 * (n % 3)),
      }
    }
}
export function startRun(
  state: RunState,
  runId: string,
  type: ReindeerType,
  ready: { scene: boolean; input: boolean; content: boolean },
): Transition {
  const effects: Effect[] = []
  if (
    state.phase === 'ready' &&
    runId &&
    RENTALS[type] &&
    ready.scene &&
    ready.input &&
    ready.content
  ) {
    state.phase = 'active'
    state.runId = runId
    state.rental = RENTALS[type]
    refill(state)
    effects.push({ type: 'started', runId })
  }
  return { state, effects }
}
export function makePickupChoices(o: Order): readonly PackageLabel[] {
  const correct = {
      packageId: o.orderId + ':parcel',
      orderId: o.orderId,
      houseId: o.houseId,
      gift: o.gift,
    },
    display = {
      ...correct,
      packageId: o.orderId + ':display',
      orderId: o.orderId + ':sample',
      houseId: ORDER_HOUSES[(o.n + 1) % 12],
    }
  return o.n % 2 ? [display, correct] : [correct, display]
}
function refreshRoute(s: RunState) {
  const packed = carried(s),
    ids = [...new Set([...stopIds(s), ...packed.map((o) => o.houseId)])]
  s.route.stops = ids
    .map((h) => ({
      houseId: h,
      orderIds: packed.filter((o) => o.houseId === h).map((o) => o.orderId),
    }))
    .filter((v) => v.orderIds.length)
  s.route.version++
}
function routeValid(s: RunState) {
  const packed = carried(s),
    ids = s.route.stops.flatMap((h) => h.orderIds)
  return (
    !!ids.length &&
    new Set(stopIds(s)).size === s.route.stops.length &&
    ids.length === packed.length &&
    new Set(ids).size === ids.length &&
    s.route.stops.every(
      (h) =>
        h.orderIds.length > 0 &&
        h.orderIds.every((id) =>
          packed.some(
            (o) =>
              o.orderId === id &&
              o.houseId === h.houseId &&
              s.parcels[o.parcelId!]?.phase === 'carried',
          ),
        ),
    )
  )
}
export const liveScore = (s: RunState) =>
  s.receipts.reduce((v, r) => v + 100 + r.speedPoints, 0) -
  30 * s.accidents.length -
  250 * s.thefts.length
function finish(s: RunState, reason: 'retired' | 'timeout', effects: Effect[]) {
  if (s.result) return
  for (const o of Object.values(s.orders))
    if (o.phase === 'awaitingPickup' || o.phase === 'carrying') {
      o.phase = 'handedOver'
      if (o.parcelId) s.parcels[o.parcelId].phase = 'handedOver'
    }
  const delivered = s.receipts.length,
    quotaShortfall = Math.max(0, 8 - delivered),
    quotaPenalty = 80 * quotaShortfall,
    evaluationTotal = liveScore(s) - quotaPenalty
  s.result = {
    runId: s.runId!,
    rulesVersion: s.rulesVersion,
    scenarioId: s.scenarioId,
    rental: s.rental,
    reason,
    delivered,
    basePoints: 100 * delivered,
    speedPoints: s.receipts.reduce((v, r) => v + r.speedPoints, 0),
    accidents: [...s.accidents],
    accidentPenalty: s.accidents.length * 30,
    thefts: [...s.thefts],
    theftPenalty: s.thefts.length * 250,
    quotaShortfall,
    quotaPenalty,
    evaluationTotal,
    finalScore: Math.max(0, evaluationTotal),
    receipts: [...s.receipts],
    returnSkips: [...s.returnSkips],
    skippedSec: s.returnSkips.reduce((v, r) => v + r.skippedSec, 0),
  }
  s.phase = 'finished'
  s.offers = [null, null, null]
  s.attacks.current = null
  effects.push({ type: 'finished', result: s.result })
}
function beginCenter(
  s: RunState,
  f: Flight,
  duration: number,
  reason: 'accident' | 'terminal' | 'empty',
) {
  f.centering = {
    startedAt: s.now,
    endsAt: clean(s.now + duration),
    from: { ...f.offset },
    reason,
  }
  f.input = ZERO
}
function empty(s: RunState, e: Effect[]) {
  const f = s.vehicle.flight
  if (!f || f.mode !== 'delivery' || carried(s).length) return
  f.mode = 'safeReturn'
  f.input = ZERO
  s.route.version++
  s.attacks.current = null
  s.attacks.eligibleSec = 0
  if (!f.centering && (f.offset.lateral || f.offset.vertical))
    beginCenter(s, f, 1, 'empty')
  const stolenCount = s.currentSortie!.parcelIds.filter(
    (id) => s.parcels[id].phase === 'stolen',
  ).length
  e.push({ type: 'cargoEmpty', deliveredAll: !stolenCount, stolenCount })
}
function deliver(s: RunState, h: string, e: Effect[]) {
  for (const o of carried(s)
    .filter((o) => o.houseId === h)
    .sort((a, b) => a.n - b.n)) {
    const p = s.parcels[o.parcelId!]
    if (
      !active(s) ||
      !p ||
      p.phase !== 'carried' ||
      p.orderId !== o.orderId ||
      p.houseId !== h ||
      p.gift !== o.gift ||
      o.pickedUpAt === null ||
      o.pickedUpAt > s.now
    )
      continue
    const elapsedSec = clean(s.now - o.pickedUpAt),
      receipt = {
        runId: s.runId!,
        orderId: o.orderId,
        parcelId: p.parcelId,
        houseId: h,
        pickedUpAt: o.pickedUpAt,
        deliveredAt: s.now,
        elapsedSec,
        basePoints: 100 as const,
        speedPoints: Math.max(0, 60 - Math.floor(elapsedSec)),
      }
    o.phase = 'delivered'
    p.phase = 'delivered'
    s.receipts.push(receipt)
    e.push({
      type: 'delivered',
      receipt,
      vehiclePose: {
        position: { ...s.vehicle.position },
        forward: { ...s.vehicle.forward },
        offset: { ...s.vehicle.flight!.offset },
      },
    })
    if (s.receipts.length === 8)
      e.push({ type: 'quotaReached', runId: s.runId! })
    refreshRoute(s)
  }
  empty(s, e)
}
function offsetAt(f: Flight, dt: number, at: number, input = f.input): Offset {
  if (f.centering) {
    const c = f.centering,
      q = Math.max(
        0,
        Math.min(1, (c.endsAt - at) / (c.endsAt - c.startedAt || 1)),
      )
    return { lateral: c.from.lateral * q, vertical: c.from.vertical * q }
  }
  function axis(v: number, k: number, speed: number, limit: number) {
    if (!k) return Math.sign(v) * Math.max(0, Math.abs(v) - dt * speed)
    return Math.min(limit, Math.max(-limit, v + k * dt * speed))
  }
  return {
    lateral: axis(f.offset.lateral, input.lateral, 4, 4),
    vertical: axis(f.offset.vertical, input.vertical, 2.5, 2),
  }
}
function position(p: FlightPath, d: number, o: Offset) {
  const pose = samplePath(p, d)
  return {
    ...pose.position,
    x: pose.position.x + pose.right.x * o.lateral,
    y: pose.position.y + o.vertical,
    z: pose.position.z + pose.right.z * o.lateral,
  }
}
const directions: AttackDirection[] = [
  'left',
  'right',
  'front',
  'back',
  'above',
]
function permitted(s: RunState, f: Flight, p: FlightPath) {
  if (
    f.mode !== 'delivery' ||
    f.turning ||
    f.centering ||
    !s.collision.armed ||
    p.length - f.distance <= s.rental.forwardSpeed + EPS
  )
    return false
  const house = HOUSES.find((h) => h.id === f.leg.targetHouseId)
  return (
    !house || roofEntry(s.vehicle.position, s.vehicle.position, house) === null
  )
}
export function canScheduleAttack(s: RunState) {
  const f = s.vehicle.flight
  if (!f || s.attacks.current) return false
  const p = pathFor(f),
    speed = s.rental.forwardSpeed
  if (!permitted(s, f, p) || p.length - f.distance <= speed * 3 + EPS)
    return false
  const target = HOUSES.find((h) => h.id === f.leg.targetHouseId)
  for (const input of [
    { lateral: 1, vertical: 0 },
    { lateral: -1, vertical: 0 },
    { lateral: 0, vertical: 1 },
    { lateral: 0, vertical: -1 },
  ]) {
    let last = s.vehicle.position,
      ok = true
    for (let i = 1; i <= 40; i++) {
      const t = i / 20,
        o = offsetAt(f, t, s.now + t, input),
        next = position(p, f.distance + t * speed, o)
      if (
        sweepContacts(last, next, 0, 1).length ||
        (target && roofEntry(last, next, target) !== null)
      ) {
        ok = false
        break
      }
      last = next
    }
    const o = offsetAt(f, 2, s.now + 2, input)
    if (
      ok &&
      Math.hypot(o.lateral - f.offset.lateral, o.vertical - f.offset.vertical) >
        1.4
    )
      return true
  }
  return false
}
function attacks(s: RunState, e: Effect[]) {
  const f = s.vehicle.flight
  if (!f || f.mode !== 'delivery') return
  const a = s.attacks.current
  if (a) {
    if (s.now >= a.endsAt - EPS) {
      s.attacks.current = null
      return
    }
    if (s.now >= a.strikeAt - EPS && !a.theftAttempted) {
      a.theftAttempted = true
      a.phase = 'retreat'
      const p = s.parcels[a.targetParcelId],
        o = s.orders[a.targetOrderId]
      if (
        p?.phase === 'carried' &&
        o?.phase === 'carrying' &&
        p.orderId === o.orderId &&
        o.parcelId === p.parcelId &&
        Math.hypot(
          f.offset.lateral - a.dangerCenter.lateral,
          f.offset.vertical - a.dangerCenter.vertical,
        ) <=
          1.4 + 1e-10
      ) {
        p.phase = 'stolen'
        o.phase = 'stolen'
        const theft = {
          theftId: a.attackId + ':theft',
          attackId: a.attackId,
          runId: s.runId!,
          orderId: o.orderId,
          parcelId: p.parcelId,
          at: s.now,
          penalty: 250 as const,
        }
        s.thefts.push(theft)
        e.push({ type: 'stolen', theft })
        refreshRoute(s)
        empty(s, e)
      }
    } else if (a.phase === 'telegraph' && s.now >= a.strikeAt - 0.5 - EPS)
      a.phase = 'lunge'
    return
  }
  if (s.attacks.eligibleSec < 6 - EPS || !canScheduleAttack(s)) return
  const target = carried(s).sort(
    (a, b) => a.pickedUpAt! - b.pickedUpAt! || a.n - b.n,
  )[0]
  if (!target) return
  const n = s.attacks.nextIndex++
  const attack = {
    attackId: s.runId + ':attack:' + n,
    n,
    direction: directions[n % 5],
    phase: 'telegraph' as const,
    targetOrderId: target.orderId,
    targetParcelId: target.parcelId!,
    dangerCenter: { ...f.offset },
    warnedAt: s.now,
    strikeAt: clean(s.now + 2),
    endsAt: clean(s.now + 3),
    theftAttempted: false,
  }
  s.attacks.current = attack
  s.attacks.eligibleSec = 0
  e.push({ type: 'attackWarning', attack: { ...attack } })
}
function land(s: RunState) {
  s.vehicle.phase = 'landing'
  s.vehicle.flight = null
  s.vehicle.completesAt = clean(s.now + 1)
  s.vehicle.position = DEPOT
  s.route.version++
}
function chooseLeg(s: RunState, node: string, endsAt = clean(s.now + 0.5)) {
  const f = s.vehicle.flight!
  if (f.pendingMode) {
    f.mode = f.pendingMode
    f.pendingMode = null
  }
  let target: string
  if (f.mode === 'delivery') target = s.route.stops[0].houseId
  else if (f.mode === 'safeReturn' && node === 'W') {
    land(s)
    return
  } else if (
    f.mode === 'sightseeing' &&
    LOOP.includes(node as (typeof LOOP)[number])
  )
    target =
      LOOP[(LOOP.indexOf(node as (typeof LOOP)[number]) + 1) % LOOP.length]
  else target = 'W'
  const p = getPath(node, target),
    leg = {
      pathId: p.pathId,
      targetHouseId: f.mode === 'delivery' ? target : null,
    }
  f.leg = leg
  f.distance = 0
  f.input = ZERO
  f.offset = ZERO
  f.centering = null
  f.turning = {
    startedAt: s.now,
    endsAt,
    fromForward: s.vehicle.forward,
    toForward: samplePath(p, 0).forward,
    nextLeg: leg,
  }
  s.route.version++
}
function safeMode(s: RunState, mode: 'safeReturn' | 'sightseeing') {
  const f = s.vehicle.flight
  if (!f || f.mode === 'delivery' || (f.pendingMode ?? f.mode) === mode) return
  f.pendingMode = mode
  s.route.version++
  if (f.turning || f.distance === 0)
    chooseLeg(s, pathFor(f).fromNodeId, f.turning?.endsAt)
}
function vehicleEvent(s: RunState) {
  const v = s.vehicle
  if (v.completesAt === null || s.now < v.completesAt - EPS) return
  v.completesAt = null
  if (v.phase === 'summoning') v.phase = 'summoned'
  else if (v.phase === 'landing') {
    v.phase = 'warehouse'
    s.currentSortie = null
    s.route.confirmed = false
  } else if (v.phase === 'boarding') {
    const h = s.route.stops[0].houseId,
      p = getPath('W', h)
    v.phase = 'flying'
    v.position = DEPOT
    v.forward = samplePath(p, 0).forward
    v.flight = {
      mode: 'delivery',
      pendingMode: null,
      leg: { pathId: p.pathId, targetHouseId: h },
      distance: 0,
      offset: ZERO,
      input: ZERO,
      centering: null,
      turning: null,
      sightseeingNextNode: 0,
    }
    s.currentSortie = {
      sortieId: s.runId + ':sortie:' + s.now,
      departedAt: s.now,
      parcelIds: carried(s).map((o) => o.parcelId!),
    }
    s.route.version++
    s.collision = resetCollision()
    s.attacks.eligibleSec = 0
  }
}
function interpolateDirection(a: Vec3, b: Vec3, t: number): Vec3 {
  const angle = Math.atan2(a.x, a.z),
    diff = Math.atan2(
      Math.sin(Math.atan2(b.x, b.z) - angle),
      Math.cos(Math.atan2(b.x, b.z) - angle),
    )
  return { x: Math.sin(angle + diff * t), y: 0, z: Math.cos(angle + diff * t) }
}
function move(s: RunState, f: Flight, to: number, e: Effect[]) {
  const p = pathFor(f),
    speed = s.rental.forwardSpeed,
    from = s.now
  if (f.turning) {
    const t = f.turning
    s.now = Math.min(to, t.endsAt)
    s.vehicle.forward = interpolateDirection(
      t.fromForward,
      t.toForward,
      (s.now - t.startedAt) / (t.endsAt - t.startedAt),
    )
    if (s.now >= t.endsAt - EPS && s.now < 360) f.turning = null
    return
  }
  const recovery = f.centering?.reason === 'accident',
    eligible = permitted(s, f, p) && !s.attacks.current
  let end = Math.min(to, from + Math.max(0, p.length - f.distance) / speed)
  if (recovery || f.distance >= p.length - EPS) end = to
  if (f.centering) end = Math.min(end, f.centering.endsAt)
  else if (f.mode === 'delivery' && s.collision.armed) {
    const until = (p.length - f.distance) / speed - 1
    if (until > EPS) end = Math.min(end, from + until)
    else
      beginCenter(
        s,
        f,
        Math.max(EPS, (p.length - f.distance) / speed),
        'terminal',
      )
  }
  if (s.collision.clearSince !== null)
    end = Math.min(end, s.collision.clearSince + 0.5)
  const attack = s.attacks.current
  if (attack) {
    const boundary =
      attack.phase === 'telegraph'
        ? attack.strikeAt - 0.5
        : attack.phase === 'lunge'
          ? attack.strikeAt
          : attack.endsAt
    end = Math.min(end, boundary)
  } else if (eligible && s.attacks.eligibleSec < 6 - EPS)
    end = Math.min(end, from + 6 - s.attacks.eligibleSec)
  // Short, globally anchored chords bound the error on rounded path corners.
  if (f.mode === 'delivery' || recovery)
    end = Math.min(end, (Math.floor(from * 60 + 1e-7) + 1) / 60)
  end = clean(end)
  const predict = (time: number) => {
    const dt = time - from,
      d = Math.min(p.length, f.distance + (recovery ? 0 : dt * speed)),
      offset = offsetAt(f, dt, time)
    return { d, offset, pos: position(p, d, offset) }
  }
  const a = s.vehicle.position
  let predicted = predict(end)
  if (f.mode === 'delivery') {
    // Resolve curved corner motion and axis limits with a sub-millimetre chord tolerance.
    while (end - from > 1e-5) {
      const middle = (end + from) / 2
      const actual = predict(middle).pos
      const lineMiddle = lerp(a, predicted.pos, 0.5)
      if (
        Math.hypot(
          actual.x - lineMiddle.x,
          actual.y - lineMiddle.y,
          actual.z - lineMiddle.z,
        ) < 0.00005
      )
        break
      end = middle
      predicted = predict(end)
    }
  }
  const contacts =
    f.mode === 'delivery' && s.collision.armed
      ? sweepContacts(a, predicted.pos, from, end)
      : []
  const house =
    f.mode === 'delivery' &&
    carried(s).some((o) => o.houseId === f.leg.targetHouseId)
      ? HOUSES.find((h) => h.id === f.leg.targetHouseId)
      : undefined
  const frac = house ? roofEntry(a, predicted.pos, house) : null
  const roofAt = frac === null ? Infinity : from + (end - from) * frac
  end = clean(Math.min(end, contacts[0]?.at ?? Infinity, roofAt))
  const moved = predict(end)
  if (eligible)
    s.attacks.eligibleSec = Math.min(6, s.attacks.eligibleSec + end - from)
  f.distance = moved.d
  f.offset = moved.offset
  s.vehicle.position = moved.pos
  s.vehicle.forward = samplePath(p, f.distance).forward
  s.now = end
  if (end >= 360) return
  if (f.centering && end >= f.centering.endsAt - EPS) {
    f.offset = ZERO
    f.centering = null
    s.collision.recoveringUntil = null
  }
  if (contacts.length && contacts[0].at <= end + EPS) {
    const obstacleIds = contacts
      .filter((c) => c.at <= end + EPS)
      .map((c) => c.obstacleId)
    const accident = {
      accidentId: s.runId + ':accident:' + s.accidents.length,
      at: end,
      obstacleIds,
      penalty: 30 as const,
    }
    s.accidents.push(accident)
    e.push({ type: 'accident', accident })
    beginCenter(s, f, 0.4, 'accident')
    s.collision = {
      armed: false,
      recoveringUntil: f.centering!.endsAt,
      clearSince: null,
      touchingIds: obstacleIds,
    }
    s.attacks.current = null
    s.attacks.eligibleSec = 0
  } else if (!s.collision.armed && !f.centering) {
    if (OBSTACLES.every((o) => clearance(s.vehicle.position, o) >= 0.1 - EPS)) {
      s.collision.clearSince ??= end
      if (end >= s.collision.clearSince + 0.5 - EPS)
        s.collision = resetCollision()
    } else s.collision.clearSince = null
  }
  if (house && roofAt <= end + EPS) deliver(s, house.id, e)
  if (f.distance >= p.length - EPS && !f.centering) {
    f.distance = p.length
    chooseLeg(s, p.toNodeId)
  }
  attacks(s, e)
}
export function advanceTo(state: RunState, toSec: number): Transition {
  const effects: Effect[] = []
  if (!validTime(toSec) || state.phase !== 'active') return { state, effects }
  const end = Math.min(360, toSec)
  while (end - state.now > 1e-10) {
    const next = Math.min(
      end,
      state.vehicle.completesAt ?? Infinity,
      ...state.offers.map((o) => o?.expiresAt ?? Infinity),
    )
    const f = state.vehicle.flight
    if (f) move(state, f, next, effects)
    else state.now = next
    if (state.now >= 360) {
      finish(state, 'timeout', effects)
      break
    }
    vehicleEvent(state)
    refill(state)
  }
  return { state, effects }
}
export function quoteReturn(s: RunState): ReturnQuote | null {
  const original = s.vehicle.flight
  if (s.phase !== 'active' || !original || original.mode === 'delivery')
    return null
  // Only the route and vehicle change while selecting an empty-cargo mode.
  const copy = {
    ...s,
    route: { ...s.route },
    vehicle: { ...s.vehicle, flight: { ...original } },
  }
  safeMode(copy, 'safeReturn')
  const paths: string[] = []
  let duration = 1
  if (copy.vehicle.phase !== 'landing') {
    const f = copy.vehicle.flight,
      p = pathFor(f)
    const turning = Math.max(0, (f.turning?.endsAt ?? s.now) - s.now)
    const center = Math.max(0, (f.centering?.endsAt ?? s.now) - s.now)
    const travel = (p.length - f.distance) / s.rental.forwardSpeed
    duration +=
      turning +
      (f.centering?.reason === 'accident'
        ? center + travel
        : Math.max(travel, center))
    if (p.toNodeId !== 'W') {
      const back = getPath(p.toNodeId, 'W')
      paths.push(back.pathId)
      duration += 0.5 + back.length / s.rental.forwardSpeed
    }
  }
  return {
    routeVersion: s.route.version,
    fromSec: s.now,
    arrivalAt: clean(s.now + duration),
    durationSec: clean(duration),
    remainingLeg: original.leg,
    returnPathIds: paths,
  }
}
export function applyCommand(state: RunState, c: Command): Transition {
  const s = state,
    e: Effect[] = []
  const result = { state, effects: e }
  if (
    !c.id ||
    !s.runId ||
    c.runId !== s.runId ||
    !validTime(c.at) ||
    c.at < s.now - EPS ||
    s.processedCommandIds.has(c.id) ||
    s.phase === 'finished'
  )
    return result
  if (s.phase === 'paused') {
    if (c.at !== s.now || (c.type !== 'resume' && c.type !== 'retire'))
      return result
    s.processedCommandIds.add(c.id)
    if (c.type === 'resume') s.phase = 'active'
    else finish(s, 'retired', e)
    return result
  }
  if (!active(s)) return result
  e.push(...advanceTo(s, c.at).effects)
  if (!active(s)) return result
  s.processedCommandIds.add(c.id)
  const v = s.vehicle,
    f = v.flight,
    warehouse = v.phase === 'warehouse'
  if (
    'payload' in c &&
    'routeVersion' in c.payload &&
    c.payload.routeVersion !== s.route.version
  )
    return result
  switch (c.type) {
    case 'pause':
      s.phase = 'paused'
      if (f) f.input = ZERO
      break
    case 'retire':
      finish(s, 'retired', e)
      break
    case 'acceptOffer': {
      const i = c.payload.slotIndex,
        o = s.offers[i]
      if (
        !o ||
        o.orderId !== c.payload.orderId ||
        Object.values(s.orders).filter(
          (x) => x.phase === 'awaitingPickup' || x.phase === 'carrying',
        ).length >= s.rental.capacity
      )
        break
      s.orders[o.orderId] = {
        orderId: o.orderId,
        n: o.n,
        houseId: o.houseId,
        gift: o.gift,
        acceptedAt: s.now,
        phase: 'awaitingPickup',
        parcelId: null,
        pickedUpAt: null,
      }
      s.offers[i] = null
      refill(s)
      break
    }
    case 'receiveParcel': {
      const o = s.orders[c.payload.orderId]
      if (!warehouse || o?.phase !== 'awaitingPickup') break
      const p = makePickupChoices(o).find(
        (x) => x.packageId === c.payload.packageId,
      )
      if (
        !p ||
        p.orderId !== o.orderId ||
        p.houseId !== o.houseId ||
        p.gift !== o.gift
      ) {
        e.push({
          type: 'notice',
          messageKey: 'wrongPackage',
          orderId: o.orderId,
        })
        break
      }
      o.phase = 'carrying'
      o.pickedUpAt = s.now
      o.parcelId = p.packageId
      s.parcels[p.packageId] = {
        parcelId: p.packageId,
        orderId: o.orderId,
        houseId: o.houseId,
        gift: o.gift,
        phase: 'carried',
      }
      refreshRoute(s)
      s.route.confirmed = false
      break
    }
    case 'setRouteOrder': {
      const ids = c.payload.houseIds,
        old = stopIds(s)
      if (
        !warehouse ||
        !routeValid(s) ||
        ids.length !== old.length ||
        new Set(ids).size !== ids.length ||
        !ids.every((id) => old.includes(id))
      )
        break
      s.route.stops = ids.map(
        (id) => s.route.stops.find((h) => h.houseId === id)!,
      )
      s.route.version++
      s.route.confirmed = false
      break
    }
    case 'confirmRoute':
      if (warehouse && routeValid(s) && !s.route.confirmed) {
        s.route.confirmed = true
        s.route.version++
      }
      break
    case 'summon':
      if (warehouse && s.route.confirmed && routeValid(s)) {
        v.phase = 'summoning'
        v.completesAt = clean(s.now + 1)
      }
      break
    case 'backToWarehouse':
      if (v.phase === 'summoned') {
        v.phase = 'warehouse'
        s.route.confirmed = false
        s.route.version++
      }
      break
    case 'board':
      if (v.phase === 'summoned' && s.route.confirmed && routeValid(s)) {
        v.phase = 'boarding'
        v.completesAt = clean(s.now + 1)
      }
      break
    case 'setEvasion':
      if (
        f?.mode === 'delivery' &&
        !f.centering &&
        !f.turning &&
        s.collision.armed &&
        (pathFor(f).length - f.distance) / s.rental.forwardSpeed > 1 + EPS
      ) {
        const { lateral, vertical } = c.payload,
          n = Math.max(1, Math.hypot(lateral, vertical))
        if (Number.isFinite(n))
          f.input = { lateral: lateral / n, vertical: vertical / n }
      }
      break
    case 'sightsee':
      safeMode(s, 'sightseeing')
      break
    case 'returnNormally':
      safeMode(s, 'safeReturn')
      break
    case 'skipReturn': {
      const q = quoteReturn(s)
      if (!q) break
      const toSec = Math.min(360, q.arrivalAt)
      const record = {
        commandId: c.id,
        routeVersion: q.routeVersion,
        fromSec: s.now,
        toSec,
        skippedSec: clean(toSec - s.now),
        reachedWarehouse: q.arrivalAt < 360,
      }
      s.returnSkips.push(record)
      e.push({ type: 'returnSkipped', record })
      safeMode(s, 'safeReturn')
      e.push(...advanceTo(s, toSec).effects)
      break
    }
  }
  return result
}
