export const wings = ['airbow', 'bomber', 'airlift'] as const
export type Wing = (typeof wings)[number]
export function flying(kind: string): kind is Wing {
  return wings.some((v) => v === kind)
}
export const flight = { height: 3.3, scale: 0.76, capacity: 4, radius: 3.5, landing: 1.55, siege: 4 }
export const airframes: Partial<Record<string, readonly [number, number, number, number]>> = {
  fjord: [34, 1, 0, 0x164865],
  horizon: [35, 2, 3, 0x007ab0],
  japan: [5, 36, 4, 0xcf3656],
  china: [7, 6, 37, 0xb82c21],
  india: [38, 8, 9, 0xcf2866],
  france: [11, 10, 39, 0x325bbf],
  greece: [13, 40, 12, 0x71269c],
  mexicana: [15, 14, 41, 0x009382],
  atlantis: [16, 17, 42, 0x0086a1],
  persia: [19, 43, 18, 0x007e88],
  morocco: [44, 20, 21, 0x077261],
  rus: [22, 23, 45, 0xad163b],
  woodland: [25, 24, 46, 0xac4424],
  arctic: [47, 27, 26, 0x2482ba],
  amazons: [29, 28, 48, 0x99242a],
  andes: [30, 31, 49, 0xd33042],
  mali: [33, 50, 32, 0x443798],
  fae: [51, 52, 53, 0x58ab38],
  pelagia: [54, 55, 56, 0x8541dc],
  axiom: [57, 58, 59, 0xf98b23],
}
