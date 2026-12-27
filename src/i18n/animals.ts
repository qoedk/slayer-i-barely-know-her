import type { Neighbour } from './town'

export const pets = ['cat', 'goose', 'hen', 'raven', 'ducks'] as const
export type Pet = (typeof pets)[number]
type Species = Record<Pet, string>

const quay: Species = {
  cat: 'Dock cat',
  goose: 'Goose',
  hen: 'Hen',
  raven: 'Raven',
  ducks: 'Duck family',
}
const harbours: Partial<Record<string, Species>> = {
  fae: {
    cat: 'Bumblebee',
    goose: 'Ladybird',
    hen: 'Horned beetle',
    raven: 'Dragonfly',
    ducks: 'Caterpillars',
  },
  pelagia: {
    cat: 'Jelly kitten',
    goose: 'Star puff',
    hen: 'Moon dumpling',
    raven: 'Ribbon ray',
    ducks: 'Jellylets',
  },
  axiom: {
    cat: 'Tin kitten',
    goose: 'Brass gosling',
    hen: 'Clockwork kiwi',
    raven: 'Caliper bat',
    ducks: 'Tug pups',
  },
}
export const species = (court: string, key: Pet) => (harbours[court] ?? quay)[key]

export function neighbourLabel(court: string, key: Neighbour, label: string, clean: boolean) {
  if (!clean || !Object.hasOwn(quay, key)) return label
  return species(court, key as Pet) + label.slice(label.indexOf(' • '))
}

export function harbourReply(
  court: string,
  key: Neighbour,
  words: readonly string[],
  clean: boolean,
  visits: number,
) {
  return neighbourLabel(court, key, words[0]!, clean).split(' •')[0] + '  ·  ' + words[1 + (visits % 2)]
}

// One named scout per court. Regiment names stay on the production buttons.
// The skin ID comes from the same owner-specific art as the mount renderer.
export const scoutMounts: Record<string, readonly [string, string]> = {
  fjord: ['Fjord pony', 'Neigh Sayer'],
  hippo: ['Hippo', 'Hippo Critique'],
  sika: ['Sika stag', 'Oh Deer Me'],
  jaguar: ['Jaguar', 'Spot Check'],
  panda: ['Panda', 'Panda Monium'],
  blackbuck: ['Blackbuck', 'Buck the Trend'],
  boar: ['Wild boar', 'Boar de Boulogne'],
  walrus: ['Walrus', 'Tusk Me Anything'],
  ibex: ['Ibex', 'Ibex Your Pardon'],
  onager: ['Onager', 'Ass You Wish'],
  greywolf: ['Grey wolf', 'Howl Couture'],
  frostFox: ['Arctic fox', 'Sly and the Snow'],
  iceLynx: ['Snow lynx', 'Missing Lynx'],
  sandCat: ['Sand cat', 'Dune Me a Favour'],
  lioness: ['Lioness', 'Roar Talent'],
  vicuna: ['Vicuña', 'Fleece and Desist'],
  savannaBuffalo: ['Savanna buffalo', 'Cash Cowries'],
  dragonfly: ['Dragonfly', 'Pollen Position'],
  cometHare: ['Comet hare', 'Skip Trace'],
  reconFerret: ['Recon ferret', 'Ferret Wheel'],
}

export function scoutLabel(art: string, clean: boolean) {
  const mount = scoutMounts[art]
  if (!mount) return 'Scout'
  return (clean ? '' : mount[1] + ' · ') + mount[0] + ' scout'
}
