import { crowdDetail } from '../../data/graphics'
import {
  DataTexture,
  RepeatWrapping,
  LinearFilter,
  LinearMipmapLinearFilter,
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshStandardMaterial,
  Vector3,
} from 'three'

export type P = [number, number, number]
export type { Age as Era } from '../../data/harbour'
export const tau = Math.PI * 2
export const gold = 0xe9a64a,
  bronze = 0xa8632d,
  glint = 0xffe6a3
export const hair = 0x93411d,
  copper = 0xb95926,
  umber = 0x61220e
export const skin = 0xf3ab86,
  cream = 0xf0d4ae,
  teal = 0x21404a

type Tint = number | Color
type Paint = Tint | ((u: number, v: number) => Tint)
type Patch = (u: number, v: number) => P

// A small repeating weave. Mipmaps let the threads dissolve into a single
// colour as the camera pulls back across the harbour.
function weave() {
  const size = 128,
    pixels = new Uint8Array(size * size * 4)
  for (let i = 0; i < size * size; i++) {
    const x = i % size,
      y = Math.floor(i / size)
    const thread = Math.sin((x * tau) / 4) * Math.cos((y * tau) / 4)
    const slub = Math.sin(43 * x + 28 * y) * Math.cos(76 * x + 19 * y)
    const l = 211 + 20 * thread + 22 * slub
    pixels.set([l, l, l, 255], i * 4)
  }
  const map = new DataTexture(pixels, size, size)
  map.wrapS = map.wrapT = RepeatWrapping
  map.magFilter = LinearFilter
  map.minFilter = LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}
const wool = weave()

// Sculpt in hundredths of the figure height. All the tiny details on one rigid
// part share an indexed surface, including the colour changes in the brocade.
export class Sculpt {
  constructor(private readonly compact = false) {}
  private p: number[] = []
  private faces: number[] = []
  private colours: number[] = []

  surface(n: number, m: number, at: Patch, paint: Paint, loop = false, reverse = false) {
    // Resample the same patches, retaining endpoints and closed cross sections.
    if (this.compact) {
      n = Math.min(n, Math.max(loop ? 4 : 1, Math.ceil(n * crowdDetail.density)))
      m = Math.min(m, Math.max(2, Math.ceil(m * crowdDetail.density)))
    }
    const start = this.p.length / 3
    const stride = loop ? n : n + 1
    const ink = new Color()
    for (let j = 0; j <= m; j++)
      for (let i = 0; i < stride; i++) {
        const u = i / n,
          v = j / m
        this.p.push(...at(u, v))
        ink.set(typeof paint === 'function' ? paint(u, v) : paint)
        this.colours.push(ink.r, ink.g, ink.b)
        if (j === m || i === n) continue
        const a = start + j * stride + i,
          b = a + 1 - (i + 1 === stride ? stride : 0)
        if (reverse) this.faces.push(a, a + stride, b, b, a + stride, b + stride)
        else this.faces.push(a, b, a + stride, b, b + stride, a + stride)
      }
  }

  ball([x, y, z]: P, [w, h, d]: P, paint: Paint, n = 12, tilt = 0) {
    const s = Math.sin(tilt),
      c = Math.cos(tilt)
    this.surface(
      n,
      Math.max(4, Math.round(n * 0.65)),
      (u, v) => {
        const r = Math.sin(v * Math.PI),
          dx = w * r * Math.sin(tau * u),
          dy = -h * Math.cos(v * Math.PI)
        return [x + c * dx - s * dy, y + s * dx + c * dy, z + d * r * Math.cos(tau * u)]
      },
      paint,
      true,
    )
  }

