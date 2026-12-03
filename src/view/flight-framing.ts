import type { Vector3 } from 'three'

export function deliveryView(position: Vector3, forward: Vector3, glow: number, eye: Vector3, aim: Vector3) {
  eye.copy(position).addScaledVector(forward, -8 + .55 * glow)
  eye.y += 5
  aim.copy(position).addScaledVector(forward, 5)
  aim.y += 2.5
}
