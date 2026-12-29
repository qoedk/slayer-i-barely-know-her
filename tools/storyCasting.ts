// bun tools/storyCasting.ts 2 > departure.csv
// One mission for every ordered pair available at the casting desk.
// The two tactics share a seed, prefix and command delay for comparison.
import { strict as assert } from 'node:assert'
import { factions } from '../src/data/dynasty'
import { complete } from '../src/sim/settlement'
import { departure, fleet, operations } from '../src/data/stories'
import { cell, water } from '../src/sim/terrain'
import { crew } from '../src/sim/storyEvents'
import { alongside, lockArrival, lockWindow } from '../src/sim/storyBarge'
import { atCheckpoint, fromRoute, play, reference } from '../tests/storyPlay'

const chapter = Number(process.argv[2] ?? 2)
assert.ok(Number.isInteger(chapter) && chapter > 0 && chapter <= 8)
let cases = 0,
  wins = 0,
  restores = 0
console.log(
  'scenario,hero,friend,rival,seed,delay,previous,order,result,tick,restores,army,' +
    (chapter === 1
      ? 'waitingCells,taken,dropped,recovered,rescue,salvo,first,baker,passengers,hull'
      : chapter === 7
        ? 'approach,relief,mobilisation,releaseTick,arrived,builtTick,hallOwner'
        : chapter === 6
          ? 'entrance,passage,first,freed,opened,saved,shots,escorts,queenHP'
          : chapter === 3
            ? 'entry,hits,opened,entered,found,rescued,escorts'
            : chapter === 4
              ? 'route,first,last,locks,block,position,hold,hull'
              : chapter === 5
                ? 'entry,access,keeper,bird,keeperGuard,pigeonGuard,hold,spare'
                : 'board,launch,cleared,post,escort,health,shots'),
)
for (const hero of factions)
  for (const friend of factions) {
    if (hero === friend) continue
    const rival = factions.find((id) => id !== hero && id !== friend)!
    const seed = [9, 79468, 298784][(hero + 2 * friend) % 3]!
    // The low two bits of a casting index already pick the gate. Rotate
    // the delay independently so both landings include first-tick launches.
    const offset =
      chapter === 3 || chapter === 6 || chapter === 7 ? Math.floor(hero / 5) + Math.floor(friend / 3) : 0
    const wait = [0, 30, 60, 120][(hero + 3 * friend + offset) % 4]!
    const route =
      chapter === 8
        ? reference[(hero + friend) % 3]!
        : Array.from({ length: 7 }, (_, i) => (((hero * 19 + friend) >> i) & 1 ? 'A' : 'B')).join('')
    const r = { ...fromRoute(route, chapter - 1), seed, hero, friend, rival }
    for (const choice of ['A', 'B'] as const) {
      cases++
      let cells = 0,
        taken = 0,
        dropped = 0,
        recovered = 0
      const boarding: number[] = []
      let held = 0,
        turns = 0
      let access = 0,
        keeper = 0,
        bird = 0,
        keeperGuard = 0,
        pigeonGuard = 0
      let extra = 0,
        releaseTick = 0,
        builtTick = 0
      const { b, s, bookmarks } = play(r, choice, true, wait, (s, b) => {
        if (chapter === 1) {
          const ship = crew(s, b)!
          if (s.tick === 1) {
            cells = new Set(s.workers.slice(0, fleet.passengers).map((w) => cell(w.position))).size
            assert.equal(cells, fleet.passengers)
            assert.equal(ship.court, friend)
          }
          const crown = b.cargo[0]
          const before = boarding.length
          if (crown && !taken) taken = s.tick
          if (crown && crown.id === undefined && !dropped) dropped = s.tick
          if (dropped && !recovered && crown?.id !== undefined) recovered = s.tick
          if (b.roll!.length !== before) {
            assert.equal(b.roll!.length, before + 1)
            assert.equal(b.roll!.at(-1), before)
            assert.equal(s.workers[before]?.aboard, ship.id)
            assert.deepEqual(ship.crew, b.roll)
            boarding.push(s.tick)
          }
          if ([taken, dropped, recovered, b.rescue, b.salvo, boarding.at(-1)].includes(s.tick)) {
            atCheckpoint(s, b, r)
            extra++
          }
        }
        if (chapter === 5 && !b.lost) {
          const [escort, hand] = b.cargo
          if (!access && b.phase === 1) access = s.tick
          if (!keeper && escort) {
            keeper = s.tick
            keeperGuard = escort.id!
            assert.equal(escort.source, 'keeper')
          }
          if (!bird && hand) {
            bird = s.tick
            pigeonGuard = hand.id!
            assert.equal(hand.source, 'bird')
            assert.notEqual(escort!.id, hand.id)
          }
          assert.equal(b.deadline, bird ? undefined : operations.fig)
          if (b.phase === 3 && !held && b.held) held = s.tick
          if ([access, keeper, bird, held].includes(s.tick)) {
            atCheckpoint(s, b, r)
            extra++
          }
        }
        if (chapter === 4 && !b.lost) {
          const launch = crew(s, b)
          const before = boarding.length
          if (launch) {
            assert.equal(launch.court, r.orders[2] === 'A' ? rival : friend)
            while (boarding.length < launch.army.length) boarding.push(s.tick)
            assert.deepEqual(
              launch.army.map((u) => u.id),
              b.crewIds ?? [],
            )
          }
          if (b.block === undefined) assert.equal(lockWindow(s, b) + s.tick, lockArrival(2))
          if (b.held && b.block && !held) held = s.tick
          if (before !== boarding.length || b.block === s.tick || held === s.tick || (b.turns ?? 0) > turns) {
            atCheckpoint(s, b, r)
            extra++
            turns = b.turns ?? 0
          }
        }
        if (chapter === 7) {
          const freed = b.heldSites.includes('workers')
          const jailed = r.orders[0] === 'A' && !freed
          assert.equal(b.control?.hall, b.heldSites.includes('hall') ? hero : friend)
          if (s.tick === 1 || (freed && !releaseTick)) {
            const captives = s.workers.filter((w) => w.captive)
            assert.equal(captives.length, jailed ? fleet.passengers : 0)
            assert.equal(new Set(captives.map((w) => cell(w.position))).size, captives.length)
          }
          if (freed && !releaseTick) {
            releaseTick = s.tick
            atCheckpoint(s, b, r)
            extra++
          }
          if (b.works?.barracks !== undefined && !builtTick) {
            const site = s.sites.find((v) => v.id === b.works?.barracks)!
            assert.equal(site.kind, 'barracks')
            assert.equal(b.saved?.length, fleet.passengers)
            if (complete(site)) {
              builtTick = s.tick
              atCheckpoint(s, b, r)
              extra++
            }
          }
        }
        const x = b.departure
        const house = b.postHouse
        const jail = b.breakout
        if (jail && [jail.freed, jail.opened, jail.saved, jail.sunk, jail.shot?.tick].includes(s.tick)) {
          atCheckpoint(s, b, r)
          extra++
          assert.equal(b.released[0], choice === 'A' ? 'admirals' : 'cavalry')
          assert.equal(b.control?.[b.released[0]!], choice === 'A' ? rival : hero)
          if (jail.opened) assert.equal(b.control?.[choice === 'A' ? 'turnGuns' : 'stableCourt'], hero)
        }
        if (
          house &&
          (house.found === s.tick ||
            house.rescued === s.tick ||
            house.entered === s.tick ||
            house.opened === s.tick ||
            (s.tick === 99 && house.boat))
        ) {
          atCheckpoint(s, b, r)
          extra++
          if (house.boat !== undefined) {
            assert.equal(crew(s, b)?.court, friend)
            const ship = s.realm.ships.find((v) => v.id === house.boat)
            assert.equal(ship?.court, hero)
            assert.equal(!!ship?.queen, !house.entered)
          }
          if (house.opened) assert.equal(b.control?.yardGate, hero)
        }
        if (!x || !s.tick) return
        if (x.launch === s.tick || x.sailed === s.tick) {
          atCheckpoint(s, b, r)
          extra++
          assert.equal(crew(s, b)?.court, hero)
          assert.equal(s.aboard, b.flagship)
          assert.equal(x.post, choice === 'A' ? 'riverGate' : 'hillFort')
          for (const [i, id] of x.letters.entries()) {
            const v = s.realm.ships.find((v) => v.id === id)!
            assert.equal(v.court, friend)
            assert.ok(water(v))
            assert.ok(v.path.every(water))
            if (x.launch === s.tick) assert.ok(v.path.length)
            if (x.sailed) assert.deepEqual({ x: v.x, z: v.z }, departure.channels[i]!.to)
          }
        }
      })
      restores += bookmarks + extra
      const x = b.departure,
        house = b.postHouse,
        jail = b.breakout
      console.log(
        [
          b.scenario,
          hero,
          friend,
          rival,
          seed,
          wait,
          r.orders || '-',
          choice,
          b.lost ?? b.mode,
          s.tick,
          bookmarks + extra,
          s.war.army.filter((u) => u.hp).length,
          ...(chapter === 1
            ? [
                cells,
                taken,
                dropped || '',
                recovered || '',
                b.rescue,
                b.salvo,
                boarding[0],
                boarding.at(-1),
                boarding.length,
                crew(s, b)?.hp,
              ]
            : chapter === 5
              ? [
                  b.entry,
                  access,
                  keeper || '',
                  bird || '',
                  keeperGuard || '',
                  pigeonGuard || '',
                  held || '',
                  bird ? operations.fig - bird : '',
                ]
              : chapter === 4
                ? [
                    b.heldSites[0],
                    boarding[0],
                    boarding[1],
                    turns,
                    b.block,
                    b.parade[0]!.at.z.toFixed(3),
                    held || '',
                    crew(s, b)?.hp,
                  ]
                : chapter === 7
                  ? [
                      b.heldSites[0],
                      b.heldSites[1],
                      b.heldSites[2],
                      releaseTick || '',
                      b.saved?.length,
                      builtTick || '',
                      b.control?.hall,
                    ]
                  : jail
                    ? [
                        b.entry,
                        r.orders[0] === 'A' ? 'orchestra' : 'gallery',
                        b.released[0],
                        jail.freed,
                        jail.opened,
                        jail.saved,
                        jail.shots,
                        jail.arrived?.length,
                        s.war.yrsa.hp,
                      ]
                    : house
                      ? [
                          b.entry,
                          house.hits,
                          house.opened,
                          house.entered,
                          house.found,
                          house.rescued,
                          house.arrived?.length,
                        ]
                      : [
                          x?.board,
                          x?.launch,
                          x?.sailed,
                          x?.post,
                          b.crewIds?.length,
                          crew(s, b)?.hp,
                          x?.shots,
                        ]),
        ].join(','),
      )
      if (b.mode !== 'won') continue
      if (chapter === 1) {
        assert.deepEqual(b.heldSites, ['orchard', 'bridge', 'quay'])
        assert.ok(taken < b.rescue! && b.rescue! < b.salvo! && b.salvo! < boarding[0]!)
        if (dropped) assert.ok(dropped < recovered)
        assert.equal(boarding.length, fleet.passengers)
        assert.equal(crew(s, b)?.court, friend)
        assert.equal(b.pending, choice)
      }
      if (chapter === 5) {
        assert.equal(b.entry, r.orders[3] === 'A' ? 'front' : 'stair')
        assert.deepEqual(b.heldSites, [b.entry, 'keeper', 'bird', 'postmistress'])
        assert.ok(access && access < keeper && keeper < bird && bird < held && bird <= operations.fig)
        assert.ok(keeperGuard && pigeonGuard)
        assert.equal(b.cargo.length, 0)
        assert.equal(b.pending, choice)
      }
      if (chapter === 4) {
        const riders = r.orders[2] === 'A'
        assert.deepEqual(b.heldSites, riders ? ['riders', 'lock'] : ['signal', 'launch', 'hawser'])
        assert.equal(boarding.length, 2)
        assert.ok(alongside(s, b))
        assert.ok(held && held >= b.block!)
        if (riders) assert.equal(b.block, lockArrival(2))
        else assert.ok(boarding[1]! < b.block!)
        assert.equal(b.pending, choice)
      }
      if (chapter === 7) {
        const rescue = r.orders[0] === 'A'
        assert.deepEqual(b.heldSites, [
          r.orders[1] === 'A' ? 'mill' : 'quarry',
          r.orders[5] === 'A' ? 'battery' : 'breach',
          ...(rescue ? ['workers', 'barracks'] : ['ovens']),
          'hall',
        ])
        assert.equal(extra, rescue ? 2 : 0)
        if (rescue) assert.ok(builtTick > releaseTick)
        assert.equal(b.control?.hall, hero)
        assert.equal(b.pending, choice)
      }
      if (x) {
        assert.ok(x.board! < x.launch! && x.sailed! > x.launch!)
        assert.equal(extra, 2)
        assert.equal(b.control![x.post!], friend)
        assert.deepEqual(
          crew(s, b)!.army.map((u) => u.id),
          b.crewIds,
        )
      }
      if (house) {
        assert.ok(house.entered! < house.found! && house.found! < house.rescued!)
        assert.equal(new Set(house.arrived).size, 2)
        assert.equal(b.entry, r.orders[1] === 'A' ? 'towline' : 'siege')
        if (house.boat) assert.deepEqual(b.landed, b.crewIds)
        else assert.ok(house.opened! <= house.entered!)
      }
      if (jail) {
        assert.ok(jail.freed! < jail.opened! && jail.opened! < jail.saved!)
        assert.deepEqual(b.released, choice === 'A' ? ['admirals', 'cavalry'] : ['cavalry', 'admirals'])
        assert.equal(new Set(jail.arrived).size, 2)
        assert.equal(!!jail.sunk, choice === 'A')
        assert.equal(b.entry, r.orders[4] === 'A' ? 'tables' : 'seal')
        assert.ok(s.war.yrsa.hp > 0)
      }
      wins++
    }
  }
console.error({ cases, wins, restores })
assert.equal(cases, factions.length * (factions.length - 1) * 2)
assert.equal(wins, cases)
