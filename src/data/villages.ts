import type { Architecture } from './architecture'
import type { Landscape } from './landscapes'

// Frontage from west to east, then the back lane. The hall and pier entrances
// stay on the walkable waterfront. Recessed buildings open a small forecourt.
type Front = 'house' | 'tower' | 'boathouse'
type Village = {
  front: [Front, Front, Front]
  back: [Front, Front, Front]
  recess: number
  turn: number
  deck: number
  trim: number
  tree: Landscape['tree'] | 'palm' | 'cherry' | 'native'
  crop: 'wheat' | 'rice' | 'maize' | 'terraces'
  stone: number
}
const H = 'house',
  T = 'tower',
  B = 'boathouse'
function village(
  front: Village['front'],
  back: Village['back'],
  recess: number,
  turn: number,
  deck: number,
  trim: number,
  tree: Village['tree'],
  crop: Village['crop'],
  stone: number,
): Village {
  return { front, back, recess, turn, deck, trim, tree, crop, stone }
}
export const villages = {
  dandelion: village([H,H,B],[T,H,T],0.72,-0.23,0xa98950,0x679333,'cherry','maize',0x839867),
  upfall: village([B,B,T],[H,T,H],0.48,0.12,0x675599,0x57d5f7,'cedar','terraces',0x7759ac),
  presswork: village([T,T,B],[H,H,H],0.12,0,0x584d43,0xf3973e,'cypress','maize',0x5b5356),
  timber: village([B, H, H], [H, H, T], 0, 0.2, 0xa57049, 0x236b73, 'native', 'wheat', 0x53616b),
  courtyard: village([H, T, B], [H, H, T], 0.4, 0, 0xe1b178, 0x126383, 'palm', 'wheat', 0xc18a52),
  keep: village([B, H, T], [H, T, H], 0.85, 0.13, 0x633632, 0xd13620, 'cherry', 'rice', 0x454451),
  pagoda: village([T, B, T], [H, H, H], 0.1, 0, 0x96432e, 0x08765c, 'cedar', 'rice', 0x688877),
  haveli: village([H, B, H], [T, H, T], 0.65, 0.18, 0xc78558, 0xba205b, 'flame', 'rice', 0xc67c62),
  gothic: village([T, H, B], [H, T, H], 0.35, -0.12, 0x746153, 0x244692, 'cypress', 'wheat', 0x838794),
  reef: village([B, T, B], [H, H, H], 0.85, 0.32, 0xc0dfcf, 0x008e91, 'palm', 'rice', 0x528799),
  marble: village([H, H, T], [T, H, H], 0.2, 0, 0xe4cfad, 0x772da0, 'olive', 'wheat', 0xc1bcb3),
  turquoise: village([T, H, T], [H, H, H], 0.95, 0, 0xd1ae83, 0x007e88, 'cypress', 'rice', 0x609996),
  bark: village([H, B, T], [H, H, H], 0.7, -0.32, 0x80462a, 0x9a3823, 'flame', 'maize', 0x825c48),
  snowhouse: village([B, B, H], [H, T, H], 0.5, 0.3, 0x97b7be, 0x086388, 'pine', 'wheat', 0x849fb5),
  kremlin: village([T, B, H], [H, T, H], 0.25, 0.12, 0x774938, 0xae173e, 'pine', 'wheat', 0x773f3d),
  kasbah: village([H, T, H], [T, H, H], 0.9, -0.09, 0xd28a57, 0x08756a, 'palm', 'terraces', 0xb65536),
  arenaFort: village([H, T, T], [H, H, H], 0.6, 0.38, 0x995839, 0x983421, 'olive', 'wheat', 0x8e695b),
  terraceHouse: village([T, H, H], [H, H, T], 0.55, 0, 0x978573, 0xc6372e, 'cedar', 'terraces', 0x80695d),
  banco: village([B, T, H], [H, T, H], 0.35, -0.24, 0xaa6737, 0x342789, 'palm', 'maize', 0xae663a),
  terrace: village([B, H, B], [T, H, T], 0.15, 0.22, 0x977041, 0x168365, 'kapok', 'maize', 0x474156),
} satisfies Record<Architecture, Village>
