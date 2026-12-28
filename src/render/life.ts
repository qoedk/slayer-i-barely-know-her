import { newCourt } from './newCourts'
import { harbourPet } from './critters'
import { mooring } from '../data/waterfront'
import { port, seat } from '../sim/terrain'
import { workforce } from './workforce'
import { economy } from '../data/settlement'
import type { State } from '../sim/harbour'
import { crowd } from './folk/batching'
import * as T from 'three'
import { settings } from '../data/harbour'
import { day, locals, shifts } from '../data/life'
import { routine, fishingSeconds } from '../sim/life'
import { type Neighbour } from '../i18n/town'
import { makeVillager } from './villagers'
import { makeCat, makeChicken, makeRaven, makeGoose } from './animals'
import { washingLine, marketStand, timberPile } from './market'
import { fishing } from './angling'
import { Batch, shadow, vec } from './craft'

const { sin, cos, atan2, PI } = Math
const smooth = T.MathUtils.smoothstep

function guestList() {
  const b = new Batch()
  for (const x of [0.66, 1.8]) {
    b.rod([x, 0, 0], [x, 0.052, 0], 0.125, 0x765238, 0.081)
    b.rod([x, 0.05, 0], [x, 0.49, 0], 0.027, 0xeab458, 0.035)
    b.ball([x, 0.5, 0], [0.072, 0.072, 0.072], 0xffce73)
  }
  b.rope(
    [
      [0.66, 0.431, 0],
      [1, 0.28, 0.05],
      [1.24, 0.249, 0.075],
      [1.58, 0.308, 0.038],
      [1.8, 0.431, 0],
    ],
    0.042,
    0xa12a37,
  )
  return b.mesh()
}

function jewels() {
  const b = new Batch()
  b.rod([0, 0, 0], [0, 0.032, 0], 0.109, 0xffcb71)
  b.ball([0, 0.034, 0], [0.078, 0.063, 0.078], 0xf5871e)
  b.ball([-0.022, 0.09, 0.032], [0.019, 0.012, 0.02], 0xfff6bd)
  return b.mesh()
}

function pets(group: T.Group,fabric:string) {
  const cat = newCourt(fabric)?harbourPet(fabric,0):makeCat(),
    goose = newCourt(fabric)?harbourPet(fabric,1):makeGoose(),
    hen = newCourt(fabric)?harbourPet(fabric,2):makeChicken(20),
    raven = newCourt(fabric)?harbourPet(fabric,3):makeRaven()
  const brooch = jewels(),
    rope = guestList()
  const berth = mooring(port)
  cat.root.position.set(berth.crates, day.cat[1], berth.end - 1.32)
  cat.root.rotation.y = 0.6
  goose.root.position.set(berth.x + berth.width / 2 - .78, settings.height, Math.min(4.14, berth.barrelZ - 1.56))
  goose.root.rotation.y = 0.27
  rope.position.set(berth.x + berth.width / 2 - 2.1, settings.height, goose.root.position.z - .31)
  group.add(cat.root, goose.root, hen.root, raven.root, brooch, rope)
  const perch = port.deposits.some(([x]) => x === -4.5) ? vec(-1.35, 2.3, -3.08) : vec(-3.42, 4.2, -3.66),
    loot = vec(berth.barrels - .03, 1.6, berth.barrelZ - .03)
  for (const bird of [goose, hen]) {
    const shade = shadow(0.79, 0.66, 0.68)
    shade.position.y = 0.008
    bird.root.add(shade)
  }
  function animate(t: number, near: boolean, react: (n: Neighbour) => boolean) {
    cat.animate(t, react('cat') || t % 17 > 15)
    goose.animate(t, react('goose') || near || t % 12 > 11)
    const chase = t % 9.8
    const p = smooth(chase, 0, 2.4) - smooth(chase, 4.1, 7.3)
    hen.root.position.set(7.43 + p * 2.35, 0.793, -1.92 + 0.19 * cos(p * 4))
    hen.root.rotation.y = (chase > 3 && chase < 8.5 ? -1 : 1) * 1.45 + 0.12 * sin(5 * t)
    hen.animate(t, react('hen') || (p > 0 && p < 1))
    // The raven nicks the brooch, hides it on the ridge, then sheepishly returns it.
    const { period, down, take, hide, return: back } = day.theft
    const u = t % period
    const distance =
      smooth(u, 0, down) -
      smooth(u, take, hide) +
      smooth(u, back, back + 2.6) -
      smooth(u, back + 2.84, period)
    const carrying = (u >= take && u < hide) || (u >= back && u < back + 2.6)
    const flying = distance > 0 && distance < 1
    raven.root.position.lerpVectors(perch, loot, distance)
    raven.root.position.y += 2.66 * sin(distance * PI)
    raven.root.position.x += 1.75 * sin(distance * PI) * (carrying ? -1 : 1)
    raven.root.rotation.y =
      distance === 0 ? 0.73 : distance === 1 ? 0.03 : u < down || (u >= back && u < back + 2.6) ? 0.46 : -2.68
    raven.animate(t, flying || react('raven'), carrying)
    brooch.visible = !carrying
    brooch.position.copy(u >= hide && u < back ? perch : loot)
    brooch.position.z += 0.17
  }
  return { cat, goose, hen, raven, animate }
}

