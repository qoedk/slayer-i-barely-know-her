import * as T from 'three'
import { ends, hull, shields } from './ship/hull'
import { rig } from './ship/sail'
import { gold, hemp, iron, ivory, pine, red, Shipyard, tar, tau, type Point } from './ship/yard'

function coil(yard: Shipyard, x: number, y: number, z: number, radius: number) {
  const rope: Point[] = []
  for (let i = 0; i <= 42; i++) {
    const a = (tau * i) / 12
    const r = radius * (0.29 + (0.71 * i) / 42)
    rope.push([x + r * Math.cos(a), y, z + 0.93 * r * Math.sin(a)])
  }
  yard.curl(rope, 0.016, hemp, false, 54)
}

// Both boats are centred at the waterline, bow pointing along local -X.
export function longship(style = 'longship', moored=false): T.Group {
  const yard = new Shipyard()
  hull(yard, false)
  if(style==='cog'){for(const s of [-1,1]){yard.plank([1.3,1.14,1.51],[s*2,1.14,0],0x1548a3)
 for(let j=-2;j<=2;j++)yard.plank([.24,.32,.28],[s*2,1.77,j*.33],gold)}}else if(style==='nautilus'){for(const s of [-1,1]){for(let j=-3;j<=3;j++)yard.curl([[j*.65,.6,s*.72],[j*.67,1.4,s*1.24],[j*.7,1.85+Math.cos(j)*.42,s*.8]],.15,j%2?0x10ccc8:0xff7183)}}else if(style==='trireme'){for(const s of [-1,1]){for(let j=-5;j<=5;j++)yard.curl([[j*.4,.66,s*.65],[j*.4,.56,s*1.08],[j*.42,.03,s*2.15]],.061,gold)
 yard.plank([1.16,.45,.73],[s*2.7,.74,0],0x7d318d)}}else if(style==='sambuk'){for(const s of [-1,1]){yard.curl([[s*2,.7,0],[s*3,1.3,0],[s*2.7,2.1,0],[s*2.1,1.8,0]],.12,gold);yard.plank([1.3,.57,1.45],[s*1.86,.89,0],0x008891)}}else if(style==='dugout'){for(const s of [-1,1]){yard.curl([[s*1.9,.65,0],[s*3.1,.94,0],[s*3.7,1.66,0]],.12,0x964025);for(let j=-3;j<=3;j++)yard.plank([.32,.42,.13],[j*.65,.64,s*.93],j%2?gold:0x9a3823)}}else if(style==='umiak'){for(const s of [-1,1]){yard.curl([[s*1.6,.64,0],[s*3,.86,0],[s*3.36,1.22,0]],.16,0xd1ffff);for(let i=-3;i<=3;i++)yard.curl([[i*.69,.71,s*.71],[i*.69,.38,s*1.44],[i*.69,.11,s*1.71]],.066,gold)}}else if(style==='riverBarge'){for(const s of [-1,1]){yard.plank([1,.84,1.42],[s*2,.94,0],0xae173e);yard.curl([[s*2,.71,0],[s*3,1.25,0],[s*3,1.9,0]],.12,gold)}}else if(style==='felucca'){for(const s of [-1,1]){for(let j=-2;j<=2;j++)yard.plank([.46,.63,.14],[j*.88,.84,s*.92],j%2?0x218b97:gold);yard.curl([[s*2,.76,0],[s*3.2,1.66,0],[s*2.85,1.81,0]],.12,gold)}}else if(style==='triremeRace'){for(const s of [-1,1]){for(let i=-3;i<=3;i++)yard.curl([[i*.67,.56,s*.74],[i*.67+.38,.32,s*1.12],[i*.67+.7,.04,s*2.08]],.085,gold);yard.plank([1,.76,1.1],[s*2,.93,0],0x983421)}}else if(style==='reedRaft'){for(const s of [-1,1]){for(let i=-2;i<=2;i++)yard.curl([[s*1.1,.37,i*.28],[s*3,.88,i*.25],[s*3.1,1.71,i*.17]],.139,0xe2be74);yard.plank([.51,.71,1.42],[s*1.47,.73,0],0xc6372e)}}else if(style==='riverPirogue'){for(const s of [-1,1]){for(let i=-2;i<=2;i++)yard.plank([.29,.49,.21],[i*.85,.73,s*.89],gold);yard.curl([[s*1.65,.53,0],[s*3.35,.93,0],[s*3.52,1.97,0]],.174,0x342789)}}else if(style==='dhow'){
 for(const s of [-1,1]){
 yard.curl([[s*2,.68,0],[s*3.1,1.27,0],[s*3.55,2.35,0],[s*3.14,2.09,0]],.12,gold)
 for(let j=-4;j<=4;j++)yard.plank([.46,.36,.15],[j*.49,.67,s*(1-.05*j*j)],j%2?0xb42759:gold)
 }
 } else if(style==='junk'){
 for(const s of [-1,1]){
 yard.plank([1.3,.75,1.35],[s*2,.99,0],red)
 for(let i=0;i<4;i++)yard.plank([1.8-i*.3,.14,1.9-i*.33],[s*2,1.42+i*.14,0],i===0?gold:0x19504c)
 yard.spar([s*2.7,.78,0],[s*3.47,1.8,0],.17,gold)
 }
 } else if (style === 'canoe') {
    for (const s of [-1, 1]) {
      for (let j = -4; j <= 4; j++) {
        const x = j * 0.59,
          z = s * 1.41
        yard.plank([0.64, 0.35, 0.37], [x, 0.21 + 0.027 * x * x, z], j % 2 ? gold : red)
        yard.spar([x, 0.72, s * 0.79], [x, 0.25, z], 0.081, pine)
        yard.spar([x, 0.77, s * 0.72], [x + 0.54, 0.01, s * 2.15], 0.045, ivory, 0.13)
      }
      yard.spar([-2.28, 0.75, 0], [-3.4, 1.86, s * 0.66], 0.24, 0x118978, 0.04)
    }
  } else if (style === 'coaster') {
    // Planked stern pavilion, rowing galleries and high curved prow.
    for (const s of [-1, 1]) {
      for (let j = 0; j < 6; j++) {
        const x = -1.87 + j * 0.54
        yard.spar([x, 0.72, s * 0.79], [x + 0.48, 0.05, s * 1.72], 0.046, pine, 0.084)
      }
      for (const x of [1.19, 1.65, 2.1]) yard.spar([x, 0.8, s * 0.44], [x, 1.88, s * 0.44], 0.052, red)
      yard.plank([1.13, 0.45, 0.06], [1.65, 1.25, s * 0.44], ivory)
      yard.spar([-2.36, 0.88, 0], [-3.63, 1.77, s * 0.26], 0.147, red, 0.058)
    }
    for (let i = -4; i <= 4; i++)
      yard.plank([1.57, 0.097, 0.18], [1.65, 2.11 - 0.021 * i * i, i * 0.16], i % 2 ? 0x29716b : 0x418487)
    for (const s of [-1, 1]) {
      for (let j = -5; j <= 5; j++) {
        const x = j * 0.48
        yard.plank(
          [0.48, 0.46, 0.075],
          [x, 0.79 + 0.019 * x * x, s * (0.96 - 0.075 * x * x)],
          j % 2 ? 0x313555 : 0x484365,
        )
      }
      yard.spar([s * 2.52, 0.8, 0], [s * 3.47, 1.41, 0], 0.135, pine, 0.084)
    }
  } else if (style === 'sun barge') {
    for (const side of [-1, 1]) {
      for (let j = -3; j <= 3; j++) {
        const x = j * 0.54
        yard.spar([x, 0.73, side * 0.73], [x + 0.48, 0.027, side * 1.72], 0.041, pine, 0.076)
      }
      for (const x of [1.32, 2.18]) yard.spar([x, 0.84, side * 0.39], [x, 1.69, side * 0.39], 0.051, gold)
      yard.plank([1.13, 0.37, 0.075], [1.76, 1.05, side * 0.41], 0x176577)
      yard.plank([1.36, 0.1, 0.61], [1.74, 1.72, side * 0.3], gold)
      const curve: Point[] = [
        [side * 2.7, 0.84, 0],
        [side * 3.35, 1.35, 0],
        [side * 3.66, 1.94, 0],
        [side * 3.6, 2.34, 0],
      ]
      yard.curl(curve, 0.12, pine)
      for (let j = -2; j <= 2; j++)
        yard.spar(
          [side * 3.6, 2.2, 0],
          [side * (3.6 + j * 0.12), 2.6 - Math.abs(j) * 0.08, 0],
          0.06,
          j % 2 ? 0x196471 : gold,
          0.095,
        )
      for (let j = -6; j <= 6; j++) {
        const x = j * 0.42,
          z = side * (0.968 - 0.075 * x * x)
        yard.plank([0.3, 0.15, 0.065], [x, 0.59 + 0.013 * x * x, z], j % 2 ? gold : 0x196471)
      }
    }
  } else {
    shields(yard)
    ends(yard)
  }
  if (!moored) rig(yard, style)
  coil(yard, -2.5, 0.98, 0, 0.26)
  return yard.finish()
}

