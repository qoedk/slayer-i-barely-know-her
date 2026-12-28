import { exposure } from './data/storyFilm'
import { scores, musicMix } from './data/music'
import { banter } from './data/banter'
import type { Civilisation, Cue } from './i18n/civilisation'
import type { Look } from './sim/court'
import { signal } from '@preact/signals'

const soundKey = 'ravenfjord.sound'
const volumeKey = 'ravenfjord.voiceVolume'
const musicKey = 'ravenfjord.musicVolume'
export const musicVolume = signal(musicMix.defaultVolume)
let musicGain: GainNode | undefined
let projected = false
function mixSound(value: number) {
  if (musicGain) {
    musicGain.gain.setTargetAtTime(value * (projected ? exposure.duck : 1), musicGain.context.currentTime, musicMix.smoothing)
  }
}
let loadingScore=false
export const musicError = signal(false)

// A failed download should leave speech and the game available. Retry just
// the missing score, sharing the existing mixer and the player's volume.
export function retryMusic() {
  if (!audible.peek() || !matchScore || loadingScore || musicGain) return
  const ctx=audio
  if(!ctx) { startSound();return }
  musicError.value=false
  loadingScore=true
  void playScore(ctx).catch(()=>{
    musicGain=undefined
    musicError.value=true
  }).finally(()=>{loadingScore=false})
}

export function setMusicVolume(value: number) {
  musicVolume.value = value
  mixSound(value)
  try { localStorage.setItem(musicKey, String(value)) } catch { /* Session only. */ }
}

export const audible = signal(typeof Audio !== 'undefined')
export const voiceVolume = signal(0.8)
try {
  audible.value = localStorage.getItem(soundKey) !== 'off'
  const music = localStorage.getItem(musicKey)
  if (music !== null && +music >= 0 && +music <= 1) musicVolume.value = +music
  const volume = localStorage.getItem(volumeKey)
  if (volume !== null && +volume >= 0 && +volume <= 1) voiceVolume.value = +volume
} catch { /* Storage is optional for sound. */ }
export function setVoiceVolume(value: number) {
  voiceVolume.value = value
  if (voice) voice.volume = value
  try { localStorage.setItem(volumeKey, String(value)) } catch { /* Session only. */ }
}
let audio: AudioContext | undefined

function surf(ctx: AudioContext) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  const waves = ctx.createBufferSource()
  waves.buffer = buffer
  waves.loop = true
  const low = ctx.createBiquadFilter()
  low.type = 'lowpass'
  low.frequency.value = 660
  low.Q.value = -3
  const swell = ctx.createOscillator(),
    gain = ctx.createGain(),
    amp = ctx.createGain()
  swell.frequency.value = 0.14
  gain.gain.value = 0.049
  amp.gain.value = 0.089
  swell.connect(gain).connect(amp.gain)
  waves.connect(low).connect(amp).connect(ctx.destination)
  swell.start()
  waves.start()
}
export function chime(age: number) {
  if (audio?.state !== 'running' || !audible.value) return
  const ctx = audio
  for (const [i, n] of [1, 1.5, 2, 3.015].entries()) {
    const t = ctx.currentTime + 0.072 * i
    const note = ctx.createOscillator(),
      gain = ctx.createGain()
    note.frequency.value = [293.66, 349.23, 440, 523.25][age]! * n
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(0.062 / (i + 1), t + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.35)
    note.connect(gain).connect(ctx.destination)
    note.start(t)
    note.stop(t + 2.42)
  }
}
let matchScore = ''
async function playScore(ctx: AudioContext) {
  const score = scores[matchScore]
  if (!score) throw new Error('Unknown score')
  const response = await fetch(new URL(score.file, document.baseURI), {signal:AbortSignal.timeout(musicMix.timeout)})
  if (!response.ok) throw Error(score.file)
  // Decode at the master rate to bound memory on high sample rate devices.
  const decoder = new OfflineAudioContext(2, 1, musicMix.sampleRate)
  const buffer = await decoder.decodeAudioData(await response.arrayBuffer())
  if (buffer.duration < musicMix.handle + score.seconds) throw Error(score.file)
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.loop = true
  source.loopStart = musicMix.handle
  source.loopEnd = musicMix.handle + score.seconds
  const gain = ctx.createGain()
  // The slider must stay independent of the opening fade and other game sounds.
  musicGain = ctx.createGain()
  musicGain.gain.value = musicVolume.value * (projected ? exposure.duck : 1)
  source.connect(gain).connect(musicGain).connect(ctx.destination)
  const now = ctx.currentTime
  gain.gain.setValueAtTime(0, now)
  gain.gain.linearRampToValueAtTime(musicMix.level, now + musicMix.fadeIn)
  source.start(now, source.loopStart)
}

