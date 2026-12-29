import * as T from 'three'
import { settings as cfg, type Point } from '../data/harbour'
import { markers, districts, furniture, baggage, type Scenic } from '../data/storyScenery'
import { atSea, battery, locations, locationOf as at, district, type Mark } from '../data/storyMaps'
import { campaignRules } from '../data/saga'
import { beamDrop, beamStrikes, colours } from '../data/storyFilm'
import { plans } from '../data/settlement'
import { maps, field, palace, evening, operations as op, choreography as cue, silver } from '../data/stories'
import { type State } from '../sim/harbour'
import { type Run } from '../sim/stories'
import { objectiveHeld, plan, point, type Battle } from '../sim/storyBattle'
import { garden } from '../sim/storyCarpet'
import { crew } from '../sim/storyEvents'
import { barge } from '../sim/storyPost'
import { crossingHeight } from '../sim/terrain'
import { complete } from '../sim/settlement'
import { courtFor } from '../i18n/registry'
import { dramatis } from '../i18n/storyCast'
import { Batch, glow } from './craft'
import { propModel, enamel, dies, type Prop } from './storyProps'
import { fittings, landmark, type Landmark } from './storyLandmarks'
import { processions } from './storyProcession'
import { aviary } from './storyAviary'
import { standard } from './storyStandard'
import { finial, mastCloth, posts } from './storyMasts'
import { towpath } from './storyLocks'
import { prisoners } from './storyPrison'
import { onDeck } from './storyDeck'
import { lotusBattle, rope, volley } from './storyNaval'
import { makeVillager, type VillagerRole } from './villagers'
import { makeQueen } from './queen'
import { townBuilding } from './town'
import { model } from './war'

