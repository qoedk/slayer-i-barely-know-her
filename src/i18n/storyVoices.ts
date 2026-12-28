import { factionSlug } from '../data/dynasty'
import { courtFor } from './registry'

const india = courtFor(factionSlug('india')!)
const sari = 'Sari Not Sorry',
  shah = 'Shah Nuff'
type Performance = { speaker: string; text: string; folder?: string }
// Verbatim extracts from DIALOGUE_BIBLE. No folder means caption only.
// Never derive a shipped path from a trailer, a persona or an audition.
export const storyVoices = {
  'GP-04': { speaker: sari, text: 'I only changed one word. Guest... to hostess.' },
  'GP-07': { speaker: sari, text: "Shah, darling! You're over there. With the children." },
  'GP-26': { speaker: sari, text: "Double the guard. If she's coming for dinner, she can queue." },
  'GP-32': { speaker: sari, text: 'Fine! You can have your chair back!' },
  'GP-40': { speaker: sari, text: 'Who else has seen that?' },
  'GP-41': { speaker: 'Producer', text: 'Was the chair really that small?' },
  'GP-42': { speaker: 'Carpenter', text: 'She made me take another inch off.' },
  'GP-43': { speaker: 'Carpenter', text: 'Twice.' },
  'GP-44': { speaker: 'Yrsa Major', text: 'The port. The mines. The outpost. Both sides of the river.' },
  'GP-45': { speaker: shah, text: 'Do I look like I open doors myself?!' },
  'GP-46': { speaker: shah, text: 'Keep the fucking chair! I want your throne!' },
  'IN-10': { speaker: sari, text: india.manuscript['IN-10']!, folder: india.audio.recordings },
} satisfies Record<string, Performance>
export type Manuscript = keyof typeof storyVoices
export const performanceFor = (key: Manuscript): Performance => storyVoices[key]
