import { mountTravel, ramp } from '../../src/view/motion-state'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { HumanMotion } from '../../src/view/human-motion'
import { KrampusMotion } from '../../src/view/krampus-motion'
import { broadAntlerGait, ReindeerMotion } from '../../src/view/reindeer-motion'

// Use the shipped hierarchy and bind transforms without decoding textures in Node.
function skeleton(file: string) {
  const raw = readFileSync(`public/models/${file}.glb`)
  type Node = {
    name: string
    matrix?: number[]
    translation?: number[]
    rotation?: number[]
    scale?: number[]
    children?: number[]
  }
  const gltf = JSON.parse(
    raw.subarray(20, 20 + raw.readUInt32LE(12)).toString(),
  )
  const root = new T.Group(),
    nodes: T.Bone[] = gltf.nodes.map((n: Node) => {
      const b = new T.Bone()
      b.name = n.name
      if (n.matrix)
        new T.Matrix4()
          .fromArray(n.matrix)
          .decompose(b.position, b.quaternion, b.scale)
      if (n.translation) b.position.fromArray(n.translation)
      if (n.rotation) b.quaternion.fromArray(n.rotation)
      if (n.scale) b.scale.fromArray(n.scale)
      return b
    })
  gltf.nodes.forEach((node: Node, i: number) =>
    node.children?.forEach((c) => nodes[i].add(nodes[c])),
  )
  gltf.scenes[0].nodes.forEach((i: number) => root.add(nodes[i]))
  return root
}
test('大型の対角の脚が同時に前へ出て、蹄・尾先・左右の鈴まで動く', () => {
  const model = skeleton('broad-antler-reindeer'),
    clip = broadAntlerGait(model)
  const tracks = clip.tracks.map((t) => t.name)
  for (const name of [
    'ForeHoof_L',
    'HindHoof_R',
    'TailTip',
    'Bell_L',
    'Bell_R',
    'ForeCarpus_R',
  ])
    assert.ok(tracks.includes(name + '.quaternion'), name)
  const mixer = new T.AnimationMixer(model)
  mixer.clipAction(clip).play()
  function x(name: string) {
    return model.getObjectByName(name)!.getWorldPosition(new T.Vector3()).x
  }
  mixer.setTime(0)
  const a = ['ForeHoof_L', 'HindHoof_R', 'ForeHoof_R'].map(x)
  mixer.setTime(0.5)
  const b = ['ForeHoof_L', 'HindHoof_R', 'ForeHoof_R'].map(x)
  assert.ok(a[0] < b[0] && a[1] < b[1] && a[2] > b[2], `${a} vs ${b}`)
})
test('受け渡しでは右前腕に掌底が追従し、倉庫サンタの指は接触後に開く', () => {
  const courier = skeleton('delivery-courier'),
    santa = skeleton('santa')
  const motion = new HumanMotion(courier, santa)
  const frame = {
    time: 1,
    seated: 0,
    phase: 'warehouse' as const,
    progress: 0,
    read: 0,
    nod: 0,
    select: 0,
    pickupAge: 0.4,
    previousPickupAge: Infinity,
    lateral: 0,
    vertical: 0,
    accident: 0,
    returning: false,
    sightseeing: false,
  }
  motion.pose(frame)
  const finger = santa.getObjectByName('Index2_R')!
  const grip = finger.quaternion.clone()
  assert.equal(motion.palm.parent?.name, 'Forearm_R')
  const hand = motion.palm.getWorldPosition(new T.Vector3())
  motion.pose({ ...frame, pickupAge: 0.56 })
  assert.ok(finger.quaternion.angleTo(grip) > 0.25)
  motion.pose(frame)
  assert.ok(
    hand.distanceTo(motion.palm.getWorldPosition(new T.Vector3())) < 1e-8,
  )
})

