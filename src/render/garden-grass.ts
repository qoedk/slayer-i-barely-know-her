import { InstancedMesh, type Mesh, type PlaneGeometry } from 'three'
import { gardenRules } from '../data/gardens'

// Frontier tufts are drawn in batches per terrain sector. Keep them associated
// with that sector without adding references to the serialised model data.
const groups = new WeakMap<Mesh, InstancedMesh[]>()
export function registerTufts(ground: Mesh, tufts: InstancedMesh) {
  const local = groups.get(ground) ?? []
  local.push(tufts)
  groups.set(ground, local)
}

// Called lazily on the first metal plate in a sector. Look up the nearest
// terrain sample once per blade or tuft. Reuse its final paint strength so
// shorelines, roads, contested plots and remembered fog need no extra rules.
export function plateGrass(ground: Mesh<PlaneGeometry>, meadow: Mesh[]) {
  const geometry = ground.geometry,
    origin = geometry.getAttribute('position')
  const { width, widthSegments, heightSegments } = geometry.parameters
  const step = width / widthSegments
  const covered = new Uint8Array(origin.count)
  const x0 = origin.getX(0),
    z0 = origin.getZ(0)
  const vertex = (x: number, z: number) => {
    const col = Math.max(0, Math.min(widthSegments, Math.round((x - x0) / step)))
    const row = Math.max(0, Math.min(heightSegments, Math.round((z - z0) / step)))
    return row * (widthSegments + 1) + col
  }
  const apply = [...(groups.get(ground) ?? []), ...meadow].map((mesh) => {
    if (mesh instanceof InstancedMesh) {
      // The originals must stay in the culling bounds even when covered.
      if (!mesh.boundingSphere) mesh.computeBoundingSphere()
      const matrix = mesh.instanceMatrix,
        y = new Float32Array(mesh.count)
      const roots = new Uint32Array(mesh.count)
      for (let i = 0; i < mesh.count; i++) {
        const k = i * 16 + 12
        roots[i] = vertex(matrix.array[k]!, matrix.array[k + 2]!)
        y[i] = matrix.array[k + 1]!
      }
      return () => {
        let changed = false
        for (let i = 0; i < roots.length; i++) {
          const k = i * 16 + 13
          const height = covered[roots[i]!] ? gardenRules.buried : y[i]!
          if (matrix.array[k] === height) continue
          matrix.array[k] = height
          changed = true
        }
        if (changed) matrix.needsUpdate = true
      }
    }

    // The quay uses two indexed batches for the grass and its flowers. Both
    // are in quay-local coordinates. Collapse covered triangles to lines and
    // restore their exact indices on removal without rebuilding either mesh.
    const index = mesh.geometry.getIndex()!
    const position = mesh.geometry.getAttribute('position')
    const original = index.array.slice()
    const roots = new Uint32Array(index.count / 3)
    for (let i = 0; i < roots.length; i++) {
      const v = original[3 * i]!
      roots[i] = vertex(position.getX(v), position.getZ(v))
    }
    return () => {
      let changed = false
      for (let i = 0; i < roots.length; i++) {
        const k = 3 * i + 1
        const value = original[covered[roots[i]!] ? k - 1 : k]!
        if (index.array[k] === value) continue
        index.array[k] = value
        changed = true
      }
      if (changed) index.needsUpdate = true
    }
  })
  return {
    covered,
    update: () => {
      for (const redraw of apply) redraw()
    },
  }
}
