import { clearance, lerp, OBSTACLES } from '../content/town'
import type { Vec3 } from './types'
// Partition at box faces. Inside each interval squared distance is quadratic.
export function sweepContacts(a: Vec3, b: Vec3, start: number, end: number) {
  const hits: { obstacleId: string; at: number; normal: Vec3 }[] = []
  for (const o of OBSTACLES) {
    const box = { x: [o.x - 6, o.x + 6], y: [0, 20], z: [o.z - 6, o.z + 6] },
      cuts = [0, 1]
    const axes = ['x', 'y', 'z'] as const
    if (
      axes.some(
        (k) =>
          Math.min(a[k], b[k]) > box[k][1] + 1.25 ||
          Math.max(a[k], b[k]) < box[k][0] - 1.25,
      )
    )
      continue
    for (const k of axes)
      for (const face of box[k]) {
        const t = (face - a[k]) / (b[k] - a[k])
        if (t > 0 && t < 1) cuts.push(t)
      }
    cuts.sort((x, y) => x - y)
    for (let i = 1; i < cuts.length; i++) {
      const l = cuts[i - 1],
        h = cuts[i],
        mid = lerp(a, b, (l + h) / 2)
      let A = 0,
        B = 0,
        C = -(1.25 ** 2)
      for (const k of axes) {
        const face =
          mid[k] < box[k][0] ? box[k][0] : mid[k] > box[k][1] ? box[k][1] : null
        if (face === null) continue
        const delta = b[k] - a[k],
          offset = a[k] - face
        A += delta * delta
        B += 2 * offset * delta
        C += offset * offset
      }
      const t =
        clearance(lerp(a, b, l), o) <= 1e-10
          ? l
          : A && B * B - 4 * A * C >= 0
            ? (-B - Math.sqrt(B * B - 4 * A * C)) / (2 * A)
            : Infinity
      if (t >= l - 1e-10 && t <= h + 1e-10) {
        const p = lerp(a, b, t)
        const normal = { x: 0, y: 0, z: 0 }
        for (const k of axes)
          normal[k] =
            (p[k] - Math.min(box[k][1], Math.max(box[k][0], p[k]))) / 1.25
        hits.push({
          obstacleId: o.id,
          at: start + (end - start) * Math.max(0, t),
          normal,
        })
        break
      }
    }
  }
  return hits.sort((x, y) => x.at - y.at)
}
export function roofEntry(a: Vec3, b: Vec3, c: Vec3): number | null {
  let lo = 0,
    hi = 1
  const dx = b.x - a.x,
    dz = b.z - a.z,
    ox = a.x - c.x,
    oz = a.z - c.z,
    A = dx * dx + dz * dz,
    B = 2 * (dx * ox + dz * oz),
    C = ox * ox + oz * oz - 36
  if (A < 1e-18) {
    if (C > 1e-10) return null
  } else {
    const disc = B * B - 4 * A * C
    if (disc < 0) return null
    lo = Math.max(lo, (-B - Math.sqrt(disc)) / (2 * A))
    hi = Math.min(hi, (-B + Math.sqrt(disc)) / (2 * A))
  }
  const dy = b.y - a.y
  if (dy === 0) {
    if (a.y < 10 || a.y > 14) return null
  } else {
    const t = (10 - a.y) / dy,
      u = (14 - a.y) / dy
    lo = Math.max(lo, Math.min(t, u))
    hi = Math.min(hi, Math.max(t, u))
  }
  return lo <= hi + 1e-12 ? lo : null
}
