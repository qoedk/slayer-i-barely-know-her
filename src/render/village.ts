import { newCourt } from './newCourts'
import { architecture } from '../data/architecture'
import { villages } from '../data/villages'
import { homeX, homeZ } from '../data/realm'
import type {Civilisation} from '../i18n/civilisation'
import { deltaMap,japanMap,landscape,port } from '../sim/terrain'
import { cherry } from './japan'
import { palms } from './horizon'
import { regalia } from './ages'
import { harbourLife } from './life'
import type { State } from '../sim/harbour'
import * as T from 'three'
import { townBuilding } from './town'
import { skiff as craft } from './industry'
import { longship, rowboat } from './ships'
import { forest, land, meadow } from './land'
import { ducks } from './birds'
import { wharf } from './wharf'
import { gradient, shadow, dice } from './craft'
import { settings as cfg } from '../data/harbour'

export function village(art:Civilisation['art']) {
  const scene = new T.Group()
  scene.rotation.y = cfg.camera.angle
  const world = new T.Group()
  scene.add(world)
  world.position.set(homeX(), 0, homeZ())
  const style = architecture(art.architecture)
  const { front, back, recess, turn } = villages[style]
  const bank = land()
  if (deltaMap)
    bank.traverse((m) => {
      if (m instanceof T.Mesh && m.material.color) m.material.color.setHex(0xffcc89)
    })
  world.add(bank, deltaMap ? palms() : forest(japanMap || landscape?.tree==='cedar'), meadow(), wharf(style))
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
  ) {
    const h = townBuilding(art, kind, seed, false)
    h.position.set(x, 0.746, z)
    h.rotation.y = yaw
    h.scale.multiplyScalar(scale)
    h.updateMatrix()
    for (const p of (h.userData.smoke??[]) as T.Vector3[]) smokePoints.push(p.clone().applyMatrix4(h.matrix))
    const s = shadow(7 * scale, 6.6 * scale, 0.88)
    s.position.set(x, 0.812, z)
    const root = new T.Group()
    root.position.copy(h.position)
    root.rotation.y = yaw
    h.position.set(0, 0, 0)
    h.rotation.y = 0
    root.add(h)
    world.add(root, s)
    tiers.push(regalia(root, h, kind === 'hall' ? 1.68 : 1))
  }
  house('hall', 2, 3.54, -5.51, -0.08)
  // Deposits along the shore replace an entire frontage, including its shadow.
  const occupied = (x: number) => port.deposits.some(([u]) => Math.abs(u - x) < 3)
  if (!occupied(-9)) house(front[0], 3, -9.05, -4.7 - recess * .55, turn * .65)
  if (!occupied(-4.5)) house(front[1], 1, -3.65, -4.8 - recess, turn, 1.03)
  if (!occupied(9.5)) house(front[2], 2, 9.43, -4.8 - recess * .45, -turn, 1.05)
  house(back[0], 2, -6.3, -8.65 - recess, -turn)
  house(back[1], 3, -1.27, -9.48, turn)
  house(back[2], 3, 9.44, -8.65 - recess, -turn)
  if (style === 'timber') house('tower', 5, -11.68, -2.16, 0.22)
  const ship = longship(art.ships)
  ship.position.set(-4.55, 0, 4.52)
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
  skiff.position.set(port.west ? port.west[0] - 2.25 : -9.5, 0, port.west ? port.west[1] + .7 : 2.1)
  skiff.rotation.y = 1.69
  const { family, swim } = ducks(art.villagers)
  world.add(ship, boat, skiff, family)
  const life = harbourLife(world, boat, family,art.villagers)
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
    const projectedX = Math.cos(scene.rotation.y) * queenX + Math.sin(scene.rotation.y) * queenZ
    const projectedY = -Math.sin(scene.rotation.y) * queenX + Math.cos(scene.rotation.y) * queenZ
    const edge = Math.max(Math.abs(projectedX + 6.05) - 2.89, projectedY - 1.6)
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
