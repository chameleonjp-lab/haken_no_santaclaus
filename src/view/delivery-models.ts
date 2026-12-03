import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { ReindeerType, Vec3 } from '../domain/types'
import motionUrl from 'virtual:human-motion-url'
import type { HumanMotion, HumanFrame } from './human-motion'
import {
  ReindeerMotion,
  broadAntlerGait,
  type DeerFrame,
} from './reindeer-motion'

let motionAttempts = 0
async function loadMotionModule(): Promise<typeof import('./human-motion')> {
  const url = new URL(motionUrl)
  // A failed module URL can stay rejected for the lifetime of the document.
  if (motionAttempts) url.searchParams.set('retry', String(motionAttempts))
  try {
    return await import(/* @vite-ignore */ url.href)
  } catch (error) {
    motionAttempts++
    throw error
  }
}

const loader = new GLTFLoader()
export const loadModel = (file: string) =>
  loader.loadAsync(new URL('models/' + file + '.glb', document.baseURI).href)

// All actors face the flight rig's +Z axis. The two side-authored deer face −X.
const rentals = {
  small: { file: 'reindeer-teal-harness', yaw: 0, scale: 0.75, clip: 'Trot' },
  medium: {
    file: 'reindeer-bell',
    yaw: Math.PI / 2,
    scale: 1.12,
    clip: 'Walk',
  },
  large: {
    file: 'broad-antler-reindeer',
    yaw: Math.PI / 2,
    scale: 1.21,
    clip: '',
  },
} as const

function part(root: T.Object3D, name: string) {
  const object = root.getObjectByName(name)
  if (!object) throw new Error('Missing model part: ' + name)
  return object
}

export function releaseObjects(root: T.Object3D) {
  const resources = new Set<{ dispose(): void }>()
  root.traverse((o) => {
    if (o instanceof T.SkinnedMesh) resources.add(o.skeleton)
    if (o instanceof T.InstancedMesh) resources.add(o)
    if (o instanceof T.Mesh || o instanceof T.Points || o instanceof T.Sprite) {
      if (!(o instanceof T.Sprite)) resources.add(o.geometry)
      for (const mat of Array.isArray(o.material) ? o.material : [o.material]) {
        resources.add(mat)
        for (const value of Object.values(mat))
          if (value instanceof T.Texture) resources.add(value)
      }
    }
  })
  for (const resource of resources) {
    resource.dispose()
    if (
      resource instanceof T.Texture &&
      typeof ImageBitmap !== 'undefined' &&
      resource.image instanceof ImageBitmap
    )
      resource.image.close()
  }
}

export class DeliveryModels {
  readonly rig = new T.Group()
  readonly player = new T.Group()
  readonly foreman = new T.Group()
  // Coordinates on the source cushion (the rider pelvis is .84 m above its root).
  readonly seatedOrigin = new T.Vector3(0, 0.21, 0.34)
  private harness = new T.Group()
  private boxes: T.Object3D[] = []
  private strap?: T.Object3D
  humans?: HumanMotion
  private centers: T.Vector3[] = []
  private movingBoxes: T.Object3D[] = []
  private reins: T.Mesh[] = []
  private hitch = new T.Vector3()
  private shoulder = new T.Vector3()
  private delta = new T.Vector3()
  private up = new T.Vector3(0, 1, 0)
  private seatSupport = new T.Vector3()
  private stock = new Map<ReindeerType, Promise<void>>()
  private deer = new Map<ReindeerType, ReindeerMotion>()
  private active?: ReindeerType
  private disposed = false

  constructor() {
    this.rig.add(this.harness)
    const rope = new T.CylinderGeometry(0.017, 0.022, 1, 6),
      leather = new T.MeshStandardMaterial({ color: 0xc18b54 })
    for (const side of ['L', 'R']) {
      const line = new T.Mesh(rope, leather)
      line.name = 'Rein_' + side
      this.reins.push(line)
      this.harness.add(line)
    }
  }

  async loadPeople() {
    await Promise.all([
      this.attach('delivery-courier', this.player),
      this.attach('santa', this.foreman),
    ])
  }

  async loadHumanMotion() {
    const { HumanMotion } = await loadMotionModule()
    if (!this.disposed) this.humans = new HumanMotion(this.player, this.foreman)
  }

  async loadSleigh() {
    await this.attach('delivery-sleigh', this.rig, (root) => {
        root.rotation.y = Math.PI / 2
        root.updateWorldMatrix(true, true)
        const bounds = new T.Box3()
        for (let column = 1; column <= 3; column++)
          for (let row = 1; row <= 2; row++) {
            const box = part(root, 'Parcel_' + row + '_' + column)
            this.boxes.push(box)
            const center = this.rig.worldToLocal(
              bounds.setFromObject(box, true).getCenter(new T.Vector3()),
            )
            this.centers.push(center)
            // The GLB bakes offsets into vertices. Rebase a shared-geometry copy
            // around its actual center so a departing gift keeps its wrapping.
            const copy = box.clone(true)
            const local = this.rig.matrixWorld
              .clone()
              .invert()
              .multiply(box.matrixWorld)
            local.decompose(copy.position, copy.quaternion, copy.scale)
            copy.position.sub(center)
            copy.name = 'Moving_' + box.name
            this.movingBoxes.push(copy)
          }
        this.strap = part(root, 'CargoStrapAndBuckles')
      })
  }

