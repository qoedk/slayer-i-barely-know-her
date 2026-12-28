import * as newCourts from '../src/render/newCourts'
import * as chinaBuildings from '../src/render/china'
import * as indiaBuildings from '../src/render/india'
import * as franceBuildings from '../src/render/france'
import * as atlantisBuildings from '../src/render/atlantis'
import * as greeceBuildings from '../src/render/greece'
import * as persiaBuildings from '../src/render/persia'
import * as woodlandBuildings from '../src/render/woodland'
import * as arcticBuildings from '../src/render/arctic'
import * as rusBuildings from '../src/render/rus'
import * as moroccoBuildings from '../src/render/morocco'
import * as amazonsBuildings from '../src/render/amazons'
import * as andesBuildings from '../src/render/andes'
import * as maliBuildings from '../src/render/mali'
import { rules } from '../src/data/expansion'
import { styles } from '../src/data/expansion'
import { readFileSync } from 'node:fs'
import * as craft from '../src/render/craft'
import { Sprite, PlaneGeometry, MeshBasicMaterial } from 'three'
import { beforeEach, expect, test, vi } from 'vitest'
import { blankCivilisation } from '../src/i18n/civilisation'
import { horizon } from '../src/i18n/horizon'
import { courtFor, courts, queenNameOptions, validateRegistry, gaps } from '../src/i18n/registry'
import { blankHouse } from '../src/data/dynasty'
import { skirmishText } from '../src/i18n/skirmish'
import { town } from '../src/i18n/town'
import { nameOf, ui } from '../src/i18n/strategy'
import { text, studyNames } from '../src/i18n/court'
import { warText } from '../src/i18n/battle'
import { makeQueen } from '../src/render/queen'
import { start } from '../src/sim/harbour'
import { standard } from '../src/sim/realm'
import { saga } from '../src/i18n/saga'
import { en } from '../src/i18n/en'
import { captions } from '../src/i18n/realm'

test('every harbour animal has a name, a unique job and two replies', () => {
  const jobs = new Set<string>()
  for (const court of courts) {
    for (const animal of ['cat', 'goose', 'hen', 'raven', 'ducks'] as const) {
      const [label, first, second] = court.town[animal]
      const [name, job] = label.split(' • ')
      expect(name?.trim(), label).toBeTruthy()
      expect(job?.trim(), label).toBeTruthy()
      const title = job!.trim().toLowerCase()
      expect(['cat', 'goose', 'hen', 'raven', 'ducks'], label).not.toContain(title)
      expect(jobs.has(title), label).toBe(false)
      jobs.add(title)
      expect(first.trim(), label).toBeTruthy()
      expect(second.trim(), label).toBeTruthy()
      expect(first, label).not.toBe(second)
    }
  }
})

test('blank civilisations have isolated queen, dialogue and building slots', () => {
  const a = blankCivilisation(),
    b = blankCivilisation()
  a.queen.design.scale[0] = 2
  a.dialogue.host.select.push('SEL-06')
  a.town.goose[0] = 'A'
  expect(b.queen.design.scale[0]).toBe(1)
  expect(b.dialogue.host.select).toEqual([])
  expect(b.town.goose[0]).toBe('')
  for (const key of ['buildings', 'units', 'puns', 'comments', 'town'] as const) {
    expect(Object.keys(b[key]).sort()).toEqual(Object.keys(horizon[key]).sort())
    expect(Object.values(horizon[key]).flat().every(Boolean)).toBe(true)
  }
})
test('the plain fitting model and the Egyptian rig share animation without inheriting braids', () => {
  const base = makeQueen(0)
  expect(base.root.name).toBe('plain')
  expect(base.root.getObjectByName('bob')).toBeUndefined()
  for (const age of [0, 1, 2, 3] as const) {
    const queen = makeQueen(age, horizon.queen.design)
    queen.animate(1, 1, 1)
    expect(queen.root.getObjectByName('bob')).toBeDefined()
    queen.root.traverse((o) => expect(o.position.toArray().every(Number.isFinite)).toBe(true))
  }
})
test('every Egyptian cue points to the exact Royal Library text', () => {
  expect(horizon.audio.recordings).toBe('egypt')
  expect(Object.keys(horizon.manuscript)).toHaveLength(48)
  const book = readFileSync('docs/DIALOGUE_BIBLE.md', 'utf8')
  for (const persona of Object.values(horizon.dialogue)) {
    for (const pool of Object.values(persona)) {
      expect(pool.length).toBeGreaterThan(0)
      for (const id of pool) expect(horizon.manuscript[id]).toBeTruthy()
    }
  }
  for (const [id, line] of Object.entries(horizon.manuscript))
    expect(
      book.split('\n').some((row) => row.startsWith('| ' + id + ' |') && row.includes('`' + line + '`')),
    ).toBe(true)
})
test('rapid queen clicks shuffle every recorded reply before repeating for each personality', () => {
  for (const faction of factions) {
    const court = courtFor(faction)
    for (const style of styles) {
      const replies: string[] = []
      courtVoice(court, () => style, (line) => replies.push(line), courtFor(otherFaction(faction)))
      const pool = court.dialogue[style].select
      const expected = new Set(pool.map((id) => court.manuscript[id]))
      expect(expected.size).toBe(10)
      const [prefix, start] = [['SEL', 25], ['EG', 39], ['JP', 42], ['MX', 42], ['CN', 42], ['IN', 42], ['FR', 42], ['AT', 42], ['GR', 42], ['PS', 42], ['LH', 42], ['AU', 42], ['TS', 42], ['MA', 42], ['AZ', 42], ['IC', 42], ['ML', 42], ['DAN', 40], ['JEL', 40], ['AXM', 40]][faction]! as [string, number]
      expect(new Set(pool)).toEqual(new Set(Array.from({ length: 10 }, (_, i) => prefix + '-' + (start + i))))
      expect(pool).not.toContain(court.voicePreview[style])
      for (const { select, ...other } of Object.values(court.dialogue)) {
        expect(select).toEqual(pool)
        expect(Object.values(other).flat().some((id) => pool.includes(id))).toBe(false)
      }
      for (const id of pool)
        expect(readFileSync('public/' + court.audio.recordings + '/' + id + '.mp3').length).toBeGreaterThan(0)
      for (let i = 0; i < 2 * pool.length; i++) speak('select')
      expect(replies).toHaveLength(2 * pool.length)
      expect(new Set(replies.slice(0, pool.length))).toEqual(expected)
      expect(new Set(replies.slice(pool.length))).toEqual(expected)
      expect(replies[pool.length]).not.toBe(replies[pool.length - 1])
    }
  }
})