export function harbourLife(world: T.Group, boat: T.Group, ducks: T.Group, fabric = 'wool', style = '') {
  const group = new T.Group()
  world.add(group)
  const hits = new Map<Neighbour, { object: T.Object3D; radius: number; h: number }>()
  function point(name: Neighbour, object: T.Object3D, radius: number, h: number) {
    hits.set(name, { object, radius, h })
  }
  const fish = fishing(boat,fabric,style)
  group.add(fish.root)
  point('haldis', fish.haldis, 0.41, 0.62)
  point('float', fish.hook, 0.25, 0.08)
  point('ducks', ducks.children[0]!, 0.31, 0.25)
  const animals = pets(group,fabric)
  point('goose', animals.goose.root, 0.31, 0.43)
  point('hen', animals.hen.root, 0.27, 0.25)
  point('cat', animals.cat.root, 0.36, 0.19)
  point('raven', animals.raven.root, 0.29, 0.26)
  const laundry = washingLine()
  laundry.root.position.set(-5.84, 0.77, -3.01)
  if (seat.hall.x > 0 && !port.deposits.some(([x]) => x === -4.5)) group.add(laundry.root)
  for (const kind of ['bread', 'fish'] as const) {
    const stand = marketStand(kind)
    const [x, z] = day.market[kind]
    stand.position.set(x, 0.76, z)
    stand.rotation.y = kind === 'fish' ? -0.11 : 0.17
    group.add(stand)
    point(kind, stand, 0.82, 0.87)
  }
  const logs = timberPile()
  logs.position.set(mooring(port).logs, settings.height, 1.69)
  logs.scale.setScalar(0.91)
  group.add(logs)
  point('timber', logs, 0.48, 0.33)
  const folks = locals.map((name) => {
    const { role, seed } = shifts[name]
    const person = makeVillager(role, seed, economy.workers.includes(name),fabric,false,style)
    const shade = shadow(0.84, 0.72, 0.72)
    shade.position.y = 0.015
    person.root.add(shade)
    group.add(person.root)
    point(name, person.root, 0.36, role === 'child' ? 0.42 : 0.68)
    return person
  })
  const drawCrowd = crowd(world, [
    ...folks.map((p) => p.root),
    fish.haldis,
    animals.cat.root,
    animals.raven.root,
    animals.hen.root,
    animals.goose.root,
  ])
  const crew = workforce(world, folks,fabric,style)
  const responses = new Map<Neighbour, number>()
  let previous = -1,
    clock = 0
  function react(name: Neighbour) {
    return clock < (responses.get(name) ?? 0)
  }
  function greet(name: Neighbour) {
    responses.set(name, clock + day.greet)
  }
  function animate(t: number, queenX: number, queenZ: number, state: State, selected: number[]) {
    const dt = t - previous
    previous = clock = t
    const blend = 1 - Math.exp(-11 * dt)
    animals.animate(t, Math.hypot(queenX - animals.goose.root.position.x, queenZ - animals.goose.root.position.z) < day.greetRange, react)
    laundry.animate(t)
    for (const [index, person] of folks.entries()) {
      const name = locals[index]!
      if (state.workers.some((w) => w.resident === name && w.job.type !== 'home')) continue
      const { x: localX, z, phase, leg } = routine(index, t * settings.tick)
      const x = name === 'magda' ? localX + (port.fish[0] - settings.deck[2][0]) * smooth(z, -1.95, -.8) : localX
      let action = leg.gesture
      const gap = Math.hypot(x - queenX, z - queenZ)
      const meeting = gap < day.greetRange
      const wave = (react(name) || meeting) && action !== 'carry' && action !== 'walk'
      const face = wave
        ? meeting
          ? atan2(queenX - x, queenZ - z)
          : 0.48
        : (leg.facing ?? atan2(leg.dx, leg.dz))
      const diff = face - person.root.rotation.y
      person.root.rotation.y += atan2(sin(diff), cos(diff)) * blend
      // Leave the middle of the path to the queen. All offsets are decorative.
      const room = 1 - smooth(gap, 0.15, 1.43)
      const pier = z > -0.7
      const side = name === 'magda' ? -1 : x < port.royal[0] ? -1 : 1
      const stepAside = pier ? side * room * (name === 'tor' ? 0.16 : 0.38) : 0
      const verge = pier ? 0 : room * (z < -1.5 ? -0.4 : 0.42)
      person.root.position.set(x + stepAside, 0.781 + 0.05 * smooth(z, -0.95, -0.41), z + verge)
      if (wave) action = 'wave'
      person.animate(t, action, phase)
    }
    crew.animate(state, selected, t, blend)
    fish.animate(
      t,
      t % fishingSeconds,
      state.village,
      react('haldis'),
      folks[locals.indexOf('magda')]!.leftHand,
    )
    drawCrowd()
  }
  const centre = new T.Vector3()
  function project(name: Neighbour, camera: T.Camera) {
    const item = hits.get(name)
    if (!item || !item.object.visible) return
    item.object.getWorldPosition(centre)
    centre.y += item.h
    centre.project(camera)
    return { x: ((1 + centre.x) * innerWidth) / 2, y: ((1 - centre.y) * innerHeight) / 2 }
  }
  function pick(x: number, y: number, camera: T.OrthographicCamera) {
    let best = 1,
      selected: Neighbour | undefined
    const unit = innerHeight / (2 * camera.top)
    for (const [name, item] of hits) {
      const p = project(name, camera)
      if (!p) continue
      const w = Math.max(item.radius * unit, 12)
      const h = Math.max(item.h * unit * 0.95, w * 0.84)
      const delta = ((p.x - x) / w) ** 2 + ((p.y - y) / h) ** 2
      if (delta < best) {
        best = delta
        selected = name
      }
    }
    return selected
  }
  return { animate, greet, pick, project, crew }
}
