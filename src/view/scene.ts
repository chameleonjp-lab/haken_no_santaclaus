import { nextThreat, onAttackCourse, projectedStrikePosition } from '../domain/simulation'
import { BLOCKS } from '../content/town'
import { ATTACK_SPEED, DANGER_RADIUS } from '../domain/rules'
import * as T from 'three'
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js'
import {
  CargoSlots,
  pulse,
  ramp,
  gaitTime,
  mountTravel,
  MotionCues,
} from './motion-state'
import { KrampusMotion } from './krampus-motion'
import { DeliveryModels, loadModel, releaseObjects } from './delivery-models'
import { Pieces, crowdLimb, crowdSanta, crowdSleigh, house, parcel, pine } from './models'
import {
  HOUSES,
  OBSTACLES,
  type RunState,
  type Attack,
  type ReindeerType,
} from '../domain/game'

type FoeActor = {
  root: T.Group
  motion: KrampusMotion
  gift: T.Group
  attack?: Attack
  contact: T.Vector3
}

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
function skyMap() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 512
  const ctx = c.getContext('2d')!
  const g = ctx.createLinearGradient(0, 0, 0, 512)
  g.addColorStop(0, '#050b20')
  g.addColorStop(0.35, '#111c3e')
  g.addColorStop(0.5, '#2d3858')
  g.addColorStop(0.58, '#344160')
  g.addColorStop(1, '#233651')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 1024, 512)
  let seed = 78487
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 1450; i++) {
    const x = rand() * 1024,
      y = rand() * 242,
      r = rand()
    ctx.fillStyle = 'rgba(255,247,219,' + (0.3 + 0.7 * rand()) + ')'
    ctx.beginPath()
    ctx.arc(x, y, 0.2 + r * r * 0.67, 0, Math.PI * 2)
    ctx.fill()
  }
  for (let i = 0; i < 310; i++) {
    const x = i * 3.33,
      y = 147 + 22 * Math.sin(i / 44) + 12 * Math.cos(i / 19)
    const glow = ctx.createLinearGradient(0, y - 69, 0, y + 12)
    glow.addColorStop(0, '#5daa9400')
    glow.addColorStop(0.88, '#64cdaa1f')
    glow.addColorStop(1, '#71cfa800')
    ctx.fillStyle = glow
    ctx.fillRect(x, y - 69, 3.5, 81)
  }
  // Soft halo and a small bright lunar disc above the mountain silhouette.
  const mx = 135,
    my = 214,
    halo = ctx.createRadialGradient(mx, my, 2, mx, my, 24)
  halo.addColorStop(0, 'rgba(252,223,168,.58)')
  halo.addColorStop(0.35, 'rgba(206,210,241,.14)')
  halo.addColorStop(1, 'rgba(180,204,240,0)')
  ctx.fillStyle = halo
  ctx.fillRect(mx - 24, my - 24, 48, 48)
  ctx.fillStyle = '#ffedc8'
  ctx.beginPath()
  ctx.arc(mx, my, 4.7, 0, Math.PI * 2)
  ctx.fill()
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.mapping = T.EquirectangularReflectionMapping
  return t
}
function town() {
  const p = new Pieces()
  p.put('box', '#8998bb', 0, -0.85, 0, 1100, 1.65, 1100)
  const colors = [
    '#ab6559',
    '#b48d65',
    '#4f7981',
    '#b09870',
    '#865a5a',
    '#63948e',
  ]
  const district = new T.Group()
  const matrix = new T.Matrix4()
  for (const [index, block] of BLOCKS.entries()) {
    const prototype = new Pieces()
    house(prototype, 0, 0, 8, 6.2, colors[index % colors.length])
    const mesh = prototype.mesh()
    const houses = HOUSES.filter(h => h.block === block.id)
    const roofs = new T.InstancedMesh(mesh.geometry, mesh.material, houses.length)
    houses.forEach((h, i) => roofs.setMatrixAt(i, matrix.makeTranslation(h.x, 0, h.z)))
    roofs.computeBoundingSphere()
    district.add(roofs)
  }
  OBSTACLES.forEach((b, i) => {
    p.put('box', '#6e7883', b.x, 10, b.z, 12, 20, 12).put(
      'box',
      '#d6e8e3',
      b.x,
      20.1,
      b.z,
      12.3,
      0.2,
      12.3,
    )
    for (let j = 0; j < 3; j++)
      for (const side of [-1, 1])
        p.put(
          'box',
          '#ffc46e',
          b.x + side * 2.6,
          3 + j * 5,
          b.z + 6.02,
          2,
          2,
          0.14,
        )
    if (i === 3) p.put('box', '#ae685a', b.x, 20.9, b.z, 2, 1.6, 2)
  })
  house(p, 0, 0, 22, 8, '#a84a40')
  // Post-office porch, sign, striped pillars and lanterns.
  p.put('box', '#694540', 0, 4.8, 11.2, 14, 0.45, 5).put(
    'box',
    '#e3d0a1',
    0,
    4.98,
    11.2,
    14.15,
    0.12,
    5.15,
  )
  for (const x of [-6.3, 6.3]) {
    p.put('tube', '#eee5d5', x, 2.3, 13, 0.21, 4.6, 0.21)
    for (let i = 0; i < 7; i++)
      p.put('tube', '#aa393a', x, 0.5 + i * 0.57, 13, 0.217, 0.24, 0.217)
    p.put('ball', '#ffc878', x, 3.82, 12.6, 0.33, 0.52, 0.33)
  }
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 5; j++)
      parcel(p, -5.8 + i * 0.82, 0.39, 11 + j * 0.74, 0.7, colors[(i + j) % 6])
  // Stock shelves, wrapping benches, paper rolls, address slips and the dispatch counter.
  for (let k = 0; k < 3; k++) {
    const x = -5.5 + k * 4.5
    for (const side of [-1, 1])
      p.put('box', '#684841', x + side * 1.35, 1.4, 9.65, 0.12, 2.8, 0.45)
    for (let shelf = 0; shelf < 3; shelf++) {
      p.put('box', '#9d6249', x, 0.5 + shelf * 0.85, 9.65, 2.8, 0.12, 0.75)
      for (let j = 0; j < 3; j++)
        parcel(
          p,
          x - 1 + j,
          0.76 + shelf * 0.85,
          9.65,
          0.42,
          colors[(k + shelf + j) % 6],
        )
    }
    p.put('box', '#ab785c', x, 0.9, 11.15, 2.8, 0.18, 1)
    for (const side of [-1, 1])
      p.put('box', '#624641', x + side, 0.4, 11.15, 0.15, 0.8, 0.55)
    p.put(
      'tube',
      '#ae3741',
      x - 0.8,
      1.13,
      11.18,
      0.15,
      0.7,
      0.15,
      0,
      0,
      Math.PI / 2,
    )
    p.put('box', '#efe3c5', x + 0.8, 1.02, 11.28, 0.38, 0.035, 0.27)
  }
  // Counter at the actual reach of the courier's rigid right glove.
  p.put('box', '#946245', 0.29, 0.67, 16.52, 1.52, 0.1, 0.77)
  p.put('box', '#b77c52', -0.12, 0.865, 16.35, 0.52, 0.1, 0.46)
  for (const x of [-0.3, 0.88])
    p.put('box', '#694535', x, 0.31, 16.52, 0.12, 0.62, 0.56)
  for (let i = 0; i < 130; i++) {
    const a = i * 2.39996,
      r = 254 + ((i * 17) % 55),
      x = Math.sin(a) * r,
      z = Math.cos(a) * r
    const w = 4 + (i % 6),
      h = 6 + ((i * 7) % 19)
    p.put(
      'box',
      i % 3 === 0 ? '#273047' : '#344059',
      x,
      h / 2,
      z,
      w,
      h,
      w * 0.85,
    )
    if (i % 3 !== 0)
      p.put('pine', '#3e4d69', x, h + 1.9, z, w * 0.8, 4, w * 0.8)
    for (let y = 2; y < h - 1; y += 4) {
      p.put('box', '#ffd289', x + w * 0.505, y, z, w * 0.02, 0.65, 1.2)
      p.put('box', '#ffc46e', x, y, z - w * 0.43, 1, 0.8, 0.12)
    }
  }
  const putTree = (x: number, z: number, height: number) => {
    if (HOUSES.every(h => Math.abs(h.x - x) > 7 || Math.abs(h.z - z) > 7))
      pine(p, x, 0, z, height)
  }
  for (let i = 0; i < 24; i++) {
    const a = i * 2.39996,
      r = 35 + (i % 7) * 5
    putTree(Math.sin(a) * r, Math.cos(a) * r, 5 + (i % 5))
  }
  for (let i = 0; i < 150; i++) {
    const a = i * 2.39996,
      r = 65 + ((i * 47) % 255)
    putTree(Math.sin(a) * r, Math.cos(a) * r, 3 + (i % 8))
  }
  for (let i = 0; i < 52; i++) {
    const a = (i * 2 * Math.PI) / 52,
      r = 375 + (i % 5) * 6,
      h = 28 + ((i * 19) % 72)
    p.put(
      'pine',
      '#263852',
      r * Math.cos(a),
      h / 2 - 2,
      r * Math.sin(a),
      54,
      h,
      54,
      0,
      i,
    )
    p.put(
      'pine',
      '#6c7797',
      r * Math.cos(a),
      h * 0.8 - 2,
      r * Math.sin(a),
      22,
      h * 0.4,
      22,
      0,
      i,
    )
  }
  district.add(p.mesh())
  return district
}