test('Egypt keeps persona captions and both rival victory recordings', () => {
  const captions: string[] = []
  for (const [opponent, victory] of [[0, 'EG-38'], [2, 'EG-37']] as const) {
    courtVoice(horizon, () => 'seer', (line) => captions.push(line), courtFor(opponent))
    expect(speak('win', 0)).toBe(horizon.manuscript['EG-20'])
    expect(speak('win', 1)).toBe(horizon.manuscript[victory])
    speak('ship')
  }
  expect(captions).toEqual([horizon.manuscript['EG-22'], horizon.manuscript['EG-22']])
})
test('Egyptian player text changes together and keeps Viking opponents distinct', () => {
  const setup = { ...standard, faction: 1 as const, rival: 0 as const, terrain: 1 }
  const s = start(setup)
  skirmishText(setup)
  expect(s.workers.map(nameOf)).toContain('Hori')
  expect(town.goose[0]).toContain('His Honkness')
  expect(warText.guard).toBe(studyNames.guard)
  expect(courtFor(0).units.guard).toBe('Shieldmaiden')
  expect(courtFor(1).units.guard).toBe('Palace Guard')
  const labels = [
    ui.recruits,
    ui.host,
    ui.benefit,
    ui.comments,
    ui.error.crowded,
    captions.cost,
    town,
    text.voice,
    text.names,
    text.persona,
    en.controls,
    en.outfits,
    en.moves,
    en.debut,
    captions.ships,
    captions.valk,
    saga.puns,
    warText.troopTip,
  ]
  expect(
    Object.values(labels)
      .flatMap((item) => (typeof item === 'string' ? item : Object.values(item)))
      .join(' '),
  ).not.toMatch(
    /Great Hall|Barracks|Valkyrie|Shieldmaiden|Fjord|Rune Seer|Gunnar|Yrsa|Ravenfjord|longship|herring/i,
  )
})

test('registered courts are complete and blank drafts stay unpublished', () => {
  validateRegistry()
  expect(gaps(blankCivilisation(), blankHouse())).toEqual(
    expect.arrayContaining(['id', 'queen.design', 'rules.ai', 'town.goose.0']),
  )
})

import { factions, house, houses, factionSlug, otherFaction } from '../src/data/dynasty'
import { coast } from '../src/i18n/coast'
import { persist, restore } from '../src/profile'
import { decode, snapshot } from '../src/match'
import { existsSync } from 'node:fs'

test('all registered scripts use manuscript text and every routed clip exists', () => {
  const rows = readFileSync('docs/DIALOGUE_BIBLE.md', 'utf8').split('\n')
  for (const id of factions) {
    const c = courtFor(id)
    for (const [key, line] of Object.entries(c.manuscript))
      expect(
        rows.some((r) => r.startsWith('| ' + key + ' |') && r.includes('`' + line + '`')),
        key,
      ).toBe(true)
    expect(c.audio.recordings.trim()).toBeTruthy()
    const ids = [
      ...c.moves, ...c.debut, ...Object.values(c.voicePreview),
      ...Object.values(c.dialogue).flatMap((d) => Object.values(d).flat()),
      ...Object.values(c.victoryAgainst).flat(),
    ]
    for (const key of new Set(ids))
      expect(existsSync('public/' + c.audio.recordings + '/' + key + '.mp3'), key).toBe(true)
  }
})
// Exercise a return to the first court as well, to detect labels leaking between packs.
const matchups = ([...factions, 0] as const).flatMap(faction =>
  factions.map(rival => ({ faction, rival })),
)
test.each(matchups)('player $faction restores its town, army, map and save against $rival', ({ faction, rival }) => {
    const c = courtFor(faction)
    expect(factionSlug(house(faction).slug)).toBe(faction)
    expect(otherFaction(faction)).not.toBe(faction)
      for (const terrain of [8, 7, 6, 5, 4, 3, 2, 1, 0]) {
        const setup = { ...standard, faction, rival, terrain }
        skirmishText(setup)
        expect(en.queen).toBe(c.queen.name)
        expect(ui.hall).toBe(c.buildings.hall)
        expect(text.persona).toEqual(c.queen.personas)
        expect(town.goose).toEqual(c.town.goose)
        expect(captions.recruits[1]).toBe(c.mount)
        expect(warText.guard).toBe(c.units.guard)
        const capital = courtFor(rival).rival.city
        expect(warText.town).toBe(c.city === capital ? 'North ' + capital : capital)
        expect(warText.event.raid).toContain(c.palace)
        expect(coast.names[0]).toBe(
          [
            'Fox Pass',
            'Reed Ford',
            'Silk Landing',
            'Mare’s Rest',
            'Firefly Bank',
            'Cloud Gate',
            'Silk Cove',
            'Saffron Wharf',
            'Saltwick',
          ][terrain],
        )
        expect(decode(snapshot(start(setup), 'roundtrip')).state.realm.setup).toMatchObject(setup)
      }
}, 30000)
test('old wardrobe keys stay independent', () => {
  const storage = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    setItem: (k: string, v: string) => storage.set(k, v),
    getItem: (k: string) => storage.get(k),
  })
  try {
    const p = start().court.profile
    for (const f of factions) persist({ ...p, name: courtFor(f).queen.name }, f)()
    expect(storage.has('ravenfjord.royal.v1')).toBe(true)
    expect(storage.has('ravenfjord.royal.v1.horizon')).toBe(true)
    for (const f of factions) {
      restore(p, f)
      expect(p.name).toBe(courtFor(f).queen.name)
    }
  } finally {
    vi.unstubAllGlobals()
  }
})

import { fighter, strength } from '../src/sim/battle'
import { step } from '../src/sim/harbour'

test('Shinobi gain one escort bonus on either side, only against fighters', () => {
  for (const attacker of [true, false]) {
    const s = start({ ...standard, faction: attacker ? 2 : 0, rival: attacker ? 0 : 2 })
    const at = { x: 0, z: 0 },
      u = fighter('seer', 31, at),
      v = fighter('guard', 32, at)
    const escort = fighter('guard', 33, { x: 4, z: 0 })
    const side = attacker ? s.war.army : s.war.guards
    side.splice(0, side.length, u, escort)
    expect(strength(s, u, attacker, v)).toBe(28)
    side.push(fighter('berserker', 34, at))
    expect(strength(s, u, attacker, v)).toBe(28)
    expect(strength(s, u, attacker, v, true)).toBe(22)
    escort.hp = 0
    side[2]!.position.x = 6
    expect(strength(s, u, attacker, v)).toBe(22)
  }
})
test('Japan opens with both roles and sends a raid on every terrain', () => {
  for (const terrain of [0, 1, 2, 3, 4, 5, 6, 7, 8]) {
    const s = start({ ...standard, rival: 2, temper: 2, terrain })
    for (let i = 0; i < 6000 && !s.war.waveCount; i++) step(s)
    expect(s.war.guards.map((u) => u.kind)).toEqual(expect.arrayContaining(['seer', 'guard']))
    expect(s.war.waveCount).toBeGreaterThan(0)
  }
}, 30000)

import { audible, courtVoice, speak } from '../src/sound'

