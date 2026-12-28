import type { Order, State } from '../src/sim/harbour'
import { warship, workLine } from '../src/sim/realm'
import { targets } from '../src/sim/rival'
import { battle, harvesters, ranks } from '../src/data/battle'
import { complete, placement, beds, population } from '../src/sim/settlement'
import { settings, type Point } from '../src/data/harbour'
import { homeX, homeZ } from '../src/data/realm'
import { meadow, plans, type Plan } from '../src/data/settlement'
import { berths, east } from '../src/data/expansion'
import { cell, sq, nearest } from '../src/sim/terrain'
const hz = settings.tick
const point = ({ x, z }: Point) => ({ x, z })
export function player(s: State, mode: string, searchAfterIndependent = false) {
  const combined = mode === 'combined' || mode === 'combinedFleet'
  const cautious = mode === 'escort'
  const siege = mode === 'siege' || combined || cautious
  const returning = new Set<number>()
  const sightings = new Map<number, Point>()
  let scoutRound = 0,
    regroupAt = 0
  const search = [
    [1, 0],
    [1, 1],
    [0, 1],
    [-1, 1],
    [-1, 0],
    [-1, -1],
    [0, -1],
    [1, -1],
  ] as const
  const outer = mode === 'outer' || combined
  const walls = mode === 'walls' || outer
  let fortified = false
  const thin = mode.startsWith('thin')
  const raiding = combined || thin || mode === 'raid' || mode === 'both',
    fleet = mode === 'combinedFleet' || mode === 'thinFleet' || mode === 'fleet' || mode === 'both'
  const away = new Set<number>(),
    launches: number[] = []
  const plots = [
    { x: 19, z: -5 },
    { x: 24, z: -5 },
    { x: 24, z: -10 },
    { x: 15, z: -6 },
  ]
    .map((p) => ({ x: homeX() + p.x, z: homeZ() + p.z }))
    .concat(east)
  const known = (p: Point) => s.chart[cell(p)] === 255
  const here = (u: { position: Point }) => sq(u.position, meadow.drop) < 35 ** 2
  let nextPush = siege ? 0 : 900
  const order = () => {
    const orders: Order[] = [],
      w = s.war,
      now = s.tick / hz
    // Only keep positions seen by the player. A later sighting can clear stale reports.
    for (const [id, town] of s.realm.towns.entries()) {
      if (!known(town)) continue
      if (town.hp && !town.ally) sightings.set(id, point(town))
      else sightings.delete(id)
    }
    const workers = s.workers.filter((v) => !v.aboard)
    const active = workers.filter((v) => v.job.type !== 'build')
    const build = (kind: Plan) => {
      const target = (kind === 'harbour' ? berths : plots).find((p) => !placement(s, p, kind))
      const ids = active.slice(-2).map((v) => v.id)
      if (
        target &&
        ids.length &&
        Object.entries(plans[kind].cost).every(([k, n]) => s.stock[k as keyof typeof s.stock] >= n)
      )
        orders.push({ type: 'place', kind, ids, target: point(target) })
    }
    const camp = s.sites.find((v) => v.kind === 'barracks')
    const port = s.sites.find((v) => v.kind === 'harbour')
    for (const v of active)
      if (v.job.type === 'idle')
        orders.push({
          type: 'gather',
          resource: (
            ['grain', 'grain', 'timber', 'ore', 'grain', 'timber', 'ore', 'grain', 'timber', 'grain'] as const
          )[v.id % 10]!,
          ids: [v.id],
        })
    if (s.captured || (searchAfterIndependent && !w.town.hall)) {
      // Stop filling housing with replacements while the search party is forming.
      const scout = w.army.find((g) => g.kind === 'scout')
      const troops = w.army.filter((g) => g.kind !== 'scout' && g.hp > 0)
      const goal = sightings.values().next().value
      if (goal && now >= regroupAt && troops.length) {
        orders.push({ type: 'march', ids: troops.map((g) => g.id), target: point(goal) })
        regroupAt = now + 15
      }
      if (!goal && !scout && !w.scouting) {
        if (beds(s) <= population(s) && !s.sites.some((v) => !complete(v))) build('house')
        else orders.push({ type: 'scout' })
      }
      if (!goal && scout && !scout.explore) orders.push({ type: 'explore', ids: [scout.id] })
      // Sweep around the captured capital, including land explored before an outpost existed.
      if (!goal && now >= regroupAt) {
        const mobile = troops.filter((g) => g.kind !== 'catapult' && g.kind !== 'ram')
        const parties = Math.min(4, mobile.length)
        for (let i = 0; i < parties; i++) {
          const [dx, dz] = search[(scoutRound + i * 2) % search.length]!
          const radius = scoutRound % 4 < 2 ? 32 : 55
          const target = nearest({ x: battle.keep.x + dx * radius, z: battle.keep.z + dz * radius })
          orders.push({
            type: 'march',
            ids: mobile.filter((_, j) => j % parties === i).map((g) => g.id),
            target,
          })
        }
        scoutRound++
        regroupAt = now + 42
      }
      if (troops.length < 10 && camp && complete(camp) && (scout || goal) && population(s) < beds(s))
        orders.push({ type: 'enlist', kind: 'guard', site: camp.id })
      return orders
    }
    const workshop = s.sites.find((v) => v.kind === 'workshop')
    const engines = siege ? w.army.filter((g) => g.kind === 'ram' || g.kind === 'catapult') : []
    if (siege && s.realm.gold >= 10 && s.stock.ore < (s.court.era === 1 ? 150 : 55))
      orders.push({ type: 'realm', action: 'trade', index: 5 })
    if (
      siege &&
      s.court.era >= 2 &&
      camp &&
      complete(camp) &&
      !s.realm.recruits.length &&
      w.army.filter((u) => u.role === 2).length < 3 &&
      s.realm.gold >= 15
    )
      orders.push({ type: 'realm', action: 'train', index: 1, crew: [camp.id] })
    if (
      siege &&
      workshop &&
      complete(workshop) &&
      engines.length < 4 &&
      !w.camp.find((c) => c.site === workshop.id)?.queue.length
    )
      orders.push({ type: 'enlist', kind: engines.length === 1 ? 'ram' : 'catapult', site: workshop.id })
    // Place a gate and a screen on the explored approach to the settlement.
    if (walls && !fortified && active.length && s.realm.stone >= 38) {
      const crew = [active[0]!.id]
      const lines = (outer ? [26, 24] : [12, 14, 16, 18]).map((x) =>
        workLine(s, 'wall', { x: homeX() + x, z: homeZ() - 16 }, { x: homeX() + x, z: homeZ() }).filter(
          (v) => v.ok,
        ),
      )
      const best = lines.sort((a, b) => b.length - a.length)[0]!
      if (best.length >= 3) {
        best.forEach((v, i) =>
          orders.push({
            type: 'realm',
            action: 'build',
            index: 0,
            crew,
            kind: i === Math.floor(best.length / 2) ? 'gate' : 'wall',
            p: point(v),
          }),
        )
        fortified = true
      }
    }
    if (!camp) build('barracks')
    else if (complete(camp)) {
      if (!s.sites.some((v) => !complete(v))) {
        if (siege && s.court.era >= 2 && !workshop) build('workshop')
        else if (siege && !s.sites.some((v) => v.kind === 'yard') && now >= 60) build('yard')
        else if (siege && !s.sites.some((v) => v.kind === 'farm') && now >= 100) build('farm')
        else if (fleet && !port) build('harbour')
        else if (beds(s) - population(s) < 3 && beds(s) < (siege ? 48 : 26)) build('house')
        else if (!s.sites.some((v) => v.kind === 'yard') && now >= 160) build('yard')
        else if (now > 500 && !s.sites.some((v) => v.kind === 'farm')) build('farm')
        else if (now > 550 && !s.sites.some((v) => v.kind === 'range') && s.court.era >= 1) build('range')
        else if (now >= 700 && beds(s) < 42 && beds(s) - population(s) < 4) build('house')
      }
      if (workers.length < (siege ? 14 : 10) && !s.queue && s.stock.grain >= 40)
        orders.push({ type: 'train' })
      const queue = w.camp.find((c) => c.site === camp.id)?.queue.length ?? 0
      // Keep just five troops at home between the opening attack and the final push.
      const reserve = w.army.filter((u) => !away.has(u.id)).length
      if (
        (!thin || !launches.length || now >= 900 || reserve + queue < 5) &&
        (!siege || (s.court.era < 2 ? reserve < 12 : reserve < 24)) &&
        queue < 2 &&
        s.stock.grain >= 12 &&
        population(s) < beds(s)
      )
        orders.push({
          type: 'enlist',
          kind: !siege && s.stock.ore >= 5 && w.army.length % 3 !== 0 ? 'seer' : 'guard',
          site: camp.id,
        })
    }
    if (now % 10 === 0 && !s.court.ceremony && s.court.era < 3 && s.stock.grain > 240)
      orders.push({ type: 'court', decree: { action: 'advance' } })
    const defenders = w.army.filter((u) => !away.has(u.id) && here(u) && !engines.includes(u))
    if (
      now < 900 &&
      raiding &&
      launches.length < (thin ? 1 : 2) &&
      now >= (launches.length ? 360 : 0) &&
      defenders.length >= (launches.length ? 11 : 7)
    ) {
      const ids = defenders.slice(0, 6).map((u) => u.id)
      const goal = harvesters[2]!.to
      if (known(goal)) {
        orders.push({ type: 'march', ids, target: point(goal) })
        ids.forEach((id) => away.add(id))
        launches.push(now)
      }
    }
    if (cautious) {
      // Pull exposed engines back through the same recall command as a human.
      for (const g of engines) {
        if (returning.has(g.id)) {
          if (here(g) && !g.path.length && g.hp >= ranks[g.kind].hp * 0.9) {
            returning.delete(g.id)
            away.delete(g.id)
          }
          continue
        }
        if (!away.has(g.id)) continue
        const covered = w.army.some(
          (u) => !engines.includes(u) && u.hp > 0 && sq(g.position, u.position) < 10 ** 2,
        )
        const exposed =
          !covered &&
          w.guards.some((u) => !u.hidden && known(u.position) && sq(g.position, u.position) < 9 ** 2)
        if (g.hp < ranks[g.kind].hp * 0.8 || exposed) {
          returning.add(g.id)
          orders.push({ type: 'recall', ids: [g.id] })
        }
      }
    }
    const ready = w.army.filter((g) => g.kind !== 'scout' && !away.has(g.id))
    const support = ready.filter((g) => !engines.includes(g))
    const battery = ready.filter((g) => engines.includes(g))
    const push = siege ? support.length >= 14 && battery.length >= 2 : w.army.length >= 12
    if (now >= nextPush && push) {
      const group = siege
        ? [...support.slice(0, -5), ...battery]
        : w.army.filter((g) => g.kind !== 'scout').slice(0, -5)
      const ids = group.map((g) => g.id)
      orders.push({ type: 'assault', ids })
      ids.forEach((id) => away.add(id))
      nextPush = now + 100
    }
    // Keep escorts fighting and focus the deployed engines on a visible structure.
    if (siege && !s.captured && now % 5 === 0) {
      const visible = targets(w.town).filter(known)
      for (const g of engines) {
        if (!away.has(g.id) || returning.has(g.id)) continue
        const site = visible.sort((a, b) => sq(a, g.position) - sq(b, g.position))[0]
        const focus = site ? -1000 - site.id : known(battle.keep) ? battle.hallId : undefined
        if (focus !== undefined && g.focus !== focus) orders.push({ type: 'assault', ids: [g.id], focus })
      }
    }
    const threats = w.guards
      .filter((g) => here(g) && known(g.position) && !g.hidden)
      .sort((a, b) => sq(a.position, meadow.drop) - sq(b.position, meadow.drop))
    const threat = threats[0]
    if (now % 5 === 0) {
      const ids = defenders
        .filter(
          (u) =>
            !away.has(u.id) &&
            !u.target &&
            !u.path.length &&
            sq(u.position, threat?.position ?? meadow.drop) > 7 ** 2,
        )
        .map((u) => u.id)
      if (ids.length) orders.push({ type: 'march', ids, target: point(threat?.position ?? meadow.drop) })
    }
    if (fleet && port && complete(port) && (!combined || s.court.era >= 2)) {
      if (s.realm.ships.length < 3 && !port.fleet?.build && s.stock.timber >= 65 && s.stock.ore >= 20)
        orders.push({ type: 'realm', action: 'ship', index: warship, crew: [port.id] })
      const enemy = w.town.ships.find((v) => v.kind === warship && known(v) && sq(v, meadow.drop) < 45 ** 2)
      for (const v of s.realm.ships)
        if (enemy && sq(v, enemy) > 6 ** 2)
          orders.push({ type: 'realm', action: 'sail', index: v.id, p: point(enemy) })
    }
    return orders
  }
  return { order, launches, away }
}
