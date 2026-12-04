import * as T from 'three'
import type { ReindeerType, Vehicle } from '../domain/types'
import { PoseRig } from './pose-rig'
import { ramp, pulse } from './motion-state'

const tau = 2 * Math.PI,
  rad = Math.PI / 180
const zAxis = new T.Vector3(0, 0, 1),
  yAxis = new T.Vector3(0, 1, 0),
  xAxis = new T.Vector3(1, 0, 0)
// Broad antlers face -X. Negative Z rotation takes a downward leg forward.
export function broadAntlerGait(root: T.Object3D) {
  const tracks: T.QuaternionKeyframeTrack[] = []
  function track(
    name: string,
    axis: T.Vector3,
    phase: number,
    curve: readonly number[],
  ) {
    const bone = root.getObjectByName(name)!,
      times: number[] = [],
      values: number[] = []
    const q = new T.Quaternion()
    for (let i = 0; i <= 32; i++) {
      const t = i / 32,
        p = ((t + phase) % 1) * 4,
        k = Math.floor(p),
        a = curve[k],
        b = curve[(k + 1) % 4]
      q.setFromAxisAngle(
        axis,
        (a + (b - a) * ramp(0, 1, p - k)) * rad,
      ).premultiply(bone.quaternion)
      times.push(t)
      values.push(...q.toArray())
    }
    tracks.push(
      new T.QuaternionKeyframeTrack(name + '.quaternion', times, values),
    )
  }
  const legs: Record<string, number[]> = {
    ForeScapula: [-4, 0, 4, 0],
    ForeShoulder: [-16, 0, 16, 0],
    ForeElbow: [6, 3, 8, 18],
    ForeCarpus: [2, 0, 4, 15],
    ForeFetlock: [0, -4, 0, 5],
    ForeHoof: [12, 1, -32, -30],
    HindHip: [-15, 0, 15, 0],
    HindStifle: [12, 5, 10, 24],
    HindHock: [-8, -3, -8, -19],
    HindFetlock: [0, -3, 0, 6],
    HindHoof: [11, 1, -17, -3],
  }
  for (const [joint, curve] of Object.entries(legs))
    for (const side of ['L', 'R']) {
      const lead = joint.startsWith('Fore') ? side === 'L' : side === 'R'
      track(joint + '_' + side, zAxis, lead ? 0 : 0.5, curve)
    }
  for (const [i, name] of ['TailBase', 'TailMid', 'TailTip'].entries()) {
    const a = 3 + 2 * i
    track(name, yAxis, 1 - i * 0.04, [0, a, 0, -a])
  }
  track('Bell_Center', zAxis, 0.94, [0, 7, 0, -7])
  track('Bell_L', xAxis, 0.9, [0, 9, 0, -9])
  track('Bell_R', xAxis, 0.9, [0, -9, 0, 9])
  return new T.AnimationClip('FlightStride', 1, tracks)
}