// These are caption tests in Node. Browser tests exercise the real recordings.
beforeEach(() => {
  const previous = audible.value
  audible.value = false
  return () => { audible.value = previous }
})
test('Yumi keeps event captions with the alert and uses the selected persona', () => {
  const home = courtFor(2)
  expect(home.audio.recordings).toBe('yumi')
  expect(Object.keys(home.manuscript)).toHaveLength(51)
  const lines: string[] = []
  courtVoice(
    home,
    () => 'seer',
    (line) => lines.push(line),
    courtFor(1),
  )
  expect(speak('raid')).toBe(home.manuscript['JP-16'])
  expect(speak('win', 1)).toBe(home.manuscript['JP-41'])
  speak('ship')
  speak('return')
  expect(lines).toEqual([home.manuscript['JP-22'], home.manuscript['JP-19']])
  for (const opponent of [0, 1]) {
    courtVoice(home, () => 'warrior', () => {}, courtFor(opponent))
    expect(speak('win', 0)).toBe(home.manuscript['JP-31'])
    expect(speak('win', 1)).toBe(home.manuscript[opponent ? 'JP-41' : 'JP-40'])
  }
})

import { crane } from '../src/data/crane'
import { caches, posts } from '../src/data/realm'
import { atlas, cell, generate, nearest, passable, sq } from '../src/sim/terrain'
import { shadows } from '../src/data/shinobi'
import { settings } from '../src/data/harbour'

test('Petal Bay has connected bridges, watchposts and caches and resets on rematch', () => {
  for (const seed of [0, 42, 981, 999999])
    for (const mode of [0, 1, 2]) {
      generate(seed, [], mode, false, 2)
      for (const p of [...crane.bridges, ...caches, ...posts]) {
        expect(sq(p, nearest(p)), JSON.stringify(p)).toBeLessThanOrEqual(16)
      }
      for (const p of crane.bridges) expect(passable(cell(p))).toBe(true)
      expect(atlas[cell(crane.peak)]).toBe('ridge')
    }
  generate(0, [], 0, false, 2)
  const bay = atlas.join()
  generate(0)
  expect(atlas.join()).not.toBe(bay)
  generate(0, [], 0, false, 2)
  expect(atlas.join()).toBe(bay)
  generate(0)
}, 30000)

test('Shinobi hide at rest, reveal on contact and cannot pass stealth to other courts', () => {
  const s = start({ ...standard, faction: 2, rival: 0, terrain: 2 })
  const agent = fighter('seer', 800, crane.bridges[0]!)
  s.war.army.push(agent)
  const other = fighter('seer', 801, crane.bridges[1]!)
  s.war.guards.push(other)
  for (let i = 1; i < shadows.still * settings.tick; i++) step(s)
  expect(agent.hidden).toBeFalsy()
  step(s)
  expect(agent.hidden).toBe(true)
  expect(other.hidden).toBeFalsy()
  const scout = fighter('scout', 802, { ...agent.position, x: agent.position.x + 7 })
  s.war.guards.push(scout)
  step(s)
  expect(agent.hidden).toBe(false)
  s.war.guards = []
  for (let i = 0; i < shadows.still * settings.tick; i++) step(s)
  expect(agent.hidden).toBe(true)
  step(s, [{ type: 'march', ids: [agent.id], target: { x: 99, z: -22 } }])
  expect(agent.hidden).toBe(false)
})
test('Paper tower draws three attacks, persists in saves and respects its shared cooldown', () => {
  const s = start({ ...standard, faction: 2, rival: 0, terrain: 2 })
  const agent = fighter('seer', 900, crane.bridges[0]!)
  s.war.army.push(agent)
  const order = { type: 'decoy' as const, ids: [agent.id] }
  step(s, [order])
  const restored = decode(snapshot(s, 'paper')).state
  expect(restored.war.ruse).toEqual(s.war.ruse)
  for (let i = 0; i < shadows.hits; i++) {
    const foe = fighter('archer', 910 + i, { x: 95 + i, z: -22 })
    foe.raid = true
    restored.war.guards.push(foe)
  }
  step(restored)
  expect(restored.war.ruse.tower).toBeUndefined()
  expect(restored.war.army[0]!.hp).toBe(agent.hp)
  expect(restored.war.guards.every((u) => u.cool > 0)).toBe(true)
  step(restored, [order])
  expect(restored.war.ruse.tower).toBeUndefined()
})
test('A hidden defender avoids direct fire until it shoots, then a scout sees through the decoy', () => {
  const s = start({ ...standard, rival: 2, terrain: 2 })
  const agent = fighter('seer', 740, crane.bridges[0]!)
  s.war.guards.push(agent)
  for (let i = 0; i < shadows.still * settings.tick; i++) step(s)
  expect(agent.hidden).toBe(true)
  const archer = fighter('archer', 741, { x: 96, z: -22 })
  s.war.army.push(archer)
  s.war.aggressive = true
  agent.raid = true
  step(s)
  expect(archer.attack).toBeLessThan(0)
  expect(agent.hidden).toBe(false)
  expect(agent.attack).toBe(s.tick - 1)
  s.war.difficulty = 1
  step(s)
  expect(s.war.enemyRuse.ready).toBeGreaterThan(s.tick)
  s.war.army.push(fighter('scout', 742, { x: 98, z: -22 }))
  step(s)
  expect(s.war.enemyRuse.tower).toBeUndefined()
})
test('Legacy saves get empty decoy slots and ordinary seers cannot raise lookouts', () => {
  const s = start({ ...standard, faction: 1 })
  s.war.army.push(fighter('seer', 777, { x: 19, z: -6 }))
  const save = JSON.parse(snapshot(s, 'legacy'))
  delete save.state.war.ruse
  delete save.state.war.enemyRuse
  const restored = decode(JSON.stringify(save)).state
  step(restored, [{ type: 'decoy', ids: [777] }])
  expect(restored.war.ruse).toEqual({ ready: 0 })
  expect(restored.war.enemyRuse).toEqual({ ready: 0 })
})

import { Mesh, Box3, Vector3, type Object3D } from 'three'
import { keep, armour } from '../src/render/japan'
import { fjordSite } from '../src/render/ravenfjord'
import { mount, model } from '../src/render/war'
import { skiff } from '../src/render/industry'

import { courtyard } from '../src/render/horizon'
import { deltaGear } from '../src/render/delta-guard'

function shape(obj: Object3D) {
  const size = new Box3().setFromObject(obj).getSize(new Vector3())
  expect(size.toArray().every((n) => Number.isFinite(n) && n > 0)).toBe(true)
  let vertices = 0
  obj.traverse((o) => {
    if (o instanceof Mesh) vertices += o.geometry.attributes.position.count
  })
  return [vertices, ...size.toArray().map((n) => n.toFixed(2))].join('/')
}
function distinct(models: Object3D[]) {
  expect(new Set(models.map(shape)).size).toBe(models.length)
}

