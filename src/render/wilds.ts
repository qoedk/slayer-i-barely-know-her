import { wideView } from '../data/graphics'
import { registerTufts } from './garden-grass'
import { homeX, homeZ } from '../data/realm'
import * as T from 'three'
import { campaign } from '../data/expansion'
import { settings, type Point } from '../data/harbour'
import { delta, region as r, posts, caches } from '../data/realm'
import type { State } from '../sim/harbour'
import {crane} from '../data/crane'
import {bamboo,driftingPetals,strait} from './crane'
import {keep,cherry} from './japan'
import { lotus, localKeep, seaMist, sentryStone } from './landscapes'
import { fordDepth, storyCrossing, centre, scattered, landscape, summit, japanMap,channelDistance,deltaMap, riverDistance, atlas, cell, cols, road, hash } from '../sim/terrain'
import { Batch, shadow, dice, tint, type V } from './craft'
import { elevation, spruce, texture } from './land'
import { building } from './buildings'
import { crowd } from './folk/batching'
import { makeVillager } from './villagers'

const { sin, cos } = Math
const clamp = T.MathUtils.clamp
function inHarbour(x: number, z: number) {
  return x >= homeX() - 15 && x <= homeX() + 29 && z >= homeZ() - 18 && z <= homeZ() + 12
}
export function landscapeHeight(x: number, z: number) {
  if (scattered && inHarbour(x,z)) return elevation(x - homeX(), z - homeZ())
  if (!scattered && x <= 29 && z >= homeZ() - 18) return elevation(x, z - homeZ())
  const i = cell({ x, z })
  if (x < r.west || z < r.north || x > r.east || z > r.south) return -1
  const dirt = 0.76 + 0.027 * sin(x * 3 + z) + 0.018 * cos(z * 4)
  // A half-metre strip outside the detailed pier still rounds to the last
  // village cell. That cell is submerged at the southern edge. Treating it
  // as generic ground leaves a bright grass line right across the bay.
  if (atlas[i] === 'sea' || (atlas[i] === 'road' && storyCrossing(centre(i).x,centre(i).z)) || fordDepth(x, z) > 0 || (scattered && atlas[i] === 'village' && z > homeZ()+12)) return -1
  if(japanMap){
    if(crane.bridges.some(p=>Math.abs(p.x-x)<5.4&&Math.abs(p.z-z)<3.05))return -1
    if(atlas[i]==='ridge'){
      const d=Math.hypot(x-crane.peak.x,z-crane.peak.z)
      if(d<crane.peak.radius)return 1.55+(.65+.09*sin(x+z))*(crane.peak.radius-d)
    }
  }
  if (landscape && atlas[i] === 'ridge') {
    const h = summit(x,z) * landscape.height
    // Step the high mountains into ledges without raising the pass floors.
    return 1.28 + (landscape.tree === 'pine' ? Math.floor(h) : h) + hash(i,46) * .8
  }
  if (atlas[i] === 'ridge') return 1.41 + 1.6 * hash(i, 46)
  return dirt
}

