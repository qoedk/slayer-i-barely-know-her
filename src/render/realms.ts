import { flowersOn } from './gardens'
import { frontierPlot, inSight } from './garden-plan'
import { masonry, rigBoat } from './fittings'
import { presswork } from './newCourts'
import { upfall } from './newCourts'
import { dandelion } from './newCourts'
import { crest } from './crest'
import { architecture, missingArchitecture } from '../data/architecture'
import { cell } from '../sim/terrain'
import { posts } from '../data/realm'
import { crowd } from './folk/batching'
import * as T from 'three'
import { Batch, glow } from './craft'
import {courtFor} from '../i18n/registry'
import type { Civilisation } from '../i18n/civilisation'
import { economy } from '../data/settlement'
import { campaignRules } from '../data/saga'
import { townBuilding } from './town'
import { longship } from './ships'
import { skiff } from './industry'
import type { State } from '../sim/harbour'
import { workLine, type Structure } from '../sim/realm'
import { registerHull } from './storyDeck'
import type { Point } from '../data/harbour'
import { makeVillager } from './villagers'

import { gothic } from './france'
import { reef } from './atlantis'
import { marble } from './greece'
import { turquoise } from './persia'
import { bark } from './woodland'
import { snowhouse } from './arctic'
import { kremlin } from './rus'
import { kasbah } from './morocco'
import { arenaFort } from './amazons'
import { terraceHouse } from './andes'
import { banco } from './mali'
function ownerStyle(japan:boolean,egypt:boolean,lake:boolean,style:string){
  return style || (japan?'keep':egypt?'courtyard':lake?'terrace':'timber')
}
export function segment(k: Structure, japan: boolean, egypt = false, lake = false, style = "") {
  return masonry(sectionMesh(k,japan,egypt,lake,style),ownerStyle(japan,egypt,lake,style),k)
}
function sectionMesh(k: Structure, japan: boolean, egypt = false, lake = false, style = "") {
  const g = new Batch()
  if(style==='gothic')return gothic(k,0).children[0] as ReturnType<Batch["mesh"]>
  if(style==='reef')return reef(k,0).children[0] as ReturnType<Batch["mesh"]>
  if(style==='marble')return marble(k,0).children[0] as ReturnType<Batch["mesh"]>
  if(style==='turquoise')return turquoise(k,0).children[0] as ReturnType<Batch["mesh"]>
  if(style==='bark')return bark(k,0).children[0] as ReturnType<Batch["mesh"]>
  if(style==='snowhouse')return snowhouse(k,0).children[0] as ReturnType<Batch["mesh"]>
  if(style==='kremlin')return kremlin(k,0).children[0] as ReturnType<Batch["mesh"]>
  if(style==='kasbah')return kasbah(k,0).children[0] as ReturnType<Batch["mesh"]>
  if(style==='arenaFort')return arenaFort(k,0).children[0] as ReturnType<Batch["mesh"]>
  if(style==='terraceHouse')return terraceHouse(k,0).children[0] as ReturnType<Batch["mesh"]>
  if(style==='dandelion')return dandelion(k,0).children[0] as ReturnType<Batch["mesh"]>
  if(style==='upfall')return upfall(k,0).children[0] as ReturnType<Batch["mesh"]>
  if(style==='presswork')return presswork(k,0).children[0] as ReturnType<Batch["mesh"]>
  if(style==='banco')return banco(k,0).children[0] as ReturnType<Batch["mesh"]>
  if(style==='haveli'){
 if(k==='temple'){
 for(let j=0;j<4;j++)g.rod([0,j*.21,0],[0,j*.21+.21,0],1.4-j*.2,0xe29b65)
 for(let j=0;j<8;j++)g.ball([.53*Math.sin(j*Math.PI/4),1.2,.53*Math.cos(j*Math.PI/4)],[.32,.71,.32],0xc62866)
 g.ball([0,1.69,0],[.39,.52,.39],0xffcc55)
 }else{
 g.box([0,.05,0],[2.04,.12,2.04],0xdf955e)
 g.box([0,.13,0],[1.28,.05,1.28],0xffcb80,[0,.785,0])
 if(k==='bridge')for(const s of [-1,1])for(let j=-2;j<=2;j++)g.rod([s*.9,0,j*.4],[s*.9,.76,j*.4],.13,0xc65842)
 }
 return g.mesh()
 }
  if(style==='pagoda'){
 if(k==='temple'){
 for(let j=0;j<3;j++){
 g.box([0,.42+j*.85,0],[1.54-j*.31,.81,1.54-j*.31],0xb53319)
 g.box([0,.85+j*.85,0],[2.12-j*.31,.17,2.12-j*.31],0x12675b)
 }
 g.ball([0,2.8,0],[.24,.29,.24],0xfac246)
 }else{
 for(let j=-2;j<=2;j++)g.box([0,.07,j*.41],[2.08,.14,.4],j%2?0xc78e60:0xd9b484)
 if(k==='bridge')for(const s of [-1,1])g.box([s*.91,.38,0],[.16,.68,2.06],0xb52619)
 }
 return g.mesh()
 }
  if (lake) {
    if (k === 'wall' || k === 'gate') return rampart(5, false, k === 'gate', false, false, false, true)
    if (k === 'temple') {
      for (let j = 0; j < 4; j++)
        g.box([0, 0.17 + j * 0.34, 0], [2.5 - j * 0.41, 0.34, 2.5 - j * 0.41], j % 2 ? 0x138276 : 0xf5c393)
      g.rod([0, 2.09, 0], [0, 2.09, 0.2], 0.79, 0xffac43, 0.79, 16)
      g.rod([0, 2.09, 0.2], [0, 2.09, 0.24], 0.63, 0x302438, 0.63, 16)
    } else {
      for (let j = -2; j <= 2; j++) g.box([0, 0.05, 0.41 * j], [2.05, 0.12, 0.4], j % 2 ? 0xbf653d : 0xf0af6c)
      for (const x of [-0.91, 0.91])
        g.box([x, k === 'bridge' ? 0.33 : 0.13, 0], [0.22, k === 'bridge' ? 0.7 : 0.06, 2.06], 0x14867e)
    }
    return g.mesh()
  }
  if (egypt) {
    if (k === 'temple') {
      for (let j = 0; j < 3; j++)
        g.rod([0, j * 0.22, 0], [0, j * 0.22 + 0.22, 0], 1.46 - j * 0.27, j % 2 ? 0x1b567a : 0xebc284)
      g.rod([0, 0.63, 0], [0, 2.29, 0], 0.31, 0xffd791, 0.21)
      for (let j = 0; j < 9; j++) {
        const a = (j * 2 * Math.PI) / 9
        g.rod(
          [0, 1.88, 0],
          [0.81 * Math.sin(a), 2.82, 0.81 * Math.cos(a)],
          0.23,
          j % 2 ? 0x1a976e : 0x2d8192,
          0.076,
        )
      }
      g.ball([0, 2.72, 0], [0.45, 0.52, 0.45], 0xffbf47)
    } else if (k === 'bridge') {
      for (let j = -5; j <= 5; j++)
        g.rod([-1.07, 0.07, j * 0.19], [1.07, 0.07, j * 0.19], 0.105, j % 2 ? 0xeabc70 : 0xc79457)
      for (const x of [-0.91, 0.91]) {
        for (const z of [-0.86, 0.86]) g.rod([x, 0.07, z], [x, 0.69, z], 0.077, 0x985732)
        g.rope(
          [
            [x, 0.59, -0.86],
            [x, 0.37, 0],
            [x, 0.59, 0.86],
          ],
          0.038,
          0xffdf96,
        )
      }
    } else if (k === 'road') {
      for (let i = 0; i < 4; i++)
        g.box([0, 0.05, i * 0.5 - 0.75], [2, 0.1, 0.485], i % 2 ? 0xefca86 : 0xdebb85)
      for (const x of [-0.83, 0.83]) g.box([x, 0.104, 0], [0.09, 0.023, 2], 0xa95d37)
    } else {
      for (const x of [-0.85, 0.85]) g.box([x, 1, 0], [0.4, 2, 0.61], 0xdfb472)
      g.box([0, 2, 0], [2.12, 0.25, 0.76], 0x1e6785)
      if (k === 'wall') g.box([0, 1, 0], [1.5, 2, 0.43], 0xe8c78b)
    }
    return g.mesh()
  }
  if (japan && k === 'bridge')
    for (const s of [-1, 1]) {
      for (const f of [-1, 1]) g.box([s * 0.98, 0.35, f * 0.89], [0.13, 0.75, 0.13], 0xbc3232)
      g.box([s * 0.98, 0.62, 0], [0.12, 0.13, 2.1], 0xcf3a33)
    }
  if (japan && k === 'temple') {
    g.rod([0, 0, 0], [0, 0.67, 0], 1.22, 0x535377, 0.85)
    g.rod([0, 0.68, 0], [0, 2.51, 0], 0.28, 0xb03649)
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        x = Math.sin(a),
        z = Math.cos(a)
      g.rod([0, 2.51, 0], [x, 2.07, z], 0.081, 0x55303a)
      g.ball([x, 1.72, z], [0.19, 0.36, 0.19], i % 2 ? 0xffbe55 : 0xff839c)
    }
    return g.mesh()
  }
  if (japan && k === 'road') {
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 4; j++)
        g.box(
          [(i - 1) * 0.68, 0.053, (j - 1.5) * 0.51],
          [0.65, 0.115, 0.48],
          (i + j) % 3 ? 0xaf998b : 0x938685,
        )
    return g.mesh()
  }
  if (!japan && k === 'bridge')
    for (const s of [-1, 1]) {
      for (const z of [-0.88, 0.88]) g.rod([s * 0.94, 0.08, z], [s * 0.94, 0.69, z], 0.081, 0x563422)
      g.rope(
        [
          [s * 0.94, 0.61, -0.88],
          [s * 0.94, 0.41, 0],
          [s * 0.94, 0.61, 0.88],
        ],
        0.041,
        0xe6b973,
      )
    }
  if (k === 'road') {
    g.box([0, 0.045, 0], [2.05, 0.092, 2.06], 0x98724b)
    for (const s of [-1, 1]) {
      g.box([s * 0.51, 0.094, 0], [0.12, 0.02, 2.04], 0x815e40)
      for (let j = 0; j < 5; j++)
        g.rock(
          [s * (0.87 + 0.04 * Math.sin(j)), 0.09, j * 0.42 - 0.84],
          [0.16, 0.07, 0.19],
          j % 2 ? 0xa38b70 : 0x736359,
        )
    }
    return g.mesh()
  }
  if (k === 'bridge') {
    for (let j = 0; j < 6; j++)
      g.box([0, 0.045, j * 0.34 - 0.85], [2.12, 0.1, 0.325], j % 2 ? 0xa05f36 : 0x86422d)
  } else if (k === 'temple') {
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        g.rod([a, 0, b], [a, 2.7, b], 0.16, 0x596062)
        g.rock([a, 2.82, b], [0.25, 0.49, 0.25], 0x57f7e6)
      }
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5
      g.rock([1.51 * Math.sin(a), 0.25, 1.51 * Math.cos(a)], [0.31, 0.47, 0.29], 0x787581)
    }
    g.rod([0, 0, 0], [0, 0.43, 0], 1.3, 0x655b54)
    g.rod([0, 0.46, 0], [0, 1.3, 0], 0.53, 0xffbc53, 0.24)
  } else {
    for (let j = -3; j <= 3; j++) {
      if (k === 'gate' && Math.abs(j) < 3) continue
      g.rod([j * 0.31, 0, 0], [j * 0.31, 1.45, 0], 0.18, 0x613721)
      g.rod([j * 0.31, 1.45, 0], [j * 0.31, 1.8, 0], 0.18, 0xad8153, 0.02)
    }
    g.box([0, k === 'gate' ? 1.9 : 1, 0.17], [2.2, 0.22, 0.21], 0xc99551)
  }
  return g.mesh()
}
const neighbours = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
] as const
// The same roofline marks a court's gate and its boats, even in silhouette.
const parapets: Record<string, { colour: number; ship: string }> = {
  reef: { colour: 0x008e91, ship: 'nautilus' },
  marble: { colour: 0x772da0, ship: 'trireme' },
  turquoise: { colour: 0x007e88, ship: 'sambuk' },
  bark: { colour: 0x9a3823, ship: 'dugout' },
  snowhouse: { colour: 0x086388, ship: 'umiak' },
  kremlin: { colour: 0xae173e, ship: 'riverBarge' },
  kasbah: { colour: 0x08756a, ship: 'felucca' },
  arenaFort: { colour: 0x983421, ship: 'triremeRace' },
  terraceHouse: { colour: 0xc6372e, ship: 'reedRaft' },
  dandelion: { colour: 0x487726, ship: 'lilypad' },
  upfall: { colour: 0x4544b8, ship: 'skyLens' },
  presswork: { colour: 0x704333, ship: 'steelTug' },
  banco: { colour: 0x342789, ship: 'riverPirogue' },
}
export function rampart(
  mask: number,
  stone: boolean,
  gate: boolean,
  turret: boolean,
  japan: boolean,
  egypt = false,
  lake = false,style="",
) {
  const g = new Batch()
  if(style==='pagoda'){
 const y=gate?2.45:stone?2:1.55
 for(let j=0;j<3;j++)g.box([0,y+j*.14,0],[(gate?2.91:1.3)-j*.25,.16,1.35-j*.36],j?0x12675b:0xf6b541)
 if(gate)for(const s of [-1,1])g.box([s*.87,1.24,0],[.3,2.48,.9],0xaa2015)
 }
  if(style==='haveli')for(const s of [-1,1]){
 const h=gate?2.45:stone?2:1.63
 g.rod([s*.57,0,0],[s*.57,h,0],.19,0xffcb80)
 g.ball([s*.57,h,0],[.33,.43,.33],0xc52560)
 if(gate)g.box([0,h-.3,0],[2.6,.33,1.07],0xf3b670)
 }
  if(style==='gothic')for(const s of [-1,1]){
 const top=gate?2.36:stone?1.86:1.49
 g.rod([s*.61,0,0],[s*.61,top,0],.22,0x214da5)
 g.rod([s*.61,top,0],[s*.61,top+.76,0],.35,0xffcf5a,.01)
 if(gate)g.box([0,top-.24,0],[2.65,.35,1.05],0x214da5)
 }
  const trim = parapets[style]
  if (trim) {
    const top = gate ? 2.36 : stone ? 2 : 1.55
    for (const side of [-1, 1]) g.rod([side * .61, 0, 0], [side * .61, top, 0], .22, trim.colour)
    g.box([0, top - .12, 0], [gate ? 2.65 : 1.66, .32, .94], trim.colour)
    crest(g, style, top, trim.colour)
  }
  const tones = style==='presswork'?[0xffb05c,0x282833,0x704333,0xffd184]:style==='upfall'?[0xa4fffb,0x201850,0x4544b8,0xffcf54]:style==='dandelion'?[0xffd554,0x173822,0x487726,0xffc633]:style==='banco'?[0xe8dbc4,0xc0ad9a,0x342789,0xffd675]:style==='terraceHouse'?[0xe8dbc4,0xc0ad9a,0xc6372e,0xffd675]:style==='arenaFort'?[0xe8dbc4,0xc0ad9a,0x983421,0xffd675]:style==='kasbah'?[0xe8dbc4,0xc0ad9a,0x08756a,0xffd675]:style==='kremlin'?[0xe8dbc4,0xc0ad9a,0xae173e,0xffd675]:style==='snowhouse'?[0xe8dbc4,0xc0ad9a,0x086388,0xffd675]:style==='bark'?[0xe8dbc4,0xc0ad9a,0x9a3823,0xffd675]:style==='turquoise'?[0xe8dbc4,0xc0ad9a,0x007e88,0xffd675]:style==='marble'?[0xe8dbc4,0xc0ad9a,0x772da0,0xffd675]:style==='reef'?[0xe8dbc4,0xc0ad9a,0x008e91,0xffd675]:style==='gothic'?[0xe8dbc4,0xc0ad9a,0x214da5,0xffd675]:style==='haveli'?[0xe29b65,0xe59460,0xac4838,0xfbc676]:style==='pagoda'?[0xad4529,0x943320,0xad6a34,0xd19340]:lake
    ? stone
      ? [0xffcd93, 0xca6e43, 0xe29d70, 0x0e8377]
      : [0xad5031, 0xc17a42, 0x8e4824, 0xda9239]
    : egypt
      ? stone
        ? [0xead09e, 0xffdeb4, 0xd7b180, 0xe7be85]
        : [0xc4824e, 0xcb9657, 0xd59962, 0xc38c56]
      : stone
        ? [0x697483, 0x899093, 0x596579, 0x989d99]
        : [0x63321f, 0xa3592c, 0x804121, 0x985732]
  const h = stone ? 2 : 1.55
  if (lake && gate)
    for (let i = 0; i < 3; i++)
      g.box([0, 2.32 + 0.25 * i, 0], [2.71 - 0.72 * i, 0.25, 0.97], i % 2 ? 0xc75138 : 0x118978)
  if ((!style || style === 'timber') && !lake && !japan && !egypt && gate)
    for (const d of [-1, 1]) {
      g.rod([0, 2.91, 0], [d * 1.35, 2.21, 0], 0.14, 0xb87a3d)
      g.rod([d * 0.74, 2.24, 0], [0, 2.88, 0], 0.12, 0x63321f)
      g.box([d * 0.87, 1.4, 0.38], [0.22, 0.93, 0.062], 0x146269)
    }
  if (egypt && gate) {
    for (const s of [-1, 1]) {
      g.box([s * 0.87, 1.41, 0], [0.47, 2.82, 0.89], 0xeac88d)
      g.box([s * 0.87, 2.85, 0], [0.56, 0.18, 1], 0x195978)
      g.box([s * 0.87, 1.7, 0.45], [0.14, 1.69, 0.06], 0xce652c)
    }
    g.box([0, 2.36, 0], [2.24, 0.22, 0.85], 0x155579)
    g.rod([0, 2.32, 0.42], [0, 2.32, 0.51], 0.26, 0xffbc39)
  }
  if (japan && gate)
    for (const s of [-1, 1]) {
      g.box([0, 2.47, s * 0.32], [2.65, 0.17, 0.89], 0x334067, [s * 0.47, 0, 0])
      g.ball([s * 0.9, 1.75, 0.52], [0.18, 0.27, 0.18], 0xe44c32)
    }
  if (gate) {
    for (const sign of [-1, 1]) {
      for (let j = 0; j < 6; j++) g.box([sign * 0.87, (j + 0.5) * 0.34, 0], [0.38, 0.33, 0.72], tones[j % 4]!)
      g.box([sign * 0.87, 2.1, 0], [0.54, 0.22, 0.85], 0xc29a51)
    }
    g.box([0, 2, 0], [2.12, 0.34, 0.68], tones[0]!)
    g.box([0, 2.06, 0.36], [0.31, 0.45, 0.12], 0xf1ba57)
  } else {
    g.box([0, h / 2, 0], [0.6, h, 0.6], tones[0]!)
    g.box([0, h + 0.1, 0], [0.63, 0.2, 0.63], tones[1]!)
    for (const [i, [dx, dz]] of neighbours.entries()) {
      if (!(mask & (1 << i))) continue
      for (let j = 0; j < (stone ? 5 : 3); j++) {
        const d = stone ? 0.65 : 0.37 + j * 0.265
        const w = stone ? 0.76 : 0.26
        g.box(
          [dx * d, stone ? (j + 0.5) * 0.39 : h / 2, dz * d],
          [dx ? w : 0.48, stone ? 0.38 : h, dz ? w : 0.48],
          tones[(j + i) % 4]!,
        )
        if (!lake && !stone && !egypt && !japan)
          g.rod([dx * d, h, dz * d], [dx * d, h + 0.42, dz * d], 0.15, 0xc18951, 0.015, 5)
        else if (!stone) g.box([dx * d, h + 0.06, dz * d], [0.2, 0.2, 0.2], 0xcc8e51)
      }
      if (egypt) {
        g.box([dx * 0.53, h + 0.16, dz * 0.53], [dx ? 1.06 : 0.68, 0.13, dz ? 1.06 : 0.68], 0x1e6085)
        g.box([dx * 0.72, h + 0.34, dz * 0.72], [0.27, 0.31, 0.28], 0xffdba0)
      }
      if (lake) g.box([dx * 0.51, h + 0.24, dz * 0.51], [dx ? 1.06 : 0.68, 0.19, dz ? 1.06 : 0.68], 0x118978)
      if (japan) {
        g.box([dx * 0.53, h + 0.16, dz * 0.53], [dx ? 1.05 : 0.78, 0.18, dz ? 1.05 : 0.78], 0x364263)
        g.box([dx * 0.53, h - 0.19, dz * 0.53], [dx ? 1.05 : 0.57, 0.43, dz ? 1.05 : 0.57], 0xffe6cd)
      }
      if (!stone) g.box([dx * 0.61, 1, dz * 0.61], [dx ? 0.88 : 0.54, 0.16, dz ? 0.88 : 0.54], 0xd18c45)
      else g.box([dx * 0.72, 2.05, dz * 0.72], [0.34, 0.32, 0.34], tones[2]!)
    }
    if (turret) {
      g.box([0, h + 0.27, 0], [1.55, 0.28, 1.55], 0x523731)
      for (const x of [-0.56, 0.56])
        for (const z of [-0.56, 0.56]) g.box([x, h + 0.85, z], [0.19, 1.2, 0.19], 0xae7741)
      for (let j = 0; j < 4; j++)
        g.box(
          [0, h + 1.5 + j * 0.23, 0],
          [1.95 - j * 0.46, 0.25, 1.95 - j * 0.46],
          j % 2 ? 0x773339 : 0x9e4340,
        )
      g.box([0, h + 0.78, 0.53], [0.14, 0.16, 1.55], 0xe8c472)
      g.box([0, h + 0.78, 0.88], [1.23, 0.16, 0.17], 0xbc7d36)
    }
  }
  return masonry(g.mesh(),ownerStyle(japan,egypt,lake,style),gate?'gate':'wall',h)
}
export function makeHull(style: Civilisation['art']['ships'], kind: number, moored = false) {
  return rigBoat(hullModel(style, kind, moored), style, kind)
}
function hullModel(style: Civilisation['art']['ships'], kind: number, moored: boolean) {
  const trim = Object.entries(parapets).find(([, v]) => v.ship === style)
  if (trim) {
    const hull = kind === 1 ? longship(style,moored) : skiff(kind === 2 ? style + 'Fish' : style)
    const g = new Batch()
    crest(g, trim[0], 0, trim[1].colour)
    const cap = g.mesh()
    cap.position.set(kind === 1 ? -2.55 : -.71, kind === 1 ? .85 : .39, 0)
    cap.scale.setScalar(kind === 1 ? 1.15 : .64)
    cap.rotation.y = Math.PI / 2
    hull.add(cap)
    return hull
  }
  if (kind === 1) return longship(style,moored)
  if (kind !== 2) return skiff(style)
  switch (style) {
    case 'canoe': return skiff('trap')
    case 'sun barge': return skiff('net')
    case 'coaster': return skiff('fishing')
    case 'longship': return skiff('trawler')
    default: return skiff(style + 'Fish')
  }
}

