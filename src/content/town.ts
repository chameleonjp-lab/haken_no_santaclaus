import type {
  CubicCurve,
  FlightPath,
  Vec3,
  Rental,
  ReindeerType,
  Gift,
} from '../domain/types'
export const RENTALS: Record<ReindeerType, Rental> = {
  large: { reindeerType: 'large', capacity: 6, forwardSpeed: 9 },
  medium: { reindeerType: 'medium', capacity: 4, forwardSpeed: 12 },
  small: { reindeerType: 'small', capacity: 2, forwardSpeed: 18 },
}
const point = (x: number, z: number): Vec3 => ({ x, y: 12, z })
// Four columns on each side of the central avenue; addresses are local to a block.
export const TOWN_LIMIT = 240
export const BLOCKS = Array.from('ABCDEFGH', (id, i) => ({
  id, x: -162 + 108 * (i % 4), z: i < 4 ? -76 : 76,
}))
export const HOUSES = BLOCKS.flatMap(block =>
  Array.from({ length: 25 }, (_, i) => ({
    ...point(block.x + ((i % 5) - 2) * 19, block.z + (Math.floor(i / 5) - 2) * 19),
    id: block.id + String(i + 1).padStart(2, '0'),
    block: block.id,
  })),
)
export const HOUSE_BY_ID = new Map(HOUSES.map(h => [h.id, h]))
export const OBSTACLES = [
  [-108, -78], [108, 78], [0, -93], [-108, 107],
].map(([x, z], i) => ({ id: 'O0' + (i + 1), x, z }))
// 79 is coprime to 200. F08 gives the first shift a nearby delivery.
export const ORDER_HOUSES = HOUSES.map((_, i) => HOUSES[(132 + 79 * i) % HOUSES.length].id)
export const GIFTS: Gift[] = [
  'bear',
  'train',
  'book',
  'ball',
  'book',
  'ball',
  'bear',
  'train',
  'train',
  'bear',
  'book',
  'ball',
]
export const DEPOT = point(0, 18)
// Only depot-to-address distance earns points. Detours do not change the fee.
export function deliveryFee(house: { x: number; z: number }) {
  return 100 + Math.floor(Math.hypot(house.x - DEPOT.x, house.z - DEPOT.z))
}
export const LOOP = ['W', 'V1', 'V2', 'V3', 'V4'] as const
const nodes: Record<string, Vec3> = {
  W: DEPOT,
  V1: point(-210, -210),
  V2: point(210, -210),
  V3: point(210, 210),
  V4: point(-210, 210),
  ...Object.fromEntries(HOUSES.map((h) => [h.id, h])),
}
const corners = OBSTACLES.flatMap((o) =>
  [-1, 1].flatMap((x) =>
    [-1, 1].map((z) => point(o.x + x * 9.6, o.z + z * 9.6)),
  ),
)
export const lerp = (a: Vec3, b: Vec3, t: number): Vec3 => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  z: a.z + (b.z - a.z) * t,
})
const dist = (a: Vec3, b: Vec3) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
function visible(a: Vec3, b: Vec3) {
  return OBSTACLES.every((o) => {
    let lo = 0,
      hi = 1
    for (const k of ['x', 'z'] as const) {
      const d = b[k] - a[k],
        r = 8.6
      if (Math.abs(d) < 1e-10) {
        if (Math.abs(a[k] - o[k]) > r) return true
        continue
      }
      const t1 = (o[k] - r - a[k]) / d,
        t2 = (o[k] + r - a[k]) / d
      lo = Math.max(lo, Math.min(t1, t2))
      hi = Math.min(hi, Math.max(t1, t2))
    }
    return hi < lo
  })
}
function waypoints(a: Vec3, b: Vec3) {
  if (visible(a, b)) return [a, b]
  const ps = [a, b, ...corners],
    costs = ps.map(() => Infinity),
    prev = ps.map(() => -1),
    seen = new Set<number>()
  costs[0] = 0
  while (!seen.has(1)) {
    let i = -1
    for (let j = 0; j < ps.length; j++)
      if (!seen.has(j) && (i < 0 || costs[j] < costs[i])) i = j
    if (i < 0 || !Number.isFinite(costs[i])) throw Error('No safe path')
    seen.add(i)
    for (let j = 0; j < ps.length; j++) {
      const cost = costs[i] + dist(ps[i], ps[j])
      if (!seen.has(j) && cost < costs[j] && visible(ps[i], ps[j])) {
        costs[j] = cost
        prev[j] = i
      }
    }
  }
  const result = [b]
  for (let i = prev[1]; i >= 0; i = prev[i]) result.unshift(ps[i])
  return result
}
const line = (a: Vec3, b: Vec3): CubicCurve => ({
  p0: a,
  p1: lerp(a, b, 1 / 3),
  p2: lerp(a, b, 2 / 3),
  p3: b,
})
const evalCurve = (c: CubicCurve, t: number) =>
  lerp(
    lerp(lerp(c.p0, c.p1, t), lerp(c.p1, c.p2, t), t),
    lerp(lerp(c.p1, c.p2, t), lerp(c.p2, c.p3, t), t),
    t,
  )