export function rowboat(): T.Group {
  const yard = new Shipyard()
  hull(yard, true)
  coil(yard, -0.34, 0.17, -0.097, 0.182)
  for (const side of [-1, 1]) {
    const z = side * 0.265
    yard.spar([-0.88, 0.296, z], [0.92, 0.296, z], 0.026, pine, 0.024)
    yard.spar([-0.55, 0.296, z], [-0.275, 0.296, z], 0.031, tar)
    yard.spar([0.4, 0.296, z], [0.47, 0.296, z], 0.035, gold, 0.036, true)
    yard.plank([0.36, 0.044, 0.116], [0.832, 0.296, z], red)
    yard.plank([0.053, 0.046, 0.117], [0.92, 0.296, z], ivory)
  }
  yard.spar([0.392, 0.138, 0], [0.392, 0.4, 0], 0.11, pine, 0.131)
  yard.spar([0.392, 0.37, 0], [0.392, 0.4, 0], 0.14, iron)
  yard.spar([0.392, 0.16, 0], [0.392, 0.19, 0], 0.121, iron)
  yard.spar([0.392, 0.4, 0], [0.392, 0.404, 0], 0.117, tar)
  yard.curl(
    [
      [0.392, 0.392, -0.131],
      [0.392, 0.526, 0],
      [0.392, 0.392, 0.131],
    ],
    0.012,
    iron,
  )
  return yard.finish()
}
