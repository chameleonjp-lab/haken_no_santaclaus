import * as T from 'three'

const radians = Math.PI / 180
const euler = new T.Euler(),
  rotation = new T.Quaternion()

// Save the unmodified frame before applying an overlay. Restoring this sample
// also preserves constant tracks when AnimationMixer skips an unchanged value.
export class PoseRig {
  private joints = new Map<string, T.Object3D>()
  private clean = new Map<T.Object3D, T.Quaternion>()
  private touched = new Set<T.Object3D>()
  constructor(root: T.Object3D) {
    root.traverse((node) => {
      if (node instanceof T.Bone) {
        this.joints.set(node.name, node)
        this.clean.set(node, node.quaternion.clone())
      }
    })
  }
  bone(name: string) {
    const bone = this.joints.get(name)
    if (!bone) throw new Error('Missing motion joint: ' + name)
    return bone
  }
  reset() {
    for (const bone of this.touched) bone.quaternion.copy(this.clean.get(bone)!)
    this.touched.clear()
  }
  save(bone: T.Object3D) {
    if (this.touched.has(bone)) return
    this.clean.get(bone)!.copy(bone.quaternion)
    this.touched.add(bone)
  }
  turn(name: string, x = 0, y = 0, z = 0) {
    const bone = this.bone(name)
    this.save(bone)
    rotation.setFromEuler(euler.set(x * radians, y * radians, z * radians))
    bone.quaternion.multiply(rotation)
  }
}
export function marker(
  parent: T.Object3D,
  name: string,
  x: number,
  y: number,
  z: number,
) {
  const point = new T.Object3D()
  point.name = name
  point.position.set(x, y, z)
  parent.add(point)
  return point
}

const pivot = new T.Vector3(),
  current = new T.Vector3(),
  wanted = new T.Vector3()
const parentQ = new T.Quaternion(),
  delta = new T.Quaternion(),
  result = new T.Quaternion()
// Rotate around real pivots. A rigid end marker can be used on a hand without a wrist bone.
export function reach(
  rig: PoseRig,
  chain: T.Object3D[],
  tip: T.Object3D,
  target: T.Vector3,
  weight: number,
) {
  if (weight <= 0) return
  for (let pass = 0; pass < 3; pass++)
    for (const bone of chain) {
      bone.getWorldPosition(pivot)
      tip.getWorldPosition(current).sub(pivot)
      wanted.copy(target).sub(pivot)
      if (current.lengthSq() < 1e-8 || wanted.lengthSq() < 1e-8) continue
      bone.parent!.getWorldQuaternion(parentQ).invert()
      current.normalize().applyQuaternion(parentQ)
      wanted.normalize().applyQuaternion(parentQ)
      delta.setFromUnitVectors(current, wanted)
      result.copy(bone.quaternion).premultiply(delta)
      rig.save(bone)
      bone.quaternion.rotateTowards(
        result,
        weight * Math.min(0.26, bone.quaternion.angleTo(result)),
      )
    }
}
