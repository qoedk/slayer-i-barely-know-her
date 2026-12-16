import * as T from 'three'
import { troopPageSize } from '../../data/graphics'

// A formation reuses one articulated model. Snapshot its joints into instance buffers
// before posing the next soldier. Transparent effects stay in the normal sorted scene.
export function formation(world: T.Group, rig: T.Group) {
  const parent = new T.Group()
  parent.add(rig)
  const inverse = new T.Matrix4()
  const local = new T.Matrix4()
  const parts: T.Mesh[] = []
  const finishes = new Map<string, T.Material>()
  rig.traverseVisible((part) => {
    if (!(part instanceof T.Mesh)) return
    // Keep the original crowd renderer's shared finish for each geometry layout.
    const layout = part.geometry.index ? (part.material.map ? 'fabric' : 'paint') : 'plumage'
    if (!finishes.has(layout)) finishes.set(layout, part.material)
    part.material = finishes.get(layout)!
    parts.push(part)
  })
  function page() {
    return parts.map((part) => {
      const mesh = new T.InstancedMesh(part.geometry, part.material, troopPageSize)
      mesh.castShadow = part.castShadow
      mesh.receiveShadow = part.receiveShadow
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      world.add(mesh)
      return mesh
    })
  }
  const pages: ReturnType<typeof page>[] = []
  // Both detail levels have the same joints. Keep the existing instance buffers,
  // effects and pose pool when a zoom or casualty changes the mesh density.
  let alternate: T.BufferGeometry[] | undefined
  function swap(create: () => T.Group) {
    if (!alternate) {
      alternate = []
      create().traverseVisible((part) => {
        if (part instanceof T.Mesh) alternate!.push(part.geometry)
      })
      if (alternate.length !== parts.length) throw Error('Mismatched formation skeleton')
    }
    for (const [i, part] of parts.entries()) {
      const current = part.geometry
      part.geometry = alternate[i]!
      alternate[i] = current
      for (const page of pages) page[i]!.geometry = part.geometry
    }
  }
  let count = 0
  function pose(position: T.Vector3) {
    if (!count) {
      world.updateWorldMatrix(true, false)
      inverse.copy(world.matrixWorld).invert()
    }
    const index = Math.floor(count / troopPageSize)
    const group = pages[index] ?? (pages[index] = page())
    const slot = count++ % troopPageSize
    parent.matrix.makeTranslation(position.x, position.y, position.z)
    parent.matrixWorld.multiplyMatrices(world.matrixWorld, parent.matrix)
    rig.updateMatrixWorld(true)
    for (let i = 0; i < parts.length; i++)
      group[i]!.setMatrixAt(slot, local.multiplyMatrices(inverse, parts[i]!.matrixWorld))
  }
  function finish() {
    for (const group of pages) {
      for (const mesh of group) {
        mesh.visible = count > 0
        if (!mesh.visible) continue
        mesh.count = Math.min(count, troopPageSize)
        mesh.instanceMatrix.clearUpdateRanges()
        mesh.instanceMatrix.addUpdateRange(0, mesh.count * 16)
        mesh.instanceMatrix.needsUpdate = true
        // Every pass (sun, reflection and view) uses its own frustum with these live bounds.
        mesh.computeBoundingSphere()
      }
      count -= troopPageSize
    }
    count = 0
  }
  return { pose, finish, swap }
}
