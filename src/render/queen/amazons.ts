import { Sculpt, tailoring, gold, cream, sides, tau, quadruped, orbit, type Era, type Group } from './regent'
import { flex, type P } from './sculpt'
import { identities } from '../../data/queenIdentity'

// Short sleeves and wrapped wrists keep the sprinting arms clear of the plume.
export function racer(upper: Group, s: number, age: Era, skin: number, dye?: number) {
  const shape = identities.amazons!
  const [flare, reach, lift, , volume] = shape.gesture
  const shoulder: P = [s * 13 * shape.figure[0], 74, 0]
  const elbow: P = [s * (24 + flare), 61.6, 3.2]
  const wrist: P = [s * (22.6 + reach), 68 + lift + age, 17.4]
  const g = new Sculpt()
  g.ball(shoulder, [6.8, 6.7, 7.3], dye ?? amazonsColours[age])
  g.line([shoulder, [s * 22, 68, 0.9], elbow], [5.1 * volume, 4.93 * volume, 3.68 * volume], skin, 14)
  g.line([shoulder, [s * 20.86, 70, 0.45], [s * 22, 67, 1.26]], [6.46, 7.21, 6.63], dye ?? amazonsColours[age], 14)
  g.line([[s * 21.3, 68.2, 0.9], [s * 22, 67, 1.31]], 6.85, gold, 14)
  g.ball(elbow, [4.51, 4.46, 4.41], skin)
  g.line([elbow, [s * 25.55, 64.7, 10.1], wrist], [4.45, 4.86, 3.16], skin, 14)
  const wrap = (t: number): P => [s * (25.63 - t * 1.38), 64.7 + (wrist[1] - 64.7) * t, 10.1 + t * 7.3]
  for (let k = 0; k < 5; k++) {
    g.line([wrap(k / 5), wrap((k + 1.2) / 5)], [5.23 - 0.34 * k, 5.13 - 0.34 * k],
      k === 0 || k === 4 ? gold : age > 1 ? 0x984723 : cream, 12, 3)
  }
  const arm = g.addTo(upper, shoulder)
  const fist = new Sculpt()
  fist.ball([0, 1.7, 1.4], [3.69, 4.38, 3.71], skin)
  for (let k = 0; k < 4; k++) {
    const y = 4.89 - 1.87 * k
    fist.line([[s * 2.71, y, 2.04], [s * 0.68, y + 0.24, 4.34], [-s * 1.93, y, 3.14]], [1.32, 1.16, 0.99], skin)
  }
  fist.line([[-s * 2.61, 2, 0.6], [-s * 3.41, 4.31, 2.2], [-s * 2, 3.79, 4.67]], [1.71, 1.53, 1.16], skin)
  const palm = fist.addTo(arm)
  palm.name = 'royal-wrist'
  palm.position.set(wrist[0] - shoulder[0], wrist[1] - shoulder[1], wrist[2] - shoulder[2])
  return { arm, palm, wrist }
}