const { gold, light, ruby, mint, bronze, teak } = enamel
const y: number = cfg.height
const isProp = (kind: Scenic): kind is Prop => Object.hasOwn(dies, kind)
function emblem(owner: number) {
  const g = new Batch(true),
    { field, accent } = courtFor(owner).theme
  g.rod([0, 0, 0], [0, 2.669, 0], 0.083, teak, 0.054)
  g.rock([0, 2.694, 0], [0.126, 0.257, 0.122], gold)
  g.box([0, 2.41, 0], [1.339, 0.091, 0.114], bronze)
  g.box([0, 1.835, 0], [1.106, 1.127, 0.074], accent)
  g.box([0, 1.847, 0], [0.99, 1.017, 0.088], field)
  g.rock([0, 1.535, 0], [0.659, 0.729, 0.076], field)
  for (const i of [-1, 1]) {
    g.rock([0, 1.918, i * 0.07], [0.265, 0.385, 0.066], gold)
    g.rock([0, 1.918, i * 0.131], [0.147, 0.204, 0.039], accent)
  }
  return g.mesh()
}
function rosette() {
  const root = new T.Group()
  function circle(inner: number, outer: number, colour: number, h: number) {
    const ring = new T.Mesh(
      new T.RingGeometry(inner, outer, 64),
      new T.MeshBasicMaterial({
        color: colour,
        transparent: true,
        opacity: 0.83,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    )
    ring.rotation.x = -Math.PI * 0.5
    ring.position.y = h
    root.add(ring)
    return ring
  }
  const rim = circle(field.radius - 0.081, field.radius + 0.091, gold, markers.ground)
  const fill = circle(field.radius - 0.312, field.radius - 0.109, light, markers.ground + 0.012)
  const pennants = new Batch(true)
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2,
      x = Math.sin(a),
      z = Math.cos(a)
    pennants.rock([x * field.radius, 0.189, z * field.radius], [0.306, 0.159, 0.477], light, [0, a, 0])
  }
  const studs = pennants.mesh()
  root.add(studs)
  const shape = studs.geometry.getAttribute('position').clone()
  let lastX = Infinity,
    lastZ = Infinity,
    lastScale = 0
  return {
    root,
    draw(p: Point, clear: boolean, busy: boolean, fraction: number, sea = false) {
      const size = root.scale.x
      root.position.set(p.x, sea ? 0.201 : y, p.z)
      // Draw the capture ring on each plank. The centre of a high
      // crossing is well above both banks. Fleet rings stay on the water.
      if (p.x !== lastX || p.z !== lastZ || lastScale !== size) {
        lastX = p.x
        lastZ = p.z
        lastScale = size
        const height = (x: number, z: number) => (size === 1 ? crossingHeight(p.x + x, p.z + z) : 0)
        for (const node of [rim, fill]) {
          const a = node.geometry.getAttribute('position')
          for (let i = 0; i < a.count; i++) a.setZ(i, height(a.getX(i), -a.getY(i)))
          a.needsUpdate = true
          node.geometry.computeBoundingSphere()
        }
        const a = studs.geometry.getAttribute('position')
        for (let i = 0; i < a.count; i++) a.setY(i, shape.getY(i) + height(a.getX(i), a.getZ(i)))
        a.needsUpdate = true
        studs.geometry.computeBoundingSphere()
      }
      rim.material.color.set(clear ? mint : busy ? ruby : gold)
      fill.material.color.set(clear ? mint : light)
      fill.geometry.setDrawRange(0, 6 * Math.floor(64 * fraction))
    },
  }
}
export function storyField(world: T.Object3D, s: State, r: Run, b: Battle) {
  const group = new T.Group()
  world.add(group)
  const cache = new Map<Scenic, T.Mesh>(),
    actors: ((t: number) => void)[] = []
  const parts = new Map<Mark, T.Object3D>(),
    owners = new Map<Mark, { owner: number; mesh: T.Object3D }>()
  const cast = dramatis(r)
  function place<T extends T.Object3D>(mesh: T, p: Point, height = y, size = 1, angle = 0) {
    mesh.position.set(p.x, height, p.z)
    mesh.scale.multiplyScalar(size)
    mesh.rotation.y = angle
    group.add(mesh)
    return mesh
  }
  function object(kind: Scenic, p: Point, h = y, size = 1, angle = 0) {
    let base = cache.get(kind)
    if (!base) {
      base = isProp(kind) ? propModel(kind, true) : landmark(kind as Landmark, true)
      cache.set(kind, base)
    }
    return place(base.clone(), p, h, size, angle)
  }
  function figure(
    kind: VillagerRole,
    p: Point,
    role: 'idle' | 'work' | 'wave' | 'celebrate',
    fabric = 'wool',
  ) {
    const model = makeVillager(kind, actors.length + 17, false, fabric, true)
    place(model.root, p, y, 1.075, -0.3)
    actors.push((t) => {
      if (model.root.visible) model.animate(t, role)
    })
    return model.root
  }
  const route = processions(group, s, r, b)
  const seen = new Set<string>()
  function site(m: Mark) {
    if (b.breakout) return
    // The ceremonial stair and the baker share one address. Leave the
    // stone steps in place when she takes the player's colours away.
    if (b.scenario === 'Crown' && m === 'colours') return
    if (b.scenario === 'byoc5' && m !== (r.orders[3] === 'A' ? 'front' : 'stair')) return
    if (b.scenario === 'byoc7') {
      // The occupied city reflects decisions made in the earlier chapters.
      // No spare cages on the veterans' road or intact battery at the breach.
      if (m === 'workers' && r.orders[0] !== 'A') return
      if (m === 'battery' || m === 'breach') return
    }
    if ((b.navy || b.scenario === 'takeover11') && (m === 'gate' || m === 'perimeter')) return
    if (b.siege && (m === 'supply' || m === 'cover')) return
    if (b.departure && m === 'quay') return
    if (b.postHouse && ['post', 'book', 'riders', 'signal', 'lock', 'quay', 'yardGate'].includes(m)) return
    const scene = m === 'fountain' && s.realm.setup.theatre === 'culvert' ? 'dryPool' : furniture[m]
    if (!scene || parts.has(m)) return
    const p = at(m, b),
      address = locations[m].join('/')
    if (seen.has(address)) return
    const key = scene === 'gate' || scene === 'bower',
      flat = scene === 'carpet',
      elevated = scene === 'throne'
    p.z -= key ? 0.31 : flat ? 0.05 : markers.landmarkOffset
    if (p.x === district.river && m !== 'heralds') p.x -= district.halfWidth + 2
    if (b.departure && m === 'riverGate') p.x -= 2.374
    if (elevated) object('dais', p)
    const scale = isProp(scene)
      ? scene === 'seal'
        ? 3
        : scene === 'coffin'
          ? 1.31
          : scene === 'throne'
            ? markers.throne
            : scene === 'pennant' || scene === 'standard'
              ? 1
              : 1.55
      : 1
    const art = object(scene, p, y + (elevated ? 0.73 : 0), scale, scene === 'coffin' ? 1.15 : 0)
    if (b.scenario === 'Crown' && m === 'stair') {
      // The east end of the bridge is directly on the appointed spot.
      // Give the pillars their own footing just behind the bearer.
      art.position.x += 2.269
      art.position.z += 0.821
      art.scale.setScalar(0.962)
    }
    if (m === 'workers' && b.scenario === 'byoc7') {
      // Leave both ranks visible above the bars at normal camera pitch.
      art.position.x += 1.063
      art.position.z += 1.515
      art.scale.x *= 1.639
    }
    if (m === 'tables') art.rotation.z = -1.396
    if (m === 'tables') art.position.y += 1.36
    if (m === 'cordon' || m === 'boom') art.rotation.y = Math.PI / 2
    if (scene === 'gate' && m !== 'arch') object('beam', p, y + markers.beam)
    if (m === 'arch') {
      const beam = object('beam', p, y + markers.beam)
      const builder = makeVillager('carpenter', 17, false, 'wool', true)
      const carpenter = place(builder.root, { x: p.x - 2.679, z: p.z + 0.572 }, y, 1.075, 2.061)
      actors.push((t) => {
        carpenter.visible = b.phase >= 4
        const held = b.phase === 6 ? b.held : b.mode === 'won' ? field.defend : 0
        beam.position.y = y + markers.beam - (markers.raise * beamDrop(held)) / 2
        const strike = beamStrikes.find((tick) => held >= tick - 16 && held <= tick + 4)
        if (strike) builder.pose((0.736 + (held - strike) / 22) / 1.28, 'work', 0)
        else if (carpenter.visible) builder.animate(t, 'idle')
      })
    }
    parts.set(m, art)
    seen.add(address)
  }
  if (b.scenario === 'byoc4') actors.push(towpath(group, s, b))
  else
    for (const z of district.crossings)
      object(b.pools ? 'shoal' : 'highBridge', { x: district.river, z }, b.pools ? 0 : y)
  function furnish() {
    // Both routes are visible from the outset. Only one receives orders.
    for (const choice of ['A', 'B'] as const) {
      for (const stage of plan(r, choice, b).stages) for (const m of stage.targets) site(m)
    }
    for (const m of districts[maps[b.scenario]]) {
      if (b.river && !['rose', 'jewels'].includes(m)) continue
      if ((b.navy || b.scenario === 'takeover11') && !['gate', 'throne'].includes(m)) continue
      if (b.foundation && (m === 'gate' || m === 'carpet')) continue
      if ((b.foundation || b.train || b.scenario === 'takeover1') && ['fountain', 'kitchen'].includes(m))
        continue
      if (
        (b.convoy || b.scenario === 'takeover7') &&
        ['jewels', 'bells', 'fountain', 'kitchen', 'rose'].includes(m)
      )
        continue
      site(m)
    }
  }
  furnish()
  if (b.scenario === 'byoc7') {
    if (r.orders[5] === 'A') {
      const bank = at('battery')
      const gun = object('shoreGun', { x: bank.x + 0.472, z: bank.z - 2.814 }, y, 1.243, -1.329)
      actors.push(() => {
        gun.visible = !b.heldSites.includes('battery')
      })
    } else {
      const gap = at('breach')
      for (const side of [-1, 1]) {
        const flank = { x: gap.x + side * 3.243 - 0.746, z: gap.z - 3.767 - side * 1.324 }
        const stakes = object('barrier', flank, y, 0.918, 0.461 + side * 0.272)
        stakes.rotation.z = side * 0.081
      }
    }
  }
  if (b.breakout) actors.push(prisoners(group, s, r, b, object))
  if (b.postHouse) {
    const house = b.postHouse
    const desk = at('post'),
      ledger = at('book')
    object('postOffice', { x: ledger.x, z: ledger.z - 4.085 }, y, 1.243)
    object('stoneDesk', { x: desk.x, z: desk.z - 2.683 }, y, 1.113)
    const book = object('book', { x: ledger.x, z: ledger.z - 1.071 }, y + 0.261, 1.621, 0.365)
    const light = glow(0, 0.326, 0, 3.911, enamel.gold)
    book.add(light)
    const woman = makeVillager('weaver', 15, false, 'wool', true)
    const local = place(woman.root, desk, y, 1.607, -0.262)
    const letter = object('letter', desk, y + 1.36, 1.013)
    actors.push(volley(group, b, s))
    actors.push((t) => {
      book.visible = !house.rescued
      book.position.y = y + 0.323 + 0.084 * Math.sin(t * 2.628)
      const protectedBy = b.cargo.find((c) => c.source === 'post')
      const escort = protectedBy && s.war.army.find((u) => u.id === protectedBy.id)
      const site = protectedBy?.at ?? (house.arrived ? at('safe') : desk)
      const next = escort?.path[0]
      local.position.set(
        site.x + (protectedBy ? 1.522 : 2.292),
        y + crossingHeight(site.x, site.z),
        site.z + (protectedBy ? 1.375 : -0.962),
      )
      local.rotation.y = next ? Math.atan2(next.x - site.x, next.z - site.z) : -0.276
      woman.animate(t, escort?.moving ? 'walk' : protectedBy && escort ? 'idle' : 'wave')
      woman.cargo.visible = false
      woman.rightHand.getWorldPosition(letter.position)
      letter.rotation.y = local.rotation.y + 0.139
      letter.position.z += 0.107
    })
    for (let i = 0; i < 5; i++) {
      const side = i % 2 ? 1 : -1
      const blaze = object(
        'fire',
        { x: ledger.x + (i - 2) * 1.01, z: ledger.z - 4.24 + side * 0.531 },
        y + 3.776,
      )
      // The pooled die is local to this field. Do not light the ramparts
      // or darken the fire under the palm canopy.
      if (blaze.material instanceof T.MeshStandardMaterial) blaze.material.emissive.setHex(0xfb5213)
      blaze.castShadow = false
      if (i % 2) blaze.add(glow(0, 0.766, 0.681, 4.827, 0xff8a35))
      const smoke = new Batch(true)
      smoke.rock([0, 0, 0], [0.751, 0.853, 0.789], i % 2 ? 0x604840 : 0x746564)
      const puff = place(smoke.mesh(), ledger)
      actors.push((t) => {
        const danger = b.deadline === undefined ? 0 : 1 - (b.deadline - s.tick) / op.fire
        const rise = (t * 0.319 + i * 0.22) % 1
        const f = 1.192 + danger * 0.966 + (i % 2 ? 0.327 : 0.083) + 0.167 * Math.sin(t * 9.335 + i * 1.613)
        blaze.scale.setScalar(f)
        // Sit astride the eaves. As the roof goes the flames creep
        // down to the counter and leave the winged seal legible.
        blaze.position.z = ledger.z - 3.451 + side * 0.441 + danger * 1.812
        blaze.position.y = y + 3.911 - side * 0.189 - danger * 1.422
        puff.position.set(
          ledger.x + rise * 1.919 + (i - 2) * 0.66,
          y + 5.186 + 3.661 * rise,
          ledger.z - 4.339 + side * 0.286,
        )
        puff.scale.setScalar(
          (0.453 + 0.697 * Math.sin(rise * Math.PI)) * Math.max(0, Math.min(1, (1 - rise) * 5.415)),
        )
        puff.rotation.y = t * 0.484 + i * 1.473
      })
    }
    if (house.boat) {
      const hawser = rope(group)
      const royal = makeQueen(1, courtFor(r.hero).queen.design)
      const guest = place(royal.root, at('berth'), y, 0.566)
      const wing = makeQueen(1, courtFor(r.friend).queen.design)
      const admiral = place(wing.root, at('berth'), y, 0.517)
      actors.push((t) => {
        const tug = crew(s, b),
          raft = barge(s, b)
        guest.visible = admiral.visible = !b.landed && !!tug && !!raft
        hawser(tug ?? ledger, 0.823, raft ?? ledger, 0.851, guest.visible)
        if (!guest.visible || !tug || !raft) return
        royal.animate(t, 0, 0.218)
        wing.animate(t, 0, 0.582)
        onDeck(raft, guest, -0.854, 0.87, 0.15, 0.173)
        onDeck(tug, admiral, 1.166, 1.03, 0.152, 0.481)
      })
    }
  }
  if (b.departure) {
    const watch = b.departure
    actors.push(volley(group, b, s))
    for (const [i, id] of [r.hero, r.friend].entries()) {
      const queen = makeQueen(1, courtFor(id).queen.design)
      const side = i === 0 ? -1 : 1
      const guest = place(queen.root, at('berth'), y, 0.493)
      actors.push((t) => {
        const ship = crew(s, b)
        guest.visible = !!(ship?.queen && watch.board && b.pending)
        if (!ship || !guest.visible) return
        queen.animate(t, 0, watch.sailed ? 0.25 : 0)
        onDeck(ship, guest, side * 0.971, 0.848, 0, -side * 1.117)
      })
    }
    // The courier boats and their letters share an id, even after reloading.
    const papers = new Map<number, T.Object3D>()
    actors.push(() => {
      for (const id of watch.letters) {
        const v = s.realm.ships.find((a) => a.id === id)
        if (!papers.has(id)) papers.set(id, object('letter', at('berth'), y, 1.205))
        const paper = papers.get(id)!
        paper.visible = !!v?.hp
        if (v) {
          onDeck(v, paper, 0.882, 1.392, 0.08)
          paper.rotation.set(-0.489, 0.449, 0)
        }
      }
    })
  }
  if (b.convoy || b.river || b.scheme)
    for (const key of ['mine', 'outpost'] as const) {
      const fitting = fittings[key]
      const mesh = object(fitting.kind, at(key), y, 1, fitting.facing)
      actors.push(() => {
        const building = s.sites.find((v) => v.id === b.works?.[key])
        mesh.visible = !!building && complete(building)
        if (building) mesh.position.set(building.x + fitting.x, y, building.z + fitting.z)
      })
    }
  if (b.river) {
    const river = b.river
    const ground = at('mirror')
    const mirror = object('lookingGlass', ground, y, 1.214, 0.442)
    for (const [i, id] of [cast.contender, cast.hippolyta, cast.jade].entries()) {
      const court = courtFor(id)
      const guest = makeQueen(2, court.queen.design)
      const dx = (i - 1) * 3.211
      place(guest.root, { x: ground.x + dx, z: ground.z - 2.612 }, y, 0.878, -dx * 0.211)
      const guard = model('guard', true, 1, court.art).rig.root
      for (const side of [-1, 1])
        place(guard.clone(), { x: ground.x + dx + side * 1.092, z: ground.z - 4.08 }, y, 0.894, -dx * 0.226)
      actors.push((t) => {
        guest.animate(t, 0, 0.082)
        guest.root.rotation.y = -dx * 0.211 - (river.horn ? 0.216 : 0) + Math.cos(t * 2.176 + i) * 0.094
      })
    }
    actors.push(() => {
      const moved = river.horn ? Math.min(1, (s.tick - river.horn) / cfg.tick) : 0
      mirror.position.x = ground.x + 1.538 * moved
      mirror.rotation.y = 0.442 - moved * 1.438
    })
    if (b.flagship) {
      const captain = makeQueen(1, courtFor(cast.yrsa).queen.design)
      const sailor = place(captain.root, at('ferry'), y, 0.539)
      const herald = object('pennon', at('ferry'), y, 0.577)
      actors.push((t) => {
        const boat = crew(s, b)
        sailor.visible = herald.visible = !!boat?.queen && !b.landed
        if (!boat || !sailor.visible) return
        captain.animate(t, 0, 0.05)
        onDeck(boat, sailor, 0.954, 0.817, 0, Math.PI / 2)
        onDeck(boat, herald, -0.964, 0.86)
      })
      const ridge = at('lookout')
      object('watchpost', { x: ridge.x + 3.777, z: ridge.z + 1.492 }, y, 0.862, 0.287)
    }
    if (r.owner === 'Autumn') {
      for (const gap of ['hedge', 'gap'] as const) {
        const path = at(gap)
        for (const side of [-1, 1]) {
          const x = path.x + (gap === 'hedge' ? side * 4.782 : 0)
          const z = path.z + (gap === 'hedge' ? 4.022 : side * 4.649)
          object('privet', { x, z }, y, 1.114, gap === 'hedge' ? 0 : Math.PI / 2)
        }
      }
    }
    const gate = at('toll')
    const top = y + crossingHeight(gate.x, gate.z)
    object('gate', gate, top, 0.854, Math.PI / 2)
    const bar = object('beam', gate, top + markers.beam * 0.854, 0.854, Math.PI / 2)
    const sign = object('tollBoard', { x: gate.x - 0.849, z: gate.z + 1.994 }, top, 1.037, -0.257)
    actors.push(() => {
      bar.position.y =
        top + markers.beam * 0.854 + (river.sentry || b.control?.crossing !== undefined ? 0.622 : 0)
      sign.rotation.y = b.control?.crossing !== undefined ? -0.257 : 1.324
    })
  }
  if (b.siege) {
    const siege = b.siege
    const floor = at('throne')
    object('gallery', floor, y, 1.207)
    if (siege.stair) {
      const road = at('supply')
      const a = { x: road.x - 0.537, z: road.z - 3.082 }
      object('stairs', a)
      for (let i = 0; i < 5; i++) {
        const step = { x: a.x + 0.432 * (i % 2 ? -1 : 1), z: a.z + 1.5 - i * 0.608 }
        const porter = figure(i % 2 ? 'fisher' : 'porter', step, 'work')
        porter.position.y += (i + 1) * 0.321
        porter.rotation.y = 1.557 * (i % 2 ? 1 : -1)
        const box = object('lunch', step, porter.position.y + 0.652, 0.963)
        actors.push((t) => {
          box.visible = i < siege.loads
          box.position.x = a.x + 0.084 * Math.sin(t * 5.621 + i)
          box.position.y = porter.position.y + 0.664 + 0.054 * Math.sin(t * 3.771 + i)
        })
      }
    } else {
      const cover = at('cover')
      for (let i = 0; i < 2; i++)
        object('shelter', { x: cover.x - 3.819 + i * 3.067, z: cover.z - 1.719 }, y, 1.039, 1.571)
      for (const side of [-1, 1]) {
        const builder = figure('carpenter', { x: cover.x + side * 2.514, z: cover.z + 0.702 }, 'work')
        builder.rotation.y = -side * 1.253
      }
    }
    const arch = at(b.entry!)
    object(b.entry === 'rose' ? 'bower' : 'gate', { x: arch.x, z: arch.z - 1.867 })
    if (b.entry === 'jewels') {
      object('diamonds', { x: arch.x + 2.724, z: arch.z + 1.184 }, y, 1.715)
      object('beam', { x: arch.x, z: arch.z - 1.867 }, y + markers.beam)
    }
    const lock = at('keys')
    const prisoner = { x: lock.x + 1.778, z: lock.z }
    object('door', prisoner, y, 1.31)
    const keys = object('keys', prisoner, y + 1.43, 1.26)
    keys.position.x += 0.472
    keys.position.z += 0.431
    actors.push((t) => {
      keys.rotation.z = 0.075 * Math.sin(5.411 * t)
    })
  }
  if (b.navy) {
    // Landing is on the garden side of the real working grille. Match
    // the rosette to its smaller legal radius, even after a diversion.
    const carpet = parts.get('carpet')!
    const judge = makeQueen(1, courtFor(cast.never).queen.design)
    place(judge.root, { x: 69.628, z: -26.411 }, y, 0.812, 0.739)
    const paper = object('letter', at('carpet'), y, 1.015)
    const wrist = judge.pose.sides[1]!
    const grip = new T.Vector3(...wrist.wrist).sub(wrist.arm.position)
    const table = object('table', { x: 55, z: -32.741 }, y, 0.768)
    table.rotation.y = 1.571
    object('book', { x: 55, z: -32.741 }, y + 0.791, 0.894)
    object('standard', { x: 53.223, z: -34.635 }, y, 1.156)
    if (cast.hostess !== cast.sari) {
      const road = { x: evening.train.x, z: evening.train.z - 4 }
      for (let i = 0; i < 5; i++) {
        const at = { x: road.x + 0.408 * Math.sin(i), z: road.z + 1.874 * i }
        const hem = object('cloak', at, y + 0.12, 1.733, Math.PI)
        hem.rotation.x = -Math.PI / 2
        figure('weaver', { x: at.x + (i % 2 ? -1.384 : 1.415), z: at.z }, 'idle')
      }
      object('table', { x: 55, z: -13.786 }, y, 0.865)
      object('cloche', { x: 55, z: -13.786 }, y + 0.951, 1.187)
    }
    actors.push((t) => {
      const target = garden(s) ?? at('carpet')
      carpet.position.set(target.x, y, target.z)
      carpet.visible = b.phase < 3
      const now = s.aboard === b.navy && s.position.x >= evening.wall
      judge.animate(t, 0, now || b.landed ? 1 : 0)
      judge.root.rotation.y = now
        ? Math.atan2(s.position.x - judge.root.position.x, s.position.z - judge.root.position.z)
        : 0.739
      paper.visible = now || !!b.landed
      if (paper.visible) wrist.arm.localToWorld(paper.position.copy(grip))
    })
  }
  if (b.foundation) {
    const stand = parts.get('stand')!
    const stove = object('oven', at('settle'), y, 0.793)
    const cook = figure('baker', at('settle'), 'work')
    const crowd = (['baker', 'porter', 'weaver'] as const).map((role, i) => {
      const p = stand.position
      const person = figure(role, { x: p.x + (i - 1) * 0.898, z: p.z + 0.094 }, 'celebrate')
      person.position.y += 1.136
      person.scale.setScalar(0.784)
      return person
    })
    const supplier = parts.get(b.foundation.source)!
    const pile = object('dray', at('haul'), y, 1.068)
    pile.position.z -= 2.717
    actors.push(() => {
      supplier.visible = b.phase === 0
      pile.visible = b.phase === 0 && b.foundation!.source === 'haul'
      const store = s.sites.find((v) => v.id === b.works?.kitchen)
      stove.visible = cook.visible = !!store
      if (store) {
        stove.position.set(store.x - 2.283, y, store.z + 1.835)
        cook.position.set(stove.position.x + 0.717, y, stove.position.z + 1.586)
        cook.rotation.y = -2.584
      }
      const house = s.sites.find((v) => v.id === b.works?.stand)
      stand.visible = !!house
      stand.scale.y = house ? Math.min(1, house.progress / (cfg.tick * plans.house.seconds)) : 0
      for (const spectator of crowd) spectator.visible = stand.scale.y === 1
      parts.get('build')!.visible = b.pending === 'B'
    })
  }
  if (b.scenario === 'takeover1') {
    for (const i of [-1, 1]) {
      const source = at('invitations')
      const herald = figure(
        'porter',
        { x: source.x + i * 1.058, z: source.z - 2.029 },
        'wave',
        courtFor(i < 0 ? cast.sari : cast.shah).art.villagers,
      )
      const card = object('letter', { x: source.x + i * 0.694, z: source.z - 1.992 }, y + 0.942, 0.776)
      actors.push((t) => {
        herald.rotation.y = -1.339 * i + 0.103 * Math.sin(t * 3)
        card.visible = i < 0 || !b.heldSites.includes('invitations')
        card.rotation.set(0.237, -i * 1.153, i * (0.724 + Math.sin(t * 3 + i) * 0.25))
      })
    }
  }
  if (b.scenario === 'takeover1' || b.train) {
    const appraiser = figure('weaver', { x: 38.471, z: -42.699 }, 'work')
    appraiser.rotation.y = 1.119
    object('table', { x: 39.977, z: -42.578 }, y, 0.798)
    const gems = object('diamonds', { x: 39.977, z: -42.578 }, y + 0.835, 1.118)
    actors.push(() => {
      gems.visible = !b.train || b.entry === 'band' || b.heldSites.includes('jewels')
    })
  }
  if (b.pools) actors.push(lotusBattle(group, s, r, b))
  if (b.convoy || b.scenario === 'takeover7') {
    const watch = b.scenario === 'takeover7' && r.orders[5] === 'B'
    object(watch ? 'watchpost' : 'ruins', silver.kiosk, y, 0.904)
    if (watch) {
      figure('fisher', { x: silver.kiosk.x + 0.256, z: silver.kiosk.z - 0.44 }, 'wave').position.y = y + 2.291
      for (const i of [-1, 1]) object('barrel', { x: silver.kiosk.x + 2.291 * i, z: silver.kiosk.z - 0.591 })
    }
    if (r.orders[4] === 'B') {
      const screen = object('grandstand', silver.curtain, y, 1.052, Math.PI / 2)
      for (const i of [-1, 0, 1]) {
        const visitor = figure(
          i ? 'fisher' : 'child',
          { x: screen.position.x - 0.258, z: screen.position.z + i * 0.971 },
          'wave',
        )
        visitor.rotation.y = 1.169
        visitor.position.y = y + 1.092
      }
    }
  }
  if (b.convoy) {
    const convoy = b.convoy
    // Both ore carts follow their own stored route. The porter and shafts
    // turn with the bend. The escort can stop them by leaving the post.
    for (const [i, cart] of convoy.carts.entries()) {
      const wagon = object('tipper', cart.at, y, 0.842)
      const porter = makeVillager('porter', i + 68, false, courtFor(cast.neighbour).art.villagers, true)
      place(porter.root, cart.at, y, 1.071)
      actors.push((t) => {
        const next = cart.path[0]
        const angle = next ? Math.atan2(next.x - cart.at.x, next.z - cart.at.z) : i ? 0.673 : 1.168
        wagon.position.set(cart.at.x, y, cart.at.z)
        wagon.rotation.y = angle - Math.PI / 2
        porter.root.position.set(cart.at.x + 1.721 * Math.sin(angle), y, cart.at.z + 1.721 * Math.cos(angle))
        porter.root.rotation.y = angle
        porter.animate(t, !next ? 'celebrate' : b.flags[0] ? 'walk' : 'idle')
      })
    }
    if (r.owner !== 'Yrsa') {
      for (const i of [-1, 1]) {
        const p = at('copse')
        p.x += i * 2.965
        p.z += i * 1.019
        const trap = object('barrier', p, y, 0.72, 0.242 * i)
        actors.push(() => {
          trap.visible = b.assists.includes('copse')
        })
      }
    }
  }
  if (b.scenario === 'takeover3') {
    for (let i = 0; i < op.dishes; i++) {
      const dish = object('cloche', at('orchardGate'), y, b.flagship ? 0.916 : 1.21)
      const side = i ? 1 : -1
      actors.push(() => {
        dish.visible = !b.phase
        if (!dish.visible) return
        const boat = crew(s, b)
        if (boat) onDeck(boat, dish, side * 0.847, 0.82)
        else dish.position.set(locations.orchardGate[0] + side * 1.34, y + 0.096, locations.orchardGate[1])
      })
    }
  }
  if (b.scheme) {
    // Both alternate roads are visible on the survey. There is only
    // one diamond fan and it must be with this run's lawful custodian.
    const fan = parts.get('fan')
    if (fan) {
      const start = at(b.scheme)
      fan.position.set(start.x, y + 0.657, start.z + 0.319)
      actors.push(() => {
        fan.visible = !b.heldSites.includes(b.scheme!)
      })
    }
    if (r.orders[8] === 'B') {
      const crossing = at('crossing')
      const stalls = [-1, 1].map((side) => object('cart', crossing, y, 0.84, (side * Math.PI) / 2))
      actors.push(() => {
        for (const [i, stall] of stalls.entries()) {
          stall.visible = b.block !== undefined && b.block > s.tick
          if (!stall.visible) continue
          const q = Math.min(1, (b.block! - s.tick) / cfg.tick)
          stall.position.z = crossing.z + (i ? 1 : -1) * 1.272
          stall.position.x = crossing.x - (1 - q) * 4.093
        }
      })
    }
    const pennant = object('pennon', district.street.approach, y, 0.816)
    actors.push(() => {
      const leader = s.war.army.find((u) => u.hp && b.delegation?.ids.includes(u.id))
      pennant.visible = !!leader
      if (!leader) return
      pennant.position.set(
        leader.position.x - 0.375,
        y + crossingHeight(leader.position.x, leader.position.z) + 0.787,
        leader.position.z,
      )
      pennant.rotation.y = b.delegation?.returning ? Math.PI : 0
    })
  }
  if (r.story === 'takeover') {
    object(
      'table',
      b.foundation || b.train || b.scenario === 'takeover1' ? { x: 31, z: -23 } : { x: 40, z: -19 },
    )
    const owner = b.foundation
      ? cast.contender
      : b.scenario === 'takeover11'
        ? cast.sari
        : b.scenario === 'Judges' || b.scenario === 'Street' || b.scenario === 'Crowd'
          ? cast.shah
          : cast.sari
    place(townBuilding(courtFor(owner).art, 'hall', r.seed, true), { x: 73, z: -45 }, y, 0.74)
  } else if (maps[b.scenario] === 'palace' || b.scenario === 'byoc7') {
    const owner = b.scenario === 'byoc7' ? r.hero : r.friend
    place(
      townBuilding(courtFor(owner).art, 'hall', r.seed, true),
      { x: 76, z: b.scenario === 'byoc7' ? -43 : -39 },
      y,
      0.76,
    )
  }
  // The damaged sail belongs to the friend's flagship. The small
  // transport leaving the quay in Pact has never taken that shot.
  if (b.scenario === 'byoc1') {
    const patch = object('patch', district.berth, 0, 0.802)
    const shoe = object('shoe', district.shore, y, 1.276)
    const flash = glow(0, 0, 0, 4)
    group.add(flash)
    actors.push(() => {
      const ship = crew(s, b)
      patch.visible = !!ship && b.salvo !== undefined
      shoe.visible = b.roll?.length === cue.six
      shoe.position.set(45.262, y + 0.083, -3.718)
      flash.visible = false
      if (ship && patch.visible) {
        onDeck(ship, patch, -0.317, 0.915, 0, Math.PI / 2)
        if (b.salvo !== undefined && s.tick - b.salvo < cfg.tick) {
          flash.visible = true
          flash.position.set(ship.x, 1.95, ship.z)
        }
      }
    })
  }
  if (b.scenario === 'byoc5') actors.push(aviary(group, s, r, b, object))
  if (b.scenario === 'byoc4') {
    for (const z of cue.locks)
      for (const d of [-1, 1]) {
        object('standard', { x: district.river + d * 3.273, z }, y, 0.893, d < 0 ? 0 : Math.PI)
      }
  }
  if (b.scenario === 'Crown') {
    const bearer = makeVillager('baker', 63, false, 'wool', true)
    const stair = at('colours')
    const baker = place(bearer.root, { x: stair.x + 1.828, z: stair.z + 0.351 }, y, 1.221, -0.3)
    const banner = new Batch(true)
    standard(banner, r.hero)
    const flag = place(banner.mesh(), at('colours'), y, 0.877, 0.172)
    const coffin = parts.get('coffin')!
    actors.push((t) => {
      const ship = crew(s, b)
      coffin.visible = b.pending === 'A' && !!ship
      if (ship && !b.landed) {
        onDeck(ship, coffin, 0.734, 0.807, 0, Math.PI / 2)
      } else {
        const gate = at('coffin')
        coffin.rotation.y = 1.15
        coffin.position.set(gate.x, y, gate.z - markers.landmarkOffset)
      }
      baker.visible = flag.visible = b.pending === 'B'
      if (!baker.visible) return
      const first =
        b.phase && s.war.army.find((a) => a.hp && !a.tower && a.kind === 'guard' && a.court === r.hero)
      bearer.animate(t, first && first.moving ? 'walk' : 'wave')
      if (first) {
        const p = first.position
        const x = p.x - 0.84,
          z = p.z + 0.22
        baker.position.set(x, y + crossingHeight(x, z), z)
        if (first.path.length) baker.rotation.y = Math.atan2(first.path[0]!.x - p.x, first.path[0]!.z - p.z)
      }
      flag.position.copy(baker.position)
      flag.position.x += 0.342
      flag.position.z += 0.117
    })
  }
  if (b.scenario === 'Courts') {
    const fabric = new Batch(true)
    mastCloth(fabric, r.hero)
    const cloth = fabric.mesh()
    // Keep the flag on its own mast. A single touch or a green neighbour
    // cannot leave the colours flying after the soldiers have gone.
    for (const [i, mark] of posts.entries()) {
      const mast = parts.get(mark)!
      const cap = new Batch(true)
      finial(cap, mark)
      const flag = cloth.clone()
      mast.add(cap.mesh(), flag)
      actors.push(() => {
        flag.visible = (b.phase === 1 && !!b.flags[i]) || b.control?.[mark] === r.hero
      })
    }
    const flash = glow(0, 0, 0, 4)
    const plume = object('fire', district.moorings, 1, 0.54)
    group.add(flash)
    actors.push(() => {
      const ship = crew(s, b)
      flash.visible = plume.visible = !!ship && b.salvo !== undefined && s.tick - b.salvo < cfg.tick / 2
      if (ship && flash.visible) {
        const q = (s.tick - b.salvo!) / cfg.tick
        flash.position.set(ship.x + 0.48, 1.42, ship.z + 0.76)
        plume.position.copy(flash.position)
        plume.scale.setScalar(0.82 - q)
      }
    })
  }
  if (b.scenario === 'takeover10') {
    // Let the player inspect both emplacements before crossing Ready.
    // Replace these parked engines with the six combatants on that tick.
    const piece = model('catapult', true, 1, courtFor(cast.jade).art).rig.root
    const waiting = battery.map((p) => place(piece.clone(), p, y, 1, -Math.PI / 2))
    actors.push(() => {
      for (const q of waiting) q.visible = !b.crewIds
    })
  }
  const slide = () => 1 - Math.min(1, (b.turns ?? 0) / op.drawers)
  if (b.scenario === 'Judges') {
    const drawers = object('drawers', at('chute'), y, 0.82)
    const shields = Array.from({ length: op.guard }, () => object('shield', at('ballroom'), y, 0.806))
    actors.push(() => {
      drawers.visible = b.pending === 'B' && b.phase === 4
      drawers.position.set(at('chute').x, y + 1.348 * slide(), at('chute').z + 1.26 - slide() * 2.367)
      for (const [i, shield] of shields.entries()) {
        const guard = s.war.army.find((u) => u.id === b.shieldWall?.[i])
        shield.visible = !!guard
        if (guard) shield.position.set(guard.position.x - 0.418, y + 0.481, guard.position.z + 0.297)
      }
    })
  }
  if (b.scenario === 'Judges') {
    const refs = [cast.never, cast.yumi, cast.joan]
    for (const [i, index] of refs.entries()) {
      const judge = makeQueen(1, courtFor(index).queen.design)
      const start = at('guards')
      start.x += 1.771 * (i - 1)
      start.z -= 1.817
      const root = place(judge.root, start, y, 0.654)
      actors.push((t) => {
        root.visible = !b.pending || b.phase < 6
        if (!root.visible) return
        const prisoner = b.cargo.find((v) => v.guest === index)
        const a = prisoner?.at ?? (b.pending ? at(b.pending === 'A' ? 'ballroom' : 'chute') : start)
        const fall = b.pending === 'B' && !prisoner ? slide() : 0
        root.position.set(
          a.x + (prisoner?.id !== undefined ? -0.801 : b.pending ? (i - 1) * 1.609 : 0),
          y + 1.348 * fall,
          a.z + 0.678 - 2.367 * fall,
        )
        root.rotation.y =
          b.pending === 'A' && i === 0 ? 2 * Math.PI * Math.min(1, (b.turns ?? 0) / op.turn) : 0
        judge.animate(
          t,
          prisoner?.id !== undefined && s.war.army.some((u) => u.id === prisoner.id && u.moving) ? 1 : 0,
          0.16,
        )
      })
    }
  }
  if (b.interview) {
    const man = makeVillager('carpenter', 32, false, 'wool', true)
    const carpenter = place(man.root, at('witness'), y, 1.235, -0.364)
    actors.push((t) => {
      const escorted = b.cargo.find((c) => c.source === 'witness')
      const guide = s.war.army.find((u) => u.id === escorted?.id)
      if (escorted) {
        const p = escorted.at
        carpenter.position.set(p.x + 0.873, y + crossingHeight(p.x, p.z), p.z + 0.549)
        const ahead = guide?.path[0]
        carpenter.rotation.y = ahead ? Math.atan2(ahead.x - p.x, ahead.z - p.z) : -0.327
      }
      man.animate(t, guide?.moving ? 'walk' : escorted && !guide ? 'wave' : escorted ? 'idle' : 'work')
    })
  }
  if (b.scenario === 'takeover11' || b.scenario === 'Crowd') {
    const from = b.scenario === 'takeover11' ? at('throne') : at('brass')
    for (let n = 0; n < palace.band; n++) {
      const p = b.siege
        ? { x: from.x - 6.57 + (n % 2) * 0.938, z: from.z + 2.141 - Math.floor(n / 2) * 1.023 }
        : { x: from.x - 4.387 + (n % 3) * 0.98, z: from.z - Math.floor(n / 3) * 1.024 }
      const horn = object('trumpet', p, y + 0.854, 0.45, 1.012)
      const player = figure('fisher', p, 'idle')
      player.rotation.y = 1.012
      horn.position.x += 0.355
      actors.push((t) => {
        horn.visible = player.visible = !b.heldSites.includes('brass')
        const tempo =
          b.siege?.entered === undefined ? 0 : b.turns ? (b.bar ?? 0) : s.tick - b.siege.entered + 1
        const playing = tempo > 0 && tempo <= palace.cymbal
        horn.rotation.x = playing ? -0.195 + 0.104 * Math.sin(t * 7) : 0.654
        horn.position.y = y + (playing ? 1.132 : 0.854)
      })
    }
  }
  const notices = Array.from({ length: 3 }, () => rosette())
  group.add(...notices.map((q) => q.root))
  const carry = new Map<string, T.Object3D>(),
    nimbus = new Map<string, T.Object3D>()
  const warning = object('standard', district.assembly, y, 1.08)
  const lane = new T.Group()
  for (let n = 0; n < 5; n++) {
    const dot = new T.Mesh(new T.ConeGeometry(0.255, 0.807, 4), new T.MeshBasicMaterial({ color: 0xff7848 }))
    dot.rotation.x = Math.PI / 2
    lane.add(dot)
  }
  group.add(lane)
  let lastPhase = -1
  let stage = plan(r, b.pending, b).stages[b.phase]
  return (t: number, ceremony?: number) => {
    if (lastPhase !== b.phase || !stage) {
      lastPhase = b.phase
      stage = plan(r, b.pending, b).stages[b.phase]
    }
    for (const [i, q] of notices.entries()) {
      const m = stage?.targets[i]
      q.root.visible = !!m && b.mode === 'play'
      if (stage && m) {
        const radius = atSea(m)
          ? campaignRules.dock
          : m === 'carpet'
            ? evening.garden
            : m === 'gate' && b.navy
              ? evening.approach
              : field.radius
        q.root.scale.setScalar(radius / field.radius)
        q.draw(point(b, m), objectiveHeld(s, b, i), !!b.contested?.[i], b.held / stage.ticks, atSea(m))
      }
    }
    warning.visible = lane.visible = !!(b.warning && b.caution && !b.sent)
    if (warning.visible) {
      const start = at(b.caution!),
        end = at(b.warning!)
      warning.position.set(start.x, y + crossingHeight(start.x, start.z), start.z)
      lane.position.set(start.x, y + 0.33, start.z)
      lane.rotation.y = Math.atan2(end.x - start.x, end.z - start.z)
      const d = Math.hypot(end.x - start.x, end.z - start.z)
      for (const [i, dot] of lane.children.entries()) {
        const f = ((i + 0.5 + t * 0.387) % 5) / 5
        dot.position.z = d * f
        dot.position.y = crossingHeight(start.x + (end.x - start.x) * f, start.z + (end.z - start.z) * f)
      }
    }
    for (const [m, node] of parts) {
      const kind = furniture[m]!
      const lifted =
        m === 'lockbox' ||
        (b.scenario === 'Pact' && m === 'yard') ||
        ['bars', 'barrier', 'cage', 'seal', 'bag', 'saw', 'book', 'fan', 'letter'].includes(kind)
      node.visible =
        !(lifted && b.heldSites.includes(m)) && !(m === 'carts' && b.block !== undefined && b.block <= s.tick)
    }
    for (const [key, court] of Object.entries(b.control ?? {})) {
      if (b.scenario === 'Courts') continue
      const mark = key as Mark,
        old = owners.get(mark)
      if (court === undefined || court === old?.owner) continue
      old?.mesh.removeFromParent()
      const p = at(mark)
      p.x += 1.969
      p.z -= 1.991
      if (b.scenario === 'byoc7' && mark === 'hall') {
        p.x += 2.287
        p.z += 0.749
      }
      if (b.river) {
        const offset = colours[mark as keyof typeof colours]
        if (offset) {
          const site = s.sites.find((v) => v.id === b.works?.[mark]) ?? at(mark)
          Object.assign(p, { x: site.x + offset.x, z: site.z + offset.z })
        }
      }
      const size = b.scenario === 'byoc7' && mark === 'hall' ? 1.311 : 1
      owners.set(mark, { owner: court, mesh: place(emblem(court), p, y + crossingHeight(p.x, p.z), size) })
    }
    // The tower was captured before the palace doors opened. Lower its
    // flag as soon as the watch leaves or a guard contests the post.
    if (b.scenario === 'Crown') {
      const tower = owners.get('tower')
      if (tower) tower.mesh.visible = b.phase !== 2 || !b.wave || !!b.flags[0]
    }
    if (b.river)
      for (const [mark, { mesh }] of owners) {
        const start = colours[mark as keyof typeof colours]?.rise ?? colours.crossing.rise
        const f = ceremony === undefined ? 1 : Math.min(1, Math.max(0, (ceremony - start) * 2.276))
        const height = ceremony === undefined ? 1 : 1.474
        mesh.scale.set(height, height * f, height)
        mesh.visible = f > 0
      }
    for (const item of carry.values()) item.visible = false
    for (const item of nimbus.values()) item.visible = false
    for (const c of b.cargo) {
      if ((b.postHouse && c.source === 'post') || b.scenario === 'byoc5') continue
      const kind = baggage[c.source]
      if (!kind) continue
      const key = kind + c.serial
      if (!carry.has(key)) {
        carry.set(
          key,
          object(kind, c.at, y, b.interview || b.postHouse ? 1.533 : kind === 'standard' ? 0.935 : 1.176),
        )
        nimbus.set(key, place(glow(0, 0, 0, 2.38, light), c.at))
      }
      const prop = carry.get(key)!,
        halo = nimbus.get(key)!
      prop.visible = halo.visible = true
      prop.position.set(
        c.at.x,
        y +
          crossingHeight(c.at.x, c.at.z) +
          (c.id === undefined
            ? 0.341
            : b.interview || b.train || b.postHouse
              ? markers.escortHang
              : markers.hang) +
          0.094 * Math.sin(t * 3 + c.serial),
        c.at.z,
      )
      prop.rotation.y = 0.371 * Math.sin(t * 1.72)
      halo.position.copy(prop.position)
      halo.position.y += 0.31
    }
    route(t)
    for (const move of actors) move(t)
  }
}
