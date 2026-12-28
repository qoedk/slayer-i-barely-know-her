import {
  Sculpt,
  shade,
  jewel,
  tau,
  gold,
  bronze,
  glint,
  cream,
  teal,
  hair,
  copper,
  type Era,
  type P,
} from './sculpt'

export function skirt(age: Era, horizon = false, finish?: number) {
  const g = new Sculpt()
  if (horizon) {
    const linen = shade(finish ?? 0xffe6bb)
    const fold = (a: number, v: number, extra = 0): P => {
      const flute = Math.cos(36 * a) * (0.25 + 0.7 * (1 - v))
      const r = 16 + 5 * (1 - v) ** 4 + 2 * Math.sin(v * Math.PI) + flute + extra
      return [r * Math.sin(a), 1.4 + v * 61, r * 0.87 * Math.cos(a)]
    }
    g.surface(
      180,
      22,
      (u, v) => fold(u * tau, v),
      (u, v) => linen(0.85 + 0.16 * Math.cos(36 * u * tau) - 0.12 * v),
      true,
    )
    for (const edge of [0.02, 0.07, 0.89, 0.95])
      g.surface(
        180,
        3,
        (u, v) => fold(u * tau, edge + v * 0.04, 0.28),
        edge === 0.07 || edge === 0.89 ? teal : gold,
        true,
      )
    const sash = (u: number, v: number): P => fold((u - 0.5) * (0.48 + 0.38 * (1 - v)), 0.1 + v * 0.86, 1)
    g.surface(40, 24, sash, (u, v) => (u < 0.08 || u > 0.92 || (v * 12) % 1 < 0.15 ? gold : teal))
    for (let i = 0; i < age + 2; i++) jewel(g, sash(0.5, 0.85 - i * 0.16), 1.6)
    return g
  }
  const tone = shade(finish ?? (age === 0 ? 0x374247 : teal)),
    linen = shade(cream)
  const point = (a: number, v: number, pad = 0): P => {
    const f = 1 - v
    const front = Math.max(0, Math.cos(a))
    const fold = Math.cos(16 * a + v * 0.45) + 0.31 * Math.sin(32 * a - v * 0.95)
    const r =
      15.45 +
      f * (age === 0 ? 7 : age === 3 ? 25 : 13) +
      Math.sin(f * Math.PI) * 2.5 +
      fold * (0.19 + f * 1.17) +
      pad +
      (age === 3 ? (1 - front) * f ** 4 * 16 : 0)
    const y = 1.5 + 61 * v + f ** 4 * ((age === 0 ? 5 : 0) + fold * 0.55)
    return [Math.sin(a) * r, y, Math.cos(a) * r * 0.83 - (age === 3 ? 5 * f * f : 0)]
  }
  g.surface(
    160,
    28,
    (u, v) => point(tau * u, v),
    (u, v) => {
      const a = tau * u
      const pleat =
        (1 + 0.21 * Math.cos(a * 16 + v * 0.45) + 0.09 * Math.sin(a * 32 + v)) * (1 - 0.39 * v ** 8)
      const centre = Math.cos(a) > (age === 3 ? 0.9 : 0.934)
      return (age > 1 && centre ? linen : tone)(pleat * (0.88 + 0.12 * v))
    },
    true,
  )

  if(age===1){
    const sash=(u:number,v:number)=>point(.47+u*4.74,1-v*(.45+.19*Math.sin(u*4.6)),.9+v*5)
    g.surface(90,14,sash,(u,v)=>v>.91||u<.02||u>.98?gold:0x27606a)
    g.line(Array.from({length:42},(_,i)=>sash(i/41,1)),.54,glint)
  }
  // Each decorative strip follows the pleats and shares their movement.
  function border(h: number, width: number, paint: number) {
    g.surface(160, 1, (u, v) => point(tau * u, h + width * v, 0.25), paint, true)
  }
  if (age === 0) {
    border(-0.032, 0.089, cream)
    border(0.061, 0.007, 0x76513c)
    border(0.094, 0.012, 0x76513c)
  } else {
    border(-0.002, 0.015, gold)
    border(0.021, 0.008, glint)
    border(0.082, 0.01, gold)
    border(0.099, 0.007, glint)
    for (const s of [-1, 1]) {
      g.surface(
        288,
        1,
        (u, v) => point(u * tau, 0.048 + 0.02 * s * Math.sin(24 * tau * u) + 0.014 * v, 0.4),
        0xeab975,
        true,
      )
      if (age === 1) {
        const panel = (a: number, v: number) => point(s * a, v, 0.54)
        for (const a of [0.32, 0.36]) g.surface(2, 20, (u, v) => panel(a + u * 0.026, v), glint, false, s < 0)
        g.surface(
          2,
          96,
          (u, v) => panel(0.15 + 0.108 * Math.sin(tau * v * 4) + u * 0.033, v),
          gold,
          false,
          s < 0,
        )
        g.surface(
          2,
          96,
          (u, v) => panel(0.15 - 0.108 * Math.sin(tau * v * 4) + u * 0.033, v),
          gold,
          false,
          s < 0,
        )
      }
      if (age >= 2)
        for (let j = 0; j < 3; j++) {
          const start = j * 0.17 + 0.05
          const base = j * 0.194 + 0.048
          const layer = (u: number, v: number, lift = 0): P => {
            const drift = age === 3 ? 0.28 + 0.2 * Math.sin((1 - v) * 6 + u * 1.7) + 0.09 * s : 0
            const a = s * (start + 0.03 + u * 0.52 + (1 - v) ** 1.11 * (0.19 + j * 0.39 + drift))
            const trim = base + u ** 1.1 * (0.072 + 0.035 * j)
            const b = trim + v * (1 - trim)
            const flare = age === 3 ? (1 - v) ** 2 * (5.2 + 4 * Math.sin(u * tau + v * 5)) : 0
            const pad =
              flare +
              0.72 +
              (0.48 + 1.6 * j) * (1 - v) +
              (0.97 + 0.87 * Math.cos(u * 6)) * (1 - v) ** 2 +
              1.8 * u * u * (1 - v)
            return point(a, b, pad + lift)
          }
          const outer = shade(j % 2
            ? (age === 3 ? cream : (finish ?? 0x35565c))
            : (age === 3 ? (finish ?? 0x3e5b61) : 0xffdeb1))
          g.surface(
            16,
            30,
            (u, v) => layer(u, v),
            (u, v) => outer((1 + 0.23 * Math.cos(tau * u * 2 - v * 1.8)) * (1 - 0.57 * v ** 6)),
            false,
            s < 0,
          )
          if (j === 0) {
            g.surface(
              1,
              92,
              (u, v) => layer(0.19 + 0.067 * Math.sin(tau * v * 7) + u * 0.035, v, 0.19),
              gold,
              false,
              s < 0,
            )
            g.surface(
              1,
              92,
              (u, v) => layer(0.19 - 0.067 * Math.sin(tau * v * 7) + u * 0.035, v, 0.21),
              gold,
              false,
              s < 0,
            )
          }
          g.line(
            Array.from({ length: 20 }, (_, k) => layer(0, k / 19)),
            0.51,
            gold,
            7,
            23,
          )
          g.line(
            Array.from({ length: 20 }, (_, k) => layer(0.07, k / 19)),
            0.17,
            glint,
            5,
            21,
          )
          g.line(
            Array.from({ length: 14 }, (_, k) => layer(k / 13, 0)),
            0.41,
            gold,
            6,
            16,
          )
        }
      if (age === 3) {
        const chain = (u: number) =>
          point(
            s * (u * 1.04 + 0.04),
            0.95 - 0.23 * Math.sin(u * Math.PI) - u * 0.1,
            1.6 + 4.4 * Math.sin(u * Math.PI),
          )
        const flick = (u: number, v: number, pad = 0): P => {
          const x = s * (19 + 35 * v + 4 * u + 7 * Math.sin(v * tau))
          const y = 70 - 67 * v + u * 4 + 5 * Math.sin(1.5 * tau * v + u)
          const z = -9 - 14 * v + 10 * Math.sin(tau * v + u * 1.5) + pad
          return [x, y, z]
        }
        g.surface(9, 30, (u, v) => flick(u, v), finish ?? 0x46656b, false, s < 0)
        g.line(
          Array.from({ length: 18 }, (_, k) => flick(1, k / 17)),
          0.62,
          glint,
          6,
          26,
        )
        g.line(
          Array.from({ length: 18 }, (_, k) => flick(0, k / 17)),
          0.91,
          cream,
          6,
          26,
        )
        g.line(
          Array.from({ length: 14 }, (_, k) => chain(k / 13)),
          0.33,
          gold,
          6,
          22,
        )
        jewel(g, chain(0.41), 1.48)
        jewel(g, chain(0.91), 1.12)
        for (let i = 1; i <= 3; i++) {
          const bead = point(s * 0.026 * i, 0.905 - i * 0.089, 1 + i * 0.24)
          if (s === 1) jewel(g, bead, i === 2 ? 2.08 : 1.04)
        }
      }
    }
  }
  if (age > 0) {
    // The back is fully visible when the player turns her in the wardrobe.
    const short = age === 1
    const cloak = (u: number, v: number, pad = 0): P => {
      const a = (u - 0.5) * 1.57,
        f = 1 - v
      const w = (short ? 30 : age === 2 ? 39 : 59) * f + 18 * v
      const fold = 1.38 * Math.cos(11 * Math.PI * u + f)
      const y = 76 - (short ? 45 : 70) * f + f * f * (2 + 5 * Math.abs(u - 0.5) + fold)
      const r = 16 + f * (short ? 8 : age === 2 ? 17 : 43) + fold + pad
      return [Math.sin(a) * w, y, -Math.cos(a) * r]
    }
    const dye = shade(finish ?? (age === 1 ? 0x264952 : 0x33515c))
    g.surface(
      48,
      22,
      (u, v) => cloak(u, v),
      (u, v) => dye(0.77 + 0.21 * Math.cos(11 * Math.PI * u + 1 - v)),
      false,
      true,
    )
    for (const edge of [0, 1]) {
      g.line(
        Array.from({ length: 16 }, (_, k) => cloak(edge, k / 15, 0.24)),
        0.58,
        cream,
        6,
        16,
      )
      g.line(
        Array.from({ length: 40 }, (_, k) => cloak(k / 39, edge * 0.061, 0.29)),
        0.4,
        gold,
        6,
        40,
      )
    }
    for (const s of [-1, 1]) {
      g.line(
        Array.from({ length: 40 }, (_, k) =>
          cloak(0.5 + 0.13 * s * Math.sin((tau * k) / 19), 0.18 + 0.017 * k, 0.43),
        ),
        0.52,
        gold,
        6,
        40,
      )
      g.line(
        Array.from({ length: 13 }, (_, k) => cloak(0.5 + 0.2 * s, 0.068 + 0.073 * k, 0.44)),
        0.21,
        glint,
        5,
        14,
      )
    }
  }
  return g
}

