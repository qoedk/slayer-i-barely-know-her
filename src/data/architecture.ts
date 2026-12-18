import type { houses } from './dynasty'

// A draft can claim a new style before joining houses. Every published court must
// have an entry, and two owners cannot share a style, even through a copied pack.
export const architectureByCourt = {
  axiom: 'presswork',
  pelagia: 'upfall',
  fae: 'dandelion',
  fjord: 'timber',
  horizon: 'courtyard',
  japan: 'keep',
  china: 'pagoda',
  india: 'haveli',
  france: 'gothic',
  atlantis: 'reef',
  greece: 'marble',
  persia: 'turquoise',
  woodland: 'bark',
  arctic: 'snowhouse',
  rus: 'kremlin',
  morocco: 'kasbah',
  amazons: 'arenaFort',
  andes: 'terraceHouse',
  mali: 'banco',
  mexicana: 'terrace',
} as const satisfies Record<(typeof houses)[number]['id'], string> & Record<string, string>

export type Architecture = (typeof architectureByCourt)[keyof typeof architectureByCourt]
const styles = Object.values(architectureByCourt)
if (new Set(styles).size !== styles.length) throw Error('Duplicate court architecture')

export function ownsArchitecture(id: string, style: string) {
  return !!style?.trim() && Object.hasOwn(architectureByCourt, id) &&
    architectureByCourt[id as keyof typeof architectureByCourt] === style
}

export function architecture(style: string): Architecture {
  const match = styles.find((value) => value === style)
  if (!match) throw Error('Unknown court architecture: ' + style)
  return match
}

// Adding a style makes every incomplete renderer a type error.
export function missingArchitecture(style: never): never {
  throw Error('Missing building renderer for ' + style)
}
