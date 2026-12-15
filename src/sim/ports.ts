import type { Point } from '../data/harbour'
import { homeTerritory, homeZ, region } from '../data/realm'
import { atlas, cell, centre, nearest, passable, sq } from './terrain'

// Quarter turns from the model's +Z bow. Old saves used that direction throughout.
export type Port = Point & { facing?: number }
const directions = [[0, 1], [1, 0], [0, -1], [-1, 0]] as const
export function offset(p: Point, facing: number, across: number, ahead: number) {
  const [x, z] = directions[facing]!
  return { x: p.x + x * ahead + z * across, z: p.z + z * ahead - x * across }
}

export function water(p: Point) {
  return (
    p.x >= 13 && p.x <= region.east && p.z >= region.north && p.z <= region.south &&
    (p.z >= 10 || (p.x <= 27 && p.z >= homeZ() + 4) || atlas[cell(p)] === 'sea')
  )
}

export function mooring(port: Port) {
  // Preserve the longer search used by existing south-facing harbours.
  for (let d = 4; d <= (port.facing === undefined ? 14 : 4); d += region.unit) {
    const p = offset(port, port.facing ?? 0, 0, d)
    if (p.x < region.west || p.x > region.east || p.z < region.north || p.z > region.south) break
    const q = centre(cell(p))
    if (water(q)) return q
  }
}

// Prefer a clear channel and room to turn. Ties use fixed compass order.
// Check the pier itself so a quay cannot jump over a spit of land.
export function harbourFacing(p: Point, sites: Port[]) {
  if (homeTerritory(p)) return p.z === homeZ() + 1.5 && p.x >= 13 && p.x <= 25 ? 0 : undefined
  let best: number | undefined
  let score = -1
  for (const facing of directions.keys()) {
    if (!water(offset(p, facing, 0, 2))) continue
    const bow = mooring({ ...p, facing })
    if (!bow || sites.some(v => v.facing !== undefined && sq(offset(v,v.facing,0,4), bow) < 16)) continue
    const rear = offset(p, facing, 0, -2)
    if (!passable(cell(rear)) || sq(nearest(rear), rear) || sites.some(v => sq(v,rear) < 4)) continue
    let room = 0
    for (const side of [-2, 2]) if (water(offset(bow, facing, side, 0))) room++
    for (const depth of [2, 4, 6]) {
      if (!water(offset(bow, facing, 0, depth))) break
      room += 2
    }
    if (room >= 2 && room > score) {
      score = room
      best = facing
    }
  }
  return best
}