export function bodice(g: Sculpt, age: Era, skin: number, finish?: number) {
  g.ball([0, 79, 1], [7.42, 12, 7.44], skin, 17)
  g.ball([0, 75.2, 0], [16.36, 6.17, 10.43], age ? skin : cream, 24)
  const low = age === 0
  const neck = (a: number, v: number, extra = 0): P => {
    const x = Math.sin(a)
    const z = Math.cos(a)
    const bust = 1.8 * Math.sin(v * Math.PI * 0.92)
    const depth =
      12.52 +
      2.13 * Math.sin(v * Math.PI * 0.84) +
      z * (1.44 + 1.33 * Math.sin(v * Math.PI)) +
      Math.max(-z, 0) * 2.81 * (1 - v) +
      0.97 * Math.cos((Math.abs(x) - 0.35) * 8) * Math.max(0, z) ** 2
    const edge = 76.81 - (age > 1 ? 10 : 4.7) * Math.max(z, 0) ** 5
    return [x * (15.6 + bust + extra), 62 + v * (edge - 62), z * (depth + extra)]
  }
  g.surface(64, 18, (u, v) => neck(u * tau, v), finish ?? (age === 0 ? 0x354146 : teal), true)
  g.surface(
    64,
    9,
    (u, v) => {
      const [x, y, z] = neck(u * tau, 1, -0.28)
      return [x * (1 - v * 0.65), y + (80 - y) * Math.sin(v * Math.PI * 0.53), z * (1 - v * v * 0.61)]
    },
    age > 0 ? skin : cream,
    true,
  )
  g.surface(90, 2, (u, v) => neck(u * tau, 0.94 + v * 0.068, 0.24), low ? 0x98633e : gold, true)
  for (const s of [-1, 1]) {
    const strip = (a: number) => neck(s * a, 1, 0.34)
    if (!low) g.line([0.02, 0.16, 0.29, 0.45, 0.6, 0.77, 0.94].map(strip), 0.17, glint, 6)
    if (low) {
      g.line(
        [
          [s * 10, 74, 12],
          [s * 10, 78, 8],
          [s * 11, 79.8, 1],
          [s * 10, 76, -10],
        ],
        1.37,
        cream,
      )
      g.ball([s * 10, 74.55, 13.05], [3.22, 3.27, 1.09], gold)
      g.ball([s * 10, 74.55, 13.98], [2.67, 2.77, 0.5], bronze)
      for (let j = 0; j < 6; j++) {
        g.ball(
          [s * 10 + 1.62 * Math.cos((tau * j) / 6), 74.55 + 1.62 * Math.sin((tau * j) / 6), 14.54],
          [0.46, 0.46, 0.31],
          glint,
          6,
        )
      }
    } else {
      const necklace: P[] = [
        [0, 73.75, 16],
        [s * 4.86, 74.6, 15.36],
        [s * 8.92, 76.94, 12.95],
        [s * 10.86, 78.62, 6.97],
        [s * 7, 80, -1],
      ]
      g.line(necklace, 0.41, gold)
      if (age > 1) jewel(g, necklace[1]!, 1.42)
    }
  }
  if (age > 0) jewel(g, [0, 71.96, 16.59], age === 1 ? 1.48 : 2.4)
  const belt = (u: number, v: number, pad = 0): P => {
    const a = u * tau
    const w = age < 2 ? 2.45 : 5.72
    return [
      Math.sin(a) * (16.46 + pad),
      61.56 + (v - 0.41) * w - 1.6 * Math.max(0, Math.cos(a)) ** 12,
      Math.cos(a) * (14.42 + pad),
    ]
  }
  g.surface(64, 5, (u, v) => belt(u, v), low ? 0x724628 : 0x845326, true)
  for (const sign of [-1, 1]) {
    g.surface(64, 1, (u, v) => belt(u, 0.5 + 0.49 * sign + 0.068 * v, 0.18), low ? 0x503121 : glint, true)
    g.surface(
      140,
      1,
      (u, v) => belt(u, 0.39 + sign * 0.285 * Math.sin(u * tau * 12) + v * 0.16, 0.23),
      low ? 0xa4764e : gold,
      true,
    )
  }
  if (low) {
    for (let i = 0; i < 2; i++) {
      const h = 32 + i * 5
      const x = 2 + i * 2.7
      g.line(
        [
          [x, 61, 14.2],
          [x, 52, 16],
          [x + 1, 41, 17.92],
          [x + 1.43, h, 19.5],
        ],
        0.82,
        0x986241,
      )
      g.ball([x + 1.43, h, 19.5], [1.04, 0.71, 1.12], 0x593321)
      g.ball([x + 1.43, h - 3, 19.5], [1.03, 3.04, 1.16], 0xb3764b)
    }
  } else jewel(g, [0, 60.52, 14.89], age === 1 ? 1.97 : 2.87)
}

