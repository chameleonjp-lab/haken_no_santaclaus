import * as T from 'three'
import { attackPose, ramp } from './motion-state'

// Sample the authored actions from the warning clock, including after a dropped frame.
export class KrampusMotion {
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
  }
  stop() {
    this.mixer.stopAllAction()
    this.current = undefined
  }
  dispose() {
    this.stop()
    this.mixer.uncacheRoot(this.mixer.getRoot())
  }
}
