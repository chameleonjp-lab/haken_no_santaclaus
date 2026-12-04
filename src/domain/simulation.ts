import {
  deliveryFee,
  clearance,
  DEPOT,
  HOUSE_BY_ID,
  LOOP,
  TOWN_LIMIT,
  getPath,
  lerp,
  OBSTACLES,
  RENTALS,
  samplePath,
} from '../content/town'
import { ATTACK_END, boardingSeconds, summonSeconds, STRIKE_DELAY, LUNGE_DURATION, REFRESH_COOLDOWN, RULES_VERSION, SCENARIO_ID, speedBonus, ACCIDENT_PENALTY, ACCIDENT_STUN, STEER_AWAY, THEFT_PENALTY } from './rules'
import { emptyOffers, refill } from './offers'
import { enemyContact, enemyHand } from './ambush'
import { roofEntry, sweepContacts } from './geometry'
import { distance, fly, heading, passedWaypoint, safeWaypoints, snappedTrace } from './manual-flight'
import type {
  Accident,
  Attack,
  Command,
  Effect,
  Flight,
  Offset,
  ReindeerType,
  ReturnQuote,
  RunState,
  Transition,
  Theft,
  Vec3,
} from './types'
const ZERO: Offset = { lateral: 0, vertical: 0 },
  EPS = 1e-9
const clean = (n: number) => Math.round(n * 1e10) / 1e10
const validTime = (n: number) => Number.isFinite(n) && n >= 0
const carried = (s: RunState) =>
  Object.values(s.orders).filter((o) => o.phase === 'carrying')
const stopIds = (s: RunState) => s.route.stops.map((x) => x.houseId)
const shiftEnd = (s: RunState) => s.firstDepartureAt === null ? Infinity : clean(s.firstDepartureAt + 360)
const active = (s: RunState) => s.phase === 'active' && s.now < shiftEnd(s)
const resetCollision = () => ({
  armed: true,
  clearSince: null,
  recoveringUntil: null,
  steerAwayUntil: null,
  touchingIds: [],
})
// Steering input is ignored while stopped after a tower hit and while flying away from it.
export const steeringLocked = (s: RunState) =>
  s.collision.recoveringUntil !== null || (s.collision.steerAwayUntil ?? -Infinity) > s.now + EPS