test('Sun Court buildings, boats, specialists and regalia differ without colour', () => {
  // Keep the browser-only canvas texture out of the geometry comparison.
  const glow = vi.spyOn(craft, 'glow').mockImplementation(() => new Sprite())
  try {
    distinct([...Object.keys(horizon.buildings), 'boathouse', 'annex'].map((k) => courtyard(k, 1)))
  } finally {
    glow.mockRestore()
  }
  distinct([skiff('net'), skiff('reed'), skiff('sun barge')])
  distinct([
    ...(
      [
        'guard',
        'warden',
        'archer',
        'scout',
        'seer',
        'berserker',
        'solar',
        'witch',
        'warlock',
        'mage',
        'chariot',
        'colossus',
        'ram',
        'catapult',
      ] as const
    ).map((k) => deltaGear(k, false, 0)),
    deltaGear('seer', false, 1),
    deltaGear('archer', false, 3),
  ])
  const queens = ([0, 1, 2, 3] as const).map((i) => makeQueen(i, horizon.queen.design))
  distinct(queens.map((q) => q.root))
  const widths = queens.map((q) => new Box3().setFromObject(q.root).getSize(new Vector3()).x)
  expect(widths[3]!).toBeGreaterThan(1.5 * Math.max(...widths.slice(0, 3)))
  const legend = queens[3]!,
    wing = legend.root.getObjectByName('flight')!
  const open = wing.rotation.y
  legend.animate(0, 0, 0, 0)
  expect(Math.abs(open - wing.rotation.y)).toBeGreaterThan(0.5)
  expect(horizon.debut).toEqual(['EG-01', 'EG-02', 'EG-03', 'EG-04'])
}, 30000)

test('Petal Bay roles differ in geometry even with all colours and labels removed', () => {
  distinct(
    [...Object.keys(courtFor(2).buildings).filter((k) => k !== 'farm'), 'boathouse'].map((k) => keep(k, 1)),
  )
  distinct([
    armour('archer', false),
    armour('guard', false),
    armour('berserker', false),
    armour('warden', false),
    armour('seer', false),
    armour('seer', false, 1),
    armour('scout', false),
    armour('berserker', false, 4),
  ])
  distinct([skiff('fishing'), skiff('coaster'), skiff('bream')])
  distinct(factions.map((f) => mount(courtFor(f).art.scout).horse))
  const queens = ([0, 1, 2, 3] as const).map((i) => makeQueen(i, courtFor(2).queen.design).root)
  distinct(queens)
  const widths = queens.map((o) => new Box3().setFromObject(o).getSize(new Vector3()).x)
  expect(widths[3]!).toBeGreaterThan(1.5 * Math.max(...widths.slice(0, 3)))
}, 30000)

test('Japan has an original cast and the scout announcement follows the court', () => {
  const japan = courtFor(2)
  for (const rows of [
    japan.villagers,
    japan.queen.rolls,
    japan.ships,
    Object.values(japan.puns),
    Object.values(japan.manuscript),
  ])
    expect(new Set(rows).size).toBe(rows.length)
  for (const f of factions) {
    skirmishText({ ...standard, faction: f })
    expect(warText.event.scout).toContain(courtFor(f).units.scout)
    if (f !== 2)
      expect(
        Object.values(japan.manuscript).some((line) => Object.values(courtFor(f).manuscript).includes(line)),
      ).toBe(false)
  }
  skirmishText(standard)
})

test('Ravenfjord trades, boats and specialist roles have different silhouettes', () => {
  const vikings = courtFor(0)
  const glow = vi.spyOn(craft, 'glow').mockImplementation(() => new Sprite())
  const shadow = vi
    .spyOn(craft, 'shadow')
    .mockImplementation(() => new Mesh(new PlaneGeometry(), new MeshBasicMaterial()))
  try {
    distinct(
      [
        'house',
        'store',
        'boathouse',
        'barracks',
        'range',
        'library',
        'outpost',
        'hall',
        'tower',
        'sanctum',
        'workshop',
        'forge',
        'yard',
        'mine',
        'harbour',
      ].map((k) => fjordSite(k)),
    )
    distinct([skiff('longship'), skiff('trawler'), skiff()])
    distinct(
      (
        [
          ['guard', 0],
          ['warden', 0],
          ['seer', 0],
          ['seer', 1],
          ['berserker', 0],
          ['berserker', 2],
          ['berserker', 4],
          ['archer', 0],
          ['archer', 3],
          ['scout', 0],
        ] as const
      ).map(([k, role]) => model(k, false, 0, vikings.art, role).gear),
    )
  } finally {
    glow.mockRestore()
    shadow.mockRestore()
  }
}, 30000)

test('Yrsa reveals three independently moving sails only at Legend', () => {
  const looks = ([0, 1, 2, 3] as const).map((age) => makeQueen(age, courtFor(0).queen.design))
  distinct(looks.map((q) => q.root))
  for (const q of looks.slice(0, 3)) expect(q.root.getObjectByName('royal-sail')).toBeUndefined()
  const legend = looks[3]!,
    sails = legend.root.getObjectsByProperty('name', 'royal-sail')
  expect(sails).toHaveLength(3)
  legend.animate(0, 0, 0, 0)
  const folded = sails[0]!.scale.x
  legend.animate(1, 0, 0, 1)
  expect(sails[0]!.scale.x).toBeGreaterThan(folded * 2)
  expect(new Set(sails.map((s) => s.rotation.z)).size).toBe(3)
}, 30000)

import { Group } from 'three'
import { realms } from '../src/render/realms'
import * as fjordArt from '../src/render/ravenfjord'
import * as norseBuildings from '../src/render/buildings'
import * as egyptBuildings from '../src/render/horizon'
import * as lakeBuildings from '../src/render/mexicana'
import * as japanBuildings from '../src/render/japan'
import * as villagers from '../src/render/villagers'

import { townBuilding } from '../src/render/town'
import { homestead } from '../src/render/homestead'
import { villages } from '../src/data/villages'
import { architecture, ownsArchitecture } from '../src/data/architecture'

test('each court has a distinct waterfront and starter resources', () => {
  const fronts = new Set<string>()
  const resources = new Set<string>()
  for (const court of courts) {
    const { front, crop, tree, stone } = villages[architecture(court.art.architecture)]
    fronts.add(front.join(','))
    resources.add([crop, tree, stone].join(','))
  }
  expect(fronts.size).toBe(courts.length)
  expect(resources.size).toBe(courts.length)
})

test('drafts cannot borrow another court’s buildings and unknown styles never render', () => {
  for (const id of factions) {
    const court = courtFor(id)
    expect(ownsArchitecture(court.id, court.art.architecture)).toBe(true)
    const draft = { ...court, id: 'unpublished' }
    expect(gaps(draft, { ...house(id), id: draft.id })).toContain('art.architecture')
    for (const other of factions) {
      if (id === other) continue
      expect(gaps({ ...court, art: courtFor(other).art }, house(id))).toContain('art.architecture')
    }
    for (const style of ['', 'unimplemented']) {
      const art = { ...court.art, architecture: style }
      expect(gaps({ ...court, art }, house(id))).toContain('art.architecture')
      expect(() => townBuilding(art, 'hall', 1, true)).toThrow('Unknown court architecture')
      expect(() => homestead(new Group(), court.art.architecture, style)).toThrow('Unknown court architecture')
      expect(() => realms(new Group(), art, court.art)).toThrow('Unknown court architecture')
    }
  }
})