  private async attach(
    file: string,
    parent: T.Object3D,
    setup?: (root: T.Group) => void,
  ) {
    const { scene } = await loadModel(file)
    if (this.disposed) {
      releaseObjects(scene)
      return
    }
    parent.add(scene)
    setup?.(scene)
  }

  prepareRental(kind: ReindeerType): Promise<void> {
    const cached = this.stock.get(kind)
    if (cached) return cached
    const config = rentals[kind]
    const pending = loadModel(config.file)
      .then(({ scene, animations }) => {
        if (this.disposed) {
          releaseObjects(scene)
          return
        }
        scene.visible = false
        scene.position.z = 3.36
        scene.rotation.y = config.yaw
        scene.scale.setScalar(config.scale)
        const clip = config.clip
          ? T.AnimationClip.findByName(animations, config.clip)
          : broadAntlerGait(scene)
        if (!clip) {
          releaseObjects(scene)
          throw new Error('Missing gait: ' + config.file)
        }
        this.rig.add(scene)
        this.deer.set(kind, new ReindeerMotion(scene, kind, clip))
      })
      .catch((error) => {
        this.stock.delete(kind)
        throw error
      })
    this.stock.set(kind, pending)
    return pending
  }

  showRental(kind: ReindeerType) {
    if (kind === this.active) return
    const next = this.deer.get(kind)
    if (!next) return
    if (this.active) this.deer.get(this.active)!.root.visible = false
    next.root.visible = true
    this.active = kind
  }

  parkRental(kind: ReindeerType, time: number, towardCamera: number, celebrate = false) {
    this.showRental(kind)
    const animal = this.deer.get(kind)
    if (animal) animal.root.position.set(0, 0, 3.36)
    if (animal) animal.root.rotation.y = rentals[kind].yaw + towardCamera - this.rig.rotation.y
    if (animal) animal.update({ phase: 'summoned', progress: 1, time, home: false, strideTime: 0, lateral: 0, vertical: 0, alert: 0, accident: 0, watching: true, celebrate })
    this.syncReins()
    for (const box of this.boxes) box.visible = false
    if (this.strap) this.strap.visible = false
  }

  hidePackedBox(slot: number) {
    this.boxes[slot].visible = false
  }

  showMovingBox(slot: number, carrier: T.Object3D) {
    const box = this.movingBoxes[slot]
    if (box.parent !== carrier) {
      carrier.clear()
      carrier.add(box)
    }
  }

  cargoCenterAt(
    slot: number,
    position: Vec3,
    rotation: T.Quaternion,
    target: T.Vector3,
  ) {
    target.copy(this.centers[slot]).applyQuaternion(rotation)
    return target.set(
      target.x + position.x,
      target.y + position.y,
      target.z + position.z,
    )
  }
  cargoCenter(slot: number, target: T.Vector3) {
    return this.rig.localToWorld(target.copy(this.centers[slot]))
  }

  pose(human: HumanFrame, deer: DeerFrame, slots: readonly (string | null)[], leadYaw = 0) {
    const animal = this.active && this.deer.get(this.active)
    if (animal && this.rig.visible) {
      animal.root.position.y = 0
      animal.root.position.x = Math.sin(leadYaw) * 3.36
      animal.root.position.z = Math.cos(leadYaw) * 3.36
      animal.root.rotation.y = rentals[animal.kind].yaw + leadYaw
      animal.update(deer)
      this.syncReins()
    }
    this.rig.localToWorld(this.seatSupport.set(-0.34, 1.01, 0.55))
    this.humans?.pose(human, this.seatSupport)
    this.boxes.forEach((box, i) => {
      box.visible = deer.home ? i < 3 : !!slots[i]
    })
    if (this.strap) this.strap.visible = !deer.home && slots.every(Boolean)
  }

  deerShoulder(target: T.Vector3) {
    const animal = this.active && this.deer.get(this.active)
    return animal?.foreShoulder.getWorldPosition(target)
  }

  private syncReins() {
    const animal = this.active && this.deer.get(this.active)
    if (!animal) return
    for (const [i, line] of this.reins.entries()) {
      this.hitch.set(i === 0 ? -0.055 : 0.055, 0.66, 1.68)
      this.rig.worldToLocal(animal.shoulder(i, this.shoulder))
      this.delta.subVectors(this.shoulder, this.hitch)
      line.position.copy(this.hitch).lerp(this.shoulder, 0.5)
      line.scale.y = this.delta.length()
      line.quaternion.setFromUnitVectors(this.up, this.delta.normalize())
    }
  }

  dispose() {
    this.disposed = true
    for (const animal of this.deer.values()) animal.dispose()
    this.stock.clear()
    this.deer.clear()
  }
}
