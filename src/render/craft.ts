import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const vec = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
export function dice(seed: number) {
  return (lo = 0, hi = 1) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return lo + ((hi - lo) * seed) / 4294967296
  }
}
export type V = [number, number, number]
type Hue = T.ColorRepresentation
export const tint = (c: Hue, n: number) => new T.Color(c).multiplyScalar(n)
const up = vec(0, 1, 0)
const cube = new T.BoxGeometry()
const stones = [new T.DodecahedronGeometry(1, 0), new T.IcosahedronGeometry(1, 1)]
const sphere = new T.SphereGeometry(1, 10, 7)
// Bake ornaments into coloured static geometry instead of spending a draw call per nail.
const smallSphere = new T.SphereGeometry(1, 5, 3)
const smallStone = new T.IcosahedronGeometry(1, 0)
export class Batch {
  constructor(private readonly compact = false) {}
  parts: T.BufferGeometry[] = []
  add(
    geo: T.BufferGeometry,
    colour: Hue,
    position: V = [0, 0, 0],
    scale: V = [1, 1, 1],
    rot: V | T.Quaternion = [0, 0, 0],
  ) {
    // Keep shared vertices through the transform and the final draw. Flat faces
    // already have distinct normals and must never be welded by position.
    const g = geo.clone()
    g.deleteAttribute('uv')
    if (scale[0] !== 1 || scale[1] !== 1 || scale[2] !== 1) g.scale(...scale)
    if (!Array.isArray(rot)) g.applyQuaternion(rot)
    else if (rot[0] || rot[1] || rot[2]) g.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...rot)))
    if (position[0] || position[1] || position[2]) g.translate(...position)
    const c = new T.Color(colour),
      count = g.getAttribute('position').count
    const attr = g.getAttribute('color')
    if (!attr) {
      const data = new Float32Array(count * 3)
      for (let i = 0; i < count; i++) c.toArray(data, i * 3)
      g.setAttribute('color', new T.BufferAttribute(data, 3))
    }
    this.parts.push(g)
    return g
  }
  box(p: V, size: V, col: Hue, rot: V = [0, 0, 0], bevel = 0) {
    if (!bevel) return this.add(cube, col, p, size, rot)
    return this.add(new RoundedBoxGeometry(...size, 1, bevel), col, p, [1, 1, 1], rot)
  }
  ball(p: V, size: V, col: Hue, rot: V = [0, 0, 0]) {
    return this.add(this.compact ? smallSphere : sphere, col, p, size, rot)
  }
  flatBall(p: V, size: V, col: Hue) {
    // Tapered feathers recompute a separate normal for each triangle.
    return this.add((this.compact ? smallSphere : sphere).toNonIndexed(), col, p, size)
  }
  rock(p: V, size: V, col: Hue, rot: V = [0, 0, 0], round = false) {
    return this.add(this.compact ? smallStone : stones[round ? 1 : 0]!, col, p, size, rot)
  }
  rod(a: V, b: V, r: number, c: Hue, r2 = r, sides = 8) {
    const v = vec(...b).sub(vec(...a))
    return this.add(
      new T.CylinderGeometry(r2, r, v.length(), this.compact ? Math.min(5, sides) : sides),
      c,
      vec(...a)
        .addScaledVector(v, 0.5)
        .toArray(),
      [1, 1, 1],
      new T.Quaternion().setFromUnitVectors(up, v.normalize()),
    )
  }
  rope(nodes: V[], r: number, c: Hue, n = 14) {
    this.add(new T.TubeGeometry(new T.CatmullRomCurve3(nodes.map((p) => vec(...p))), n, r, 5), c)
  }
  mesh(mat?: T.Material, shadow = true) {
    // Three requires every part in a merge to use the same index layout.
    for (const part of this.parts) {
      if (part.index) continue
      const count = part.getAttribute('position').count
      const indices = count < 65535 ? new Uint16Array(count) : new Uint32Array(count)
      for (let i = 0; i < count; i++) indices[i] = i
      part.setIndex(new T.BufferAttribute(indices, 1))
    }
    const g = mergeGeometries(this.parts)
    g.userData.craft = true
    this.parts = []
    const mesh = new T.Mesh(g, mat ?? new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.89 }))
    mesh.castShadow = shadow
    mesh.receiveShadow = true
    return mesh
  }
}
export function canvasTexture(size: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  draw(canvas.getContext('2d')!)
  const t = new T.CanvasTexture(canvas)
  t.colorSpace = T.SRGBColorSpace
  return t
}
// Shared by smoke, shadows and particles. Callers vary material colour and opacity only.
let blot: T.CanvasTexture | undefined
export function gradient() {
  return (blot ??= canvasTexture(128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [a, b] of [
      [0, 1],
      [0.28, 0.72],
      [0.6, 0.24],
      [1, 0],
    ] as const)
      g.addColorStop(a, 'rgba(255,255,255,' + b + ')')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
  }))
}
export function shadow(w: number, d: number, opacity: number) {
  const m = new T.Mesh(
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({
      map: gradient(),
      color: 0x26130e,
      transparent: true,
      opacity,
      depthWrite: false,
    }),
  )
  m.rotation.x = -Math.PI * 0.5
  return m
}
export function glow(x: number, y: number, z: number, w: number, c: Hue = 0xffaa42) {
  const m = new T.Sprite(
    new T.SpriteMaterial({
      map: gradient(),
      color: c,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      opacity: 0.6,
    }),
  )
  m.position.set(x, y, z)
  m.scale.setScalar(w)
  return m
}