export const amazonsColours = [0x863317, 0xb11028, 0x91232e, 0x542139] as const
export const {
  wig: eaglePlume,
  robe: amazonsRobe,
  skirt: amazonsSilk,
} = tailoring(
  amazonsColours,
  { width: [23, 26, 34, 41], pleats: 14, tier: 2, sweep: 0.91, hem: 10, hairline: [6.8, -5.7] },
  (g, a, h) => {
    // A firm hairband, with a high tail above the racing stripe.
    for (let j = 0; j < 10; j++) {
      const t = j / 9
      g.ball([0, 10.1 + 6.27 * Math.sin(t * Math.PI) - t * t * 19, -11.2 - 20 * t],
        [6.54 - t, 5.7, 5.4], h)
      if (j === 2 || j === 6) g.ball([0, 10.83 + 6.27 * Math.sin(t * Math.PI) - t * t * 19, -11.2 - 20 * t], [6.6, 5.41, 5.27], gold)
    }
    const band = (t: number, v: number): P =>
      [13.66 * Math.cos(t), 6.72 + v * 3.94 + Math.sin(t) * 0.41, 12.36 * Math.sin(t) - 0.19]
    g.surface(36, 4, (u, v) => band(u * tau, v), a ? gold : amazonsColours[0], true, true)
    for (const v of [0, 1]) g.line(Array.from({ length: 37 }, (_, i) => band(i * tau / 36, v)), 0.57, a ? cream : gold, 6, 48)
    g.ball([0, 9.17, 12.67], [2.41, 2.85, 1.49], 0xca7d38, 6)
    if (a) g.ball([0, 9.11, 13.85], [1.71, 2.1, 1.03], 0xaa0927, 5)
    if (a)
      for (let j = -3 - a; j <= 3 + a; j++)
        g.line(
          [
            [0, 11, -1],
            [a * 2, 15 + a * 4, j * 3 - 5],
            [0, 17 + a * 6, j * 4 - 7],
          ],
          [2.5, 4, 0.34],
          j % 2 ? 0xb40728 : 0xdb5722,
        )
    if (a > 1)
      for (const s of sides)
        for (let j = 0; j < 4; j++)
          g.ball([s * (10 + j * 3), 10 + j * 2, 8 - j], [2, 7, 2], gold, 8, -s * 0.77)
  },
  (g, a) => {
    const trim = a ? gold : cream
    // Carry the V of the breastplate over the ribs so it also reads behind the beard.
    g.ball([0, 69, 3], [18.1, 10.1, 12.1], a > 1 ? 0x894026 : 0x61253b)
    g.line([[0, 58, 0], [0, 63, 0]], [16.91, 17.56], 0x532836, 24)
    g.line([[0, 59, 0], [0, 60.5, 0]], 17.24, gold, 24)
    if (a < 3) {
      g.ball([0, 68.2, 16.13], [3.52, 4.52, 1.83], trim, 8)
      g.ball([0, 68.2, 17.31], [2.67, 3.67, 1.67], a === 0 ? 0xb86621 : 0x9f001b, 6)
    }
    for (const s of sides) {
      g.line([[0, 76.65, 12.13], [s * 7.61, 77.21, 10.86], [s * 11.56, 78.9, 6.51], [s * 6.6, 77.1, -8.61], [0, 76.05, -11.28]],
        1.51, trim)
      for (let k = 0; k < 2; k++) {
        const y = 63 + 4.3 * k
        g.line([[0, y, 16.86], [s * 8.19, y + 3.81, 14.91], [s * 14.43, y + 8.03, 10.12], [s * 16.12, y + 11.48, 4.54]],
          [1.01, 1.76, 1.95, 1.69], k ? trim : 0xbc6727)
      }
      if (a > 0)
        for (let j = 0; j < 3 * a; j++)
          g.ball(
            [s * (16 + 3 * j), 76 + j * (a === 3 ? 1.55 : -1), 3 - j * 2],
            [4, 7 + a * 2, 4],
            j % 2 ? 0xa55327 : gold,
            8,
            -s * 0.65,
          )
    }
    if (a === 3) {
      g.ball([0, 70, 17], [5, 4, 4], cream)
      for (const s of sides) {
        g.ball([s * 2.9, 70.31, 20.25], [0.83, 0.83, 0.77], 0x251d31)
        g.line([[s * 2.42, 69, 17], [s * 6.69, 70, 17.73], [s * 11.6, 74, 15.29]], [2, 1.7, 0.2], cream)
      }
      g.line(
        [
          [0, 70, 20],
          [0, 67, 23],
        ],
        [2.77, 0.25],
        gold,
      )
    }
  },
  (u, v, a, dye) => {
    if (v < 0.09) return gold
    const stripe = Math.sin(u * 14 * tau)
    if (dye !== undefined) return stripe > 0.72 ? (a > 1 ? gold : cream) : dye
    return stripe > 0.25 ? (a > 1 ? 0xb86521 : 0x511f22) : amazonsColours[a]
  },
)
export function amazonsLegend(parent: Group) {
  const arrows = new Sculpt()
  for (let i = 0; i < 14; i++) {
    const a = (i * tau) / 14,
      x = Math.sin(a),
      z = Math.cos(a)
    arrows.line(
      [
        [46 * x, -8, 39 * z],
        [46 * x, 8, 39 * z],
      ],
      0.91,
      gold,
    )
    arrows.line(
      [
        [46 * x, 8, 39 * z],
        [46 * x, 16, 39 * z],
      ],
      [3.91, 0.1],
      gold,
    )
    arrows.ball([46 * x, -9, 39 * z], [1.84, 4.2, 1.98], 0xe63623)
  }
  const ring = arrows.addTo(parent)
  ring.position.y = 32
  const flags = sides.map((s) => {
    const f = new Sculpt()
    f.line(
      [
        [s * 39, 0, -38],
        [s * 39, 118, -38],
      ],
      1.37,
      gold,
    )
    f.ball([s * 39, 119, -38], [4, 6, 4], gold)
    f.surface(
      18,
      10,
      (u, v) => [s * (39 + 29 * u), 107 + 6 * Math.sin(6 * u) - v * (50 - 21 * u), -38 + 7 * Math.sin(6 * u)],
      (u, v) => (v > 0.88 || u > 0.92 ? gold : 0xb60423),
      false,
      s > 0,
    )
    const standard = f.addTo(parent)
    standard.name = 'arena-flag'
    const ripple = flex(standard, (x, y) => {
      const free = Math.max(0, (Math.abs(x) - 43) / 25)
      return [0, free * Math.cos(y * 0.21), free * 13 * Math.sin(x * 0.21)]
    })
    return { standard, ripple }
  })
  const fur = 0x171526, copper = 0xb9682d
  const panther = quadruped(fur, 0x372446, (g) => {
    // Match the ivory eagle and the overlapping copper shoulder plates on Hippolyta.
    for (const s of sides) {
      g.ball([s * 6.21, 2.44, 5.57], [3.51, 5.2, 6.45], copper)
      for (let j = 0; j < 3; j++) {
        g.ball([s * (8.02 + 0.41 * j), 4.35 + j, 6.41 - 2.81 * j], [1.73, 4.1, 2.26],
          j % 2 ? copper : gold, 8, -s * 0.71)
      }
      g.ball([s * 3.12, 8.31, 17.12], [0.92, 0.69, 0.91], 0xc3eb59, 9, s * 0.21)
      g.ball([s * 3.24, 8.38, 17.89], [0.22, 0.63, 0.37], 0x150f16, 8)
      g.ball([s * 2.29, 4.64, 17.23], [2.41, 2.61, 2.35], 0x44354a)
      g.ball([s * 4.62, 12.15, 11.6], [2.11, 2.42, 1.99], fur)
      g.line([[0, -0.5, 13.41], [s * 3.17, 1.15, 12.91], [s * 6.87, 2.21, 11]], [1.4, 1.17, 0.21], cream)
    }
    g.ball([0, -1.32, 10.64], [6.53, 5.83, 3.45], copper)
    g.ball([0, -0.32, 14.19], [2.42, 1.93, 1.81], cream)
    g.line([[0, -0.3, 15.86], [0, -2.91, 16.71]], [1.21, 0.12], gold)
  }, -2)(parent)
  panther.root.name = 'armoured-panther'
  const cord = new Sculpt()
  cord.line([[0, 0, 0], [0.7, 3.53, -8.73], [2.6, 8.1, -12.64]], [2, 1.73, 1.53], fur)
  const tail = cord.addTo(panther.root)
  tail.name = 'panther-tail'
  tail.position.set(0, 0, -10.77)
  const hook = new Sculpt()
  hook.line([[0, 0, 0], [1.81, 5.75, -1.82], [0.49, 8.92, -0.35], [-1.52, 9.18, 1.11]], [1.62, 1.49, 1.35, 0.81], fur)
  hook.ball([1.62, 4.91, -1.73], [1.67, 1.51, 1.71], gold)
  const tip = hook.addTo(tail)
  tip.name = 'panther-tip'
  tip.position.set(2.6, 8.1, -12.64)
  return (t: number, walk: number, flourish: number, reveal: number) => {
    ring.rotation.set(0.16 * Math.sin(t), t, 0)
    ring.scale.setScalar(reveal)
    flags.forEach(({ standard, ripple }, i) => {
      standard.rotation.y = 0.097 * Math.sin(3 * t + i)
      standard.scale.setScalar(reveal)
      ripple(0.5 + 0.5 * Math.sin(t * 3.82 + i))
    })
    const angle = orbit(panther.root, t, reveal, { front: 81, flank: 99, rear: 104, low: 31, high: 114 })
    // The back feet gather under the hips before the forepaws reach out.
    const beat = t * 5.12
    const stretch = Math.max(0, Math.sin(beat)) ** 2
    const crouch = Math.max(0, -Math.sin(beat)) ** 3
    panther.root.position.y += (14 + 3 * walk) * stretch - 4.4 * crouch
    panther.root.rotation.x -= 0.43 * Math.cos(beat) + 0.08 * flourish
    panther.root.rotation.z += 0.18 * Math.sin(angle)
    panther.root.scale.multiplyScalar(1.13)
    for (const { j, d, s } of panther.legs) {
      const stride = Math.sin(beat + s * 0.29 - d * 0.35)
      j.rotation.x = d * (-0.13 - 0.83 * stride - 0.29 * stretch)
      j.rotation.z = s * (0.08 + 0.24 * crouch + 0.09 * Math.cos(beat))
    }
    tail.rotation.x = 0.52 * Math.cos(beat - 0.53)
    tail.rotation.y = 0.69 * Math.sin(0.5 * beat)
    tip.rotation.x = 0.59 * Math.cos(beat - 1.37)
    tip.rotation.y = 0.51 * Math.cos(0.5 * beat - 0.62)
  }
}
