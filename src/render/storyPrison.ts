import * as T from 'three'
import { settings as cfg, type Point } from '../data/harbour'
import type { Scenic } from '../data/storyScenery'
import { breakout as op, field } from '../data/stories'
import { locationOf as at } from '../data/storyMaps'
import { factions } from '../data/dynasty'
import { courtFor } from '../i18n/registry'
import type { State } from '../sim/harbour'
import type { Battle } from '../sim/storyBattle'
import type { Run } from '../sim/stories'
import { crossingHeight } from '../sim/terrain'
import { model } from './war'
import { Batch } from './craft'
import { shoreMuzzle } from './storyLandmarks'
import { enamel } from './storyProps'
import { makeVillager } from './villagers'
import { insignia } from './storyCaptain'
import { makeQueen } from './queen'
import { volley } from './storyNaval'

type Artist = (kind: Scenic, p: Point, height?: number, scale?: number, angle?: number) => T.Object3D
const y = cfg.height
export function prisoners(group: T.Group, s: State, r: Run, b: Battle, make: Artist) {
  const x = b.breakout!
  const actions: ((t: number) => void)[] = []
  const guard = (owner: number, p: Point, angle: number) => {
    const soldier = model('guard', owner === r.friend, 2, courtFor(owner).art, 0, true).rig.root
    soldier.position.set(p.x, y, p.z)
    soldier.rotation.y = angle
    soldier.scale.multiplyScalar(1.233)
    group.add(soldier)
    return soldier
  }
  if (b.entry === 'tables') {
    const p = at('tables')
    for (const i of [-1, 1]) {
      const table = make('table', { x: p.x + 2.199, z: p.z + i * 1.961 }, y + 0.83, 1.136, i * 0.154)
      table.rotation.order = 'YXZ'
      table.rotation.y += Math.PI / 2
      table.rotation.x = 1.392
      make('plate', { x: p.x + 3.346, z: p.z + i * 1.637 }, y + 0.052, 0.806).rotation.x = -Math.PI / 2
    }
    make('grapes', { x: p.x + 3.496, z: p.z - 1.228 }, y, 1.226)
  } else {
    const p = at('seal')
    make('gate', { x: p.x, z: p.z - 1.892 })
    const bar = make('beam', { x: p.x, z: p.z - 1.892 }, y + 0.784, 0.848)
    const ring = make('seal', { x: p.x + 1.53, z: p.z - 1.436 }, y + 2.009, 3.911)
    const guards = [-1, 1].map((i) => guard(r.friend, { x: p.x + i * 2.868, z: p.z + 0.491 }, i * -1.245))
    actions.push(() => {
      const lifted = b.phase ? 1 : b.held / field.visit
      bar.position.y = y + 0.771 + 2.205 * lifted
      ring.rotation.y = lifted * 3.13
      guards.forEach((v, i) => {
        v.rotation.y = (i ? 1 : -1) * (-1.245 + 2.795 * lifted)
      })
    })
  }
  if (r.orders[0] === 'A') {
    const p = at('orchestra')
    make('bells', { x: p.x, z: p.z - 3.585 }, y, 0.919)
    const { villagers: coat, architecture } = courtFor(r.friend).art
    const veteran = makeVillager(
      'fisher',
      ('v.fisher.' + coat + '.0').length,
      false,
      coat,
      true,
      architecture,
    )
    const captain = veteran.root
    const bearing = insignia(r.friend),
      bars = new Batch(true),
      medal = new Batch(true)
    bearing.cuff(bars)
    bearing.badge(medal)
    const rank = bars.mesh(),
      badge = medal.mesh()
    captain.scale.setScalar(1.678)
    captain.position.set(p.x - 3.59, y, p.z - 1.615)
    badge.position.set(0.113, 0.684, bearing.depth)
    captain.add(badge)
    rank.scale.setScalar(1.678)
    group.add(captain, rank)
    // Stand the horns on the river side, clear of the bandstand roof
    // and the soldiers gathering on the marker. Each bell lifts on its cue.
    const stand = new Batch(true)
    const row = { x: p.x - 5.067, z: p.z - 0.229 }
    const spacing = 1.126
    stand.box([0, 0.415, 0], [0.867, 0.218, op.beats * spacing], enamel.teak)
    for (const end of [-1, 1]) {
      const z = (end * (op.beats - 1) * spacing) / 2
      stand.box([0, 0.207, z], [0.696, 0.414, 0.297], enamel.bronze)
    }
    const horns = Array.from({ length: op.beats }, (_, i) => {
      const z = (i - (op.beats - 1) / 2) * spacing
      stand.rod([0, 0.521, z], [0, 1.281, z], 0.087, enamel.gold)
      const horn = make('trumpet', { x: row.x, z: row.z + z }, y + 0.86, 1, 0.946)
      horn.rotation.order = 'YXZ'
      return horn
    })
    const rack = stand.mesh()
    rack.position.set(row.x, y, row.z)
    group.add(rack)
    actions.push((t) => {
      const f = b.phase >= 2 ? 1 : b.phase === 1 ? b.held / (op.beats * op.beat) : 0
      const turn =
        b.phase === 1 ? Math.min(1, op.beats * f) : b.phase === 2 ? Math.max(0, 1 - b.elapsed / op.beat) : 0
      captain.rotation.y = 0.13 + Math.PI * turn
      veteran.animate(t, 'idle')
      veteran.rightHand.localToWorld(rank.position.set(0, 5, 0))
      veteran.rightHand.getWorldQuaternion(rank.quaternion)
      horns.forEach((horn, i) => {
        horn.rotation.x = 0.575 - Math.min(1, Math.max(0, (op.beats * f - i) * 4)) * 1.643
        // Hinge through the tube, 0.42 above the prop origin.
        horn.position.set(row.x, y + 1.28, row.z + (i - (op.beats - 1) / 2) * spacing)
        horn.translateY(-0.42)
      })
    })
  } else {
    const p = at('gallery')
    make('gallery', { x: p.x + 1.297, z: p.z - 4.472 }, y, 1.127)
    const bar = make('bars', op.gallery, y, 0.672, Math.PI / 2)
    actions.push(() => {
      const lift = b.phase >= 2 ? 1 : b.phase === 1 ? b.held / op.galleryHold : 0
      bar.position.y = y + 2.336 * lift
      bar.visible = lift < 1
    })
  }
  const sea = at('turnGuns')
  const muzzles: T.Vector3[] = []
  for (const i of [-1, 1]) {
    const p = { x: sea.x - 1.805, z: sea.z + 1.827 * i }
    const gun = make('shoreGun', p, y, 1.19)
    const muzzle = new T.Vector3()
    muzzles.push(muzzle)
    actions.push(() => {
      const age = x.shot ? s.tick - x.shot.tick : Infinity
      const f = x.cutter ? Math.min(1, (s.tick - x.freed!) / op.flight) : 0
      const target = x.shot?.to ?? op.blockade
      const angle = Math.atan2(target.x - p.x, target.z - p.z) * f + 1.873 * (1 - f)
      const kick = 0.668 * Math.min(1, age / 2) * Math.max(0, 1 - age / op.flight) ** 2
      gun.rotation.y = angle
      // Reconstruct the firing position before the recoil, even on a
      // checkpoint loaded while the shot is already over the water.
      gun.position.set(p.x, y, p.z)
      muzzle
        .set(...shoreMuzzle)
        .multiply(gun.scale)
        .applyQuaternion(gun.quaternion)
        .add(gun.position)
      gun.translateZ(-kick)
    })
  }
  actions.push(volley(group, b, s, muzzles))
  const stable = at('stableCourt')
  make('stables', { x: stable.x - 4.796, z: stable.z + 1.114 }, y, 1.11, -0.269)
  const lever = make('capstan', { x: stable.x + 2.816, z: stable.z - 1.069 }, y, 1.11)
  const stableBars = make('bars', op.gate, y, 0.685)
  actions.push(() => {
    const f = b.pending === 'B' ? (x.opened ? 1 : b.phase === 3 ? b.held / op.stableHold : 0) : 0
    lever.rotation.y = 2 * Math.PI * f
    stableBars.visible = b.pending === 'B' && !!x.freed && !x.opened
    stableBars.position.y = y + 2.335 * f
  })
  // Keep the rival with the admirals. The second prisoner always comes
  // from a fourth court, even if a different casting changes the first three.
  const fourth = factions.find((n) => ![r.hero, r.friend, r.rival].includes(n))!
  const quay = at('quay')
  for (const key of ['admirals', 'cavalry'] as const) {
    const naval = key === 'admirals',
      d = naval ? -1 : 1,
      prison = at(key)
    const start = { x: prison.x - 0.971, z: prison.z - 1.749 }
    const bars = make('bars', { x: start.x, z: start.z + 1.067 }, y, 0.913)
    const lady = makeQueen(1, courtFor(naval ? r.rival : fourth).queen.design)
    lady.root.scale.multiplyScalar(0.901)
    group.add(lady.root)
    const colours = make(
      naval ? 'pennant' : 'standard',
      { x: quay.x - 1.587, z: quay.z + d * 2.48 },
      y,
      1.119,
    )
    actions.push((t) => {
      const c = b.cargo.find((c) => c.source === key)
      const guide = c && s.war.army.find((u) => u.id === c.id)
      const home = x.arrived ? quay : start
      const p = c?.at ?? home
      const free = b.released.includes(key)
      bars.visible = !free
      const startTime = b.released[0] === key ? x.freed : x.saved
      const release = startTime ? Math.min(1, (s.tick - startTime) / op.flight) : 0
      const dx = free ? d * (c ? 1.361 : 2.126) : 0
      const a = start.x * (1 - release) + (p.x + dx) * release
      const z = start.z * (1 - release) + (p.z + (free ? 0.682 : 0)) * release
      const next = guide?.path[0]
      lady.root.position.set(a, y + crossingHeight(a, z), z)
      lady.root.rotation.y = next ? Math.atan2(next.x - p.x, next.z - p.z) : -0.28 * d
      lady.animate(t, guide?.moving ? 1 : 0, c && !guide ? 1 : 0.15)
      colours.scale.y = free ? 1.117 : 0.384
    })
  }
  return (t: number) => {
    for (const actor of actions) actor(t)
  }
}
