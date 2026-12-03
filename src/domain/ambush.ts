import type { Attack, ReindeerType, Vec3 } from './types'

// The animated grabbing hand follows this world-space path even when the pilot turns.
export function approachAxis(a: Readonly<Attack>): Vec3 {
  return a.fromForward
}

export function enemyHand(a: Readonly<Attack>, at: number): Vec3 {
  const axis = approachAxis(a)
  const travel = (a.strikeAt - at) * 9
  return { x: a.impact.x + axis.x * travel, y: a.impact.y + 0.95 + axis.y * travel,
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
  return u <= 1 ? u : Infinity
}

export function enemyContact(a: Readonly<Attack>, from: number, to: number,
  before: Pose, after: Pose, kind: ReindeerType) {
  const hand0 = enemyHand(a, from), hand1 = enemyHand(a, to)
  const axis = approachAxis(a)
  const relative = (hand: Vec3, pose: Pose, along: number, height: number, body: number) => ({
    x: hand.x + axis.x*body - pose.position.x - pose.forward.x*along,
    y: hand.y + axis.y*body - pose.position.y - height,
    z: hand.z + axis.z*body - pose.position.z - pose.forward.z*along,
  })
  let first = Infinity
  // Overlapping volumes follow the sleigh tub and the animal tethered 3.36 m ahead.
  for (const [along, height, radius] of [[-1, .82, .74], [0, .82, .78], [.9, .62, .65],
    [2.95, 1.05, deerRadius[kind]], [3.7, 1.1, deerRadius[kind]]]) {
    for (const [body, reach] of [[0, .14], [.55, .38]]) {
      first = Math.min(first, sphereEntry(relative(hand0, before, along, height, body),
        relative(hand1, after, along, height, body), radius + reach))
    }
  }
  return first
}
