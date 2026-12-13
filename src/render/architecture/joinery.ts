import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  DataTexture,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  RepeatWrapping,
  Vector3,
} from 'three'

type Point = [number, number, number]
type Paint = number | Color

/** Grain runs with the long axis of each board. A single seamless texture
 * gives the close camera some detail while mipmaps keep distant roofs quiet. */
function woodgrain() {
  const size = 128,
    pixels = new Uint8Array(size * size * 4)
  let state = 7
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0
      const u = (x * Math.PI * 2) / size,
        v = (y * Math.PI * 2) / size
      const bend = v + 0.07 * Math.sin(u * 2 + Math.cos(v * 3)) + 0.05 * Math.sin(u * 3 + v)
      const grain = Math.sin(bend * 13) + Math.sin(bend * 34) * 0.5
      const n = Math.min(255, 215 + 18 * grain + (state / 4294967296 - 0.5) * 36)
      pixels.set([n, n, n, 255], (y * size + x) * 4)
    }
  }
  const map = new DataTexture(pixels, size, size)
  map.magFilter = LinearFilter
  map.minFilter = LinearMipmapLinearFilter
  map.wrapS = map.wrapT = RepeatWrapping
  map.generateMipmaps = true
  map.anisotropy = 4
  map.needsUpdate = true
  return map
}
const timber = new MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.87,
  side: DoubleSide,
  map: woodgrain(),
})
timber.color.multiplyScalar(255 / 215)
const glass = new MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: DoubleSide })
const haze = new MeshBasicMaterial({
  vertexColors: true,
  blending: AdditiveBlending,
  // Fog would tint the black falloff and turn every halo into an opaque disc.
  fog: false,
  transparent: true,
  depthWrite: false,
  toneMapped: false,
  side: DoubleSide,
  forceSinglePass: true,
})

/** All the masonry, timber and shingles share one mesh. Keep small face details in
 * the vertex colours so the wood reads even at the distant camera setting. */
class Batch {
  private positions: number[] = []
  private colours: number[] = []
  private uv: number[] = []
  private indices: number[] = []
  private cos = 1
  private sin = 0

  yaw(angle: number) {
    this.cos = Math.cos(angle)
    this.sin = Math.sin(angle)
  }

  private vertex(p: Point, c: Color, shade: number) {
    const [x, y, z] = p
    this.positions.push(x * this.cos + z * this.sin, y, z * this.cos - x * this.sin)
    this.colours.push(c.r * shade, c.g * shade, c.b * shade)
  }

  quad(a: Point, b: Point, c: Point, d: Point, paint: Paint, near = 1, far = 1) {
    const i = this.positions.length / 3
    const base = typeof paint === 'number' ? new Color(paint) : paint
    this.vertex(a, base, near)
    this.vertex(b, base, near)
    this.vertex(c, base, far)
    this.vertex(d, base, far)
    this.indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
    const w = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
    const h = Math.hypot(a[0] - d[0], a[1] - d[1], a[2] - d[2])
    const u = a[0] + a[2],
      v = a[1] + a[2]
    if (w > h) this.uv.push(u, v, u + w, v, u + w, v + h, u, v + h)
    else this.uv.push(u, v, u, v + w, u + h, v + w, u + h, v)
  }

