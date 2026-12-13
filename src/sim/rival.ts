import { battle as b, harvesters, plots } from '../data/battle'
import { settings as cfg, type Point } from '../data/harbour'
import { plans, economy, resources, type Resource, type Stock } from '../data/settlement'
import { complete, shortage, type Site } from './settlement'
import { walk } from './paths'

type Hand = { position: Point; path: Point[]; wait: number; cargo?: Resource }
export function rivalTown() {
  return {
    stock: { ...economy.stock } as Stock,
    sites: [] as Site[],
    hands: harvesters.map(({ from, to, kind }): Hand => ({
      position: { ...from },
      path: kind === 'timber' ? [{ x: b.lane.grove, z: b.lane.z }, to] : [to],
      wait: 0,
    })),
    builder: { position: { ...b.builderStart } as Point, path: [] as Point[] },
    training: 0,
    rest: 0,
    hall: b.hallHP as number,
  }
}
export type Town = ReturnType<typeof rivalTown>
function bringGoods(t: Town) {
  for (const [i, w] of t.hands.entries()) {
    if (w.path.length) {
      walk(w.position, w.path, economy.speed / cfg.tick)
      continue
    }
    const { from, to, kind } = harvesters[i]!
    if (w.cargo) {
      const farm = kind === 'grain' && t.sites.some((v) => v.kind === 'farm' && complete(v))
      t.stock[kind] += economy.load[kind] * (farm ? economy.harvest : 1)
      w.cargo = undefined
      w.path = kind === 'timber' ? [{ x: b.lane.grove, z: b.lane.z }, to] : [to]
    } else if (++w.wait >= economy.gather * cfg.tick) {
      w.wait = 0
      w.cargo = kind
      w.path = kind === 'timber' ? [{ x: b.lane.grove, z: b.lane.z }, from] : [from]
    }
  }
}
export function grow(t: Town) {
  bringGoods(t)
  const builder = t.builder
  const site = t.sites.at(-1)
  if (site && !complete(site)) {
    if (builder.path.length) walk(builder.position, builder.path, economy.speed / cfg.tick)
    else site.progress++
    return
  }
  const plan = plots[t.sites.length]
  if (!plan || shortage(t.stock, plan.kind)) return
  for (const k of resources) t.stock[k] -= plans[plan.kind].cost[k]
  t.sites.push({ ...plan, id: t.sites.length + 1, progress: 0 })
  const goal = { x: plan.x, z: plan.z + 2 }
  const side = builder.position.x < b.keep.x ? b.lane.west : b.lane.east
  const next = plan.x < b.keep.x ? b.lane.west : b.lane.east
  const lane = { x: side, z: b.lane.z }
  const start =
    builder.position.z > b.lane.z
      ? [{ x: side, z: builder.position.z }, lane]
      : [{ x: builder.position.x, z: b.lane.z }]
  const end =
    goal.z < b.keep.z || goal.z > b.lane.z
      ? [{ x: next, z: goal.z }, goal]
      : [{ x: goal.x, z: b.lane.z }, goal]
  builder.path = [...start, { x: next, z: b.lane.z }, ...end]
}