const clamp01 = (n: number) => Math.max(0, Math.min(1, n))
const smooth = (n: number) => {
  const x = clamp01(n)
  return x * x * (3 - 2 * x)
}
function giftMesh(size: number, color: string) {
  const p = new Pieces()
  parcel(p, 0, 0, 0, size, color)
  return p.mesh()
}
function portraitDecorations() {
  const p = new Pieces()
  // Lit firs and a garland frame the depot entrance and the two portrait scenes.
  for (const side of [-1, 1]) {
    const x = side * 3.15, z = 22.2
    pine(p, x, 0, z, 3.65)
    for (let i = 0; i < 23; i++) {
      const y = .6 + .118 * i, a = i * 1.04, radius = (3.6 - y) * .28
      p.put('ball', i % 3 ? '#ffe3a1' : '#bd263e', x + radius * Math.cos(a), y, z + radius * Math.sin(a), .082, .092, .082)
    }
    parcel(p, x - .35, .22, z + .75, .45, '#9f2336')
    parcel(p, x + .15, .15, z + .95, .3, '#347452')
  }
  for (let i = 0; i <= 34; i++) {
    const x = (i - 17) * .16, y = 3.32 - .45 * Math.cos(x * .55)
    p.put('ball', '#215e44', x, y, 21.8, .17, .13, .11)
    if (i % 2 === 0) p.put('ball', i % 4 ? '#ffc878' : '#aa253a', x, y - .11, 21.91, .055, .07, .055)
  }
  const display = p.mesh()
  display.visible = false
  return display
}

function portraitShadows() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const ctx = canvas.getContext('2d')!
  const shade = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  shade.addColorStop(0, '#1a1524aa')
  shade.addColorStop(.52, '#21203265')
  shade.addColorStop(1, '#27263700')
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, 64, 64)
  const material = new T.MeshBasicMaterial({ map: new T.CanvasTexture(canvas), transparent: true, depthWrite: false })
  const shadow = new T.Mesh(new T.PlaneGeometry(1, 1), material)
  shadow.rotation.x = -Math.PI / 2
  const group = new T.Group()
  group.add(shadow, shadow.clone(), shadow.clone(), shadow.clone())
  group.visible = false
  return group
}