test.each(factions)('frontier settlements use the right buildings and workers against court %i', (rival) => {
  const barracks = vi.spyOn(fjordArt, 'fjordSite')
  const builders = {
    axiom: vi.spyOn(newCourts, 'presswork'),
    pelagia: vi.spyOn(newCourts, 'upfall'),
    fae: vi.spyOn(newCourts, 'dandelion'),
    mali: vi.spyOn(maliBuildings, 'banco'),
    andes: vi.spyOn(andesBuildings, 'terraceHouse'),
    amazons: vi.spyOn(amazonsBuildings, 'arenaFort'),
    morocco: vi.spyOn(moroccoBuildings, 'kasbah'),
    rus: vi.spyOn(rusBuildings, 'kremlin'),
    arctic: vi.spyOn(arcticBuildings, 'snowhouse'),
    woodland: vi.spyOn(woodlandBuildings, 'bark'),
    persia: vi.spyOn(persiaBuildings, 'turquoise'),
    greece: vi.spyOn(greeceBuildings, 'marble'),
    atlantis: vi.spyOn(atlantisBuildings, 'reef'),
    france: vi.spyOn(franceBuildings, 'gothic'),
    india: vi.spyOn(indiaBuildings, 'haveli'),
    china: vi.spyOn(chinaBuildings, 'pagoda'),
    fjord: vi.spyOn(norseBuildings, 'building'),
    horizon: vi.spyOn(egyptBuildings, 'courtyard'),
    mexicana: vi.spyOn(lakeBuildings, 'terrace'),
    japan: vi.spyOn(japanBuildings, 'keep'),
  }
  const workers = vi.spyOn(villagers, 'makeVillager')
  const glow = vi.spyOn(craft, 'glow').mockImplementation(() => new Sprite())
  const shadow = vi.spyOn(craft, 'shadow').mockImplementation(() => new Mesh(new PlaneGeometry(), new MeshBasicMaterial()))
  try {
    for (const faction of factions) {
      const state = start({ ...standard, mode: 2, faction, rival })
      state.realm.towns[0]!.outpost = true
      for (const town of state.realm.towns) town.buildings = 4
      const draw = realms(new Group(), courtFor(faction).art, courtFor(rival).art)
      draw(state, 0)
      draw(state, 1)
      for (const id of factions) {
        const builder = builders[houses[id].id]
        const expected = [rival, faction].filter(owner => owner === id)
           .flatMap(() => id===0 ? ['hall','house','house','tower']:['hall', 'barracks', 'house', 'house', 'tower'])
        expect(builder.mock.calls.map(([kind]) => kind)).toEqual(expected)
        builder.mockClear()
      }
      expect(barracks.mock.calls.filter(([kind])=>kind==='barracks').map(([,enemy])=>enemy)).toEqual([
        ...(rival===0?[true]:[]),...(faction===0?[false]:[])])
      barracks.mockClear()
      expect(workers.mock.calls.map((call) => call[3])).toEqual(
        state.realm.towns.flatMap((t) => t.hands.map(() => courtFor(t.ally ? faction : rival).art.villagers)),
      )
      workers.mockClear()
    }
  } finally {
    for (const spy of [...Object.values(builders), barracks, workers, glow, shadow]) spy.mockRestore()
  }
}, 30000)

import { rivalry } from '../src/banter'
import { subtitle } from '../src/sound'
import { exchanges, scripts } from '../src/i18n/banter'
import { banter } from '../src/data/banter'

test('battlefield exchanges retain Royal Library IDs and use distinct rival recordings', () => {
  const book = readFileSync('docs/DIALOGUE_BIBLE.md', 'utf8')
  for (const [id, text] of Object.entries(exchanges)) {
    expect(book.split('\n').some(row => row.startsWith('| ' + id + ' |') && row.includes('`' + text + '`'))).toBe(true)
    expect(existsSync('public/banter/' + id + '.mp3')).toBe(true)
  }
  for (const f of factions) {
    const court = courtFor(f)
    for (const id of [court.rival.contact, court.rival.return]) {
      const clip = readFileSync('public/banter/' + id + '.mp3')
      const player = 'public/' + court.audio.recordings + '/' + id + '.mp3'
      if (existsSync(player)) expect(clip.equals(readFileSync(player))).toBe(false)
    }
  }
})

test('muted opening exchanges cover every pairing and protect the answer from orders', () => {
  vi.useFakeTimers()
  try {
    const state = start()
    for (const f of factions) for (const r of factions) {
      const home = courtFor(f), rival = courtFor(r)
      const react = rivalry(state, home, rival)
      expect(react('contact')).toBe(true)
      expect(subtitle.value?.id).toBe(rival.rival.contact)
      expect(react('raid')).toBe(false)
      speak('select')
      vi.advanceTimersToNextTimer()
      expect(subtitle.value?.id).toBe(scripts[home.id]!.answers[rival.id])
      expect(subtitle.value?.rival).toBe(false)
      vi.runAllTimers()
      expect(subtitle.value).toBeUndefined()
      expect(react('building')).toBe(false)
      vi.advanceTimersByTime(banter.cooldown)
      expect(react('building')).toBe(true)
      vi.runAllTimers()
      vi.advanceTimersByTime(banter.cooldown)
      expect(react('building')).toBe(false)
      for (const event of ['raid', 'retreat', 'siege', 'routed', 'queenBack', 'queenFalls', 'age'] as const) {
        vi.advanceTimersByTime(banter.cooldown)
        if (event === 'age') state.court.era = 1
        expect(react(event)).toBe(true)
        expect(subtitle.value?.text).toBeTruthy()
        vi.runAllTimers()
      }
    }
  } finally {
    vi.useRealTimers()
  }
})

import { marchSpeed } from '../src/sim/march'
import { centre } from '../src/sim/terrain'
import { ranks } from '../src/data/battle'

test('forest march belongs to the owner, excludes engines and ends at the tree line', () => {
  for (const friendly of [true, false]) {
    const state = start({ ...standard, faction: friendly ? 3 : 2, rival: friendly ? 2 : 3, terrain: 4 })
    const forest = centre(atlas.indexOf('forest')),
      road = centre(atlas.indexOf('road'))
    for (const kind of ['guard', 'scout', 'seer', 'berserker', 'catapult', 'ram'] as const) {
      const u = fighter(kind, 73, forest)
      const base = ranks[kind].speed
      expect(marchSpeed(state, u, friendly)).toBe(['catapult', 'ram'].includes(kind) ? base : base * 1.25)
      expect(marchSpeed(state, u, !friendly)).toBe(base)
      u.position = road
      expect(marchSpeed(state, u, friendly)).toBe(base)
    }
  }
})
test.each([3,4,16,15,14,13,12,11,10,9,8,7,6,5] as const)('Court %i opens a lodge and dispatches guards across all nine maps', (owner) => {
  for (let terrain = 0; terrain < 9; terrain++) {
    const state = start({
      ...standard,
      terrain,
      rival: owner,
      temper: 2,
      seed: 981,
      starts: 2,
      mode: terrain % 3,
    })
    for (let i = 0; i < 6000 && !state.war.waveCount; i++) step(state)
    expect(state.war.waveCount).toBeGreaterThan(0)
    expect(state.war.guards.some((u) => u.kind === 'guard')).toBe(true)
    expect(state.war.town.sites.some((v) => v.kind === 'barracks')).toBe(true)
  }
}, 30000)

import { jaguarGear } from '../src/render/jaguars'
import { battle } from '../src/data/battle'
import { campaign } from '../src/data/expansion'

