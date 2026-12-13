import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export type Point = [number, number, number]
export const gold = 0xe9aa53
export const iron = 0x393844
export const tar = 0x482623
export const hemp = 0xc49962
export const pine = 0xad6939
export const teal = 0x20515c
export const red = 0x9b3730
export const ivory = 0xf0d4a2
export const tau = 2 * Math.PI
export const vector = (p: Point) => new T.Vector3(...p)

export function fabric(columns: number, rows: number, sample: (u: number, v: number) => Point) {
  const mesh = new T.PlaneGeometry(1, 1, columns, rows)
  const uv = mesh.getAttribute('uv')
  const pos = mesh.getAttribute('position')
  for (let i = 0; i < pos.count; i++) pos.setXYZ(i, ...sample(uv.getX(i), uv.getY(i)))
  mesh.computeVertexNormals()
  return mesh
}

// Batching by finish keeps tiny details such as rivets from costing separate draw calls.
export class Shipyard {
  readonly group = new T.Group()
  private readonly timber: T.BufferGeometry[] = []
  private readonly brass: T.BufferGeometry[] = []

  place(geom: T.BufferGeometry, colour: number, at: Point = [0, 0, 0], metal = false) {
    geom.translate(...at)
    if (!geom.index) geom.setIndex(Array.from({ length: geom.getAttribute('position').count }, (_, i) => i))
    const rgb = new T.Color(colour)
    const count = geom.getAttribute('position').count
    const colours = new T.BufferAttribute(new Float32Array(count * 3), 3)
    for (let i = 0; i < count; i++) colours.setXYZ(i, rgb.r, rgb.g, rgb.b)
    geom.setAttribute('color', colours)
    geom.deleteAttribute('uv')
    const pieces = metal ? this.brass : this.timber
    pieces.push(geom)
  }

  plank(size: Point, at: Point, colour: number) {
    this.place(new T.BoxGeometry(...size), colour, at)
  }

  spar(start: Point, end: Point, r: number, colour: number, tip = r, metal = false, sides = 8) {
    const dir = vector(end).sub(vector(start))
    const geo = new T.CylinderGeometry(tip, r, dir.length(), sides)
    geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize()))
    this.place(geo, colour, vector(start).lerp(vector(end), 0.5).toArray(), metal)
  }

  curl(path: Point[], r: number, colour: number, metal = false, segments = 12) {
    const curve = new T.CatmullRomCurve3(path.map(vector))
    this.place(new T.TubeGeometry(curve, segments, r, 6, false), colour, [0, 0, 0], metal)
  }

  finish() {
    for (const parts of [this.timber, this.brass]) {
      if (!parts.length) continue
      const shiny = parts === this.brass
      const geometry = mergeGeometries(parts)
      const mesh = new T.Mesh(
        geometry,
        new T.MeshStandardMaterial({
          vertexColors: true,
          side: T.DoubleSide,
          roughness: shiny ? 0.36 : 0.83,
          metalness: shiny ? 0.42 : 0,
        }),
      )
      mesh.name = shiny ? 'bronze' : 'timber'
      mesh.castShadow = mesh.receiveShadow = true
      this.group.add(mesh)
      for (const piece of parts) piece.dispose()
      parts.length = 0
    }
    return this.group
  }
}
