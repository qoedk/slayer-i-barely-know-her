import * as T from 'three'
import { settings as cfg, type Point } from '../data/harbour'
import { markers, districts, furniture, baggage, type Scenic } from '../data/storyScenery'
import { battery, locations, locationOf as at, district, type Mark } from '../data/storyMaps'
import { maps, field, operations as op, choreography as cue } from '../data/stories'
import { type State } from '../sim/harbour'
import { type Run } from '../sim/stories'
import { plan, point, type Battle } from '../sim/storyBattle'
import { crew } from '../sim/storyEvents'
import { courtFor } from '../i18n/registry'
import { dramatis } from '../i18n/storyCast'
import { Batch, glow } from './craft'
import { propModel, enamel, dies, type Prop } from './storyProps'
import { landmark, type Landmark } from './storyLandmarks'
import { processions } from './storyProcession'
import { onDeck } from './storyDeck'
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
  root.add(pennants.mesh())
  return {
    root,
    draw(p: Point, clear: boolean, busy: boolean, fraction: number) {
      root.position.set(p.x, y, p.z)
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
    const scene = furniture[m]
    if (!scene || parts.has(m)) return
    const p = at(m),
      address = locations[m].join('/')
    if (seen.has(address)) return
    const key = scene === 'gate' || scene === 'bower',
      flat = scene === 'carpet',
      elevated = scene === 'throne'
    p.z -= key ? 0.31 : flat ? 0.05 : markers.landmarkOffset
    if (p.x === district.river && m !== 'heralds') p.x -= district.halfWidth + 2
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
    if (m === 'tables') art.rotation.z = -1.396
    if (m === 'tables') art.position.y += 1.36
    if (m === 'cordon' || m === 'boom') art.rotation.y = Math.PI / 2
    if (scene === 'gate' && m !== 'arch') object('beam', p, y + markers.beam)
    if (m === 'arch') {
      const beam = object('beam', p, y + markers.beam)
      const carpenter = figure('carpenter', { x: p.x - 2.22, z: p.z + 0.587 }, 'work')
      actors.push((t) => {
        carpenter.visible = b.phase >= 4
        beam.position.y = y + markers.beam - markers.raise * Math.min(1, b.held / field.defend)
        carpenter.rotation.y = 1.48 + 0.083 * Math.sin(t * 5)
      })
    }
    parts.set(m, art)
    seen.add(address)
  }
  for (const z of district.crossings) object('bridge', { x: district.river, z })
  function furnish() {
    // Both routes are visible from the outset. Only one receives orders.
    for (const choice of ['A', 'B'] as const) {
      for (const stage of plan(r, choice).stages) for (const m of stage.targets) site(m)
    }
    for (const m of districts[maps[b.scenario]]) site(m)
  }
  furnish()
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
      pennant.position.set(leader.position.x - 0.375, y + 0.787, leader.position.z)
      pennant.rotation.y = b.delegation?.returning ? Math.PI : 0
    })
  }
  if (r.story === 'takeover') {
    object('table', { x: 40, z: -19 })
    const owner =
      b.scenario === 'takeover11'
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
  if (b.scenario === 'byoc1' || b.scenario === 'Pact') {
    const patch = object('patch', district.berth, 0, 0.802)
    const shoe = object('shoe', district.shore, y, 1.276)
    const flash = glow(0, 0, 0, 4)
    group.add(flash)
    actors.push(() => {
      const ship = crew(s, b)
      patch.visible = !!ship && (b.scenario === 'Pact' || b.salvo !== undefined)
      shoe.visible = b.scenario === 'byoc1' && b.roll?.length === cue.six
      shoe.position.set(45.262, y + 0.083, -3.718)
      flash.visible = false
      if (ship && patch.visible) {
        onDeck(ship, patch, -0.317, 0.915, 0, Math.PI / 2)
        if (b.scenario === 'byoc1' && b.salvo !== undefined && s.tick - b.salvo < cfg.tick) {
          flash.visible = true
          flash.position.set(ship.x, 1.95, ship.z)
        }
      }
    })
  }
  if (b.scenario === 'byoc3' || b.scenario === 'byoc5') {
    const anim = object('fire', at(b.scenario === 'byoc3' ? 'book' : 'bird'))
    const burn = glow(0, 1.169, 0, 3.8, 0xff7907)
    anim.position.x -= 2.412
    anim.add(burn)
    actors.push((t) => {
      anim.visible = b.deadline !== undefined
      if (b.deadline !== undefined)
        anim.scale.setScalar(Math.min(1.71, 0.594 + 0.14 * Math.sin(t * 8.15) + s.tick / b.deadline))
    })
  }
  if (b.scenario === 'byoc4') {
    for (const z of cue.locks)
      for (const d of [-1, 1]) {
        object('standard', { x: district.river + d * 3.273, z }, y, 0.893, d < 0 ? 0 : Math.PI)
      }
  }
  if (b.scenario === 'Crown') {
    const baker = figure('baker', at('colours'), 'wave')
    const flag = object('pennant', at('colours'), y, 0.91)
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
      const first = s.war.army.find((a) => a.hp && a.kind === 'guard')
      if (b.phase && first) {
        const p = first.position
        baker.position.set(p.x - 0.84, y, p.z + 0.22)
        if (first.path.length) baker.rotation.y = Math.atan2(first.path[0]!.x - p.x, first.path[0]!.z - p.z)
        baker.position.y += first.moving ? 0.104 * Math.abs(Math.sin(t * 7)) : 0
      }
      flag.position.copy(baker.position)
      flag.position.x -= 0.314
    })
  }
  if (b.scenario === 'Courts') {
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
  if (b.scenario === 'Judges' || b.scenario === 'takeover5' || b.scenario === 'takeover11') {
    const refs = [cast.never, cast.yumi, cast.joan]
    for (const [i, index] of refs.entries()) {
      const judge = makeQueen(1, courtFor(index).queen.design)
      const start =
        b.scenario === 'takeover5' ? at('judges') : b.scenario === 'takeover11' ? at('throne') : at('guards')
      start.x += 1.771 * (i - 1)
      start.z -= b.scenario === 'takeover11' ? 4.733 : 1.817
      const root = place(judge.root, start, y, 0.654)
      actors.push((t) => {
        root.visible =
          b.scenario !== 'takeover11' && (!b.pending || b.scenario === 'takeover5' || b.phase < 6)
        if (!root.visible) return
        if (b.scenario === 'Judges') {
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
        } else {
          const ship = crew(s, b)
          if (ship && b.phase >= 2 && b.pending === 'A')
            root.position.set(ship.x, 0.81, ship.z + 1.246 * (i - 1))
          judge.animate(t, 0, 0.529)
        }
      })
    }
  }
  if (b.scenario === 'takeover7') {
    const carpenter = figure('carpenter', at('witness'), 'work')
    actors.push(() => {
      const escorted = b.cargo.find((c) => c.source === 'witness')
      if (escorted) carpenter.position.set(escorted.at.x + 0.823, y, escorted.at.z + 0.42)
    })
  }
  if (b.scenario === 'takeover11' || b.scenario === 'Crowd') {
    const from = b.scenario === 'takeover11' ? at('throne') : at('brass')
    for (let n = 0; n < 12; n++) {
      const p = { x: from.x - 4.387 + (n % 3) * 0.98, z: from.z - Math.floor(n / 3) * 1.024 }
      const horn = object('trumpet', p, y + 0.854, 0.45, 1.012)
      const player = figure('fisher', p, 'idle')
      player.rotation.y = 1.012
      horn.position.x += 0.355
      actors.push((t) => {
        horn.visible = player.visible = !b.heldSites.includes('brass')
        horn.rotation.x = b.bar ? -0.195 + 0.104 * Math.sin(t * 7) : 0.654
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
  let stage = plan(r, b.pending).stages[b.phase]
  return (t: number) => {
    if (lastPhase !== b.phase || !stage) {
      lastPhase = b.phase
      stage = plan(r, b.pending).stages[b.phase]
    }
    for (const [i, q] of notices.entries()) {
      const m = stage?.targets[i]
      q.root.visible = !!m && b.mode === 'play'
      if (stage && m) q.draw(point(b, m), !!b.flags[i], !!b.contested?.[i], b.held / stage.ticks)
    }
    warning.visible = lane.visible = !!(b.warning && b.caution && !b.sent)
    if (warning.visible) {
      const start = at(b.caution!),
        end = at(b.warning!)
      warning.position.set(start.x, y, start.z)
      lane.position.set(start.x, y + 0.33, start.z)
      lane.rotation.y = Math.atan2(end.x - start.x, end.z - start.z)
      const d = Math.hypot(end.x - start.x, end.z - start.z)
      for (const [i, dot] of lane.children.entries()) dot.position.z = (d * ((i + 0.5 + t * 0.387) % 5)) / 5
    }
    for (const [m, node] of parts) {
      const kind = furniture[m]!
      const lifted = ['bars', 'barrier', 'cage', 'seal', 'bag', 'saw', 'book', 'fan', 'letter'].includes(kind)
      node.visible =
        !(lifted && b.heldSites.includes(m)) && !(m === 'carts' && b.block !== undefined && b.block <= s.tick)
    }
    for (const [key, court] of Object.entries(b.control ?? {})) {
      const mark = key as Mark,
        old = owners.get(mark)
      if (court === undefined || court === old?.owner) continue
      old?.mesh.removeFromParent()
      const p = at(mark)
      p.x += 1.969
      p.z -= 1.991
      owners.set(mark, { owner: court, mesh: place(emblem(court), p) })
    }
    for (const item of carry.values()) item.visible = false
    for (const item of nimbus.values()) item.visible = false
    for (const c of b.cargo) {
      const kind = baggage[c.source]
      if (!kind) continue
      const key = kind + c.serial
      if (!carry.has(key)) {
        carry.set(key, object(kind, c.at, y, kind === 'standard' ? 0.935 : 1.176))
        nimbus.set(key, place(glow(0, 0, 0, 2.38, light), c.at))
      }
      const prop = carry.get(key)!,
        halo = nimbus.get(key)!
      prop.visible = halo.visible = true
      prop.position.set(
        c.at.x,
        y + (c.id === undefined ? 0.341 : markers.hang) + 0.094 * Math.sin(t * 3 + c.serial),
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
