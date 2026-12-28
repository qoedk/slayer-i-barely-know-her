import { machineGear } from './axiom'
import { equip, furnish } from './fittings'
import { artillery, bowKit } from './artillery'
import { pelagiaModel } from './pelagia'
import { mountedUnit } from '../selection'
import {flyer} from './flight'
import { wingMotion } from './sky-wings'
import {evening} from '../data/stories'
import {flight,flying} from '../data/flight'
import { newCourt, gearFor } from './newCourts'
import {creature} from './critters'
import { stairLift } from '../sim/paths'
import { crowdDetail, wideView } from '../data/graphics'
import {courtFor} from '../i18n/registry'
import type { Civilisation } from '../i18n/civilisation'
import { cell } from '../sim/terrain'
import { visibleOpponent } from '../sim/scouting'
import { panda, imperialGear } from './china'
import { boar, coutureGear } from './france'
import { walrus, tidalGear } from './atlantis'
import { ibex, bronzeGear } from './greece'
import { onager, satrapGear } from './persia'
import { greywolf, trailGear } from './woodland'
import { frostFox, floeGear } from './arctic'
import { iceLynx, streltsyGear } from './rus'
import { sandCat, caravanGear } from './morocco'
import { lioness, hippodromeGear } from './amazons'
import { vicuna, sunbirdsGear } from './andes'
import { savannaBuffalo, goldCourtGear } from './mali'
import { elephant, blackbuck, processionGear } from './india'
import { spotted,jaguarGear } from './jaguars'
import { deltaGear } from './delta-guard'
import { armour, keep, petalEngine } from './japan'
import { caster, vestments, schools } from './regalia'
import * as T from 'three'
import { battle as b, type Unit } from '../data/battle'
import { settings as cfg, type Point } from '../data/harbour'
import type { State } from '../sim/harbour'
import type { Fighter } from '../sim/battle'
import { frostholm } from './frostholm'
import { Batch, glow, shadow } from './craft'
import { roundel } from './barracks'
import { formation } from './folk/formation'
import { crowd } from './folk/batching'
import { makeVillager } from './villagers'
import { burst, fallFx } from './effects'

