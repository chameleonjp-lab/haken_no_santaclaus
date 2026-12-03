import type { PerspectiveCamera, Vector3 } from 'three'

export function deliveryView(position: Vector3, forward: Vector3, glow: number, eye: Vector3, aim: Vector3) {
  eye.copy(position).addScaledVector(forward, -8 + .55 * glow)
  eye.y += 5
  aim.copy(position).addScaledVector(forward, 5)
  aim.y += 2.5
}

// The first presented frame may arrive a quarter second after the simulation warned.
// Keep an inset around the hand for the body and horns, using the camera that will draw it.
export function frameEnemyEntry(camera: PerspectiveCamera, hand: Vector3, offset: Vector3) {
  offset.copy(hand).project(camera)
  offset.x = Math.max(-.6, Math.min(.6, offset.x))
  offset.y = Math.max(-.32, Math.min(.36, offset.y))
  return offset.unproject(camera).sub(hand)
}