test('Mexicana models stay distinct and the two Monarch wings open only at Legend', () => {
  const pack = courtFor(3)
  distinct([...Object.keys(pack.buildings), 'boathouse'].map((k) => lakeBuildings.terrace(k, 1)))
  distinct([skiff('trap'), skiff('canoe')])
  const jobs = [
    'guard',
    'archer',
    'seer',
    'berserker',
    'warden',
    'witch',
    'mage',
    'warlock',
    'wizard',
    'scout',
    'ram',
    'catapult',
  ] as const
  for (const rival of [true, false]) {
    distinct([
      ...jobs.map((k) => jaguarGear(k, rival, 0)),
      jaguarGear('seer', rival, 1),
      jaguarGear('archer', rival, 3),
      jaguarGear('berserker', rival, 4),
    ])
  }
  const stages = ([0, 1, 2, 3] as const).map((age) => makeQueen(age, pack.queen.design))
  distinct(stages.map((q) => q.root))
  for (const [age, q] of stages.entries()) {
    const wings = q.root.getObjectsByProperty('name', 'monarch')
    expect(wings).toHaveLength(age === 3 ? 2 : 0)
    q.animate(1, 0, 0, 0)
    const start = wings.map((o) => o.rotation.y)
    q.animate(1, 0, 0, 1)
    wings.forEach((o, i) => expect(Math.abs(o.rotation.y - start[i]!)).toBeGreaterThan(1))
  }
})

test.each([3,4,16,15,14,13,12,11,10,9,8,7,6,5] as const)('Court %i retains a founded outpost and both sides of a palace capture across reload', (owner) => {
  const state = start({ ...standard, faction: 2, rival: owner, terrain: 1, temper: 3, seed: 981 })
  state.war.homeHP = 1e9
  for (let i = 0; i < 12000 && !state.realm.towns.some((t) => t.outpost); i++) step(state)
  const loaded = decode(snapshot(state, 'Marigold')).state
  expect(loaded.realm.towns.find((t) => t.outpost)).toMatchObject({ ally: false })
  expect(courtFor(loaded.realm.setup.rival).art.architecture).toBe(courtFor(owner).art.architecture)
  for (const faction of [0, owner] as const) {
    const rival = faction === owner ? 0 : owner
    const s = start({ ...standard, faction, rival, terrain: 4 })
    const w = s.war
    w.town.perimeter = []
    w.town.stock = { grain: 0, timber: 0, ore: 0 }
    w.hilda.hp = 0
    w.hildaReturn = 60 * settings.tick
    const guard = fighter('guard', w.next++, { ...battle.door })
    guard.action = 'attack'
    guard.hp = 1000
    w.army.push(guard)
    for (let i = 0; i < campaign.hold * settings.tick; i++) step(s)
    const after = decode(snapshot(s, 'occupied')).state
    expect(after.captured).toBe(true)
    expect(after.realm.setup).toMatchObject({ faction, rival })
    expect(after.war.town.sites).toEqual([])
  }
}, 30000)

test('Reina and Lola retain all their lines and route every manuscript ID', () => {
  const pack = courtFor(3)
  const all = [
    ...pack.debut,
    ...pack.moves,
    ...Object.values(pack.voicePreview),
    pack.rival.contact,
    pack.rival.return,
    ...Object.values(pack.dialogue).flatMap((d) => Object.values(d).flat()),
    ...Object.values(pack.victoryAgainst).flat(),
  ]
  expect(new Set(all)).toEqual(new Set(Object.keys(pack.manuscript)))
  expect(new Set(Object.values(pack.manuscript)).size).toBe(52)
  const book = readFileSync('docs/DIALOGUE_BIBLE.md', 'utf8').split('\n')
  for (const [id, line] of Object.entries({ ...pack.manuscript, ...exchanges })) {
    if (!id.startsWith('MX-') && !id.endsWith('-B14')) continue
    const rows = book.filter((r) => r.startsWith('| ' + id + ' |'))
    expect(rows).toHaveLength(1)
    expect(rows[0]).toContain('`' + line + '`')
  }
})

test('wardrobe rolls only the active court, skipping the displayed name and keeping every local option', () => {
  const seen = new Set<string>()
  for (const { queen } of courts) {
    const pool = queenNameOptions(queen, 'Custom name')
    expect(pool).toEqual([...new Set([queen.name, ...queen.rolls])])
    expect(pool.length).toBeGreaterThan(1)
    expect(queenNameOptions(queen, '')).toEqual(pool.filter((name) => name !== queen.name))
    for (const name of pool) {
      expect(name.length).toBeLessThanOrEqual(rules.nameLength)
      expect(seen.has(name.toLowerCase()), name).toBe(false)
      seen.add(name.toLowerCase())
      expect(queenNameOptions(queen, ' ' + name.toUpperCase() + ' ')).toEqual(pool.filter((n) => n !== name))
    }
  }
})

test('the five former guest names belong to their own courts', () => {
  for (const [id, name] of Object.entries({
    china: 'Empress Pending',
    india: 'Taj Ma-Haul',
    greece: 'Aphro Die Tee',
    atlantis: 'Marina Trench',
    france: 'Marie Antoi-Not-Today',
  })) {
    expect(courts.filter((c) => queenNameOptions(c.queen, '').includes(name)).map((c) => c.id)).toEqual([id])
  }
})

import { rankCost, ranks as unitRanks } from '../src/data/battle'
test('the Mingin siege discount leaves the shared price table intact',()=>{
 for(const kind of ['ram','catapult','guard'] as const){
 const price=rankCost(kind,house(4).siegeDiscount)
 for(const k of ['grain','timber','ore'] as const)
 expect(price[k]).toBe(Math.round(unitRanks[kind].cost[k]*(kind==='guard'?1:.8)))
 expect(rankCost(kind,house(0).siegeDiscount)).toBe(unitRanks[kind].cost)
 }
})

import { farmLoad, elephantLoss } from '../src/data/dynasty'
test('the Maharajesties boost only farms and field slower, tougher elephants on either side',()=>{
  for(const friendly of [true,false]){
    const state=start({...standard,faction:friendly?5:4,rival:friendly?4:5})
    const u=fighter('berserker',99,{x:10,z:2})
    expect(marchSpeed(state,u,friendly)).toBe(ranks.berserker.speed*.72)
    expect(marchSpeed(state,u,!friendly)).toBe(ranks.berserker.speed)
    expect(marchSpeed(state,fighter('guard',100,u.position),friendly)).toBe(ranks.guard.speed)
  }
  expect(elephantLoss(40,5)).toBe(30)
  expect(elephantLoss(40,4)).toBe(40)
  expect(farmLoad(20,5,true)).toBe(25)
  expect(farmLoad(24,5,true)).toBe(30)
  expect(farmLoad(20,5,false)).toBe(20)
  expect(farmLoad(20,4,true)).toBe(20)
})
test('the nineteen peacock feathers spread at Legend',()=>{
 const queen=makeQueen(3,courtFor(5).queen.design)
 const fans=queen.root.getObjectsByProperty('name','peacock-eye')
 expect(fans).toHaveLength(19)
 queen.animate(0,0,0,0)
 const closed=Math.abs(fans[0]!.rotation.z)
 queen.animate(0,0,0,1)
 expect(Math.abs(fans[0]!.rotation.z)).toBeGreaterThan(closed*4)
})