const { sin, cos, PI } = Math
const gold = 0xffc15e
function uniform(kind: Unit, rival: boolean, role: number, compact = false) {
  const cloth = rival
    ? b.colours.rival
    : kind === 'archer' || kind === 'chariot'
      ? 0x26724d
      : kind === 'scout'
        ? 0x6b7b3a
        : kind === 'berserker'
          ? 0x9b4431
          : b.colours.home
  const trim = rival ? 0xe96259 : 0x5de0cd
  const g = new Batch(compact)
  // Scalloped wool mantle, edged in the colour of the queen.
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.076,
      y = 0.48 + 0.01 * i * i,
      z = -0.23 + 0.01 * i * i
    g.rod([x, y - 0.22, z - 0.09], [x * 0.75, 0.864, z + 0.049], 0.083, cloth, 0.057, 6)
    g.rock([x, y - 0.214, z - 0.09], [0.091, 0.055, 0.061], trim)
  }
  for (const s of [-1, 1]) {
    g.ball([s * 0.199, 0.792, 0], [0.12, 0.069, 0.154], gold)
    g.ball([s * 0.199, 0.822, 0], [0.12, 0.066, 0.15], cloth)
    g.ball([s * 0.146, 0.776, 0.134], [0.043, 0.043, 0.039], gold)
  }
  const snow = 0xffecc8,
    steel = 0x41516a,
    ice = 0x8debe8
  if (role === 4) {
    // Layered feathers turn with the champion, including when she is on the far shore.
    for (const s of [-1, 1])
      for (let i = 0; i < 9; i++) {
        const x = 1.34 - i * 0.088,
          y = 1.79 - i * 0.158
        g.rod([s * 0.19, 0.82, -0.19], [s * x, y, -0.39], 0.118, i % 2 ? snow : ice, 0.019, 6)
        g.rod(
          [s * 0.18, 0.83, -0.17],
          [s * x * 0.79, y * 0.83 + 0.16, -0.25],
          0.087,
          i % 2 ? gold : 0x358b98,
          0.023,
          6,
        )
      }
    // Platinum braids, winged diadem, and overlapping metal skirt.
    for (let i = 0; i < 14; i++) {
      const a = (i * Math.PI) / 7,
        x = sin(a),
        z = cos(a)
      g.rod(
        [x * 0.19, 0.73, z * 0.19],
        [x * 0.38, 0.12 + 0.07 * cos(2 * a), z * 0.38],
        0.074,
        i % 2 ? gold : 0x28657d,
        0.099,
        5,
      )
    }
    for (const s of [-1, 1]) {
      for (let j = 0; j < 8; j++)
        g.ball(
          [s * (0.22 + 0.04 * sin(j * 2)), 1.08 - j * 0.068, 0.164],
          [0.065, 0.084, 0.057],
          j % 3 ? snow : gold,
        )
      for (let j = 0; j < 4; j++) {
        g.rod(
          [s * 0.14, 1.14, -0.04],
          [s * (0.24 + j * 0.07), 1.69 - j * 0.107, -0.14],
          0.081,
          j % 2 ? snow : gold,
          0.009,
        )
        g.rock([s * (0.23 + j * 0.05), 0.86 - j * 0.054, 0.01], [0.14, 0.083, 0.234], j % 2 ? ice : gold)
      }
    }
    g.rod([0, 1.1, 0], [0, 1.32, 0], 0.25, gold, 0.19, 12)
    g.rock([0, 1.28, 0.21], [0.086, 0.16, 0.069], ice)
  } else if (role === 1) {
    g.rod([0, 0.27, 0], [0, 0.86, 0], 0.314, snow, 0.214, 10)
    g.ball([0, 1.15, 0], [0.26, 0.19, 0.256], snow)
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5
      g.rock([0.25 * sin(a), 1.17, 0.25 * cos(a)], [0.083, 0.076, 0.085], i % 2 ? 0xa9d559 : 0xe78ba8)
    }
    g.box([-0.32, 0.57, 0], [0.24, 0.33, 0.41], 0x965127)
    for (let i = 0; i < 5; i++)
      g.rock([-0.32, 0.8, 0.084 * i - 0.19], [0.078, 0.17, 0.061], i % 2 ? 0x388452 : 0x9eca50, [
        i * 0.28,
        0,
        0.22,
      ])
    g.rod([-0.16, 0.86, 0.16], [0.27, 0.39, 0.27], 0.034, 0x85482a)
  } else if (role === 2) {
    g.ball([0, 1.16, 0], [0.243, 0.2, 0.26], steel)
    g.rod([0, 1.12, 0], [0, 1.19, 0], 0.252, gold)
    g.rope(
      [
        [0, 1.29, 0],
        [0, 1.57, -0.16],
        [0, 1.39, -0.52],
      ],
      0.105,
      cloth,
    )
    for (const s of [-1, 1]) {
      g.rock([s * 0.28, 0.83, 0], [0.19, 0.12, 0.19], steel)
      g.box([s * 0.28, 0.53, -0.42], [0.22, 0.71, 0.12], cloth, [0.68, 0, 0])
    }
    roundel(g, 0.24, 0.63, 0.3, 0.22, gold)
  } else if (kind === 'warden') {
    g.rod([0, 1.09, 0], [0, 1.42, 0], 0.25, steel, 0.196, 8)
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++)
        g.box([s * (0.24 + i * 0.04), 0.86 - i * 0.075, 0], [0.24, 0.104, 0.48], i === 1 ? gold : steel)
      g.rod([s * 0.172, 1.27, 0], [s * 0.38, 1.58, -0.12], 0.086, snow, 0.016)
    }
    g.box([0.17, 0.58, 0.31], [0.59, 0.84, 0.16], steel)
    for (const s of [-1, 1]) g.box([0.17 + 0.24 * s, 0.58, 0.401], [0.056, 0.82, 0.055], gold)
    g.box([0.17, 0.58, 0.41], [0.26, 0.26, 0.055], trim, [0, 0, 0.785])
  } else if (kind === 'scout') {
    g.box([0, 0.69, -0.32], [0.56, 0.45, 0.28], 0x85442d)
    g.rod([-0.32, 0.94, -0.31], [0.32, 0.94, -0.31], 0.097, snow)
    // A light rider: felt cap, long pennant and a horn for signalling.
    g.ball([0, 1.13, -0.03], [0.23, 0.15, 0.25], 0x8a5a2b)
    g.rod([0, 1.2, -0.03], [0.05, 1.42, -0.18], 0.06, 0x8a5a2b, 0.01)
    g.rod([0.3, 0.3, 0.05], [0.3, 1.9, 0.05], 0.018, 0x5b3a22)
    g.box([0.3, 1.78, -0.12], [0.02, 0.18, 0.3], trim)
    g.rod([-0.24, 0.84, 0.1], [-0.32, 0.98, 0.26], 0.05, 0xe8d6a8, 0.02)
  } else if (kind === 'archer' || kind === 'chariot') {
    if (role === 3) {
      g.rod([-0.28, 0.26, -0.32], [-0.28, 1.84, -0.32], 0.023, 0x6a371c)
      g.box([-0.28, 1.63, -0.61], [0.06, 0.39, 0.61], 0xc55029)
      for (const s of [-1, 1]) g.ball([s * 0.28, 0.819, 0], [0.16, 0.14, 0.218], snow)
    }
    g.ball([0, 1.121, -0.061], [0.25, 0.236, 0.26], cloth)
    g.rod([0, 1.12, -0.09], [0, 1.24, -0.51], 0.213, cloth, 0.035)
    if (kind === 'archer' && role === 0) bowKit(g, false, compact, trim)
    else {
      g.rope(
        [
          [-0.27, 0.1, 0.19],
          [-0.33, 0.68, 0.44],
          [-0.27, 1.27, 0.19],
        ],
        0.033,
        gold,
      )
      g.rod([-0.27, 0.1, 0.19], [-0.27, 1.27, 0.19], 0.008, 0xffe6bc)
    }
    for (let j = 0; j < 4; j++)
      g.rock(
        [0.21 + 0.047 * j, 1.08 + j * 0.04, -0.22],
        [0.046, 0.164, 0.035],
        j % 2 ? gold : trim,
        [0, 0, -0.55],
      )
  } else if (kind === 'berserker') {
    for (let i = 0; i < 13; i++)
      g.rock(
        [0.33 * cos((i * PI) / 6), 0.821 + 0.06 * sin(i), 0.21 * sin((i * PI) / 6)],
        [0.124, 0.131, 0.126],
        i % 2 ? 0xa58661 : 0xdebe8c,
      )
    g.ball([0, 1.13, -0.034], [0.24, 0.19, 0.253], 0x3c4656)
    for (const s of [-1, 1])
      g.rope(
        [
          [s * 0.14, 1.19, 0],
          [s * 0.34, 1.29, 0],
          [s * 0.29, 1.48, 0],
        ],
        0.069,
        0xffdfae,
      )
    for (const s of [-1, 1]) {
      g.ball([s * 0.166, 1.34, -0.03], [0.105, 0.12, 0.096], 0x693822)
      g.ball([s * 0.081, 1.22, 0.219], [0.025, 0.027, 0.02], 0x231821)
    }
    g.ball([0, 1.16, 0.21], [0.103, 0.065, 0.083], 0xb37449)
    g.ball([0, 1.18, 0.283], [0.049, 0.037, 0.041], 0x281a16)
    roundel(g, 0.24, 0.63, 0.3, 0.28, cloth)
  } else if (kind === 'guard' || kind === 'colossus') {
    g.ball([0, 1.109, -0.022], [0.224, 0.17, 0.248], 0x526378)
    g.rod([0, 1.074, -0.021], [0, 1.124, -0.021], 0.237, gold, 0.235, 16)
    for (let i = 0; i < 8; i++) {
      const a = i * 0.314
      g.rock([0, 1.254 + sin(a) * 0.09, 0.12 - a * 0.158], [0.051, 0.174, 0.059], i % 2 ? trim : cloth, [
        0.37 - a * 0.59,
        0,
        0,
      ])
    }
    for (const s of [-1, 1])
      for (let i = 0; i < 6; i++)
        g.ball(
          [s * (0.19 + 0.023 * sin(i * 2)), 1.02 - i * 0.069, 0.17],
          [0.053, 0.066, 0.059],
          i === 4 ? gold : 0xab4a24,
        )
    roundel(g, 0.223, 0.638, 0.295, 0.324, cloth)
  } else {
    g.ball([0, 1.118, -0.048], [0.231, 0.205, 0.251], cloth)
    g.rod([0, 1.176, -0.04], [0, 1.574, -0.129], 0.217, cloth, 0.015, 9)
    g.rod([0, 1.179, -0.04], [0, 1.24, -0.05], 0.222, gold, 0.194, 9)
    g.rock([0, 1.533, -0.121], [0.065, 0.105, 0.061], trim)
    g.rod([-0.334, 0.024, 0.23], [-0.334, 1.405, 0.23], 0.027, 0x542a22, 0.034)
    for (const s of [-1, 1])
      g.rope(
        [
          [-0.334, 1.34, 0.23],
          [-0.334 + s * 0.129, 1.548, 0.23],
          [-0.334 + s * 0.074, 1.698, 0.23],
        ],
        0.023,
        gold,
      )
    g.rock([-0.334, 1.551, 0.23], [0.087, 0.137, 0.087], trim)
  }
  return g.mesh()
}
function strike(world: T.Group, rival: boolean, kind?: Unit, petals = false, lake = false) {
  const hue = lake
    ? rival
      ? 0xff9832
      : 0x26ff94
    : petals
      ? rival
        ? 0xff639b
        : 0xffb7d5
      : kind && caster(kind)
        ? schools[kind][1]
        : rival
          ? 0xff654b
          : 0x61fffa
  const root = new T.Group()
  world.add(root)
  const trail = Array.from({ length: 7 }, (_, i) => {
    const dot = glow(0, 0, 0, 0.8, i === 0 ? 0xfff8b5 : hue)
    root.add(dot)
    return dot
  })
  const hit = glow(0, 0, 0, 1.83, 0xffbb60)
  root.add(hit)
  return (u: Fighter, tick: number) => {
    const f = (tick - u.attack) / (cfg.tick * b.arcTime)
    const hurt = (tick - u.struck) / (cfg.tick * b.hitFlash)
    root.visible = f <= 1 || hurt <= 1
    if (!root.visible) return
    hit.visible = hurt < 1
    hit.position.set(u.position.x, flying(u.kind)?flight.height:1.76, u.position.z)
    hit.material.opacity = (1 - hurt) * 0.94
    const cast = u.kind !== 'guard' && u.kind !== 'berserker'
    for (const [i, dot] of trail.entries()) {
      dot.visible = f < 1
      if (!dot.visible) continue
      const a = Math.max(0, f - i * 0.043)
      const { x, z } = u.position
      const h = flying(u.kind)?flight.height:cast ? (u.kind === 'queen' ? 1.93 : 1.55) : 0.78
      dot.position.set(
        x + (u.aim.x - x) * a,
        cfg.height + h + sin(a * PI) * (u.kind === 'catapult' ? 2.8 : u.kind==='bomber'?0.15:cast ? 1.18 : 0.21) - a * (h - 0.88),
        z + (u.aim.z - z) * a,
      )
      dot.scale.setScalar((i === 0 ? 0.79 : 0.67 - i * 0.068) * (cast ? 1 : 0.74))
      dot.material.opacity = i === 0 ? 1 : 0.78
    }
  }
}

