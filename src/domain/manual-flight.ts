import { DEPOT, HOUSE_BY_ID, TOWN_LIMIT } from '../content/town'
import { sweepContacts } from './geometry'
import type { Offset, RoutePoint, Vec3 } from './types'

export const TURN_RATE = Math.PI / 2
export const CLIMB_RATE = 2.5
// Ordinary chimneys reach 8.01 m; the sleigh collision hull extends 1.25 m below its center.
const MIN_ALTITUDE = 9.5
const MAX_ALTITUDE = 24
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
export const distance = (a: Vec3, b: Vec3) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
const planarDistance = (a: RoutePoint, b: RoutePoint) => Math.hypot(a.x - b.x, a.z - b.z)

export function snappedTrace(points: readonly RoutePoint[], required: readonly string[]) {
  if (!Array.isArray(points) || !required.length || points.length < 2 || points.length > 512) return null
  const remaining = new Set(required)
  const trace: RoutePoint[] = []
  for (let i = 0; i < points.length; i++) {
    const p = points[i]
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.z) ||
      Math.abs(p.x) > TOWN_LIMIT || Math.abs(p.z) > TOWN_LIMIT) return null
    let point: RoutePoint = { x: p.x, z: p.z }
    if (!i) {
      if (p.houseId !== undefined || planarDistance(p, DEPOT) > 6) return null
      point = { x: DEPOT.x, z: DEPOT.z }
    } else if (p.houseId !== undefined) {
      const h = HOUSE_BY_ID.get(p.houseId)
      if (!h || !remaining.delete(h.id) || planarDistance(p, h) > 6) return null
      point = { x: h.x, z: h.z, houseId: h.id }
    }
    const last = trace.at(-1)
    if (last && planarDistance(point, last) < 1e-7) {
      if (point.houseId) trace[trace.length - 1] = point
    } else trace.push(point)
  }
  return !remaining.size && trace.length > 1 ? trace : null
}

export function heading(from: RoutePoint, to: RoutePoint): Vec3 {
  const length = planarDistance(from, to)
  return { x: (to.x - from.x) / length, y: 0, z: (to.z - from.z) / length }
}

// Rotate around world Y. A positive lateral input turns a northbound (-Z) sleigh east.
export function fly(position: Vec3, forward: Vec3, input: Offset, speed: number, dt: number) {
  const angle = TURN_RATE * input.lateral * dt
  const rotate = (a: number) => ({
    x: forward.x * Math.cos(a) - forward.z * Math.sin(a),
    y: 0,
    z: forward.z * Math.cos(a) + forward.x * Math.sin(a),
  })
  const halfAngle = angle / 2
  const chord = speed * dt * (Math.abs(halfAngle) < 1e-9 ? 1 : Math.sin(halfAngle) / halfAngle)
  const mid = rotate(halfAngle)
  return {
    position: {
      x: clamp(position.x + chord * mid.x, -TOWN_LIMIT, TOWN_LIMIT),
      y: clamp(position.y + CLIMB_RATE * input.vertical * dt, MIN_ALTITUDE, MAX_ALTITUDE),
      z: clamp(position.z + chord * mid.z, -TOWN_LIMIT, TOWN_LIMIT),
    },
    forward: rotate(angle),
  }
}

export function passedWaypoint(previous: RoutePoint, next: RoutePoint, position: Vec3) {
  if (planarDistance(next, position) <= 3) return true
  const axis = heading(previous, next)
  const dx = position.x - next.x, dz = position.z - next.z
  return dx * axis.x + dz * axis.z >= 0 && Math.abs(dx * axis.z - dz * axis.x) <= 6
}

// The empty sleigh can take a direct approach, or cross above a blocked approach.
export function safeWaypoints(from: Vec3, to: Vec3): Vec3[] {
  if (!sweepContacts(from, to, 0, 1).length) return [to]
  return [{ ...from, y: MAX_ALTITUDE }, { ...to, y: MAX_ALTITUDE }, to]
}