// Keyframe accessors in these assets are tightly packed float32 arrays.
function sourceClips(file: string) {
  const raw = readFileSync(`public/models/${file}.glb`),
    len = raw.readUInt32LE(12)
  const gltf = JSON.parse(raw.subarray(20, 20 + len).toString()),
    bin = 28 + len
  function floats(i: number) {
    const a = gltf.accessors[i],
      view = gltf.bufferViews[a.bufferView]
    assert.equal(a.componentType, 5126)
    assert.ok(!view.byteStride)
    const width = ({ SCALAR: 1, VEC3: 3, VEC4: 4 } as Record<string, number>)[
        a.type
      ],
      off = bin + (view.byteOffset ?? 0) + (a.byteOffset ?? 0)
    return Array.from({ length: a.count * width }, (_, j) =>
      raw.readFloatLE(off + j * 4),
    )
  }
  type Channel = {
    sampler: number
    target: { node: number; path: 'rotation' | 'translation' | 'scale' }
  }
  return (gltf.animations ?? []).map(
    (a: {
      name: string
      channels: Channel[]
      samplers: { input: number; output: number }[]
    }) =>
      new T.AnimationClip(
        a.name,
        -1,
        a.channels.map((c) => {
          const { node, path } = c.target,
            s = a.samplers[c.sampler],
            property = {
              rotation: 'quaternion',
              translation: 'position',
              scale: 'scale',
            }[path]
          const Track =
            path === 'rotation'
              ? T.QuaternionKeyframeTrack
              : T.VectorKeyframeTrack
          return new Track(
            gltf.nodes[node].name + '.' + property,
            floats(s.input),
            floats(s.output),
          )
        }),
      ),
  ) as T.AnimationClip[]
}
test('3種とも入力8方向に頭と胸の姿勢を変え、操作を離すと元に戻る', () => {
  for (const [kind, file] of [
    ['small', 'reindeer-teal-harness'],
    ['medium', 'reindeer-bell'],
    ['large', 'broad-antler-reindeer'],
  ] as const) {
    const root = skeleton(file),
      rig = new T.Group()
    rig.add(root)
    root.rotation.y = kind === 'small' ? 0 : Math.PI / 2
    const motion = new ReindeerMotion(
      root,
      kind,
      sourceClips(file)[0] ?? broadAntlerGait(root),
    )
    const frame = {
      time: 1,
      phase: 'flying' as const,
      progress: 1,
      home: false,
      strideTime: 0.25,
      lateral: 0,
      vertical: 0,
      alert: 0,
      accident: 0,
    }
    const chest = root.getObjectByName('Chest')!
    function tilt() {
      return new T.Vector3(0, 1, 0).applyQuaternion(
        chest.getWorldQuaternion(new T.Quaternion()),
      ).x
    }
    const head = root.getObjectByName('Head')!, tail = root.getObjectByName('TailBase')!
    const elevation = () => head.getWorldPosition(new T.Vector3()).y - tail.getWorldPosition(new T.Vector3()).y
    motion.update(frame)
    const straight = tilt(), level = elevation()
    for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) {
      if (!x && !y) continue
      const length = Math.hypot(x, y)
      const input = { ...frame, lateral: x / length, vertical: y / length }
      motion.update(input)
      const lean = tilt(), height = elevation()
      if (x) assert.ok((straight - lean) * x > .06, kind + ' bank ' + x + ',' + y)
      if (y) assert.ok((height - level) * y > .1, kind + ' pitch ' + x + ',' + y)
      motion.update(input)
      assert.ok(Math.abs(tilt() - lean) < 1e-6 && Math.abs(elevation() - height) < 1e-6)
    }
    motion.update(frame)
    assert.ok(Math.abs(tilt() - straight) < 1e-6 && Math.abs(elevation() - level) < 1e-6)
  }
})
test('敵の指は同時刻に復元でき、成功時の握りと空振りが実モデルで異なる', () => {
  const root = skeleton('krampus'),
    foe = new T.Group()
  foe.add(root)
  const m = new KrampusMotion(root, sourceClips('krampus'))
  const q = () => root.getObjectByName('Finger1_01_R')!.quaternion.clone()
  m.pose(2.65, true)
  const grip = q()
  m.pose(2.65, false)
  assert.ok(q().angleTo(grip) > 0.3)
  const miss = q()
  m.pose(0.2, false)
  m.pose(2.65, false)
  assert.ok(q().angleTo(miss) < 1e-5)
  m.pose(2, true)
  assert.ok(
    m.socket.getWorldPosition(new T.Vector3()).distanceTo(m.gripSocket) < 1e-5,
  )
})
test('空振りした瞬間は右手を伸ばしたままにしてから引く', () => {
  const root = skeleton('krampus'),
    foe = new T.Group()
  foe.add(root)
  const motion = new KrampusMotion(root, sourceClips('krampus'))
  motion.pose(1.99999, false)
  const strike = motion.socket.getWorldPosition(new T.Vector3())
  for (const t of [2, 2.1, 2.15]) {
    motion.pose(t, false)
    assert.ok(
      motion.socket.getWorldPosition(new T.Vector3()).distanceTo(strike) < 0.03,
      'time ' + t,
    )
  }
  motion.pose(2.45, false)
  assert.ok(
    motion.socket.getWorldPosition(new T.Vector3()).distanceTo(strike) > 0.25,
  )
})
test('受取開始時に棚や作業台の箱が現在地から飛ばない', () => {
  const root = skeleton('santa'),
    motion = new HumanMotion(skeleton('delivery-courier'), root)
  for (const time of [0.4, 2.1, 4.1]) {
    const f = {
      time,
      seated: 0,
      phase: 'warehouse' as const,
      progress: 0,
      read: 0,
      nod: 0,
      select: 0,
      pickupAge: Infinity,
      previousPickupAge: Infinity,
      lateral: 0,
      vertical: 0,
      accident: 0,
      returning: false,
      sightseeing: false,
    }
    motion.pose(f)
    const before = motion.workCenter.clone()
    motion.pose({ ...f, pickupAge: 0 })
    assert.ok(before.distanceTo(motion.parcelCenter) < 0.01)
  }
})
test('降車0.82秒で先に左靴が接地し、その後はもう片方の靴を下ろす', () => {
  const courier = skeleton('delivery-courier'),
    motion = new HumanMotion(courier, skeleton('santa'))
  const points = (progress: number) => {
    const seat = mountTravel('landing', progress)
    courier.position.y = 0.21 * seat
    const f = {
      time: 3 + progress,
      seated: 1 - ramp(0.64, 1, progress),
      phase: 'landing' as const,
      progress,
      read: 0,
      nod: 0,
      select: 0,
      pickupAge: Infinity,
      previousPickupAge: Infinity,
      lateral: 0,
      vertical: 0,
      accident: 0,
      returning: true,
      sightseeing: false,
    }
    motion.pose(f)
    return ['L', 'R'].map(
      (s) =>
        courier
          .getObjectByName('CourierSole_' + s)!
          .getWorldPosition(new T.Vector3()).y,
    )
  }
  const first = points(0.82)
  assert.ok(
    first[0] >= -0.01 && first[0] <= 0.01 && first[1] > 0.04,
    first.join(','),
  )
  const end = points(1)
  assert.ok(
    end.every((x) => Math.abs(x) < 0.01),
    end.join(','),
  )
})

