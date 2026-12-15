import { blueprints } from './settlement'
export const sequences = [
  ...blueprints,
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
export const frames = 6
