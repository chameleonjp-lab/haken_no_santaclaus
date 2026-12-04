import { nextThreat } from '../../src/domain/simulation'
// Drive the same route and steering commands as a player. The assumed delays are not human measurements.
import { fileURLToPath } from 'node:url'
import { DEPOT, HOUSE_BY_ID } from '../../src/content/town'
import {
  advanceTo, applyCommand, createReadyState, getPath, startRun,
  type CommandBody, type Offset, type ReindeerType, type RoutePoint, type RunState,
} from '../../src/domain/game'

export function plotStops(s: RunState, nearest: boolean): RoutePoint[] {
  const points: RoutePoint[] = [DEPOT]
  let node = 'W'
  const remaining = s.route.stops.map(h => h.houseId)
  while (remaining.length) {
    if (nearest) remaining.sort((a, b) => getPath(node, a).length - getPath(node, b).length)
    const id = remaining.shift()!
    // Draw the centers of safe bends. The simulation receives only plotted points and stick input.
    const path = getPath(node, id)
    for (const curve of path.curves.slice(0, -1))
      if (Math.hypot(curve.p3.x - points.at(-1)!.x, curve.p3.z - points.at(-1)!.z) > 4)
        points.push({ x: curve.p3.x, z: curve.p3.z })
    const h = HOUSE_BY_ID.get(id)!
    points.push({ x: h.x, z: h.z, houseId: id })
    node = id
  }
  return points
}

export function stick(s: RunState, evadeFor: number, dt: number): Offset {
  const f = s.vehicle.flight!
  const next = s.route.trace[f.waypointIndex]
  if (!next) return { lateral: 0, vertical: 0 }
  const p = s.vehicle.position, forward = s.vehicle.forward
  const dx = next.x - p.x, dz = next.z - p.z
  const angle = Math.atan2(forward.x * dz - forward.z * dx, forward.x * dx + forward.z * dz)
  const limit = (x: number) => Math.max(-1, Math.min(1, x))
  const a = nextThreat(s)
  let height = 12
  if (a && !a.theftAttempted && s.now < a.endsAt) {
    const climbed = 2.5 * Math.min(evadeFor, s.now - a.warnedAt + dt)
    height = a.impact.y + ((a.direction === 'above' || a.impact.y >= 12) ? -climbed : climbed)
  }
  return { lateral: limit(angle / (dt * Math.PI / 2)), vertical: limit((height - p.y) / (dt * 2.5)) }
}

export function shift(rental: ReindeerType, hold: number, nearest: boolean) {
  const s = createReadyState()
  startRun(s, 'bench', rental, { scene: true, input: true, content: true }, 14682982)
  const time = { warehouse: 0, delivery: 0, empty: 0 }
  let seq = 0, warnings = 0, quotaEvents = 0
  function step(seconds: number) {
    const key = s.vehicle.flight?.mode === 'delivery' ? 'delivery'
      : s.vehicle.flight || s.vehicle.phase === 'landing' ? 'empty' : 'warehouse'
    const from = s.now
    const { effects } = advanceTo(s, from + seconds)
    warnings += effects.filter(e => e.type === 'attackWarning').length
    quotaEvents += effects.filter(e => e.type === 'quotaReached').length
    time[key] += s.now - from
  }
  const send = (body: CommandBody) => applyCommand(s, {
    ...body, runId: 'bench', id: String(++seq), at: s.now,
  })
  const route = (type: 'summon' | 'board' | 'confirmRoute') =>
    send({ type, payload: { routeVersion: s.route.version } })
  while (s.phase === 'active') {
    if (s.vehicle.phase !== 'warehouse') throw Error('Expected warehouse')
    const orders: string[] = []
    for (let i = 0; i < s.rental.capacity && s.phase === 'active'; i++) {
      step(1.2)
      const slot = s.offers[0]
      if (!slot) break
      send({ type: 'acceptOffer', payload: { orderId: slot.orderId, slotIndex: 0 } })
      orders.push(slot.orderId)
    }
    for (const orderId of orders) {
      step(1.5)
      if (s.phase !== 'active') break
      send({ type: 'receiveParcel', payload: { orderId } })
    }
    if (s.phase !== 'active') break
    send({ type: 'setTrace', payload: { points: plotStops(s, nearest), routeVersion: s.route.version } })
    route('confirmRoute')
    route('summon')
    step(s.vehicle.completesAt! - s.now)
    route('board')
    step(s.vehicle.completesAt! - s.now)
    while (s.phase === 'active' && String(s.vehicle.phase) !== 'warehouse') {
      const dt = 0.1
      if (s.vehicle.flight?.mode === 'delivery')
        send({ type: 'setEvasion', payload: stick(s, hold, dt) })
      step(dt)
    }
  }
  const r = s.result!
  return { rental, hold, nearest, warnings, thefts: r.thefts.length, accidents: r.accidents.length,
    delivered: r.delivered, score: r.finalScore, quotaEvents,
    seconds: Object.values(time).map(n => n.toFixed(1)).join(' / ') }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const hold of [0, 1, 1.6, 2]) console.log(shift('medium', hold, false))
  for (const nearest of [false, true]) for (const rental of ['small', 'medium', 'large'] as const)
    console.log(shift(rental, 2, nearest))
}