test('握手の上下動で二人の右の手のひらが接したまま動く', () => {
  const courier = skeleton('delivery-courier'), santa = skeleton('santa')
  courier.position.set(.42, 0, 25)
  courier.rotation.y = -1.22
  santa.position.set(-.34, 0, 25)
  santa.rotation.y = 1.16
  const motion = new HumanMotion(courier, santa)
  const heights: number[] = []
  for (const t of [0, .45, .9, 1.35, 1.8]) {
    motion.portrait(t, true)
    const palm = motion.palm.getWorldPosition(new T.Vector3())
    const other = santa.getObjectByName('WorkerPalm_R')!.getWorldPosition(new T.Vector3())
    assert.ok(palm.distanceTo(other) < .05, JSON.stringify({palm,other}))
    heights.push(palm.y)
  }
  assert.ok(Math.max(...heights) - Math.min(...heights) > .05)
})

test('結果画面の跳躍は3種類とも地面を離れ、次の通常姿勢で元に戻る', () => {
  for (const [kind, file] of [
    ['small', 'reindeer-teal-harness'], ['medium', 'reindeer-bell'], ['large', 'broad-antler-reindeer'],
  ] as const) {
    const root = skeleton(file)
    new T.Group().add(root)
    const motion = new ReindeerMotion(root, kind, sourceClips(file)[0] ?? broadAntlerGait(root))
    const frame = { time: Math.PI / 8, phase: 'summoned' as const, progress: 1, home: false,
      watching: true, strideTime: 0, lateral: 0, vertical: 0, alert: 0, accident: 0 }
    motion.update(frame)
    const ground = root.position.y
    motion.update({ ...frame, celebrate: true })
    assert.ok(root.position.y - ground > .3, kind)
    motion.update(frame)
    assert.equal(root.position.y, ground)
  }
})