const rigs = {
  small: {
    side: ['L', 'R'],
    shoulder: 'ForeShoulder',
    carpus: 'ForeCarpus',
    knee: 'HindStifle',
    hip: 'HindHip',
    neck: 'NeckBase',
    ear: 'Ear',
    ground: -0.007,
    bank: 7,
    fold: 8,
    crouch: 22,
    wait: 2,
    brace: 0.3,
    push: 0.55,
    land: 0.2,
  },
  medium: {
    side: ['L', 'R'],
    shoulder: 'Shoulder',
    carpus: 'Carpus',
    knee: 'Stifle',
    hip: 'Hip',
    neck: 'Neck',
    ear: 'Ear',
    ground: 0.00645,
    bank: 5,
    fold: 5,
    crouch: 18,
    wait: 2.4,
    brace: 0.28,
    push: 0.6,
    land: 0.24,
  },
  large: {
    side: ['_L', '_R'],
    shoulder: 'ForeShoulder',
    carpus: 'ForeCarpus',
    knee: 'HindStifle',
    hip: 'HindHip',
    neck: 'NeckBase',
    ear: 'Ear',
    ground: 0.01115,
    bank: 4,
    fold: 4,
    crouch: 25,
    wait: 3,
    brace: 0.2,
    push: 0.68,
    land: 0.28,
  },
} as const
export interface DeerFrame {
  time: number
  phase: Vehicle['phase']
  progress: number
  home: boolean
  watching?: boolean
  celebrate?: boolean
  strideTime: number
  lateral: number
  vertical: number
  accident: number
  alert: number
}
export class ReindeerMotion {
  readonly chest: T.Object3D
  readonly foreShoulder: T.Object3D
  private pose: PoseRig
  private mixer: T.AnimationMixer
  private gait: T.AnimationAction
  private shoulders: T.Vector3[] = []
  private readonly modelYaw: number
  constructor(
    readonly root: T.Group,
    readonly kind: ReindeerType,
    clip: T.AnimationClip,
  ) {
    this.modelYaw = root.rotation.y
    this.pose = new PoseRig(root)
    this.chest = this.pose.bone('Chest')
    const rigConfig = rigs[this.kind]
    this.foreShoulder = this.pose.bone(rigConfig.shoulder + rigConfig.side[0])
    this.mixer = new T.AnimationMixer(root)
    this.gait = this.mixer.clipAction(clip).play()
    root.updateWorldMatrix(true, true)
    const anchor = this.chest.getWorldPosition(new T.Vector3()),
      rig = root.parent!
    for (const side of [-1, 1]) {
      const local = rig.worldToLocal(anchor.clone())
      local.x += side * 0.23 * root.scale.x
      this.shoulders.push(this.chest.worldToLocal(rig.localToWorld(local)))
    }
  }
  shoulder(i: number, target: T.Vector3) {
    return this.chest.localToWorld(target.copy(this.shoulders[i]))
  }
  update(f: DeerFrame, heading = 0) {
    const c = rigs[this.kind],
      p = f.progress,
      sideFacing = this.kind !== 'small'
    const landing = f.phase === 'landing',
      boarding = f.phase === 'boarding',
      summoning = f.phase === 'summoning'
    let weight = Number(f.home || f.phase === 'flying')
    if (boarding) weight = ramp(0.38, c.push, p)
    if (landing) weight = 1 - ramp(0.64 - c.land, 0.64, p)
    if (summoning) weight = 1 - ramp(1 - c.land, 1, p)
    this.pose.reset()
    this.gait.setEffectiveWeight(weight)
    this.gait.time =
      (f.strideTime % 1) * this.gait.getClip().duration
    this.mixer.update(0)
    const impulse = boarding
      ? pulse(p - c.brace, 0.38 - c.brace, c.push - c.brace)
      : 0
    const settle = landing
      ? pulse(p - (0.64 - c.land), c.land, 0.25 + c.land)
      : 0
    const rest = 1 - weight,
      breath = Math.sin((tau * f.time) / c.wait),
      swing = Math.sin(tau * f.time)
    const hop = f.celebrate ? Math.max(0, Math.sin(f.time * 4)) ** 2 : 0
    // Pitch and bank in flight axes before applying the artist's model orientation.
    const steering = f.phase === 'flying' && !f.home
    const climb = steering ? f.vertical : 0, bank = steering ? f.lateral : 0
    this.root.rotation.set(-climb * 16 * rad, heading, bank * 8 * rad, 'YXZ')
    this.root.rotateY(this.modelYaw)
    this.root.position.y =
      c.ground * this.root.scale.y + .2 * climb + .38 * hop -
      impulse * (this.kind === 'large' ? 0.03 : 0.02)
    const turn = (name: string, pitch: number, yaw = 0, roll = 0) => {
      if (sideFacing) this.pose.turn(name, -roll, yaw, pitch)
      else this.pose.turn(name, pitch, yaw, roll)
    }
    const cycle = f.time % (2 * c.wait)
    const gesture = pulse(cycle, c.wait * 0.42, c.wait)
    const stride = Math.sin(tau * this.gait.time / this.gait.getClip().duration)
    // Each rental has a distinct waiting gesture and a visible accent in flight.
    if (this.kind === 'small') {
      turn('Head', -12 * gesture, 19 * Math.sin(tau * f.time / 3.2), 6 * gesture)
      turn('EarL', 0, 14 * gesture)
      turn('TailTip', 0, 13 * Math.sin(tau * f.time / 0.8))
    } else if (this.kind === 'medium') {
      turn(c.neck, 12 * gesture + 4 * weight * stride)
      turn('Head', 7 * gesture, -12 * gesture)
      turn('TailBase', 0, 10 * Math.sin(tau * f.time / 2.4))
    } else {
      turn(c.neck, -8 * gesture, 17 * Math.sin(tau * f.time / 5))
      turn('Head', -6 * gesture + 3 * weight * stride, 0, 6 * gesture)
      turn('TailBase', 0, -9 * Math.sin(tau * f.time / 2.8))
    }
    // The standing bind pose aligns the four soles. Keep the chest still on the ground.
    turn(
      'Chest',
      weight * 0.65 * breath - climb * 3,
      0,
      weight * f.lateral * c.bank,
    )
    turn(
      c.neck,
      rest * (2 * breath + 4 * f.alert) - 5 * settle - 6 * f.accident - 5 * climb,
    )
    turn(
      'Head',
      -3 * f.vertical + 3 * f.accident,
      0,
      -weight * f.lateral * (this.kind === 'small' ? 3 : 2),
    )
    for (const [i, side] of c.side.entries()) {
      const sign = i === 0 ? 1 : -1
      turn(
        c.ear + side,
        0,
        sign *
          (rest * (3 + 3 * Math.sin((tau * f.time) / c.wait + i)) +
            f.alert * (i === 0 ? 6 : 3)),
      )
      const knee =
        12 * hop + impulse * c.crouch +
        settle * (this.kind === 'large' ? 12 : 6) +
        f.accident * 9
      const fore = f.vertical * c.fold * weight + f.accident * 8
      const flexSign = sideFacing ? 1 : -1
      turn(c.hip + side, -flexSign * knee * 0.38)
      turn(c.knee + side, flexSign * knee)
      turn(c.shoulder + side, -flexSign * (fore + impulse * 7))
      turn(c.carpus + side, flexSign * (fore + impulse * 9))
    }
    if (this.kind === 'medium') {
      // The imported bell animation is already present. Limit the complete local swing.
      for (const [i, name] of [
        'ChestBell',
        'SideBellL',
        'SideBellR',
      ].entries()) {
        const bone = this.pose.bone(name)
        this.pose.save(bone)
        turn(
          name,
          (1 - weight) * settle * 5 + f.accident * 4,
          0,
          (i === 1 ? 1 : i === 2 ? -1 : 0) * f.lateral * 5,
        )
        const angle = 2 * Math.acos(Math.min(1, Math.abs(bone.quaternion.w)))
        if (angle > 12 * rad)
          bone.quaternion.slerp(identity, 1 - (12 * rad) / angle)
      }
    }
    if (f.watching) turn(c.neck, -4, 13 - 6 * Math.sin(tau * f.time / 5))
    if (this.kind === 'large')
      turn('TailTip', 0, f.lateral * 3 + f.accident * 3 * swing)
  }
  dispose() {
    this.mixer.stopAllAction()
    this.mixer.uncacheRoot(this.root)
  }
}
const identity = new T.Quaternion()
