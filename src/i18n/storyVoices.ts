import { factionSlug } from '../data/dynasty'
import { courtFor } from './registry'

const india = courtFor(factionSlug('india')!)
const sari = 'Sari Not Sorry',
  shah = 'Shah Nuff'
type Performance = { speaker: string; text: string; folder: string }
// Only the approved gameplay performances. Each folder is relative to
// the game root even when the campaign is served from a subdirectory.
const garden = 'takeover'
export const storyVoices = {
  'GP-04': { speaker: sari, text: 'I only changed one word. Guest... to hostess.', folder: garden },
  'GP-07': { speaker: sari, text: "Shah, darling! You're over there. With the children.", folder: garden },
  'GP-26': {
    speaker: sari,
    text: "Double the guard. If she's coming for dinner, she can queue.",
    folder: garden,
  },
  'GP-32': { speaker: sari, text: 'Fine! You can have your chair back!', folder: garden },
  'GP-40': { speaker: sari, text: 'Who else has seen that?', folder: garden },
  'GP-41': { speaker: 'Producer', text: 'Was the chair really that small?', folder: garden },
  'GP-42': { speaker: 'Carpenter', text: 'She made me take another inch off.', folder: garden },
  'GP-43': { speaker: 'Carpenter', text: 'Twice.', folder: garden },
  'GP-44': {
    speaker: 'Yrsa Major',
    text: 'The port. The mines. The outpost. Both sides of the river.',
    folder: garden,
  },
  'GP-45': { speaker: shah, text: 'Do I look like I open doors myself?!', folder: garden },
  'GP-46': { speaker: shah, text: 'Keep the fucking chair! I want your throne!', folder: garden },
  'IN-10': { speaker: sari, text: india.manuscript['IN-10']!, folder: india.audio.recordings },
} satisfies Record<string, Performance>
export type Manuscript = keyof typeof storyVoices
export const performanceFor = (key: Manuscript): Performance => storyVoices[key]