// Broad, striped fish and forked branches read differently from a boat at playing zoom.
function seaSupply(wood: boolean) {
  const g = new Batch(true)
  if (wood) {
    for (const [x, z, length, skew] of [[-1, -.45, 2, .28], [-.65, .25, 1.65, .46], [-1.12, .83, 1.3, -.3]] as const) {
      g.rod([x, 0, z], [x + length, .05, z + skew], .16, 0x985026, .12)
      g.rod([x - .02, 0, z], [x + .06, 0, z], .165, 0xffcf84)
      g.rod([x + .55, 0, z + skew / 3], [x + .94, .22, z + skew / 3 - .38], .09, 0xb06a36, .05)
      g.rod([x + .12, .115, z], [x + length - .1, .14, z + skew], .045, 0xefab5d)
    }
  } else {
    for (const [x, z] of [[-.45, -.86], [.57, -.35], [-.58, .13], [.52, .66], [-.38, 1.1]] as const) {
      g.ball([x, 0, z], [.43, .16, .21], 0x8febda)
      g.ball([x, .1, z], [.35, .095, .15], 0x197586)
      g.rod([x - .31, .035, z], [x - .61, .055, z], .045, 0xffb05d, .205, 4)
      g.ball([x + .26, .135, z], [.055, .05, .055], 0x11283f)
      for (const dx of [-.16, 0]) g.box([x + dx, .18, z], [.055, .035, .23], 0xd7fff3)
    }
  }
  return g.mesh(undefined, false)
}

