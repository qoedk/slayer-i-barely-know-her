import * as T from 'three'
import { voxelBurst } from './voxels'
import type { Sequence } from '../data/voxels'
import { gradient } from './craft'

// One pooled particle system for every flourish: wood chips, sparks, dust,
// embers and the soft light that rises when someone falls. Purely visual, so
// it may use Math.random freely; the simulation never sees it.
type Kind = 'chips' | 'sparks' | 'dust' | 'embers' | 'soul' | 'debris' | 'flash'
type Particle = {
  sprite: T.Sprite
  vx: number
  vy: number
  vz: number
  life: number
  age: number
  size: number
  grow: number
  gravity: number
  fade: number
}
const style: Record<
  Kind,
  {
    colours: number[]
    additive: boolean
    size: [number, number]
    life: [number, number]
    gravity: number
    speed: number
    lift: number
    grow: number
  }
> = {
  chips: {
    colours: [0xd9a35f, 0xb57a3c, 0xf2d29a],
    additive: false,
    size: [0.09, 0.16],
    life: [0.5, 0.9],
    gravity: 9,
    speed: 1.6,
    lift: 2.6,
    grow: 0,
  },
  sparks: {
    colours: [0xffe08a, 0xffa53b, 0xfff6d0],
    additive: true,
    size: [0.08, 0.15],
    life: [0.25, 0.5],
    gravity: 7,
    speed: 2.6,
    lift: 2.2,
    grow: -0.1,
  },
  dust: {
    colours: [0xbfae96, 0xa8957d, 0xd8cab0],
    additive: false,
    size: [0.5, 0.9],
    life: [0.9, 1.6],
    gravity: -0.25,
    speed: 0.9,
    lift: 0.5,
    grow: 1.4,
  },
  embers: {
    colours: [0xff7a2a, 0xffb347, 0xff4f1f],
    additive: true,
    size: [0.1, 0.22],
    life: [1.2, 2.4],
    gravity: -1.2,
    speed: 1.1,
    lift: 1.6,
    grow: -0.05,
  },
  soul: {
    colours: [0xfff4c8, 0xbff8ff],
    additive: true,
    size: [0.35, 0.6],
    life: [1.4, 2],
    gravity: -1.6,
    speed: 0.15,
    lift: 0.6,
    grow: 0.25,
  },
  debris: {
    colours: [0x6f4b33, 0x8d6a49, 0x5d5650, 0xa07c55],
    additive: false,
    size: [0.16, 0.32],
    life: [1, 1.6],
    gravity: 10,
    speed: 3.2,
    lift: 5.5,
    grow: 0,
  },
  flash: {
    colours: [0xffc46b],
    additive: true,
    size: [1.3, 1.7],
    life: [0.22, 0.3],
    gravity: 0,
    speed: 0,
    lift: 0,
    grow: 1.2,
  },
}
let pool: Particle[] = []
// Keep the original first-free order for transparent sprites. Slots only expire in update.
let nextFree = 0
let root: T.Group | undefined
let last = 0
const map = gradient()
const between = ([a, b]: [number, number]) => a + Math.random() * (b - a)
export function effects(world: T.Group) {
  root = new T.Group()
  world.add(root)
  pool = []
  nextFree = last = 0
  return update
}
function spare() {
  while (nextFree < pool.length) {
    const p = pool[nextFree++]!
    if (p.age >= p.life) return p
  }
  if (!root || pool.length >= 900) return
  const sprite = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false }))
  root.add(sprite)
  const p: Particle = { sprite, vx: 0, vy: 0, vz: 0, life: 0, age: 0, size: 0, grow: 0, gravity: 0, fade: 1 }
  pool.push(p)
  nextFree = pool.length
  return p
}
/** Emit n particles of a kind at world position (x, y, z). */
export function burst(kind: Kind, x: number, y: number, z: number, n: number, spread = 0.3) {
  const k = style[kind]
  for (let i = 0; i < n; i++) {
    const p = spare()
    if (!p) return
    const a = Math.random() * Math.PI * 2,
      v = k.speed * (0.4 + Math.random() * 0.8)
    p.vx = Math.cos(a) * v
    p.vz = Math.sin(a) * v
    p.vy = k.lift * (0.5 + Math.random() * 0.7)
    p.life = between(k.life)
    p.age = 0
    p.size = between(k.size)
    p.grow = k.grow
    p.gravity = k.gravity
    p.fade = kind === 'dust' ? 0.55 : kind === 'soul' ? 0.75 : kind === 'flash' ? 0.45 : 1
    const m = p.sprite.material
    m.color.setHex(k.colours[i % k.colours.length]!)
    m.blending = k.additive ? T.AdditiveBlending : T.NormalBlending
    m.needsUpdate = true
    p.sprite.visible = true
    p.sprite.position.set(
      x + (Math.random() - 0.5) * spread * 2,
      y + Math.random() * spread,
      z + (Math.random() - 0.5) * spread * 2,
    )
    p.sprite.scale.setScalar(p.size)
  }
}
function update(time: number) {
  const dt = Math.min(0.1, Math.max(0, time - last))
  last = time
  for (let i = 0; i < pool.length; i++) {
    const p = pool[i]!
    if (p.age >= p.life) continue
    p.age += dt
    if (p.age >= p.life) {
      nextFree = Math.min(nextFree, i)
      p.sprite.visible = false
      continue
    }
    p.vy -= p.gravity * dt
    const s = p.sprite.position
    s.x += p.vx * dt
    s.y += p.vy * dt
    s.z += p.vz * dt
    // Chips and debris settle on the ground instead of falling through it.
    if (s.y < 0.8 && p.gravity > 0) {
      s.y = 0.8
      p.vx *= 0.5
      p.vz *= 0.5
      p.vy = Math.abs(p.vy) * 0.25
    }
    const f = p.age / p.life
    p.sprite.scale.setScalar(Math.max(0.01, p.size * (1 + p.grow * f)))
    p.sprite.material.opacity = p.fade * Math.min(1, (1 - f) * 2.2)
  }
}

/** The full show for a building coming down: flash, debris, dust and embers. */
export function collapseFx(x: number, z: number) {
  voxelBurst('rubble',x,z)
  burst('flash', x, 2.2, z, 1, 0)
  burst('debris', x, 1.6, z, 34, 1.2)
  burst('dust', x, 1, z, 30, 1.6)
  burst('embers', x, 1.4, z, 22, 1)
}
/** Somebody falls: a puff of dust and a soft light that drifts upwards. */
export function fallFx(x: number, z: number,kind:Sequence='spirit') {
  voxelBurst(kind,x,z)
  burst('dust', x, 0.9, z, 7, 0.35)
  burst('soul', x, 1.3, z, 3, 0.15)
}
