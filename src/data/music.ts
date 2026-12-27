// Each master contains the crossfades, including the return to the opening.
// Matching audio either side of the loop keeps codec padding outside playback.
export const scores: Readonly<Record<string, { file: string; seconds: number } | undefined>> = {
  ravenfjord: { file: 'music/ravenfjord.mp3', seconds: 261 },
  egypt: { file: 'music/egypt.mp3', seconds: 238 },
  japan: { file: 'music/japan.mp3', seconds: 242 },
  mexicana: { file: 'music/mexicana.mp3', seconds: 243 },
  china: { file: 'music/china.mp3', seconds: 243 },
  india: { file: 'music/india.mp3', seconds: 255 },
  france: { file: 'music/france.mp3', seconds: 238 },
  atlantis: { file: 'music/atlantis.mp3', seconds: 225 },
  greece: { file: 'music/greece.mp3', seconds: 261 },
  persia: { file: 'music/persia.mp3', seconds: 246 },
  woodland: { file: 'music/woodland.mp3', seconds: 248 },
  arctic: { file: 'music/arctic.mp3', seconds: 247 },
  rus: { file: 'music/rus.mp3', seconds: 254 },
  morocco: { file: 'music/morocco.mp3', seconds: 229 },
  amazons: { file: 'music/amazons.mp3', seconds: 259 },
  andes: { file: 'music/andes.mp3', seconds: 229 },
  fae: { file: 'music/fae.mp3', seconds: 144 },
  pelagia: { file: 'music/pelagia.mp3', seconds: 144 },
  axiom: { file: 'music/axiom.mp3', seconds: 144 },
  mali: { file: 'music/mali.mp3', seconds: 249 },
}
export const musicMix = { timeout: 60000, level: 0.25, defaultVolume: 0.4, smoothing: 0.025, fadeIn: 3, handle: 1, sampleRate: 24000 }