const cache = new Map<string, FlightPath>()
export function getPath(from: string, to: string): FlightPath {
  const pathId = from + '>' + to,
    old = cache.get(pathId)
  if (old) return old
  if (!nodes[from] || !nodes[to] || from === to)
    throw Error('Invalid path ' + pathId)
  const ps = waypoints(nodes[from], nodes[to]),
    curves: CubicCurve[] = []
  let start = ps[0]
  for (let i = 1; i < ps.length - 1; i++) {
    const p = ps[i],
      pre = lerp(p, ps[i - 1], Math.min(0.25, 1 / dist(p, ps[i - 1]))),
      post = lerp(p, ps[i + 1], Math.min(0.25, 1 / dist(p, ps[i + 1])))
    curves.push(line(start, pre), {
      p0: pre,
      p1: lerp(pre, p, 2 / 3),
      p2: lerp(post, p, 2 / 3),
      p3: post,
    })
    start = post
  }
  curves.push(line(start, ps[ps.length - 1]))
  let length = 0
  const arcTable = curves.flatMap((c, curveIndex) => {
    let last = c.p0
    const n = Math.max(
      2,
      Math.ceil(dist(c.p0, c.p3) / 2),
      curves.length > 1 ? 10 : 2,
    )
    return Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n,
        pos = evalCurve(c, t)
      length += dist(last, pos)
      last = pos
      return { distance: length, curveIndex, t }
    })
  })
  const path = {
    pathId,
    fromNodeId: from,
    toNodeId: to,
    curves,
    arcTable,
    length,
  }
  cache.set(pathId, path)
  return path
}
export function samplePath(p: FlightPath, d: number) {
  const a = p.arcTable
  let lo = 0,
    hi = a.length - 1
  d = Math.max(0, Math.min(p.length, d))
  while (hi - lo > 1) {
    const m = (hi + lo) >> 1
    if (a[m].distance <= d) lo = m
    else hi = m
  }
  const l = a[lo],
    h = a[hi],
    u = (d - l.distance) / (h.distance - l.distance || 1),
    t = l.t + (h.t - l.t) * u,
    c = p.curves[l.curveIndex]
  const k = lerp(lerp(c.p0, c.p1, t), lerp(c.p1, c.p2, t), t),
    v = lerp(lerp(c.p1, c.p2, t), lerp(c.p2, c.p3, t), t),
    n = dist(k, v) || 1
  const forward = { x: (v.x - k.x) / n, y: 0, z: (v.z - k.z) / n }
  return {
    position: evalCurve(c, t),
    forward,
    right: { x: -forward.z, y: 0, z: forward.x },
  }
}
export function clearance(p: Vec3, o: (typeof OBSTACLES)[number]) {
  return (
    Math.hypot(
      Math.max(0, Math.abs(p.x - o.x) - 6),
      Math.max(0, -p.y, p.y - 20),
      Math.max(0, Math.abs(p.z - o.z) - 6),
    ) - 1.25
  )
}
type ContentIssue = { id: string; field: string; message: string }
let errors: ContentIssue[] | undefined
export function validateContent() {
  if (errors) return errors
  errors = []
  for (const [id, node] of Object.entries(nodes)) {
    if (OBSTACLES.some((o) => clearance(node, o) + 1.25 < 8)) {
      errors.push({
        id,
        field: 'arrival',
        message: 'Delivery or departure zone intersects an obstacle margin',
      })
    }
  }
  if (
    BLOCKS.length !== 8 ||
    BLOCKS.some(b => HOUSES.filter(h => h.block === b.id).length !== 25) ||
    HOUSE_BY_ID.size !== 200 ||
    new Set(HOUSES.map(h => h.x + '/' + h.z)).size !== 200 ||
    HOUSES.some(h => Math.max(Math.abs(h.x), Math.abs(h.z)) > TOWN_LIMIT - 6) ||
    ORDER_HOUSES.length !== 200 ||
    new Set(ORDER_HOUSES).size !== 200 ||
    GIFTS.length !== 12 ||
    ORDER_HOUSES.some((id) => !HOUSES.some((h) => h.id === id))
  ) {
    errors.push({
      id: 'offers',
      field: 'sequence',
      message: 'Invalid order sequence',
    })
  }
  // Only the sightseeing loop follows fixed paths. Delivery is steered in world space.
  for (const [i, a] of LOOP.entries()) {
    const b = LOOP[(i + 1) % LOOP.length]
    const p = getPath(a, b)
    const check = (field: string, message: string) =>
      errors!.push({ id: p.pathId, field, message })
    if (
      !Number.isFinite(p.length) ||
      p.length <= 18 ||
      dist(samplePath(p, 0).position, nodes[a]) > 1e-7 ||
      dist(samplePath(p, p.length).position, nodes[b]) > 1e-7
    )
      check('endpoints', 'Invalid terminal approach')
    for (let i = 1; i < p.curves.length; i++) {
      const left = p.curves[i - 1],
        right = p.curves[i]
      if (dist(left.p3, right.p0) > 1e-8) check('join', 'Discontinuous path')
    }
    for (let d = 0; d <= p.length; d += 0.5) {
      const { position: pos } = samplePath(p, d)
      if (Math.max(Math.abs(pos.x), Math.abs(pos.z)) + 4 + 1.25 > 240) {
        check('town', 'Evasion leaves town')
        break
      }
      if (OBSTACLES.some((o) => clearance(pos, o) < 2)) {
        check('clearance', 'Unsafe centerline')
        break
      }
    }
  }
  return errors
}
