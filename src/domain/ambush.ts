import { TOWN_LIMIT } from '../content/town'
import { fly } from './manual-flight'
import type { Attack, ReindeerType, RunState, Vec3 } from './types'

// The animated grabbing hand follows this world-space path even when the pilot turns.
export function approachAxis(a: Readonly<Attack>): Vec3 {
  const f = a.fromForward
  if (a.direction === 'front') return f
  if (a.direction === 'above') return { x: .28 * f.x, y: .96, z: .28 * f.z }
  const side = a.direction === 'frontLeft' ? -0.8 : 0.8
  return { x: .6*f.x - side*f.z, y: 0, z: .6*f.z + side*f.x }
}

// Aim once in world space. The hand and body keep the same course through the pass.
export function enemyFacing(a: Readonly<Attack>) {
  const axis = approachAxis(a)
  return Math.atan2(-axis.x, -axis.z)
}

export function enemyHand(a: Readonly<Attack>, at: number): Vec3 {
  const axis = approachAxis(a)
  const speed = a.direction === 'front' ? 2.4 : 1.8
  const travel = (a.strikeAt - at) * speed
  return { x: a.impact.x + axis.x * travel, y: a.impact.y + .95 + axis.y * travel,
    z: a.impact.z + axis.z * travel }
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
  if (u <= 1) return u
  // Event times are rounded to 1e-10 s. Include contact on a rounded segment endpoint.
  return Math.hypot(b.x, b.y, b.z) <= radius + 1e-8 ? 1 : Infinity
}

export function enemyContact(a: Readonly<Attack>, from: number, to: number,
  before: Pose, after: Pose, kind: ReindeerType) {
  const hand0 = enemyHand(a, from), hand1 = enemyHand(a, to)
  const yaw = enemyFacing(a)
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
      first = Math.min(first, sphereEntry(relative(hand0, yaw, before, along, height, body),
        relative(hand1, yaw, after, along, height, body), radius + reach))
    }
  }
  return first
}

// Project level, straight flight from the current pose through the entire remaining pass.
export function predictedContact(a: Readonly<Attack>, now: number, pose: Pose, speed: number, kind: ReindeerType) {
  const duration = a.endsAt - now
  if (duration <= 0) return Infinity
  const { position, forward } = pose
  // At the town boundary each horizontal component stops independently, as in fly().
  const times = [duration]
  for (const axis of ['x', 'z'] as const) {
    const velocity = forward[axis] * speed
    if (velocity === 0) continue
    const time = (Math.sign(velocity) * TOWN_LIMIT - position[axis]) / velocity
    if (time > 0 && time < duration) times.push(time)
  }
  let before = pose, start = 0
  for (const end of times.sort((a, b) => a - b)) {
    const after = fly(position, forward, { lateral: 0, vertical: 0 }, speed, end)
    const fraction = enemyContact(a, now + start, now + end, before, after, kind)
    if (Number.isFinite(fraction)) return now + start + (end - start) * fraction
    before = after
    start = end
  }
  return Infinity
}

export function hasFlightDanger(s: RunState) {
  return s.phase === 'active' && s.vehicle.flight?.mode === 'delivery' &&
    s.attacks.active.some(attack => !attack.theftAttempted && s.parcels[attack.targetParcelId]?.phase === 'carried' &&
      Number.isFinite(predictedContact(attack, s.now, s.vehicle, s.rental.forwardSpeed, s.rental.reindeerType)))
}
