import { lacewings, petals, sprout } from './sprites'

import { workwear } from '../fittings'
import { Sculpt, cream, gold, glint, shade, tau, type P } from '../queen/sculpt'

export type { Role as VillagerRole } from '../../data/life'
import type { Role as VillagerRole } from '../../data/life'
export const clothes = {
  fisher: { cloth: 0x1e6670, sash: 0xc66032, hair: 0x9c6f4a, skin: 0xf5af83, size: 1 },
  porter: { cloth: 0x51683a, sash: 0xda963f, hair: 0x412820, skin: 0xb96340, size: 1.04 },
  baker: { cloth: 0xb04e2f, sash: 0xffe6bc, hair: 0x703119, skin: 0xf9b88c, size: 1 },
  weaver: { cloth: 0x714463, sash: 0x93b9aa, hair: 0x321f20, skin: 0x935232, size: 0.97 },
  carpenter: { cloth: 0x465575, sash: 0x864128, hair: 0xc35221, skin: 0xf3b080, size: 1.04 },
  child: { cloth: 0xe9a235, sash: 0x468378, hair: 0xe2a348, skin: 0xe18b60, size: 0.658 },
}
export function wardrobe(role: VillagerRole, fabric: string) {
  const local = clothes[role]
  if (fabric === 'sprite')
    return { ...local, cloth: petals[role], sash: 0xffed87, skin: 0x88daa2, hair: 0x185358 }
 if(fabric==='fae')return {...local,cloth:role==='porter'?0x609938:0xffd12f,sash:0xfffad4,hair:0xeccba3}
 if(fabric==='pelagia')return {...local,cloth:0x6543be,sash:0x83f4ff,skin:0x9a8bff}
 if(fabric==='axiom')return {...local,cloth:0x343543,sash:0xff9a32,skin:0xad9585}
 if(fabric==='damask')return {...local,cloth:role==='porter'?0x214da5:role==='fisher'?0x267d90:role==='baker'?0xffd184:0xe9e1d7,sash:0x214da5,skin:0xf1ba99}
 if(fabric==='kelp')return {...local,cloth:role==='porter'?0x008e91:role==='fisher'?0x267d90:role==='baker'?0xffd184:0xe9e1d7,sash:0x008e91,skin:0x995853}
 if(fabric==='chiton')return {...local,cloth:role==='porter'?0x772da0:role==='fisher'?0x267d90:role==='baker'?0xffd184:0xe9e1d7,sash:0x772da0,skin:0xd98855}
 if(fabric==='brocade')return {...local,cloth:role==='porter'?0x007e88:role==='fisher'?0x267d90:role==='baker'?0xffd184:0xe9e1d7,sash:0x007e88,skin:0xc78155}
 if(fabric==='woven')return {...local,cloth:role==='porter'?0x9a3823:role==='fisher'?0x267d90:role==='baker'?0xffd184:0xe9e1d7,sash:0x9a3823,skin:0xa05b34}
 if(fabric==='sealskin')return {...local,cloth:role==='porter'?0x086388:role==='fisher'?0x267d90:role==='baker'?0xffd184:0xe9e1d7,sash:0x086388,skin:0xc17e56}
 if(fabric==='brocade')return {...local,cloth:role==='porter'?0xae173e:role==='fisher'?0x267d90:role==='baker'?0xffd184:0xe9e1d7,sash:0xae173e,skin:0xf0bb9b}
 if(fabric==='kasbah')return {...local,cloth:role==='porter'?0x08756a:role==='fisher'?0x267d90:role==='baker'?0xffd184:0xe9e1d7,sash:0x08756a,skin:0xb97548}
 if(fabric==='cuirass')return {...local,cloth:role==='porter'?0x983421:role==='fisher'?0x267d90:role==='baker'?0xffd184:0xe9e1d7,sash:0x983421,skin:0x9d563c}
 if(fabric==='alpacaWool')return {...local,cloth:role==='porter'?0xc6372e:role==='fisher'?0x267d90:role==='baker'?0xffd184:0xe9e1d7,sash:0xc6372e,skin:0xab6742}
 if(fabric==='indigoWrap')return {...local,cloth:role==='porter'?0x342789:role==='fisher'?0x267d90:role==='baker'?0xffd184:0xe9e1d7,sash:0x342789,skin:0x633219}
 if(fabric==='muslin')return {...local,cloth:role==='porter'?0xf9941d:role==='fisher'?0x197e89:role==='baker'?0xfa5163:0xf9e09d,sash:0xbe1859,hair:0x1d1521,skin:0x995332}
 if(fabric==='silk')return {...local,cloth:role==='porter'?0x137672:role==='fisher'?0x2b4051:0x992d21,sash:0xf2bc59,hair:0x201321,skin:0xd08b62}
  if (fabric === 'cotton' || fabric === 'quilt')
    return {
      ...local,
      cloth: role === 'child' ? 0xffad31 : 0xffe6bc,
      sash: {
        porter: 0x14867a,
        fisher: 0x1e6177,
        child: 0x99373a,
        baker: 0xc84527,
        weaver: 0xa42960,
        carpenter: 0xb2651f,
      }[role],
      skin: role === 'fisher' ? 0x9b5032 : 0xb76a46,
      hair: 0x231928,
    }
  if (fabric === 'indigo')
    return {
      ...local,
      cloth: {
        fisher: 0x285473,
        porter: 0x393e66,
        baker: 0xa43e52,
        weaver: 0x783969,
        carpenter: 0x306668,
        child: 0xee644d,
      }[role],
      sash: role === 'child' ? 0x394680 : 0xffbf61,
      skin: role === 'porter' ? 0xbe7953 : 0xedac83,
      hair: 0x201c2b,
    }
  if (fabric !== 'linen') return local
  const sash = {
    fisher: 0x168181,
    porter: 0xac5324,
    baker: 0xc98626,
    weaver: 0x215790,
    carpenter: 0x863932,
    child: 0x36a4a8,
  }[role]
  return { ...local, cloth: role === 'child' ? 0xf1ad48 : 0xffe6be, sash, hair: 0x241624 }
}
export const leather = 0x5c3022

