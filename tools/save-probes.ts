// bun tools/save-probes.ts write <new folder>, then run this same script
// with "read" against a proposed rollback checkout and the same folder.
// Pass --flight to write and read to carry a paid air wing from its old producer.
// On a vault-enabled checkout, add --vault to read through both unlock methods.
// Add --observed DIR on read to retain the two checkpoints for each comparison.
// Differences still fail the run after all slots have been checked.
// Only generated matches. No browser storage, user saves or real credentials.
import { strict as assert } from 'node:assert'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { factions } from '../src/data/dynasty'
import type { Plan } from '../src/data/settlement'
import { ranks } from '../src/data/battle'
import { settings } from '../src/data/harbour'
import { berths, recruits } from '../src/data/expansion'
import { battleTypes } from '../src/data/modes'
import { snapshot, decode } from '../src/match'
import { decree } from '../src/sim/court'
import { resolveCrowns } from '../src/sim/crowns'
import { start, step, type State } from '../src/sim/harbour'
import { orderShip, shipOrders, standard } from '../src/sim/realm'
import { generate } from '../src/sim/terrain'

const flights = process.argv.includes('--flight')
const task = process.argv[2],
  folder = process.argv[3]
if ((task !== 'write' && task !== 'read') || !folder) throw Error('Use read or write and a test directory')
const option = process.argv.indexOf('--observed')
const observed = option === -1 ? undefined : process.argv[option + 1]
if (option !== -1) {
  if (task !== 'read' || !observed || observed.startsWith('--')) throw Error('Use read and --observed DIR')
  mkdirSync(observed)
}
const differences: string[] = []
if (task === 'write') mkdirSync(folder, { recursive: true })
// Load these only for the current reader. The original fixture generators
// predate the encrypted archive and must still run on their own revision.
async function makeTransfer() {
  const { provision, encrypt, unlock, recoveryKey } = await import('../src/vault/crypto')
  const { localEntry, parseArchive, restoreEntry } = await import('../src/vault/saves')
  const { slotKey } = await import('../src/match')
  const password = crypto.randomUUID()
  const key = recoveryKey()
  const session = await provision(password, key)
  return async (raw: string) => {
    const data = JSON.parse(raw)
    assert.equal(data.state.court.profile.name, '')
    data.state.court.profile.name = 'Omit this name'
    data.gameId = 'local only'
    const values = new Map([[slotKey(1), JSON.stringify(data)]])
    const storage = {
      getItem: (id: string) => values.get(id) ?? null,
      setItem: (id: string, value: string) => values.set(id, value),
    } as unknown as Storage
    const entry = localEntry(1, { names: false, profile: false }, storage)
    const file = await encrypt(session, JSON.stringify({ format: 1, revision: 1, entries: [entry] }))
    const first = await unlock(file, password, 'password')
    const second = await unlock(file, key, 'recovery')
    assert.equal(first.contents, second.contents)
    const copy = parseArchive(second.contents).entries[0]!
    restoreEntry(copy, 2, null, undefined, storage)
    const backedUp = values.get(slotKey(2))!
    const recovered = decode(backedUp)
    assert.equal(recovered.gameId, undefined)
    assert.equal(recovered.name, '')
    assert.equal(recovered.state.court.profile.name, '')
    assert.equal(copy.profile, undefined)
    return backedUp
  }
}
const transfer = task === 'read' && process.argv.includes('--vault') ? await makeTransfer() : undefined
function capture(s: State) {
  return JSON.parse(snapshot(s, 'probe')).state
}
function restored(raw: string) {
  const s = decode(raw).state
  const p = s.realm.setup
  generate(p.seed, [], p.mode, false, p.terrain, p.starts, p.port, p.waterfront === 1)
  assert.equal(s.court.projects.length, 4)
  assert.deepEqual(
    shipOrders(s.sites[2]!.fleet!).map((h) => h.hull),
    [0, 1],
  )
  if (p.battle === 'crown') assert.equal(s.contest?.crowns[1]?.state.status, 'carried')
  if (flights) assert.deepEqual(s.war.camp.find((c) => c.site === 4)?.queue, ['airbow', 'airlift'])
  const before = capture(s)
  for (let i = 0; i < 100; i++) step(s)
  assert.equal(s.tick, before.tick + 100)
  if (flights) {
    assert(s.war.army.some((a) => a.kind === 'airbow'))
    assert.deepEqual(s.war.camp.find((c) => c.site === 4)?.queue, ['airlift'])
  }
  return [before, capture(s)]
}
let checked = 0
for (const faction of factions)
  for (const battle of battleTypes) {
    const file = join(folder, [faction, battle].join('-') + '.json')
    if (task === 'write') {
      const s = start({
        ...standard,
        battle,
        seed: 0,
        temper: 2,
        terrain: faction % 9,
        mode: faction % 3,
        faction,
        rival: 1,
      })
      s.stock = { grain: 900, timber: 900, ore: 900 }
      s.court.era = 2
      for (const id of [1, 2]) s.sites.push({ kind: 'library', id, x: 15 + id * 4, z: -10, progress: 999 })
      s.sites.push({
        kind: 'harbour',
        id: 3,
        ...berths[0]!,
        progress: 999,
        fleet: { trips: [], build: 0, trade: false },
      })
      s.nextSite = 4
      for (const study of ['worker', 'boat', 'queen'] as const)
        decree(s, { action: 'research', library: 1, study })
      decree(s, { action: 'research', library: 2, study: 'guard' })
      for (const kind of [0, 1] as const) orderShip(s, s.sites[2]!, kind)
      if (flights) {
        const producer = (Object.keys(recruits) as Plan[]).find((k) => recruits[k]?.includes('airbow'))
        if (!producer) throw Error('Missing aircraft producer')
        s.sites.push(
          { kind: producer, id: s.nextSite++, x: 33, z: -12, progress: 999 },
          { kind: 'house', id: s.nextSite++, x: 39, z: -12, progress: 999 },
        )
        step(s, [
          { type: 'enlist', kind: 'airbow', site: 4 },
          { type: 'enlist', kind: 'airlift', site: 4 },
        ])
        const camp = s.war.camp.find((c) => c.site === 4)!
        camp.time = settings.tick * ranks.airbow.seconds - 10
      } else step(s)
      if (s.contest) {
        const u = s.war.army.find((a) => a.kind === 'scout')!
        const crown = s.contest.crowns[1]!
        u.position = { ...crown.stand }
        u.snatch = crown.owner
        resolveCrowns(s)
      }
      const raw = snapshot(s, 'probe')
      writeFileSync(file, JSON.stringify({ raw, expected: restored(raw) }), { flag: 'wx' })
    } else {
      const { raw, expected } = JSON.parse(readFileSync(file, 'utf8'))
      const actual = restored(transfer ? await transfer(raw) : raw)
      if (observed) {
        writeFileSync(join(observed, basename(file)), JSON.stringify(actual), { flag: 'wx' })
        if (!isDeepStrictEqual(actual, expected)) differences.push(basename(file))
      } else assert.deepEqual(actual, expected, file)
    }
    checked++
  }
console.log(task, checked, 'generated fixtures', transfer ? 'via password and recovery key' : '')
assert.equal(differences.length, 0, differences.length + ' differing saves: ' + differences.join(', '))