// Build small independent pieces of landscape so the renderer can cull distant
// groves. Only the terrain near the player gets drawn into the water reflection.
export function palm() {
  const b = new Batch()
  for (let j = 0; j < 8; j++)
    b.rod([0, j * 0.1, 0], [0, j * 0.1 + 0.11, 0], 0.055, j % 2 ? 0x916135 : 0xae7844, 0.04, 6)
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4, h = i % 2 ? 0.92 : 1.03
    const tip: V = [cos(a) * 0.26, h, sin(a) * 0.26]
    const colour = i % 2 ? 0x427049 : 0x839641
    b.rod([0, 0.8, 0], tip, 0.026, colour, 0.082, 4)
    b.rod(tip, [cos(a) * 0.5, h - 0.22, sin(a) * 0.5], 0.082, colour, 0.004, 4)
  }
  return b.mesh()
}
export type Clearing = { at: Point; radius: number; height: number }
function terrain(world: T.Group, planted: boolean, clearing?: Clearing) {
  const detail = new T.Group(), distant = new T.Group()
  world.add(detail, distant)
  const base = texture()
  base.repeat.set(1, 1)
  const ground = new T.MeshStandardMaterial({ vertexColors: true, map: base })
  const spruceTree = deltaMap ? palm() : spruce(697)
  const japanese = japanMap || landscape?.tree==='cedar'
  const pads = landscape?.tree==='flame' ? lotus() : undefined
  const blossom=japanese?cherry():undefined
  blossom?.geometry.scale(.235,.235,.235)
  const reeds=japanese?bamboo():undefined
  const snow=new T.Color(0xfaf2f4),bank=new T.Color(0x398172)
  const stone = new T.DodecahedronGeometry(1)
  const plain = new T.MeshStandardMaterial({ roughness: 0.87 })
  const grass = new Batch()
  const rnd = dice(775)
  for (let i = 0; i < 31; i++) {
    const x = rnd(-0.4, 0.4),
      z = rnd(-0.35, 0.35),
      h = rnd(0.13, 0.38)
    grass.rod([x, -0.05, z], [x + 0.09, h, z], 0.044, tint(landscape?.tuft ?? 0xa6aa38, rnd(0.6, 1.3)), 0.004, 3)
    if (i % 8 === 0) grass.rock([x + 0.09, h, z], [0.06, 0.04, 0.06], landscape?.tree === 'kapok' ? 0xff7992 : i % 16 ? 0xffbe38 : 0xfff0cc)
  }
  const tuft = grass.mesh()
  const transform = new T.Object3D()
  type Stamp = [V, V, number, T.Color]
  function paint(geo: T.BufferGeometry, mat: T.Material, stamps: Stamp[], cast = true, soil?: T.Mesh) {
    // Keep every stamp, but let the camera and shadow frusta reject smaller patches.
    const groups = new Map<number, Stamp[]>()
    for (const stamp of stamps) {
      const [x, , z] = stamp[0]
      const key = Math.floor((x + 19) / 12) * 100 + Math.floor((z + 138) / 12)
      const group = groups.get(key)
      if (group) group.push(stamp)
      else groups.set(key, [stamp])
    }
    for (const group of groups.values()) {
      const batch = paintGroup(geo, mat, group, cast)
      if (soil) registerTufts(soil, batch)
    }
  }
  function paintGroup(geo: T.BufferGeometry, mat: T.Material, stamps: Stamp[], cast: boolean, parent = geo === stone ? detail : world) {
    const mesh = new T.InstancedMesh(geo, mat, stamps.length)
    mesh.castShadow = cast
    mesh.receiveShadow = true
    for (const [j, [p, scale, angle, color]] of stamps.entries()) {
      transform.position.set(...p)
      transform.rotation.y = angle
      transform.scale.set(...scale)
      transform.updateMatrix()
      mesh.setMatrixAt(j, transform.matrix)
      mesh.setColorAt(j, color)
    }
    parent.add(mesh)
    return mesh
  }
  const dune = new T.Color(0xd2995d), crest = new T.Color(0xffdf99), riverBank = new T.Color(0x739249)
  const sand = new T.Color(japanMap?0xe2ba90:deltaMap ? 0xad7244 : 0xbf9464),
    stoneColour = new T.Color(japanMap?0x55526a:0x736855)
  const pine = new T.Color(japanMap?0x39594a:0x556b3b),
    grassColour = new T.Color(japanMap?0xaaba68:0x9ca449)
  if (landscape) {
    pine.setHex(landscape.turf[0])
    grassColour.setHex(landscape.turf[1])
    sand.setHex(landscape.track)
    stoneColour.setHex(landscape.stone)
  }
  for (let ox = -19; ox < 215; ox += 24)
    for (let oz = -138; oz < 12; oz += 24) {
      if (!scattered && ox < 29 && oz >= homeZ() - 18) continue
      const trees: Stamp[] = [],
        lilies: Stamp[] = [], pink:Stamp[]=[], canes:Stamp[]=[],
        rocks: Stamp[] = [],
        flowers: Stamp[] = []
      const rand = dice(ox * 6754 + oz)
      const shape = new T.PlaneGeometry(24, 24, 48, 48)
      shape.rotateX(-Math.PI / 2)
      shape.translate(ox + 12, 0, oz + 12)
      const pos = shape.getAttribute('position'),
        uv = shape.getAttribute('uv')
      const colours = new Float32Array(pos.count * 3)
      const paths = planted ? new Uint8Array(pos.count) : undefined
      const colour = new T.Color()
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i),
          z = pos.getZ(i),
          y = landscapeHeight(x, z)
        pos.setY(i, y)
        uv.setXY(i, x / 6, z / 6)
        const n =
          0.5 +
          sin(x * 0.52 + cos(z * 0.55)) * 0.19 +
          sin(x * 1.72 - z) * 0.12 +
          cos(z * 0.3) * 0.17 +
          rand(-0.05, 0.05)
        const path = clamp((1.66 - road(x, z)) * 0.86 + sin(x + z) * 0.1, 0, 1)
        if (paths) paths[i] = Math.round(path * 255)
        colour
          .copy(deltaMap ? dune : pine)
          .lerp(deltaMap ? crest : grassColour, n)
        if(japanMap)colour.lerp(bank,clamp((crane.bank-channelDistance(x,z))/crane.bank,0,1))
        if (deltaMap) colour.lerp(riverBank, clamp((delta.width + delta.bank - riverDistance(x, z)) / delta.bank, 0, 1))
        colour
          .lerp(sand, path)
          .lerp(stoneColour, clamp(Math.abs(y - 0.77) - 0.07, 0, 1))
          .lerp(snow,landscape ? clamp(y-landscape.snow,0,1) : japanMap?clamp((y-6.1)*.92,0,1):0)
          .multiplyScalar(1.58)
          .toArray(colours, i * 3)
      }
      // Cut the village footprint out of intersecting landscape patches.
      // Keep boundary vertices at the same elevation as the detailed harbour.
      if (scattered && ox < homeX()+29 && ox+24 > homeX()-15 && oz < homeZ()+12 && oz+24 > homeZ()-18) {
        const indices = shape.getIndex()!
        const outside: number[] = []
        for (let i = 0; i < indices.count; i += 3) {
          const a = indices.getX(i), b = indices.getX(i+1), c = indices.getX(i+2)
          if (![a,b,c].every(j => inHarbour(pos.getX(j), pos.getZ(j)))) outside.push(a,b,c)
        }
        shape.setIndex(outside)
      }
      shape.setAttribute('color', new T.BufferAttribute(colours, 3))
      shape.computeVertexNormals()
      const mesh = new T.Mesh(shape, ground)
      mesh.receiveShadow = true
      if (paths) mesh.userData.soil = { paths }
      world.add(mesh)
      for (let x = ox; x < ox + 24; x += 2)
        for (let z = oz; z < oz + 24; z += 2) {
          if (scattered && inHarbour(x,z)) continue
          if (x < r.west || z < r.north || x > r.east || z > r.south) continue
          const i = cell({ x, z }),
            kind = atlas[i]
          const y = landscapeHeight(x, z)
          if (kind === 'forest') {
            for (let j = 0; j < (landscape?.tree === 'kapok' ? 1 : 2); j++) {
              // Trim only the canopy over an objective. Preserve the seed,
              // forest cells, paths and tree count across reloads.
              const full = landscape?.tree === 'kapok' ? rand(3.6,5.1) : rand(2.4, 5.55)
              const h = clearing && Math.hypot(x - clearing.at.x, z - clearing.at.z) <= clearing.radius
                ? Math.min(clearing.height, full) : full
              const grove=landscape?.tree==='cedar' ? .25+.75*hash(i,52):japanMap?hash(i,52):0
              const stamps=grove>.72?pink:grove>.49?canes:trees
              stamps.push([
                [x + rand(-0.58, 0.58), y - 0.16, z + rand(-0.58, 0.58)],
                [h, h, h],
                rand(0, 6),
                tint(0xffffff, rand(0.72, 1.21)),
              ])
            }
          }
          if (pads && kind === 'sea' && hash(i,85)<.5 &&
              [1,-1,cols,-cols].some(d=>atlas[i+d] && atlas[i+d]!=='sea')) {
            lilies.push([[x,.09,z],[1,1,1],hash(i,86)*6,new T.Color(0xffffff)])
          }
          if (kind === 'sea'||(japanMap && y<0)) continue
          // Leave the two paved decks free of the normal river-bank rubble.
          if (kind === 'road' && storyCrossing(centre(i).x, centre(i).z)) continue
          const crag = kind === 'ridge'
          const coast = [1, -1, cols, -cols].some((d) => atlas[i + d] === 'sea')
          for (let j = 0; j < (crag ? (landscape ? 2 : 4) : coast ? 9 : 5); j++) {
            const w = crag ? (landscape ? rand(0.48, 1.14) : rand(0.65, 1.59)) : coast ? rand(0.17, 0.57) : rand(0.035, 0.15)
            rocks.push([
              [x + rand(-1, 1), y - (crag ? 0.34 : 0.028), z + rand(-1, 1)],
              [w, w * (crag ? (landscape?.tree === 'pine' ? 1.65 : 1.38) : 0.59), w],
              rand(0, 6),
              tint(landscape && crag ? (y > landscape.snow ? 0xe9eff5 : landscape.stone) : japanMap&&y>6?0xfffaff:japanMap&&crag?0x605973:crag || coast ? 0x827d73 : 0xc2a677, rand(0.63, 1.25)),
            ])
          }
          if ((!deltaMap || coast || kind === 'forest') && !crag && kind !== 'fort' && road(x, z) > 0.88) {
            const scale = rand(0.29, 1.24)
            flowers.push([
              [x + rand(-0.93, 0.93), y, z + rand(-0.93, 0.93)],
              [scale, scale, scale],
              rand(0, 6),
              tint(0xffface, rand(0.84, 1.15)),
            ])
          }
        }
      paint(stone, plain, rocks)
      // Only the coast and crags survive at strategic scale. Keep the full
      // gravel batches and their original culling bounds for closer views.
      const large = rocks.filter(([, scale]) => scale[0] >= wideView.stoneRadius)
      if (large.length) paintGroup(stone, plain, large, true, distant)
      paint(spruceTree.geometry, spruceTree.material, trees)
      if(blossom)paint(blossom.geometry,blossom.material,pink)
      if(reeds)paint(reeds.geometry,reeds.material,canes)
      if (pads) paint(pads.geometry, pads.material, lilies, false)
      paint(tuft.geometry, tuft.material, flowers, false, planted ? mesh : undefined)
    }
  distant.visible = false
  return (span: number) => {
    distant.visible = span >= (distant.visible ? wideView.leave : wideView.enter)
    detail.visible = !distant.visible
  }
}
function chest() {
  const b = new Batch()
  b.box([0, 0.35, 0], [1.24, 0.68, 0.78], 0x784226, [0, 0, 0], 0.07)
  b.rod([-0.61, 0.67, 0], [0.61, 0.67, 0], 0.39, 0xb96831, 0.39, 12)
  for (const x of [-0.44, 0.44]) {
    b.box([x, 0.4, 0], [0.09, 0.72, 0.82], 0xebb559)
    b.rod([x - 0.05, 0.67, 0], [x + 0.05, 0.67, 0], 0.41, 0xe7ba6c, 0.41, 12)
  }
  b.box([0, 0.62, 0.42], [0.27, 0.27, 0.09], 0xffda73)
  b.box([0, 1.68, 0], [0.24, 0.24, 0.24], 0xffda73, [0, 0, 0.79])
  return b.mesh()
}
export function wilds(world: T.Group, planted = false, clearing?: Clearing) {
  const stones = terrain(world, planted, clearing)
  const japanese = japanMap || landscape?.tree==='cedar'
  const breeze = japanMap ? strait(world)
    : japanese ? driftingPetals(world, [caches[3]!, { x: 71, z: -40 }, { x: 151, z: -50 }])
    : landscape?.tree === 'cypress' ? seaMist(world, landscape.lakes)
    : undefined
  const loot = caches.map((p) => {
    const h = chest()
    h.position.set(p.x, 0.77, p.z)
    world.add(h)
    return h
  })
  const outposts = posts.map((p, i) => {
    const house = landscape?.tree === 'cypress' && i === 1 ? localKeep('mount')
      : landscape?.tree === 'flame' ? localKeep('garden')
      : japanese ? keep((['house', 'tower', 'outpost', 'hall'] as const)[i]!, i)
      : building(i === posts.length - 1 ? 'hall' : 'boathouse', i + 6)
    house.scale.setScalar(i === posts.length - 1 ? 1.05 : 1.13)
    house.position.set(p.x, 0.75, p.z)
    const shade = shadow(7, 7, 0.86)
    shade.position.set(p.x, 0.83, p.z)
    const banner = new Batch()
    for (const s of [-1, 1]) {
      const x = s * 2.7
      if (landscape) sentryStone(banner, landscape.tree, x)
      banner.rod([x, 0, 1.73], [x, 4.35, 1.73], 0.081, 0x714026)
      banner.rock([x, 4.4, 1.73], [0.14, 0.24, 0.14], 0xffcc79)
      banner.rod([x - 0.67, 4.08, 1.73], [x + 0.67, 4.08, 1.73], 0.067, 0xd18c45)
      for (let n = 0; n < 6; n++)
        banner.rod(
          [x + 0.12 * s * n, 0, 0.98 - n * 0.48],
          [x + 0.12 * s * n, 1.52, 0.98 - n * 0.48],
          0.25,
          0x854d2c,
          0.21,
        )
    }
    const poles = banner.mesh()
    poles.position.copy(house.position)
    const flags = new Batch()
    for (const s of [-1, 1]) {
      const x = s * 2.7
      flags.box([x, 3.02, 1.73], [1.06, 2.1, 0.08], 0xffffff)
      flags.box([x, 1.99, 1.73], [0.75, 0.75, 0.08], 0xffffff, [0, 0, Math.PI / 4])
    }
    const fabric = new T.MeshStandardMaterial({ color: 0xb72d36 })
    const pennant = flags.mesh(fabric)
    pennant.position.copy(house.position)
    const soldier = makeVillager('porter', 65 + i,false,japanese?'indigo':'wool')
    const cape = new Batch()
    cape.rod([0, 0.35, 0], [0, 0.91, 0], 0.39, 0xa61e34, 0.22, 10)
    cape.rod([0, 0.81, 0], [0, 0.89, 0], 0.268, 0xfcc281, 0.26)
    cape.ball([0, 1.19, 0], [0.251, 0.14, 0.25], 0x574154)
    cape.rock([0, 1.35, 0], [0.077, 0.19, 0.079], 0xc22b40)
    soldier.root.add(cape.mesh())
    soldier.root.scale.setScalar(1.23)
    const feet = shadow(1.6, 1.6, 0.85)
    feet.position.y = 0.056
    soldier.root.add(feet)
    world.add(house, shade, pennant, poles, soldier.root)
    const draw = crowd(world, [soldier.root])
    const refuge = japanese?keep('tower',22+i):building('tower', 22 + i)
    refuge.position.set(p.x + 2.6, 0.77, p.z - 1.6)
    world.add(refuge)
    return { fabric, soldier, draw, refuge }
  })
  return (s: State, t: number, span: number) => {
    stones(span)
    breeze?.(t)
    for (const [i, h] of loot.entries()) h.visible = !s.taken[i] && !!s.chart[cell(caches[i]!)]
    for (const [i, f] of s.forts.entries()) {
      const { fabric, soldier, draw, refuge } = outposts[i]!
      refuge.visible = s.war.refuge === i
      if (refuge.visible)
        refuge.scale.set(
          0.68,
          s.war.returned
            ? 0.84
            : 0.18 + 0.66 * Math.min(1, s.war.exile / (settings.tick * campaign.returnDelay)),
          0.68,
        )
      fabric.color.setHex(f.banner ? 0x1c7978 : f.rival ? 0x9b195c : 0xb72d36)
      const { x, z } = f.guard
      const g = soldier.root
      g.visible = !f.banner && s.chart[cell(f.guard)] === 255
      if (g.visible) {
        const target = f.path[0]
        if (target) g.rotation.y = Math.atan2(target.x - x, target.z - z)
        g.position.set(x, 0.79, z)
        soldier.animate(t, target ? 'walk' : 'work')
      }
      draw()
    }
  }
}
