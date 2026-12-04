import * as T from 'three'
import type { Vehicle } from '../domain/types'
import { pulse, ramp, mountTravel } from './motion-state'
import { PoseRig, marker, reach } from './pose-rig'

export interface HumanFrame {
  time: number
  seated: number
  phase: Vehicle['phase']
  progress: number
  read: number
  nod: number
  select: number
  pickupAge: number
  previousPickupAge: number
  lateral: number
  vertical: number
  deliveryAge?: number
  deliverySide?: number
  snatch?: number
  accident: number
  returning: boolean
  sightseeing: boolean
}
const digits = ['Thumb', 'Index', 'Middle', 'Ring', 'Little'] as const
const sides = ['L', 'R'] as const
const TAU = 2 * Math.PI
const boxHalfHeight = (0.55 * 0.85) / 2
export class HumanMotion {
  private rider: PoseRig
  private worker: PoseRig
  readonly labelTip: T.Object3D
  readonly palm: T.Object3D
  private workerPalms: T.Object3D[] = []
  private workerArms: T.Object3D[][] = []
  private supportArm: T.Object3D[]
  private aim = new T.Vector3()
  private second = new T.Vector3()
  private up = new T.Vector3(0, 1, 0)
  private across = new T.Vector3()
  private workerFacing = new T.Quaternion()
  readonly parcelCenter = new T.Vector3()
  readonly workCenter = new T.Vector3()
  constructor(
    courier: T.Object3D,
    private santa: T.Object3D,
  ) {
    this.rider = new PoseRig(courier)
    this.worker = new PoseRig(santa)
    this.labelTip = this.worker.bone('Index3_R')
    this.palm = marker(
      this.rider.bone('Forearm_R'),
      'CourierPalm',
      -0.015,
      -0.345,
      0.07,
    )
    // Lowest fully shin-weighted vertices, expressed relative to each shin pivot.
    marker(
      this.rider.bone('Shin_L'),
      'CourierSole_L',
      0.09351,
      -0.49852,
      0.09527,
    )
    marker(
      this.rider.bone('Shin_R'),
      'CourierSole_R',
      -0.00708,
      -0.49315,
      0.14689,
    )
    this.supportArm = ['Forearm_R', 'UpperArm_R'].map((n) => this.rider.bone(n))
    for (const side of sides) {
      this.workerPalms.push(
        marker(
          this.worker.bone('Hand_' + side),
          'WorkerPalm_' + side,
          0,
          -0.055,
          0.025,
        ),
      )
      this.workerArms.push(
        ['Forearm_', 'UpperArm_'].map((n) => this.worker.bone(n + side)),
      )
    }
  }
  portrait(time: number, handshake: boolean, quotaMet = true) {
    const r = this.rider, w = this.worker
    r.reset()
    w.reset()
    const beat = Math.sin(time * 3.4)
    const speaking = (1 + Math.sin(time * 1.25)) / 2
    w.turn('Chest', 3 + 2 * beat, 7 * speaking)
    w.turn('Head', -4 + 5 * beat * speaking, 9)
    w.turn('BeardTip', 4 * Math.sin(time * 3.4 - .18))
    r.turn('Head', 3 + 7 * beat * (1 - speaking), -10)
    r.turn('Chest', 2 + 3 * speaking)
    w.turn('UpperArm_L', -18 - 22 * speaking, 0, -12)
    w.turn('Forearm_L', -22 - 23 * speaking)
    if (!handshake) {
      w.turn('UpperArm_R', -28 - 20 * speaking, 0, 18)
      w.turn('Forearm_R', -35 - 18 * beat)
      r.turn('UpperArm_L', -15 - 20 * (1 - speaking))
      r.turn('Forearm_L', -24 - 15 * beat * (1 - speaking))
      return
    }
    if (!quotaMet) {
      r.turn('Chest', 13, -5)
      r.turn('Head', 22 + 2 * beat)
      r.turn('UpperArm_L', 8, 0, -5)
      r.turn('UpperArm_R', 8, 0, 5)
      w.turn('Head', 8 + 4 * beat)
      return
    }
    w.turn('UpperArm_R', -26)
    w.turn('Forearm_R', -42)
    r.turn('UpperArm_R', -26)
    r.turn('Forearm_R', -40)
    // Both right palms reach the same point in front of the two coats.
    this.santa.localToWorld(this.aim.set(0, 1.03 + .045 * beat, .37))
    for (let pass = 0; pass < 5; pass++) {
      reach(r, this.supportArm, this.palm, this.aim, 1)
      reach(w, this.workerArms[1], this.workerPalms[1], this.aim, 1)
    }
    for (const digit of digits)
      for (let joint = 1; joint <= 3; joint++)
        w.turn(digit + joint + '_R', digit === 'Thumb' ? -9 : -20)
  }

