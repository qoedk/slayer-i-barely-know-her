import { test, expect } from 'vitest'
import { field, operations as op } from '../src/data/stories'
import { district, locationOf as at } from '../src/data/storyMaps'
import { resolve } from '../src/sim/stories'
import { closeTo } from '../src/sim/storyEvents'
import { atCheckpoint, fromRoute, play } from './storyPlay'

for (const ending of [
  ['Judges', 'AAAABAAA', 'AAAABBBB'],
  ['Crowd', 'AABBAAAA', 'AABBABBB'],
  ['Street', 'BABBBAAA', 'BABBBBBB'],
] as const) {
  for (const alternate of [false, true])
    test(
      ending[0] + ' · ' + (alternate ? 'market, escort and outer gate' : 'heralds, panel and balcony'),
      () => {
        const r = fromRoute((alternate ? 'AAB' : 'AAA') + ending[alternate ? 2 : 1])
        const x = resolve(r)
        expect(x.ending).toBe(ending[0])
        let road = false,
          custody = false,
          entry = false,
          reverse = false
        let issued: number | undefined
        const { b } = play(r, 'A', true, 60, (s, b) => {
          if (s.tick === 1) {
            expect(b.control?.throne).toBe(9)
            expect(b.control?.keys).toBe(5)
            expect(b.control?.wharf).toBe(0)
            expect(b.control?.mine).toBe(10)
            expect(b.control?.gate).toBe(alternate ? 10 : 9)
            for (const m of ['wharf', 'mine', 'outpost'] as const) {
              const building = s.sites.find((v) => v.id === b.works?.[m])
              expect(building?.court).toBe(m === 'wharf' ? 0 : 10)
            }
          }
          if (alternate) {
            if (b.block !== undefined && !road) {
              road = true
              expect(b.pursuers).toHaveLength(op.guards)
              expect(b.block - s.tick).toBe(op.block)
              const save = atCheckpoint(s, b, r)
              expect(save.b.pursuers).toEqual(b.pursuers)
            }
            if (b.block !== undefined && s.tick < b.block && b.crossed?.length)
              throw Error('A pursuer passed the market before the carts moved')
          } else if (!road && b.delegation?.post === 'heralds' && b.delegation.moving) {
            road = s.war.army.some((u) => b.delegation!.ids.includes(u.id) && u.position.x > district.river)
          }
          if (!custody && b.cargo[0]?.id !== undefined) {
            const c = b.cargo[0]
            const bearer = s.war.army.find((u) => u.id === c.id)
            expect(bearer?.court).toBe(alternate ? x.out : x.contender)
            expect(bearer?.role === 2).toBe(alternate)
            expect(b.bearerGuard).toContain(c.id)
            expect(c.source).toBe(alternate ? 'escort' : 'fan')
            issued = c.id
            custody = true
          }
          if (alternate && b.reversedAt === s.tick) {
            expect(b.delegation?.returning).toBe(true)
            const riders = s.war.army.filter((u) => b.delegation?.ids.includes(u.id))
            expect(riders.length).toBeGreaterThan(0)
            expect(riders.some((u) => closeTo(u.position, at('reverse'), field.radius))).toBe(true)
            expect(riders.every((u) => u.court === 10)).toBe(true)
            const copy = atCheckpoint(s, b, r)
            expect(copy.b.delegation).toEqual(b.delegation)
            reverse = true
          }
          if (!entry && b.phase === 3) {
            if (!alternate) {
              const guards = s.war.army.filter(
                (u) => u.court === x.out && closeTo(u.position, at('balcony'), field.arrival),
              )
              expect(guards.length).toBeGreaterThanOrEqual(op.guard)
            } else expect(b.reversedAt).toBeLessThan(s.tick)
            const bearer = b.cargo[0]!.id
            // A rider can fall on the way to the gate. If that happens
            // the surviving escort gets the fan before the line infantry.
            if (bearer !== issued) expect(s.war.army.find((u) => u.id === issued)).toBeUndefined()
            expect(b.bearerGuard).toContain(bearer)
            entry = true
          }
        })
        expect([road, custody, entry, reverse]).toEqual([true, true, true, alternate])
        expect(b.mode).toBe('won')
      },
    )
}
