import { bedsFor, decorate } from './gardens'
import { grow, inSight } from './garden-plan'
import { furnish } from './fittings'
import {courtFor} from '../i18n/registry'
import { airfield, runwayLights } from './airfields'
import { readingRoof } from './reading-room'
import { presswork } from './newCourts'
import { upfall } from './newCourts'
import { dandelion } from './newCourts'
import { villages } from '../data/villages'
import { nativeTree } from './landscapes'
import { cherry } from './japan'
import { pagoda } from './china'
import { gothic } from './france'
import { reef } from './atlantis'
import { marble } from './greece'
import { turquoise } from './persia'
import { bark as longhouse } from './woodland'
import { snowhouse } from './arctic'
import { kremlin } from './rus'
import { kasbah } from './morocco'
import { arenaFort } from './amazons'
import { terraceHouse } from './andes'
import { banco } from './mali'
import { haveli } from './india'
import { terrace } from './mexicana'
import { architecture, missingArchitecture, type Architecture } from '../data/architecture'
import { homeX, homeZ } from '../data/realm'
import {palm} from './wilds'
import {deltaMap} from '../sim/terrain'
import { keep } from './japan'
import { courtyard, monument } from './horizon'
import { active } from '../sim/dynasty'
import { dynasty } from '../data/dynasty'
import { collapse } from './guilds'
import { collapseFx } from './effects'
import { regalia, scars, volleys } from './ages'
import { harbourFacing } from '../sim/ports'
import { cell } from '../sim/terrain'
import { standard, skiff } from './industry'
import { berths, boat, campaign } from '../data/expansion'
import { fjordSite } from './ravenfjord'
import * as T from 'three'
import { sources, plans, type Plan } from '../data/settlement'
import { settings as cfg, type Point } from '../data/harbour'
import type { State } from '../sim/harbour'
import { complete, placement, type Site } from '../sim/settlement'
import { Batch, shadow, vec, dice, tint, type V } from './craft'
import { elevation, spruce, shore } from './land'
import { timberPile } from './market'
import { building } from './buildings'

const { sin, cos, PI } = Math
const bark = 0x663b25,
  wood = 0xb47c43,
  gold = 0xf6be61,
  rope = 0xd8ad6b
