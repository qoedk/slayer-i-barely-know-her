// bun tools/queen-clearance.ts horizon solar-scarab
// Report close vertices for a closer look in the game. A finite sample of a
// moving surface is a guide to inspection and does not prove separation.
import { Box3, Mesh, Vector3 } from 'three'
import { courts } from '../src/i18n/registry'
import { makeQueen } from '../src/render/queen'
import { settings } from '../src/data/harbour'

const [court, companion] = process.argv.slice(2)
const model = courts.find((c) => c.id === court)
if (!model || !companion) throw Error('Supply a registered court and a named companion')
const { root, animate } = makeQueen(3, { ...model.queen.design, beard: true })
const parts = root.getObjectsByProperty('name', companion)
if (!parts.length) throw Error('No matching companion')
const pets = new Set<Mesh>()
for (const part of parts)
  part.traverse((o) => {
    if (o instanceof Mesh) pets.add(o)
  })
const probe = new Vector3()
const tolerance = 0.045
const stride = 512
const offsets: number[] = []
for (let x = -1; x <= 1; x++)
  for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) offsets.push(x + stride * (y + stride * z))
const index = (p: Vector3) =>
  Math.floor(p.x / tolerance) + stride * (Math.floor(p.y / tolerance) + stride * Math.floor(p.z / tolerance))
for (const phase of ['turn', 'walk', 'reveal']) {
  let closest = tolerance ** 2,
    minimum = 0,
    tag = '',
    count = 0
  const collisions = new Map<string, number>()
  for (let f = 0; f < 120; f++) {
    const t = f / 10
    const reveal = phase === 'reveal' ? Math.min(1, (t % 4) / settings.revealTime) : 1
    animate(t, phase === 'walk' ? 0.98 : 0, Math.sin(Math.PI * reveal), reveal)
    root.updateMatrixWorld(true)
    const grid = new Map<number, Vector3[]>()
    const bounds = new Box3()
    for (const mesh of pets) {
      const attr = mesh.geometry.getAttribute('position')
      for (let j = 0; j < attr.count; j++) {
        if (mesh.morphTargetInfluences) mesh.getVertexPosition(j, probe)
        else probe.fromBufferAttribute(attr, j)
        probe.applyMatrix4(mesh.matrixWorld)
        bounds.expandByPoint(probe)
        const key = index(probe)
        let bucket = grid.get(key)
        if (!bucket) {
          bucket = []
          grid.set(key, bucket)
        }
        if (!bucket.some((p) => p.distanceToSquared(probe) < 0.00005)) bucket.push(probe.clone())
      }
    }
    bounds.expandByScalar(tolerance)
    const overlaps = new Set<string>()
    root.traverseVisible((mesh) => {
      if (!(mesh instanceof Mesh) || pets.has(mesh)) return
      const attr = mesh.geometry.getAttribute('position')
      // The trailing line is a flight history and follows the same path.
      if (mesh.name === 'companion-trail') return
      if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
      if (
        !mesh.morphTargetInfluences &&
        !mesh.geometry.boundingBox!.clone().applyMatrix4(mesh.matrixWorld).intersectsBox(bounds)
      )
        return
      const name = mesh.name || mesh.parent?.name || 'mesh-' + attr.count
      for (let j = 0; j < attr.count; j++) {
        if (mesh.morphTargetInfluences) mesh.getVertexPosition(j, probe)
        else probe.fromBufferAttribute(attr, j)
        probe.applyMatrix4(mesh.matrixWorld)
        if (!bounds.containsPoint(probe)) continue
        const base = index(probe)
        for (const offset of offsets) {
          const bucket = grid.get(base + offset)
          if (!bucket) continue
          for (const p of bucket) {
            const d = p.distanceToSquared(probe)
            if (d < tolerance ** 2) overlaps.add(name)
            if (d < closest) {
              closest = d
              tag = name
              minimum = t
            }
          }
        }
      }
    })
    for (const name of overlaps) collisions.set(name, (collisions.get(name) ?? 0) + 1)
    if (overlaps.size) count++
  }
  console.log(
    court,
    phase,
    count + '/120 within ' + tolerance,
    tag,
    minimum,
    Math.sqrt(closest).toFixed(4),
    Object.fromEntries(collisions),
  )
}
