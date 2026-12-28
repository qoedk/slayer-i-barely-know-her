import { start, step } from '../src/sim/harbour'
import { standard } from '../src/sim/realm'
import { settings } from '../src/data/harbour'
import { battle } from '../src/data/battle'
import { handsAt, standing, side, sitesAt, pointOf } from '../src/sim/operations'
import { sq } from '../src/sim/terrain'
import { captions } from '../src/i18n/realm'
import { dynastyText } from '../src/i18n/dynasty'

export function match(terrain, personality, mode, seed, seconds, temper = 3, starts = standard.starts) {
  const s = start({ ...standard, terrain, personality, mode, seed, temper, starts, rival: 0, faction: 0 })
  const time = () => s.tick / settings.tick
  const army = (id) => (id === 'main' ? s.war.guards : s.realm.towns[id].army)
  const sourceOf = (u) =>
    s.war.guards.includes(u) ? 'main' : s.realm.towns.findIndex((t) => t.army.includes(u))
  const courts = () => ['main', ...s.realm.towns.keys()]
  const events = [],
    active = new Map(),
    impacts = []
  const startPositions = courts().map((id) => {
    const { x, z } = pointOf(s, id)
    return [x, z]
  })
  let winner = 'timeout'
  function finish(src, reason) {
    const { row, group } = active.get(src)
    row.end = time()
    row.lost = group.filter((u) => !u.hp).length
    row.reason = reason
    active.delete(src)
  }
  globalThis.recordSend = (_, group, goal) => {
    const from = sourceOf(group[0]),
      to = goal.court
    if (to === undefined || from === -1 || side(s, from) === side(s, to)) throw Error('Invalid target')
    const prior = active.get(from)
    if (prior) finish(from, 'redirect')
    const row = {
      from,
      to,
      kind: goal.kind,
      dispatch: prior?.row.dispatch ?? events.length,
      start: time(),
      size: group.length,
      strikes: 0,
      workerHits: 0,
      downs: 0,
      unitHits: 0,
      kills: 0,
      buildingHits: 0,
      razed: 0,
      held: false,
      captured: false,
      contact: false,
    }
    events.push(row)
    active.set(from, { row, group: [...group], goal })
  }
  globalThis.recordStrike = (u, to, key, building) => {
    const { row } = active.get(sourceOf(u))
    row.strikes++
    if (building) {
      row.buildingHits++
      const id = to === 'main' ? -1000 - key : s.realm.towns[to].buildings - 1
      impacts.push([row, 'razed', id])
    } else if (key < 0 && key !== battle.queenId) {
      row.workerHits++
      const idx = to === 'main' ? -6000 - key : -9000 - 3 * to - key
      const worker = handsAt(s, to)[idx]
      if (!worker) throw Error('Unknown worker')
      impacts.push([row, 'downs', worker])
    } else {
      row.unitHits++
      const victim = army(to).find((v) => v.id === key) ?? s.war.hilda
      if (victim.id !== key) throw Error('Unknown soldier')
      impacts.push([row, 'kills', victim])
    }
  }
  while (s.tick < seconds * settings.tick) {
    step(s)
    for (let i = 0; i < impacts.length; i++) {
      const [row, type, obj] = impacts[i]
      if (impacts.some(([r, t, o], j) => j < i && r === row && type === t && obj === o)) continue
      if (
        type === 'razed'
          ? !sitesAt(s, row.to).some((v) => v.id === obj)
          : type === 'downs'
            ? obj.down
            : !obj.hp
      )
        row[type]++
    }
    impacts.length = 0
    for (const [src, { row, group, goal }] of active) {
      const target = row.to === 'main' ? s.war : s.realm.towns[row.to]
      const alive = group.filter((u) => u.hp)
      if (!row.contact && alive.some((u) => sq(u.position, goal.at) <= battle.sight ** 2)) row.contact = true
      if (
        row.kind === 'invasion' &&
        target.occupation &&
        target.occupier === side(s, src) &&
        group.some((u) => sq(u.position, goal.at) <= (row.to === 'main' ? 4 : 16))
      )
        row.held = true
      if (!standing(s, row.to)) {
        row.captured = row.held
        finish(src, 'target fell')
      } else if (!standing(s, src)) finish(src, 'home fell')
      else if (!alive.length) finish(src, 'wiped')
      else if (!alive.some((u) => u.operation)) finish(src, 'recalled')
    }
    if (!s.war.homeHP) throw Error('Unexpected player defeat')
    if (!s.war.town.hall || s.realm.towns.some((t) => !t.hp)) {
      const sides = new Set(
        courts()
          .filter((id) => standing(s, id))
          .map((id) => side(s, id)),
      )
      if (sides.size === 1) {
        winner = [...sides][0]
        break
      }
    }
  }
  for (const src of active.keys()) finish(src, 'cutoff')
  return {
    terrain,
    temper,
    starts: s.realm.setup.starts,
    map: dynastyText.maps[terrain],
    personality,
    style: captions.styles[personality],
    actual: personality === 4 ? (seed % 3) + 1 : personality,
    mode,
    seed,
    end: time(),
    winner,
    startPositions,
    events,
  }
}
