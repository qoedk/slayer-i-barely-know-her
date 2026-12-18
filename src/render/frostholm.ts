import type {Civilisation} from '../i18n/civilisation'
import type { QueenDesign } from '../data/queen'
import { regalia, scars } from './ages'
import * as T from 'three'
import { collapseFx, fallFx } from './effects'
import { battle as b, district, towers, warlord, harvesters } from '../data/battle'
import { settings as cfg, type Point } from '../data/harbour'
import type { State } from '../sim/harbour'
import { complete } from '../sim/settlement'
import { dye, townBuilding } from './town'
import { Batch, shadow, glow, gradient, dice, tint, type V } from './craft'
import { marketStand, timberPile } from './market'
import { medal } from './medal'
import { makeQueen } from './queen'
import { makeVillager } from './villagers'
import { crowd } from './folk/batching'
import { roundel } from './barracks'

const ground = 0.776,
  gold = 0xf2bc62,
  wood = 0x5c3022,
  red = b.colours.rival
const { sin, cos, PI } = Math

function iceQueen(design:QueenDesign) {
  const q = makeQueen(2, { ...design, beard: false }),
    plumes = new Batch()
  dye(q.root, true)
  for (let i = -6; i <= 6; i++) {
    const a = i * 0.225,
      tip: V = [sin(a) * 1.12, 1.81 + cos(a) * (i % 2 ? 0.92 : 1.12), -0.48]
    plumes.rod([sin(a) * 0.35, 1.69, -0.21], tip, 0.14, i % 2 ? 0x9cb6cf : 0xe9f9ff, 0.01, 5)
    plumes.rock(tip, [0.044, 0.076, 0.044], gold)
  }
  for(const s of [-1,1]){
    for(let j=0;j<6;j++){
      const x=s*(.38+j*.079)
      plumes.rock([x,1.71-j*.105,-.18],[.14,.42,.18],j%2?0x799ab9:0xe9f9ff,[0,0,-s*.59])
      plumes.rod([s*.33,1.25,-.28],[s*(.76+j*.08),.09,-.9+j*.178],.094,j%2?0x496794:0x91bfdc,.17,5)
    }
  }
  q.root.add(plumes.mesh())
  return q
}
export function frostholm(world: T.Group, court:Civilisation, renderer: T.WebGLRenderer,home?:Civilisation) {
  const followsAge = court.art.architecture==='courtyard' || court.art.architecture==='pagoda' || court.art.architecture==='gothic' || court.art.architecture==='reef' || court.art.architecture==='marble' || court.art.architecture==='turquoise' || court.art.architecture==='bark' || court.art.architecture==='snowhouse' || court.art.architecture==='kremlin' || court.art.architecture==='kasbah' || court.art.architecture==='arenaFort' || court.art.architecture==='terraceHouse' || court.art.architecture==='dandelion'||court.art.architecture==='upfall'||court.art.architecture==='presswork'||court.art.architecture==='banco' || court.art.architecture==='haveli' || court.art.architecture==='terrace'
  const root = new T.Group()
  world.add(root)
  const trim = new Batch(),
    cloth = new Batch(),
    rand = dice(929)
  function place(o: T.Object3D, p: Point, w: number, d = w) {
    o.position.set(p.x, ground, p.z)
    const shade = shadow(w, d, 0.89)
    shade.position.set(p.x, ground + 0.046, p.z)
    root.add(o, shade)
    return shade
  }
  let successor:T.Group|undefined
  let successorCrown:ReturnType<typeof regalia>|undefined
  const hall = townBuilding(court.art, 'hall', 72, true)
  place(hall, b.keep, 9, 7)
  const smoke = gradient()
  const steam = ((hall.userData.smoke ?? []) as T.Vector3[]).flatMap((p) =>
    Array.from({ length: 7 }, (_, i) => {
      const puff = new T.Sprite(
        new T.SpriteMaterial({ map: smoke, color: 0xffe6cc, transparent: true, depthWrite: false }),
      )
      hall.add(puff)
      return { puff, p, i }
    }),
  )
  const hallBase = new T.Group()
  hallBase.position.copy(hall.position)
  root.add(hallBase)
  const crown = regalia(hallBase, hall, 1.68)
  const suburbs: ((s: State, t: number) => void)[] = []
  function suburb(model: T.Group, p: Point, w: number) {
    const group = new T.Group()
    const shade=place(group,p,w)
    group.add(model)
    const damage = scars(group),
      tier = regalia(group, model)
    const id = 100 + suburbs.length
    let standing = false, existed=false
    suburbs.push((s, t) => {
      const v = s.war.town.perimeter.find((q) => q.id === id)
      if (standing && !v && !s.captured) collapseFx(p.x, p.z)
      standing = !!v
      existed ||= standing
      model.visible = !!v
      shade.visible=group.visible = existed && (!!v || !s.sites.some((q) => Math.abs(p.x - q.x) < 3 && Math.abs(p.z - q.z) < 3))
      tier(s.war.town.era, t, v?.level)
      damage(v, t)
    })
  }
  for (const p of district) {
    const o = p.kind === 'house' ? townBuilding(court.art, 'house', p.x, true) : marketStand(p.kind)
    o.rotation.y = p.kind === 'house' ? -0.13 : p.x < b.keep.x ? 0.48 : -0.48
    suburb(o, p, 4.9)
  }
  for (const p of towers) {
    const tower = townBuilding(court.art, 'tower', p.z + 79, true)
    suburb(tower, p, 4.65)
  }
  place(timberPile(), { x: b.keep.x - 11, z: b.keep.z - 2 }, 3.8, 2.1)
  for (const side of [-1, 1]) {
    for (const [x, z, height] of [
      [b.keep.x + side * 3.65, b.keep.z + 3, 4.84],
      [b.keep.x + side * 5.2, b.keep.z + 13, 3.54],
    ] as const) {
      trim.rod([x, -0.1, z], [x, height, z], 0.119, wood, 0.076)
      trim.rock([x, height + 0.11, z], [0.16, 0.33, 0.16], gold)
      trim.rod([x - 0.76, height - 0.22, z], [x + 0.76, height - 0.22, z], 0.058, gold)
      for (let j = -5; j <= 5; j++) {
        const d = 2.06 - 0.078 * Math.abs(j)
        const g = Math.abs(j) === 5 ? trim : cloth
        g.box(
          [x + 0.124 * j, height - 0.24 - d * 0.5, z + 0.05 * cos(j * 1.3)],
          [0.134, d, 0.079],
          g === trim ? gold : 0xffffff,
        )
      }
      roundel(trim, x, height - 1.11, z + 0.114, 0.387, 0x552639)
      for (const h of [0.3, 0.4, 1.49, height - 0.38]) trim.rod([x, h, z], [x, h + 0.07, z], 0.132, gold)
      const light = glow(x, ground + 1.23, z + 0.18, 1.19)
      trim.box([x, 1.18, z + 0.19], [0.26, 0.39, 0.27], 0xffce68)
      trim.rod([x, 1.36, z + 0.19], [x, 1.56, z + 0.19], 0.25, wood, 0.06, 4)
      root.add(light)
    }
    // A scalloped garland over each market lane.
    const string = (u: number): V => [
      b.keep.x + side * (3.65 + u * 5.73),
      4.48 - 1.5 * u - 1.14 * sin(PI * u),
      b.keep.z + 3 - u * 1.38,
    ]
    const end = string(1)
    trim.rod([end[0], 0, end[2]], end, 0.091, wood)
    trim.rope([string(0), string(0.35), string(0.67), end], 0.023, wood)
    for (let i = 1; i < 13; i++) {
      const [x, y, z] = string(i / 13)
      trim.rod([x, y - 0.45, z], [x, y, z], 0.008, [gold, red, 0xffefc6][i % 3]!, 0.192, 4)
    }
    for (let j = 0; j <= 12; j++) {
      const x = b.keep.x + side * (5.72 + j * 0.47),
        z = b.keep.z + 13 - j * 0.1
      if (j >= 4 && j <= 9) continue
      trim.rod([x, -0.1, z], [x, 1.1, z], 0.233, 0x75442d, 0.204, 7)
      trim.rod([x, 1.1, z], [x, 1.42, z], 0.202, 0xb57c49, 0.016, 7)
      trim.box([x, 0.69, z + 0.19], [0.54, 0.135, 0.108], wood, [0, side * 0.206, 0])
    }
    for (let i = 0; i < 165; i++) {
      const x = b.keep.x + side * rand(5.58, 12.95),
        z = b.keep.z + rand(13, 15.7)
      const y = rand(0.07, 0.31)
      trim.rock([x, 0.005, z], [0.11, y, 0.102], tint(0x809533, rand(0.65, 1.33)))
      if (i % 4 === 0) trim.rock([x, y * 0.84, z], [0.083, 0.07, 0.092], i % 8 ? 0xffde9d : 0xc386ab)
    }
  }
  const dyeFlags = new T.MeshStandardMaterial({ vertexColors: true }),
    flags = cloth.mesh(dyeFlags),
    decor = trim.mesh()
  flags.position.y = decor.position.y = ground
  root.add(flags, decor)
  let rivalAge = followsAge ? 0 : 2
  let queen = court.rival.ice
    ? iceQueen(court.queen.design)
    : makeQueen(followsAge ? 0 : 2, court.queen.design)
  function portrait() {
    const image = medal(renderer, queen.root, rivalAge, court.theme.deep)
    document.documentElement.style.setProperty('--rival-medal', 'url(' + image + ')')
  }
  portrait()
  queen.root.position.set(b.throne.x, 0.807, b.throne.z)
  const halo = shadow(2.85, 2.14, 0.91)
  halo.position.set(b.throne.x, 0.847, b.throne.z)
  root.add(queen.root, halo)
  // One rig per harvester she may ever hire, then the builder last.
  const roles = [
    ...Array.from(
      { length: Math.max(...warlord.hands) },
      (_, i) => (['porter', 'baker', 'weaver'] as const)[i % 3]!,
    ),
    'carpenter' as const,
  ]
  const staff = roles.map((role, i) => {
    const rig = makeVillager(role, 181 + i, true, court.art.villagers),
      shade = shadow(1.38, 1.23, 0.84)
    shade.position.y = 0.045
    rig.root.add(shade)
    root.add(rig.root)
    return rig
  })
  const batch = crowd(
    root,
    staff.map((v) => v.root),
  )
  return (s: State, t: number) => {
    const { town, hilda, lastHit } = s.war
    if (followsAge && town.era !== rivalAge) {
      root.remove(queen.root)
      queen.root.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose()
          o.material.dispose()
        }
      })
      rivalAge = town.era
      queen = makeQueen(town.era as 0 | 1 | 2 | 3, court.queen.design)
      portrait()
      queen.root.position.set(b.throne.x, 0.807, b.throne.z)
      root.add(queen.root)
    }
    const won = !town.hall
    if(s.captured&&home&&!successor){
      successor=townBuilding(home.art,'hall',72,false)
      successor.position.copy(hall.position)
      root.add(successor)
      successorCrown=regalia(hallBase,successor,1.68)
    }
    if(successor){
      hall.visible=!s.captured
      successor.visible=s.captured
      successorCrown?.(s.court.era,t,s.northLevel)
    }
    crown(won ? s.court.era : town.era, t, won ? s.northLevel : town.level)
    for (const update of suburbs) update(s, t)
    dyeFlags.color.setHex(s.captured ? b.colours.home : won ? 0x726b66 : red)
    hall.rotation.z = sin(t * 58) * 0.011 * Math.max(0, 1 - (s.tick - lastHit) / (cfg.tick * b.hitFlash))
    for (const { puff, p, i } of steam) {
      const f = (t * 0.3 + i / 7) % 1
      puff.position.copy(p).add(new T.Vector3(f * f * 1.9, 2.92 * f, sin(5 * f) * 0.11))
      puff.scale.setScalar(0.78 + f * 1.79)
      puff.material.opacity = 0.29 * sin(PI * f)
    }
    halo.visible = queen.root.visible = hilda.hp > 0
    const focus = hilda.target
    queen.root.rotation.y = focus
      ? Math.atan2(focus.x - b.throne.x, focus.z - b.throne.z)
      : 0.46 + 0.18 * sin(t * 0.71)
    const cast = (s.tick - hilda.attack) / cfg.tick
    queen.animate(t, 0, cast < 0.73 ? sin((cast / 0.73) * PI) : 0.12 + 0.11 * sin(t * 1.68))
    staff.forEach((rig, i) => {
      const builder = i === staff.length - 1
      if (!builder && (!town.hands[i]||i===town.builderIndex)) {
        rig.root.visible = false
        return
      }
      const down = town.hands[builder?town.builderIndex:i]?.down
      if (down && rig.root.visible && !won) fallFx(rig.root.position.x, rig.root.position.z)
      rig.root.visible = !won && !down
      const hand = builder ? undefined : town.hands[i],
        worker = hand ?? town.hands[town.builderIndex]!
      const { position: p, path } = worker
      const site = town.sites.at(-1),
        q = path[0]
      rig.root.position.set(p.x, 0.81, p.z)
      rig.root.rotation.y =
        q && !won ? Math.atan2(q.x - p.x, q.z - p.z) : hand || (site && !complete(site)) ? PI : 0.47
      const working = hand || (site && !complete(site))
      rig.animate(
        t,
        won ? 'idle' : hand?.cargo ? 'carry' : q ? 'walk' : working ? 'work' : 'idle',
        0,
        hand?.cargo,
        !hand,
        true,
        hand && !q && !hand.cargo ? harvesters[i % harvesters.length]!.kind : undefined,
      )
    })
    batch()
  }
}
