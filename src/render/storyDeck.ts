import { Box3, Vector3, Matrix4, Mesh, type Object3D } from 'three'
import type { Ship } from '../sim/realm'

// The fleet renderer already knows the heading last taken on approach and the
// bob of each boat. Use its local frame for deck cargo, including at the berth.
const hulls = new WeakMap<Ship, Object3D>()
export const deckOf = (ship: Ship) => hulls.get(ship)
export function registerHull(ship: Ship, model: Object3D) {
  hulls.set(ship, model)
}
export function onDeck(ship: Ship, item: Object3D, x: number, height: number, z = 0, yaw = 0) {
  const hull = hulls.get(ship)
  if (!hull) {
    item.visible = false
    return
  }
  item.position.set(x, height, z).applyQuaternion(hull.quaternion).add(hull.position)
  item.rotation.y = hull.rotation.y + yaw
}

// Some ferries are built fore-and-aft along local Z. Measure the fittings
// once, before the launch joins the second lane and the angle changes.
export function ferry(model: Object3D) {
  const box = new Box3()
  const v = new Vector3()
  model.updateWorldMatrix(true, true)
  const inverse = model.matrixWorld.clone().invert()
  const local = new Matrix4()
  model.traverse((part) => {
    if (!(part instanceof Mesh)) return
    const points = part.geometry.getAttribute('position')
    local.multiplyMatrices(inverse, part.matrixWorld)
    for (let i = 0; i < points.count; i++)
      box.expandByPoint(v.fromBufferAttribute(points, i).applyMatrix4(local))
  })
  const x = Math.max(box.max.x, -box.min.x),
    z = Math.max(box.max.z, -box.min.z)
  const across = x >= z
  return { across, length: Math.max(x, z), width: Math.min(x, z), top: box.max.y }
}
