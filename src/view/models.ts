import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Bake the small painted wooden pieces into one draw call per moving part.
const material = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.84,
  flatShading: true,
})
// Use painted luminous panes inside the same packed geometry and draw call.
material.onBeforeCompile = (shader) => {
  shader.vertexShader =
    'attribute float lamp; varying float vLamp;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\n vLamp = lamp;',
    )
  shader.fragmentShader =
    'varying float vLamp;\n' +
    shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vLamp;',
    )
}
const lamps = new Set([
  '#ffca72',
  '#ffe3a1',
  '#ffc46e',
  '#ffc878',
  '#ffe5a3',
  '#ffd289',
])
const geos = {
  box: new T.BoxGeometry(1, 1, 1),
  ball: new T.SphereGeometry(1, 12, 9),
  pine: new T.ConeGeometry(1, 1, 9),
  cone: new T.ConeGeometry(1, 1, 16),
  tube: new T.CylinderGeometry(1, 1, 1, 8),
}
const shape = new T.Object3D()
export class Pieces {
  parts: T.BufferGeometry[] = []
  put(
    kind: keyof typeof geos,
    color: string,
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    shape.position.set(x, y, z)
    shape.rotation.set(rx, ry, rz)
    shape.scale.set(sx, sy, sz)
    shape.updateMatrix()
    const g = geos[kind].index ? geos[kind].toNonIndexed() : geos[kind].clone()
    g.applyMatrix4(shape.matrix)
    const c = new T.Color(color),
      colors = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < colors.length; i += 3) {
      colors[i] = c.r
      colors[i + 1] = c.g
      colors[i + 2] = c.b
    }
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    g.setAttribute(
      'lamp',
      new T.BufferAttribute(
        new Float32Array(g.attributes.position.count).fill(
          lamps.has(color) ? 1.75 : 0,
        ),
        1,
      ),
    )
    this.parts.push(g)
    return this
  }
  rod(color: string, a: number[], b: number[], r: number) {
    const v = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    const q = new T.Quaternion().setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      v.clone().normalize(),
    )
    const e = new T.Euler().setFromQuaternion(q)
    return this.put(
      'tube',
      color,
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      (a[2] + b[2]) / 2,
      r,
      v.length(),
      r,
      e.x,
      e.y,
      e.z,
    )
  }
  mesh() {
    const geom = mergeGeometries(this.parts, false)!
    this.parts.forEach((g) => g.dispose())
    this.parts = []
    return new T.Mesh(geom, material)
  }
}
const red = '#a82530',
  fur = '#fff1d9',
  skin = '#eaa778',
  boot = '#332a32',
  brass = '#e9ae54'