// The button reflects the player's choice even while autoplay needs a gesture.
export function startSound(score = matchScore) {
  matchScore = score
  if (!audible.value || audio || typeof AudioContext === 'undefined') return
  let ctx:AudioContext
  try { ctx = new AudioContext() } catch {
    musicError.value=true
    return
  }
  audio = ctx
  surf(ctx)
  retryMusic()
  if (ctx.state === 'running') return
  const unlock = new AbortController()
  function resume() {
    if (audible.value) void ctx.resume().catch(() => {})
  }
  ctx.addEventListener('statechange', () => {
    if (ctx.state === 'running') unlock.abort()
  }, { signal: unlock.signal })
  for (const event of ['pointerdown', 'keydown', 'click']) {
    window.addEventListener(event, resume, { capture: true, signal: unlock.signal })
  }
}

export async function toggleSound() {
  audible.value = !audible.value
  try { localStorage.setItem(soundKey, audible.value ? 'on' : 'off') } catch { /* Session only. */ }
  if (!audible.value) {
    voice?.pause()
    await audio?.suspend()
  } else {
    startSound()
    await audio?.resume()
    chime(0)
  }
}

// Short calls use pitch bends rather than looping samples.
export function harbourSound(source: string) {
  if (audio?.state !== 'running' || !audible.value) return
  const ctx = audio
  function chirp(
    from: number,
    peak: number,
    to: number,
    length: number,
    volume: number,
    type: OscillatorType = 'sine',
    delay = 0,
  ) {
    const n = ctx.createOscillator(),
      gain = ctx.createGain()
    const t = ctx.currentTime + delay
    n.type = type
    n.frequency.setValueAtTime(from, t)
    n.frequency.exponentialRampToValueAtTime(peak, t + length * 0.34)
    n.frequency.exponentialRampToValueAtTime(to, t + length)
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.linearRampToValueAtTime(volume, t + length * 0.12)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length)
    n.connect(gain).connect(ctx.destination)
    n.start(t)
    n.stop(t + length + 0.01)
  }
  if (source === 'knock') {
    chirp(220, 111, 51, 0.167, 0.069, 'triangle')
    chirp(1177, 787, 738, 0.071, 0.012, 'sine')
  } else if (source === 'clash') {
    chirp(176, 106, 58, 0.21, 0.076, 'triangle')
    chirp(1530, 1800, 1270, 0.19, 0.015)
  } else if (source === 'rune') {
    chirp(361, 749, 994, 0.35, 0.027)
    chirp(723, 1484, 1975, 0.31, 0.009, 'sine', 0.04)
  } else if (source === 'goose' || source === 'ducks') {
    for (const d of [0, 0.28]) {
      const f = source === 'ducks' ? 1.45 : 1
      chirp(248 * f, 322 * f, 171 * f, 0.29, 0.052, 'sawtooth', d)
      chirp(504 * f, 678 * f, 340 * f, 0.27, 0.058, 'triangle', d)
      if (source === 'goose') break
    }
  } else if (source === 'cat') {
    chirp(430, 729, 337, 0.69, 0.059, 'triangle')
    chirp(212, 351, 185, 0.53, 0.033, 'triangle')
  } else if (source === 'hen' || source === 'raven') {
    for (const d of [0, 0.18]) chirp(610, 452, 288, 0.19, 0.04, 'triangle', d)
  } else if (source === 'splash' || source === 'float') {
    for (let i = 0; i < 9; i++)
      chirp(570 + i * 78, 790 + i * 109, 480 + i * 44, 0.16, 0.017, 'sine', i * 0.018)
  } else if (source === 'tor') {
    for (const d of [0, 0.25, 0.5]) chirp(261, 187, 120, 0.15, 0.058, 'triangle', d)
  } else if (['fish', 'bread', 'timber'].includes(source)) chime(1)
}


let voice: HTMLAudioElement | undefined,
  lastCall = -Infinity
const spoken = new Map<string, number>()
let customVoice: ((cue: Cue, variant?: number) => string | undefined) | undefined
export const voiceError = signal('')
function recording(folder: string, id: string, failed?: () => void) {
  if (!audible.value || !voiceVolume.value) return
  voice?.pause()
  const file = (folder || '?') + '/' + id + '.mp3'
  if (!folder || !id) {
    voiceError.value = file
    return
  }
  const clip = new Audio(new URL('./' + file, document.baseURI).href)
  voice = clip
  clip.volume = voiceVolume.value
  let reported = false
  function report() {
    if (reported || voice !== clip || !audible.value || !voiceVolume.value) return
    reported = true
    voiceError.value = file
    failed?.()
  }
  clip.onerror = report
  // Replacing a clip or muting mid-load deliberately aborts play().
  void clip.play().catch((error: unknown) => {
    if (error instanceof DOMException && error.name === 'NotAllowedError') {
      // Autoplay policy can block speech before the first interaction.
      if (voice === clip) failed?.()
      return
    }
    if (!(error instanceof DOMException && error.name === 'AbortError')) report()
  })
  return clip
}