const sides = [-1, 1]
const ground = 0.779
function fence(b: Batch, x: number, z: number, length: number, angle = 0) {
  const pt = (d: number, h: number): V => [x + cos(angle) * d, h, z + sin(angle) * d]
  const n = Math.ceil(length / 1.26)
  for (let i = 0; i <= n; i++) {
    const u = (i * length) / n
    b.rod(pt(u, -0.1), pt(u, 0.64 + 0.03 * cos(i * 24)), 0.067, bark, 0.06, 6)
    for (const dy of [0.48, 0.52]) b.rod(pt(u, dy), pt(u, dy + 0.025), 0.073, rope)
    if (i === n) continue
    for (const h of [0.2, 0.46])
      b.rod(pt(u - 0.09, h), pt(u + length / n + 0.095, h + 0.06 * cos(i)), 0.049, wood, 0.043, 5)
  }
}
function wildflowers() {
  const b = new Batch(),
    r = dice(109)
  const vertices: number[] = [],
    colours: number[] = []
  for (let i = 0; i < 1480; i++) {
    const x = r(10.9, 30),
      z = r(-16, 4)
    if (z > shore(x) - 0.3) continue
    const verge = z > -0.77 || z < -13.5 || x > 27.5 || x < 11.75
    if (
      !verge &&
      (Math.abs(z + 1.5) < 0.6 ||
        Math.abs(x - 12) < 0.46 ||
        Math.abs(z + 7) < 0.38 ||
        Math.abs(x - 16.5) < 0.4)
    )
      continue
    const y = elevation(x, z)
    if (i % 5 === 0) b.rock([x, y - 0.02, z], [0.12, 0.07, 0.1], tint(0xa99972, r(0.6, 1.3)))
    const h = verge ? r(0.21, 0.53) : r(0.06, 0.22)
    const colour = tint(i % 2 ? 0xa9b54b : 0x96a63b, r(0.7, 1.26))
    for (let j = 0; j < 8; j++) {
      const u = x + r(-0.15, 0.15),
        v = z + r(-0.13, 0.13)
      const point: V = [u + r(-0.09, 0.1), y + h * r(0.7, 1.13), v + r(-0.06, 0.1)]
      vertices.push(u - 0.029, y - 0.05, v, u + 0.029, y - 0.05, v, ...point)
      colours.push(...tint(colour, 0.22).toArray(), ...tint(colour, 0.26).toArray(), ...colour.toArray())
      if (j < 3 && i % (verge ? 4 : 9) === 0)
        b.rock(point, [0.052, 0.046, 0.054], i % 3 ? 0xffdda3 : 0xdc987b)
    }
    if (verge && i % 5 === 1) {
      for (let j = 0; j < 5; j++)
        b.rock(
          [x + 0.03 * j, y + h * (0.6 + j * 0.2), z],
          [0.087 - j * 0.009, 0.09, 0.066],
          tint(0xaa8fb8, r(0.5, 1.3)),
        )
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colours, 3))
  geo.computeVertexNormals()
  b.add(geo, 0xffffff)
  return b.mesh(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), false)
}
export function field(mill: boolean, crop: Village['crop'] = 'wheat') {
  const rice = crop === 'rice'
  const root = new T.Group(),
    b = new Batch(),
    r = dice(154)
  b.box([0, 0, 0], [3.1, 0.18, 3.04], rice ? 0x5d9c99 : 0x775332, [0, 0, 0], 0.07)
  for (let row = 0; row < 8; row++) {
    const x = (row - 3.5) * 0.378
    const lift = crop === 'terraces' ? Math.floor(row / 2) * .19 : 0
    if (lift) b.box([x, lift / 2, 0], [.38, lift, 3], 0x957554)
    if (!rice) b.rock([x, lift + 0.052, 0], [0.27, 0.116, 1.83], tint(0x986135, r(0.7, 1.09)))
    for (let j = 0; j < 36; j++) {
      const u = x + r(-0.136, 0.136),
        v = r(-1.37, 1.39)
      if ((mill && u < 0.44 && v < 0.46) || (u > 0.62 && v > 0.88)) continue
      const h = lift + (crop === 'maize' ? .38 : 0) + r(0.43, 0.69) + 0.091 * sin(x * 3 + v * 1.6)
      const ear: V = [u + 0.07, h, v - 0.02]
      if (crop === 'maize') {
        const d = j % 2 ? .16 : -.16
        b.rod([u, h - .47, v], [u + d, h - .12, v], .069, 0x72a13b, .008, 4)
      }
      b.rod([u, lift + 0.09, v], ear, 0.022, tint(rice || crop === 'maize' ? 0x739c39 : 0xd1a142, r(0.72, 1.26)), 0.014, 4)
      b.rock(
        ear,
        [0.059, 0.147, 0.048],
        tint(rice ? 0xbccd59 : j % 3 ? 0xffc54c : 0xe29026, r(0.73, 1.29)),
        [0.1, 0.1, -0.24],
      )
    }
  }
  for (const z of [-1.52, 1.52]) fence(b, -1.55, z, z < 0 ? 3.1 : 1.55)
  fence(b, -1.55, -1.52, 3.04, PI / 2)
  for (let i = 0; i < 3; i++) {
    const x = 0.84 + i * 0.24,
      z = 1.1 + 0.15 * sin(i * 2)
    b.rod([x, 0.11, z], [x, 0.68, z], 0.23, i === 1 ? 0xffdf8d : 0xf0af42, 0.143)
    b.rod([x, 0.33, z], [x, 0.39, z], 0.207, bark, 0.185)
    for (let j = 0; j < 9; j++)
      b.rock(
        [x + cos(j * 0.69) * 0.12, 0.67 + sin(j) * 0.07, z + sin(j * 0.69) * 0.12],
        [0.062, 0.14, 0.053],
        j % 2 ? 0xe69935 : 0xffcb61,
      )
  }
  if (mill) {
    const shed = building('house', 2)
    shed.position.set(-0.5, 0.13, -0.56)
    shed.scale.setScalar(0.618)
    root.add(shed)
    b.rod([-0.5, 1.69, 0.47], [-0.5, 1.69, 0.82], 0.138, bark)
    const rotor = new Batch()
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2
      const at = (u: number, v: number, z = 0): V => [cos(a) * u - sin(a) * v, sin(a) * u + cos(a) * v, z]
      rotor.rod(at(0, 0), at(1.34, 0), 0.044, wood, 0.036)
      for (let j = 0; j < 7; j++) {
        const d = 0.39 + j * 0.143
        rotor.box(at(d, 0.155, -0.016), [0.14, 0.337, 0.043], j === 5 ? 0xaa4835 : 0xffe6ac, [0, 0, a])
        if (j % 2 === 0) rotor.rod(at(d, 0), at(d, 0.366), 0.018, bark)
      }
    }
    rotor.rod([0, 0, -0.07], [0, 0, 0.12], 0.156, bark)
    rotor.rod([0, 0, 0.12], [0, 0, 0.17], 0.11, gold)
    const sails = rotor.mesh()
    sails.name = 'sails'
    sails.position.set(-0.5, 1.69, 0.84)
    root.add(sails)
  }
  root.add(b.mesh())
  return root
}
type Village = (typeof villages)[Architecture]
function grove(species: Village['tree'] = 'native') {
  const root = new T.Group(),
    b = new Batch()
  for (const [x, z, height] of [
    [-0.77, -0.88, 3.7],
    [0.42, -0.35, 4.35],
    [1.14, -1.1, 2.77],
    [-0.88, 0.25, 2.7],
    [1.11, 0.49, 2.32],
  ] as const) {
    const seed = Math.round(height * 9)
    const blossom = species === 'cherry' && z < -.7
    const tree = blossom ? cherry()
      : species === 'cherry' ? nativeTree('cedar', seed)
      : species === 'palm' || (species === 'native' && deltaMap) ? palm()
      : species === 'native' ? spruce(seed) : nativeTree(species, seed)
    tree.scale.setScalar(blossom ? height * .21 : height)
    tree.position.set(x, -0.03, z)
    root.add(tree)
  }
  const logs = timberPile()
  logs.position.set(-0.45, 0, 1.08)
  root.add(logs)
  for (const x of [0.56, 1.04]) {
    b.rod([x, -0.05, 1.16], [x, 0.27, 1.16], 0.24, bark, 0.19)
    b.rod([x, 0.27, 1.16], [x, 0.282, 1.16], 0.17, 0xe9ae62)
    b.rod([x, 0.282, 1.16], [x, 0.284, 1.16], 0.106, 0xc58245)
  }
  root.add(b.mesh())
  return root
}
function mine(stone = 0x53616b) {
  const b = new Batch(),
    r = dice(517)
  for (let i = 0; i < 64; i++) {
    const x = r(-1.35, 1.35),
      z = r(-1.29, 1.36),
      size = r(0.29, 0.57)
    const h = (1.74 - Math.hypot(x, z)) * 0.9
    b.rock(
      [x, 0.02, z],
      [size, Math.max(0.2, h + size - 0.25), size],
      tint(i % 2 ? stone : 0x807d77, r(0.63, 1.16)),
      [0.14, i, 0.18],
    )
  }
  for (let i = 0; i < 31; i++) {
    const a = 2.4 * i
    const x = cos(a) * r(0.7, 1.41),
      z = sin(a) * r(0.63, 1.44)
    const y = 1.57 - Math.hypot(x, z) * 0.77
    b.rock([x, y, z], [0.16, 0.36, 0.172], tint(i % 3 ? 0x91c5c6 : 0xd9c38b, r(0.71, 1.25)), [
      sin(a) * 0.6,
      i,
      -cos(a) * 0.66,
    ])
  }
  fence(b, -1.4, -1.54, 2.86)
  const root = new T.Group()
  root.add(b.mesh())
  return root
}
export function scaffold() {
  const b = new Batch()
  b.box([0, 0, 0], [3.35, 0.17, 3.28], 0x8e6940)
  for (const s of sides) {
    for (const t of sides) {
      const x = s * 1.59,
        z = t * 1.57
      b.rod([x, 0, z], [x, 2.21, z], 0.062, bark)
      for (let j = 0; j < 3; j++) b.rod([x, 1.74 + j * 0.052, z], [x, 1.78 + j * 0.052, z], 0.079, rope)
      b.rod([x, 0.38, z], [x, 1.81, -z], 0.051, wood)
    }
    b.rod([-1.72, 1.81, s * 1.57], [1.72, 1.81, s * 1.57], 0.063, wood)
    for (let j = 0; j < 2; j++)
      b.box([s * (1.55 - j * 0.15), 1.43, 0], [0.144, 0.083, 3.53], j ? wood : 0xd7a060)
    b.rod([0.6 + s * 0.22, 0, 1.88], [0.6 + s * 0.22, 2.15, 1.51], 0.036, bark)
  }
  for (let i = 0; i < 8; i++)
    b.rod([0.37, 0.23 + i * 0.237, 1.84 - i * 0.04], [0.83, 0.23 + i * 0.237, 1.84 - i * 0.04], 0.028, wood)
  return b.mesh()
}

