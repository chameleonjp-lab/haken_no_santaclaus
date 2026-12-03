import * as T from 'three'
import { PoseRig } from './pose-rig'
import { attackPose, pulse, ramp } from './motion-state'

// Sample the authored actions from the warning clock, including after a dropped frame.
export class KrampusMotion {
  private rim = { value: new T.Color(0xff202e) }
  private accents: PoseRig
  private mixer: T.AnimationMixer
  private actions = new Map<string, T.AnimationAction>()
  private current?: T.AnimationAction
  private strikePose: {
    bone: T.Object3D
    extended: T.Quaternion
    origin: T.Vector3
    sample: T.Quaternion
    sampledPosition: T.Vector3
    finger: boolean
  }[] = []
  readonly socket: T.Object3D
  readonly gripSocket: T.Vector3
  readonly strikeSocket: T.Vector3
  constructor(root: T.Object3D, clips: T.AnimationClip[]) {
    // Use the animated surface normal so the luminous edge follows fingers and limbs.
    const materials = new Set<T.MeshStandardMaterial>()
    root.traverse(node => {
      if (!(node instanceof T.Mesh)) return
      for (const material of Array.isArray(node.material) ? node.material : [node.material])
        if (material instanceof T.MeshStandardMaterial) materials.add(material)
    })
    for (const material of materials) {
      material.onBeforeCompile = shader => {
        shader.uniforms.threatRim = this.rim
        shader.fragmentShader = 'uniform vec3 threatRim;\n' + shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          'outgoingLight += 3.0 * threatRim * smoothstep(0.45, 0.94, 1.0 - abs(dot(normal, normalize(vViewPosition))));\n#include <opaque_fragment>',
        )
      }
    }
    this.accents = new PoseRig(root)
    this.mixer = new T.AnimationMixer(root)
    for (const clip of clips) {
      const a = this.mixer.clipAction(clip)
      a.setLoop(T.LoopOnce, 1)
      a.clampWhenFinished = true
      this.actions.set(clip.name, a)
    }
    this.socket = root.getObjectByName('GrabSocket_R')!
    this.sample('lunge', 1)
    this.strikeSocket = root.parent!.worldToLocal(
      this.socket.getWorldPosition(new T.Vector3()),
    )
    root.traverse((b) => {
      if (b instanceof T.Bone)
        this.strikePose.push({
          bone: b,
          extended: b.quaternion.clone(),
          origin: b.position.clone(),
          sample: b.quaternion.clone(),
          sampledPosition: b.position.clone(),
          finger: /^(Finger|Thumb).*_R$/.test(b.name),
        })
    })
    this.sample('steal', 0)
    this.gripSocket = root.parent!.worldToLocal(
      this.socket.getWorldPosition(new T.Vector3()),
    )
    this.stop()
  }
  private sample(name: string, fraction: number) {
    const action = this.actions.get(name)!
    if (action !== this.current) {
      this.current?.stop()
      action.reset().play()
      this.current = action
    }
    action.paused = true
    action.time = fraction * action.getClip().duration
    this.mixer.update(0)
  }
  pose(age: number, stolen: boolean) {
    this.accents.reset()
    for (const joint of this.strikePose) {
      joint.bone.quaternion.copy(joint.sample)
      joint.bone.position.copy(joint.sampledPosition)
    }
    const { clip, fraction } = attackPose(age, stolen)
    this.sample(clip, fraction)
    const missed = clip === 'retreat' && !stolen
    for (const joint of this.strikePose) {
      const { bone } = joint
      joint.sample.copy(bone.quaternion)
      joint.sampledPosition.copy(bone.position)
      if (!missed) continue
      const weight = joint.finger
        ? 1 - 0.23 * ramp(2.15, 2.6, age)
        : 1 - ramp(2.15, 2.3, age)
      bone.quaternion.slerp(joint.extended, weight)
      bone.position.lerp(joint.origin, weight)
    }
    const snarl = pulse(age - 0.18, 0.46, 1.28)
    const recoil = !stolen ? pulse(age - 2.15, 0.25, 0.82) : 0
    const stride = Math.sin(age * 10) * (1 - ramp(.85, 1.5, age))
    this.accents.turn('Thigh_L', 30 * stride)
    this.accents.turn('Thigh_R', -30 * stride)
    this.accents.turn('Shin_L', 22 * Math.max(0, stride))
    this.accents.turn('Shin_R', 22 * Math.max(0, -stride))
    this.accents.turn('UpperArm_R', -19 * stride)
    this.accents.turn('Chest', 0, 12 * stride)
    this.accents.turn('Jaw', 26 * snarl + 14 * recoil)
    this.accents.turn('Head', -9 * snarl, 18 * recoil)
    this.accents.turn('UpperArm_L', -22 * snarl, 0, -26 * recoil)
    this.accents.turn('Forearm_L', -19 * snarl - 24 * recoil)
    this.accents.turn('Sack', 0, 0, 10 * snarl - 13 * recoil)
  }
  setDanger(danger: boolean) {
    this.rim.value.setHex(danger ? 0xff172d : 0x2784ff)
  }
  stop() {
    this.accents.reset()
    this.mixer.stopAllAction()
    this.current = undefined
  }
  dispose() {
    this.stop()
    this.mixer.uncacheRoot(this.mixer.getRoot())
  }
}