export function mount(animal = 'horse') {
  const cat = animal === 'jaguar'
  const hippo = animal === 'hippo',
    stag = animal === 'sika',
    pony = animal === 'fjord'
  const hide = animal==='savannaBuffalo' ? 0x342789 : animal==='vicuna' ? 0xc6372e : animal==='lioness' ? 0x983421 : animal==='sandCat' ? 0x08756a : animal==='iceLynx' ? 0xae173e : animal==='frostFox' ? 0x086388 : animal==='greywolf' ? 0x9a3823 : animal==='onager' ? 0x007e88 : animal==='ibex' ? 0x772da0 : animal==='walrus' ? 0x008e91 : animal==='boar' ? 0x214da5 : animal==='elephant'?0x75657b:animal==='blackbuck'?0x623620:animal==='panda' ? 0x24212a : cat ? 0xe9952c : hippo ? 0x79677b : stag ? 0xc57138 : pony ? 0xd4ad76 : 0x663827
  const horse = new T.Group(),
    mane = 0x322025,
    tack = 0xb99b57
  const coat = new Batch()
  const custom = newCourt(animal)||['cometHare','dragonfly','reconFerret'].includes(animal)
  if(custom) creature(coat,animal)
  else if(animal==='elephant') elephant(coat)
  else if(animal==='panda') panda(coat)
  else if(animal==='boar') boar(coat)
  else if(animal==='walrus') walrus(coat)
  else if(animal==='ibex') ibex(coat)
  else if(animal==='onager') onager(coat)
  else if(animal==='greywolf') greywolf(coat)
  else if(animal==='frostFox') frostFox(coat)
  else if(animal==='iceLynx') iceLynx(coat)
  else if(animal==='sandCat') sandCat(coat)
  else if(animal==='lioness') lioness(coat)
  else if(animal==='vicuna') vicuna(coat)
  else if(animal==='savannaBuffalo') savannaBuffalo(coat)
  else if(animal==='blackbuck') blackbuck(coat)
  else if (cat) spotted(coat)
  else if (hippo) {
    coat.ball([0, 0.67, 0], [0.57, 0.54, 0.91], hide)
    coat.ball([0, 0.83, 0.68], [0.5, 0.4, 0.52], hide)
    coat.ball([0, 0.66, 1.05], [0.52, 0.32, 0.4], 0xa37e8a)
    for (const s of [-1, 1]) {
      coat.ball([s * 0.31, 1.13, 0.53], [0.119, 0.135, 0.09], hide)
      coat.ball([s * 0.24, 1.094, 0.95], [0.073, 0.085, 0.07], mane)
      coat.ball([s * 0.21, 0.87, 1.29], [0.074, 0.042, 0.058], mane)
      coat.rod([s * 0.37, 0.51, 1.28], [s * 0.38, 0.7, 1.34], 0.066, 0xffefcf, 0.024)
      coat.box([s * 0.54, 0.76, 0], [0.08, 0.41, 0.58], 0x207477)
      coat.box([s * 0.55, 0.6, 0], [0.09, 0.06, 0.6], tack)
    }
  } else {
    if (stag)
      for (const s of [-1, 1]) {
        coat.rod([s * 0.1, 1.46, 0.75], [s * 0.47, 1.95, 0.49], 0.059, 0xe3bd83, 0.019)
        for (let i = 0; i < 3; i++)
          coat.rod(
            [s * (0.18 + i * 0.105), 1.56 + i * 0.14, 0.69 - i * 0.07],
            [s * (0.14 + i * 0.12), 1.84 + i * 0.15, 0.81 - i * 0.052],
            0.036,
            0xe3bd83,
            0.012,
          )
        for (let i = 0; i < 8; i++)
          coat.ball([s * 0.31, 0.88 + 0.09 * (i % 2), -0.38 + 0.095 * i], [0.046, 0.043, 0.043], 0xffe6c6)
        coat.ball([s * 0.111, 0.81, -0.63], [0.14, 0.18, 0.12], 0xfde5c5)
      }
    if (pony) {
      coat.ball([0, 0.73, 0], [0.436, 0.425, 0.65], hide)
      for (const s of [-1, 1]) {
        coat.box([s * 0.424, 0.821, -0.14], [0.052, 0.38, 0.55], 0x197777)
        coat.box([s * 0.455, 0.736, -0.14], [0.045, 0.055, 0.55], tack)
        coat.box([s * 0.455, 0.856, -0.14], [0.037, 0.123, 0.123], 0xffdea6, [0.785, 0, 0])
        coat.ball([s * 0.155, 1.575, 0.76], [0.074, 0.159, 0.059], hide)
      }
    }
    if (pony)
      for (let i = 0; i < 7; i++) {
        coat.ball([0, 1.03 + i * 0.076, 0.29 + i * 0.043], [0.15, 0.22, 0.11], i % 2 ? 0x413039 : 0xf7deab)
      }
    coat.ball([0, 0.81, 0], [0.34, 0.38, 0.72], hide)
    coat.rod([0, 0.75, 0.41], [0, 1.34, 0.68], 0.25, hide, 0.16)
    coat.rod([0, 0.82, 0.29], [0, 1.39, 0.62], 0.135, mane, 0.09)
    coat.ball([0, 1.35, 0.76], [0.19, 0.2, 0.3], hide)
    coat.ball([0, 1.27, 0.99], [0.15, 0.135, 0.16], mane)
    coat.box([0, 1, 0], [0.69, 0.13, 0.61], 0x104b58)
    coat.box([0, 0.93, 0], [0.71, 0.057, 0.63], tack)
    if (!stag) coat.rod([0, 1, -0.56], [0, 0.36, -0.86], 0.092, mane, 0.058)
    for (const d of [-1, 1]) {
      coat.rod([d * 0.11, 1.44, 0.69], [d * 0.14, 1.65, 0.68], 0.07, hide, 0.016)
      coat.ball([d * 0.158, 1.39, 0.84], [0.032, 0.04, 0.05], 0x171312)
      coat.rope(
        [
          [d * 0.14, 1.25, 1],
          [d * 0.22, 1.16, 0.52],
          [d * 0.2, 1.39, 0.15],
        ],
        0.019,
        tack,
      )
    }
  }
  if(animal==='elephant')horse.scale.setScalar(1.29)
  horse.name = animal
  horse.add(coat.mesh())
  const legs = (custom?[]:[-1, 1]).flatMap((d) =>
    [-1, 1].map((f) => {
      const leg = new Batch()
      leg.rod([0, 0, 0], [0, -0.55, 0], 0.088, hide, 0.054)
      leg.box([0, -0.606, 0.014], [0.14, 0.11, 0.17], mane)
      const m = leg.mesh()
      if (animal==='panda') m.scale.set(2,1,2)
      if(animal==='elephant')m.scale.set(2.4,1.08,2.4)
      if (cat) m.scale.set(1.48, 1, 1.42)
      if (pony) m.scale.set(1.38, 0.96, 1.38)
      if (hippo) m.scale.set(2, 1, 1.84)
      m.position.set(d * (animal==='elephant'?.37:hippo ? 0.32 : 0.19), 0.68, f * 0.47)
      horse.add(m)
      return { m, phase: cat ? f + 0.19 * d : d * f }
    }),
  )
  return { horse, legs }
}
export function model(kind: Unit, rival: boolean, seed: number, art: Civilisation['art'], role = 0, compact = false) {
  // Keep the approved Nail Technician, Chill Pill and Throwing Arm rigs intact.
  const machine = art.units === 'axiom' && !flying(kind) &&
    (role !== 0 || (kind !== 'archer' && kind !== 'mage' && kind !== 'catapult'))
  const rig = makeVillager(
    kind === 'guard' || (role === 4 && art.units === 'cavalry') ? 'weaver' : 'porter',
    seed,
    false,
    machine ? 'axiomArmour' : art.units === 'jaguar' ? 'quilt' : art.villagers === 'wool' ? 'uniform' : art.villagers,
    compact,
  )
  const egypt = art.units === 'chariot'
  const lake = art.units === 'jaguar'
  // The floating bell replaces the humanoid rig only for the two basic ranks.
  const bell = art.units === 'pelagia' && !role && (kind === 'mage' || kind === 'archer')
  if (bell) rig.root.clear()
  const gear = machine ? machineGear(kind, rival, role) : art.units === 'pelagia' && (kind === 'catapult' || bell)
    ? pelagiaModel(kind, rival, compact)
    : kind === 'catapult' && art.units === 'cavalry'
      ? artillery(false, rival)
      : newCourt(art.units) ? gearFor(art.units,kind,rival,role) : art.units==='goldCourt' ? goldCourtGear(kind,rival,role) : art.units==='sunbirds' ? sunbirdsGear(kind,rival,role) : art.units==='hippodrome' ? hippodromeGear(kind,rival,role) : art.units==='caravan' ? caravanGear(kind,rival,role) : art.units==='streltsy' ? streltsyGear(kind,rival,role) : art.units==='floe' ? floeGear(kind,rival,role) : art.units==='trail' ? trailGear(kind,rival,role) : art.units==='satrap' ? satrapGear(kind,rival,role) : art.units==='bronze' ? bronzeGear(kind,rival,role) : art.units==='tidal' ? tidalGear(kind,rival,role) : art.units==='couture' ? coutureGear(kind,rival,role) : art.units==='procession' ? processionGear(kind,rival,role) : art.units==='imperial' ? imperialGear(kind,rival,role) : lake
    ? jaguarGear(kind, rival, role, compact)
    : egypt
      ? deltaGear(kind, rival, role, compact)
      : art.units === 'samurai' && ['guard', 'berserker', 'warden', 'seer', 'archer', 'scout'].includes(kind)
        ? armour(kind, rival, role, compact)
        : kind === 'catapult'
          ? petalEngine(rival)
          : caster(kind)
            ? vestments(kind, rival, art.units === 'samurai')
            : uniform(kind, rival, role, compact)
  if ((egypt && kind === 'colossus') || ((newCourt(art.units)||art.units==='imperial' || art.units==='procession' || art.units==='couture' || art.units==='tidal' || art.units==='bronze' || art.units==='satrap' || art.units==='trail' || art.units==='floe' || art.units==='streltsy' || art.units==='caravan' || art.units==='hippodrome' || art.units==='sunbirds' || art.units==='goldCourt' || egypt || lake) && kind === 'ram')) rig.root.clear()
  if (kind === 'catapult') {
    rig.root.clear()
    const lever = gear.getObjectByName('throwing-arm')
    if (art.units === 'pelagia') {
      gear.add(glow(0, 1.33, -0.24, 0.9, 0x92eaff))
    } else if (lever) {
      lever.add(glow(0, 0.96, -0.934, 0.86, egypt ? 0xffba39 : art.units === 'samurai' ? 0xffbdd4 : 0x66fffc))
    } else {
      rig.root.add(glow(0, 1.21, 0, 0.94, 0x66fffc))
    }
  }
  if (!machine && (kind !== 'ram' || (art.units !== 'cavalry' && art.units !== 'samurai')))
    equip(gear,art.units,kind,role,rival)
  rig.root.add(gear)
  rig.root.scale.setScalar(art.units==='procession' && kind==='berserker'?.95:kind === 'berserker' ? 1.34 : 1.16)
  if (!newCourt(art.units)&&art.units!=='imperial' && art.units!=='procession' && art.units!=='couture' && art.units!=='tidal' && art.units!=='bronze' && art.units!=='satrap' && art.units!=='trail' && art.units!=='floe' && art.units!=='streltsy' && art.units!=='caravan' && art.units!=='hippodrome' && art.units!=='sunbirds' && art.units!=='goldCourt' && !lake && !egypt && kind === 'ram') {
    rig.root.clear()
    const frame = new Batch()
    for (const d of [-1, 1]) {
      for (let j = 0; j < 4; j++)
        frame.box([d * 0.49, 0.32 + j * 0.18, 0], [0.12, 0.166, 1.82], j % 2 ? 0x8e4821 : 0x673117)
      for (const z of [-0.74, 0, 0.74]) {
        frame.box([d * 0.56, 0.65, z], [0.074, 0.75, 0.115], 0x384553)
        for (const y of [0.5, 0.91]) frame.box([d * 0.61, y, z], [0.045, 0.055, 0.055], 0xe8a650)
      }
      for (const z of [-0.61, 0.61])
        frame.rod([d * 0.45, 0.29, z], [d * 0.63, 0.29, z], 0.31, 0x57432f, 0.31, 12)
      for (const z of [-0.61, 0.61]) {
        frame.rod([d * 0.63, 0.29, z], [d * 0.67, 0.29, z], 0.26, 0x985230, 0.26, 12)
        for (let i = 0; i < 4; i++)
          frame.box([d * 0.68, 0.29, z], [0.05, 0.48, 0.043], 0x482b20, [(i * PI) / 4, 0, 0])
        frame.rod([d * 0.68, 0.29, z], [d * 0.74, 0.29, z], 0.084, gold)
      }
      for (let i = 0; i < 9; i++)
        frame.box(
          [d * 0.35, 1.11, (i - 4) * 0.24],
          [0.94, 0.11, 0.229],
          [0x9b4332, 0xbc593a, 0x773732][i % 3]!,
          [0, 0, -d * 0.61],
        )
      frame.box([d * 0.73, 0.85, 0], [0.08, 0.14, 2.24], 0xf3b24e)
      for (const z of [-1, 0, 1])
        frame.box([d * 0.35, 1.19, z], [0.98, 0.065, 0.09], 0x405169, [0, 0, -d * 0.61])
    }
    frame.rod([0, 0.74, -1], [0, 0.74, 1.5], 0.17, 0xca8b4e)
    frame.box([0, 1.42, 0], [0.14, 0.14, 2.29], gold)
    for (const z of [-0.92, 0.98, 1.22, 1.43]) frame.rod([0, 0.74, z], [0, 0.74, z + 0.09], 0.205, 0x374657)
    frame.rock([0, 0.74, 1.56], [0.28, 0.27, 0.25], 0x8899ac)
    for (const d of [-1, 1]) frame.box([d * 0.13, 0.82, 1.74], [0.085, 0.06, 0.076], gold)
    if (art.units === 'samurai')
      for (const s of [-1, 1]) {
        frame.box([s * 0.61, 0.75, 0], [0.045, 0.56, 0.67], rival ? 0x973244 : 0x273652)
        for (let j = 0; j < 5; j++) {
          const a = (j * 2 * PI) / 5
          frame.rod(
            [s * 0.63, 0.75 + 0.13 * cos(a), 0.13 * sin(a)],
            [s * 0.67, 0.75 + 0.13 * cos(a), 0.13 * sin(a)],
            0.074,
            0xffc7cf,
          )
        }
      }
    if (art.units === 'cavalry') {
      frame.ball([0, 0.72, 1.64], [0.36, 0.34, 0.28], 0x754534)
      frame.ball([0, 0.65, 1.88], [0.24, 0.15, 0.11], 0xc28661)
      for (const s of [-1, 1]) {
        frame.ball([s * 0.151, 0.849, 1.88], [0.041, 0.042, 0.03], gold)
        frame.ball([s * 0.097, 0.646, 1.981], [0.036, 0.051, 0.02], 0x432121)
        frame.rod([s * 0.22, 0.52, 1.74], [s * 0.39, 0.84, 1.95], 0.069, 0xffe6ce, 0.011)
      }
    }
    const engine = frame.mesh()
    equip(engine,art.units,kind,role,rival)
    rig.root.add(engine)
  }
  if (!egypt && !machine && kind === 'chariot') {
    const cart = new Batch()
    for (const d of [-1, 1]) {
      cart.rod([d * 0.44, -0.22, -0.33], [d * 0.55, -0.22, -0.33], 0.39, 0xd19c49, 0.39, 12)
      cart.box([d * 0.35, 0.05, -0.35], [0.12, 0.48, 0.86], 0x177987)
    }
    cart.box([0, 0.04, -0.7], [0.8, 0.53, 0.12], 0xf1ba4c)
    rig.root.add(cart.mesh())
  }
  if (kind === 'colossus') rig.root.scale.setScalar(2.1)
  if (kind === 'warden') rig.root.add(glow(0, 1.21, 0, 0.85, 0xb7dcff))
  if (caster(kind)) rig.root.add(glow(0, 1.52, -0.13, 0.77, schools[kind][1]))
  if (kind === 'seer' && role !== 1) rig.root.add(glow(-0.334, 1.55, 0.23, 0.49, rival ? 0xff7369 : 0x61ffff))
  return { rig, gear }
}