test('Jade’s Legend dragon circles her in depth, dips in front and follows its head',()=>{
 const design=courtFor(4).queen.design
 for(const age of [0,1,2] as const)expect(makeQueen(age,design).root.getObjectByName('imperial-dragon')).toBeUndefined()
 const q=makeQueen(3,design)
 const head=q.root.getObjectByName('dragon-head')!
 const body=q.root.getObjectByName('dragon-coil') as Mesh
 const track=body.geometry.getAttribute('position')
 const quadrants=new Set<string>()
 for(let i=0;i<64;i++){
  q.animate(i*.1,0,0)
  const {x,y,z}=head.position
  quadrants.add([Math.sign(x),Math.sign(z)].join('/'))
  expect(Math.hypot(x,z)).toBeGreaterThan(43)
  if(z>25)expect(y).toBeLessThan(62)
  expect(Math.hypot(x-track.getX(4),y-track.getY(4),z-track.getZ(4))).toBeLessThan(7)
  expect(Math.hypot(x-track.getX(track.count-1),z-track.getZ(track.count-1))).toBeGreaterThan(45)
 }
 expect(quadrants.size).toBe(4)
})

test.each([
  [0, 'frost-raven', 1, 5.6],
  [1, 'solar-scarab', 1, 7.8],
  [2, 'pond-koi', 2, 6.4],
  [3, 'monarch-flight', 3, 7.4],
  [5, 'lotus-elephant', 1, 8.2],
] as const)('court %i only summons %s at Legend', (id, name, count, period) => {
  const design = courtFor(id).queen.design
  for (const age of [0, 1, 2] as const)
    expect(makeQueen(age, design).root.getObjectByName(name)).toBeUndefined()
  const queen = makeQueen(3, design)
  const companions = queen.root.getObjectsByProperty('name', name)
  expect(companions).toHaveLength(count)
  const paths = companions.map(() => new Set<string>())
  for (let frame = 0; frame < 60; frame++) {
    queen.animate(frame * period / 60, 0, 0)
    companions.forEach(({ position: { x, y, z } }, index) => {
      paths[index]!.add([Math.sign(x), Math.sign(z)].join('/'))
      expect(Math.hypot(x, z)).toBeGreaterThan(55)
      if (z > 33) expect(y).toBeLessThan(65)
    })
  }
  for (const path of paths) expect(path.size).toBe(4)
})

test('Paladivas gallop for either army and the pegasus only appears at Legend',()=>{
  const state=start({...standard,faction:6,rival:6})
  for(const friendly of [true,false]){
    const knight=fighter('berserker',99,{x:10,z:2})
    expect(marchSpeed(state,knight,friendly)).toBe(ranks.berserker.speed*1.3)
  }
  const design=courtFor(6).queen.design
  expect(makeQueen(2,design).root.getObjectByName('celestial-pegasus')).toBeUndefined()
  const queen=makeQueen(3,design)
  const horse=queen.root.getObjectByName('celestial-pegasus')!
  queen.animate(1.75,0,0)
  expect(horse.position.z).toBeGreaterThan(55)
  queen.animate(5.25,0,0)
  expect(horse.position.z).toBeLessThan(-55)
})

import { coastal, cols as coastWidth, atlas as shoreMap, passable as dry } from '../src/sim/terrain'
test('Trident Twinks can cross only the coastal fringe and the Legend kraken has eight arms',()=>{
  start({...standard,faction:7,rival:7})
  const coast=shoreMap.findIndex((kind,i)=>kind==='sea'&&dry(i+coastWidth))
  const deep=shoreMap.findIndex((kind,i)=>kind==='sea'&&[1,-1,coastWidth,-coastWidth].every(d=>shoreMap[i+d]==='sea'))
  expect(coast).toBeGreaterThan(-1)
  expect(deep).toBeGreaterThan(-1)
  expect(dry(coast)).toBe(false)
  expect(coastal(coast)).toBe(true)
  expect(coastal(deep)).toBe(false)
  const design=courtFor(7).queen.design
  expect(makeQueen(2,design).root.getObjectByName('pocket-kraken')).toBeUndefined()
  const queen=makeQueen(3,design)
  const pet=queen.root.getObjectByName('pocket-kraken')!
  expect(pet.getObjectsByProperty('name','tentacle')).toHaveLength(8)
  queen.animate(1.75,0,0)
  expect(pet.position.z).toBeGreaterThan(55)
})

import { courtTick } from '../src/sim/court'
import { settings as harbourSettings } from '../src/data/harbour'

test('only completed Atlantics harbours pay gold every twelve seconds', () => {
  for (const faction of [6, 7] as const) {
    const s = start({...standard, faction, rival: 0})
    const before = s.realm.gold
    for (const progress of [0, 999]) {
      s.sites.push({kind:'harbour', x:0, z:0, id:1000+progress, progress, fleet:{trips:[],build:0,trade:false}})
    }
    s.tick = 12 * harbourSettings.tick - 1
    courtTick(s)
    expect(s.realm.gold).toBe(before)
    s.tick++
    courtTick(s)
    expect(s.realm.gold).toBe(before + (faction === 7 ? 1 : 0))
  }
})

import { shieldLine } from '../src/sim/battle'
test('the Olympussies need two living shield neighbours to form a phalanx',()=>{
  const units = (['guard','warden','guard','archer'] as const).map((kind,i)=>fighter(kind,44+i,{x:i,z:0}))
  expect(shieldLine(7,units)).toBeUndefined()
  const line=shieldLine(8,units)!
  expect(line.taken).toBe(.75)
  expect([...line.protectedUnits]).toEqual(units.slice(0,3))
  units[1]!.position.x=11
  expect(shieldLine(8,units)!.protectedUnits.size).toBe(0)
  units[1]!.position.x=1
  units[1]!.hp=0
  expect(shieldLine(8,units)!.protectedUnits.size).toBe(0)
})
test('the Legend phoenix turns into embers behind Aphrodisiac then reforms',()=>{
  const design=courtFor(8).queen.design
  expect(makeQueen(2,design).root.getObjectByName('solar-phoenix')).toBeUndefined()
  const queen=makeQueen(3,design)
  const bird=queen.root.getObjectByName('solar-phoenix')!
  queen.animate((1.48+Math.PI)*7/(2*Math.PI),0,0)
  expect(bird.position.z).toBeLessThan(-55)
  expect(bird.scale.x).toBeLessThan(.01)
  queen.animate(6.6,0,0)
  expect(bird.scale.x).toBeGreaterThan(.9)
})

test('persia gates the winged-lion at Legend and carries it around the queen',()=>{
 const design=courtFor(9).queen.design
 for(const age of [0,1,2] as const)expect(makeQueen(age,design).root.getObjectByName('winged-lion')).toBeUndefined()
 const q=makeQueen(3,design)
 const pet=q.root.getObjectByName('winged-lion')!
 q.animate(1.75,0,0)
 expect(pet.position.z).toBeGreaterThan(45)
 q.animate(5.25,0,0)
 expect(pet.position.z).toBeLessThan(-45)
})

