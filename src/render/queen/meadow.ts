import { Color } from 'three'
import type { P } from './sculpt'
import { Sculpt, tailoring, gold, sides, tau, orbit, type Group, type Era } from './regent'

const leaf = 0x50852d, spring = 0x98cb46, spruce = 0x176340
const honey = 0xffc124, pollen = 0xde7111, bark = 0x392239
const silk = 0xfffee6, mint = 0xaafee6, blue = 0x00848d
const { sin, cos, PI } = Math
const blends = [[spruce, spring, silk], [bark, honey, honey], [pollen, honey, 0xffe053], [blue, mint, silk]]
  .map((row) => row.map((c) => new Color(c)))
const pigment = new Color()
export const meadow = [0x619c36, 0xe29b1f, 0xffc814, 0xfff3db] as const

function seed(g: Sculpt, span: number) {
  g.line([[0, -span, 0], [0, -1.67, 0], [0, 0, 0]], [0.26, 0.43, 0.24], spruce)
  g.ball([0, -span, 0], [1.32, 2.45, 1.53], gold, 7)
  for (let i = 0; i < 7; i++) {
    const t = tau * i / 7
    g.line([[0, 0, 0], [3.4 * sin(t), 2.83, 3.4 * cos(t)], [5.12 * sin(t), 3.79, 5.12 * cos(t)]],
      [0.32, 1.47, 0.69], silk, 5, 5)
  }
  g.ball([0, 0.86, 0], [2.84, 2.17, 2.6], mint, 7)
}
export const polly = tailoring(
  meadow,
  { width: [22, 24, 39, 43], pleats: 7, sweep: 1.65, tier: 3, hem: 9, hairline: [6.8, -5.8] },
  (g, a, hair) => {
    for (const s of sides) {
      // The plump curls sit well behind the cheek petals.
      for (let i = 0; i < 5 + a; i++) {
        const d = i * 0.9
        g.ball([s * (8.06 + 4.86 * sin(d)), 9.18 - 3.87 * i, -9.72 - 3 * cos(d)],
          [5.88, 6.32, 6.75], hair, 11)
      }
      g.ball([s * 6.89, 8.44, 1.64], [6.54, 4.24, 6.83], hair, 11, s * 0.35)
    }
    const stalks = a === 0 ? 1 : a === 1 ? 3 : a === 2 ? 7 : 0
    for (let j = 0; j < stalks; j++) {
      const t = stalks === 1 ? 0.58 : 2.32 * (j / (stalks - 1) - 0.5)
      const radius = 17 + 3.81 * a
      const x = radius * sin(t), y = 6 + radius * cos(t)
      g.line([[0, 8, -2], [x * 0.72, 10.77 + (y - 10.77) * 0.61, -2], [x, y, -2]],
        [1.42, 0.83, 0.56], leaf)
      g.ball([x, y, -2], [3.74, 5.2, 3.74], spring, 9, -t)
      g.ball([x + 1.54 * sin(t), y + 1.54 * cos(t), -1.25], [2.83, 4.09, 2.95], a === 2 ? honey : silk, 10, -t)
    }
    if (a === 3) {
      // Dandelion clock behind her head. The seeds have stems, small
      // divided parachutes and enough contrast against pale terrain.
      for (let i = 0; i < 19; i++) {
        const t = tau * i / 19, r = 30 + 2.11 * sin(7 * t)
        g.line([[0, 0, -16.7], [r * sin(t), 4.6 + r * cos(t), -17.4]],
          [0.92, 0.36], i % 2 ? spring : spruce, 5, 6)
        g.ball([r * sin(t), 4.6 + r * cos(t), -17.4], [4.57, 2.69, 3.63], silk, 9, -t)
        for (const s of sides)
          g.ball([(r + 1.7) * sin(t) + 2.16 * s * cos(t), 4.6 + (r + 1.7) * cos(t) - 2.16 * s * sin(t), -17.3],
            [2.26, 3.15, 2.37], mint, 7, -t - s * 0.72)
        g.ball([(r - 3.18) * sin(t), 4.6 + (r - 3.18) * cos(t), -17.4], [1.04, 1.91, 1.28], pollen, 7, -t)
      }
    }
    for (let i = 0; i < 7 + a * 2; i++) {
      const t = tau * i / (7 + a * 2)
      g.ball([5.12 + 4.29 * sin(t), 12.35 + 3.76 * cos(t), 8.21], [1.91, 3.06, 1.47], a === 1 ? honey : silk, 8, -t)
    }
    g.ball([5.12, 12.34, 9.56], [3.32, 3.18, 2.01], pollen, 10)
    g.ball([5.12, 12.74, 11.31], [2.41, 2.43, 0.74], honey, 8)
  },
  (g, a) => {
    for (let i = 0; i < 9 + a * 2; i++) {
      const t = i * tau / (9 + a * 2)
      const radius = 14.76 + a * 1.35
      const tint = !a ? spring : a === 1 ? (i % 2 ? bark : honey) : a === 2 ? gold : silk
      g.ball([radius * sin(t), 71.11 - 1.69 * cos(t), (radius - 0.92) * cos(t)],
        [4.86, 8.49, 4.68], tint, 9, -0.57 * sin(t))
      if (a > 1) g.ball([(radius + 2.49) * sin(t), 72.62, (radius + 1.37) * cos(t)],
        [2.93, 6.62, 2.97], a === 2 ? honey : mint, 8, -0.9 * sin(t))
    }
    g.ball([0, 69, 18.37 + 1.41 * a], [4.54, 4.44, 2.16], spruce)
    g.ball([0, 69, 20.12 + 1.41 * a], [3.53, 3.58, 1.34], honey, 9)
  },
  (u, v, a, dye) => {
    if (a === 1) {
      const band = cos(6 * PI * v - 0.27) < -0.16
      if (dye !== undefined) return band ? silk : dye
      return band ? bark : honey
    }
    const ray = cos(7 * tau * u + 2.49 * v)
    const shades = blends[a]!
    const fade = Math.max(0, Math.min(1, (Math.abs(ray) - 0.31) * 2.41))
    if (dye !== undefined) return pigment.set(dye).lerp(shades[ray < 0 ? 0 : 2]!, fade * 0.66).getHex()
    return pigment.copy(shades[1]!).lerp(shades[ray < 0 ? 0 : 2]!, fade).getHex()
  },
)

