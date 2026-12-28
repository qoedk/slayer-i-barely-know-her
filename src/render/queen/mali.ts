import type { P } from './sculpt'
import { Sculpt, tailoring, gold, glint, cream, sides, tau, quadruped, orbit, type Group } from './regent'
export const maliColours = [0x38246b, 0x16348a, 0x512586, 0x251d69] as const
const petrol = 0x087975, bronze = 0x9b510d, navy = 0x2a154d
export const {
  wig: turbanFold,
  robe: maliRobe,
  skirt: maliSilk,
} = tailoring(
  maliColours,
  { width: [22, 27, 38, 44], pleats: 9, tier: 1, sweep: 1.53, hairline: [6.8, -5.7] },
  (g, a, h) => {
    for (const s of sides) {
      // The short curls show the wearer’s chosen colour under the wrap.
      for (let j = 0; j < 5; j++) {
        const d = j / 4
        g.ball([s * (10.1 + 1.32 * Math.sin(d * Math.PI)), 4.65 - d * 12.26, -4.11 - d * 3.74],
          [3.47, 3.89, 4.72], h, 11)
      }
    }
    const blue = maliColours[a]
    g.ball([0, 10.77, -1.7], [14.86, 7.72 + a, 13.11], blue, 22)
    const layers = 2 + a
    for (let i = 0; i < layers; i++) {
      const sway = i % 2 ? 1 : -1
      const turn = (t: number, v: number): P => {
        const radius = 14.94 - i * 0.32 + 1.53 * Math.sin(v * Math.PI)
        return [
          radius * Math.sin(t) + 0.77 * i,
          7.63 + i * 4.12 + v * 6.17 + (2.31 + 0.78 * i) * Math.sin(t) * sway + 1.36 * Math.cos(t),
          (radius - 1.42) * Math.cos(t) - 0.26 * i,
        ]
      }
      g.surface(48, 9, (u, v) => turn(u * tau, v), (u, v) =>
        v < 0.11 ? (a ? gold : 0x8271bb) : v > 0.88 ? navy :
          a > 1 && i === 1 ? petrol : i % 2 ? 0x421f84 : blue, true)
      g.line(Array.from({ length: 41 }, (_, j) => turn(tau * j / 40, 0.12)), 0.56, a ? glint : 0x7867b4, 6, 48)
    }
    g.ball([1 + a, 13.93 + 3.85 * a, -2.91], [13.28, 4.57, 13.23], blue, 19, -0.23)
    // Tuck the free end under the brooch. On the last two wraps it fans out
    // above one temple. The ridges are visible from the back as well.
    if (a > 1) {
      const petals = a === 2 ? 6 : 9
      for (let j = 0; j < petals; j++) {
        const u = j / (petals - 1)
        const t = -0.65 + 1.83 * u
        const reach = 20 + 4.43 * Math.sin(Math.PI * u) + (a - 2) * 7
        const x = 7.66 + reach * Math.sin(t), y = 13.63 + reach * Math.cos(t)
        g.line([[6.72, 13.42, 10.32], [6.9 + (x - 6.72) * 0.71, 13.71 + (y - 13.42) * 0.71, 4.13],
          [x, y, -0.62]], [0.83, 4.49, 2.98], j % 3 ? blue : petrol, 9, 10)
        g.ball([x, y, -0.59], [2.91, 2.89, 3.01], j % 2 ? glint : gold, 8)
        g.line([[6.77, 13.41, 12.68], [6.94 + (x - 6.77) * 0.71, 13.81 + (y - 13.41) * 0.71, 8.74],
          [x, y, 0.34]], [0.77, 0.46, 0.18], gold, 5, 7)
      }
    }
    g.ball([6.7, 12.56, 12.84], [3.12 + a * 0.83, 3.24 + a * 0.83, 1.96], gold, 11)
    g.ball([6.7, 12.56, 14.63], [1.71 + a * 0.63, 1.96 + a * 0.63, 1.34], petrol, 7)
  },
  (g, a) => {
    const plates = 12 + a * 2
    for (let i = 0; i < plates; i++) {
      const u = tau * i / plates, x = Math.sin(u), z = Math.cos(u)
      g.ball([12 * x, 78.26, 11.82 * z], [3.56, 1.81, 3.61], i % 2 ? petrol : gold, 8)
      if (!a) continue
      // Raised facets catch the light as she turns. Each plate is backed
      // by the much darker edge of the next piece.
      const drop = 7.38 + a * 1.29 + 4.23 * z
      const r = 18.49 + 0.46 * a
      g.line([[12 * x, 77.55, 12 * z], [r * x, 78.11 - 0.65 * drop, (r - 1.57) * z],
        [(r + 1) * x, 78.11 - drop, (r - 0.98) * z]], [1.86, 3.7, 2.69], i % 2 ? gold : 0xcb711c, 7, 7)
      g.ball([(r + 2.91) * x, 78.21 - drop, (r + 1.08) * z], [1.35, 1.6, 1.36], glint, 6)
      if (a > 1) g.ball([(r + 0.87) * x, 75.58 - drop, (r - 1.02) * z],
        [1.66, 2.67, 1.66], i % 2 ? gold : petrol, 7)
    }
    if (a === 3) {
      g.ball([0, 63.53, 21.74], [5.26, 5.11, 2.21], bronze, 8)
      g.ball([0, 63.53, 23.65], [4.57, 4.65, 1.36], gold, 9)
      g.ball([0, 63.53, 24.9], [2.85, 3.33, 1.18], petrol, 6)
    }
  },
  (u, v, a) =>
    Math.abs(v - 0.27) < 0.06 || v < 0.094
      ? gold
      : Math.cos(tau * u * 12) > 0.63 && Math.cos(v * 24) > 0.3
        ? a > 1 ? gold : cream : maliColours[a],
)
export function maliLegend(parent: Group) {
  const g = new Sculpt()
  for (let i = -6; i <= 6; i++) {
    const x = i * 6.2,
      y = 137 - 8.27 * Math.abs(i)
    g.line(
      [
        [x, 13, -34],
        [x, y, -34],
      ],
      [4.4, 4.6],
      i % 2 ? 0x9b5511 : gold,
    )
    g.ball([x, y, -34], [4.1, 6, 4.5], glint)
    g.ball([x, y - 6.2, -34], [4.81, 2.45, 4.81], i % 2 ? petrol : bronze)
    g.ball([x, y - 10.77, -34], [4.65, 1.24, 4.74], i % 2 ? bronze : petrol)
  }
  for (const s of sides) {
    g.line(
      [
        [s * 36, 73, -33],
        [s * 36, 14, -33],
        [s * 36, 14, 9],
        [s * 36, 41, 9],
      ],
      5,
      gold,
    )
    g.ball([s * 36, 44, 9], [7, 7, 7], gold)
  }
  // Two strings of beads suspend the gates from the treasury. Their
  // low points stay behind the falling coins and below the leopard.
  for (const s of sides) {
    for (let k = 0; k < 2; k++) {
      const curve = (u: number): P => [
        s * (37.5 + 41 * u), 79.26 - 20.86 * u - (19 + k * 11) * Math.sin(u * Math.PI),
        -33 + 24.27 * u,
      ]
      g.line(Array.from({ length: 10 }, (_, j) => curve(j / 9)), 0.92, bronze, 6, 22)
      for (let i = 0; i <= 12; i++) {
        const c = i % 4 === 2 ? petrol : i % 2 ? glint : gold
        g.ball(curve(i / 12), [1.71, 2.19, 1.74], c, 7)
      }
    }
  }
  const throne = g.addTo(parent)
  // Face both gates across the leopard's line of travel. At either flank
  // the tangent descends at 42/96, so each opening tilts by that amount.
  const path = { front: 81, flank: 96, rear: 104, low: 37, high: 121 }
  const portals = sides.map((s) => {
    const f = new Sculpt()
    for (const radius of [25.59, 30.57]) {
      const rim = Array.from({ length: 41 }, (_, j): P =>
        [radius * Math.sin(tau * j / 40), radius * Math.cos(tau * j / 40), 0])
      f.line(rim, 1.82, bronze, 7, 48)
    }
    for (let i = 0; i < 28; i++) {
      const a = (i * tau) / 28
      const x = Math.sin(a), y = Math.cos(a)
      f.ball([28 * x, 28 * y, 0], [3.71, 3.42, 3.41], i % 4 ? gold : glint, 9, -a)
      if (i % 4 === 0) {
        f.ball([28 * x, 28 * y, 3.34], [2.41, 2.67, 1.24], 0x08877d, 6, -a)
        f.ball([28 * x, 28 * y, -3.34], [2.41, 2.67, 1.24], 0x08877d, 6, -a)
      }
    }
    const j = f.addTo(parent)
    j.name = 'treasury-gate'
    j.position.set(s * path.flank, (path.low + path.high) / 2, 0)
    return j
  })
  const discs = Array.from({ length: 7 }, (_, i) => {
    const d = new Sculpt()
    d.ball([0, 0, 0], [9.44, 9.44, 1.59], bronze)
    d.ball([0, 0, 0], [8.44, 8.44, 2.25], gold)
    d.ball([0, 0, 1.9], [6, 6, 0.7], 0xc87b19)
    d.ball([0, 0, 2.4], [3.5, 3.5, 0.9], glint)
    const o = d.addTo(parent)
    o.position.set((i - 3) * 12, 157 - 6.76 * Math.abs(i - 3), -33)
    return o
  })
  const spots = 0x3c1b15, warm = 0xffb335
  const cat = quadruped(warm, spots, (g) => {
    g.ball([0, -2.91, -0.83], [5.69, 4.65, 10.96], 0xffe6ba)
    g.ball([0, 7.9, 17.42], [3.47, 2.98, 3.06], cream, 11)
    g.ball([0, 8.53, 20.21], [1.46, 1.09, 1.08], spots, 8)
    for (const s of sides) {
      // A broken rosette has a warm centre. Stagger the second row to read
      // as spots, rather than a line of studs, from playing height.
      for (let i = 0; i < 5; i++) {
        const z = i * 4.1 - 8.1
        const reach = 7 * Math.sqrt(1 - (z / 13) ** 2)
        g.ball([s * (reach - 0.21), 0.19, z], [1.04, 1.68, 1.48], spots, 8)
        g.ball([s * (reach + 0.48), 0.48, z], [0.61, 0.68, 0.69], warm, 7)
        g.ball([s * reach * 0.77, reach * 0.64, z - 1.49], [1.24, 1.23, 1.29], spots, 7)
        g.ball([s * reach * 0.27, reach * 0.93, z], [1.04, 1.25, 1.02], spots, 7)
      }
      g.ball([s * 4.74, 12.52, 11.33], [2.78, 2.89, 2.44], spots, 9)
      g.ball([s * 4.97, 12.41, 12.94], [1.71, 1.78, 1.26], warm, 8)
      g.ball([s * 3.17, 10.13, 17.11], [1.31, 1.26, 1.08], petrol, 9, s * 0.35)
      g.ball([s * 3.18, 10.11, 18.06], [0.41, 0.94, 0.42], spots, 8)
      g.ball([s * 4.73, 8.96, 14.45], [1.07, 0.68, 1.17], spots, 8)
      g.ball([s * 2.01, 12.74, 15.36], [0.81, 0.75, 0.76], spots, 7)
      g.ball([s * 2.1, 7.08, 18.42], [2.42, 2.21, 2.17], cream, 9)
    }
    g.ball([0, 4, 8.75], [6.24, 1.37, 5.72], petrol)
    g.ball([0, 2.83, 14.33], [1.88, 2.21, 1.43], glint, 8)
  })(parent)
  cat.root.name = 'golden-leopard'
  const handle = new Sculpt()
  handle.line([[0, 0, 0], [0, -1.32, -6.32], [0, -4.46, -13.1]], [1.87, 1.68, 1.51], warm)
  handle.ball([0, -1.03, -5.36], [1.86, 1.89, 1.46], spots, 8)
  handle.ball([0, -3.21, -10.41], [1.76, 1.78, 1.42], spots, 8)
  const tail = handle.addTo(cat.root)
  tail.name = 'leopard-tail'
  tail.position.set(0, 0, -11.34)
  const brush = new Sculpt()
  brush.line([[0, 0, 0], [0, -2.19, -6.23], [0, -1.36, -10.35], [0, 2.71, -13.18]],
    [1.6, 1.54, 1.41, 1.17], warm)
  brush.ball([0, -1.64, -4.51], [1.76, 1.81, 1.52], spots, 8)
  brush.ball([0, -1.61, -9.83], [1.62, 1.59, 1.45], spots, 8)
  brush.ball([0, 2.54, -13.12], [1.61, 2.24, 1.61], cream, 8)
  const tip = brush.addTo(tail)
  tip.name = 'leopard-tip'
  tip.position.set(0, -4.46, -13.1)
  const coins = Array.from({ length: 20 }, () => {
    const f = new Sculpt()
    f.ball([0, 0, 0], [3, 3, 0.8], gold)
    return f.addTo(parent)
  })
  return (t: number, walk: number, flourish: number, reveal: number) => {
    throne.scale.setScalar(reveal)
    const angle = orbit(cat.root, t, reveal, path)
    const phase = t * 5.36
    const lift = Math.cos(angle) ** 2
    // Keep a shallow, even walk through both rings. Let the body rise
    // with the shoulders and let the tail follow a fraction of a stride later.
    cat.root.position.y = path.low + (path.high - path.low) * (1 - Math.cos(angle)) / 2 +
      (1.66 + 0.56 * walk) * Math.sin(2 * phase) * lift
    cat.root.rotation.x = Math.atan2(42 * Math.sin(angle), path.flank) + 0.09 * Math.cos(phase) * lift
    cat.root.rotation.z = 0.071 * Math.sin(phase)
    cat.root.scale.multiplyScalar(1.12)
    for (const { j, d, s } of cat.legs) {
      const beat = phase + (s > 0 ? Math.PI : 0) + (d > 0 ? 1.96 : 0)
      j.rotation.x = 0.62 * Math.sin(beat) - d * 0.092
      j.rotation.z = s * (0.13 + 0.11 * Math.cos(beat))
      j.position.y = -1 + 2.13 * Math.max(0, Math.cos(beat)) ** 2
    }
    tail.rotation.x = 0.28 + 0.19 * Math.cos(0.5 * phase)
    tail.rotation.y = 0.51 * Math.sin(0.5 * phase - 0.24)
    tip.rotation.x = 0.29 * Math.sin(phase - 1.15) + 0.22 * flourish
    tip.rotation.y = 0.48 * Math.sin(0.5 * phase - 1.06)
    portals.forEach((v, i) => {
      v.rotation.set(Math.atan2(42, path.flank), 0, (i ? 1 : -1) * 0.59 * t)
      v.scale.setScalar(reveal)
    })
    discs.forEach((v, i) => {
      v.rotation.y = t * 1.94 + i
      v.scale.setScalar(reveal)
    })
    coins.forEach((v, i) => {
      const a = (i * tau) / 20,
        f = (i * 0.349 + t * 0.34) % 1
      v.position.set(52 * Math.sin(a), 108 - 105 * f, 41 * Math.cos(a))
      v.rotation.set(t * 3, a + t * 4, 0)
      v.scale.setScalar(reveal * Math.sin(Math.PI * f))
    })
  }
}
