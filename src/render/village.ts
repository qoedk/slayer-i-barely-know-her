import { rigBoat } from './fittings'
import { newCourt } from './newCourts'
import { architecture } from '../data/architecture'
import { villages } from '../data/villages'
import { homeX, homeZ } from '../data/realm'
import type {Civilisation} from '../i18n/civilisation'
import { deltaMap,japanMap,landscape,port,seat } from '../sim/terrain'
import { cherry } from './japan'
import { palms } from './horizon'
import { regalia } from './ages'
import { harbourLife } from './life'
import type { State } from '../sim/harbour'
import * as T from 'three'
import { townBuilding } from './town'
import { skiff as craft } from './industry'
import { longship, rowboat } from './ships'
import { palm } from './wilds'
import { nativeTree } from './landscapes'
import { bluff, forest, land, meadow, elevation, shore, spruce } from './land'
import { ducks } from './birds'
import { wharf } from './wharf'
import { Batch, gradient, shadow, dice } from './craft'
import { settings as cfg } from '../data/harbour'

export function village(art:Civilisation['art'], planted = false) {
  const scene = new T.Group()
  scene.rotation.y = cfg.camera.angle
  const world = new T.Group()
  scene.add(world)
  world.position.set(homeX(), 0, homeZ())
  const style = architecture(art.architecture)
  const { front, back, recess, turn } = villages[style]
  const bank = land(planted)
  if (deltaMap)
    bank.traverse((m) => {
      if (m instanceof T.Mesh && m.material.color) m.material.color.setHex(0xffcc89)
    })
  const grass = meadow()
  grass.userData.meadowGrass = true
  world.add(bank, deltaMap ? palms() : forest(japanMap || landscape?.tree==='cedar'), grass, wharf(style))
  const tiers: ReturnType<typeof regalia>[] = []
  if(art.architecture==='keep')for(const [x,z] of [[-6.3,-6.2],[.3,-8.8],[-10,-8]] as const){
    const tree=cherry()
    tree.position.set(x,.76,z)
    world.add(tree)
  }
  const smokePoints: T.Vector3[] = []
  function house(
    kind: Parameters<typeof townBuilding>[1],
    seed: number,
    x: number,
    z: number,
    yaw: number,
    scale = 1,
    lift = 0,
  ) {
    const h = townBuilding(art, kind, seed, false)
    h.position.set(x, 0.746 + lift, z)
    h.rotation.y = yaw
    h.scale.multiplyScalar(scale)
    h.updateMatrix()
    for (const p of (h.userData.smoke??[]) as T.Vector3[]) smokePoints.push(p.clone().applyMatrix4(h.matrix))
    const s = shadow(7 * scale, 6.6 * scale, 0.88)
    s.position.set(x, 0.812 + lift, z)
    const root = new T.Group()
    root.position.copy(h.position)
    root.rotation.y = yaw
    h.position.set(0, 0, 0)
    h.rotation.y = 0
    root.add(h)
    if (h.getObjectByName('court-ground'))
      root.userData.coastPlot = { x: x + homeX(), z: z + homeZ(), kind, factor: scale }
    world.add(root, s)
    tiers.push(regalia(root, h, kind === 'hall' ? 1.68 : 1))
  }
  const { hall, lift, plots } = seat
  if (lift) {
    const stairs = new Batch()
    const { stone, trim } = villages[style]
    const { count, foot, top, door } = seat.stairs
    const tread = (foot - top) / count
    for (let i = 1; i <= count; i++) {
      const y = .83 + lift * i / count
      const z = foot - (i - .5) * tread
      stairs.box([hall.x, y - .18, z], [2.26, .36, tread + .02], stone)
      for (const side of [-1, 1]) {
        const x = hall.x + side * 1.17
        stairs.box([x, y, z], [.19, .45, tread + .01], trim)
        if (i === 1 || i === count) stairs.box([x, y + .33, z], [.35, .58, .36], stone)
      }
    }
    stairs.box([hall.x, .75 + lift, door], [4.9, .18, .58], stone)
    world.add(stairs.mesh())
  }
  house('hall', 2, hall.x, hall.z, lift ? 0 : hall.x < 0 ? .19 : -.08, 1, lift)
  // Deposits and west-facing courts displace the corresponding shopfronts.
  const occupied = (x: number) => port.deposits.some(([u]) => Math.abs(u - x) < 3)
  if (!occupied(-9)) house(front[0], 3, -9.05, -4.7 - recess * .55, turn * .65)
  if (hall.x > 0 && !occupied(-4.5)) house(front[1], 1, -3.65, -4.8 - recess, turn, 1.03)
  if (!occupied(9.5)) house(front[2], 2, 9.43, -4.8 - recess * .45, -turn, 1.05)
  plots.forEach(([x, z, yaw], i) => {
    const raised = bluff(x, z)
    const scale = z > 0 ? .79 : .96
    if (z > 0) {
      const base = new Batch()
      const height = raised + 1.1
      base.box([x, .78 + raised - height / 2, z], [3, height, 3.35], villages[style].stone)
      base.box([x, .73 + raised, z], [3.16, .15, 3.48], villages[style].deck)
      world.add(base.mesh())
    }
    house(back[i]!, i ? 3 : 2, x, z, yaw, scale, raised)
  })
  const species = villages[style].tree
  for (const x of [-12.7, -11.88, 11.74]) {
    for (let z = x === -12.7 ? 1.6 : .9; z < shore(x) - .85; z += 1.75) {
      if (plots.some(([u, v]) => Math.hypot(u - x, v - z) < 2.28)) continue
      const seed = Math.round(z * 13 + Math.abs(x))
      const tree = species === 'palm' ? palm() : species === 'native' ? spruce(seed)
        : nativeTree(species === 'cherry' ? 'cedar' : species, seed)
      tree.scale.setScalar(2.4 + (seed % 5) * .32)
      tree.position.set(x, elevation(x, z) - .12, z)
      world.add(tree)
    }
  }
  const ship = longship(art.ships)
  const [dockX, , width] = port.royal
  const shipX = dockX + (dockX < 0 ? 1 : -1) * (width / 2 + 2.45)
  ship.position.set(shipX, 0, port.head ? Math.min(4.52, port.head[1] - 4.05) : 4.52)
  ship.rotation.y = 1.28
  const sail = ship.getObjectByName('royal-ensign') as T.Mesh
  const boat =
    newCourt(art.units) ? craft(art.ships+'Fish') : art.ships === 'junk' ? craft('junkFish') : art.ships === 'cog' ? craft('cogFish') : art.ships === 'nautilus' ? craft('nautilusFish') : art.ships === 'trireme' ? craft('triremeFish') : art.ships === 'sambuk' ? craft('sambukFish') : art.ships === 'dugout' ? craft('dugoutFish') : art.ships === 'umiak' ? craft('umiakFish') : art.ships === 'riverBarge' ? craft('riverBargeFish') : art.ships === 'felucca' ? craft('feluccaFish') : art.ships === 'triremeRace' ? craft('triremeRaceFish') : art.ships === 'reedRaft' ? craft('reedRaftFish') : art.ships === 'riverPirogue' ? craft('riverPirogueFish') : art.ships === 'dhow' ? craft('dhowFish') : art.ships === 'canoe'
      ? craft('trap')
      : art.ships === 'coaster'
        ? craft('bream')
        : art.ships === 'sun barge'
          ? craft('reed')
          : rowboat()
  boat.position.set(4.15, 0, 3.15)
  boat.rotation.y = 1.28
  const skiff =
    newCourt(art.units) ? craft(art.ships) : art.ships === 'junk' ? craft('junk') : art.ships === 'cog' ? craft('cog') : art.ships === 'nautilus' ? craft('nautilus') : art.ships === 'trireme' ? craft('trireme') : art.ships === 'sambuk' ? craft('sambuk') : art.ships === 'dugout' ? craft('dugout') : art.ships === 'umiak' ? craft('umiak') : art.ships === 'riverBarge' ? craft('riverBarge') : art.ships === 'felucca' ? craft('felucca') : art.ships === 'triremeRace' ? craft('triremeRace') : art.ships === 'reedRaft' ? craft('reedRaft') : art.ships === 'riverPirogue' ? craft('riverPirogue') : art.ships === 'dhow' ? craft('dhow') : art.ships === 'canoe'
      ? craft('canoe')
      : art.ships === 'coaster'
        ? craft('coaster')
        : art.ships === 'sun barge'
          ? craft('sun barge')
          : boat.clone()
  skiff.position.set(port.west ? port.west[0] - 2.25 : -9.5, 0, Math.max(seat.west[0] + 1.6, port.west ? port.west[1] + .7 : 2.1))
  skiff.rotation.y = 1.69
  const { family, swim } = ducks(art.villagers)
  if (dockX) family.position.set(dockX < 0 ? -.7 : -1, 0, 5.25)
  rigBoat(ship,art.ships,1)
  rigBoat(boat,art.ships,2)
  rigBoat(skiff,art.ships,0)
  world.add(ship, boat, skiff, family)
  const life = harbourLife(world, boat, family,art.villagers,style)
  // The sail can hide the entire western pier. Fade its canvas when Yrsa
  // passes behind it. The hull stays opaque and the mast remains in place.
  const canvas = sail.material as T.MeshStandardMaterial
  canvas.transparent = true
  canvas.forceSinglePass = true

  const texture = gradient(),
    r = dice(971)
  const puffs = smokePoints.flatMap((origin) =>
    Array.from({ length: 8 }, (_, i) => {
      const m = new T.Sprite(
        new T.SpriteMaterial({
          map: texture,
          color: 0xfff6de,
          transparent: true,
          opacity: 0.27,
          depthWrite: false,
        }),
      )
      world.add(m)
      return { origin, m, phase: i / 8 + r(-0.027, 0.027) }
    }),
  )
  function animate(t: number, queenX: number, queenZ: number, state: State, selected: number[]) {
    queenX -= world.position.x
    queenZ -= world.position.z
    tiers.forEach((fn, i) => fn(state.court.era, t, i ? 1 : state.hallLevel))
    swim(t)
    const dx = queenX - shipX, dz = queenZ - ship.position.z
    const projectedX = Math.cos(scene.rotation.y) * dx + Math.sin(scene.rotation.y) * dz
    const projectedY = -Math.sin(scene.rotation.y) * dx + Math.cos(scene.rotation.y) * dz
    const edge = Math.max(Math.abs(projectedX) - 2.89, projectedY + .43)
    canvas.opacity = T.MathUtils.smoothstep(edge, -0.08, 0.94) * 0.89 + 0.11
    canvas.depthWrite = canvas.opacity > 0.95

    sail.morphTargetInfluences![0] = 0.5 + 0.5 * Math.sin(t * 1.7)
    for (const { origin, m, phase } of puffs) {
      const u = (t * 0.21 + phase) % 1
      m.position.copy(origin)
      m.position.x += u * u * 1.98 + 0.13 * Math.sin(u * 11 + t)
      m.position.y += u * 2.7
      m.position.z += u * 0.46
      m.scale.setScalar(0.54 + u * 1.8)
      m.material.opacity = 0.32 * (1 - u)
    }
    for (const [i, h] of [ship, boat, skiff].entries()) {
      h.position.y = 0.044 * Math.sin(t * 1.66 + i * 4)
      h.rotation.z = 0.017 * Math.cos(t * 1.31 + i)
      h.rotation.x = 0.021 * Math.sin(t * 1.12 + i * 2)
    }
    life.animate(t, queenX, queenZ, state, selected)
  }
  return { world: scene, animate, life }
}
