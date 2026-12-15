import type { Look } from '../sim/court'

export type QueenDesign = {
  head: 'plain' | 'braids' | 'bob'
  regalia: 'plain' | 'fjord' | 'horizon'
  complexion: number
  scale: [number, number, number]
  wig: Look['wig']
  beard: boolean
  stance: number
}

// An undecorated, fully animated fitting model. Never register it as a faction.
export const blankQueen: QueenDesign = {
  head: 'plain',
  regalia: 'plain',
  complexion: 0xc98e69,
  scale: [1, 1, 1],
  wig: 'raven',
  beard: false,
  stance: -0.2,
}
export const fjordQueen: QueenDesign = {
  ...blankQueen,
  head: 'braids',
  regalia: 'fjord',
  complexion: 0xf3ab86,
  wig: 'copper',
  beard: true,
  stance: -0.286,
}
export const horizonQueen: QueenDesign = {
  ...blankQueen,
  head: 'bob',
  regalia: 'horizon',
  complexion: 0xb9633e,
  scale: [0.96, 1.06, 1],
  stance: -0.17,
}