function housePlate() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 128
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  const sprite = new T.Sprite(
    new T.SpriteMaterial({
      map: texture,
      depthWrite: false,
      transparent: true,
    }),
  )
  sprite.scale.set(4, 2, 1)
  return {
    sprite,
    update(id: string) {
      const ctx = canvas.getContext('2d')!
      ctx.clearRect(0, 0, 256, 128)
      ctx.fillStyle = '#24253d'
      ctx.fillRect(9, 8, 238, 112)
      ctx.strokeStyle = '#ffda82'
      ctx.lineWidth = 6
      ctx.strokeRect(11, 10, 234, 108)
      ctx.fillStyle = '#fff6cd'
      ctx.font = 'bold 90px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(id, 128, 68)
      texture.needsUpdate = true
    },
  }
}
export type WorkshopSound = 'wrap' | 'stamp' | 'stow'
export class NightScene {
  renderer: T.WebGLRenderer
  private scene = new T.Scene()
  private camera = new T.PerspectiveCamera(55, 1, 0.12, 820)
  readonly cast = new DeliveryModels()
  private player = this.cast.player
  private seat = V()
  private groundRotation = new T.Quaternion().setFromAxisAngle(
    V(0, 1, 0),
    Math.PI,
  )
  private crowd: T.InstancedMesh
  private dummy = new T.Object3D()
  private arms: T.InstancedMesh
  private legs: T.InstancedMesh
  private limb = new T.Object3D()
  private limbWorld = new T.Matrix4()
  private crowdSled: T.InstancedMesh
  private marker = new T.Mesh(
    new T.TorusGeometry(5.2, 0.11, 8, 48),
    new T.MeshBasicMaterial({ color: 0xffd782 }),
  )
  private glitter: T.Points
  private foes: FoeActor[] = []
  private foeAcross = V()
  private socketOffset = V()
  private parcelTilt = new T.Euler()
  private parcelRotation = new T.Quaternion()
  private neutralRotation = new T.Quaternion()
  private visualAt = 0
  private lastRun = ''
  private readyFrame = true
  private observer: ResizeObserver
  private forward = V(0, 0, 1)
  private right = V()
  private eye = V()
  private aim = V()
  private dangerWorld = V()
  private foeDirection = V()
  private takeoffDirection = V()
  private lastHome: boolean | undefined
  private keyLight = new T.PointLight(0xffdbad, 68, 16, 2)
  private plate = housePlate()
  private targetId = ''
  private playerMarker = new T.Mesh(
    new T.RingGeometry(0.62, 0.70, 36),
    new T.MeshBasicMaterial({ color: 0x81f9e6, side: T.DoubleSide }),
  )
  private dangerRing = new T.Mesh(
    new T.TorusGeometry(DANGER_RADIUS, 0.055, 6, 60),
    new T.MeshBasicMaterial({
      color: 0xff884e,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    }),
  )
  private dangerFill = new T.Mesh(
    new T.SphereGeometry(DANGER_RADIUS, 24, 16),
    new T.MeshBasicMaterial({
      color: 0xff582f,
      transparent: true,
      opacity: 0.15,
      side: T.DoubleSide,
      depthWrite: false,
    }),
  )
  private courseDot = new T.Mesh(
    new T.SphereGeometry(0.19, 12, 8),
    new T.MeshBasicMaterial({ color: 0xffffff, depthTest: false }),
  )
  private workBoxes: T.InstancedMesh
  private distantGifts: T.InstancedMesh
  private pickupGift = giftMesh(0.55, '#268b76')
  private heldGift = giftMesh(0.48, '#268b76')
  private addressSlip = new T.Mesh(
    new T.BoxGeometry(0.14, 0.008, 0.085),
    new T.MeshStandardMaterial({ color: 0xfff2cb }),
  )
  private flaps = [-1, 1].map((side) => {
    const hinge = new T.Group(),
      paper = new T.Mesh(
        new T.BoxGeometry(0.236, 0.008, 0.37),
        new T.MeshStandardMaterial({ color: 0x539c85 }),
      )
    paper.position.x = -side * 0.118
    hinge.position.set(side * 0.234, 0.209, 0)
    hinge.add(paper)
    return hinge
  })
  private cargo = new CargoSlots()
  private beltGifts = Array.from({ length: 6 }, (_, slot) => ({
    mesh: giftMesh(0.48, '#268b76'),
    start: V(),
    at: -Infinity,
    slot,
  }))
  private activePickup = ''
  private flightDistance = 0
  private workTime = -Infinity
  private lateral = 0
  private vertical = 0
  private sledYaw = 0
  private lastVertical = 0
  private reading = 0
  private selected = 0
  private lookDir = V()
  private receiptIndex = 0
  private deliveries = Array.from({ length: 6 }, () => ({
    gift: new T.Group(),
    windows: new T.Mesh(
      new T.BoxGeometry(1.72, 1.64, 0.18),
      new T.MeshBasicMaterial({
        color: 0xffd37e,
        transparent: true,
        depthWrite: false,
      }),
    ),
    flash: new T.Mesh(
      new T.RingGeometry(0.75, 1, 42),
      new T.MeshBasicMaterial({
        color: 0xffdc87,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    ),
    from: V(),
    rotation: new T.Quaternion(),
    to: V(),
    at: -100,
  }))
  private nextDelivery = 0
  private cameraAim = V()
  private lastSize = ''
  private workLow = false
  private warehousePose = V(0, 0, 17)
  private constructor(private canvas: HTMLCanvasElement) {
    this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    })
    this.renderer.outputColorSpace = T.SRGBColorSpace
    this.scene.background = skyMap()
    this.scene.fog = new T.FogExp2(0x202c4d, 0.0032)
    this.scene.add(new T.HemisphereLight(0xaabfeb, 0x292946, 0.7))
    const moon = new T.DirectionalLight(0xc5d5ff, 0.86)
    moon.position.set(-75, 90, 40)
    this.scene.add(
      moon,
      town(),
      this.cast.rig,
      this.shadows,
      this.holidayDisplay,
      this.player,
      this.cast.foreman,
      this.marker,
    )
    this.scene.add(
      this.keyLight,
      this.plate.sprite,
      this.dangerRing,
      this.pickupGift,
    )
    this.heldGift.name = 'PackingParcel'
    this.pickupGift.name = 'HandoffParcel'
    this.addressSlip.name = 'AddressSlip'
    this.heldGift.add(...this.flaps)
    this.scene.add(this.heldGift, this.addressSlip)
    for (const b of this.beltGifts) {
      b.mesh.visible = false
      this.scene.add(b.mesh)
    }
    this.playerMarker.rotation.x = -Math.PI / 2
    this.scene.add(this.playerMarker)
    this.dangerRing.add(this.dangerFill, this.courseDot)
    this.courseDot.renderOrder = 3
    for (const d of this.deliveries) {
      this.scene.add(d.gift, d.flash, d.windows)
      d.flash.rotation.x = -Math.PI / 2
    }
    this.marker.rotation.x = Math.PI / 2
    const worker = crowdSanta()
    this.crowd = new T.InstancedMesh(worker.geometry, worker.material, 36)
    this.crowd.frustumCulled = false
    this.scene.add(this.crowd)
    const limbs = (arm: boolean) => {
      const part = crowdLimb(arm)
      const batch = new T.InstancedMesh(part.geometry, part.material, 72)
      batch.frustumCulled = false
      this.scene.add(batch)
      return batch
    }
    this.arms = limbs(true)
    this.legs = limbs(false)
    const sledPiece = crowdSleigh()
    this.crowdSled = new T.InstancedMesh(
      sledPiece.geometry,
      sledPiece.material,
      24,
    )
    this.crowdSled.frustumCulled = false
    this.scene.add(this.crowdSled)
    const box = giftMesh(0.51, '#af4547')
    this.workBoxes = new T.InstancedMesh(box.geometry, box.material, 12)
    this.distantGifts = new T.InstancedMesh(box.geometry, box.material, 24)
    this.workBoxes.frustumCulled = this.distantGifts.frustumCulled = false
    this.scene.add(this.workBoxes, this.distantGifts)
    const stars = new Float32Array(420 * 3)
    for (let i = 0; i < 420; i++) {
      stars[i * 3] = ((i * 73.31) % 47) - 23.5
      stars[i * 3 + 1] = (i * 34.19) % 26
      stars[i * 3 + 2] = ((i * 47.7) % 49) - 24.5
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(stars, 3))
    this.glitter = new T.Points(
      g,
      new T.PointsMaterial({
        color: 0xfff1d3,
        size: 0.062,
        transparent: true,
        opacity: 0.78,
      }),
    )
    this.scene.add(this.glitter)
    this.observer = new ResizeObserver(() => this.resize())
    this.observer.observe(canvas)
    this.resize()
  }
  static async load(c: HTMLCanvasElement, preview: (scene: NightScene) => void) {
    const s = new NightScene(c)
    try {
      await s.cast.loadPeople()
      preview(s)
      await Promise.all([
        s.cast.loadHumanMotion(),
        s.cast.loadSleigh(),
        loadModel('krampus').then(g => {
          // A retreat can overlap the next approach. Share geometry but animate separate bones.
          const second = cloneSkeleton(g.scene)
          const copies = new Map<T.Material, T.Material>()
          second.traverse(node => {
            if (!(node instanceof T.Mesh)) return
            const copy = (material: T.Material) => {
              if (!copies.has(material)) copies.set(material, material.clone())
              return copies.get(material)!
            }
            node.material = Array.isArray(node.material) ? node.material.map(copy) : copy(node.material)
          })
          for (const model of [g.scene, second]) {
            const root = new T.Group(), gift = new T.Group()
            root.add(model)
            const motion = new KrampusMotion(model, g.animations)
            gift.name = 'StolenParcel'
            motion.socket.add(gift)
            root.visible = false
            s.scene.add(root)
            s.foes.push({ root, motion, gift, contact: V() })
          }
        }),
      ])
      return s
    } catch (e) {
      s.dispose()
      throw e
    }
  }
  private resize() {
    const { width, height } = this.canvas.getBoundingClientRect()
    if (!width || !height) return
    const dpr = Math.min(devicePixelRatio, this.workLow ? 1 : 1.6),
      key = [width, height, dpr, this.lastHome].join('-')
    if (key === this.lastSize) return
    this.lastSize = key
    this.renderer.setPixelRatio(dpr)
    this.renderer.setSize(width, height, false)
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
  }
  quality(low: boolean) {
    this.workLow = low
    this.resize()
  }
  private animateCrowd(t: number, sightseeing: boolean) {
    const d = this.dummy,
      station = this.workLow ? 6 : 12
    const nearby =
      this.player.position.distanceToSquared(this.warehousePose) < 24 * 24
    this.cast.foreman.visible = nearby
    this.crowd.count = 24 + station - (nearby ? 1 : 0)
    this.workBoxes.count = station - (nearby ? 1 : 0)
    this.distantGifts.visible = true
    let visibleGifts = 0
    for (let i = 0; i < 24 + station; i++) {
      const p = (t + i * 2) % 48,
        a = (p / 48) * Math.PI * 2
      let x = 0,
        y = 0,
        z = 0,
        rot = 0,
        scale = 1,
        lean = 0
      if (i < 24) {
        const lane = i % 3
        if (p < 11) {
          const walk = ramp(2, 9.6, p),
            mount = ramp(9.6, 11, p)
          x = -8 + 4 * walk
          z = 9 + lane * 1.4 + mount
          y = 0.03 + 0.05 * Math.abs(Math.sin(p * 4)) * pulse(p - 2, 2, 7.6)
          lean = 0.2 * pulse(p, 0.7, 2) + 0.14 * pulse(p - 9.6, 0.6, 1.4)
          rot = 1.25
          if (p >= 0.7 && p < 10.6) {
            d.position.set(x + 0.3, y + 0.89 + 0.12 * mount, z + 0.18)
            d.rotation.set(0, rot, 0)
            d.scale.setScalar(0.72)
            d.updateMatrix()
            this.distantGifts.setMatrixAt(visibleGifts++, d.matrix)
          }
        } else {
          const v = ((p - 11) / 37) * Math.PI * 2
          const h = HOUSES[(i * 79) % HOUSES.length],
            travel = (1 - Math.cos(v)) * 0.5
          const spread = Math.sin(v) * 12,
            departureZ = 10 + lane * 1.4
          const len = Math.hypot(h.x + 4, h.z - departureZ),
            rx = -(h.z - departureZ) / len,
            rz = (h.x + 4) / len
          x = -4 + (h.x + 4) * travel + spread * rx
          z = departureZ + (h.z - departureZ) * travel + spread * rz
          y = 0.08 + Math.sin(v / 2) * 14
          rot = Math.atan2(
            (h.x + 4) * Math.sin(v) * 0.5 + Math.cos(v) * 12 * rx,
            (h.z - departureZ) * Math.sin(v) * 0.5 + Math.cos(v) * 12 * rz,
          )
          if (sightseeing && p >= 28.8 && p < 31.3) {
            const drop = clamp01((p - 28.8) / 2.5)
            d.position.set(h.x + 0.8, 14 - 7 * drop, h.z)
            d.rotation.set(0, drop * 3, 0)
            d.scale.setScalar(1.6)
            d.updateMatrix()
            this.distantGifts.setMatrixAt(visibleGifts++, d.matrix)
          }
        }
        d.position.set(x, y, z)
        d.rotation.set(0, rot, 0)
        const mounted = ramp(9.6, 11, p)
        if (p < 11) d.position.set(-4, 0.035, 10 + lane * 1.4)
        d.scale.setScalar(0.001 + 0.749 * ramp(9.1, 9.6, p))
        d.updateMatrix()
        this.crowdSled.setMatrixAt(i, d.matrix)
        y += 0.6 * mounted
        scale = 1 - 0.39 * mounted
      } else {
        const j = i - 24,
          bench = j % 3,
          lane = Math.floor(j / 3)
        const cycle = (t * 0.17 + j * 0.27) % 1,
          bob = Math.sin(cycle * Math.PI * 2)
        const sx = -5.5 + bench * 4.5
        x = sx + (lane - 1) * 0.86
        z = 10.35 + lane * 0.52
        if (j === station - 1) {
          x = -0.85
          z = 13.35
        }
        rot = 1.1 * Math.sin(cycle * Math.PI * 2)
        y = 0.04 + 0.055 * bob
        const packing = cycle < 0.32,
          labelling = cycle > 0.58 && cycle < 0.76
        d.position.set(
          x + 0.35 * Math.sin(rot),
          packing ? 1.55 + cycle : labelling ? 1.02 : 1.12 + 0.14 * bob,
          z + 0.45 * Math.cos(rot),
        )
        d.rotation.set(packing ? -0.2 : 0, cycle * Math.PI, 0)
        d.scale.set(1, labelling ? 0.85 : 1, 1)
        d.updateMatrix()
        this.workBoxes.setMatrixAt(j, d.matrix)
      }
      d.position.set(x, y, z)
      d.rotation.set(
        i >= 24 ? Math.max(0, Math.sin(a * 9)) * 0.28 : lean,
        rot,
        0,
      )
      d.scale.setScalar(scale)
      d.updateMatrix()
      if (nearby && i === 24 + station - 1) {
        // One packing station uses the detailed Santa, within the existing head count.
        this.cast.foreman.position.set(0.31, 0, 16.04)
        this.cast.foreman.rotation.y = 0
      } else {
        this.crowd.setMatrixAt(i, d.matrix)
        const walking = i < 24 && p < 11
        const swing = Math.sin(5 * p + i) * pulse(p - 2, 1, 7.6)
        const packing = Math.sin(2.8 * t + i)
        for (let j = 0; j < 2; j++) {
          const side = j * 2 - 1
          this.limb.position.set(0.36 * side, 1.16, 0)
          this.limb.rotation.set(walking ? -0.7 + side * swing * 0.32 :
            i < 24 ? -0.68 : -0.8 + 0.5 * side * packing, 0, side * 0.24)
          this.limb.updateMatrix()
          this.arms.setMatrixAt(2 * i + j, this.limbWorld.multiplyMatrices(d.matrix, this.limb.matrix))
          this.limb.position.set(0.19 * side, 0.51, 0)
          this.limb.rotation.set(walking ? -side * swing * 0.58 : i < 24 ? -0.88 : 0, 0, 0)
          this.limb.updateMatrix()
          this.legs.setMatrixAt(2 * i + j, this.limbWorld.multiplyMatrices(d.matrix, this.limb.matrix))
        }
      }
    }
    this.workBoxes.instanceMatrix.needsUpdate = true
    this.distantGifts.count = visibleGifts
    if (visibleGifts) this.distantGifts.instanceMatrix.needsUpdate = true
    this.arms.count = this.legs.count = this.crowd.count * 2
    this.arms.instanceMatrix.needsUpdate = this.legs.instanceMatrix.needsUpdate = true
    this.crowd.instanceMatrix.needsUpdate = true
    this.crowdSled.instanceMatrix.needsUpdate = true
  }
  private holidayDisplay = portraitDecorations()
  private shadows = portraitShadows()
  private portraitActive = false
  private setPortrait(active: boolean) {
    if (active === this.portraitActive) return
    this.portraitActive = active
    this.shadows.visible = active
    this.holidayDisplay.visible = active
    for (const item of [this.crowd, this.arms, this.legs, this.workBoxes, this.distantGifts, this.crowdSled])
      item.visible = !active
    if (active) {
      for (const item of [this.heldGift, this.pickupGift, this.addressSlip, ...this.foes.map(foe => foe.root), this.playerMarker,
        this.dangerRing, this.marker, this.plate.sprite, ...this.beltGifts.map(b => b.mesh),
        ...this.deliveries.flatMap(d => [d.gift, d.windows, d.flash])]) item.visible = false
    }
    this.readyFrame = true
  }