function batchable(kind: Fighter['kind']) {
  return kind === 'guard' || kind === 'archer' || kind === 'berserker' || kind === 'chariot'
}

// Each regiment can reuse one articulated rig per animal. Copy the pose before
// the next rider changes the gait, facing or fall angle.
function stable(world: T.Group) {
  function create(animal: string) {
    const ride = mount(animal)
    return { ...ride, instances: formation(world, ride.horse) }
  }
  const rides = new Map<string, ReturnType<typeof create>>()
  return {
    get(animal = 'horse') {
      let ride = rides.get(animal)
      if (!ride) {
        ride = create(animal)
        rides.set(animal, ride)
      }
      return ride
    },
    finish() {
      for (const ride of rides.values()) ride.instances.finish()
    },
  }
}

function regiment(
  world: T.Group,
  kind: Unit,
  rival: boolean,
  art: Civilisation['art'],
  role = 0,
  compact = false,
  owner = "",
) {
  // These uniforms have no attached sprites or seed-dependent geometry.
  const shared = batchable(kind) ? model(kind, rival, 0, art, role, compact) : undefined
  const instances = shared && formation(world, shared.rig.root)
  const shadowPad = shadow(1.42, 1.28, 0.86)
  const ring = new T.Mesh(
    new T.RingGeometry(0.54, 0.603, 32),
    new T.MeshBasicMaterial({ color: 0xffe279, side: T.DoubleSide }),
  )
  ring.rotation.x = -PI / 2
  ring.position.y = 0.033
  const rings = formation(world, new T.Group().add(ring))
  const pads = shared && formation(world, new T.Group().add(shadowPad))
  const mounts = stable(world)
  const markers = { shadowPad, rings, pads, mounts }
  const pool: ReturnType<typeof soldier>[] = []
  let used = 0
  function draw(u: Fighter, s: State, t: number, selected: boolean, falling: number, reduced: boolean) {
    if (instances && compact !== reduced) {
      compact = reduced
      instances.swap(() => model(kind, rival, 0, art, role, compact).rig.root)
    }
    const actor =
      pool[used] ??
      (pool[used] = soldier(world, kind, rival, u.id + 91, art, markers, shared, instances, role, owner))
    used++
    actor.draw(u, s, t, selected, falling)
  }
  function finish() {
    instances?.finish()
    mounts.finish()
    rings.finish()
    pads?.finish()
    for (let n = used; n < pool.length; n++) pool[n]!.root.visible = false
    used = 0
  }
  return { draw, finish }
}

