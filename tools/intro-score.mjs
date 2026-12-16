// Original five-second cue. Render stereo float PCM to stdout at 48 kHz.
// Pipe into ffmpeg with the silent harbour fly-in as the other input.
const rate = 48000
const frames = 5 * rate
const stereo = new Float32Array(frames * 2)
const tau = 2 * Math.PI
function note(start, midi, level, pan, bow = false) {
  const hz = 440 * 2 ** ((midi - 69) / 12)
  const offset = Math.round(start * rate)
  for (let i = offset; i < frames; i++) {
    const t = (i - offset) / rate
    const phase = tau * hz * t
    const env = bow
      ? (1 - Math.exp(-4 * t)) * Math.exp(-0.56 * t)
      : (1 - Math.exp(-180 * t)) * Math.exp(-2.2 * t)
    const tone = bow
      ? Math.sin(phase) +
        0.44 * Math.sin(phase * 1.003) +
        0.25 * Math.sin(phase * 2) +
        0.11 * Math.sin(phase * 3)
      : Math.sin(phase) + Math.exp(-3 * t) * (0.5 * Math.sin(phase * 2.002) + 0.25 * Math.sin(phase * 4.014))
    stereo[2 * i] += level * tone * env * (1 - pan)
    stereo[2 * i + 1] += level * tone * env * (1 + pan)
  }
}
// D minor, open fifths in the bass, high bell answering the plucked melody.
for (const [at, chord] of [
  [0, [38, 45, 53]],
  [1.32, [34, 41, 50]],
  [2.28, [36, 43, 52]],
  [3.15, [38, 45, 50, 53, 64]],
])
  chord.forEach((key, i) => note(at, key, 0.12, i % 2 ? 0.32 : -0.22, true))
for (const [i, key] of [62, 69, 74, 77, 76, 74, 69, 72, 76, 79, 81, 86].entries())
  note(
    [0.04, 0.28, 0.52, 0.78, 1.15, 1.39, 1.84, 2.29, 2.52, 2.75, 3.16, 3.62][i],
    key,
    0.2,
    i % 2 ? 0.24 : -0.24,
  )
for (const [delay, gain] of [
  [0.119, 0.17],
  [0.223, 0.13],
  [0.365, 0.1],
]) {
  const n = Math.round(delay * rate) * 2
  for (let i = n; i < stereo.length; i++) stereo[i] += gain * stereo[(i - n) ^ 1]
}
for (let i = 0; i < stereo.length; i++) {
  const fade = Math.min(1, (stereo.length - i) / (rate * 1.9))
  stereo[i] = Math.tanh(stereo[i] * 1.32) * 0.82 * fade * fade
}
process.stdout.write(Buffer.from(stereo.buffer))
