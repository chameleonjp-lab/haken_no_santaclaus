import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, DoubleSide, DynamicDrawUsage, Mesh, ShaderMaterial, Vector3 } from 'three'

const lifetime = 5
const interval = 1 / 24
const slots = Math.ceil(lifetime / interval) + 2
const lanes = [-.86, .86, -1.03, 1.03, -1.20, 1.20, -1.37, 1.37, -1.54, 1.54]
const colors = ['#c1edff', '#ffcf66', '#71f8cb', '#ff9cba', '#fff1a3']
const verticesPerSlot = lanes.length * 4

// A fixed ring of short ribbons. Only the segment at the rear runners changes each frame.
export class SleighTrail {
  private position = new BufferAttribute(new Float32Array(slots * verticesPerSlot * 3), 3).setUsage(DynamicDrawUsage)
  private born = new BufferAttribute(new Float32Array(slots * verticesPerSlot), 1).setUsage(DynamicDrawUsage)
  private geometry = new BufferGeometry()
  private material = new ShaderMaterial({
    uniforms: { now: { value: 0 } },
    vertexShader: `
      attribute float born;
      attribute vec3 tint;
      attribute float edge;
      uniform float now;
      varying float opacity;
      varying float side;
      varying vec3 shade;
      void main() {
        opacity = clamp(1.0 - (now - born) / 5.0, 0.0, 1.0);
        side = edge;
        shade = tint;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying float opacity;
      varying float side;
      varying vec3 shade;
      void main() {
        gl_FragColor = vec4(shade, opacity * (1.0 - side * side) * .85);
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
  })
  readonly mesh = new Mesh(this.geometry, this.material)
  private start = new Vector3()
  private tip = new Vector3()
  private startYaw = 0
  private startAt = -Infinity
  private lastFlightAt = -Infinity
  private slot = 0

  constructor() {
    const tint = new Float32Array(slots * verticesPerSlot * 3)
    const edge = new Float32Array(slots * verticesPerSlot)
    const indices = []
    const palette = colors.map(color => new Color(color))
    for (let v = 0; v < edge.length; v += 4) {
      const color = palette[Math.floor(((v / 4) % lanes.length) / 2)]
      for (let j = 0; j < 4; j++) {
        color.toArray(tint, (v + j) * 3)
        edge[v + j] = j % 2 ? 1 : -1
      }
      indices.push(v, v + 1, v + 2, v + 1, v + 3, v + 2)
    }
    this.geometry.setIndex(indices)
    this.geometry.setAttribute('position', this.position)
    this.geometry.setAttribute('born', this.born)
    this.geometry.setAttribute('tint', new BufferAttribute(tint, 3))
    this.geometry.setAttribute('edge', new BufferAttribute(edge, 1))
    this.mesh.name = 'SleighTrail'
    this.mesh.frustumCulled = false
    this.reset()
  }

  reset() {
    this.lastFlightAt = -Infinity
    this.born.array.fill(-1e6)
    this.born.clearUpdateRanges()
    this.born.addUpdateRange(0, this.born.count)
    this.born.needsUpdate = true
    this.startAt = -Infinity
    this.slot = 0
    this.mesh.visible = false
  }

  update(time: number, position: Vector3, yaw: number, delivered: number, flying: boolean) {
    this.material.uniforms.now.value = time
    if (!flying) {
      this.startAt = -Infinity
      this.mesh.visible = time - this.lastFlightAt < lifetime
      return
    }
    this.lastFlightAt = time
    this.mesh.visible = true
    this.tip.copy(position)
    this.tip.x -= .85 * Math.sin(yaw)
    this.tip.z -= .85 * Math.cos(yaw)
    this.tip.y += .72
    if (!Number.isFinite(this.startAt)) {
      this.start.copy(this.tip)
      this.startAt = time
      this.startYaw = yaw
    }
    const tier = Math.min(4, Math.floor(delivered / 10))
    let vertex = this.slot * verticesPerSlot
    for (let lane = 0; lane < lanes.length; lane++) {
      const width = Math.floor(lane / 2) <= tier ? .09 : 0
      for (const end of [false, true]) {
        const point = end ? this.tip : this.start
        const angle = end ? yaw : this.startYaw
        for (const sign of [-1, 1]) {
          const offset = lanes[lane] + sign * width
          this.position.setXYZ(vertex, point.x + Math.cos(angle) * offset, point.y, point.z - Math.sin(angle) * offset)
          this.born.setX(vertex++, end ? time : this.startAt)
        }
      }
    }
    this.position.addUpdateRange(this.slot * verticesPerSlot * 3, verticesPerSlot * 3)
    this.born.addUpdateRange(this.slot * verticesPerSlot, verticesPerSlot)
    this.position.needsUpdate = this.born.needsUpdate = true
    if (time - this.startAt >= interval) {
      this.slot = (this.slot + 1) % slots
      this.start.copy(this.tip)
      this.startAt = time
      this.startYaw = yaw
    }
  }
}
