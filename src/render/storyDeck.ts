import type { Object3D } from 'three'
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