export function braid(s: number, age: Era) {
  const g = new Sculpt()
  const loc = (u: number): P => [
    s * (8.79 + 4.18 * Math.sin(u * Math.PI * 0.69) - 0.99 * u),
    83 - u * (age > 1 ? 24 : 29),
    5.41 + 10.3 * Math.sin(u * Math.PI * 0.74) + 2.39 * u,
  ]
  for (let i = 0; i < 13; i++) {
    const u = i / 12
    const [x, y, z] = loc(u)
    const l = i % 2 ? -1 : 1
    const scale = 1 - u * 0.38
    const paint = shade(i % 2 ? hair : copper)
    g.ball(
      [x + l * 0.78 * scale, y, z],
      [2.23 * scale, 3.94 * scale, 2.27 * scale],
      (a, v) => paint(0.63 + 0.55 * Math.sin(v * Math.PI) + 0.16 * Math.sin(a * tau * 3 - v * 5)),
      11,
      -l * 0.52,
    )
    g.line(
      [
        [x + l * 0.31 * scale, y + 1.75 * scale, z + 1.91 * scale],
        [x + l * 1.28 * scale, y + 0.23 * scale, z + 2.42 * scale],
        [x + l * 2.39 * scale, y - 0.76 * scale, z + 2.04 * scale],
      ],
      [0, 0.16, 0.03],
      0xe58941,
      4,
      5,
    )
  }
  const [x, y, z] = loc(1)
  g.line(
    [
      [x, y, z],
      [x, y - 2, z],
      [x - 1.5 * s, y - 6, z + 1],
      [x + 0.22 * s, y - 10, z + 2],
    ],
    [0.78, 1.93, 2.17, 0.07],
    hair,
    14,
    12,
    0.1,
  )
  for (let j = 0; j < 3; j++) g.ball([x, y - j * 0.68, z], [2.29, 0.83, 2.27], j % 2 ? bronze : glint, 12)
  if (age > 0) jewel(g, [x, y - 0.53, z + 2.28], 0.9)
  return g
}
