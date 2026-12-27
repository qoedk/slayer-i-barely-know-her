import { courtFor } from './registry'
import type { Story } from '../data/stories'
import type { Run } from '../sim/stories'
import { resolve } from '../sim/stories'
import { factionSlug } from '../data/dynasty'

export function storyName(i: number, story: Story = 'byoc') {
  const court = courtFor(i)
  return story === 'takeover' && court.id === 'persia' ? 'Shah Nuff' : court.queen.name
}
export function dramatis(r: Run) {
  const x = resolve(r)
  return {
    hero: r.hero,
    friend: r.friend,
    rival: r.rival,
    shah: factionSlug('persia')!,
    sari: factionSlug('india')!,
    yrsa: factionSlug('vikings')!,
    autumn: factionSlug('woodland')!,
    never: factionSlug('egypt')!,
    yumi: factionSlug('japan')!,
    joan: factionSlug('france')!,
    jade: factionSlug('china')!,
    hippolyta: factionSlug('amazons')!,
    aqua: factionSlug('atlantis')!,
    player: x.player,
    enemy: x.enemy,
    hostess: x.out,
    contender: x.contender,
    neighbour: x.neighbour,
  }
}
export type Character = keyof ReturnType<typeof dramatis>
