import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Pieces, deer, house, parcel, pine, santa, team } from './models'
import {
  HOUSES,
  OBSTACLES,
  type RunState,
  type ReindeerType,
} from '../domain/game'

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
function skyMap() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 512
  const ctx = c.getContext('2d')!
  const g = ctx.createLinearGradient(0, 0, 0, 512)
  g.addColorStop(0, '#081827')
  g.addColorStop(0.35, '#103c4b')
  g.addColorStop(0.5, '#75a2a0')
  g.addColorStop(0.58, '#becac1')
  g.addColorStop(1, '#a6c7c9')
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
    ctx.arc(x, y, 0.24 + r * r * 1.4, 0, Math.PI * 2)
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
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.mapping = T.EquirectangularReflectionMapping
  return t
}
function town() {
  const p = new Pieces()
  p.put('box', '#cfdfdd', 0, -0.85, 0, 1100, 1.65, 1100)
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
      '#728e9b',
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
      '#ccdcd9',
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
  private viewDirection = V(0, 0, 1)
  private cameraAim = V()
  private lastSize = ''
  private shift = 0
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
    this.scene.fog = new T.FogExp2(0xacc7c6, 0.003)
    this.scene.add(new T.HemisphereLight(0xe9f5ff, 0xb6a39b, 2.35))
    const moon = new T.DirectionalLight(0xffdfae, 2.5)
    moon.position.set(-75, 90, 40)
    this.scene.add(
      moon,
      town(),
      this.rig.root,
      this.player,
      this.marker,
      this.krampus,
    )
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
      key = [width, height, dpr].join('-')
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
  private animateCrowd(t: number) {
    const d = this.dummy,
      station = this.workLow ? 6 : 12
    this.crowd.count = 24 + station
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
          x = -4 + Math.sin(v) * 52
          z = 10 + lane * 1.4 + (1 - Math.cos(v)) * 38
          y = 0.08 + Math.sin(v / 2) * 18
          rot = Math.PI / 2 - v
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
        const j = i - 24
        x = -6.1 + (j % 6) * 2.35
        z = 8 + Math.floor(j / 6) * 2.1
        rot = Math.sin(a * 4) * 0.72
        y = 0.05 + 0.1 * Math.sin(a * 8)
      }
      d.position.set(x, y, z)
      d.rotation.set(i >= 24 ? Math.max(0, Math.sin(a * 9)) * 0.28 : 0, rot, 0)
      d.scale.setScalar(scale)
      d.updateMatrix()
      this.crowd.setMatrixAt(i, d.matrix)
    }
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
      this.rig.animal.geometry.dispose()
      this.rig.root.remove(this.rig.animal)
      this.rig.animal = deer(kind)
      this.rig.animal.position.z = 3.1
      this.rig.root.add(this.rig.animal)
      this.kind = kind
    }
    const t = home ? (this.visualAt += dt) : s.now
    if (s.runId !== this.lastRun) {
      this.lastRun = s.runId ?? ''
      this.readyFrame = true
    }
    const v = s.vehicle,
      fly = v.phase === 'flying',
      vPos = V(v.position.x, v.position.y, v.position.z)
    const forward = V(v.forward.x, 0, v.forward.z)
    if (forward.lengthSq() < 0.1) forward.set(0, 0, 1)
    forward.normalize()
    this.rig.root.visible = home || v.phase !== 'warehouse'
    this.player.visible = !home && !fly && v.phase !== 'landing'
    this.player.position.copy(this.warehousePose)
    this.player.rotation.y = Math.PI
    const progress =
      1 - Math.min(1, Math.max(0, (v.completesAt ?? s.now) - s.now))
    this.rig.root.position.copy(fly ? vPos : V(0, 0, 18))
    this.rig.root.rotation.set(0, Math.atan2(forward.x, forward.z), 0)
    if (home) {
      this.rig.root.position.set(0, 16 + Math.sin(t * 0.8) * 0.11, 30)
      this.rig.root.rotation.set(0.025, -0.72, -0.075)
    } else if (v.phase === 'summoning') {
      this.rig.root.position.y = (1 - progress) * 7
      this.rig.root.position.z += 8 * (1 - progress)
    } else if (v.phase === 'boarding') {
      this.player.position.lerp(V(0, 1.3, 18), progress)
    } else if (v.phase === 'landing') {
      this.rig.root.position.y = 12 * (1 - progress)
    }
    this.rig.animal.rotation.x = Math.sin(t * (fly || home ? 4 : 1.8)) * 0.035
    if (fly && !steady)
      this.rig.root.rotation.z = -(v.flight?.input.lateral ?? 0) * 0.12
    this.animateCrowd(t)
    this.glitter.position.set(
      this.rig.root.position.x,
      Math.floor((t * 0.7) % 5) * -0.08,
      this.rig.root.position.z,
    )
    const target = HOUSES.find((h) => h.id === v.flight?.leg.targetHouseId)
    this.marker.visible = !!target && fly && v.flight?.mode === 'delivery'
    if (target) {
      this.marker.position.set(target.x, 8.1 + Math.sin(t * 4) * 0.18, target.z)
      this.marker.scale.setScalar(1 + Math.sin(t * 3) * 0.045)
    }
    this.enemy(s, dt, forward)
    const right = V(-forward.z, 0, forward.x)
    let eye: T.Vector3, aim: T.Vector3
    if (home) {
      const ctr = this.rig.root.position.clone(),
        wide = this.camera.aspect > 1.35
      const off = wide ? V(5, 2.05, 7.0) : V(5.8, 2.2, 6.6)
      eye = ctr.clone().add(off)
      aim = ctr.clone().add(wide ? V(-1.65, 1.1, 2.9) : V(-0.4, 1.1, 1.95))
    } else if (fly) {
      eye = vPos
        .clone()
        .addScaledVector(forward, -8)
        .addScaledVector(right, 2)
        .add(V(0, 5, 0))
      aim = vPos
        .clone()
        .addScaledVector(forward, 3.8)
        .add(V(0, 1.25, 0))
    } else {
      const base = this.player.position
      eye = base.clone().add(V(2.5, 3, 5))
      aim = base.clone().add(V(0, 1.25, -0.9))
    }
    const blend = this.readyFrame || home ? 1 : 1 - Math.exp(-dt / 0.14)
    this.camera.position.lerp(eye, blend)
    this.cameraAim.lerp(aim, blend)
    this.camera.lookAt(this.cameraAim)
    this.readyFrame = false
    this.renderer.render(this.scene, this.camera)
  }
  private enemy(s: RunState, dt: number, f: T.Vector3) {
    const a = s.attacks.current
    this.krampus.visible = !!a
    if (!a) {
      if (this.clip) {
        this.mixer?.stopAllAction()
        this.clip = ''
      }
      return
    }
    const age = s.now - a.warnedAt,
      u = s.now - a.strikeAt,
      stolen = s.thefts.some((h) => h.attackId === a.attackId)
    const clip =
      age < 0.22
        ? 'approach'
        : a.phase === 'telegraph'
          ? 'telegraph'
          : a.phase === 'lunge'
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
            ? 1.28
            : clip === 'lunge'
              ? 0.5
              : clip === 'steal'
                ? 0.4
                : clip === 'retreat'
                  ? stolen
                    ? 0.6
                    : 1
                  : 0.22,
        )
        .play()
      this.clip = clip
    }
    if (this.stolenGift) this.stolenGift.visible = stolen
    if (s.phase === 'active') this.mixer?.update(dt)
    const pos = this.rig.root.position,
      right = V(-f.z, 0, f.x)
    const dir =
      a.direction === 'left'
        ? right.multiplyScalar(-1)
        : a.direction === 'right'
          ? right
          : a.direction === 'above'
            ? V(0, 1, 0)
            : f.clone().multiplyScalar(a.direction === 'front' ? 1 : -1)
    const d =
      a.phase === 'telegraph'
        ? 6 - Math.min(1.5, age)
        : a.phase === 'lunge'
          ? 1 + 7 * Math.max(0, -u)
          : 1 + u * 8
    this.krampus.position.copy(pos).addScaledVector(dir, d)
    this.krampus.position.y += 0.4
    this.krampus.rotation.y = Math.atan2(
      pos.x - this.krampus.position.x,
      pos.z - this.krampus.position.z,
    )
  }
  dispose() {
    this.observer.disconnect()
    this.mixer?.stopAllAction()
    this.scene.traverse((o) => {
      if (o instanceof T.Mesh) o.geometry.dispose()
    })
    ;(this.scene.background as T.Texture)?.dispose()
    this.renderer.dispose()
  }
}
