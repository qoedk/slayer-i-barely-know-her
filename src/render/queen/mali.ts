import { Sculpt, tailoring, gold, glint, cream, sides, tau, quadruped, orbit, type Group } from './regent'
export const maliColours = [0x38246b, 0x16348a, 0x512586, 0x251d69] as const
export const {
  wig: turbanFold,
  robe: maliRobe,
  skirt: maliSilk,
} = tailoring(
  maliColours,
  { width: [23, 29, 39, 47], pleats: 9, tier: 1, sweep: 1.55 },
  (g, a, h) => {
    for (const s of sides) g.ball([s * 11, 0, -8], [6, 9, 6], h)
    for (let i = 0; i < 3 + a; i++)
      g.ball(
        [i * 0.76, 8 + i * 4, -2],
        [16 + a - (i % 2), 6, 16],
        i === 1 && a ? gold : maliColours[a],
        12,
        i % 2 ? 0.29 : -0.23,
      )
    if (a > 1) {
      g.ball([6, 14 + a * 5, -3], [9, 9, 9], gold)
      for (const s of sides) g.ball([s * 14, -6, 3], [3, 6, 2], gold)
    }
    if (a === 3)
      for (let i = -2; i <= 2; i++) g.ball([i * 6, 12, 16 - i * i], [3, 4, 1], i % 2 ? gold : 0x29beba)
  },
  (g, a) => {
    for (let i = 0; i < 2 + a; i++)
      g.ball([0, 77 - i * 2.7, 2], [13 + i * 3, 2.4, 15 + i], i % 2 ? 0xdf8721 : gold)
    if (a > 1)
      for (let j = -5; j <= 5; j++) g.ball([j * 4, 60 + Math.abs(j), 17 - j * j * 0.34], [2.5, 4, 2], gold)
  },
  (u, v, a) =>
    Math.abs(v - 0.27) < 0.06 || v < 0.094
      ? gold
      : Math.cos(tau * u * 12) > 0.63 && Math.cos(v * 24) > 0.3
        ? a > 1
          ? gold
          : cream
        : maliColours[a],
)
export function maliLegend(parent: Group) {
  const g = new Sculpt()
  for (let i = -6; i <= 6; i++) {
    const x = i * 6.2,
      y = 116 - 6 * Math.abs(i)
    g.line(
      [
        [x, 13, -34],
        [x, y, -34],
      ],
      [4.4, 4.6],
      i % 2 ? 0x9b5511 : gold,
    )
    g.ball([x, y, -34], [4.1, 6, 4.5], glint)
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
  const throne = g.addTo(parent)
  const portals = sides.map((s) => {
    const f = new Sculpt()
    for (let i = 0; i < 26; i++) {
      const a = (i * tau) / 26
      f.ball([0, 21 * Math.cos(a), 21 * Math.sin(a)], [2.61, 3.8, 3.8], i % 3 ? gold : glint)
    }
    const j = f.addTo(parent)
    j.position.set(s * 64, 88, 0)
    return j
  })
  const discs = Array.from({ length: 7 }, (_, i) => {
    const d = new Sculpt()
    d.ball([0, 0, 0], [9, 9, 2], gold)
    d.ball([0, 0, 1.9], [6, 6, 0.7], 0xc87b19)
    d.ball([0, 0, 2.4], [3.5, 3.5, 0.9], glint)
    const o = d.addTo(parent)
    o.position.set((i - 3) * 12, 129 - 4 * Math.abs(i - 3), -33)
    return o
  })
  const cat = quadruped(0x191320, 0x201228, (g) => {
    for (const s of sides) {
      for (let i = 0; i < 7; i++) g.ball([s * 6.3, i % 2 ? 3 : 0, i * 2.7 - 8], [1.38, 1.2, 1.1], gold)
      g.ball([s * 3, 10, 17], [1, 1, 1], glint)
    }
    g.line(
      [
        [0, 1, -9],
        [2, 3, -19],
        [3, 10, -22],
        [0, 13, -24],
      ],
      [2.1, 1.71, 1.43, 1.14],
      0x211c28,
    )
    g.ball([0, 4, 8], [6.76, 1.56, 6], gold)
  })(parent)
  cat.root.name = 'golden-leopard'
  const coins = Array.from({ length: 20 }, () => {
    const f = new Sculpt()
    f.ball([0, 0, 0], [3, 3, 0.8], gold)
    return f.addTo(parent)
  })
  return (t: number, walk: number, flourish: number, reveal: number) => {
    throne.scale.setScalar(reveal)
    const angle = orbit(cat.root, t, reveal)
    cat.stride(t * 1.14)
    cat.root.position.y += 11 * Math.sin(angle) ** 8
    cat.root.scale.multiplyScalar(1.13)
    portals.forEach((v, i) => {
      v.rotation.y = i ? -0.5 : 0.5
      v.rotation.x = t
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
