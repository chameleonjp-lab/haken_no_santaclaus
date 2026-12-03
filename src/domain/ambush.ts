import type { Attack, ReindeerType, Vec3 } from './types'

// The animated grabbing hand follows this world-space path even when the pilot turns.
export function approachAxis(a: Readonly<Attack>): Vec3 {
  const f = a.fromForward
  if (a.direction === 'front') return f
  if (a.direction === 'above') return { x: .28 * f.x, y: .96, z: .28 * f.z }
  const side = a.direction === 'frontLeft' ? -0.8 : 0.8
  return { x: .6*f.x - side*f.z, y: 0, z: .6*f.z + side*f.x }
}

const zero = { x: 0, y: 0, z: 0 }
const sampleInterval = .5
function pursuitOffset(a: Readonly<Attack>, at: number): Vec3 {
  if (!a.pursuit) return zero
  const { from, to } = a.pursuit
  const t = Math.max(0, Math.min(1, (at - a.pursuit.at) / sampleInterval))
  const blend = t*t*(3 - 2*t)
  return { x: from.x + (to.x-from.x)*blend, y: from.y + (to.y-from.y)*blend, z: from.z + (to.z-from.z)*blend }
}

// Sample the pilot's new heading on the simulation clock. Limit how fast the attacker can turn or climb.
export function nextPursuitSample(a: Readonly<Attack>) {
  const next = (a.pursuit?.at ?? a.warnedAt) + sampleInterval
  return !a.theftAttempted && next < a.strikeAt - sampleInterval ? next : Infinity
}
export function pursue(a: Attack, at: number, target: Vec3) {
  const from = pursuitOffset(a, at)
  const dx = target.x - a.impact.x - from.x, dz = target.z - a.impact.z - from.z
  const factor = Math.min(1, 5 / (Math.hypot(dx, dz) || 1))
  const dy = Math.max(-.17, Math.min(.17, target.y - a.impact.y - from.y))
  a.pursuit = { at, from, to: { x: from.x + dx*factor, y: from.y + dy, z: from.z + dz*factor } }
}

// Keep the body behind the reaching hand as the approach curves toward the pilot.
export function enemyFacing(a: Readonly<Attack>, at: number) {
  const axis = approachAxis(a)
  const speed = a.direction === 'front' || at >= a.strikeAt ? 9 : 2.7
  let x = -axis.x * speed, z = -axis.z * speed
  if (a.pursuit) {
    const t = Math.max(0, Math.min(1, (at - a.pursuit.at) / sampleInterval))
    const rate = 6*t*(1-t) / sampleInterval
    x += (a.pursuit.to.x - a.pursuit.from.x) * rate
    z += (a.pursuit.to.z - a.pursuit.from.z) * rate
  }
  return Math.atan2(x, z)
}

export function enemyHand(a: Readonly<Attack>, at: number): Vec3 {
  const axis = approachAxis(a)
  // Side and overhead foes start in the forward field of view on portrait phones.
  const approachSpeed = a.direction === 'front' || at >= a.strikeAt ? 9 : 2.7
  const travel = (a.strikeAt - at) * approachSpeed
  const rise = Math.max(0, at - a.strikeAt) * 4
  const offset = pursuitOffset(a, at)
  return { x: a.impact.x + offset.x + axis.x * travel, y: a.impact.y + offset.y + .95 + axis.y * travel + rise,
    z: a.impact.z + offset.z + axis.z * travel }
}

type Pose = { position: Vec3; forward: Vec3 }
const deerRadius = { small: .45, medium: .56, large: .65 }

// Sweep relative motion so a hand crossing a runner between two frames still counts.
function sphereEntry(a: Vec3, b: Vec3, radius: number) {
  const x = b.x - a.x, y = b.y - a.y, z = b.z - a.z
  const c = a.x*a.x + a.y*a.y + a.z*a.z - radius*radius
  if (c <= 0) return 0
  const length = x*x + y*y + z*z, dot = a.x*x + a.y*y + a.z*z
  const disc = dot*dot - length*c
  if (!length || dot >= 0 || disc < 0) return Infinity
  const u = c / (-dot + Math.sqrt(disc))
  return u <= 1 ? u : Infinity
}

export function enemyContact(a: Readonly<Attack>, from: number, to: number,
  before: Pose, after: Pose, kind: ReindeerType) {
  const hand0 = enemyHand(a, from), hand1 = enemyHand(a, to)
  const beforeYaw = enemyFacing(a, from), afterYaw = enemyFacing(a, to)
  const relative = (hand: Vec3, yaw: number, pose: Pose, along: number, height: number, body: number) => ({
    x: hand.x - Math.sin(yaw)*body - pose.position.x - pose.forward.x*along,
    y: hand.y - pose.position.y - height,
    z: hand.z - Math.cos(yaw)*body - pose.position.z - pose.forward.z*along,
  })
  let first = Infinity
  // Overlapping volumes follow the sleigh tub and the animal tethered 3.36 m ahead.
  for (const [along, height, radius] of [[-1, .82, .74], [0, .82, .78], [.9, .62, .65],
    [2.95, 1.05, deerRadius[kind]], [3.7, 1.1, deerRadius[kind]]]) {
    for (const [body, reach] of [[0, .14], [.55, .38]]) {
      first = Math.min(first, sphereEntry(relative(hand0, beforeYaw, before, along, height, body),
        relative(hand1, afterYaw, after, along, height, body), radius + reach))
    }
  }
  return first
}

// Contact time on the route shown when the warning opened. Steering can change the outcome.
export function expectedContact(a: Readonly<Attack>, speed: number, kind: ReindeerType) {
  const duration = a.strikeAt - a.warnedAt, forward = a.fromForward
  const position = { x: a.impact.x - forward.x * speed * duration, y: a.impact.y,
    z: a.impact.z - forward.z * speed * duration }
  const fraction = enemyContact(a, a.warnedAt, a.strikeAt, { position, forward }, { position: a.impact, forward }, kind)
  return a.warnedAt + duration * Math.min(1, fraction)
}
