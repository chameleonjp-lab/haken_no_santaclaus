import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Pieces, deer, house, parcel, pine, santa, team } from './models'
import {
  HOUSES,
  getPath,
  samplePath,
  OBSTACLES,
  type RunState,
  type Attack,
  type ReindeerType,
} from '../domain/game'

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
  HOUSES.forEach((h, i) => house(p, h.x, h.z, 8, 6.2, colors[i % 6]))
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
  for (let i = 0; i < 24; i++) {
    const a = i * 2.39996,
      r = 35 + (i % 7) * 5
    pine(p, Math.sin(a) * r, 0, Math.cos(a) * r, 5 + (i % 5))
  }
  for (let i = 0; i < 150; i++) {
    const a = i * 2.39996,
      r = 65 + ((i * 47) % 255)
    pine(p, Math.sin(a) * r, 0, Math.cos(a) * r, 3 + (i % 8))
  }
  for (let i = 0; i < 44; i++) {
    const a = i * 2.39996,
      r = 60 + ((i * 97) % 191)
    const x = Math.sin(a) * r,
      z = Math.cos(a) * r
    if (
      HOUSES.some((h) => Math.hypot(h.x - x, h.z - z) < 15) ||
      OBSTACLES.some((b) => Math.hypot(b.x - x, b.z - z) < 15)
    )
      continue
    house(p, x, z, 4 + (i % 3), 3.4 + (i % 2), colors[i % 6])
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
  return p.mesh()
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
export class NightScene {
  renderer: T.WebGLRenderer
  private scene = new T.Scene()
  private camera = new T.PerspectiveCamera(55, 1, 0.12, 820)
  private rig = team('medium')
  private kind = 'medium'
  private player = santa()
  private crowd: T.InstancedMesh
  private dummy = new T.Object3D()
  private crowdSled: T.InstancedMesh
  private marker = new T.Mesh(
    new T.TorusGeometry(5.2, 0.11, 8, 48),
    new T.MeshBasicMaterial({ color: 0xffd782 }),
  )
  private glitter: T.Points
  private krampus = new T.Group()
  private mixer?: T.AnimationMixer
  private clips: Record<string, T.AnimationAction> = {}
  private clip = ''
  private stolenGift?: T.Mesh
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
  private takeoffPath = ''
  private lastHome: boolean | undefined
  private keyLight = new T.PointLight(0xffdbad, 68, 16, 2)
  private plate = housePlate()
  private targetId = ''
  private dangerRing = new T.Mesh(
    new T.TorusGeometry(1.4, 0.055, 6, 60),
    new T.MeshBasicMaterial({
      color: 0xff884e,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    }),
  )
  private dangerFill = new T.Mesh(
    new T.CircleGeometry(1.4, 48),
    new T.MeshBasicMaterial({
      color: 0xff582f,
      transparent: true,
      opacity: 0.15,
      side: T.DoubleSide,
      depthWrite: false,
    }),
  )
  private knownAttack: Attack | null = null
  private cargo: T.Mesh[] = []
  private workBoxes: T.InstancedMesh
  private distantGifts: T.InstancedMesh
  private pickupGift = giftMesh(0.55, '#268b76')
  private pickupAt = -100
  private lastPackedCount = 0
  private receiptIndex = 0
  private deliveries = Array.from({ length: 6 }, () => ({
    gift: giftMesh(0.52, '#b4383b'),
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
      this.rig.root,
      this.player,
      this.marker,
      this.krampus,
    )
    this.scene.add(
      this.keyLight,
      this.plate.sprite,
      this.dangerRing,
      this.pickupGift,
    )
    this.dangerRing.add(this.dangerFill)
    for (const d of this.deliveries) {
      this.scene.add(d.gift, d.flash, d.windows)
      d.flash.rotation.x = -Math.PI / 2
    }
    for (let i = 0; i < 6; i++) {
      const box = giftMesh(0.43, ['#2e8479', '#b53d3a', '#e7af64'][i % 3])
      box.position.set(
        ((i % 2) - 0.5) * 0.49,
        0.94 + Math.floor(i / 4) * 0.38,
        -0.9 + (Math.floor(i / 2) % 2) * 0.44,
      )
      this.rig.root.add(box)
      this.cargo.push(box)
    }
    this.marker.rotation.x = Math.PI / 2
    const worker = santa()
    this.crowd = new T.InstancedMesh(worker.geometry, worker.material, 36)
    this.crowd.frustumCulled = false
    this.scene.add(this.crowd)
    const sledPiece = this.rig.root.children[0].children[0] as T.Mesh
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
  static async load(c: HTMLCanvasElement) {
    const s = new NightScene(c)
    try {
      const g = await new GLTFLoader().loadAsync(
        new URL('models/krampus.glb', document.baseURI).href,
      )
      s.krampus.add(g.scene)
      s.mixer = new T.AnimationMixer(g.scene)
      for (const clip of g.animations) {
        const a = s.mixer.clipAction(clip)
        s.clips[clip.name] = a
        if (!['idle', 'approach'].includes(clip.name)) {
          a.setLoop(T.LoopOnce, 1)
          a.clampWhenFinished = true
        }
      }
      const p = new Pieces()
      parcel(p, 0, 0, 0, 0.5, '#297260')
      s.stolenGift = p.mesh()
      g.scene.getObjectByName('GrabSocket_R')?.add(s.stolenGift)
      s.krampus.visible = false
      return s
    } catch (e) {
      s.dispose()
      throw e
    }
  }
  portraits() {
    const canvas = document.createElement('canvas'),
      result: Record<string, string> = {}
    canvas.width = 168
    canvas.height = 100
    const target = new T.WebGLRenderTarget(168, 100),
      scene = new T.Scene()
    const camera = new T.PerspectiveCamera(32, 1.68, 0.1, 30)
    camera.position.set(3.4, 2.25, 3.9)
    camera.lookAt(0, 1.28, 0.16)
    scene.add(new T.HemisphereLight(0xffffff, 0xc3a58d, 2.8))
    const light = new T.DirectionalLight(0xffe8bd, 2.2)
    light.position.set(1, 4, 4)
    scene.add(light)
    this.renderer.setRenderTarget(target)
    this.renderer.setClearColor(0x000000, 0)
    for (const kind of ['small', 'medium', 'large']) {
      const model = deer(kind)
      model.rotation.y = -0.72
      scene.add(model)
      this.renderer.render(scene, camera)
      const pixels = new Uint8Array(168 * 100 * 4)
      this.renderer.readRenderTargetPixels(target, 0, 0, 168, 100, pixels)
      const ctx = canvas.getContext('2d')!,
        im = ctx.createImageData(168, 100)
      for (let y = 0; y < 100; y++)
        im.data.set(pixels.subarray((99 - y) * 672, (100 - y) * 672), y * 672)
      ctx.putImageData(im, 0, 0)
      result[kind] = canvas.toDataURL()
      scene.remove(model)
      model.geometry.dispose()
    }
    this.renderer.setRenderTarget(null)
    target.dispose()
    return result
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
    if (this.lastHome) {
      const mobile = width < 640
      this.camera.setViewOffset(
        width,
        height,
        -width * (mobile ? 0.2 : 0.2),
        height * (mobile ? 0.14 : -0.03),
        width,
        height,
      )
    } else this.camera.clearViewOffset()
    this.camera.updateProjectionMatrix()
  }
  quality(low: boolean) {
    this.workLow = low
    this.resize()
  }
  private animateCrowd(t: number, sightseeing: boolean) {
    const d = this.dummy,
      station = this.workLow ? 6 : 12
    this.crowd.count = 24 + station
    this.workBoxes.count = station
    this.distantGifts.visible = sightseeing
    let visibleGifts = 0
    for (let i = 0; i < 24 + station; i++) {
      const p = (t + i * 2) % 48,
        a = (p / 48) * Math.PI * 2
      let x = 0,
        y = 0,
        z = 0,
        rot = 0,
        scale = 1
      if (i < 24) {
        const lane = i % 3
        if (p < 11) {
          x = -8 + (p / 11) * 4
          z = 9 + lane * 1.4
          y = 0.03 + Math.abs(Math.sin(p * 4)) * 0.05
          rot = 1.25
        } else {
          const v = ((p - 11) / 37) * Math.PI * 2
          const h = HOUSES[i % HOUSES.length],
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
        d.scale.setScalar(p < 11 ? 0.001 : 0.75)
        d.updateMatrix()
        this.crowdSled.setMatrixAt(i, d.matrix)
        if (p >= 11) {
          y += 0.6
          scale = 0.61
        }
      } else {
        const j = i - 24,
          bench = j % 3,
          lane = Math.floor(j / 3)
        const cycle = (t * 0.17 + j * 0.27) % 1,
          bob = Math.sin(cycle * Math.PI * 2)
        const sx = -5.5 + bench * 4.5
        x = sx + (lane - 1) * 0.86
        z = 10.35 + lane * 0.52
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
      d.rotation.set(i >= 24 ? Math.max(0, Math.sin(a * 9)) * 0.28 : 0, rot, 0)
      d.scale.setScalar(scale)
      d.updateMatrix()
      this.crowd.setMatrixAt(i, d.matrix)
    }
    this.workBoxes.instanceMatrix.needsUpdate = true
    this.distantGifts.count = visibleGifts
    if (visibleGifts) this.distantGifts.instanceMatrix.needsUpdate = true
    this.crowd.instanceMatrix.needsUpdate = true
    this.crowdSled.instanceMatrix.needsUpdate = true
  }
  draw(
    s: RunState,
    kind: ReindeerType,
    dt: number,
    steady: boolean,
    home = false,
  ) {
    if (kind !== this.kind) {
      const previous = this.rig.animal
      previous.traverse((o) => {
        if (o instanceof T.Mesh) o.geometry.dispose()
      })
      this.rig.root.remove(previous)
      this.rig.animal = deer(kind, true)
      this.rig.animal.position.z = 3.1
      this.rig.root.add(this.rig.animal)
      this.kind = kind
    }
    if (this.lastHome !== home) {
      this.lastHome = home
      this.resize()
      this.readyFrame = true
    }
    const t = home ? (this.visualAt += dt) : s.now,
      run = s.runId ?? ''
    if (run !== this.lastRun) {
      this.lastRun = run
      this.readyFrame = true
      this.knownAttack = null
      this.receiptIndex = 0
      this.lastPackedCount = 0
      this.pickupAt = -100
      for (const d of this.deliveries) d.at = -100
    }
    const v = s.vehicle,
      fly = v.phase === 'flying',
      rig = this.rig.root,
      rider = this.rig.rider
    const progress = clamp01(1 - ((v.completesAt ?? s.now) - s.now))
    const forward = this.forward.set(v.forward.x, 0, v.forward.z).normalize()
    if (v.phase === 'boarding' && s.route.stops[0]) {
      const target = s.route.stops[0].houseId
      if (this.takeoffPath !== target) {
        const direction = samplePath(getPath('W', target), 0).forward
        this.takeoffDirection.set(direction.x, 0, direction.z)
        this.takeoffPath = target
      }
      const angle = Math.atan2(forward.x, forward.z),
        goal = Math.atan2(this.takeoffDirection.x, this.takeoffDirection.z)
      const yaw =
        angle +
        Math.atan2(Math.sin(goal - angle), Math.cos(goal - angle)) *
          smooth(progress)
      forward.set(Math.sin(yaw), 0, Math.cos(yaw))
    }
    const right = this.right.set(-forward.z, 0, forward.x)
    rig.visible = home || v.phase !== 'warehouse'
    rig.position.set(0, 0, 18)
    rig.rotation.set(0, Math.atan2(forward.x, forward.z), 0)
    this.player.position.copy(this.warehousePose)
    this.player.rotation.set(0, Math.PI, 0)
    this.player.scale.setScalar(1)
    rider.visible = home || fly
    this.player.visible = !home && !rider.visible
    if (home) {
      rig.position.set(0, 16 + Math.sin(t * 0.8) * 0.09, 30)
      rig.rotation.set(0.025, -0.72, -0.075)
    } else if (fly) {
      rig.position.copy(v.position)
      if (!steady) rig.rotation.z = -(v.flight?.input.lateral ?? 0) * 0.12
    } else if (v.phase === 'summoning') {
      rig.position.y = 7 * (1 - smooth(progress))
      rig.position.z += 8 * (1 - smooth(progress))
    } else if (v.phase === 'boarding' || v.phase === 'landing') {
      const boarding = v.phase === 'boarding'
      const mounted = boarding
        ? smooth(progress / 0.38)
        : 1 - smooth((progress - 0.64) / 0.36)
      rig.position.y =
        12 *
        (boarding
          ? smooth((progress - 0.38) / 0.62)
          : 1 - smooth(progress / 0.64))
      rider.visible = mounted >= 0.999
      this.player.visible = !rider.visible
      this.player.position.set(
        forward.x * 0.12 * mounted,
        rig.position.y + 0.86 * mounted,
        17 + mounted * (1 + forward.z * 0.12),
      )
      this.player.scale.setScalar(1 - 0.3 * mounted)
      this.player.rotation.y = rig.rotation.y
    }
    const airborne = home || fly || rig.position.y > 0.15
    const stride = t * (airborne ? 5 : 2.1)
    this.rig.animal.position.y = (airborne ? 0.08 : 0.015) * Math.cos(stride)
    this.rig.animal.rotation.x = Math.sin(stride) * (airborne ? 0.055 : 0.014)
    this.rig.animal.children.forEach((leg, i) => {
      leg.rotation.x =
        Math.sin(stride + (i === 0 || i === 3 ? 0 : Math.PI)) *
        (airborne ? 0.48 : 0.075)
    })
    let packed = 0
    for (const id in s.parcels) if (s.parcels[id].phase === 'carried') packed++
    for (let i = 0; i < this.cargo.length; i++)
      this.cargo[i].visible = i < (home ? 3 : packed)
    if (packed > this.lastPackedCount && v.phase === 'warehouse')
      this.pickupAt = s.now
    this.lastPackedCount = packed
    const pickup = clamp01((s.now - this.pickupAt) / 0.85)
    this.pickupGift.visible = !home && v.phase === 'warehouse' && pickup < 1
    if (this.pickupGift.visible) {
      this.pickupGift.position.set(
        -1.1 * (1 - pickup),
        1.25 + Math.sin(pickup * Math.PI) * 0.6,
        11.25 + pickup * 5.35,
      )
      this.pickupGift.rotation.y = pickup * 1.2
    }
    this.keyLight.position.copy(
      rig.visible ? rig.position : this.player.position,
    )
    this.keyLight.position.x += 2
    this.keyLight.position.y += 4
    this.keyLight.position.z += 3
    this.animateCrowd(t, v.flight?.mode === 'sightseeing')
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
    this.deliveryEffects(s)
    this.enemy(s, dt, forward)
    const eye = this.eye,
      aim = this.aim
    if (home) {
      const mobile = this.canvas.clientWidth < 640
      eye.copy(rig.position)
      eye.x += mobile ? 6.6 : 4.6
      eye.y += mobile ? 2.8 : 2.05
      eye.z += mobile ? 7.6 : 6.7
      aim.copy(rig.position)
      aim.x -= 0.93
      aim.y += 1.35
      aim.z += 1.0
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
      eye.y += 3
      eye.z += 5
      aim.copy(this.player.position)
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
  private deliveryEffects(s: RunState) {
    while (this.receiptIndex < s.receipts.length) {
      const receipt = s.receipts[this.receiptIndex++],
        h = HOUSES.find((h) => h.id === receipt.houseId)
      if (!h || s.now - receipt.deliveredAt > 1.4) continue
      const d = this.deliveries[this.nextDelivery++ % this.deliveries.length]
      d.from.copy(this.rig.root.position)
      d.from.y += 1.05
      d.to.set(h.x, 7.9, h.z)
      d.at = receipt.deliveredAt
    }
    for (const d of this.deliveries) {
      const age = s.now - d.at,
        q = clamp01(age / 0.72)
      d.gift.visible = age >= 0 && age < 0.72
      if (d.gift.visible) {
        d.gift.position.lerpVectors(d.from, d.to, smooth(q))
        d.gift.position.y += Math.sin(q * Math.PI) * 1.3
        d.gift.rotation.set(q * 0.5, q * 3, 0)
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
  private enemy(s: RunState, dt: number, f: T.Vector3) {
    const active = s.attacks.current,
      current = s.vehicle.flight
    if (active) this.knownAttack = active
    const a = active ?? this.knownAttack
    const theft = s.thefts[s.thefts.length - 1]
    const stolen = !!a && theft?.attackId === a.attackId
    const lingering = stolen && s.now < theft.at + 1 && !!current
    this.krampus.visible =
      !!a && (!!active || lingering) && s.phase !== 'finished'
    this.dangerRing.visible =
      !!current && !!active && active.phase !== 'retreat'
    if (!a || !this.krampus.visible) {
      if (this.clip) {
        this.mixer?.stopAllAction()
        this.clip = ''
      }
      this.knownAttack = null
      return
    }
    const age = s.now - a.warnedAt,
      u = s.now - a.strikeAt
    const clip =
      age < 0.16
        ? 'approach'
        : age < 0.3
          ? 'idle'
          : u < -0.5
            ? 'telegraph'
            : u < 0
              ? 'lunge'
              : stolen && u < 0.4
                ? 'steal'
                : 'retreat'
    if (clip !== this.clip) {
      this.mixer?.stopAllAction()
      this.clips[clip]
        ?.reset()
        .setDuration(
          clip === 'telegraph'
            ? 1.2
            : clip === 'lunge'
              ? 0.5
              : clip === 'steal'
                ? 0.4
                : clip === 'retreat'
                  ? stolen
                    ? 0.6
                    : 1
                  : 0.16,
        )
        .play()
      this.clip = clip
    }
    if (this.stolenGift) this.stolenGift.visible = stolen && u >= 0
    if (s.phase === 'active') this.mixer?.update(dt)
    const center = this.dangerWorld
      .copy(this.rig.root.position)
      .addScaledVector(
        this.right,
        a.dangerCenter.lateral - (current?.offset.lateral ?? 0),
      )
    center.y += a.dangerCenter.vertical - (current?.offset.vertical ?? 0)
    this.dangerRing.position.copy(center)
    this.dangerRing.rotation.y = Math.atan2(f.x, f.z)
    this.dangerRing.material.opacity = 0.75 + 0.23 * Math.cos(age * 12)
    const dir = this.foeDirection
    if (a.direction === 'above') dir.set(0, 1, 0)
    else if (a.direction === 'left' || a.direction === 'right')
      dir.copy(this.right).multiplyScalar(a.direction === 'left' ? -1 : 1)
    else dir.copy(f).multiplyScalar(a.direction === 'front' ? 1 : -1)
    const distance =
      u < -0.5 ? 6 - Math.min(1.5, age) : u < 0 ? 1 + 7 * -u : 1 + u * 8
    this.krampus.position.copy(center).addScaledVector(dir, distance)
    this.krampus.position.y += 0.4
    this.krampus.rotation.y = Math.atan2(-dir.x, -dir.z)
  }
  dispose() {
    this.observer.disconnect()
    this.mixer?.stopAllAction()
    const geometries = new Set<T.BufferGeometry>(),
      materials = new Set<T.Material>(),
      textures = new Set<T.Texture>()
    this.scene.traverse((o) => {
      if (
        o instanceof T.Mesh ||
        o instanceof T.Points ||
        o instanceof T.Sprite
      ) {
        if (o instanceof T.InstancedMesh) o.dispose()
        if (!(o instanceof T.Sprite)) geometries.add(o.geometry)
        const list = Array.isArray(o.material) ? o.material : [o.material]
        for (const mat of list) {
          materials.add(mat)
          for (const val of Object.values(mat))
            if (val instanceof T.Texture) textures.add(val)
        }
      }
    })
    if (this.scene.background instanceof T.Texture)
      textures.add(this.scene.background)
    textures.forEach((tex) => tex.dispose())
    geometries.forEach((geo) => geo.dispose())
    materials.forEach((mat) => mat.dispose())
    this.renderer.dispose()
  }
}
