import { Sculpt, tailoring, gold, glint, cream, sides, tau, orbit, type Group } from './regent'
export const rusColours = [0x6f2548, 0x354582, 0x97102b, 0xca0e31] as const
export const {
  wig: kokoshnik,
  robe: rusRobe,
  skirt: rusSilk,
} = tailoring(
  rusColours,
  { width: [24, 33, 43, 53], pleats: 17, tier: 2, sweep: 0.66, hairline: [7.6, -6.7] },
  (g, a, h) => {
    // A fan of pinned curls, with a second tier of rolling loops at the nape.
    for (const s of sides) {
      g.line([[s * 0.5, 8.3, 5.3], [s * 6.6, 8.2, 6.8], [s * 11.3, 2.4, 1.94]], [2.4, 3.6, 2.4], h)
      for (let i = 0; i < 4 + a; i++) {
        const x = s * (11.26 + 0.66 * Math.cos(i * 2.4)), y = 6 - 3.5 * i
        g.ball([x, y, -3.4], [3.88, 3.12, 4.64], h, 11, 0.21 * s)
        if (a) g.ball([x, y - 1.6, -8], [4.23, 3.34, 3.68], h, 11, -0.3 * s)
      }
      for (let i = 0; i < a; i++) {
        g.line([[s * (4 + 2.1 * i), 8, -13], [s * (3 + 2.8 * i), -3 - a * 2, -17.5]], 0.77, gold)
        g.ball([s * (3 + 2.8 * i), -3 - a * 2, -17.5], [1.32, 1.7, 1.21], glint)
      }
    }
    if (a === 0) {
      // The soft brim sits high enough to leave the lifted brow visible.
      g.ball([0, 13.6, -2.85], [15.4, 6.78, 14.54], rusColours[0], 20)
      for (let k = 0; k < 23; k++) {
        const a = k * tau / 23
        g.ball([13.5 * Math.sin(a), 10.74, 12.63 * Math.cos(a) - 2.9], [3.44, 3.56, 3.31], cream, 9)
      }
      g.ball([8.76, 11.46, 7.72], [2.83, 3.02, 2.34], gold)
      g.ball([9.49, 11.46, 9.02], [1.71, 2.16, 1.71], 0x9b1139)
    } else
      for (let j = -10; j <= 10; j++) {
        const x = j * 1.72,
          y = 11 + a * (7 - 0.054 * j * j)
        g.line(
          [
            [x * 0.69, 8.27, 8.31 - j * j * 0.08],
            [x, y, 7.45 - j * j * 0.08],
          ],
          2.6,
          j % 4 ? rusColours[a] : gold,
        )
        g.ball([x, y, 7.45 - j * j * 0.08], [1.84, 1.94, 1.86], glint)
        g.ball([x * 0.69, 8.27, 9.2 - j * j * 0.08], [1.71, 1.5, 1.51], gold, 8)
        if (j % 3 === 0) {
          const u = x * 0.91, v = y * 0.81, z = 10.28 - j * j * 0.08
          if (a === 1) g.ball([u, v, z], [2.12, 2.14, 2], 0x18b9ce)
          else {
            // TS-36 invites the audience to count the seven rubies.
            g.ball([u, v, z], [2.39, 2.78, 1.96], glint, 8)
            g.ball([u, v, z + 1.43], [1.71, 2.15, 1.42], 0x8e0036, 6)
            g.ball([u - 0.5, v + 0.75, z + 2.69], [0.39, 0.54, 0.32], 0xffc7ba, 6)
          }
        }
      }
  },
  (g, a) => {
    for (const s of sides) {
      for (let j = 0; j <= 7; j++) g.ball([s * 3 * j, 68 + 1.24 * j, 14 - j], [4 + a, 4 + a, 4], cream)
      if (a > 1)
        g.line(
          [
            [s * 16, 70, 10],
            [0, 59, 15],
          ],
          1.37,
          gold,
        )
    }
    const ruby = 0xba0534
    for (const s of sides) {
      g.ball([s * 1.76, 67, 19], [2.4, 2.5, 1.94], ruby)
      g.line([[s * 1.76, 67, 19], [0, 61.5, 18]], [2.41, 0.24], ruby)
      for (let i = 0; i < a * 3; i++) {
        const x = 4.8 + i * 1.82
        g.ball([s * x, 64.7 - 2.2 * Math.cos(i * 0.66), 15 - 0.035 * x * x], [1.09, 1.51, 1.1], glint, 8)
      }
    }
    g.ball([-2.36, 68, 20.7], [0.61, 0.68, 0.32], glint)
  },
  (u, v, a) =>
    Math.abs(v - 0.14) < 0.04 || Math.abs(v - 0.25) < 0.03
      ? gold
      : v < 0.09
        ? cream
        : a > 1 && Math.sin(tau * u * 18) * Math.sin(tau * v * 9) > 0.89
          ? glint
          : rusColours[a],
)
export function rusLegend(parent: Group) {
  const g = new Sculpt()
  for (let i = 0; i < 7; i++) {
    const x = i === 6 ? 0 : 35 * Math.cos((tau * i) / 6),
      z = i === 6 ? 0 : 35 * Math.sin((tau * i) / 6),
      h = i === 6 ? 82 : i % 2 ? 54 : 69,
      c = [0x239667, 0xc51232, 0x295aab][i % 3]!
    g.line(
      [
        [x, 0, z],
        [x, h, z],
      ],
      11,
      0xab3633,
    )
    for (const j of [8, h - 12, h])
      g.line(
        [
          [x, j, z],
          [x, j + 3, z],
        ],
        13,
        cream,
      )
    g.line(
      [
        [x, h + 3, z],
        [x, h + 13, z],
        [x, h + 25, z],
      ],
      [8, 14, 0.9],
      c,
    )
    g.ball([x, h + 25, z], [2.76, 4, 2.76], gold)
    for (const s of sides)
      g.line(
        [
          [x, h - 29, z + s * 11],
          [x, h - 19, z + s * 11],
        ],
        2,
        glint,
      )
  }
  // The spires turn as a single piece. The music box stays fastened to the train.
  const enamel = 0x173b6d
  const stand = new Sculpt()
  stand.line([[0, -6, 0], [0, 2, 0], [0, 6, 0]], [42, 48, 46], enamel, 28, 6)
  stand.ball([0, 0, 0], [52, 6.7, 52], gold, 32)
  stand.ball([0, -4.8, 0], [49, 6.3, 49], enamel, 32)
  for (const s of sides) {
    stand.line([[s * 19, -6, 6], [s * 23, -11, 33], [s * 15, -12, 72]], [11, 8, 6], rusColours[3])
    stand.line([[s * 22, -9, 6], [s * 28, -11, 33], [s * 16, -12, 72]], 2, gold)
  }
  for (let k = 0; k < 28; k++) {
    const a = k * tau / 28
    stand.ball([48 * Math.sin(a), -4, 48 * Math.cos(a)], [1.94, 1.91, 1.9], glint, 6)
  }
  const box = stand.addTo(parent)
  box.position.set(0, 15, -80)
  const palace = g.addTo(box)
  palace.name = 'turning-palace'
  const fur = 0x713411, fleece = 0xefa867, velvet = 0xb10c3b, coal = 0x241527
  const body = new Sculpt()
  body.ball([0, 0, 0], [9.4, 11.6, 8.7], fur)
  body.ball([0, -0.5, 5.38], [6.82, 8.37, 4], fleece)
  body.ball([0, -5.8, -8], [3.4, 3.6, 3], fur)
  for (const s of sides) body.ball([s * 2.92, 6, 8.5], [2.77, 2.61, 1.48], velvet, 8, s * 0.55)
  body.ball([0, 6.21, 9.11], [1.71, 1.67, 1.04], gold)
  const bear = body.addTo(parent)
  bear.name = 'ballroom-bear'

  const face = new Sculpt()
  face.ball([0, 5, 0], [8.8, 7.72, 7.6], fur)
  face.ball([0, 2.78, 6.1], [4.67, 3.62, 4], fleece)
  face.ball([0, 4.2, 9.57], [2.21, 1.42, 1.47], coal)
  for (const s of sides) {
    face.ball([s * 6.47, 10.36, 0], [3.22, 3.22, 2.35], fur)
    face.ball([s * 6.47, 10.41, 1.56], [2, 1.93, 1.25], fleece)
    face.ball([s * 3.63, 6.72, 6.62], [1.07, 1.29, 1.2], coal)
    face.ball([s * 3.59, 7.22, 7.71], [0.42, 0.39, 0.33], glint, 6)
    face.line([[0, 1.4, 9.8], [s * 1.13, 1.08, 9.67], [s * 2, 1.7, 9.52]], [0.22, 0.27, 0.04], coal)
  }
  for (let i = 0; i < 6; i++) {
    const x = 4.86 * Math.cos(i * tau / 6), z = 4.86 * Math.sin(i * tau / 6)
    face.line([[x * 0.61, 11, z * 0.61], [x, 16, z]], [2.25, 0.65], gold)
    face.ball([x, 16, z], [0.89, 0.96, 0.89], glint, 6)
  }
  const head = face.addTo(bear)
  head.name = 'bear-head'
  head.position.set(0, 8, 1.1)

  const dancers = sides.map((s) => {
    const arm = new Sculpt()
    arm.line([[0, 0, 0], [s * 3.5, -4.7, 2], [s * 3.76, -10.6, 5]], [3.67, 3.4, 2.61], fur)
    arm.ball([s * 3.76, -10.6, 5], [3.32, 3.84, 3.2], fur)
    arm.ball([s * 3.76, -10.9, 7.64], [1.87, 2, 0.93], fleece)
    const paw = arm.addTo(bear)
    paw.name = 'bear-paw'
    paw.position.set(s * 6.5, 5.4, 0.43)
    const thigh = new Sculpt()
    thigh.line([[0, 0, 0], [0, -6.8, 2.6], [0, -11.2, 0]], [4.35, 3.51, 2.87], fur)
    thigh.ball([0, -11.7, 2.21], [3.7, 2.87, 5.2], coal)
    thigh.ball([0, -12.37, 2.21], [3.63, 1.96, 5.31], fleece)
    const leg = thigh.addTo(bear)
    leg.position.set(s * 4.4, -6.1, 0)
    leg.name = 'bear-step'
    return { paw, leg, s }
  })
  return (t: number, walk: number, flourish: number, reveal: number) => {
    palace.rotation.y = t * tau / 9
    box.scale.setScalar(reveal * 0.79)
    const angle = orbit(bear, t, reveal, { front: 82, flank: 92, rear: 123, low: 36, high: 123 })
    const beat = t * 2.15, measure = beat * 3
    const turn = Math.max(0, Math.min(1, (((t + 1.6) % 3.5) - 0.67) / 1.78))
    // Turn to the audience for a low bow at the front of each circuit.
    const bow = Math.max(0, Math.cos(angle)) ** 15
    bear.rotation.y += 0.87 + tau * turn * turn * (3 - 2 * turn) + 0.7 * bow
    bear.rotation.z = 0.18 * Math.sin(measure) + 0.09 * Math.sin(angle)
    bear.rotation.x = (0.14 * Math.cos(beat) - 0.09 * walk + 0.23 * flourish) * (1 - bow) + 0.72 * bow
    bear.position.y += 3.8 * Math.abs(Math.sin(measure)) * (1 - bow) - 6.1 * bow
    head.rotation.x = 0.46 * bow
    head.rotation.z = -0.25 * Math.sin(measure - 0.28)
    head.rotation.y = 0.47 * Math.cos(beat + 0.59)
    for (const { paw, leg, s } of dancers) {
      paw.rotation.z = s * (1.42 + 0.71 * Math.cos(beat * 2) * s)
      paw.rotation.x = -0.4 + 0.39 * Math.sin(measure) * s
      leg.rotation.x = -0.31 - 0.72 * bow + (0.63 + walk * 0.14) * Math.sin(measure) * s * (1 - bow)
      leg.rotation.z = s * (0.11 + 0.26 * Math.cos(measure))
    }
  }
}