  portrait(finished: boolean, time: number, kind: ReindeerType) {
    this.setPortrait(true)
    this.lastHome = false
    this.resize()
    this.player.position.set(finished ? .42 : .55, 0, 25)
    this.player.rotation.set(0, -1.22, 0)
    this.cast.foreman.visible = true
    this.cast.foreman.position.set(finished ? -.34 : -.55, 0, 25)
    this.cast.foreman.rotation.set(0, 1.16, 0)
    const rig = this.cast.rig
    rig.visible = finished
    rig.position.set(-1.7, 0, 20.9)
    rig.rotation.set(0, 1.04, 0)
    if (finished) this.cast.parkRental(kind, time, -.15)
    this.cast.humans?.portrait(time, finished)
    for (const [i, shadow] of this.shadows.children.entries()) {
      shadow.visible = i < 2 || finished
      const position = i === 0 ? this.player.position : i === 1 ? this.cast.foreman.position : rig.position
      shadow.position.set(position.x, .005, position.z)
      if (i === 3) shadow.position.addScaledVector(this.lookDir.set(Math.sin(rig.rotation.y), 0, Math.cos(rig.rotation.y)), 3.36)
      shadow.scale.set(i < 2 ? .95 : 2.0, i < 2 ? .75 : 1.4, 1)
    }
    this.keyLight.intensity = 39
    this.keyLight.position.set(-1, 3, 27.5)
    this.glitter.position.set(0, -(time * .24) % 3, 25)
    const aspect = this.camera.aspect
    const distance = Math.max(finished ? 3.95 : 2.55, (finished ? 3.3 : 1.75) / aspect)
    this.camera.position.set(0, 1.45 + distance * .13, 25 + distance)
    this.camera.lookAt(0, 1.12, 25)
    this.renderer.render(this.scene, this.camera)
  }