// Each band shares the adjacent silhouette so garments stay joined when the figure turns.
function ring(g: Sculpt, y: number, w: number, d: number, h: number, col: number, z = 0) {
  g.surface(18, 1, (u, v) => [w * Math.sin(u * tau), y + h * v, d * Math.cos(u * tau) + z], col, true)
}

export function outfit(role: VillagerRole, fabric = 'wool', compact = false, style = '') {
  const g = new Sculpt(compact)
  if (fabric === 'sprite') lacewings(g, role)
  const trim = workwear(style)
  if(trim && role!=='child'){
    const [cloth,button,cord]=trim
    g.line([[-16,78,-14],[0,62,-21],[16,47,-15]],3.4,cord)
    g.line([[-16,78,14],[0,62,21],[16,47,15]],3.4,cloth)
    g.ball([10,55,18],[4,4,2],button,5)
    g.ball([17,44,12],[8,9,6],leather,6)
    g.line([[11,48,17],[21,48,15]],1.8,button)
    if (style === 'banco') {
      // Keep the folded shoulder cloth on the back, clear of the cargo and hammer.
      g.ball([-10, 77, -11], [17, 7, 9], cloth, 7, 0.26)
      for (let i = 0; i < 3; i++)
        g.line([[-20 + i * 6, 74, -15], [-25 + i * 7, 57 - 4 * i, -17]], 2.45, i === 1 ? button : cord, 5, 1)
    }
  }
  const { cloth, sash, skin } = wardrobe(role, fabric)
  const dress = role === 'baker' || role === 'weaver'
  const dye = shade(cloth)
  const hem = dress ? 15 : 32
  const flare = dress ? 25 : 20
  const profile = [
    [hem, flare],
    [hem + 2, flare + 0.5],
    [hem + 4, flare],
    [52, 17],
    [56, 17.4],
    [67, 20],
    [76, 21],
    [80, 18],
    [85, 8],
  ] as const
  const tunic = (u: number, v: number, pad = 0): P => {
    const [h, r] = profile[Math.round(v * (profile.length - 1))]!
    const a = u * tau
    const drape = (1 - v) ** 3 * Math.cos(a * 10)
    return [Math.sin(a) * (r + drape + pad), h, Math.cos(a) * (0.8 * r + drape + pad)]
  }
  g.surface(30, 8, tunic, (u, v) => dye(0.83 + 0.12 * Math.cos(u * tau * 10) * (1 - v) + 0.23 * v), true)
  ring(g, hem + 0.3, flare + 1.35, flare * 0.8 + 1.3, 1.8, sash)
  ring(g, hem + 3.1, flare + 1.2, flare * 0.8 + 1.1, 0.75, gold)
  g.ball([0, 82, 0], [10, 8, 9], skin, 8)
  if (fabric === 'wool') {
    if (role === 'porter') {
      for (const s of [-1, 1]) {
        g.line(
          [
            [s * 13, 42, -21],
            [s * 13, 86, -21],
            [s * 13, 95, -21],
          ],
          2.5,
          leather,
        )
        g.line(
          [
            [s * 12, 43, 14],
            [s * 12, 78, 15],
            [s * 12, 82, -21],
          ],
          2.3,
          leather,
        )
      }
      for (let j = 0; j < 4; j++)
        g.line(
          [
            [-16, 48 + 11 * j, -22],
            [16, 48 + 11 * j, -22],
          ],
          2.3,
          0xba7549,
        )
    } else if (role === 'fisher') {
      g.surface(14, 8, (u, v) => tunic((u - 0.5) * 0.37, v * 0.85, 2.1), 0x935232)
      for (let j = -2; j <= 2; j++) g.ball([j * 6, 56, 19 - j * j], [2.6, 3, 2.6], j % 2 ? cream : sash)
    } else if (role === 'weaver') {
      for (let j = 0; j < 5; j++)
        g.line(
          [
            [-17, 81 - j * 3, 11],
            [-1, 72 - j * 3, 20],
            [17, 63 - j * 3, 12],
          ],
          1.81,
          j % 2 ? glint : sash,
        )
      for (let j = 0; j < 3; j++) g.ball([21, 49 + j * 5, 9], [5, 4, 5], j % 2 ? cloth : sash)
    } else if (role === 'child') {
      ring(g, 81, 20, 19, 7, 0xb9412d)
      g.line(
        [
          [10, 79, 16],
          [19, 71, 20],
          [25, 54, 10],
        ],
        4,
        0xb9412d,
      )
    } else if (role === 'carpenter') {
      for (let j = 0; j < 4; j++)
        g.line(
          [
            [14 + j * 2, 43, -5],
            [18 + j * 2, 65, -6],
          ],
          1.5,
          j % 2 ? gold : leather,
        )
    } else if (role === 'baker') {
      g.line(
        [
          [-11, 56, 19],
          [0, 52, 21],
          [14, 50, 16],
        ],
        2,
        glint,
      )
      for (let j = 0; j < 5; j++) g.ball([9 * Math.sin(j * 3), 29 + j * 4, 20], [1.5, 1.2, 1], 0xffffff)
    }
  }
  if (fabric === 'cotton' || fabric === 'quilt') {
    g.surface(
      36,
      8,
      (u, v) => [
        (10 + 18 * v) * Math.sin(tau * u),
        84 - v * (19 + 8 * Math.cos(2 * tau * u)),
        (9 + 12 * v) * Math.cos(tau * u),
      ],
      (u, v) => (v > 0.77 ? gold : Math.floor(u * 24) % 3 ? sash : cream),
      true,
    )
    ring(g, 47, 21, 17, 8, sash)
    return g
  }
  if (fabric === 'indigo') {
    for (const s of [-1, 1])
      g.line(
        [
          [s * 9, 82, 8],
          [s * 6, 74, 15],
          [-s * 9, 57, 17],
        ],
        2,
        cream,
      )
    ring(g, 49, 21, 17, 11, sash)
    ring(g, 53, 21.5, 17.4, 2, cloth)
    return g
  }
  if (fabric === 'linen') {
    for (let i = 0; i < 3; i++)
      g.surface(
        20,
        1,
        (u, v) => {
          const radius = 11 + 4 * i + 4 * v
          return [radius * Math.sin(u * tau), 85 - i * 4 - v * 4, radius * 0.88 * Math.cos(u * tau)]
        },
        i === 1 ? gold : sash,
        true,
      )
    if (role === 'weaver')
      for (let j = 0; j < 3; j++) {
        g.line(
          [
            [-16, 78 - j * 4, 5],
            [-5, 63 - j * 4, 19],
            [15, 45 - j * 4, 14],
          ],
          2.33,
          j === 1 ? gold : sash,
        )
      }
    if (role === 'carpenter' || role === 'baker') {
      g.surface(
        14,
        12,
        (u, v) => tunic((u - 0.5) * (0.28 - v * 0.12), v * 0.78, 2.1),
        role === 'carpenter' ? leather : 0xfff9d1,
      )
      for (const s of [-1, 1])
        g.line(
          [
            [s * 13, 79, 10],
            [s * 9, 70, 17],
            [s * 7, 60, 18],
          ],
          1.74,
          sash,
        )
    } else g.surface(8, 6, (u, v) => tunic((u - 0.5) * 0.094, v * 0.5, 1.9), sash)
  } else if (dress || role === 'carpenter') {
    const apron = (u: number, v: number, pad = 0) => tunic((u - 0.5) * 0.24, v, 1.67 + pad)
    g.surface(8, 7, (u, v) => apron(u, (v * 7 + 1) / 8), sash)
    for (const a of [0.04, 0.96]) g.surface(1, 7, (u, v) => apron(a + 0.02 * u, (v * 7 + 1) / 8, 0.28), gold)
    for (const s of [-1, 1]) {
      g.line(
        [
          [s * 10, 81, 8],
          [s * 10, 76, 15],
          [s * 10, 68, 15],
        ],
        1.65,
        sash,
        5,
        3,
      )
      g.ball([s * 10, 72, 16], [2.25, 2.25, 1.16], gold, 6)
    }
  } else {
    // Short mantle with a triangular point at the back and an amber clasp.
    g.surface(
      18,
      3,
      (u, v) => {
        const a = u * tau,
          r = 11 + 14 * v
        return [r * Math.sin(a), 84 - 11 * v + Math.cos(a) * v * 5, 0.83 * r * Math.cos(a)]
      },
      sash,
      true,
    )
    g.ball([0, 76, 20.66], [3.3, 3.8, 1.88], gold, 7)
    g.ball([0, 76, 22.14], [1.92, 2.52, 1.28], cloth, 6)
  }
  ring(g, 51, 19.94, 16.65, 5, leather)
  g.ball([0, 53.45, 16.75], [3.7, 3.59, 1.4], gold, 6)
  g.ball([0, 53.45, 17.97], [1.85, 1.89, 0.44], leather, 5)
  g.ball([16.65, 46, 8.5], [5.3, 6.1, 4.55], 0x93512e, 7)
  g.ball([16.55, 49, 9.33], [5.25, 3, 4.6], leather, 6)
  g.ball([16.55, 48.5, 13.74], [1.14, 1.14, 0.55], glint, 5)
  return g
}