export function realms(root: T.Group, home: Civilisation['art'], rival: Civilisation['art']) {
  const style = architecture(home.architecture)
  const rivalStyle = architecture(rival.architecture)
  if (style !== 'pagoda' && style !== 'gothic' && style !== 'reef' && style !== 'marble' && style !== 'turquoise' && style !== 'bark' && style !== 'snowhouse' && style !== 'kremlin' && style !== 'kasbah' && style !== 'arenaFort' && style !== 'terraceHouse' && style !== 'dandelion' && style !== 'upfall' && style !== 'presswork' && style !== 'banco' && style !== 'haveli' && style !== 'terrace' && style !== 'timber' && style !== 'keep' && style !== 'courtyard')
    return missingArchitecture(style)
  const egypt = style === 'courtyard'
  const japan = style === 'keep'
  const lake = style === 'terrace'
  const pool = new Map<string, T.Object3D>(),
    pieces = new Map<Structure, T.Mesh>()
  const mark = new Batch()
  for (let n = 0; n < 9; n++) {
    const a = (n * Math.PI * 2) / 9,
      x = Math.cos(a) * 0.56,
      z = Math.sin(a) * 0.56
    mark.rod([x, 0, z], [x, 0.44, z], 0.21, 0xffbc32, 0.02)
  }
  const crown = mark.mesh()
  crown.add(glow(0, 0.1, 0, 3, 0xffad29))
  root.add(crown)
  const batches: (() => void)[] = []
  const workers: ReturnType<typeof makeVillager>[] = []
  const connected = new Set<string>()
  const forts = new Map<string, T.Mesh>()
  const bars = new Batch()
  for (let i = -2; i <= 2; i++) bars.box([i * 0.27, 0.88, 0], [0.15, 1.8, 0.16], 0x374150)
  for (const y of [0.37, 1.33]) bars.box([0, y, 0], [1.45, 0.14, 0.23], 0xcc994a)
  const grille = bars.mesh()
  // Only last frame's active models need hiding. Ship clones share immutable GPU resources.
  const active: T.Object3D[] = []
  const hulls = new Map<string, T.Group>()
  function shipModel(owner: Civilisation['art'], kind: number) {
    const key = owner.ships + '/' + kind
    if (!hulls.has(key)) hulls.set(key, makeHull(owner.ships, kind))
    return hulls.get(key)!.clone()
  }
  function show(key: string, make: () => T.Object3D, x: number, z: number, y = 0.76) {
    let model = pool.get(key)
    if (!model) {
      model = make()
      pool.set(key, model)
      root.add(model)
    }
    active.push(model)
    model.visible = true
    model.position.set(x, y, z)
    return model
  }
  // Translucent sections preview a wall or road before the second click.
  const ghosts: T.Mesh[] = []
  const valid = new T.MeshBasicMaterial({
    color: 0x8dffd8,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
  })
  const invalid = new T.MeshBasicMaterial({
    color: 0xff5a4a,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  })
  // A pale ring on the water marks each selected ship.
  const ringShape = new T.RingGeometry(1.35, 1.6, 40)
  ringShape.rotateX(-Math.PI / 2)
  const ringPaint = new T.MeshBasicMaterial({
    color: 0x8dffd8,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  })
  const heading = new Map<number, number>()
  const shipKeys = new Map<number, string>()
  const afloat = new Set<number>()
  const supplies = [seaSupply(false), seaSupply(true)] as const
  return (
    s: State,
    time: number,
    chosen: number[] = [],
    preview?: { kind: Structure; from: Point; to: Point },
  ) => {
    for (const model of active) model.visible = false
    active.length = 0
    const spots = preview ? workLine(s, preview.kind, preview.from, preview.to) : []
    const vertical =
      preview && Math.abs(preview.to.z - preview.from.z) > Math.abs(preview.to.x - preview.from.x)
    for (const [i, p] of spots.entries()) {
      if (!pieces.has(preview!.kind)) pieces.set(preview!.kind, segment(preview!.kind, japan, egypt, lake, style==="pagoda"||style==="gothic"||style==="reef"||style==="marble"||style==="turquoise"||style==="bark"||style==="snowhouse"||style==="kremlin"||style==="kasbah"||style==="arenaFort"||style==="terraceHouse"||style==="dandelion"||style==="upfall"||style==="presswork"||style==="banco"||style==="haveli"?style:""))
      let ghost = ghosts[i]
      const geometry = pieces.get(preview!.kind)!.geometry
      if (!ghost) {
        ghost = new T.Mesh(geometry, valid)
        ghost.renderOrder = 5
        ghosts[i] = ghost
        root.add(ghost)
      }
      ghost.geometry = geometry
      ghost.material = p.ok ? valid : invalid
      ghost.visible = true
      ghost.position.set(p.x, 0.78, p.z)
      ghost.rotation.y = vertical ? Math.PI / 2 : 0
    }
    for (let i = spots.length; i < ghosts.length; i++) ghosts[i]!.visible = false
    const c = s.war.crown
    crown.visible = !!c
    if (c) {
      crown.position.set(c.x, 3 + 0.23 * Math.sin(time * 2), c.z)
      crown.rotation.y = time
    }
    const patches = new Set<number>()
    let patch = 0
    function supply(p: Point, wood: boolean) {
      const tile = cell(p)
      if (patches.has(tile) || !s.chart[tile]) return
      patches.add(tile)
      const kind = Number(wood)
      const phase = time * (wood ? 1.3 : 2.4) + tile
      const model = show('supply' + kind + '-' + patch++, () => supplies[kind]!.clone(),
        p.x + (wood ? 0 : .25 * Math.cos(phase)), p.z, .19 + .052 * Math.sin(phase))
      model.rotation.y = wood ? .14 * Math.sin(phase) : .42 * Math.sin(phase * .55)
    }
    for (const port of s.sites)
      port.fleet?.waters?.forEach((p, i) => supply(p, i % 2 === 1))
    for (const v of s.realm.ships) {
      if (v.kind !== 2 || !v.grounds) continue
      const port = s.sites.find((a) => a.id === v.port)
      if (port?.fleet) supply(v.grounds, v.driftwood ?? port.fleet.trade)
    }
    afloat.clear()
    for (const v of [...s.realm.ships,...s.war.town.ships]) {
      const hostile = s.war.town.ships.includes(v)
      if (hostile && s.chart[cell(v)] !== 255) continue
      afloat.add(v.id)
      // Transport: a broad skiff. Warship: a longship. Fishing boat: a small skiff that bobs on its grounds.
      const working = v.kind === 2 && !v.path.length && (v.timer ?? 0) > 0
      const key = 'ship' + v.kind + '-' + v.id
      shipKeys.set(v.id, key)
      const ship = show(
        key,
        () => shipModel(v.court===undefined?(hostile ? rival : home):courtFor(v.court).art, v.kind),
        v.x,
        v.z,
        0.18 + (working ? 0.1 : 0.07) * Math.sin(time * (working ? 3.4 : 2) + v.id),
      )
      ship.scale.setScalar(v.kind === 1 ? 0.54 : v.kind === 2 ? 0.82 : 1.28)
      // Keep the last heading when the ship stops, rather than snapping round.
      if (v.path[0] && (v.path[0].x !== v.x || v.path[0].z !== v.z))
        heading.set(v.id, Math.atan2(v.path[0].z - v.z, v.x - v.path[0].x))
      ship.rotation.y = heading.get(v.id) ?? 0
      if (s.realm.setup.theatre) registerHull(v, ship)
      if (chosen.includes(v.id)) {
        const ring = show('ring' + v.id, () => new T.Mesh(ringShape, ringPaint), v.x, v.z, 0.24)
        ring.renderOrder = 4
        ring.scale.setScalar(v.kind === 1 ? 1.25 : v.kind === 2 ? 0.8 : 1)
      }
    }
    // Retire sunk ships and their selection rings without disposing shared materials.
    for (const [id, key] of shipKeys) {
      if (afloat.has(id)) continue
      for (const name of [key, 'ring' + id]) {
        pool.get(name)?.removeFromParent()
        pool.delete(name)
      }
      shipKeys.delete(id)
      heading.delete(id)
    }
    for (const i of s.realm.path.shrines)
      if (s.forts[i]?.banner) {
        const p = posts[i]!
        const halo = show('altar' + i, () => glow(0, 0, 0, 4, 0x68ffef), p.x, p.z, 5.6)
        halo.scale.setScalar(3 + 0.55 * Math.sin(time * 3))
      }
    connected.clear()
    for (const q of s.realm.works) if (q.kind === 'wall' || q.kind === 'gate') connected.add(q.x + ',' + q.z)
    for (const v of s.realm.works) {
      if (v.kind === 'wall' || v.kind === 'gate') {
        const gate = v.kind === 'gate',
          stone = !v.rival && s.realm.path.fort >= 2
        const mask = neighbours.reduce(
          (n, [x, z], i) => n | (connected.has(v.x + 2 * x + ',' + (v.z + 2 * z)) ? 1 << i : 0),
          0,
        )
        const owner = v.rival ? rivalStyle : style
        const key = [owner, gate, stone, mask, !!v.arrows].join('/')
        if (!forts.has(key)) forts.set(key, rampart(mask || 5, stone, gate, !!v.arrows, owner === 'keep', owner === 'courtyard', owner === 'terrace', owner))
        const section = show(key + ':' + v.x + ',' + v.z, () => forts.get(key)!.clone(), v.x, v.z)
        section.scale.y = v.rival ? 1 : 1 + 0.09 * s.realm.path.fort
        if (gate) {
          section.rotation.y = mask & 10 ? Math.PI / 2 : 0
          const near = (a: { position: Point }) => Math.hypot(a.position.x - v.x, a.position.z - v.z) < 2.6
          const open = v.service ? !v.rival && v.access !== 2 : v.rival ? s.war.guards.some(near) || s.war.town.hands.some(near) :
            v.access !== 2 &&
            ((s.war.yrsa.hp && near(s)) ||
              s.workers.some((w) => !w.aboard && near(w)) ||
              s.war.army.some(near) ||
              (!v.access && s.realm.towns.some((t) => t.ally && (t.army.some(near) || t.hands.some(near)))))
          const door = show('grille' + v.x + ',' + v.z, () => grille.clone(), v.x, v.z)
          door.rotation.y = section.rotation.y
          door.scale.y = open ? 0.08 : 1
          door.position.y += open ? 1.76 : 0
        }
        continue
      }
      if (!pieces.has(v.kind)) pieces.set(v.kind, segment(v.kind, japan, egypt, lake, style==="pagoda"||style==="gothic"||style==="reef"||style==="marble"||style==="turquoise"||style==="bark"||style==="snowhouse"||style==="kremlin"||style==="kasbah"||style==="arenaFort"||style==="terraceHouse"||style==="dandelion"||style==="upfall"||style==="presswork"||style==="banco"||style==="haveli"?style:""))
      const m = show(v.kind + v.x + ',' + v.z, () => pieces.get(v.kind)!.clone(), v.x, v.z)

      m.rotation.y =
        connected.has(v.x + ',' + (v.z + 2)) || connected.has(v.x + ',' + (v.z - 2)) ? Math.PI / 2 : 0
    }
    workers.forEach((a) => (a.root.visible = false))
    for (const [i, t] of s.realm.towns.entries()) {
      if (!t.hp) continue
      const art = t.ally ? home : rival
      const hall = show('hall' + i + '/' + art.architecture + '/' + t.ally, () => townBuilding(art, 'hall', i + 11, !t.ally), t.x, t.z)
      flowersOn(hall, s.tick, t.garden?.[0] ?? (t.outpost ? undefined : 0), 1, t.ally || inSight(s, t))
      for (let j = 0; j < t.buildings; j++) {
        const { x, z } = frontierPlot(t, j)
        const plot = show(
          'hut' + i + '/' + j + '/' + art.architecture + '/' + t.ally,
          () => townBuilding(art, campaignRules.frontier.plots[j]!, j + 24, !t.ally),
          x,
          z,
        )
        plot.scale.setScalar(0.78)
        flowersOn(plot, s.tick, t.garden?.[j + 1], 1, t.ally || inSight(s, { x, z }))
      }
      for (const [j, h] of t.hands.entries()) {
        if (h.down) continue
        const id = (2 * i + Number(t.ally)) * economy.arrivals.length + j
        const fantasy =
          art.architecture === 'upfall' ||
          art.architecture === 'dandelion' ||
          art.architecture === 'presswork'
        if (!workers[id]) {
          const role = fantasy
            ? ({ grain: 'baker', timber: 'porter', ore: 'weaver' } as const)[h.kind]
            : 'porter'
          workers[id] = makeVillager(role, 20 + id, true, art.villagers, false, art.architecture, !t.ally)
          root.add(workers[id]!.root)
          batches.push(crowd(root, [workers[id]!.root]))
        }
        const a = workers[id]!
        a.root.visible = true
        a.root.position.set(h.position.x, 0.78, h.position.z)
        const next = h.path[0]
        const building = fantasy && t.building?.worker === j && !next && !h.load
        if (next) a.root.rotation.y = Math.atan2(next.x - h.position.x, next.z - h.position.z)
        a.animate(
          time,
          h.load ? 'carry' : next ? 'walk' : 'work',
          0,
          h.load ? h.kind : undefined,
          building,
          !!next,
          building ? undefined : h.kind,
        )
      }
    }
    for (const update of batches) update()
    for (const u of s.war.army)
      if (u.role) {
        show(
          'crest' + u.id,
          () => glow(0, 0, 0, 1.2, u.role === 1 ? 0x45ff97 : u.role === 2 ? 0xff8731 : 0x42caff),
          u.position.x,
          u.position.z,
          2.5,
        )
      }
  }
}
