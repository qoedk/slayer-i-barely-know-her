import { blueprints } from './settlement'
export const sequences = [
  // The airfield has its own national portrait atlas. The generic sheet is
  // indexed by this fixed list and must not shift wall, gate or tool rows.
  ...blueprints.filter(k => k !== 'hangar'),
  'wall',
  'gate',
  'road',
  'bridge',
  'temple',
  'grain',
  'timber',
  'ore',
  'build',
  'mend',
  'haul',
  'fish',
  'sail',
  'idle',
  'walk',
  'spirit',
  'valour',
  'arcane',
  'wreck',
  'rubble',
  'crown',
  'mount',
  'sinking',
] as const
export type Sequence = (typeof sequences)[number]
export type CommandIcon = Sequence | 'hangar'
export const frames = 6
