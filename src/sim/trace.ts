import type { Point } from '../data/harbour'

// Optional observations only. Never put the recorder in saves or simulation state.
export type StructureTarget = Point & {
  side: 'ours' | 'theirs' | 'ally' | 'rival'
  id: number | string
  kind: string
  town?: number
}
export type MatchTrace = {
  difficulty(from: number, to: number): void
  hit(key: number | string, source: { id: number; kind: string }, amount: number): void
  resolve(key: number | string, target: StructureTarget, before: number, after: number, max?: number): void
  dismantle(site: Point & { id: number | string; kind: string }): void
}
export function traceWall(
  trace: MatchTrace,
  wall: Point & { hp: number; kind: string; rival?: boolean },
  unit: { id: number; kind: string },
  amount: number,
) {
  const id = wall.x + ',' + wall.z
  trace.hit(id, unit, amount)
  trace.resolve(
    id,
    { id, kind: wall.kind, side: wall.rival ? 'theirs' : 'ours', x: wall.x, z: wall.z },
    wall.hp,
    Math.max(0, wall.hp - amount),
  )
}