import { direct as marketOrder } from '../src/sim/realm'
test('Shah-Stoppers sell at a premium and field faster guards on either side',()=>{
 const s=start({...standard,faction:9,rival:9})
 s.stock.grain=20
 const before=s.realm.gold
 marketOrder(s,{type:'realm',action:'trade',index:0})
 expect(s.stock.grain).toBe(0)
 expect(s.realm.gold).toBe(before+12)
 for(const friendly of [true,false]){
  const guard=fighter('guard',40,{x:10,z:2})
  expect(marchSpeed(s,guard,friendly)).toBe(ranks.guard.speed*1.25)
 }
})

test('woodland gates the white-stag at Legend and carries it around the queen',()=>{
 const design=courtFor(10).queen.design
 for(const age of [0,1,2] as const)expect(makeQueen(age,design).root.getObjectByName('white-stag')).toBeUndefined()
 const q=makeQueen(3,design)
 const pet=q.root.getObjectByName('white-stag')!
 q.animate(1.75,0,0)
 expect(pet.position.z).toBeGreaterThan(45)
 q.animate(5.25,0,0)
 expect(pet.position.z).toBeLessThan(-45)
})

test('arctic gates the narwhal at Legend and carries it around the queen',()=>{
 const design=courtFor(11).queen.design
 for(const age of [0,1,2] as const)expect(makeQueen(age,design).root.getObjectByName('narwhal')).toBeUndefined()
 const q=makeQueen(3,design)
 const pet=q.root.getObjectByName('narwhal')!
 q.animate(1.75,0,0)
 expect(pet.position.z).toBeGreaterThan(45)
 q.animate(5.25,0,0)
 expect(pet.position.z).toBeLessThan(-45)
})

test('rus gates the ballroom-bear at Legend and carries it around the queen',()=>{
 const design=courtFor(12).queen.design
 for(const age of [0,1,2] as const)expect(makeQueen(age,design).root.getObjectByName('ballroom-bear')).toBeUndefined()
 const q=makeQueen(3,design)
 const pet=q.root.getObjectByName('ballroom-bear')!
 q.animate(1.75,0,0)
 expect(pet.position.z).toBeGreaterThan(45)
 q.animate(5.25,0,0)
 expect(pet.position.z).toBeLessThan(-45)
})

test('morocco gates the lantern-fox at Legend and carries it around the queen',()=>{
 const design=courtFor(13).queen.design
 for(const age of [0,1,2] as const)expect(makeQueen(age,design).root.getObjectByName('lantern-fox')).toBeUndefined()
 const q=makeQueen(3,design)
 const pet=q.root.getObjectByName('lantern-fox')!
 q.animate(1.75,0,0)
 expect(pet.position.z).toBeGreaterThan(45)
 q.animate(5.25,0,0)
 expect(pet.position.z).toBeLessThan(-45)
})

test('morocco pays fourteen gold and mounts only its own guards',()=>{
 for(const friendly of [true,false]){
  const s=start({...standard,faction:friendly?13:0,rival:friendly?0:13})
  const guard=fighter('guard',40,{x:10,z:2})
  expect(marchSpeed(s,guard,friendly)).toBe(ranks.guard.speed*1.32)
  expect(marchSpeed(s,guard,!friendly)).toBe(ranks.guard.speed)
  s.stock.grain=20
  const before=s.realm.gold
  marketOrder(s,{type:'realm',action:'trade',index:0})
  expect(s.realm.gold).toBe(before+(friendly?14:10))
 }
})

test('amazons gates the armoured-panther at Legend and carries it around the queen',()=>{
 const design=courtFor(14).queen.design
 for(const age of [0,1,2] as const)expect(makeQueen(age,design).root.getObjectByName('armoured-panther')).toBeUndefined()
 const q=makeQueen(3,design)
 const pet=q.root.getObjectByName('armoured-panther')!
 q.animate(1.75,0,0)
 expect(pet.position.z).toBeGreaterThan(45)
 q.animate(5.25,0,0)
 expect(pet.position.z).toBeLessThan(-45)
})

test('amazons mount their archers on either side while guards keep pace on foot',()=>{
 for(const friendly of [true,false]){
  const s=start({...standard,faction:friendly?14:0,rival:friendly?0:14})
  const bow=fighter('archer',40,{x:10,z:2})
  expect(marchSpeed(s,bow,friendly)).toBe(ranks.archer.speed*1.4)
  expect(marchSpeed(s,bow,!friendly)).toBe(ranks.archer.speed)
  expect(marchSpeed(s,fighter('guard',40,bow.position),friendly)).toBe(ranks.guard.speed)
 }
})

test('andes gates the rainbow-alpaca at Legend and carries it around the queen',()=>{
 const design=courtFor(15).queen.design
 for(const age of [0,1,2] as const)expect(makeQueen(age,design).root.getObjectByName('rainbow-alpaca')).toBeUndefined()
 const q=makeQueen(3,design)
 const pet=q.root.getObjectByName('rainbow-alpaca')!
 q.animate(1.75,0,0)
 expect(pet.position.z).toBeGreaterThan(45)
 q.animate(5.25,0,0)
 expect(pet.position.z).toBeLessThan(-45)
})

import {buildingWork} from '../src/data/dynasty'
test('andes masons contribute one extra unit of work every four ticks',()=>{
 const work=(owner:number)=>Array.from({length:40},(_,i)=>buildingWork(house(owner),i+1)).reduce<number>((n,v)=>n+v,0)
 expect(work(15)).toBe(50)
 expect(work(0)).toBe(40)
})

test('mali gates the golden-leopard at Legend and carries it around the queen',()=>{
 const design=courtFor(16).queen.design
 for(const age of [0,1,2] as const)expect(makeQueen(age,design).root.getObjectByName('golden-leopard')).toBeUndefined()
 const q=makeQueen(3,design)
 const pet=q.root.getObjectByName('golden-leopard')!
 q.animate(1.75,0,0)
 expect(pet.position.z).toBeGreaterThan(45)
 q.animate(5.25,0,0)
 expect(pet.position.z).toBeLessThan(-45)
})

import {decree} from '../src/sim/court'
test('mali speeds library projects, sells for fifteen and rides on both sides',()=>{
 for(const friendly of [true,false]){
  const s=start({...standard,faction:friendly?16:0,rival:friendly?0:16})
  const horse=fighter('berserker',40,{x:10,z:2})
  expect(marchSpeed(s,horse,friendly)).toBe(ranks.berserker.speed*1.25)
  expect(marchSpeed(s,horse,!friendly)).toBe(ranks.berserker.speed)
  s.stock.grain=999
  s.stock.timber=999
  s.stock.ore=999
  const gold=s.realm.gold
  marketOrder(s,{type:'realm',action:'trade',index:0})
  expect(s.realm.gold).toBe(gold+(friendly?15:10))
  s.court.era=2
  s.sites.push({kind:'library',id:900,x:19,z:-6,progress:999})
  decree(s,{action:'research',study:'boat',library:900})
  expect(s.court.projects[0]?.left).toBe((friendly?24:30)*settings.tick)
 }
})