export function santa(seated = false) {
  const p = new Pieces()
  p.put('ball', red, 0, 0.89, 0, 0.46, 0.55, 0.36).put(
    'ball',
    fur,
    0,
    0.53,
    0,
    0.44,
    0.16,
    0.35,
  )
  p.put('ball', boot, 0, 0.78, 0, 0.454, 0.09, 0.366).put(
    'box',
    brass,
    0,
    0.78,
    0.366,
    0.16,
    0.13,
    0.04,
  )
  p.put('ball', skin, 0, 1.51, 0.02, 0.3, 0.3, 0.28).put(
    'ball',
    fur,
    0,
    1.36,
    0.21,
    0.31,
    0.27,
    0.16,
  )
  p.put('ball', skin, 0, 1.53, 0.3, 0.092, 0.082, 0.083)
  for (const s of [-1, 1]) {
    p.put('ball', boot, 0.12 * s, 1.59, 0.27, 0.028, 0.032, 0.022)
    p.rod(
      red,
      [0.32 * s, 1.16, 0],
      [0.47 * s, 0.87, seated ? 0.36 : 0.12],
      0.13,
    )
    p.put(
      'ball',
      '#426455',
      0.47 * s,
      0.85,
      seated ? 0.4 : 0.15,
      0.13,
      0.14,
      0.12,
    )
    p.rod(
      red,
      [s * 0.19, 0.51, 0],
      [s * 0.21, 0.24, seated ? 0.36 : 0.01],
      0.15,
    )
    p.put('ball', boot, s * 0.21, 0.13, seated ? 0.42 : 0.09, 0.16, 0.17, 0.23)
  }
  p.put('cone', red, 0, 1.94, -0.02, 0.33, 0.57, 0.32, -0.23, 0, -0.14)
    .put('ball', fur, 0, 1.72, 0.01, 0.33, 0.105, 0.3)
    .put('ball', fur, 0.045, 2.21, -0.09, 0.087, 0.087, 0.087)
  return p.mesh()
}
export function deer(kind: string, movingLegs = false) {
  const p = new Pieces(),
    hide =
      kind === 'small' ? '#e6b582' : kind === 'large' ? '#695049' : '#ad7752',
    hoof = '#493e42'
  const legs: T.Group[] = []
  p.put('ball', hide, 0, 1.1, 0, 0.35, 0.44, 0.71).put(
    'ball',
    fur,
    0,
    1.16,
    0.49,
    0.28,
    0.36,
    0.21,
  )
  p.rod(hide, [0, 1.22, 0.38], [0, 1.8, 0.67], 0.22)
    .put('ball', hide, 0, 1.85, 0.77, 0.25, 0.28, 0.37)
    .put('ball', '#e7c5a1', 0, 1.75, 1.02, 0.19, 0.15, 0.24)
    .put('ball', '#8e312f', 0, 1.79, 1.24, 0.1, 0.085, 0.07)
    .put('ball', fur, 0, 1.28, -0.65, 0.12, 0.14, 0.21)
  for (const s of [-1, 1]) {
    p.put(
      'ball',
      hide,
      s * 0.265,
      2.02,
      0.68,
      0.18,
      0.095,
      0.08,
      0,
      0,
      s * 0.4,
    ).put('ball', hoof, s * 0.205, 1.9, 0.91, 0.037, 0.047, 0.044)
    const a = [s * 0.14, 2.07, 0.66],
      b = [s * 0.33, 2.42, 0.41],
      c = [s * 0.51, 2.73, 0.29]
    p.rod('#bb925e', a, b, 0.058)
      .rod('#d4af76', b, c, 0.045)
      .rod('#cfaa75', b, [s * 0.54, 2.49, 0.69], 0.039)
      .rod('#d9b984', [s * 0.41, 2.58, 0.36], [s * 0.29, 2.76, 0.51], 0.034)
    for (const z of [-0.43, 0.42]) {
      const step = s * z > 0 ? 0.12 : -0.09
      const leg = movingLegs ? new Pieces() : p
      leg
        .rod(hide, [s * 0.21, 0.91, z], [s * 0.23, 0.49, z + step], 0.09)
        .rod(
          '#795641',
          [s * 0.23, 0.5, z + step],
          [s * 0.24, 0.17, z + step - 0.07],
          0.061,
        )
      leg.put('ball', hoof, s * 0.24, 0.11, z + step - 0.02, 0.084, 0.09, 0.12)
      if (movingLegs) {
        const pivot = new T.Group(),
          mesh = leg.mesh()
        pivot.position.set(s * 0.21, 0.91, z)
        mesh.position.copy(pivot.position).multiplyScalar(-1)
        pivot.add(mesh)
        legs.push(pivot)
      }
    }
  }
  p.put('ball', '#a33337', 0, 1.49, 0.54, 0.239, 0.07, 0.23).put(
    'ball',
    brass,
    0,
    1.36,
    0.75,
    0.065,
    0.082,
    0.058,
  )
  const m = p.mesh()
  for (const leg of legs) m.add(leg)
  m.scale.setScalar(kind === 'small' ? 0.82 : kind === 'large' ? 1.21 : 1)
  return m
}
export function parcel(
  p: Pieces,
  x: number,
  y: number,
  z: number,
  size: number,
  color: string,
) {
  p.put('box', color, x, y, z, size, size * 0.85, size * 0.83)
    .put('box', brass, x, y, z, size * 0.14, size * 0.86, size * 0.84)
    .put('box', brass, x, y + size * 0.43, z, size * 1.01, 0.023, size * 0.12)
}
export function sleigh() {
  const p = new Pieces()
  p.put('box', '#85242e', 0, 0.55, -0.12, 1.29, 0.22, 2.2)
    .put('box', '#b23d39', 0, 0.83, -1.09, 1.34, 0.68, 0.14, -0.15)
    .put('box', '#783137', 0, 0.88, -0.1, 1.14, 0.19, 0.54)
  for (const s of [-1, 1]) {
    const x = s * 0.61
    p.put('box', '#b93438', x, 0.78, -0.14, 0.14, 0.47, 2.15)
      .put('box', brass, x, 1.02, -0.14, 0.15, 0.056, 2.18)
      .put('ball', '#c84740', x, 0.98, 0.9, 0.092, 0.35, 0.24, -0.5)
    const pts = [
      [x, 0.12, -1.4],
      [x, 0.12, 0.97],
      [x, 0.2, 1.3],
      [x, 0.38, 1.49],
      [x, 0.53, 1.53],
      [x, 0.55, 1.41],
    ]
    pts.slice(1).forEach((b, i) => p.rod(brass, pts[i], b, 0.052))
    for (const z of [-0.74, 0.65])
      p.rod(brass, [x, 0.15, z], [x, 0.48, z + 0.08], 0.055)
  }
  const root = new T.Group()
  root.add(p.mesh())
  const rider = santa(true)
  rider.scale.setScalar(0.7)
  rider.position.set(0, 0.86, 0.12)
  root.add(rider)
  return { root, rider }
}
export function team(kind: string) {
  const root = new T.Group(),
    sled = sleigh(),
    animal = deer(kind, true)
  animal.position.z = 3.1
  root.add(sled.root, animal)
  const lines = new Pieces()
  for (const s of [-1, 1])
    lines.rod(
      '#c19855',
      [s * 0.46, 1, 0.7],
      [s * 0.23, 1.39 * animal.scale.x, 3.57],
      0.024,
    )
  root.add(lines.mesh())
  return { root, animal, rider: sled.rider }
}
export function pine(p: Pieces, x: number, y: number, z: number, h: number) {
  p.put('tube', '#5e5054', x, y + h * 0.2, z, h * 0.064, h * 0.4, h * 0.064)
  for (let n = 0; n < 3; n++) {
    const cy = y + h * (0.4 + n * 0.206),
      r = h * (0.28 - n * 0.052),
      hh = h * (0.58 - n * 0.09)
    p.put(
      'pine',
      n === 1 ? '#225752' : '#184741',
      x,
      cy,
      z,
      r,
      hh,
      r,
      0,
      n * 0.77,
    )
    p.put(
      'pine',
      '#dbece4',
      x,
      cy + hh * 0.13,
      z,
      r * 0.78,
      hh * 0.79,
      r * 0.78,
      0,
      n * 0.77,
    )
  }
}
export function house(
  p: Pieces,
  x: number,
  z: number,
  w: number,
  h: number,
  color: string,
) {
  const d = w * 0.86
  p.put('box', color, x, h * 0.45, z, w, h * 0.9, d)
  // A pair of snow-laden roof planes, ridge along z.
  for (const s of [-1, 1]) {
    p.put(
      'box',
      '#694c52',
      x + s * w * 0.278,
      h * 0.97,
      z,
      w * 0.67,
      h * 0.065,
      d * 1.18,
      0,
      0,
      -s * 0.47,
    ).put(
      'box',
      '#eef3e9',
      x + s * w * 0.278,
      h * 1.02,
      z,
      w * 0.68,
      h * 0.065,
      d * 1.2,
      0,
      0,
      -s * 0.47,
    )
    p.put(
      'box',
      '#573d42',
      x + s * w * 0.27,
      h * 0.48,
      z + d * 0.505,
      w * 0.26,
      h * 0.32,
      0.12,
    )
      .put(
        'box',
        '#ffca72',
        x + s * w * 0.27,
        h * 0.48,
        z + d * 0.52,
        w * 0.21,
        h * 0.26,
        0.12,
      )
      .put(
        'box',
        '#92634f',
        x + s * w * 0.27,
        h * 0.48,
        z + d * 0.54,
        w * 0.025,
        h * 0.26,
        0.12,
      )
      .put(
        'box',
        '#ffe3a1',
        x + s * w * 0.506,
        h * 0.46,
        z,
        w * 0.025,
        h * 0.23,
        d * 0.28,
      )
  }
  p.put(
    'box',
    '#6f504e',
    x + w * 0.24,
    h * 1.12,
    z - d * 0.22,
    w * 0.14,
    h * 0.3,
    w * 0.13,
  )
    .put(
      'box',
      '#f8f2df',
      x + w * 0.24,
      h * 1.27,
      z - d * 0.22,
      w * 0.17,
      h * 0.044,
      w * 0.16,
    )
    .put('box', '#58464b', x, h * 0.24, z + d * 0.51, w * 0.15, h * 0.46, 0.14)
}
