import { expect, test, vi, afterEach } from 'vitest'
import * as craft from '../src/render/craft'
import { Group, Sprite, Mesh, PlaneGeometry, MeshBasicMaterial } from 'three'
import { battle, warlord } from '../src/data/battle'
import { settings } from '../src/data/harbour'
import { start } from '../src/sim/harbour'
import { standard, settle } from '../src/sim/realm'
import { cell, clearings } from '../src/sim/terrain'
import { battleTick, fighter } from '../src/sim/battle'
import { courtFor } from '../src/i18n/registry'
import { realms } from '../src/render/realms'
import { townBuilding } from '../src/render/town'
import { snapshot, decode } from '../src/match'
import { campaign } from '../src/data/expansion'

afterEach(() => {
  vi.restoreAllMocks()
})
for (const [faction, rival] of [
  [17, 18],
  [18, 19],
  [19, 17],
] as const) {
  const home = courtFor(faction),
    enemy = courtFor(rival)
  test(home.id + ' and ' + enemy.id + ' keep owner art during expansion and occupation', () => {
    const s = start({ ...standard, faction, rival, temper: 3 })
    const w = s.war,
      t = w.town
    s.tick = warlord.outpost[3]! * settings.tick
    w.difficulty = 3
    t.sites = []
    t.stock = { grain: 900, timber: 900, ore: 900 }
    t.surveyed = clearings.map((p) => cell(p))
    const builder = t.hands[t.builderIndex]!
    builder.path = []
    settle(s)
    expect(t.founding).toBeDefined()
    for (let n = 0; n < 2000 && t.founding; n++) {
      s.tick++
      settle(s)
    }
    const outpost = s.realm.towns.find((a) => a.outpost)
    expect(outpost?.ally).toBe(false)
    vi.spyOn(craft, 'glow').mockImplementation(() => new Sprite())
    vi.spyOn(craft, 'shadow').mockImplementation(() => new Mesh(new PlaneGeometry(), new MeshBasicMaterial()))
    const root = new Group()
    const draw = realms(root, home.art, enemy.art)
    draw(s, 0)
    expect(
      root.getObjectByName(enemy.art.architecture + '-hall')?.getObjectByName('court-ground'),
    ).toBeTruthy()
    t.sites = []
    t.perimeter = []
    w.guards = []
    const guard = fighter('guard', w.next++, battle.door)
    guard.action = 'attack'
    w.army = [guard]
    w.occupation = campaign.hold * settings.tick - 1
    w.occupier = 'player'
    battleTick(s, [])
    expect(s.captured).toBe(true)
    const save = decode(snapshot(s, 'New courts'))
    expect(save?.state.captured).toBe(true)
    expect(townBuilding(home.art, 'hall', 72, false).name).toBe(home.art.architecture + '-hall')
  })
}
