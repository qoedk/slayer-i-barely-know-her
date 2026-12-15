import type { Look } from '../sim/court'

export type QueenDesign = {
  head: 'plain' | 'braids' | 'bob' | 'bun'
  regalia: 'plain' | 'fjord' | 'horizon' | 'japan'
  complexion: number
  scale: [number, number, number]
  wig: Look['wig']
  beard: boolean
  stance: number
  body: [number, number, number]
  stride: number
  sway: number
  makeup: {
    iris: number
    blush: number
    contour: number
    shadow: number
    lid: number
    lip: number
    wing: boolean
  }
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
  body: [1, 1, 1],
  stride: 1,
  sway: 0.054,
  makeup: {
    iris: 0x35796f,
    blush: 0xe85f4b,
    contour: 0x9a422e,
    shadow: 0x904439,
    lid: 0xca7258,
    lip: 0xe13d62,
    wing: false,
  },
}
export const fjordQueen: QueenDesign = {
  ...structuredClone(blankQueen),
  head: 'braids',
  regalia: 'fjord',
  complexion: 0xf3ab86,
  wig: 'copper',
  beard: true,
  stance: -0.286,
}
export const horizonQueen: QueenDesign = {
  ...structuredClone(blankQueen),
  head: 'bob',
  regalia: 'horizon',
  complexion: 0xb9633e,
  scale: [0.96, 1.06, 1],
  stance: -0.17,
  body: [0.98, 1, 1],
  stride: 0.94,
  sway: 0.018,
  makeup: {
    iris: 0x884619,
    blush: 0xb84e36,
    contour: 0x602617,
    shadow: 0x1e5060,
    lid: 0x169897,
    lip: 0xe13d62,
    wing: true,
  },
}

export const japanQueen: QueenDesign = {
  ...structuredClone(blankQueen),
  head: 'bun',
  regalia: 'japan',
  complexion: 0xedac83,
  scale: [1, 1.02, 1],
  stance: -0.19,
  body: [1.02, 1, 1],
  stride: 0.91,
  sway: 0.028,
  makeup: {
    iris: 0x602e27,
    blush: 0xf86e72,
    contour: 0xa34642,
    shadow: 0x602547,
    lid: 0xd54d60,
    lip: 0xcd1238,
    wing: true,
  },
}