  // Parallel transport keeps a swept cross-section from twisting on bends.
  line(
    points: P[],
    radius: number | number[],
    paint: Paint,
    sides = 7,
    steps = (points.length - 1) * 3,
    rib = 0,
  ) {
    const spine = points.map((p) => new Vector3(...p))
    const path: Vector3[] = []
    const width: number[] = []
    for (let j = 0; j <= steps; j++) {
      const i = (j / steps) * (spine.length - 1)
      const k = Math.min(spine.length - 2, Math.floor(i)),
        t = i - k
      const a = spine[k - 1] ?? spine[k]!,
        b = spine[k]!,
        c = spine[k + 1]!,
        d = spine[k + 2] ?? c
      const t2 = t * t,
        t3 = t2 * t
      path.push(
        new Vector3()
          .addScaledVector(a, t2 - (t + t3) * 0.5)
          .addScaledVector(b, 1 - 2.5 * t2 + 1.5 * t3)
          .addScaledVector(c, 0.5 * t + 2 * t2 - 1.5 * t3)
          .addScaledVector(d, (t3 - t2) * 0.5),
      )
      width.push(typeof radius === 'number' ? radius : radius[k]! * (1 - t) + radius[k + 1]! * t)
    }
    const tangent = new Vector3(),
      x = new Vector3(),
      z = new Vector3(0, 0, 1)
    this.surface(
      sides,
      steps,
      (u, v) => {
        const j = Math.round(v * steps)
        if (u === 0) {
          tangent.subVectors(path[Math.min(j + 1, steps)]!, path[Math.max(0, j - 1)]!).normalize()
          if (Math.abs(tangent.dot(z)) > 0.995) z.set(1, 0, 0)
          x.crossVectors(tangent, z).normalize()
          z.crossVectors(x, tangent)
        }
        const p = path[j]!,
          a = u * tau,
          r = width[j]! * (1 + rib * Math.sin(a * 5 + v * 3))
        const l = r * Math.sin(a),
          h = r * Math.cos(a)
        return [p.x + l * x.x + h * z.x, p.y + l * x.y + h * z.y, p.z + l * x.z + h * z.z]
      },
      paint,
      true,
    )
  }

  // Fit a garment or a lid to its supporting surface before calculating normals and UVs.
  fit(profile: (x: number, y: number, z: number) => P) {
    for (let i=0;i<this.p.length;i+=3) {
      const [x,y,z]=profile(this.p[i]!,this.p[i+1]!,this.p[i+2]!)
      this.p[i]=x
      this.p[i+1]=y
      this.p[i+2]=z
    }
    return this
  }

  addTo(parent: Group, pivot: P = [0, 0, 0], roughness = 0.67, woven = false) {
    const geo = new BufferGeometry()
    geo.setIndex(this.faces)
    geo.setAttribute('position', new Float32BufferAttribute(this.p, 3))
    geo.setAttribute('color', new Float32BufferAttribute(this.colours, 3))
    if (woven) {
      const uv: number[] = []
      for (let i = 0; i < this.p.length; i += 3) {
        const x = this.p[i]!,
          z = this.p[i + 2]!
        uv.push((x + z * 0.52) / 25, (this.p[i + 1]! + z * 0.14) / 25)
      }
      geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    }
    geo.translate(-pivot[0], -pivot[1], -pivot[2])
    geo.computeVertexNormals()
    const mesh = new Mesh(
      geo,
      new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness, map: woven ? wool : null }),
    )
    mesh.castShadow = mesh.receiveShadow = true
    const joint = new Group()
    joint.position.set(...pivot)
    joint.add(mesh)
    parent.add(joint)
    return joint
  }
}

export function shade(tint: number) {
  const base = new Color(tint),
    ink = new Color()
  return (light: number) => ink.copy(base).multiplyScalar(light)
}

// A teardrop amber in a chased gold setting. The lower edge catches the light.
export function jewel(g: Sculpt, [x, y, z]: P, r: number) {
  g.ball([x, y, z], [r * 1.08, r * 1.32, r * 0.5], bronze, 14)
  g.ball([x, y, z + r * 0.16], [r, r * 1.24, r * 0.5], glint, 14)
  g.ball([x, y, z + r * 0.32], [r * 0.81, r * 1.08, r * 0.55], 0x77300c, 14)
  const amber = shade(0xf88809)
  g.ball(
    [x, y, z + r * 0.46],
    [r * 0.7, r * 0.94, r * 0.65],
    (u, v) => amber(0.2 + 1.2 * (1 - v) + 0.13 * Math.sin(u * 19)),
    12,
  )
  g.ball([x - r * 0.24, y + r * 0.36, z + r * 1.025], [r * 0.14, r * 0.2, r * 0.05], 0xfffae0, 7, -0.5)
}

// Bake a bend once on the continuous surface. Both rendering paths can
// then animate the tip without splitting the mesh or reallocating it.
export function flex(joint: Group, bend: (x: number, y: number, z: number) => P) {
  const mesh = joint.children[0] as Mesh
  const geo = mesh.geometry
  const p = geo.getAttribute('position')
  const rest = p.clone()
  for (let i = 0; i < p.count; i++) {
    rest.setXYZ(i, ...bend(p.getX(i), p.getY(i), p.getZ(i)))
  }
  geo.morphTargetsRelative = true
  geo.morphAttributes.position = [rest]
  mesh.updateMorphTargets()
  return (amount: number) => {
    mesh.morphTargetInfluences![0] = amount
  }
}
