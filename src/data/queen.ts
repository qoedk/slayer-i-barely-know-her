import type { Look } from '../sim/court'

export type QueenDesign = {
  head: 'fae' | 'pelagia' | 'axiom' | 'bonnet' | 'fins' | 'curls' | 'veil' | 'autumn' | 'hoodTrim' | 'kokoshnik' | 'diademBraid' | 'eaglePlume' | 'plumeBand' | 'turbanFold' | 'jasmine' | 'phoenix' | 'plain' | 'braids' | 'bob' | 'bun' | 'coils'
  regalia: 'fae' | 'pelagia' | 'axiom' | 'france' | 'atlantis' | 'greece' | 'persia' | 'woodland' | 'arctic' | 'rus' | 'morocco' | 'amazons' | 'andes' | 'mali' | 'india' | 'china' | 'plain' | 'fjord' | 'horizon' | 'japan' | 'mexicana'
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

export const mexicanaQueen: QueenDesign = {
  ...structuredClone(blankQueen),
  head: 'coils',
  regalia: 'mexicana',
  complexion: 0xb76a46,
  scale: [1.04, 1, 1],
  stance: -0.21,
  body: [1.05, 0.97, 1],
  stride: 1.07,
  sway: 0.067,
  makeup: {
    iris: 0x522419,
    blush: 0xcf5340,
    contour: 0x793329,
    shadow: 0x123845,
    lid: 0x19ad93,
    lip: 0xcd1740,
    wing: true,
  },
}

export const chinaQueen: QueenDesign = {
 ...structuredClone(blankQueen),head:'phoenix',regalia:'china',complexion:0xe6a078,scale:[.97,1.04,1],stance:-.17,body:[.98,1.05,1],stride:.95,sway:.048,
 makeup:{iris:0x432224,blush:0xde6958,contour:0xa45237,shadow:0x61435e,lid:0xeeba42,lip:0xb31727,wing:true}
}

export const indiaQueen: QueenDesign = {
 ...structuredClone(blankQueen),head:'jasmine',regalia:'india',complexion:0xa05b39,scale:[1.03,1,1],stance:-.24,body:[1.05,1,1],stride:1.04,sway:.074,
 makeup:{iris:0x321926,blush:0xc14841,contour:0x682c24,shadow:0x341a44,lid:0x08bcb3,lip:0xe42262,wing:true}
}

export const franceQueen: QueenDesign = {
 ...structuredClone(blankQueen),head:'bonnet',regalia:'france',complexion:0xf1ba99,scale:[1,1,1],stance:-.16,body:[1,1,1],stride:1.04,sway:.057,
 wig:'copper',makeup:{iris:0x266577,blush:0xd77969,contour:0xa35142,shadow:0x214da5,lid:0xffbb33,lip:0xb71d46,wing:true}
}

export const atlantisQueen: QueenDesign = {
 ...structuredClone(blankQueen),head:'fins',regalia:'atlantis',complexion:0x995853,scale:[1,1,1],stance:-.16,body:[1,1,1],stride:1.04,sway:.057,
 wig:'silver',makeup:{iris:0x266577,blush:0xd77969,contour:0xa35142,shadow:0x008e91,lid:0xffbb33,lip:0xb71d46,wing:true}
}

export const greeceQueen: QueenDesign = {
 ...structuredClone(blankQueen),head:'curls',regalia:'greece',complexion:0xd98855,scale:[1,1,1],stance:-.16,body:[1,1,1],stride:1.04,sway:.057,
 wig:'raven',makeup:{iris:0x266577,blush:0xd77969,contour:0xa35142,shadow:0x772da0,lid:0xffbb33,lip:0xb71d46,wing:true}
}

export const persiaQueen: QueenDesign = {
 ...structuredClone(blankQueen),head:'veil',regalia:'persia',complexion:0xc78155,scale:[1,1,1],stance:-.16,body:[1,1,1],stride:1.04,sway:.057,
 wig:'raven',makeup:{iris:0x266577,blush:0xd77969,contour:0xa35142,shadow:0x007e88,lid:0xffbb33,lip:0xb71d46,wing:true}
}

export const woodlandQueen: QueenDesign = {
 ...structuredClone(blankQueen),head:'autumn',regalia:'woodland',complexion:0xa05b34,scale:[1,1,1],stance:-.16,body:[1,1,1],stride:1.04,sway:.057,
 wig:'raven',makeup:{iris:0x266577,blush:0xd77969,contour:0xa35142,shadow:0x9a3823,lid:0xffbb33,lip:0xb71d46,wing:true}
}

export const arcticQueen: QueenDesign = {
 ...structuredClone(blankQueen),head:'hoodTrim',regalia:'arctic',complexion:0xc17e56,scale:[1,1,1],stance:-.16,body:[1,1,1],stride:1.04,sway:.057,
 wig:'raven',makeup:{iris:0x266577,blush:0xd77969,contour:0xa35142,shadow:0x086388,lid:0xffbb33,lip:0xb71d46,wing:true}
}

export const rusQueen: QueenDesign = {
 ...structuredClone(blankQueen),head:'kokoshnik',regalia:'rus',complexion:0xf0bb9b,scale:[1,1,1],stance:-.16,body:[1,1,1],stride:1.04,sway:.057,
 wig:'copper',makeup:{iris:0x266577,blush:0xd77969,contour:0xa35142,shadow:0xae173e,lid:0xffbb33,lip:0xb71d46,wing:true}
}

export const moroccoQueen: QueenDesign = {
 ...structuredClone(blankQueen),head:'diademBraid',regalia:'morocco',complexion:0xb97548,scale:[1,1,1],stance:-.16,body:[1,1,1],stride:1.04,sway:.057,
 wig:'raven',makeup:{iris:0x266577,blush:0xd77969,contour:0xa35142,shadow:0x08756a,lid:0xffbb33,lip:0xb71d46,wing:true}
}

export const amazonsQueen: QueenDesign = {
 ...structuredClone(blankQueen),head:'eaglePlume',regalia:'amazons',complexion:0x9d563c,scale:[1,1,1],stance:-.16,body:[1,1,1],stride:1.04,sway:.057,
 wig:'raven',makeup:{iris:0x266577,blush:0xd77969,contour:0xa35142,shadow:0x983421,lid:0xffbb33,lip:0xb71d46,wing:true}
}

export const andesQueen: QueenDesign = {
 ...structuredClone(blankQueen),head:'plumeBand',regalia:'andes',complexion:0xab6742,scale:[1,1,1],stance:-.16,body:[1,1,1],stride:1.04,sway:.057,
 wig:'raven',makeup:{iris:0x266577,blush:0xd77969,contour:0xa35142,shadow:0xc6372e,lid:0xffbb33,lip:0xb71d46,wing:true}
}

export const maliQueen: QueenDesign = {
 ...structuredClone(blankQueen),head:'turbanFold',regalia:'mali',complexion:0x633219,scale:[1,1,1],stance:-.16,body:[1,1,1],stride:1.04,sway:.057,
 wig:'raven',makeup:{iris:0x266577,blush:0xd77969,contour:0xa35142,shadow:0x342789,lid:0xffbb33,lip:0xb71d46,wing:true}
}
