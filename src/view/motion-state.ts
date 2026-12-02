import type {
  RunState,
  ReindeerType,
  Attack,
  DeliveryPose,
} from '../domain/types'

export const unit = (x: number) => Math.max(0, Math.min(1, x))
export function ramp(a: number, b: number, t: number) {
  const x = unit((t - a) / (b - a))
  return x * x * (3 - 2 * x)
}
export function pulse(t: number, peak: number, end: number) {
  return ramp(0, peak, t) * (1 - ramp(peak, end, t))
}

// A box keeps its slot until it leaves. Keep the origin for delivery and theft effects.
export class CargoSlots {
  readonly slots: (string | null)[] = Array(6).fill(null)
  private origins = new Map<string, number>()
  private run: string | null | undefined
  readonly newPickups: string[] = []
  latestPickup = -Infinity
  previousPickup = -Infinity

  origin(id: string) {
    return this.origins.get(id)
  }

  sync(s: RunState) {
    this.newPickups.length = 0
    if (s.runId !== this.run) {
      this.run = s.runId
      this.slots.fill(null)
      this.origins.clear()
      this.latestPickup = this.previousPickup = -Infinity
      // When recreating the scene in flight, recover even the holes in this sortie.
      if (s.currentSortie) {
        const cohort = new Set(s.currentSortie.parcelIds)
        const ids = Object.keys(s.parcels).filter((id) => cohort.has(id))
        ids.forEach((id, i) => this.origins.set(id, i))
      }
    }
    for (let i = 0; i < this.slots.length; i++) {
      const id = this.slots[i]
      if (id && s.parcels[id]?.phase !== 'carried') this.slots[i] = null
    }
    for (const id in s.parcels) {
      if (s.parcels[id].phase !== 'carried') continue
      let index = this.origins.get(id)
      if (index === undefined) {
        index = this.slots.indexOf(null)
        if (index < 0) continue
        this.origins.set(id, index)
        this.newPickups.push(id)
        this.previousPickup = this.latestPickup
        this.latestPickup =
          s.orders[s.parcels[id].orderId]?.pickedUpAt ?? -Infinity
      }
      this.slots[index] = id
    }
  }
}

export function attackPose(age: number, stolen: boolean) {
  age = Math.round(age * 1e6) / 1e6
  if (age < 0.16) return { clip: 'approach', fraction: unit(age / 0.16) }
  if (age < 0.3) return { clip: 'idle', fraction: unit((age - 0.16) / 2.4) }
  if (age < 1.5) return { clip: 'telegraph', fraction: unit((age - 0.3) / 1.2) }
  if (age < 2) return { clip: 'lunge', fraction: unit((age - 1.5) / 0.5) }
  if (stolen && age < 2.4)
    return { clip: 'steal', fraction: unit((age - 2) / 0.4) }
  const start = stolen ? 2.4 : 2
  return { clip: 'retreat', fraction: unit((age - start) / (3 - start)) }
}

// Sample every visible RAF, even when the home scene is rendered less frequently.
export class HomeClock {
  private last: number | undefined
  private elapsed = 0
  sample(wall: number, visible: boolean) {
    if (visible && this.last !== undefined)
      this.elapsed += Math.max(0, wall - this.last) / 1000
    this.last = visible ? wall : undefined
    return this.elapsed
  }
}
export function gaitTime(
  s: RunState,
  kind: ReindeerType,
  t: number,
  progress: number,
  endOfLoad: number,
) {
  const v = s.vehicle
  if (v.phase === 'boarding') return Math.max(0, progress - 0.38)
  if (v.phase !== 'flying' && v.phase !== 'landing') return t
  const depart = s.currentSortie?.departedAt ?? t
  const returning = v.phase === 'landing' || v.flight?.mode !== 'delivery'
  const slower =
    returning && Number.isFinite(endOfLoad)
      ? Math.max(0, t - Math.max(endOfLoad, depart)) *
        (kind === 'large' ? 0.1 : 0.15)
      : 0
  return t - depart + 0.62 - slower
}

// Transient presentation cues outlive WebGL context loss, but never the shift.
export class MotionCues {
  reading = false
  selected = false
  homeTime = 0
  acceptedAt = -Infinity
  wrongAt = -Infinity
  confirmedAt = -Infinity
  warning?: Readonly<Attack>
  deliveries = new Map<string, { pose: DeliveryPose; bank: number }>()
  reset() {
    this.reading = this.selected = false
    this.acceptedAt = this.wrongAt = this.confirmedAt = -Infinity
    this.warning = undefined
    this.deliveries.clear()
  }
}
export function leavingWithLastParcel(
  s: RunState,
  a: Readonly<Attack> | undefined | null,
) {
  const theft = s.thefts.at(-1),
    flight = s.vehicle.flight
  return (
    !!a &&
    !!theft &&
    theft.attackId === a.attackId &&
    s.now >= theft.at &&
    s.now < theft.at + 1 &&
    !!flight &&
    flight.mode !== 'delivery' &&
    (s.accidents.at(-1)?.at ?? -Infinity) < theft.at
  )
}

// The lead boot must reach the depot before the trailing leg straightens.
export function mountTravel(
  phase: RunState['vehicle']['phase'],
  progress: number,
) {
  return phase === 'landing'
    ? 1 - ramp(0.64, 0.82, progress)
    : ramp(0, 0.38, progress)
}