test('派遣サンタは進路に身を傾け、配達・盗難・事故・そりの迎えに別々の姿勢を取る', () => {
  const courier = skeleton('delivery-courier')
  const motion = new HumanMotion(courier, skeleton('santa'))
  const base = { time: 2, seated: 1, phase: 'flying' as const, progress: 0,
    read: 0, nod: 0, select: 0, pickupAge: Infinity, previousPickupAge: Infinity,
    lateral: 0, vertical: 0, accident: 0, returning: false, sightseeing: false }
  const q = (joint: string) => courier.getObjectByName(joint)!.quaternion.clone()
  const mount = new T.Vector3(-.34, .8, .2)
  const pose = (changes: Partial<Parameters<HumanMotion['pose']>[0]>) => motion.pose({ ...base, ...changes }, mount)
  pose({})
  const neutral = q('Chest'), neutralArm = q('UpperArm_R')
  pose({ lateral: -.7, vertical: .7 })
  const risingLeft = q('Chest')
  pose({ lateral: .7, vertical: -.7 })
  assert.ok(risingLeft.angleTo(q('Chest')) > .35)
  pose({ deliveryAge: .30, deliverySide: 1 })
  const toss = q('UpperArm_R'), lookingRight = q('Head')
  pose({ deliveryAge: .30, deliverySide: -1 })
  assert.ok(q('Head').angleTo(lookingRight) > .25)
  assert.ok(toss.angleTo(neutralArm) > .45)
  pose({ snatch: 1 })
  assert.ok(q('UpperArm_R').angleTo(toss) > .6)
  pose({ accident: 1 })
  const braced = q('Chest'), protectedHead = q('Head')
  assert.ok(braced.angleTo(neutral) > .3)
  pose({ accident: 1, snatch: 1, deliveryAge: .30 })
  assert.ok(q('Chest').angleTo(braced) < .001)
  assert.ok(q('Head').angleTo(protectedHead) < .001)
  pose({ deliveryAge: .9 })
  assert.ok(q('UpperArm_R').angleTo(neutralArm) < .001)
  pose({ phase: 'summoning', seated: 0, progress: 0 })
  const resting = q('UpperArm_R')
  pose({ phase: 'summoning', seated: 0, progress: .3 })
  assert.ok(q('UpperArm_R').angleTo(resting) > .8)
  pose({ phase: 'summoning', seated: 0, progress: 1 })
  assert.ok(q('UpperArm_R').angleTo(resting) < .001)
})
