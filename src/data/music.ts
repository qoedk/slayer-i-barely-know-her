// Each master contains the crossfades, including the return to the opening.
// Matching audio either side of the loop keeps codec padding outside playback.
export const scores: Readonly<Record<string, { file: string; seconds: number } | undefined>> = {
  ravenfjord: { file: 'music/ravenfjord.mp3', seconds: 261 },
  egypt: { file: 'music/egypt.mp3', seconds: 238 },
  japan: { file: 'music/japan.mp3', seconds: 242 },
  mexicana: { file: 'music/mexicana.mp3', seconds: 243 },
}
export const musicMix = { level: 0.25, defaultVolume: 0.4, smoothing: 0.025, fadeIn: 3, handle: 1, sampleRate: 24000 }