export function head(role: VillagerRole, seed: number, fabric = 'wool', compact = false) {
  const g = new Sculpt(compact)
  const { skin, hair, sash } = wardrobe(role, fabric)
  const beard = role === 'fisher' || role === 'porter' || role === 'carpenter'
  const locks = role === 'fisher' && seed % 2 === 0 ? 0xc7b9a2 : hair
  const fur = shade(locks)
  const hood = role === 'fisher' || role === 'child' || role === 'baker'
  const blush = shade(skin)
  g.ball([0, 0, 0], [18.54, 18.3, 17.37], (u, v) => blush(0.69 + 0.44 * Math.sin(Math.PI * v)), 16)
  g.ball([0, -3.3, 16.84], [3.48, 2.7, 2.86], blush(1.05), 8)
  g.line(
    [
      [-4.7, -6.42, 15.6],
      [-0.35, -7.72, 15.98],
      [4.58, -6.17, 15.62],
    ],
    [0.17, 0.82, 0.16],
    0x642017,
    5,
    5,
  )
  for (const s of [-1, 1]) {
    g.ball([s * 17.74, -2, 0.75], [2.84, 4.26, 3.19], skin, 6)
    g.ball([s * 7, 0.39, 15.93], [2.38, 3.48, 1.58], 0x271a1a, 8)
    g.ball([s * 6.66, 1.59, 17.47], [0.83, 0.91, 0.51], 0xfffbea, 5)
    g.ball([s * 9.91, -3.58, 14.18], [2.56, 1.11, 0.81], blush(0.73), 5)
    g.line(
      [
        [s * 3.48, 5.24, 16.43],
        [s * 7.48, 6.9, 14.83],
        [s * 11.7, 5.34, 12.43],
      ],
      [0.78, 1.61, 0.3],
      locks,
      5,
      5,
    )
    if (role === 'weaver' || role === 'baker') g.ball([s * 19, -5.37, 2], [1.44, 2.18, 1.62], gold, 6)
  }
  if (fabric === 'sprite') {
    sprout(g, role, skin)
    return g
  }
  if(fabric==='damask'){
 g.ball([0,7,-4],[21,11,20],hair)
 if(role==='child'){g.ball([0,18,-6],[11,8,11],hair);return g}
 if(role==='fisher')g.ball([0,8,0],[30,3,28],sash)
 g.ball([0,10,0],[24,7,23],sash)
 g.ball([4,16,-2],[21,7,22],role==='baker'||role==='weaver'?cream:sash)
 g.line([[9,15,0],[16,23,-3],[27,27,-11]],[1,4,.1],gold)
 return g
 }
 if(fabric==='kelp'){
 g.ball([0,7,-4],[21,11,20],hair)
 if(role==='child'){g.ball([0,18,-6],[11,8,11],hair);return g}
 if(role==='fisher')g.ball([0,8,0],[30,3,28],sash)
 for(let j=-3;j<=3;j++)g.line([[j*4,7,0],[j*7,17,0],[j*9,31-Math.abs(j)*6,-8]],[4,6,.1],j%2?sash:0xff7c73)
 return g
 }
 if(fabric==='chiton'){
 g.ball([0,7,-4],[21,11,20],hair)
 if(role==='child'){g.ball([0,18,-6],[11,8,11],hair);return g}
 if(role==='fisher')g.ball([0,8,0],[30,3,28],sash)
 for(let j=0;j<12;j++)g.ball([20*Math.sin(tau*j/12),10,19*Math.cos(tau*j/12)],[6,6,6],hair)
 for(const s of [-1,1])for(let i=0;i<5;i++)g.ball([s*(3+i*4),10+i,20-i*2],[3,6,2],0x859435,8,s*.72)
 return g
 }
 if(fabric==='brocade'){
 g.ball([0,7,-4],[21,11,20],hair)
 if(role==='child'){g.ball([0,18,-6],[11,8,11],hair);return g}
 if(role==='fisher')g.ball([0,8,0],[30,3,28],sash)
 g.ball([0,13,0],[24,9,23],sash);g.ball([0,19,0],[19,7,18],cream);g.ball([0,14,21],[4,6,3],gold)
 return g
 }
 if(fabric==='woven'){
 g.ball([0,7,-4],[21,11,20],hair)
 if(role==='child'){g.ball([0,18,-6],[11,8,11],hair);return g}
 if(role==='fisher')g.ball([0,8,0],[30,3,28],sash)
 for(const s of [-1,1])g.line([[s*13,12,-7],[s*18,1,-9],[s*18,-19,-12]],[7,6,3],hair);g.ball([0,8,0],[22,3,22],sash)
 return g
 }
 if(fabric==='sealskin'){
 g.ball([0,7,-4],[21,11,20],hair)
 if(role==='child'){g.ball([0,18,-6],[11,8,11],hair);return g}
 if(role==='fisher')g.ball([0,8,0],[30,3,28],sash)
 for(let j=0;j<20;j++)g.ball([22*Math.cos(j*.314),22*Math.sin(j*.314),4],[6,6,8],cream);g.ball([0,5,-11],[25,22,18],sash)
 return g
 }
 if(fabric==='brocade'){
 g.ball([0,7,-4],[21,11,20],hair)
 if(role==='child'){g.ball([0,18,-6],[11,8,11],hair);return g}
 if(role==='fisher')g.ball([0,8,0],[30,3,28],sash)
 g.ball([0,13,0],[24,12,22],sash);for(let i=0;i<14;i++)g.ball([21*Math.cos(i*.449),8,20*Math.sin(i*.449)],[6,5,6],cream)
 return g
 }
 if(fabric==='kasbah'){
 g.ball([0,7,-4],[21,11,20],hair)
 if(role==='child'){g.ball([0,18,-6],[11,8,11],hair);return g}
 if(role==='fisher')g.ball([0,8,0],[30,3,28],sash)
 g.ball([0,13,0],[24,9,23],sash);g.ball([4,19,-3],[17,7,18],cream);g.line([[14,16,6],[24,6,3],[25,-9,1]],3,gold)
 return g
 }
 if(fabric==='cuirass'){
 g.ball([0,7,-4],[21,11,20],hair)
 if(role==='child'){g.ball([0,18,-6],[11,8,11],hair);return g}
 if(role==='fisher')g.ball([0,8,0],[30,3,28],sash)
 g.ball([0,8,0],[22,4,22],sash);for(let i=0;i<5;i++)g.ball([0,17-i*5,-17-i*3],[8,8,9],hair)
 return g
 }
 if(fabric==='alpacaWool'){
 g.ball([0,7,-4],[21,11,20],hair)
 if(role==='child'){g.ball([0,18,-6],[11,8,11],hair);return g}
 if(role==='fisher')g.ball([0,8,0],[30,3,28],sash)
 g.ball([0,10,0],[22,4,22],sash);for(const s of [-1,1])g.line([[s*15,10,-8],[s*22,19,-9],[s*26,27,-11]],[4,5,.21],gold)
 return g
 }
 if(fabric==='fae'){
 for(const s of [-1,1])g.ball([s*23,-19,-21],[16,31,4],0xbbf6ec,10,-s*.65)
 g.ball([0,9,-3],[21,11,20],hair)
 for(let j=0;j<6;j++)g.ball([11*Math.sin(j),19,11*Math.cos(j)],[7,4,7],gold)
 return g
 }
 if(fabric==='pelagia'){
 g.ball([0,13,-2],[27,14,27],sash)
 for(const s of [-1,1])g.ball([s*19,-6,-5],[4,21,6],0x914cff)
 return g
 }
 if(fabric==='axiom'){
 g.ball([0,7,-4],[23,14,22],0x343543,5)
 g.ball([0,4,18],[16,2,4],sash)
 return g
 }
 if(fabric==='indigoWrap'){
 g.ball([0,7,-4],[21,11,20],hair)
 if(role==='child'){g.ball([0,18,-6],[11,8,11],hair);return g}
 if(role==='fisher')g.ball([0,8,0],[30,3,28],sash)
 for(let j=0;j<3;j++)g.ball([j*2,9+j*6,0],[24-j,8,22-j],j===1?gold:sash,10,.21-j*.17)
 return g
 }
 if(fabric==='muslin'){
 g.ball([0,8,-3],[20,12,17],hair)
 if(role==='child'||role==='weaver'){g.ball([0,16,-7],[12,11,12],hair);for(const s of [-1,1])g.ball([s*11,14,-4],[4,5,4],gold);return g}
 if(role==='fisher')g.ball([0,11,0],[32,3.8,28],0x178477)
 for(let i=0;i<4;i++)g.ball([0,12+i*4,-1],[24-i*2,6,21-i],i===2?gold:role==="baker"?0xffe6ad:role==="carpenter"?0xf3841d:sash,10,i%2?.15:-.14)
 g.ball([0,17,20],[3,4,3],gold)
 return g
 }
 if(fabric==='silk'){
 g.ball([0,9,-4],[20,12,19],hair)
 if(role==='fisher'||role==='porter'||role==='carpenter'){
 for(let i=0;i<8;i++)g.ball([0,12+i*2,0],[34-3*i,2,34-3*i],i===1?sash:0xd19742)
 }else{g.ball([0,22,-7],[10,10,10],hair);g.line([[-16,22,-7],[16,25,-7]],1.5,sash)}
 return g
 }
  if (fabric === 'cotton' || fabric === 'quilt') {
    g.ball([0, 8, -5], [20, 12, 18], hair)
    ring(g, 7, 21, 20, 5, sash)
    if (fabric === 'quilt') return g
    if (role === 'fisher') g.ball([0, 14, -3], [32, 5, 29], 0xd79842)
    if (role === 'porter')
      g.line(
        [
          [-19, 6, 0],
          [0, 11, 17],
          [19, 6, 0],
        ],
        3,
        cream,
      )
    if (role === 'carpenter') g.ball([0, 13, -16], [10, 12, 11], hair)
    if (role === 'weaver') for (const s of [-1, 1]) g.ball([s * 17, 11, -7], [9, 10, 8], hair)
    if (role === 'baker') g.ball([0, 15, -3], [20, 14, 20], cream)
    if (role === 'child')
      g.line(
        [
          [0, 15, -3],
          [7, 31, -5],
        ],
        [5, 1],
        sash,
      )
    return g
  }
  if (fabric === 'indigo') {
    g.ball([0, 9, -3], [20, 12, 18], hair, 14)
    if (role === 'fisher') {
      g.surface(
        24,
        5,
        (u, v) => [30 * v * Math.sin(tau * u), 29 - 18 * v, 30 * v * Math.cos(tau * u)],
        0xd3a05a,
        true,
      )
      ring(g, 11, 30, 30, 1.7, 0x965738)
    } else if (role === 'carpenter') {
      ring(g, 7, 21, 21, 6, cream)
      for (const s of [-1, 1]) g.ball([s * 7, 8, -20], [9, 4, 4], cream, 8, s * 0.4)
    } else if (role === 'baker') {
      g.ball([0, 14, -4], [21, 12, 20], cream, 14)
      ring(g, 8, 21, 20, 3, 0xa43e52)
    } else if (role === 'weaver') {
      g.ball([0, 19, -7], [12, 10, 9], hair, 14)
      g.line(
        [
          [-22, 10, -3],
          [26, 22, -3],
        ],
        1.37,
        gold,
      )
      g.ball([23, 21, -3], [5, 5, 4], 0xff7299, 9)
    } else if (role === 'child') {
      for (const s of [-1, 1]) g.ball([s * 16, 13, -4], [8, 8, 8], hair, 10)
    } else {
      g.ball([0, 21, -8], [9, 9, 10], hair, 10)
      ring(g, 10, 20, 19, 3, sash)
    }
    return g
  }
  if (fabric === 'linen') {
    const wrap = role === 'baker' || role === 'fisher' || role === 'carpenter'
    const colour = wrap ? cream : hair
    g.ball([0, 10, -1], [19.9, 11, 18.9], colour, 14)
    for (const side of [-1, 1]) {
      g.line(
        [
          [side * 15, 12, -2],
          [side * 18, 1, -2],
          [side * 19, role === 'child' ? -6 : -15, -4],
        ],
        [5, 4.7, 5.6],
        colour,
        8,
      )
      g.ball([side * 17, -7, 7], [1.45, 2.4, 1.6], gold, 7)
    }
    ring(g, 8, 20.6, 18.8, 3.8, sash)
    ring(g, 11.8, 20.5, 18.7, 1, gold)
    if (role === 'fisher') {
      g.surface(
        36,
        9,
        (u, v) => [v * 32 * Math.sin(tau * u), 24 - 13 * v, v * 32 * Math.cos(tau * u)],
        (u, v) => (v > 0.9 ? 0x894122 : Math.floor(u * 36) % 2 ? 0xd89a4d : 0xf7cb84),
        true,
      )
      ring(g, 11, 32, 32, 2, sash)
    } else if (role === 'baker') {
      g.ball([0, 19, -4], [15, 11, 15], cream, 12)
      ring(g, 16, 19, 17, 3, 0xe89c45)
      g.ball([8, 26, -4], [9, 5, 8], cream, 10)
    } else if (role === 'weaver') {
      g.ball([0, 22, -4], [12, 10, 12], hair, 10)
      ring(g, 21, 13, 13, 4, sash, -4)
      for (const s of [-1, 1])
        for (let i = 0; i < 3; i++) {
          g.line(
            [
              [s * (12 + i * 3), 8, 2],
              [s * (17 + i * 2), 0, 1],
              [s * (16 + i * 3), -21 + i * 4, 4],
            ],
            1.62,
            i % 2 ? sash : hair,
          )
          g.ball([s * (16 + i * 3), -21 + i * 4, 4], [2, 2, 2], gold, 7)
        }
    } else if (role === 'carpenter') {
      g.line(
        [
          [-20, 12, -2],
          [0, 16, 18],
          [21, 12, -2],
        ],
        3,
        leather,
      )
      g.line(
        [
          [-18, 9, -4],
          [-22, 25, -5],
        ],
        1.5,
        0xd99054,
      )
    } else if (role === 'child') {
      g.line(
        [
          [8, 16, 1],
          [20, 12, 0],
          [24, -6, 2],
        ],
        [5, 4, 2],
        hair,
      )
      g.ball([24, -6, 2], [4, 4, 4], gold, 8)
    }
    return g
  }
  if (beard) {
    const length = role === 'fisher' ? 9 : role === 'porter' ? 3 : 7
    for (let i = -5; i <= 5; i++) {
      const k = i / 5,
        w = Math.sqrt(1 - k * k)
      g.line(
        [
          [k * 15.3, -4 - 6 * w, 3 + 12 * w],
          [k * 14, -11 - 4 * w, 4 + 10 * w],
          [k * 12, -14 - length * w - 6 * w, 6 + 7 * w],
        ],
        [2.46, 4.44, 1.04],
        fur(0.74 + 0.24 * Math.cos(i * 2)),
        6,
        4,
      )
    }
    for (const s of [-1, 1])
      g.line(
        [
          [s * 0.75, -4.88, 17.49],
          [s * 5.87, -5.21, 17.32],
          [s * 9.37, -7.28, 15.45],
          [s * 12.23, -5.88, 14.1],
        ],
        [1.71, 2.37, 1.71, 0.11],
        locks,
        6,
        6,
      )
  }
  // Cropped fringe at the forehead and longer hair at the nape.
  g.surface(
    20,
    6,
    (u, v) => {
      const a = u * tau,
        t = (0.5 - v) * Math.PI
      const l = Math.cos(t) * (19.1 + 0.73 * Math.sin(10 * a + 2.7 * v)) * (hood && v <= 0.5 ? 0.81 : 1)
      return [
        l * Math.sin(a),
        4 + (hood && v <= 0.5 ? 13 : 20) * Math.sin(t) + 13 * Math.cos(a) * v,
        0.97 * l * Math.cos(a) - 1.4,
      ]
    },
    (u, v) => fur(0.87 + 0.22 * Math.sin(10 * u * tau + v * 2)),
    true,
  )
  if (role === 'fisher' || role === 'child') {
    const c = role === 'fisher' ? (seed % 2 ? 0xbb4c29 : 0xe6a13d) : 0x267d74
    g.ball([0, 13, -4.1], [20.6, 14.9, 20.44], c, 12)
    g.ball([0, 10.6, -1.7], [22.36, 5.7, 21.5], c, 12)
    ring(g, 8.3, 21.87, 20.94, 1.38, role === 'child' ? glint : 0xffb05b, -1.7)
    g.ball([0, 26.67, -7.4], [4.52, 4.6, 4.75], role === 'child' ? cream : 0x823820, 7)
  } else if (role === 'baker') {
    g.ball([0, 11, -4], [20.46, 14.8, 19.94], cream, 12)
    g.ball([0, 10.7, -1.26], [21.4, 4.66, 20], sash, 12)
    for (const s of [-1, 1]) g.ball([s * 5, 6, -23], [5.7, 4.9, 4.89], cream, 6)
  } else {
    for (const s of [-1, 1]) {
      g.line(
        [
          [s * 0.19, 17, 8],
          [s * 6, 12.35, 13.54],
          [s * 14.5, 8, 11],
          [s * 16.5, 2, 7],
        ],
        [5.3, 6.45, 5.6, 1.94],
        fur(s === 1 ? 0.92 : 1.06),
        7,
        8,
      )
    }
    if (role === 'weaver') {
      g.ball([0, 21, -8], [11.68, 10.31, 11], locks, 10)
      ring(g, 16, 12, 10.5, 3, gold, -8)
      for (const s of [-1, 1]) {
        for (let j = 0; j < 7; j++) {
          g.ball(
            [s * (15 - (j % 2) * 2), 1 - j * 4.34, 7.6 + Math.min(11, 2.05 * j)],
            [3.51, 5, 3.75],
            fur(j % 2 ? 0.83 : 1.23),
            6,
            j % 2 ? 0.44 : -0.44,
          )
        }
        g.ball([s * 13.4, -23.25, 18.68], [3.44, 1.73, 3.89], gold, 6)
      }
    } else if (role === 'carpenter') {
      g.ball([0, 10, -16], [9.78, 9.15, 10.85], locks, 8)
      ring(g, 7.1, 20.4, 19.68, 4.41, leather, -1)
      g.ball([0, 9.1, 18.3], [2.5, 2.5, 1.6], gold, 6)
    } else {
      g.ball([0, 14, -16], [9.18, 8.15, 9.85], locks, 8)
      ring(g, 10.3, 9.58, 9.88, 2.38, gold, -16)
    }
  }
  return g
}