function plotRing() {
  const g = new T.PlaneGeometry(3.96, 3.96)
  const mat = new T.MeshBasicMaterial({ transparent: true, opacity: 0.26, depthWrite: false })
  const base = new T.Mesh(g, mat)
  base.rotation.x = -PI / 2
  const lines = new T.LineSegments(new T.EdgesGeometry(g), new T.LineBasicMaterial({ color: 0xfff1ac }))
  base.add(lines)
  return base
}
export function newSite(model: T.Group, frame: T.Mesh, flag: T.Mesh, ship: T.Group) {
  const base = new T.Group()
  const shade = shadow(5.5, 5.6, 0.8)
  shade.position.y = 0.045
  const edge = plotRing()
  edge.position.y = 0.068
  edge.material.color.setHex(0x916d49)
  edge.material.opacity = 0.06
  edge.children[0]!.visible = false
  base.add(edge)
  const beams = frame.clone()
  const building = model.clone()
  const garden=building.getObjectByName('court-ground')
  if (garden) garden.visible = false
  const runway = runwayLights(building)
  base.add(building, shade, beams)
  const flags = sides.map((s) => {
    const banner = flag.clone()
    banner.position.set(s * 1.63, 0, -1.23)
    banner.scale.x = -s
    base.add(banner)
    return banner
  })
  const boats: T.Group[] = []
  const sails = building.getObjectByName('sails')
  const sigil = building.getObjectByName('sigil')
  const cut = new T.Plane(vec(0, -1, 0), 0)
  const masks: T.Material[] = []
  building.traverse((obj) => {
    if (obj instanceof T.Mesh) {
      const mat: T.Material = obj.material.clone()
      mat.clippingPlanes = [cut]
      mat.clipShadows = true
      masks.push(mat)
      obj.material = mat
    }
  })
  const evolve = regalia(base, building),
    damage = scars(base)
  function update(site: Site, t: number, age: number, tick: number, seen = true) {
    evolve(complete(site) ? age : 0, t, site.level)
    damage(site, t)
    if (site.kind === 'obelisk') {
      const cap = building.getObjectByName('radiance')
      if (cap) {
        cap.visible = active(site)
        cap.scale.setScalar(1.43 + 0.23 * sin(t * 3))
      }
    }
    base.position.set(site.x, ground, site.z)
    base.rotation.y = (site.facing ?? 0) * PI / 2
    const finished = complete(site)
    runway?.(finished ? site.level ?? 1 : 0, t)
    if (garden && seen) {
      garden.visible = finished
      if (finished) decorate(garden, grow(tick, site.rooted), site.level ?? 1)
    }
    beams.visible = !finished
    flags.forEach((f, i) => (f.visible = (site.level ?? 1) > i + 1))
    site.fleet?.trips.forEach((time, i) => {
      let vessel = boats[i]
      if (!vessel) {
        vessel = ship.clone()
        vessel.scale.setScalar(0.81)
        boats.push(vessel)
        base.add(vessel)
      }
      const a = (2 * PI * time) / (boat.trip * cfg.tick)
      vessel.position.set(
        (i - 1) * 1.75 + 0.76 * sin(a),
        -ground + 0.027 * sin(t * 3 + i),
        5.31 + 2.18 * (1 - cos(a)),
      )
      vessel.rotation.set(
        0.04 * sin(t * 1.9 + i),
        Math.atan2(2.18 * sin(a), -0.76 * cos(a)),
        0.03 * cos(t * 2.7 + i),
      )
    })
    cut.constant = finished
      ? 12
      : ground + 0.09 + ((sigil ? 4.7 : 3.03) * site.progress) / (plans[site.kind].seconds * cfg.tick)
    if (sigil) {
      sigil.visible = finished
      sigil.rotation.y = t * 0.55
      sigil.position.y = 4.46 + 0.12 * sin(t * 1.7)
    }
    if (sails) {
      sails.visible = finished
      sails.rotation.z = -t * 0.74
    }
  }
  function dispose() {
    base.removeFromParent()
    for (const material of masks) material.dispose()
    edge.geometry.dispose()
    edge.material.dispose()
    const outline = edge.children[0] as T.LineSegments<T.EdgesGeometry, T.LineBasicMaterial>
    outline.geometry.dispose()
    outline.material.dispose()
    shade.geometry.dispose()
    shade.material.dispose()
  }
  return {
    base,
    edge,
    update,
    dispose,
    fall: (t: number) => {
      cut.constant = Math.min(cut.constant, ground + 6 - 13 * t)
      building.rotation.z = t * t * 0.86
      if (t > 0.38) base.visible = false
    },
  }
}
export function settlement(style: Architecture, rival: boolean, books = true) {
    const keys = [
      'outpost',
      'obelisk',
      'library',
      'forge',
      'sanctum',
      'tower',
      'barracks',
      'house',
      'farm',
      'store',
      'mine',
      'yard',
      'harbour',
      'range',
      'workshop',
      'hall',
    ] as const
    function site(kind: (typeof keys)[number], i: number) {
      if (style === 'courtyard') return courtyard(kind === 'hall' ? 'annex' : kind, i)
      if (style === 'pagoda') return pagoda(kind, i, rival)
      if (style === 'gothic') return gothic(kind, i, rival)
      if (style === 'reef') return reef(kind, i, rival)
      if (style === 'marble') return marble(kind, i, rival)
      if (style === 'turquoise') return turquoise(kind, i, rival)
      if (style === 'bark') return longhouse(kind, i, rival)
      if (style === 'snowhouse') return snowhouse(kind, i, rival)
      if (style === 'kremlin') return kremlin(kind, i, rival)
      if (style === 'kasbah') return kasbah(kind, i, rival)
      if (style === 'arenaFort') return arenaFort(kind, i, rival)
      if (style === 'terraceHouse') return terraceHouse(kind, i, rival)
      if (style === 'dandelion') return dandelion(kind, i, rival)
      if (style === 'upfall') return upfall(kind, i, rival)
      if (style === 'presswork') return presswork(kind, i, rival)
      if (style === 'banco') return banco(kind, i, rival)
      if (style === 'haveli') return haveli(kind, i, rival)
      if (style === 'terrace') return terrace(kind, i, rival)
      if (style === 'keep') return kind === 'farm' ? field(false, 'rice') : keep(kind, i)
      if (style !== 'timber') return missingArchitecture(style)
      if (kind === 'farm') return field(true)
      if (kind === 'obelisk') return monument()
      return fjordSite(kind, rival)
    }
    const set = Object.fromEntries(keys.map((k, i) => [k, furnish(site(k,i),style,k,rival)])) as Record<
      (typeof keys)[number],
      T.Group
    >
    if (style === 'timber') {
      set.mine.scale.setScalar(0.62)
      set.yard.scale.setScalar(0.62)
    }
    set.hall.scale.setScalar(style === 'keep' || style === 'pagoda' || style === 'gothic' || style === 'reef' || style === 'marble' || style === 'turquoise' || style === 'bark' || style === 'snowhouse' || style === 'kremlin' || style === 'kasbah' || style === 'arenaFort' || style === 'terraceHouse' || style==='dandelion'||style==='upfall'||style==='presswork'||style === 'banco' || style === 'haveli' || style === 'terrace' ? 0.66 : 0.96)
    set.tower.scale.setScalar(0.91)
    if (books) readingRoof(set.library)
    return { ...set, hangar: furnish(airfield(style, rival),style,'hangar',rival) }
  }