function flames(body: T.Group) {
  const fire = new T.Group()
  for (let i = 0; i < 5; i++) {
    const flame = glow(
      0.26 * Math.sin(i * 2.5),
      0.4 + i * 0.13,
      0.26 * Math.cos(i * 2.5),
      0.87,
      i % 2 ? 0xff650e : 0xffbb27,
    )
    fire.add(flame)
  }
  body.add(fire)
  return fire
}

function soldier(
  world: T.Group,
  kind: Unit,
  rival: boolean,
  seed: number,
  art: Civilisation['art'],
  markers: {
    pads?: ReturnType<typeof formation>
    shadowPad: T.Mesh
    rings: ReturnType<typeof formation>
    mounts: ReturnType<typeof stable>
  },
  shared?: ReturnType<typeof model>,
  instances?: ReturnType<typeof formation>,
  role = 0,
  owner = "",
) {
  const { rig, gear } = shared ?? model(kind, rival, seed, art, role)
  const aiming = !role && art.units !== 'pelagia' && (kind === 'archer' || kind === 'mage')
  const piston = kind === 'ram' && art.units === 'axiom' ? gear.getObjectByName('ram-piston') : undefined
  const lever = kind === 'catapult' ? gear.getObjectByName('throwing-arm') : undefined
  const root = new T.Group()
  let magic: T.Sprite | undefined
  let cast: ReturnType<typeof strike> | undefined
  // Effects use world coordinates, while the figure travels in its own local frame.
  const body = new T.Group()
  let flightPose: ReturnType<typeof wingMotion>
  if(flying(kind)){
    rig.root.clear()
    const plane=flyer(owner,kind,rival,art)
    flightPose = wingMotion(plane)
    rig.root.add(plane)
    rig.root.scale.setScalar(flight.scale)
  }
  if (!shared) body.add(rig.root)
  if (!markers.pads) body.add(markers.shadowPad.clone())
  root.add(body)
  let veil: T.Sprite | undefined
  let fire: T.Group | undefined
  const batch = instances ? () => instances.pose(body.position) : crowd(root, [rig.root])
  world.add(root)
  function draw(u: Fighter, s: State, t: number, selected: boolean, dying = 0) {
    root.visible = true
    if (u.hidden && !veil) {
      veil = glow(0, 0.65, 0, 2.1, 0xbf83ff)
      body.add(veil)
    }
    if (veil) veil.visible = !!u.hidden
    const burning = !dying && (u.burning ?? 0) > s.tick
    if (burning && !fire) fire = flames(body)
    if (fire) fire.visible = burning
    if (fire?.visible)
      for (const [i, m] of fire.children.entries()) m.position.y = 0.35 + ((t * 1.9 + i * 0.22) % 1.1)
    const q: Point | undefined = u.target ?? u.path[0] ?? (u.moving ? u.home : undefined)
    const p = u.position
    const face = u.sidestep
      ? Math.atan2(u.sidestep.x, u.sidestep.z)
      : q
        ? Math.atan2(q.x - p.x, q.z - p.z)
        : 0.55 + sin(t * 0.72 + u.id) * 0.21
    const swing = (s.tick - u.attack) / (b.arcTime * cfg.tick)
    const lunge = swing < 1 ? sin(PI * swing) : 0
    body.position.set(p.x + 0.21 * lunge * sin(face), cfg.height + stairLift(p), p.z + 0.21 * lunge * cos(face))
    const enchanted = !dying && (rival ? s.court.active.frost : s.court.active.rally) > s.tick
    if (enchanted && !magic) {
      magic = glow(0, 1, 0, 2.4, rival ? 0xafeaff : 0xffba57)
      body.add(magic)
    }
    if (magic) magic.visible = enchanted
    markers.pads?.pose(body.position)
    if (selected && !dying) markers.rings.pose(body.position)
    const cart = kind === 'chariot' && art.units === 'chariot'
    const tusker=art.units==='procession' && kind==='berserker'
    const mounted = mountedUnit(art.units,kind,u.role)
    const ride = mounted
      ? markers.mounts.get(tusker ? 'elephant' : u.kind === 'scout' || u.role === 3 ? art.scout : newCourt(art.units) ? art.units : undefined)
      : undefined
    if (ride) {
      ride.horse.rotation.y = face
      if(newCourt(art.units)&&art.units!=='axiom')ride.horse.position.y=.045*Math.sin(t*7)
      if (cart) ride.horse.position.set(0.9 * sin(face), 0, 0.9 * cos(face))
      for (const { m, phase } of ride.legs)
        m.rotation.x = u.moving || u.sidestep ? phase * 0.49 * Math.sin(t * 12) : 0
    }
    if (cart) rig.root.position.set(-0.65 * sin(face), 0, -0.65 * cos(face))
    if (kind==='airlift' && s.realm.setup.theatre) rig.root.scale.setScalar(s.aboard===u.id ? evening.canopy : flight.scale)
    rig.root.position.y = flying(kind)?flight.height+.14*sin(t*2.7+u.id)-(kind==='bomber'?.42*lunge:0):tusker ? 1.53 : cart
      ? 0.63
      : mounted
        ? ride?.horse.name === 'hippo'
          ? 0.82
          : 0.66
        : u.myth && kind !== 'colossus'
          ? 0.38 + 0.15 * Math.sin(t * 5)
          : 0
    if (art.units === 'samurai' && kind === 'seer') rig.root.scale.y = u.hidden ? 0.79 : 1.16
    rig.root.rotation.set(0.145 * lunge, face + 0.25 * lunge, flying(kind)&&u.moving?.09*sin(t*3+u.id):0)
    // A fallen fighter topples, settles and sinks away. No gore, just a slow fall.
    if (dying) {
      const f = Math.min(1, dying * 1.8)
      rig.root.rotation.z = (PI / 2) * f * f * (u.id % 2 ? 1 : -1)
      rig.root.position.y -= Math.max(0, dying - 0.7) * 1.4
      if (ride) ride.horse.rotation.z = (PI / 2.4) * f * f
    } else if (ride) ride.horse.rotation.z = 0
    ride?.instances.pose(body.position)
    flightPose?.(t + u.id * 0.13, !!u.moving, lunge)
    if(!flying(kind))rig.pose(
      dying ? 0 : t * 1.24 + u.id * 0.9,
      dying
        ? 'idle'
        : u.moving || u.sidestep
          ? 'walk'
          : lunge
            ? aiming ? 'aim' : 'work'
            : s.war.defeatedAt >= 0 && s.tick - s.war.defeatedAt < cfg.tick * 3
              ? 'celebrate'
              : 'idle',
      seed,
    )
    if (role === 4 && art.units === 'cavalry') gear.scale.x = 1 + 0.088 * sin(t * 4.9)
    if (piston) piston.position.z = 0.338 * lunge
    if (lever) lever.rotation.x = swing >= 0 && swing < 1 ? 1.56 * sin(PI * Math.sqrt(swing)) : 0
    gear.position.y = (u.moving || u.sidestep ? 0.022 : 0.008) * sin(t * 12 + u.id)
    if (art.units === 'pelagia' && !role && (kind === 'mage' || kind === 'archer' || kind === 'catapult')) {
      gear.position.y += 0.07 * sin(t * 3 + u.id)
      gear.rotation.z = 0.045 * sin(t * 2 + u.id)
    }
    if (!cast && (s.tick - u.attack <= cfg.tick * b.arcTime || s.tick - u.struck <= cfg.tick * b.hitFlash))
      cast = strike(root, rival, kind, art.effects === 'petals' && kind === 'seer',art.effects==='jade')
    cast?.(u, s.tick)
    batch()
  }
  return { root, draw }
}
export function battlefield(
  world: T.Group,
  camera: T.OrthographicCamera,
  home: Civilisation,
  enemy: Civilisation,
  renderer: T.WebGLRenderer,
) {
  const rivalTown = new T.Group()
  world.add(rivalTown)
  const town = frostholm(rivalTown, enemy, renderer,home),
    hildaCast = strike(rivalTown, true, undefined, enemy.art.effects === 'petals',enemy.art.effects==='jade'),
    yrsaCast = strike(world, false, undefined, home.art.effects === 'petals',home.art.effects==='jade')
  const screen = new T.Vector3()
  function visible(p: Point, radius: number) {
    screen.set(p.x, 1.8, p.z).applyMatrix4(world.matrixWorld).project(camera)
    return Math.abs(screen.x) < 1 + radius / camera.right && Math.abs(screen.y) < 1 + radius / camera.top
  }
  const squads = new Map<string, ReturnType<typeof regiment>>()
  // Build the first sentries while the loading crest is still up. Formation
  // pages stay lazy until the first soldier actually enters the camera.
  for (const rival of [false, true])
    squads.set('guard' + Number(rival) + '/0', regiment(world, 'guard', rival, (rival ? enemy : home).art))
  const selected = new Set<number>()
  // Fighters can also leave the field healthy by boarding, entering
  // a tower or disbanding. Only a casualty should fall.
  type Drawn = { u: Fighter; rival: boolean }
  let seen = new Map<number, Drawn>()
  let spare = new Map<number, Drawn>()
  const aboard = new Set<number>()
  function remember(u: Fighter, rival: boolean) {
    const old = seen.get(u.id)
    spare.set(u.id, old && old.u === u && old.rival === rival ? old : { u, rival })
  }
  const screens = [false, true].map((rival) => {
    const model = furnish(keep('tower', 2),'keep','tower',rival)
    if (!rival) {
      model.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.material = o.material.clone()
          o.material.transparent = true
          o.material.opacity = 0.32
          o.material.depthWrite = false
          o.castShadow = false
        }
      })
      model.add(glow(0, 5, 0, 1.75, 0xff86bf))
    }
    world.add(model)
    return model
  })
  const dying: { u: Fighter; rival: boolean; start: number }[] = []
  let crowded = false, wide = false
  const strikes = new Map<number, number>()
  return (s: State, t: number, ids: number[]) => {
    screens.forEach((model, i) => {
      const p = (i ? s.war.enemyRuse : s.war.ruse).tower
      model.visible = !!p && (!i || s.chart[cell(p)] === 255)
      if (!p || !model.visible) return
      model.position.set(p.x, cfg.height + stairLift(p), p.z)
      model.scale.set(0.8, 0.8 * Math.min(1, ((p.until - s.tick) / cfg.tick) * 3), 0.8)
    })
    const now = spare
    for (const rival of [false, true]) {
      for (const u of rival ? s.war.guards : s.war.army) remember(u, rival)
      for (const town of s.realm.towns)
        if (town.ally !== rival && town.hp) for (const u of town.army) remember(u, rival)
    }
    aboard.clear()
    for(const v of s.war.army)for(const u of v.passengers??[])aboard.add(u.id)
    for (const ship of s.realm.ships) for (const u of ship.army) aboard.add(u.id)
    for (const [id, was] of seen)
      if (was.u.hp <= 0 && !(was.rival && was.u.hidden) && !now.has(id) && !aboard.has(id) && visible(was.u.position, 7)) {
        dying.push({
          u: { ...was.u, position: { ...was.u.position }, moving: false },
          rival: was.rival,
          start: t,
        })
        const k = was.u.kind
        fallFx(
          was.u.position.x,
          was.u.position.z,
          k === 'ram' || k === 'catapult' || k === 'chariot'
            ? 'wreck'
            : k === 'scout' || was.u.role === 2
              ? 'mount'
              : k === 'queen'
                ? 'crown'
                : caster(k) || k === 'seer'
                  ? 'arcane'
                  : 'valour',
        )
      }
    for (const id of strikes.keys()) if (!now.has(id)) strikes.delete(id)
    spare = seen
    spare.clear()
    seen = now
    for (let i = dying.length - 1; i >= 0; i--) if (t - dying[i]!.start > 1.9) dying.splice(i, 1)
    // A landed blow kicks up sparks on the target.
    for (const { u } of now.values()) {
      if (u.struck > (strikes.get(u.id) ?? -1) && s.tick - u.struck < 2 && visible(u.position, 2))
        burst('sparks', u.position.x, 1.6, u.position.z, 4, 0.2)
      strikes.set(u.id, u.struck)
    }
    rivalTown.visible = visible(b.camera, 22)
    if (rivalTown.visible) {
      town(s, t)
      hildaCast(s.war.hilda, s.tick)
    }
    yrsaCast(s.war.yrsa, s.tick)
    selected.clear()
    for (const id of ids) selected.add(id)
    wide = camera.top * 2 >= (wide ? wideView.leave : wideView.enter)
    const threshold = crowded ? crowdDetail.leave : crowdDetail.enter
    let nearby = 0
    if (now.size >= threshold && camera.top * 2 >= (crowded ? crowdDetail.close : crowdDetail.height)) {
      for (const { u, rival } of now.values()) {
        if (batchable(u.kind) && !(rival && u.hidden) && visible(u.position, 7) && ++nearby >= threshold) break
      }
    }
    crowded = nearby >= threshold
    function draw(u: Fighter, rival: boolean, falling = 0) {
      if (u.kind === 'queen' || (rival && !visibleOpponent(s, u))) return
      if (!visible(u.position, 7)) return
      const role = u.myth ? 4 : (u.role ?? 0)
      const compact = (wide || crowded) && batchable(u.kind)
      const owner=u.court===undefined?(rival?enemy:home):courtFor(u.court)
      const key = u.kind + Number(rival) + '/' + role+'/'+owner.id
      let squad = squads.get(key)
      if (!squad) {
        squad = regiment(world, u.kind, rival, owner.art, role, compact,owner.id)
        squads.set(key, squad)
      }
      squad.draw(u, s, t, !falling && selected.has(u.id), falling, compact)
    }
    for (const rival of [false, true]) {
      for (const u of rival ? s.war.guards : s.war.army) draw(u, rival)
      for (const town of s.realm.towns)
        if (town.ally !== rival && town.hp) for (const u of town.army) draw(u, rival)
    }
    for (const d of dying) draw(d.u, d.rival, Math.max(0.001, t - d.start))
    for (const squad of squads.values()) squad.finish()
  }
}
