import * as T from 'three'
import { graphicsMode } from '../../graphics'
import { compatibility } from '../backend'

// Craft ornaments keep their own finish even when they share vertices like the clothing.
export function finishFor(part: T.Mesh<T.BufferGeometry, T.Material>) {
  if (!part.geometry.index || part.geometry.userData.craft) return 'plumage'
  return 'map' in part.material && part.material.map ? 'fabric' : 'paint'
}

// Keep the articulated rig for animation and picking. Draw its rigid parts
// together so a new villager doesn't add a separate pass per joint.
export function crowd(world: T.Group, actors: T.Group[]) {
  // WebGL 1 has no integer draw-ID texture. Draw the original articulated
  // meshes, which the batched path would otherwise switch off by layer.
  if (compatibility || graphicsMode.peek() === 'xbox') return () => {}
  const groups: Record<ReturnType<typeof finishFor>, T.Mesh[]> = { paint: [], fabric: [], plumage: [] }
  for (const actor of actors)
    actor.traverse((node) => {
      if (!(node instanceof T.Mesh) || !node.material.vertexColors || !node.castShadow) return
      groups[finishFor(node)].push(node)
    })
  const inverse = new T.Matrix4(),
    relative = new T.Matrix4()
  const batches = Object.values(groups)
    .filter((parts) => parts.length > 0)
    .map((parts) => {
      const vertices = parts.reduce((n, p) => n + p.geometry.getAttribute('position').count, 0)
      const indices = parts.reduce((n, p) => n + (p.geometry.index?.count ?? 0), 0)
      const material = parts[0]!.material
      if (Array.isArray(material)) throw new Error('Crowd parts need a single material')
      const mesh = new T.BatchedMesh(parts.length, vertices, indices, material)
      mesh.frustumCulled = false
      mesh.sortObjects = false
      mesh.castShadow = mesh.receiveShadow = true
      world.add(mesh)
      for (const part of parts) {
        mesh.addInstance(mesh.addGeometry(part.geometry))
        part.layers.disableAll()
      }
      return { mesh, parts }
    })
  let batched = true
  return () => {
    // Switching profiles in a paused match must also switch the rigs.
    // The compact Xbox program has no draw-ID or batch matrix textures.
    const useBatches = graphicsMode.peek() !== 'xbox'
    if (batched !== useBatches) {
      batched = useBatches
      for (const { mesh, parts } of batches) {
        mesh.visible = batched
        for (const part of parts) {
          if (batched) part.layers.disableAll()
          else part.layers.enable(0)
        }
      }
    }
    if (!batched) return
    world.updateWorldMatrix(true, false)
    inverse.copy(world.matrixWorld).invert()
    for (const actor of actors) actor.updateWorldMatrix(true, true)
    for (const { mesh, parts } of batches) {
      parts.forEach((part, i) => {
        let visible = true
        for (let p: T.Object3D | null = part; p && p !== world; p = p.parent) visible &&= p.visible
        mesh.setVisibleAt(i, visible)
        if (visible) mesh.setMatrixAt(i, relative.multiplyMatrices(inverse, part.matrixWorld))
      })
    }
  }
}