export function homestead(world: T.Group, home: string, opponent: string) {
  const homeStyle = architecture(home)
  const rivalStyle = architecture(opponent)
  const horizon = homeStyle === 'courtyard'
  const root = new T.Group()
  const flowers = wildflowers()
  flowers.userData.meadowGrass = true
  flowers.position.set(homeX(), 0, homeZ())
  root.add(flowers)
  const fenceLine = new Batch()
  for (const [x, z, len, angle] of [
    [13.4, 0.34, 3, 0.04],
    [19.4, 0.74, 4, 0.18],
    [26.5, 0.94, 1.9, -1.24],
    [13, -14, 4, 0],
    [22, -14, 4.4, 0.03],
  ] as const)
    fence(fenceLine, x, z, len, angle)
  const rails = fenceLine.mesh()
  rails.position.set(homeX(), ground, homeZ())
  root.add(rails)
  const shots = volleys(world)
  const { tree, crop, stone } = villages[homeStyle]
  const local = { grain: field(false, crop), timber: grove(tree), ore: mine(stone) }
  const natural = { grain: field(false), timber: grove(), ore: mine() }
  const nodes: T.Group[] = []
  const models = settlement(homeStyle, false)
  const joint=new Map<number,typeof models>()
  function domestic(owner?:number){
    if(owner===undefined)return models
    const style=architecture(courtFor(owner).art.architecture)
    if(style===homeStyle)return models
    if(!joint.has(owner))joint.set(owner,settlement(style,false))
    return joint.get(owner)!
  }
  const enemy =
    homeStyle !== rivalStyle || homeStyle === 'pagoda' || homeStyle === 'gothic' || homeStyle === 'reef' || homeStyle === 'marble' || homeStyle === 'turquoise' || homeStyle === 'bark' || homeStyle === 'snowhouse' || homeStyle === 'kremlin' || homeStyle === 'kasbah' || homeStyle === 'arenaFort' || homeStyle === 'terraceHouse' || homeStyle==='dandelion'||homeStyle==='upfall'||homeStyle==='presswork'||homeStyle === 'banco' || homeStyle === 'haveli' || homeStyle === 'terrace'
      ? settlement(rivalStyle, true)
      : homeStyle === 'timber'
        ? {
            ...models,
            hangar: furnish(airfield(rivalStyle,true),rivalStyle,'hangar',true),
            barracks: furnish(fjordSite('barracks', true),rivalStyle,'barracks',true),
            outpost: furnish(fjordSite('outpost', true),rivalStyle,'outpost',true),
            hall: furnish(fjordSite('hall', true),rivalStyle,'hall',true),
          }
        : { ...models, hangar: furnish(airfield(rivalStyle,true),rivalStyle,'hangar',true) }
  const ghostMaterial = new T.MeshBasicMaterial({ transparent: true, opacity: 0.34, depthWrite: false })
  const ghost = new T.Group(),
    tile = plotRing()
  for (const [name, model] of Object.entries(models)) {
    const outline = model.clone()
    outline.name = name
    outline.traverse((obj) => {
      if (obj instanceof T.Mesh) {
        obj.material = ghostMaterial
        obj.castShadow = false
      }
    })
    ghost.add(outline)
  }
  const guides = new T.Group()
  guides.add(tile, ghost)
  const plots = berths.map((p) => {
    const ring = plotRing()
    ring.material.color.setHex(0x99fbe0)
    ring.position.set(p.x, ground + 0.093, p.z)
    guides.add(ring)
    return { p, ring }
  })
  root.add(guides)
  guides.visible = false
  const highlight = plotRing()
  highlight.material.color.setHex(0xf5c15b)
  highlight.material.opacity = 0.16
  root.add(highlight)
  world.add(root)
  const gardens = bedsFor(world, homeStyle, rivalStyle)
  const frame = scaffold(),
    flag = standard(),
    ship = skiff(homeStyle==='presswork'?'steelTugFish':homeStyle==='upfall'?'skyLensFish':homeStyle==='dandelion'?'lilypadFish':homeStyle==='pagoda'?'junkFish':homeStyle==='gothic'?'cogFish':homeStyle==='reef'?'nautilusFish':homeStyle==='marble'?'triremeFish':homeStyle==='turquoise'?'sambukFish':homeStyle==='bark'?'dugoutFish':homeStyle==='snowhouse'?'umiakFish':homeStyle==='kremlin'?'riverBargeFish':homeStyle==='kasbah'?'feluccaFish':homeStyle==='arenaFort'?'triremeRaceFish':homeStyle==='terraceHouse'?'reedRaftFish':homeStyle==='banco'?'riverPirogueFish':homeStyle==='haveli'?'dhowFish':homeStyle==='terrace'?'trap':homeStyle==='keep'?'fishing':horizon?'net':'trawler')
  const reach = new T.Mesh(
    new T.RingGeometry(0.992, 1, 96),
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.63,
      depthWrite: false,
      side: T.DoubleSide,
      color: 0xffe299,
    }),
  )
  reach.rotation.x = -Math.PI / 2
  root.add(reach)
  const falling = new Map<number, { start: number; update: (t: number) => void; group: T.Group }>()
  const builds = new Map<number, ReturnType<typeof newSite>>()
  function draw(
    state: State,
    t: number,
    selection: Point | undefined,
    plan?: Plan,
    p?: Point,
    groupIds: number[] = [],
  ) {
    gardens?.(state)
    shots(state)
    const chosen = state.sites.find((q) => q.x === selection?.x && q.z === selection.z)
    const centre = plan ? p : chosen
    const kind = plan ?? chosen?.kind
    reach.visible = !!centre && (kind === 'obelisk' || kind === 'mine' || kind === 'yard' || kind === 'tower')
    if (centre && reach.visible) {
      reach.position.set(centre.x, ground + 0.12, centre.z)
      reach.scale.setScalar(
        kind === 'obelisk'
          ? dynasty.radius
          : kind === 'tower'
            ? campaign.range + (plan ? 1 : (chosen?.level ?? 1))
            : campaign.radius,
      )
    }
    state.nodes.forEach((p, i) => {
      let model = nodes[i]
      if (!model) {
        const home = sources.some(q => q.x === p.x && q.z === p.z)
        model = home ? local[p.kind] : natural[p.kind].clone()
        nodes.push(model)
        model.position.set(p.x, ground, p.z)
        root.add(model)
      }
      model.visible = !!state.chart[cell(p)]
      model.scale.y = p.amount ? 1 : 0.13
      // A grove being felled shivers with every stroke of the axe.
      const felled =
        p.kind === 'timber' &&
        p.amount > 0 &&
        state.workers.some(
          (w) =>
            !w.aboard &&
            !w.path.length &&
            w.job.type === 'gather' &&
            w.job.target.x === p.x &&
            w.job.target.z === p.z,
        )
      model.rotation.z = felled ? 0.035 * Math.max(0, sin(t * 7.5 + i)) : 0
    })
    guides.visible = !!plan
    for (const { p, ring } of plots) ring.visible = plan === 'harbour' && !placement(state, p, plan)
    tile.visible = ghost.visible = !!p
    highlight.visible = !!selection && !plan
    if (selection) highlight.position.set(selection.x, ground + 0.073, selection.z)
    if (plan && p) {
      const invalid = placement(state, p, plan)
      const tint = invalid ? 0xff6244 : 0x63ffe1
      ghostMaterial.color.setHex(tint)
      tile.material.color.setHex(tint)
      ghost.children.forEach((c) => (c.visible = c.name === plan))
      ghost.position.set(p.x, ground, p.z)
      ghost.rotation.y = plan === 'harbour' ? (harbourFacing(p, state.sites) ?? 0) * PI / 2 : 0
      tile.position.set(p.x, ground + 0.088, p.z)
    }
    const lots = [...state.sites, ...state.war.town.sites.map((s) => ({ ...s, id: -s.id }))]
    for (const [id, instance] of builds) {
      if (lots.some((v) => v.id === id)) {
        // A rival can fund a replacement at the same address during collapse.
        // Leave the new building an upright model and a fresh planting clock.
        const effect = falling.get(id)
        if (effect) {
          effect.group.removeFromParent()
          falling.delete(id)
          instance.dispose()
          builds.delete(id)
        }
        continue
      }
      if (!falling.has(id)) {
        const group = new T.Group()
        group.position.copy(instance.base.position)
        root.add(group)
        falling.set(id, { start: t, group, update: collapse(group, id) })
        collapseFx(instance.base.position.x, instance.base.position.z)
      }
      const effect = falling.get(id)!,
        elapsed = t - effect.start
      instance.fall(elapsed)
      effect.update(elapsed)
      if (elapsed < 2) continue
      effect.group.removeFromParent()
      falling.delete(id)
      instance.dispose()
      builds.delete(id)
    }
    for (const site of lots) {
      let instance = builds.get(site.id)
      if (!instance) {
        instance = newSite(site.id < 0 ? enemy[site.kind] : domestic(site.court)[site.kind], frame, flag, ship)
        root.add(instance.base)
        builds.set(site.id, instance)
      }
      const selected = groupIds.includes(site.id)
      instance.edge.children[0]!.visible = selected || !!plan
      instance.edge.material.opacity = selected ? 0.28 : 0.06
      instance.edge.material.color.setHex(selected ? 0xffcd6b : 0x916d49)
      instance.update(site, t, site.id < 0 ? state.war.town.era : state.court.era, state.tick, site.id >= 0 || inSight(state, site))
    }
  }
  return draw
}