  draw(
    s: RunState,
    kind: ReindeerType,
    dt: number,
    steady: boolean,
    home = false,
    cues = new MotionCues(),
    sound?: (name: WorkshopSound) => void,
  ) {
    this.setPortrait(false)
    this.keyLight.intensity = 68
    this.cast.rig.visible = true
    this.cast.showRental(kind)
    if (this.lastHome !== home) {
      this.lastHome = home
      this.resize()
      this.readyFrame = true
    }
    this.visualAt = cues.homeTime
    const t = home ? this.visualAt : s.now,
      run = s.runId ?? ''
    if (run !== this.lastRun) {
      this.lastRun = run
      this.readyFrame = true
      for (const foe of this.foes) foe.attack = undefined
      this.receiptIndex = 0
      this.activePickup = ''
      this.workTime = -Infinity
      this.reading = this.selected = 0
      this.lateral = this.vertical = this.lastVertical = 0
      for (const b of this.beltGifts) b.at = -Infinity
      for (const d of this.deliveries) d.at = -100
    }
    const v = s.vehicle,
      fly = v.phase === 'flying',
      rig = this.cast.rig
    const duration = v.phase === 'boarding' && v.boardingStartedAt !== undefined
      ? v.completesAt! - v.boardingStartedAt : 1
    const progress = clamp01(1 - ((v.completesAt ?? s.now) - s.now) / duration)
    const forward = this.forward.set(v.forward.x, 0, v.forward.z).normalize()
    if (v.phase === 'boarding' && s.route.trace.length >= 2) {
      const [start, next] = s.route.trace
      this.takeoffDirection.set(next.x - start.x, 0, next.z - start.z).normalize()
      const angle = Math.atan2(forward.x, forward.z),
        goal = Math.atan2(this.takeoffDirection.x, this.takeoffDirection.z)
      const yaw =
        angle +
        Math.atan2(Math.sin(goal - angle), Math.cos(goal - angle)) *
          smooth(progress)
      forward.set(Math.sin(yaw), 0, Math.cos(yaw))
    }
    const right = this.right.set(-forward.z, 0, forward.x)
    rig.position.set(0, 0, 18)
    rig.rotation.set(0, Math.atan2(forward.x, forward.z), 0)
    let mounted = home || fly ? 1 : 0
    if (home) {
      rig.position.set(.4, 5.3 + Math.sin(t * 0.8) * 0.09, 32)
      rig.rotation.set(0.015, -0.85, -0.025)
    } else if (fly) {
      rig.position.copy(v.position)
    } else if (v.phase === 'summoning') {
      rig.position.z -= 6 * (1 - smooth(progress))
    } else if (v.phase === 'boarding' || v.phase === 'landing') {
      const boarding = v.phase === 'boarding'
      mounted = boarding
        ? smooth(progress / 0.38)
        : 1 - smooth((progress - 0.64) / 0.36)
      rig.position.y =
        12 *
        (boarding
          ? smooth((progress - 0.38) / 0.62)
          : 1 - smooth(progress / 0.64))
    }
    this.cargo.sync(s)
    const elapsed = t - this.workTime,
      flight = v.flight
    const offsetY = flight?.offset.vertical ?? 0
    if (elapsed > 0) {
      const moving = fly && elapsed < 0.5,
        follow =
          1 -
          Math.exp(-elapsed / { small: 0.1, medium: 0.14, large: 0.18 }[kind])
      const rate = (x: number) => Math.max(-1, Math.min(1, x))
      this.lateral +=
        ((moving ? (flight?.input.lateral ?? 0) : 0) -
          this.lateral) *
        follow
      this.vertical +=
        ((moving ? rate((offsetY - this.lastVertical) / (2.5 * elapsed)) : 0) -
          this.vertical) *
        follow
      this.reading +=
        (Number(cues.reading) - this.reading) * Math.min(1, elapsed / 0.18)
      this.selected +=
        (Number(cues.selected) - this.selected) * Math.min(1, elapsed / 0.12)
    }
    this.lastVertical = offsetY
    const headingYaw = rig.rotation.y
    this.sledYaw = fly ? this.sledYawAt(t, headingYaw) : headingYaw
    this.workTime = t
    if (fly) rig.rotation.y = this.sledYaw
    const leadYaw = fly ? Math.atan2(Math.sin(headingYaw - this.sledYaw), Math.cos(headingYaw - this.sledYaw)) : 0
    if (fly && !steady) rig.rotation.z = this.lateral * 0.12
    this.seat.copy(this.cast.seatedOrigin)
    rig.localToWorld(this.seat)
    const travel =
      v.phase === 'landing' ? mountTravel('landing', progress) : mounted
    this.player.position.lerpVectors(this.warehousePose, this.seat, travel)
    if (v.phase === 'landing' || v.phase === 'boarding')
      this.player.position.addScaledVector(
        right,
        0.32 * Math.sin(Math.PI * travel),
      )
    if (v.phase === 'boarding') this.player.position.y += .24 * Math.sin(Math.PI * travel)
    this.player.quaternion.slerpQuaternions(
      this.groundRotation,
      rig.quaternion,
      travel,
    )
    this.playerMarker.visible = !home && v.phase === 'warehouse'
    this.playerMarker.position.copy(this.player.position)
    this.playerMarker.position.y += 0.025
    this.animateCrowd(t, v.flight?.mode === 'sightseeing')
    const accident = pulse(t - (s.accidents.at(-1)?.at ?? -Infinity), 0.08, 0.4)
    const receipt = s.receipts.at(-1),
      theft = s.thefts.at(-1)
    const deliveryLook = pulse(
      t - (receipt?.deliveredAt ?? -Infinity),
      0.08,
      0.32,
    )
    let look = 0
    if (deliveryLook && receipt) {
      const house = HOUSES.find((h) => h.id === receipt.houseId)!
      this.lookDir.set(house.x - rig.position.x, 0, house.z - rig.position.z)
      look = -15 * Math.sign(this.lookDir.dot(right)) * deliveryLook
    }
    look += 18 * pulse(t - (theft?.at ?? -Infinity), 0.16, 0.55)
    const returning = !!flight && flight.mode !== 'delivery'
    if (flight) this.flightDistance = flight.distance
    const strideTime = gaitTime(s, kind, t, progress, this.flightDistance)
    const pickupAge =
      v.phase === 'warehouse' && !home ? t - this.cargo.latestPickup : Infinity
    if (sound && !home && v.phase === 'warehouse' && elapsed > 0 && elapsed < 0.5) {
      // Match the parcel's flaps, label press and arrival in the cargo rack.
      if (pickupAge >= 1.25 && pickupAge - elapsed < 1.25) sound('stow')
      if (pickupAge >= 0.85 && this.cast.foreman.visible) {
        const cycle = t % 4.45
        if (cycle >= 1.52 && cycle - elapsed < 1.52) sound('wrap')
        if (cycle >= 3.22 && cycle - elapsed < 3.22) sound('stamp')
      }
    }
    this.cast.pose(
      {
        time: t,
        phase: v.phase,
        progress,
        seated: mounted,
        read: this.reading,
        nod:
          pulse(t - cues.acceptedAt, 0.12, 0.32) -
          pulse(t - cues.confirmedAt, 0.12, 0.3),
        select: this.selected,
        pickupAge,
        previousPickupAge:
          pickupAge === Infinity ? Infinity : t - this.cargo.previousPickup,
        lateral: this.lateral,
        vertical: this.vertical,
        accident,
        look,
        returning,
        sightseeing: flight?.mode === 'sightseeing',
      },
      {
        time: t,
        phase: v.phase,
        progress,
        home,
        strideTime,
        lateral: this.lateral,
        vertical: this.vertical,
        accident,
        alert: s.attacks.current ? 1 : 0,
      },
      this.cargo.slots,
      leadYaw,
    )
    this.handoff(s, home, pickupAge)
    this.keyLight.position.copy(
      rig.visible ? rig.position : this.player.position,
    )
    this.keyLight.position.x += 2
    this.keyLight.position.y += 4
    this.keyLight.position.z += 3
    this.glitter.position.set(rig.position.x, -(t * 0.26) % 3, rig.position.z)
    const id = v.flight?.leg.targetHouseId,
      target = id ? HOUSES.find((h) => h.id === id) : undefined
    this.marker.visible =
      !!target &&
      fly &&
      v.flight?.mode === 'delivery' &&
      s.route.stops.some((stop) => stop.houseId === id)
    this.plate.sprite.visible = this.marker.visible
    if (target && this.marker.visible) {
      this.marker.position.set(target.x, 8.1 + Math.sin(t * 4) * 0.13, target.z)
      this.marker.scale.setScalar(1 + Math.sin(t * 3) * 0.045)
      this.plate.sprite.position.set(target.x, 13.5, target.z)
      if (this.targetId !== target.id) {
        this.plate.update(target.id)
        this.targetId = target.id
      }
    }
    this.deliveryEffects(s, cues)
    this.enemy(s, cues)
    const eye = this.eye,
      aim = this.aim
    if (home) {
      aim.copy(rig.position)
      aim.x -= 1.65
      aim.y += 1.2
      aim.z += 1.15
      const distance = Math.max(5.25, 7.9 / this.camera.aspect)
      eye.copy(aim)
      eye.y += 1.1
      eye.z += distance
    } else if (fly || v.phase === 'boarding' || v.phase === 'landing') {
      const follow = fly ? 1 : clamp01(rig.position.y / 12)
      eye
        .copy(rig.position)
        .addScaledVector(forward, -(5 + 3 * follow))
        .addScaledVector(right, 2.5 - 0.5 * follow)
      eye.y += 3 + 2 * follow
      aim.copy(rig.position).addScaledVector(forward, 0.9 + 2.9 * follow)
      aim.y += 1.25
    } else {
      eye.copy(this.player.position)
      eye.x += 2.5
      eye.y += 3.1
      eye.z += 6.4
      aim.copy(this.player.position)
      aim.x -= 1.2
      aim.y += 1.25
      aim.z -= 0.9
    }
    const blend = this.readyFrame || home ? 1 : 1 - Math.exp(-dt / 0.14)
    this.camera.position.lerp(eye, blend)
    this.cameraAim.lerp(aim, blend)
    this.camera.lookAt(this.cameraAim)
    this.readyFrame = false
    this.renderer.render(this.scene, this.camera)
  }
  private handoff(s: RunState, home: boolean, age: number) {
    const actor = this.cast.humans!
    const warehouse = !home && s.vehicle.phase === 'warehouse'
    const newIds = this.cargo.newPickups
    if (newIds.length) {
      for (const id of newIds) {
        const slot = this.cargo.origin(id)!
        const b = this.beltGifts[slot]
        b.at = s.orders[s.parcels[id].orderId].pickedUpAt!
        b.start.copy(actor.workCenter)
      }
      this.activePickup = newIds[newIds.length - 1]
    }
    this.pickupGift.visible = warehouse && age >= 0 && age < 0.85
    if (this.pickupGift.visible) {
      this.pickupGift.position.copy(actor.parcelCenter)
      this.pickupGift.scale.setScalar(
        (0.48 + (0.55 - 0.48) * ramp(0, 0.22, age)) / 0.55,
      )
    }
    this.heldGift.visible =
      this.cast.foreman.visible && !this.pickupGift.visible
    if (this.heldGift.visible) this.heldGift.position.copy(actor.workCenter)
    const cycle = (home ? this.visualAt : s.now) % 4.45
    for (const [i, flap] of this.flaps.entries()) {
      flap.visible = !this.workLow && cycle >= 1.2
      flap.rotation.z =
        (i === 0 ? 1 : -1) *
        (1 - ramp(1.52 + i * 0.54, 2.06 + i * 0.54, cycle)) *
        1.35
    }
    this.addressSlip.visible =
      this.cast.foreman.visible && (this.pickupGift.visible || cycle >= 2.8)
    if (this.addressSlip.visible) {
      const dest = this.lookDir.copy(
        this.pickupGift.visible ? actor.parcelCenter : actor.workCenter,
      )
      dest.y += this.pickupGift.visible ? 0.241 : 0.214
      actor.labelTip.getWorldPosition(this.addressSlip.position)
      this.addressSlip.position.lerp(
        dest,
        this.pickupGift.visible ? 1 : ramp(2.96, 3.22, cycle),
      )
    }
    for (const b of this.beltGifts) {
      const id = this.cargo.slots[b.slot]
      const isHandoff = id === this.activePickup
      const elapsed = s.now - b.at
      const loading = warehouse && !!id && elapsed >= 0 && elapsed < 1.25
      b.mesh.visible = loading && (!isHandoff || elapsed >= 0.85)
      if (loading) this.cast.hidePackedBox(b.slot)
      if (loading && isHandoff && elapsed < 0.85) b.start.copy(actor.parcelCenter)
      if (b.mesh.visible) {
        const progress = ramp(isHandoff ? 0.85 : 0, 1.25, elapsed)
        b.mesh.position.copy(b.start).lerp(this.cast.cargoCenter(b.slot, this.lookDir), progress)
        b.mesh.position.y += 0.22 * Math.sin(Math.PI * progress)
      }
    }
  }
  sledYawAt(at: number, heading: number) {
    const elapsed = at - this.workTime
    if (!Number.isFinite(elapsed) || elapsed > 0.5) return heading
    const error = Math.atan2(Math.sin(heading - this.sledYaw), Math.cos(heading - this.sledYaw))
    return this.sledYaw + error * -Math.expm1(-Math.max(0, elapsed) / 0.38)
  }
  bankAt(at: number, offsetX: number, kind: ReindeerType) {
    const dt = at - this.workTime
    if (dt <= 0 || !Number.isFinite(dt)) return this.lateral * 0.12
    const intent = Math.max(
      -1,
      Math.min(1, offsetX / 4),
    )
    return (
      0.12 *
      (this.lateral +
        (intent - this.lateral) *
          (1 - Math.exp(-dt / { small: 0.1, medium: 0.14, large: 0.18 }[kind])))
    )
  }
  private deliveryEffects(s: RunState, cues: MotionCues) {
    const skippedTo = s.returnSkips.at(-1)?.toSec ?? -Infinity
    while (this.receiptIndex < s.receipts.length) {
      const receipt = s.receipts[this.receiptIndex++],
        h = HOUSES.find((h) => h.id === receipt.houseId)
      if (
        !h ||
        receipt.deliveredAt <= skippedTo ||
        s.now - receipt.deliveredAt > 3.2
      )
        continue
      const d = this.deliveries[this.nextDelivery++ % this.deliveries.length]
      const slot = this.cargo.origin(receipt.parcelId)
      if (slot === undefined) continue
      const launch = cues.deliveries.get(receipt.parcelId)
      if (launch) {
        d.rotation.setFromEuler(
          this.parcelTilt.set(0, launch.yaw, launch.bank, 'YXZ'),
        )
        this.cast.cargoCenterAt(slot, launch.position, d.rotation, d.from)
      } else {
        this.cast.cargoCenter(slot, d.from)
        d.rotation.copy(this.cast.rig.quaternion)
      }
      this.cast.showMovingBox(slot, d.gift)
      d.to.set(h.x, 7.9, h.z)
      d.at = receipt.deliveredAt
    }
    for (const d of this.deliveries) {
      if (d.at <= skippedTo) d.at = -Infinity
      const age = s.now - d.at,
        q = clamp01(age / 0.72)
      d.gift.visible = age >= 0 && age < 0.72
      if (d.gift.visible) {
        d.gift.position.lerpVectors(d.from, d.to, smooth(q))
        d.gift.position.y += Math.sin(q * Math.PI) * 1.3
        this.parcelRotation.setFromEuler(this.parcelTilt.set(q * 0.5, q * 3, 0))
        d.gift.quaternion.copy(d.rotation).multiply(this.parcelRotation)
      }
      d.windows.visible = age >= 0.6 && age < 3.2
      if (d.windows.visible) {
        d.windows.position.set(d.to.x - 2.16, 2.98, d.to.z + 3.66)
        d.windows.material.opacity =
          clamp01((age - 0.6) * 4) * clamp01(3.2 - age)
      }
      const flare = clamp01((age - 0.62) / 0.85)
      d.flash.visible = age >= 0.62 && flare < 1
      if (d.flash.visible) {
        d.flash.position.copy(d.to)
        d.flash.scale.setScalar(0.5 + 5 * flare)
        d.flash.material.opacity = 0.95 * (1 - flare)
      }
    }
  }
  private enemy(s: RunState, cues: MotionCues) {
    const active = s.attacks.current
    const incoming = s.attacks.incoming
    const threat = nextThreat(s)
    this.dangerRing.visible = !!s.vehicle.flight && !!threat
    for (const latest of [active ?? cues.warning, incoming]) {
      if (!latest || !this.foes.length) continue
      const foe = this.foes[latest.n % this.foes.length]
      if (foe.attack?.attackId !== latest.attackId) foe.contact.set(0, 0, 0)
      if (latest === active || latest === incoming || foe.attack?.attackId !== latest.attackId) foe.attack = latest
    }
    for (const foe of this.foes) {
      const a = foe.attack
      const stolen = !!a && s.thefts.at(-1)?.attackId === a.attackId
      const withdrawing = a && (a.theftAttempted || stolen) &&
        s.now < a.strikeAt + 1 / ATTACK_SPEED && (s.accidents.at(-1)?.at ?? -Infinity) < a.strikeAt
      const present = !!a && (a === active || a === incoming || !!withdrawing) && !!s.vehicle.flight
      if (!present && foe.root.visible) foe.motion.stop()
      foe.root.visible = present
      if (present && a) this.drawFoe(s, foe, a, stolen, a === threat)
    }
  }
  private drawFoe(s: RunState, foe: FoeActor, a: Attack, stolen: boolean, showRing: boolean) {
    const u = s.now - a.strikeAt, age = 2 + u * ATTACK_SPEED
    const inside = onAttackCourse(s, a)
    foe.motion.setDanger(u < 0 && inside)
    foe.motion.pose(age, stolen)
    foe.gift.visible = stolen && u >= 0
    const center = this.dangerWorld.set(a.impact.x, a.impact.y, a.impact.z)
    const dir = this.foeDirection.set(a.fromForward.x, 0, a.fromForward.z)

    if (showRing) {
      this.dangerRing.position.copy(center)
      this.dangerRing.rotation.y = Math.atan2(dir.x, dir.z)
      this.dangerRing.material.opacity = 0.75 + 0.23 * Math.cos(age * 12)
      const hit = inside
      this.dangerRing.material.color.setHex(hit ? 0xff663e : 0x53adff)
      this.dangerFill.material.color.copy(this.dangerRing.material.color)
      const point = projectedStrikePosition(s, a)
      this.courseDot.position.set(point.x, point.y, point.z)
      this.dangerRing.worldToLocal(this.courseDot.position)
    }
    const slot = this.cargo.origin(a.targetParcelId)
    if (stolen && slot !== undefined)
      this.cast.showMovingBox(slot, foe.gift)
    const goal = this.aim.copy(center)
    if (slot !== undefined && u <= 0 && inside && age > 1.5) {
      this.cast.cargoCenter(slot, this.socketOffset)
      goal.lerp(this.socketOffset, ramp(1.5, 2, age))
      foe.contact.copy(goal).sub(center)
    } else if (stolen && u >= 0) {
      goal.add(foe.contact)
    }
    foe.root.rotation.set(0, Math.atan2(-dir.x, -dir.z), 0, 'YXZ')
    const distance =
      age < 0 ? 13 - age * 5.7 : age < 1.5
        ? 13 - 8.5 * ramp(0, 1.5, age)
        : age < 2
          ? 4.5 * (1 - ramp(1.5, 2, age))
          : 8 * ramp(2, 3, age)
    this.socketOffset
      .copy(
        stolen && u >= 0
          ? foe.motion.gripSocket
          : foe.motion.strikeSocket,
      )
      .applyQuaternion(foe.root.quaternion)
    foe.root.position
      .copy(goal)
      .sub(this.socketOffset)
      .addScaledVector(dir, distance)
    const approach = 1 - ramp(.5, 1.95, age)
    const side = a.n % 2 === 0 ? 1 : -1
    const across = this.foeAcross.set(-dir.z, 0, dir.x)
    foe.root.position.addScaledVector(across, side * (2.6 + .9 * Math.sin(age * 5)) * approach)
    foe.root.position.y += (.8 + .42 * Math.sin(age * 7)) * approach + 1.4 * ramp(2, 3, age)
    foe.root.rotation.z = side * .2 * Math.sin(age * 5) * approach
    if (u > 0) foe.root.position.addScaledVector(across, side * distance * 0.8)
    if (foe.gift.visible) {
      // Match the box's rack orientation at contact, then turn it with the hand.
      foe.motion.socket.getWorldQuaternion(this.parcelRotation).invert()
      foe.gift.quaternion
        .copy(this.parcelRotation)
        .multiply(this.cast.rig.quaternion)
        .slerp(this.neutralRotation, ramp(0, 0.25, u))
    }
  }
  dispose() {
    this.observer.disconnect()
    for (const foe of this.foes) foe.motion.dispose()
    this.cast.dispose()
    releaseObjects(this.scene)
    if (this.scene.background instanceof T.Texture)
      this.scene.background.dispose()
    this.renderer.dispose()
  }
}
