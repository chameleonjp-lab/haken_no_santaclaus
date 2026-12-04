import type { Vector3 } from 'three'

export function deliveryView(position: Vector3, forward: Vector3, glow: number, eye: Vector3, aim: Vector3) {
  eye.copy(position).addScaledVector(forward, -8 + .55 * glow)
  eye.y += 5
  aim.copy(position).addScaledVector(forward, 5)
  aim.y += 2.5
}

// Towers are 12 m squares, 20 m tall. Pull the camera in front of a tower that stands between it and the sleigh.
export function keepOutOfTowers(aim: Vector3, eye: Vector3, towers: readonly { x: number; z: number }[], half = 6.6, top = 20.8) {
  const dx = eye.x - aim.x, dy = eye.y - aim.y, dz = eye.z - aim.z
  let nearest = 1
  for (const o of towers) {
    let t0 = 0, t1 = 1
    for (const [p, d, lo, hi] of [[aim.x, dx, o.x - half, o.x + half], [aim.y, dy, -1, top], [aim.z, dz, o.z - half, o.z + half]]) {
      if (Math.abs(d) < 1e-9) {
        if (p < lo || p > hi) t0 = 2
        continue
      }
      const u = (lo - p) / d, v = (hi - p) / d
      t0 = Math.max(t0, Math.min(u, v))
      t1 = Math.min(t1, Math.max(u, v))
    }
    if (t0 < t1 && t0 > 0) nearest = Math.min(nearest, t0)
  }
  if (nearest < 1) {
    const keep = Math.max(.12, nearest - .04)
    eye.set(aim.x + dx * keep, aim.y + dy * keep, aim.z + dz * keep)
  }
  return nearest < 1
}