// Wings hinge at the shoulder blades. The lower pair follows with a slight delay.
export function gardener(upper: Group, head: Group, age: Era) {
  const feelers = sides.map((s) => {
    const sprig = new Sculpt()
    const c = age === 1 ? bark : spruce
    sprig.line([[0, 0, 0], [s * 3.64, 5.77, 1.71], [s * 8.44, 9.11, 3.41], [s * 10.77, 7.61, 4.12]],
      [0.83, 0.63, 0.52, 0.47], c, 6, 14)
    sprig.ball([s * 10.77, 7.61, 4.12], [1.84, 2.67, 1.89], pollen, 9, s * 0.38)
    sprig.ball([s * 10.77, 8.26, 4.81], [1.59, 2.21, 1.52], honey, 8, s * 0.38)
    const antenna = sprig.addTo(head)
    antenna.name = 'pollen-feeler'
    antenna.position.set(s * 7.18, 8.64, 2.19)
    return { s, antenna }
  })
  const wings = sides.flatMap((s) => sides.map((d) => {
    const fan = new Sculpt()
    const length = (d > 0 ? 35 : 28) + age * (d > 0 ? 9 : 6)
    const point = (t: number, w: number): P => {
      const fluting = 1 + 0.081 * sin(7 * PI * t)
      const width = (0.32 - d * 0.081) * length * (0.1 + sin(PI * t) ** 0.73) * w * fluting
      return [s * (0.74 * t * length - d * 0.67 * width), d * 0.65 * length * t + width * 0.74,
        0.036 * width * width - 0.19 * length * t + 0.63 * sin(t * PI)]
    }
    fan.surface(12, 21, (u, v) => point(v, u * 2 - 1),
      (u, v) => u < 0.11 || u > 0.89 ? (age > 1 ? gold : spruce) : v < 0.31 ? blue : d > 0 ? mint : silk)
    for (const w of [-1, 0, 1]) {
      fan.line(Array.from({ length: 18 }, (_, i) => point(i / 17, w)),
        w === 0 ? 0.63 : 0.82, w ? spruce : blue, 6, 20)
    }
    for (const v of [0.38, 0.57, 0.77])
      for (const w of [-1, 1])
        fan.line([point(v - 0.13, 0), point(v, w * 0.51), point(v + 0.068, w)], [0.53, 0.27, 0.19], blue, 5)
    fan.ball(point(0.79, 0), [2.41, 2.37, 1.54], gold, 8)
    const wing = fan.addTo(upper)
    wing.name = 'meadow-wing'
    wing.position.set(s * 8.11, d > 0 ? 72 : 68, -10.86)
    return { s, d, wing }
  }))
  return (time: number, walk: number, flourish: number) => {
    for (const { s, antenna } of feelers) {
      antenna.rotation.z = s * (0.16 * sin(3.91 * time + s) + 0.11 * flourish)
      antenna.rotation.x = 0.17 * cos(4.49 * time + s) + 0.23 * walk
    }
    for (const { s, d, wing } of wings) {
      const beat = 7.31 * time - 0.37 * d
      wing.rotation.y = s * (0.39 + (0.37 + 0.12 * walk) * sin(beat) - 0.13 * flourish)
      wing.rotation.z = s * d * (0.16 * cos(beat) + 0.09 * flourish)
    }
  }
}

