import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { ReindeerType } from '../domain/types'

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

// The broad-antler rig has no supplied clip. Move diagonal pairs around the
// model's local Z axis, using the actual shoulder, elbow, hip and hock pivots.
function broadAntlerGait(root: T.Object3D) {
  const tracks: T.QuaternionKeyframeTrack[] = []
  for (const [joint, amplitude, phase] of [
    ['ForeShoulder', 0.3, 0],
    ['ForeElbow', 0.23, 0.6],
    ['HindHip', -0.32, 0],
    ['HindHock', -0.24, 0.6],
  ] as const) {
    for (const side of ['L', 'R']) {
      const bone = part(root, joint + '_' + side)
      const times = Array.from({ length: 17 }, (_, i) => i / 16)
      const values = times.flatMap((t) => {
        const angle =
          amplitude *
          Math.sin(2 * Math.PI * t + phase + (side === 'L' ? 0 : Math.PI))
        const swing = new T.Quaternion().setFromAxisAngle(
          new T.Vector3(0, 0, 1),
          angle,
        )
        return bone.quaternion.clone().multiply(swing).toArray()
      })
      tracks.push(
        new T.QuaternionKeyframeTrack(bone.name + '.quaternion', times, values),
      )
    }
  }
  return new T.AnimationClip('FlightStride', 1, tracks)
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
  private seatJoints: { joint: T.Object3D; angle: number }[] = []
  private packingArms: T.Object3D[] = []
  private stock = new Map<ReindeerType, Promise<void>>()
  private deer = new Map<
    ReindeerType,
    { root: T.Group; mixer: T.AnimationMixer }
  >()
  private active?: ReindeerType
  private disposed = false

  constructor() {
    this.rig.add(this.harness)
  }

  async loadPeopleAndSleigh() {
    await Promise.all([
      this.attach('delivery-sleigh', this.rig, (root) => {
        root.rotation.y = Math.PI / 2
        for (let column = 1; column <= 3; column++)
          for (let row = 1; row <= 2; row++)
            this.boxes.push(part(root, 'Parcel_' + row + '_' + column))
        this.strap = part(root, 'CargoStrapAndBuckles')
      }),
      this.attach('delivery-courier', this.player, (root) => {
        for (const side of ['L', 'R']) {
          this.seatJoints.push(
            { joint: part(root, 'Thigh_' + side), angle: -1.26 },
            { joint: part(root, 'Shin_' + side), angle: 1.32 },
          )
        }
        this.seatJoints.push(
          { joint: part(root, 'UpperArm_R'), angle: -0.47 },
          { joint: part(root, 'Forearm_R'), angle: -0.4 },
        )
      }),
      this.attach('santa', this.foreman, (root) => {
        for (const side of ['L', 'R']) {
          const upper = part(root, 'UpperArm_' + side)
          upper.rotation.x = -0.52
          upper.rotation.z = side === 'L' ? -0.36 : 0.36
          this.packingArms.push(part(root, 'Forearm_' + side))
        }
      }),
    ])
  }

  private async attach(
    file: string,
    parent: T.Object3D,
    setup: (root: T.Group) => void,
  ) {
    const { scene } = await loadModel(file)
    if (this.disposed) {
      releaseObjects(scene)
      return
    }
    parent.add(scene)
    setup(scene)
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
        const mixer = new T.AnimationMixer(scene)
        mixer.clipAction(clip).play()
        this.deer.set(kind, { root: scene, mixer })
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
    // The sleigh's tow ring is centred 1.68 m ahead of its origin.
    const chest = part(next.root, 'Chest')
    next.root.updateWorldMatrix(true, true)
    const anchor = this.rig.worldToLocal(
      chest.getWorldPosition(new T.Vector3()),
    )
    releaseObjects(this.harness)
    this.harness.clear()
    for (const side of [-1, 1]) {
      const hitch = new T.Vector3(side * 0.055, 0.66, 1.68)
      const shoulder = new T.Vector3(
        anchor.x + side * 0.23 * rentals[kind].scale,
        anchor.y,
        anchor.z,
      )
      const delta = shoulder.clone().sub(hitch)
      const line = new T.Mesh(
        new T.CylinderGeometry(0.017, 0.022, delta.length(), 6),
        new T.MeshStandardMaterial({ color: 0xc18b54 }),
      )
      line.position.copy(hitch).lerp(shoulder, 0.5)
      line.quaternion.setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        delta.normalize(),
      )
      this.harness.add(line)
    }
  }

  pose(time: number, airborne: boolean, seated: number, packed: number) {
    if (this.active && this.rig.visible) {
      const animal = this.deer.get(this.active)!
      animal.mixer.setTime(airborne ? time : 0)
      animal.root.position.y = airborne ? 0.035 * Math.sin(time * 5) : 0
    }
    for (const { joint, angle } of this.seatJoints)
      joint.rotation.x = angle * seated
    for (const arm of this.packingArms)
      arm.rotation.x = -0.8 - 0.12 * Math.sin(time * 2)
    this.boxes.forEach((box, i) => {
      box.visible = i < packed
    })
    // The fixed strap in the art spans both rows of three full-size parcels.
    if (this.strap) this.strap.visible = packed === this.boxes.length
  }

  dispose() {
    this.disposed = true
    for (const { root, mixer } of this.deer.values()) {
      mixer.stopAllAction()
      mixer.uncacheRoot(root)
    }
    this.stock.clear()
    this.deer.clear()
  }
}
