import { test, expect } from 'vitest'
import { factions, house, allows } from '../src/data/dynasty'
import { recruits } from '../src/data/expansion'
import { type Plan } from '../src/data/settlement'
import { registerCamps, militaryCommand } from '../src/sim/battle'
import { start } from '../src/sim/harbour'
import { direct, standard } from '../src/sim/realm'
import { settlementCommand } from '../src/sim/settlement'

test.each(factions)(
  'court %i queues each legal unit at each producer, including halls and outposts',
  (faction) => {
    const s = start({ ...standard, faction, rival: 1 })
    s.stock = { grain: 5000, timber: 5000, ore: 5000 }
    s.realm.gold = 1000
    s.realm.path.aether = 250
    s.court.era = 3
    const add = (kind: Plan) => {
      const id = s.nextSite++
      s.sites.push({ kind, id, x: 20 + id * 4, z: -7, progress: 999 })
      return id
    }
    for (const kind of Object.keys(recruits) as Plan[]) {
      const ids = [add(kind), add(kind)]
      registerCamps(s)
      for (const unit of recruits[kind]!) {
        const expected = allows(house(faction), unit) ? [unit] : []
        for (const site of ids) militaryCommand(s, { type: 'enlist', site, kind: unit })
        for (const site of ids) {
          expect(s.war.camp.find((c) => c.site === site)!.queue, unit).toEqual(expected)
          militaryCommand(s, { type: 'withdraw', site })
        }
      }
      if (kind === 'barracks') {
        direct(s, { type: 'realm', action: 'train', index: 1, crew: [999] })
        expect(s.realm.recruits).toHaveLength(0)
        for (const site of ids) direct(s, { type: 'realm', action: 'train', index: 1, crew: [site] })
        expect(s.realm.recruits.map((q) => q.camp)).toEqual(ids)
        expect(s.realm.recruits.every((q) => q.unit.kind === house(faction).mount)).toBe(true)
      }
    }
    const villages = [add('hall'), add('hall'), add('outpost'), add('outpost')]
    for (const site of villages) settlementCommand(s, { type: 'train', site })
    expect(s.births).toEqual(villages)
  },
)
