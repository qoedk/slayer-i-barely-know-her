import { factions } from '../src/data/dynasty'
import { expect, test } from 'vitest'
import { courts } from '../src/i18n/registry'
import { pets, species, neighbourLabel, harbourReply, scoutLabel, scoutMounts } from '../src/i18n/animals'
import { captions } from '../src/i18n/realm'
import { town } from '../src/i18n/town'
import { skirmishText } from '../src/i18n/skirmish'
import { start, step } from '../src/sim/harbour'
import { standard, transport, warship, fisher, shipOrders } from '../src/sim/realm'
import { berths } from '../src/data/expansion'
import { airTypes } from '../src/i18n/flight'
import { wings } from '../src/data/flight'

test('all harbour names and scouts are distinct, clean labels preserve jobs and both replies alternate', () => {
  const roster = new Map<string, string>()
  function named(s: string, role: string) {
    const key = s
      .normalize('NFD')
      .toLowerCase()
      .replace(/^the /, '')
      .replace(/[^a-z0-9]/g, '')
    expect(key.length).toBeGreaterThan(0)
    expect(roster.get(key), s).toBeUndefined()
    roster.set(key, role)
  }
  for (const faction of factions) {
    const c = courts[faction]!
    skirmishText({ ...standard, faction })
    for (const k of pets) {
      const words = town[k]
      expect(words).toEqual(c.town[k])
      const [name, job] = words[0].split(' • ')
      named(name!, c.id + '.' + k)
      const clean = species(c.id, k)
      expect(neighbourLabel(c.id, k, words[0], true)).toBe(clean + ' • ' + job)
      expect(neighbourLabel(c.id, k, words[0], false)).toBe(words[0])
      for (const plain of [false, true])
        for (const i of [0, 1, 2])
          expect(harbourReply(c.id, k, words, plain, i)).toBe(
            (plain ? clean : name) + '  ·  ' + words[1 + (i % 2)],
          )
    }
    const [skin, nickname] = scoutMounts[c.art.scout]!
    named(nickname, c.id + '.scout')
    expect(scoutLabel(c.art.scout, false)).toBe(nickname + ' · ' + skin + ' scout')
    expect(scoutLabel(c.art.scout, true)).toBe(skin + ' scout')
    for (const label of c.ships) named(label, c.id + '.ship')
    if (airTypes[c.id]) for (const kind of wings) named(c.units[kind], c.id + '.' + kind)
  }
  for (const c of courts)
    for (const queen of [c.rival.name, c.queen.name, ...c.queen.rolls])
      expect(
        roster.has(
          queen
            .normalize('NFD')
            .toLowerCase()
            .replace(/^the /, '')
            .replace(/[^a-z0-9]/g, ''),
        ),
        queen,
      ).toBe(false)
  expect(roster.size).toBe(100 + 20 + 60 + 60)
})

test('the 20 hull catalogues follow the actual order and a mixed queue keeps all three titles through completion', () => {
  for (const faction of factions) {
    const c = courts[faction]!
    const s = start({ ...standard, faction })
    skirmishText(s.realm.setup)
    s.stock = { grain: 900, timber: 900, ore: 900 }
    const port = {
      ...berths[0]!,
      kind: 'harbour' as const,
      id: 1,
      progress: 999,
      fleet: { trips: [], build: 0, trade: false },
    }
    s.sites.push(port)
    for (const index of [transport, warship, fisher])
      step(s, [{ type: 'realm', action: 'ship', index, crew: [port.id] }])
    expect(shipOrders(port.fleet).map((v) => captions.ships[v.hull])).toEqual(c.ships)
    for (const k of [transport, warship, fisher]) {
      port.fleet.build = 1
      step(s)
      expect(s.realm.ships.at(-1)?.kind).toBe(k)
    }
  }
  expect(courts.slice(-3).map((c) => c.ships)).toEqual([
    ['Lily Pad Thai', 'Sting Operation', 'Reel Busy'],
    ['Carry On', 'Warning Shot', 'Catch Light'],
    ['Cargo Cult', 'Hull Metal Jacket', 'Trawl & Error'],
  ])
})
