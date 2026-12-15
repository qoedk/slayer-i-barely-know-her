// Run with bun tools/balance.ts. Same map, resources and commands for each rival setting.
import { start, step, type Order } from '../src/sim/harbour'
import { settings } from '../src/data/harbour'
import { rules } from '../src/data/expansion'
import { saga } from '../src/i18n/saga'
const results = []
for (const opening of ['economy', 'garrison', 'rush'])
  for (const difficulty of [1, 2, 3]) {
    const s = start(),
      w = s.war,
      t = w.town
    let firstRaid = 0,
      firstHit = 0,
      firstAge = 0,
      ore = 0,
      grain = 0,
      timber = 0
    for (let tick = 0; tick < settings.tick * 360 && w.homeHP && !s.captured; tick++) {
      const now = tick / settings.tick
      const commands: Order[] = []
      if (!tick) {
        commands.push({ type: 'court', decree: { action: 'raids', on: true, difficulty } })
        if (opening !== 'economy')
          commands.push({ type: 'place', kind: 'barracks', target: { x: 19, z: -5 }, ids: [4, 5] })
      }
      if (now === 13)
        commands.push(
          { type: 'gather', ids: [4, 5], resource: 'grain' },
          { type: 'gather', ids: [3], resource: 'ore' },
        )
      if (opening !== 'economy' && now % 4 === 0) {
        commands.push({
          type: 'enlist',
          kind: s.stock.ore >= 5 && w.army.length % 3 === 2 ? 'seer' : 'guard',
          site: 1,
        })
        if (opening === 'garrison')
          commands.push({
            type: 'march',
            ids: w.army.filter((u) => u.position.x > 14).map((u) => u.id),
            target: { x: 12, z: -1.5 },
          })
      }
      if (opening === 'rush' && now === 140) commands.push({ type: 'assault', ids: w.army.map((u) => u.id) })
      for (const h of t.hands)
        if (h.cargo && !h.path.length) {
          if (h.cargo === 'grain') grain += h.amount!
          if (h.cargo === 'timber') timber += h.amount!
          if (h.cargo === 'ore') ore += h.amount!
        }
      step(s, commands)
      if (!firstRaid && w.guards.some((g) => g.raid)) firstRaid = Math.ceil(now)
      if (!firstHit && w.homeHP < rules.homeHP) firstHit = Math.ceil(now)
      if (!firstAge && t.era) firstAge = Math.ceil(now)
    }
    results.push({
      opening,
      mode: saga.modes[difficulty],
      firstRaid,
      firstHit,
      firstAge,
      grain,
      timber,
      ore,
      posts: s.forts.filter((f) => f.rival).length,
      waves: w.events.filter((e) => e === 'raid').length,
      troops: w.army.length,
      razed: w.razed,
      hp: w.homeHP,
      end: Math.ceil(s.tick / settings.tick),
      outcome: s.captured ? 'won' : w.homeHP ? 'held' : 'lost',
    })
  }
console.table(results)