export function createReadyState(): RunState {
  return {
    phase: 'ready',
    runId: null,
    rulesVersion: RULES_VERSION,
    scenarioId: SCENARIO_ID,
    now: 0,
    firstDepartureAt: null,
    rental: RENTALS.medium,
    nextOrderIndex: 0,
    offerSeed: 0,
    offers: emptyOffers(),
    refreshReadyAt: 0,
    calmFirstSortie: false,
    orders: {},
    parcels: {},
    currentSortie: null,
    route: { version: 0, stops: [], trace: [], confirmed: false },
    vehicle: {
      phase: 'warehouse',
      completesAt: null,
      position: DEPOT,
      forward: { x: 0, y: 0, z: -1 },
      flight: null,
    },
    collision: resetCollision(),
    attacks: { active: [], nextIndex: 0, sortieCount: 0, eligibleSec: 0 },
    receipts: [],
    accidents: [],
    thefts: [],
    returnSkips: [],
    processedCommandIds: new Set(),
    result: null,
  }
}
export function startRun(
  state: RunState,
  runId: string,
  type: ReindeerType,
  ready: { scene: boolean; input: boolean; content: boolean },
  offerSeed = Number.parseInt(runId.slice(0, 8), 16) >>> 0,
  calmFirstSortie = false,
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
    state.offerSeed = offerSeed
    state.calmFirstSortie = calmFirstSortie
    refill(state)
    effects.push({ type: 'started', runId })
  }
  return { state, effects }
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
    s.route.trace.length > 1 &&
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
export function hasOrderSpace(s: RunState) {
  return Object.values(s.orders).filter(o => o.phase === 'carrying' || o.phase === 'awaitingPickup').length < s.rental.capacity
}
const theftTotal = (s: RunState) => s.thefts.reduce((sum, theft) => sum + theft.penalty, 0)
export const liveScore = (s: RunState) =>
  s.receipts.reduce((v, r) => v + r.basePoints + r.speedPoints, 0) -
  s.accidents.reduce((sum, a) => sum + a.penalty, 0) -
  theftTotal(s)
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
    basePoints: s.receipts.reduce((total, r) => total + r.basePoints, 0),
    speedPoints: s.receipts.reduce((v, r) => v + r.speedPoints, 0),
    accidents: [...s.accidents],
    accidentPenalty: s.accidents.reduce((sum, a) => sum + a.penalty, 0),
    thefts: [...s.thefts],
    theftPenalty: theftTotal(s),
    quotaShortfall,
    quotaPenalty,
    evaluationTotal,
    finalScore: Math.max(0, evaluationTotal),
    receipts: [...s.receipts],
    returnSkips: [...s.returnSkips],
    skippedSec: s.returnSkips.reduce((v, r) => v + r.skippedSec, 0),
  }
  s.phase = 'finished'
  s.offers = emptyOffers()
  s.attacks.active.length = 0
  effects.push({ type: 'finished', result: s.result })
}
function syncTarget(s: RunState) {
  const f = s.vehicle.flight
  if (!f || f.mode !== 'delivery') return
  const previous = f.leg.targetHouseId
  const target = s.route.stops[0]?.houseId ?? null
  if (previous === target) return
  // Skip every cleared stop and its approach, including a later stop lost before this one.
  const targetIndex = target ? s.route.trace.findIndex(p => p.houseId === target) : s.route.trace.length
  for (let i = f.waypointIndex; i < targetIndex; i++)
    if (s.route.trace[i].houseId) f.waypointIndex = i + 1
  f.leg = { pathId: 'manual', targetHouseId: target }
}
function empty(s: RunState, e: Effect[]) {
  const f = s.vehicle.flight
  if (!f || f.mode !== 'delivery' || carried(s).length) return
  f.mode = 'safeReturn'
  f.input = ZERO
  f.safeWaypoints = safeWaypoints(s.vehicle.position, DEPOT)
  f.leg = { pathId: 'return', targetHouseId: null }
  s.route.version++
  s.attacks.active.length = 0
  s.attacks.eligibleSec = 0
  const stolenCount = s.currentSortie!.parcelIds.filter(
    (id) => s.parcels[id].phase === 'stolen',
  ).length
  const perfect = !stolenCount && !s.accidents.some(a => a.at >= s.currentSortie!.departedAt)
  e.push({ type: 'cargoEmpty', deliveredAll: !stolenCount, stolenCount, perfect })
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
    const elapsedSec = clean(s.now - s.currentSortie!.departedAt),
      receipt = {
        runId: s.runId!,
        orderId: o.orderId,
        parcelId: p.parcelId,
        houseId: h,
        pickedUpAt: o.pickedUpAt,
        deliveredAt: s.now,
        elapsedSec,
        basePoints: deliveryFee(HOUSE_BY_ID.get(h)!),
        speedPoints: speedBonus(elapsedSec),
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
  }
  refreshRoute(s)
  syncTarget(s)
  empty(s, e)
}
function projected(s: RunState, seconds: number): Vec3 {
  const { position, forward } = s.vehicle
  const travel = s.rental.forwardSpeed * Math.max(0, seconds)
  return { x: position.x + travel * forward.x, y: position.y, z: position.z + travel * forward.z }
}
export function nextThreat(s: RunState) {
  return s.attacks.active.find(a => !a.theftAttempted && s.parcels[a.targetParcelId]?.phase === 'carried') ?? null
}
function clearAttackPath(s: RunState, attack: Attack) {
  const entry = enemyHand(attack, attack.warnedAt), exit = enemyHand(attack, attack.endsAt)
  if ([entry, attack.impact, exit].some(p => Math.max(Math.abs(p.x), Math.abs(p.z)) > TOWN_LIMIT)) return false
  const from = s.vehicle.position
  const house = HOUSE_BY_ID.get(s.vehicle.flight!.leg.targetHouseId!)
  return (!house || roofEntry(from, attack.impact, house) === null) &&
    !sweepContacts(from, attack.impact, 0, 1).length && !sweepContacts(entry, exit, 0, 1).length
}
// Eligible flight time before the first warning, then time between successive appearances.
function warningDelay(s: RunState) {
  const count = s.attacks.sortieCount
  if (!count) return 4
  // Half the previous start-to-start intervals, independent of the lifetime of each attacker.
  return (ATTACK_END + [4, 5, 4.5][(count - 1) % 3]) / 4
}
function attacks(s: RunState, e: Effect[], contactTimes?: ReadonlyMap<Attack, number>) {
  const f = s.vehicle.flight
  if (!f || f.mode !== 'delivery') return
  for (const a of s.attacks.active) {
    if (!a.theftAttempted && (contactTimes?.get(a) ?? Infinity) <= s.now + EPS) {
      a.theftAttempted = true
      a.phase = 'retreat'
      const p = s.parcels[a.targetParcelId],
        o = s.orders[a.targetOrderId]
      if (
        p?.phase === 'carried' &&
        o?.phase === 'carrying' &&
        p.orderId === o.orderId &&
        o.parcelId === p.parcelId
      ) {
        p.phase = 'stolen'
        o.phase = 'stolen'
        const theft: Theft = {
          theftId: a.attackId + ':theft',
          attackId: a.attackId,
          runId: s.runId!,
          orderId: o.orderId,
          parcelId: p.parcelId,
          at: s.now,
          secondsFromTakeoff: clean(s.now - s.currentSortie!.departedAt),
          penalty: THEFT_PENALTY,
        }
        s.thefts.push(theft)
        e.push({ type: 'stolen', theft, attack: { ...a } })
        refreshRoute(s)
        // Two attackers can aim at the same last parcel. A later hit can only take a box still on board.
        const remaining = s.route.stops.at(-1)?.orderIds.at(-1)
        if (remaining) {
          for (const other of s.attacks.active) {
            if (other.theftAttempted || other.targetParcelId !== p.parcelId) continue
            other.targetOrderId = remaining
            other.targetParcelId = s.orders[remaining].parcelId!
          }
        }
        syncTarget(s)
        empty(s, e)
      }
    }
    if (s.now >= a.endsAt - EPS) {
      if (!a.theftAttempted && s.parcels[a.targetParcelId]?.phase === 'carried') e.push({ type: 'dodged' })
      a.theftAttempted = true
    } else if (s.now >= a.strikeAt - EPS) a.phase = 'retreat'
    else if (a.phase === 'telegraph' && s.now >= a.strikeAt - LUNGE_DURATION - EPS)
      a.phase = 'lunge'
  }
  if (s.attacks.active[0] && s.now >= s.attacks.active[0].endsAt - EPS) s.attacks.active.shift()
  // A first-time pilot learns to steer and deliver on the first sortie before any enemy appears.
  const sortie = s.currentSortie
  if (s.calmFirstSortie && sortie && sortie.departedAt === s.firstDepartureAt) {
    s.attacks.eligibleSec = 0
    return
  }
  if (!s.collision.armed || s.attacks.active.length >= 2 || s.attacks.eligibleSec < warningDelay(s) - EPS) return
  const lastOrderId = s.route.stops.at(-1)?.orderIds.at(-1)
  const target = lastOrderId && s.orders[lastOrderId]
  if (!target || target.phase !== 'carrying') return
  const n = s.attacks.nextIndex
  const attack = {
    attackId: s.runId + ':attack:' + n,
    n,
    direction: (['front', 'frontLeft', 'above', 'frontRight'] as const)[n % 4],
    phase: 'telegraph' as const,
    targetOrderId: target.orderId,
    targetParcelId: target.parcelId!,
    impact: projected(s, STRIKE_DELAY),
    fromForward: { ...s.vehicle.forward },
    warnedAt: s.now,
    strikeAt: clean(s.now + STRIKE_DELAY),
    endsAt: clean(s.now + ATTACK_END),
    theftAttempted: false,
  }
  if (!clearAttackPath(s, attack)) return
  s.attacks.nextIndex++
  s.attacks.active.push(attack)
  s.attacks.sortieCount++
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
function sightseeingDestination(index: number) {
  const node = LOOP[index]
  if (node === 'W') return DEPOT
  const path = getPath('W', node)
  return samplePath(path, path.length).position
}
function safeMode(s: RunState, mode: 'safeReturn' | 'sightseeing') {
  const f = s.vehicle.flight
  if (!f || f.mode === 'delivery' || f.mode === mode) return
  f.mode = mode
  f.sightseeingNextNode = 1
  f.safeWaypoints = safeWaypoints(s.vehicle.position, mode === 'safeReturn' ? DEPOT : sightseeingDestination(1))
  f.leg = { pathId: mode, targetHouseId: null }
  s.route.version++
}
function vehicleEvent(s: RunState) {
  const v = s.vehicle
  if (v.completesAt === null || s.now < v.completesAt - EPS) return
  v.completesAt = null
  if (v.phase === 'summoning') {
    if (v.autoBoard) {
      v.autoBoard = false
      v.phase = 'boarding'
      v.boardingStartedAt = s.now
      v.completesAt = clean(s.now + boardingSeconds(s.firstDepartureAt))
    } else v.phase = 'summoned'
  }
  else if (v.phase === 'landing') {
    v.phase = 'warehouse'
    s.currentSortie = null
    s.route.confirmed = false
    s.route.trace = []
  } else if (v.phase === 'boarding') {
    const h = s.route.stops[0].houseId
    v.phase = 'flying'
    s.firstDepartureAt ??= s.now
    v.position = DEPOT
    v.forward = heading(DEPOT, s.route.trace[1])
    v.flight = {
      mode: 'delivery',
      leg: { pathId: 'manual', targetHouseId: h },
      distance: 0,
      offset: ZERO,
      input: ZERO,
      waypointIndex: 1,
      safeWaypoints: [],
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
    s.attacks.sortieCount = 0
  }
}
function moveEmpty(s: RunState, f: Flight, to: number) {
  const next = f.safeWaypoints[0]
  const from = s.vehicle.position
  const length = distance(from, next)
  const speed = s.rental.forwardSpeed
  const arrived = s.now + length / speed <= to + EPS
  const dt = arrived ? length / speed : to - s.now
  if (Math.hypot(next.x - from.x, next.z - from.z) > EPS)
    s.vehicle.forward = heading(from, next)
  s.vehicle.position = arrived ? next : lerp(from, next, speed * dt / length)
  s.now = arrived ? Math.min(to, clean(s.now + dt)) : to
  f.distance += dt * speed
  if (s.now >= shiftEnd(s) || !arrived) return
  f.safeWaypoints.shift()
  if (f.safeWaypoints.length) return
  if (f.mode === 'safeReturn') land(s)
  else {
    f.sightseeingNextNode = (f.sightseeingNextNode + 1) % LOOP.length
    f.safeWaypoints = safeWaypoints(next, sightseeingDestination(f.sightseeingNextNode))
  }
}

function collide(s: RunState, f: Flight, contacts: ReturnType<typeof sweepContacts>, effects: Effect[]) {
  const hit = contacts[0]
  const simultaneous = contacts.filter(contact => contact.at <= hit.at + EPS)
  const obstacleIds = simultaneous.map(contact => contact.obstacleId)
  if (s.collision.armed) {
    const accident: Accident = {
      accidentId: s.runId + ':accident:' + s.accidents.length,
      at: s.now, obstacleIds, penalty: ACCIDENT_PENALTY,
    }
    s.accidents.push(accident)
    effects.push({ type: 'accident', accident })
    s.collision.armed = false
    s.collision.recoveringUntil = clean(s.now + ACCIDENT_STUN)
    f.input = ZERO
    s.attacks.active.length = 0
    s.attacks.eligibleSec = 0
  }
  s.collision.clearSince = null
  s.collision.touchingIds = obstacleIds
  // Scoring is latched for the episode, but every physical contact still separates the hull.
  for (const {normal: n} of simultaneous) {
    const norm = Math.hypot(n.x, n.z)
    const v = s.vehicle.forward
    if (norm > EPS) {
      const dot = (v.x * n.x + v.z * n.z) / norm
      if (dot < 0) s.vehicle.forward = { x: v.x - 2 * dot * n.x / norm, y: 0, z: v.z - 2 * dot * n.z / norm }
    }
    const p = s.vehicle.position
    s.vehicle.position = { x: p.x + n.x * 0.15, y: p.y + n.y * 0.15, z: p.z + n.z * 0.15 }
  }
  if (!s.collision.recoveringUntil || s.collision.recoveringUntil <= s.now) return
  // A wall hit points the nose at least 30 degrees away from the wall and holds it there,
  // so steering back toward the house does not hit the same tower again at once.
  const out = simultaneous.reduce((sum, {normal: n}) => ({ x: sum.x + n.x, z: sum.z + n.z }), { x: 0, z: 0 })
  const outLength = Math.hypot(out.x, out.z)
  if (outLength < EPS) return
  const nx = out.x / outLength, nz = out.z / outLength
  const v = s.vehicle.forward
  const along = v.x * nx + v.z * nz
  if (along < 0.5) {
    const tx = v.x - along * nx, tz = v.z - along * nz, tl = Math.hypot(tx, tz)
    s.vehicle.forward = tl < EPS ? { x: nx, y: 0, z: nz }
      : { x: tx / tl * Math.sqrt(0.75) + nx * 0.5, y: 0, z: tz / tl * Math.sqrt(0.75) + nz * 0.5 }
  }
  s.collision.steerAwayUntil = clean(s.collision.recoveringUntil + STEER_AWAY)
}

function guide(s: RunState, f: Flight) {
  while (f.waypointIndex < s.route.trace.length) {
    const index = f.waypointIndex
    const point = s.route.trace[index]
    if (point.houseId) {
      if (s.route.stops.some(h => h.houseId === point.houseId)) break
    } else if (!passedWaypoint(s.route.trace[index - 1], point, s.vehicle.position)) break
    f.waypointIndex++
  }
}

function move(s: RunState, f: Flight, to: number, effects: Effect[]) {
  if (f.mode !== 'delivery') return moveEmpty(s, f, to)
  if (s.collision.recoveringUntil !== null) {
    s.now = Math.min(to, s.collision.recoveringUntil)
    if (s.now >= s.collision.recoveringUntil - EPS && s.now < shiftEnd(s)) {
      s.collision.recoveringUntil = null
      s.collision.clearSince = s.now
    }
    return
  }
  const from = s.now
  // Exact circular arcs are sampled at up to 60 Hz for swept roof and obstacle tests.
  let end = Math.min(to, (Math.floor(from * 60 + 1e-7) + 1) / 60)
  if (s.collision.clearSince !== null) end = Math.min(end, s.collision.clearSince + 0.5)
  const charging = s.collision.armed
  for (const attack of s.attacks.active) {
    const boundary = attack.phase === 'telegraph' ? attack.strikeAt - LUNGE_DURATION
      : attack.phase === 'lunge' ? attack.strikeAt : attack.endsAt
    end = Math.min(end, boundary)
  }
  if (charging && s.attacks.eligibleSec < warningDelay(s) - EPS)
    end = Math.min(end, from + warningDelay(s) - s.attacks.eligibleSec)
  end = clean(end)
  const a = s.vehicle.position
  const predict = (at: number) => fly(a, s.vehicle.forward, f.input, s.rental.forwardSpeed, at - from)
  const proposed = predict(end)
  const contacts = sweepContacts(a, proposed.position, from, end)
  const house = HOUSE_BY_ID.get(f.leg.targetHouseId!)
  const fraction = house ? roofEntry(a, proposed.position, house) : null
  const roofAt = fraction === null ? Infinity : from + (end - from) * fraction
  let contactTimes: Map<Attack, number> | undefined
  let enemyAt = Infinity
  for (const attack of s.attacks.active) {
    if (attack.theftAttempted || s.parcels[attack.targetParcelId]?.phase !== 'carried') continue
    const fraction = enemyContact(attack, from, end, s.vehicle, proposed, s.rental.reindeerType)
    if (!Number.isFinite(fraction)) continue
    const at = from + (end - from) * fraction
    contactTimes ??= new Map()
    contactTimes.set(attack, at)
    enemyAt = Math.min(enemyAt, at)
  }
  const eventTime = clean(Math.min(end, contacts[0]?.at ?? Infinity, roofAt, enemyAt))
  const moved = eventTime === end ? proposed : predict(eventTime)
  f.distance += Math.hypot(moved.position.x - a.x, moved.position.z - a.z)
  f.offset = { lateral: 4 * f.input.lateral, vertical: moved.position.y - DEPOT.y }
  s.vehicle.position = moved.position
  s.vehicle.forward = moved.forward
  s.now = eventTime
  if (s.now >= shiftEnd(s)) return
  if (charging) s.attacks.eligibleSec = Math.min(warningDelay(s), s.attacks.eligibleSec + eventTime - from)
  if (contacts.length && contacts[0].at <= s.now + EPS)
    collide(s, f, contacts, effects)
  else if (!s.collision.armed) {
    if (OBSTACLES.every(o => clearance(s.vehicle.position, o) >= 0.1 - EPS)) {
      s.collision.clearSince ??= s.now
      if (s.now >= s.collision.clearSince + 0.5 - EPS) s.collision = resetCollision()
    } else s.collision.clearSince = null
  }
  if (house && roofAt <= s.now + EPS) deliver(s, house.id, effects)
  guide(s, f)
  attacks(s, effects, contactTimes)
}

export function advanceTo(state: RunState, toSec: number, stopOnWarning = false): Transition {
  const effects: Effect[] = []
  if (!validTime(toSec) || state.phase !== 'active') return { state, effects }
  while (toSec - state.now > 1e-10) {
    const next = Math.min(
      toSec, shiftEnd(state),
      state.vehicle.completesAt ?? Infinity,
      ...state.offers.map((o) => o?.expiresAt ?? Infinity),
    )
    const f = state.vehicle.flight
    if (f) move(state, f, next, effects)
    else state.now = next
    if (state.now >= shiftEnd(state)) {
      finish(state, 'timeout', effects)
      break
    }
    vehicleEvent(state)
    refill(state)
    if (stopOnWarning && effects.at(-1)?.type === 'attackWarning') break
  }
  return { state, effects }
}
export function quoteReturn(s: RunState): ReturnQuote | null {
  const f = s.vehicle.flight
  if (s.phase !== 'active' || !f || f.mode === 'delivery') return null
  const points = f.mode === 'safeReturn' ? f.safeWaypoints : safeWaypoints(s.vehicle.position, DEPOT)
  let previous = s.vehicle.position
  let length = 0
  for (const point of points) {
    length += distance(previous, point)
    previous = point
  }
  const duration = length / s.rental.forwardSpeed + 1
  return {
    routeVersion: s.route.version,
    fromSec: s.now,
    arrivalAt: clean(s.now + duration),
    durationSec: clean(duration),
    remainingLeg: f.leg,
    returnPathIds: ['return'],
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
    case 'refreshOffers':
      if (s.now < s.refreshReadyAt - EPS) break
      refill(s, 'all')
      s.refreshReadyAt = clean(s.now + REFRESH_COOLDOWN)
      break
    case 'acceptOffer': {
      const i = c.payload.slotIndex,
        o = s.offers[i]
      if (
        !o ||
        o.orderId !== c.payload.orderId ||
        !hasOrderSpace(s)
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
      refill(s, i)
      break
    }
    case 'receiveParcel': {
      const o = s.orders[c.payload.orderId]
      if (!warehouse || o?.phase !== 'awaitingPickup') break
      const parcelId = o.orderId + ':parcel'
      o.phase = 'carrying'
      o.pickedUpAt = s.now
      o.parcelId = parcelId
      s.parcels[parcelId] = {
        parcelId,
        orderId: o.orderId,
        houseId: o.houseId,
        gift: o.gift,
        phase: 'carried',
      }
      refreshRoute(s)
      s.route.trace = []
      s.route.confirmed = false
      break
    }
    case 'setTrace': {
      if (!warehouse) break
      const trace = snappedTrace(c.payload.points, stopIds(s))
      if (!trace) break
      const stops = new Map(s.route.stops.map(stop => [stop.houseId, stop]))
      s.route.stops = trace.flatMap(point => point.houseId ? [stops.get(point.houseId)!] : [])
      s.route.trace = trace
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
        v.completesAt = clean(s.now + summonSeconds(s.firstDepartureAt))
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
      if ((warehouse || v.phase === 'summoned') && s.route.confirmed && routeValid(s)) {
        v.phase = warehouse ? 'summoning' : 'boarding'
        v.autoBoard = warehouse
        v.boardingStartedAt = warehouse ? undefined : s.now
        v.completesAt = clean(s.now + (warehouse ? summonSeconds(s.firstDepartureAt) : boardingSeconds(s.firstDepartureAt)))
      }
      break
    case 'setEvasion':
      if (f?.mode === 'delivery' && !steeringLocked(s)) {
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
      const toSec = Math.min(shiftEnd(s), q.arrivalAt)
      const record = {
        commandId: c.id,
        routeVersion: q.routeVersion,
        fromSec: s.now,
        toSec,
        skippedSec: clean(toSec - s.now),
        reachedWarehouse: q.arrivalAt < shiftEnd(s),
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
