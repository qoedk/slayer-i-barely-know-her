import type { Batch } from './craft'

export function crest(g: Batch, style: string, y: number, colour: number) {
  const gold = 0xffcf5a
  switch (style) {
    case 'keep':
      for (const d of [-1, 1]) {
        g.box([d * 0.57, y + 0.28, 0], [1.3, 0.22, 0.85], 0x292639, [0, 0, -d * 0.29])
        g.box([d * 1.21, y + 0.18, 0], [0.38, 0.19, 0.85], gold, [0, 0, d * 0.42])
      }
      break
    case 'pagoda':
      for (let i = 0; i < 3; i++)
        g.box([0, y + 0.15 + i * 0.3, 0], [2.65 - i * 0.61, 0.27, 1.2 - i * 0.23], i === 1 ? gold : colour)
      break
    case 'courtyard':
      g.ball([0, y + 0.39, 0], [0.5, 0.5, 0.13], gold)
      for (const d of [-1, 1]) g.box([d * 0.8, y + 0.23, 0], [1.09, 0.24, 0.25], colour, [0, 0, d * 0.27])
      break
    case 'haveli':
      for (const d of [-1, 0, 1]) {
        g.ball([d * 0.82, y + 0.13, 0], [0.45, d ? 0.32 : 0.65, 0.44], colour)
        g.rod([d * 0.82, y + 0.28, 0], [d * 0.82, y + (d ? 0.66 : 1), 0], 0.13, gold, 0.02)
      }
      break
    case 'gothic':
      for (const d of [-1, 1]) g.rod([d, y, 0], [d, y + 1.23, 0], 0.4, colour, 0.02, 4)
      g.box([0, y + 0.24, 0], [1.27, 0.48, 0.51], gold)
      break
    case 'terrace':
      for (const d of [-1, 1])
        for (let i = 0; i < 3; i++)
          g.box([d * (0.88 - i * 0.32), y + 0.16 + i * 0.29, 0], [0.6, 0.32, 0.6], i === 1 ? gold : colour)
      break
    case 'reef':
      for (let i = -2; i <= 2; i++)
        g.rod([i * 0.17, y, 0], [i * 0.42, y + 1 - 0.12 * Math.abs(i), 0], 0.1, gold, 0.23)
      break
    case 'marble':
      for (const d of [-1, 1]) g.box([d * 0.49, y + 0.24, 0], [1.24, 0.24, 1.13], gold, [0, 0, -d * 0.48])
      break
    case 'turquoise':
      g.ball([0, y + 0.18, 0], [0.76, 0.64, 0.62], colour)
      g.rod([0, y + 0.7, 0], [0, y + 1.14, 0], 0.14, gold, 0.025)
      break
    case 'bark':
      for (const d of [-1, 1]) g.rod([-d * 0.65, y, 0], [d * 0.86, y + 0.94, 0], 0.15, gold, 0.09)
      break
    case 'snowhouse':
      for (const d of [-1, 1]) g.ball([d * 0.47, y, 0], [0.54, 0.52, 0.55], 0xe9f9ff)
      break
    case 'kremlin':
      for (const d of [-1, 0, 1]) {
        const h = y + (d ? 0.38 : 0.8)
        g.rod([d * 0.61, y, 0], [d * 0.61, h, 0], 0.2, colour, 0.37)
        g.rod([d * 0.61, h, 0], [d * 0.61, h + 0.42, 0], 0.37, gold, 0.025)
      }
      break
    case 'kasbah':
      for (const d of [-1, 0, 1]) g.box([d * 0.67, y + 0.26, 0], [0.42, 0.55, 0.81], gold)
      break
    case 'arenaFort':
      for (const d of [-1, 1]) g.rod([d * 0.39, y, 0], [d * 1.07, y + 0.98, 0], 0.32, gold, 0.04)
      break
    case 'terraceHouse':
      for (let i = 0; i < 3; i++)
        g.box([0, y + 0.15 + i * 0.29, 0], [1.64 - i * 0.54, 0.3, 0.92 - i * 0.2], i === 1 ? colour : gold)
      break
    case 'dandelion':
      for(let j=0;j<7;j++)g.ball([.43*Math.sin(j*.898),y+.45+.43*Math.cos(j*.898),0],[.21,.2,.17],0xfffcdc)
      g.ball([0,y+.45,0],[.31,.31,.24],gold)
      break
    case 'upfall':
      g.ball([0,y+.52,0],[.72,.4,.58],colour)
      for(const j of [-1,0,1])g.rod([j*.26,y+.49,0],[j*.42,y-.08,0],.09,0x88ffff,.02)
      break
    case 'presswork':
      for(const j of [-1,0,1])g.box([j*.45,y+.42,0],[.33,j===0?1.32:.8,.42],j?gold:colour)
      break
    case 'banco':
      g.rod([0, y, 0], [0, y + 1.05, 0], 0.54, colour, 0.22, 4)
      for (const h of [0.3, 0.71]) g.box([0, y + h, 0], [1.56, 0.13, 0.23], gold)
      break
  }
}