type Line = { rival: boolean; name: string; text: string; folder: string; id: string }
export const subtitle = signal<Line | undefined>(undefined)
let timer: ReturnType<typeof setTimeout> | undefined
export function narrate(id: string) {
  clearExchange()
  return recording('haus', id)
}
function clearExchange() {
  clearTimeout(timer)
  if (subtitle.value) voice?.pause()
  subtitle.value = undefined
}

// Wait for both the performance and a minimum reading time. Muted or failed
// recordings use the caption clock alone, with a bound for stalled downloads.
export function exchange(lines: Line[]) {
  clearExchange()
  function play(index: number) {
    const line = lines[index]
    subtitle.value = line
    if (!line) return
    const start = performance.now()
    const duration = Math.max(banter.caption, line.text.length * banter.perCharacter)
    function finish() {
      if (subtitle.value !== line) return
      clearTimeout(timer)
      timer = setTimeout(() => {
        clip?.pause()
        play(index + 1)
      }, Math.max(0, duration - (performance.now() - start)) + banter.pause)
    }
    const clip = recording(line.folder, line.id, finish)
    if (!clip) return finish()
    clip.onended = clip.onpause = finish
    timer = setTimeout(finish, banter.timeout)
  }
  play(0)
}

export function courtAside(court: Civilisation, id: string) {
  clearExchange()
  recording(court.audio.recordings, id)
}

export function courtVoice(
  court: Civilisation,
  style: () => Look['style'],
  caption: (text: string) => void,
  rival: Civilisation,
) {
  // Keep each personality’s shuffle independent of orders and simulation randomness.
  const selections = new Map<Look['style'], { remaining: string[]; last?: string }>()
  function nextSelection(persona: Look['style'], pool: string[]) {
    const bag = selections.get(persona) ?? { remaining: [] as string[] }
    if (!bag.remaining.length) {
      bag.remaining.push(...pool)
      selections.set(persona, bag)
    }
    // A refill must not repeat the previous cycle’s final reply.
    const options = bag.remaining.filter((id) => id !== bag.last)
    const id = options[Math.floor(Math.random() * options.length)] ?? bag.remaining[0]!
    bag.remaining.splice(bag.remaining.indexOf(id), 1)
    bag.last = id
    return id
  }
  clearExchange()
  spoken.clear()
  lastCall = -Infinity
  customVoice = (cue, variant) => {
    const persona = style()
    const personal = court.dialogue[persona][cue]
    const rivalWins = cue === 'win' && court.victoryAgainst[rival.id]
    // A match normally ends after one win, so cycling from zero would hide the other ending.
    const pool = rivalWins ? [...new Set([...personal, ...rivalWins])] : personal
    const key = persona + cue
    const index = variant ?? (rivalWins ? Math.floor(Math.random() * pool.length) : spoken.get(key) ?? 0)
    spoken.set(key, index + 1)
    const id = cue === 'select' && variant === undefined
      ? nextSelection(persona, personal)
      : pool[index % pool.length]!
    const line = court.manuscript[id]!
    recording(court.audio.recordings, id)
    if (cue === 'select') {
      caption(line)
      return
    }
    if (['move', 'attack', 'ship', 'return'].includes(cue)) caption(line)
    else return line
  }
}
export function speak(key: Cue, variant?: number) {
  if (projected) return
  if (subtitle.value) {
    if (key !== 'win' && key !== 'defeat') return
    clearExchange()
  }
  if (!customVoice && (!audible.value || !voiceVolume.value)) return
  const now = performance.now()
  if (now - lastCall < 5800 && ['move', 'attack'].includes(key)) return
  lastCall = now
  return customVoice?.(key, variant)
}

// A cut owns the spoken channel until it leaves the screen. Stop an
// outstanding play promise even if the network is slower than the reader.
export function beginFilm(){
  clearExchange()
  voice?.pause()
  voice = undefined
  projected = true
  mixSound(musicVolume.peek())
  return () => {
    projected = false
    mixSound(musicVolume.peek())
  }
}
export function filmVoice(folder: string, id: string, failed: () => void){
  const clip = recording(folder, id, failed)
  return {
    pause: () => clip?.pause(),
    resume() {
      if (clip && voice === clip && !clip.ended && audible.peek() && voiceVolume.peek())
        void clip.play().catch((error: unknown) => {
          if (error instanceof DOMException && error.name === 'AbortError') return
          if (clip === voice && audible.peek() && voiceVolume.peek()) failed()
        })
    },
    stop(){
      if (clip && voice === clip) {
        voice = undefined
        clip.onerror = null
        clip.pause()
        clip.removeAttribute('src')
        clip.load()
      }
    },
  }
}