  /** local axis runs from a to b, preserving a flat face in the building's facade */
  beam(a: Point, b: Point, height: number, depth: number, paint: Paint) {
    const axis = new Vector3(...b).sub(new Vector3(...a)).normalize()
    const out =
      Math.abs(axis.z) > 0.999
        ? new Vector3(-axis.z, 0, 0)
        : new Vector3(0, 0, 1).addScaledVector(axis, -axis.z).normalize()
    const up = new Vector3().crossVectors(out, axis).multiplyScalar(height / 2)
    out.multiplyScalar(depth / 2)
    const corner = (p: Point, h: number, d: number): Point => [
      p[0] + up.x * h + out.x * d,
      p[1] + up.y * h + out.y * d,
      p[2] + up.z * h + out.z * d,
    ]
    const a0 = corner(a, -1, 1),
      a1 = corner(a, 1, 1),
      a2 = corner(a, 1, -1),
      a3 = corner(a, -1, -1)
    const b0 = corner(b, -1, 1),
      b1 = corner(b, 1, 1),
      b2 = corner(b, 1, -1),
      b3 = corner(b, -1, -1)
    this.quad(a0, b0, b1, a1, paint, 0.72, 1.08)
    this.quad(a1, b1, b2, a2, paint, 1.08, 1.1)
    this.quad(a2, b2, b3, a3, paint, 1, 0.77)
    this.quad(a3, b3, b0, a0, paint, 0.75, 0.7)
    this.quad(a0, a1, a2, a3, paint, 0.94, 0.78)
    this.quad(b3, b2, b1, b0, paint, 0.78, 0.94)
  }

  box(x: number, y: number, z: number, width: number, height: number, depth: number, paint: Paint) {
    this.beam([x - width / 2, y, z], [x + width / 2, y, z], height, depth, paint)
  }

  /** A shallow cone facing the viewer, or a disc at height 0. */
  boss(x: number, y: number, z: number, r: number, height: number, paint: Paint, facets = 12) {
    const ring = (t: number): Point => [x + r * Math.cos(t), y + r * Math.sin(t), z]
    for (let i = 0; i < facets; i++) {
      const t = (i * 2 * Math.PI) / facets,
        dt = Math.PI / facets
      this.quad(ring(t), ring(t + dt), ring(t + 2 * dt), [x, y, z + height], paint)
    }
  }

  addTo(parent: Group, material: MeshBasicMaterial | MeshStandardMaterial) {
    if (!this.indices.length) return
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(this.positions, 3))
    g.setAttribute('color', new Float32BufferAttribute(this.colours, 3))
    g.setIndex(this.indices)
    if (material === timber) {
      g.setAttribute('uv', new Float32BufferAttribute(this.uv, 2))
      g.computeVertexNormals()
    }
    const m = new Mesh(g, material)
    m.castShadow = m.receiveShadow = material === timber
    parent.add(m)
  }
}

export class Joinery extends Batch {
  private glass = new Batch()
  private haze = new Batch()
  readonly smoke: Vector3[] = []
  constructor(private state: number) {
    super()
  }

  random() {
    this.state = (Math.imul(this.state, 1664525) + 1013904223) >>> 0
    return this.state / 4294967296
  }

  stain(hex: number, spread = 0.32) {
    return new Color(hex).multiplyScalar(1 + spread * (this.random() - 0.5))
  }

  override yaw(angle: number) {
    super.yaw(angle)
    this.glass.yaw(angle)
    this.haze.yaw(angle)
  }

  /** Bake a soft spill onto the wall without extra point lights or a bloom pass. */
  light(x: number, y: number, z: number, w: number, h: number, spill: number) {
    this.glass.box(x, y, z, w, h, 0.025, 0xffc258)
    const core = new Color(0xff9430).multiplyScalar(0.52)
    const point = (angle: number, t: number): Point => [
      x + (w + spill) * t * Math.cos(angle),
      y + (h + spill) * t * Math.sin(angle),
      z + 0.083,
    ]
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6,
        b = a + Math.PI / 6
      this.haze.quad(point(a, 0), point(b, 0), point(b, 0.375), point(a, 0.375), core, 1, 0.25)
      this.haze.quad(point(a, 0.375), point(b, 0.375), point(b, 1), point(a, 1), core, 0.25, 0)
    }
  }

  finish() {
    const group = new Group()
    group.userData.smoke = this.smoke
    this.addTo(group, timber)
    this.glass.addTo(group, glass)
    this.haze.addTo(group, haze)
    return group
  }
}