export function meadowLegend(parent: Group) {
  // A bumblebee courier with two pollen baskets and Polly's sealed invitation.
  const g = new Sculpt()
  g.ball([0, 0, 1], [8.14, 8.44, 8.96], pollen, 13)
  g.ball([0, 0, 9.84], [6.91, 6.61, 6.33], bark, 13)
  g.ball([0, -2.07, 15.07], [3.21, 2.44, 1.33], honey, 8)
  for (const s of sides) {
    g.ball([s * 4.01, 1.81, 13.79], [2.91, 3.34, 2.25], blue, 10)
    g.ball([s * 4.06, 1.97, 15.41], [1.71, 2.64, 1.41], 0x121533, 10)
    g.ball([s * 3.83, 3.31, 16.54], [0.83, 1.08, 0.63], silk, 7)
    g.line([[s * 2.26, 3.48, 9.54], [s * 2.56, 9.73, 10.77], [s * 5.94, 12.21, 11.59]],
      [0.93, 0.72, 0.45], bark)
    g.ball([s * 5.94, 12.21, 11.59], [1.53, 1.46, 1.51], honey, 7)
    for (let k = -1; k <= 1; k++) {
      const z = k * 5.32
      g.line([[s * 3.44, -3.69, z], [s * 8.13, -7.11, z], [s * 6.24, -10.51, 1.64 * z]],
        [1.34, 1.11, 0.78], bark)
      if (k === -1) g.ball([s * 7.89, -8.13, z], [2.73, 3.38, 2.82], honey, 8)
    }
  }
  g.ball([0, -10.27, 8.73], [8.18, 4.73, 1.43], silk, 5)
  for (const s of sides) g.line([[s * 6.61, -8.15, 9.71], [0, -10.77, 10.27]], 0.47, gold)
  g.ball([0, -10.77, 10.21], [1.73, 1.76, 1.12], 0xbe2532, 8)
  const bee = g.addTo(parent)
  bee.name = 'fae-companion'
  const body = new Sculpt()
  body.surface(20, 20, (u, v) => {
    const radius = 8.1 * sin(PI * v) ** 0.79
    return [sin(tau * u) * radius, cos(tau * u) * radius - 1.31 * v, -17.32 * v]
  }, (_, v) => v < 0.31 || (v > 0.49 && v < 0.71) || v > 0.89 ? bark : honey, true)
  body.line([[0, -1.16, -14.42], [0, -1.86, -20.64]], [2.44, 0.16], bark)
  const abdomen = body.addTo(bee)
  abdomen.name = 'courier-abdomen'
  abdomen.position.z = -3.57
  const wings = sides.flatMap((s) => sides.map((d) => {
    const g = new Sculpt()
    const length = d > 0 ? 17.12 : 11.82
    const centre = 0.58 * length
    g.ball([s * centre, 0, d * 3.11], [centre, 1.19, 4.73], blue, 11)
    g.ball([s * centre, 0, d * 3.11], [centre - 1.02, 1.34, 3.61], mint, 10)
    g.line([[0, 0, 0], [s * centre, 1.42, d * 2.11], [s * length, 0, d * 3.03]], [0.64, 0.51, 0.13], silk)
    const wing = g.addTo(bee)
    wing.position.set(s * 2.32, 6.87, 2.69 * d)
    wing.name = 'courier-wing'
    return { s, d, wing }
  }))
  const wishes = Array.from({ length: 7 }, (_, j) => {
    const d = new Sculpt()
    seed(d, 9.16 + j * 0.53)
    const p = d.addTo(parent)
    p.name = 'wish-seed'
    return p
  })
  return (time: number, walk: number, flourish: number, reveal: number) => {
    // Slow just before each dash. The wings never stop during a hover.
    const lap = time * tau / 7
    const clock = time + 0.24 * sin(4 * lap + 0.13)
    const a = orbit(bee, clock, reveal, { front: 81, flank: 107, rear: 104, low: 37, high: 119 })
    const beat = 27.1 * time
    bee.position.y += (7.36 + 2.67 * walk) * sin(5 * a + 0.84) + 1.86 * sin(9.54 * time)
    bee.rotation.z += 0.36 * cos(4 * a + 0.15)
    bee.rotation.x += 0.23 * sin(4 * a) - 0.17 * flourish
    abdomen.rotation.x = 0.21 * sin(7.84 * time) - 0.14
    abdomen.rotation.y = 0.24 * cos(4 * a)
    for (const { s, d, wing } of wings) {
      wing.rotation.z = s * (0.63 + 0.86 * sin(beat + 0.31 * d))
      wing.rotation.y = -s * (d * 0.19 + 0.16 * cos(beat))
    }
    wishes.forEach((v, i) => {
      const t = (time * 0.227 + i / wishes.length) % 1
      const x = (i % 2 ? 1 : -1) * (31 + 34 * t + 6.24 * sin(t * tau + i))
      v.position.set(x, 19.44 + 104 * t, 14.78 * cos(t * tau + i))
      v.rotation.set(0.35 * cos(1.43 * time + i), time * 0.89 + i, 0.53 * sin(2 * time + i))
      v.scale.setScalar(reveal * sin(PI * t))
    })
  }
}