  private boardParcel(time: number, target: T.Vector3) {
    const cycle = time % 4.45,
      carry = ramp(0.65, 1.2, cycle),
      dispatch = ramp(3.6, 4.45, cycle)
    target.set(
      -0.42 + 0.55 * carry + 0.39 * dispatch,
      1.12 - 0.196 * carry + 0.1 * Math.sin(Math.PI * carry),
      0.31 + 0.18 * carry + 0.06 * dispatch,
    )
    return this.santa.localToWorld(target)
  }
  pose(f: HumanFrame, seatSupport?: T.Vector3) {
    const r = this.rider,
      w = this.worker,
      s = f.seated,
      age = f.pickupAge
    r.reset()
    w.reset()
    const hold = 1 - ramp(0.62, 0.85, age)
    // A second pickup starts from the previous reach instead of snapping the arm to rest.
    const previous =
      ramp(0, 0.22, f.previousPickupAge) *
      (1 - ramp(0.62, 0.85, f.previousPickupAge)) *
      (1 - ramp(0, 0.22, age))
    const hand = Math.max(previous, ramp(0, 0.22, age) * hold)
    const reading = f.read * (1 - hand) * (1 - s)
    const ground = 1 - s,
      lookAtDock =
        f.phase === 'summoned'
          ? 1
          : f.phase === 'summoning'
            ? ramp(0, 0.18, f.progress)
            : 0
    const turn = f.sightseeing ? 15 * Math.sin((TAU * f.time) / 3) : 0
    const step =
      f.phase === 'boarding'
        ? pulse(f.progress, 0.16, 0.38)
        : f.phase === 'landing'
          ? pulse(f.progress - 0.64, 0.18, 0.36)
          : 0
    // Idle gestures yield to the parcel handoff and to the boarding reach.
    const idle = Number(f.phase === 'warehouse') * ground * (1 - reading) * (1 - hand)
    const checkCuff = idle * pulse(f.time % 5.4, 0.7, 2.2)
    const scan = idle * pulse((f.time + 2.4) % 5.4, 0.85, 2.3)
    const reins = s * (0.5 + 0.5 * Math.sin(TAU * f.time / 2.1))
    r.turn('Chest', 4 * checkCuff, 12 * scan + 7 * s * f.lateral)
    r.turn('Head', 17 * checkCuff, 20 * scan + 6 * reins)
    r.turn('UpperArm_L', -32 * checkCuff - 13 * reins, 8 * checkCuff)
    r.turn('Forearm_L', -43 * checkCuff - 18 * reins - 16 * s * Math.abs(f.lateral))
    r.turn('UpperArm_R', -14 * scan, -10 * checkCuff)
    r.turn(
      'Chest',
      ground * (1.5 * Math.sin((TAU * f.time) / 2.4) + 4 * reading + 8 * hand) +
        s * (6 + f.vertical * (f.vertical > 0 ? 5 : 4) + 12 * f.accident),
      5 * lookAtDock,
      8 * f.lateral * s,
    )
    r.turn(
      'Head',
      16 * reading + 4 * f.nod + 7 * f.select + 8 * s * f.nod,
      12 * reading -
        15 * lookAtDock +
        turn +
        7 * s * f.nod,
      -3 * f.lateral * s,
    )
    r.turn('UpperArm_L', -20 * reading - 10 * s)
    r.turn('Forearm_L', -25 * reading - 9 * s)
    r.turn('UpperArm_R', -27 * s - 32 * hand, 0, -4 * hand)
    r.turn(
      'Forearm_R',
      -23 * s -
        45 * hand -
        12 * Math.abs(f.lateral) * s -
        15 * f.accident +
        5 * Number(f.returning) * s,
    )
    let supportWeight = f.phase === 'landing' ? mountTravel('landing', f.progress) : s
    if (f.phase === 'summoning') {
      // Signal the approaching driver, then lower the arm before climbing aboard.
      const wave = pulse(f.progress, .3, 1) * ground
      r.turn('Chest', -4 * wave, -16 * wave)
      r.turn('Head', -11 * wave, -18 * wave)
      r.turn('UpperArm_R', -58 * wave, 0, 42 * wave)
      r.turn('Forearm_R', -57 * wave, 0, -16 * wave * Math.sin(TAU * f.progress * 2))
    }
    if (f.phase === 'flying') {
      const brace = f.accident
      const snatch = (f.snatch ?? 0) * (1 - brace)
      const age = f.deliveryAge ?? Infinity
      const free = (1 - brace) * (1 - snatch)
      const gather = pulse(age, .12, .38) * free
      const cast = pulse(age - .10, .20, .62) * free
      const side = f.deliverySide ?? 1
      const steer = free * (1 - Math.max(gather, cast))
      const lateral = f.lateral * steer, climb = f.vertical * steer

      // The left hand holds the terminal. Release the right support grip for the parcel and theft gestures.
      supportWeight *= 1 - Math.max(gather, cast, snatch)
      r.turn('Chest', 8 * climb + 18 * brace - 14 * snatch,
        -17 * lateral + side * (16 * cast - 10 * gather) + 32 * snatch, 9 * lateral)
      const roofLook = side * 15 * pulse(age, .12, .72) * free
      r.turn('Head', -13 * climb + 14 * brace + 12 * cast, -20 * lateral + roofLook + 53 * snatch, -7 * brace)
      r.turn('UpperArm_L', -26 * climb - 34 * brace, 12 * lateral, -12 * lateral)
      r.turn('Forearm_L', -16 * lateral - 38 * brace)
      r.turn('UpperArm_R', 24 * gather - 58 * cast + 22 * snatch,
        side * 20 * cast + 15 * snatch, 18 * gather + 28 * snatch)
      r.turn('Forearm_R', -32 * gather + 28 * cast + 16 * snatch)
      r.turn('Thigh_L', 8 * brace, 0, -5 * brace)
      r.turn('Thigh_R', 8 * brace, 0, 5 * brace)
    }
    for (const side of sides) {
      const lead = side === 'L' ? 1 : 0.3
      const legSeat =
        f.phase !== 'landing'
          ? s
          : side === 'L'
            ? mountTravel('landing', f.progress)
            : 1 - ramp(0.82, 1, f.progress)
      const lift = f.phase === 'boarding' ? step * lead : 0
      r.turn('Thigh_' + side, -72 * legSeat - 28 * lift)
      r.turn('Shin_' + side, 76 * legSeat + 40 * lift)
    }
    if (seatSupport)
      reach(
        r,
        this.supportArm,
        this.palm,
        seatSupport,
        supportWeight,
      )

    if (!this.santa.visible) return
    const cycle = f.time % 4.45,
      work = 1 - hand
    const shelf = pulse(cycle, 0.65, 1.2) * work,
      fold = pulse(cycle - 1.2, 0.6, 1.6) * work,
      label = pulse(cycle - 2.8, 0.42, 0.8) * work
    const stamp = pulse(cycle - 2.88, 0.18, 0.55) * work
    const farewell = f.phase === 'boarding' ? pulse(f.progress, 0.3, 1) : 0
    w.turn('Chest', 8 * stamp, -15 * farewell)
    w.turn('Head', 12 * stamp, 25 * farewell)
    w.turn('UpperArm_L', -65 * farewell, 0, -24 * farewell)
    w.turn('Forearm_L', -42 * farewell, 0, 18 * farewell * Math.sin(TAU * f.progress * 3))
    w.turn('Hand_R', 20 * stamp)
    const press = Math.sin((Math.max(0, cycle - 1.2) * TAU) / 1.6) * fold
    const give = hold * ramp(0, 0.22, age),
      release = ramp(0.4, 0.56, age)
    w.turn('Pelvis', 0, 0, -2 * shelf)
    w.turn('Spine', 4 * fold + 3 * give)
    w.turn('Chest', 6 * fold + 6 * give, 12 * shelf)
    w.turn('Neck', 14 * label, 10 * shelf)
    w.turn('Head', 6 * label, 5 * shelf)
    for (const [i, side] of sides.entries()) {
      const sign = side === 'L' ? 1 : -1,
        active = side === 'R' ? 1 : 0.55
      w.turn('Clavicle_' + side, 0, 0, sign * (8 * shelf + 6 * give))
      w.turn(
        'UpperArm_' + side,
        -12 - 40 * shelf * active - 25 * fold - 32 * give,
        0,
        -sign * (18 + 8 * give),
      )
      w.turn(
        'Forearm_' + side,
        -29 - 29 * shelf - 12 * label - 10 * press * sign + 4 * give,
      )
      w.turn('Hand_' + side, 6 * label, 0, 12 * fold * sign)
      w.turn('Thigh_' + side, -shelf * (i ? 5 : 10))
      w.turn('Shin_' + side, shelf * (i ? 5 : 12))
      w.turn('Foot_' + side, -4 * shelf)
      w.turn('Toe_' + side, 5 * shelf * (1 - active))
      for (const digit of digits)
        for (let k = 1; k <= 3; k++) {
          const thumb = digit === 'Thumb',
            angle = (thumb ? [18, 20, 10] : [28, 38, 18])[k - 1]
          const grip =
            hold *
              (1 - ramp(0.4 + (k - 1) * 0.022, 0.51 + (k - 1) * 0.025, age)) +
            work *
              (0.18 +
                0.72 * shelf +
                0.58 * fold +
                label * (thumb || digit === 'Index' ? 0.75 : 0.15))
          w.turn(
            digit + k + '_' + side,
            -angle * grip * (thumb ? 0.4 : 1),
            thumb ? sign * angle * grip : 0,
            sign * angle * grip * (thumb ? 0.6 : 0.22),
          )
        }
    }
    const sway = (delay: number) =>
      Math.sin(((f.time - delay) * TAU) / 3.6) * work + give * (1 - release)
    w.turn('Beard', 4 * sway(0.06))
    w.turn('BeardTip', 6 * sway(0.1))
    for (const [i, name] of ['Hat', 'HatMid', 'HatTip', 'Pompom'].entries())
      w.turn(name, 0, 0, (i + 1) * 2 * sway(i * 0.04))
    this.boardParcel(f.time, this.workCenter)
    this.palm.getWorldPosition(this.aim).addScaledVector(this.up, boxHalfHeight)
    this.parcelCenter.copy(this.workCenter)
    if (age < 0.85) {
      // Reconstruct the exact start even if the first rendered frame was late.
      this.boardParcel(f.time - age, this.parcelCenter)
      this.parcelCenter.lerp(this.aim, ramp(0.05, 0.4, age))
    }
    if (age >= 0.4 && age < 0.85) {
      this.parcelCenter.copy(this.aim)
      // Lower the box onto the collection counter by the end of the handoff.
      this.second.copy(this.aim)
      this.second.y = 0.72 + boxHalfHeight
      this.parcelCenter.lerp(this.second, ramp(0.62, 0.85, age))
    }
    {
      this.santa.getWorldQuaternion(this.workerFacing)
      this.across.set(1, 0, 0).applyQuaternion(this.workerFacing)
      for (const [i, tip] of this.workerPalms.entries()) {
        const packing = work * (fold + label),
          grasp = hold * (1 - release)
        this.second
          .copy(hold > 0 ? this.parcelCenter : this.workCenter)
          .addScaledVector(
            this.across,
            (i === 0 ? 1 : -1) * (0.238 - packing * (0.09 + 0.06 * press)),
          )
          .addScaledVector(this.up, -0.085 + packing * 0.24)
        reach(
          w,
          this.workerArms[i],
          tip,
          this.second,
          Math.min(1, grasp + work * (0.6 * shelf + fold + label)) * (i === 0 ? 1 - farewell : 1),
        )
      }
    }
  }
}
