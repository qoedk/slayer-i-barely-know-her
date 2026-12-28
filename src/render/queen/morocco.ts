import { Sculpt, tailoring, gold, glint, cream, sides, tau, quadruped, orbit, type Group } from './regent'
export const moroccoColours = [0xc75931, 0x206aaf, 0x08755d, 0x078456] as const
export const {
  wig: diademBraid,
  robe: moroccoRobe,
  skirt: moroccoSilk,
} = tailoring(
  moroccoColours,
  { width: [22, 28, 33, 40], pleats: 16, tier: 0.4, sweep: 1.75, hairline: [7.6, -6.7] },
  (g, a, h) => {
    // One plait falls across her shoulder. The other turns into a low rose at the nape.
    for (const s of sides) {
      g.line([[s * 2, 8, 3.47], [s * 9.5, 6, 3.2], [s * 12.31, 1.74, -1.7]], [2, 3.2, 3.5], h)
      for (let i = 0; i < 8; i++) {
        const x = s * (12.52 + 0.42 * i + (i % 2 ? 1.06 : -1.06))
        if (s < 0) g.ball([x, 3 - i * 3.47, -3.4 + i * 1.61], [3.88, 3.44, 3.5], h, 11, i % 2 ? 0.66 : -0.66)
        else g.ball([x - 1.72 * i, 3 - 10.1 * Math.sin(i * 0.27), -4.7 - 2 * i], [4.67, 4.26, 4.21], h, 10)
      }
    }
    for (let i = 0; i < 7; i++) {
      const t = i * tau / 7
      g.ball([2.31 + 4 * Math.cos(t), -6 + 4 * Math.sin(t), -20.31], [2.4, 2.96, 2.5], moroccoColours[a], 9, t - 0.4)
    }
    g.ball([2.31, -6, -21.5], [2.65, 2.73, 2.49], glint)
    if (a) {
      // MA-35. Cross a bright silver cord over the plait without covering the chosen hair.
      const thread = Array.from({ length: 61 }, (_, j): [number, number, number] => {
        const u = j / 60, t = u * 3.75 * tau
        const x = -12.56 - 2.67 * u + 0.53 * Math.cos(u * 6.43 * Math.PI)
        return [x + 3.91 * Math.cos(t), 4.12 - 23.27 * u, -3.4 + 10.1 * u + 3.49 * Math.sin(t)]
      })
      g.line(thread, 0.78, 0xd5e7ff, 8, 77)
    }
    g.ball([-15.9, -19.3, 7.72], [3.94, 1.55, 3.71], a ? 0xbedaff : gold)
    g.ball([-15, -22.4, 8.19], [2.83, 3.92, 3.04], h)
    g.ball([0, 12, -4.8], [15, 7, 14.5], moroccoColours[a])
    for (let i = -6; i <= 6; i++) {
      const y = 10.5 + Math.cos(i * 0.48) * (a + 1)
      g.ball([i * 2.35, y, 12 - i * i * 0.4], [2, 2 + a * 0.7, 2], i % 2 ? gold : 0x18b6a2)
    }
    if (a) {
      for (let j = -a; j <= a; j++) {
        const lift = 14.65 + 4.64 * (a - Math.abs(j))
        g.line([[j * 4.17, 11.6, 11.31 - j * j], [j * 5, lift, 8.24 - j * j]], [2.12, 0.31], gold)
        g.ball([j * 5, lift - 1.46, 9.02 - j * j], [1.73, 2.54, 1.71], 0x18b6a2, 6)
      }
    }
  },
  (g, a) => {
    for (const s of sides) {
      g.line(
        [
          [s * 21, 76, 1],
          [s * 14, 71, 13],
          [0, 62, 15],
        ],
        2,
        a ? gold : cream,
      )
      if (a > 0)
        for (let i = 0; i < a * 3; i++)
          g.ball([s * (5 + i * 2), 66 + i, 14 - i], [1.7, 3, 1.8], i % 2 ? gold : 0x36c39f)
    }
  },
  (u, v, a) =>
    Math.min(u, 1 - u) < 0.042 || Math.abs(v - 0.11) < 0.04
      ? gold
      : a > 1 && Math.sin(tau * u * 14) * Math.cos(v * tau * 5) > 0.74
        ? cream
        : moroccoColours[a],
)
export function moroccoLegend(parent: Group) {
  const halo = new Sculpt()
  for (let j = 0; j < 24; j++) {
    const a = (tau * j) / 24,
      r = j % 2 ? 56 : 48
    halo.line(
      [
        [29 * Math.sin(a), 29 * Math.cos(a), 0],
        [r * Math.sin(a + 0.116), r * Math.cos(a + 0.116), 0],
        [r * Math.sin(a - 0.116), r * Math.cos(a - 0.116), 0],
        [29 * Math.sin(a), 29 * Math.cos(a), 0],
      ],
      1.61,
      gold,
    )
    halo.ball(
      [42 * Math.sin(a), 42 * Math.cos(a), 0],
      [4.1, j % 2 ? 12 : 7, 2],
      j % 2 ? 0x178cae : 0x18ad6e,
      8,
      -a,
    )
  }
  const wheel = halo.addTo(parent)
  wheel.position.set(0, 83, -34)
  const metal = 0x12375b
  const lights = Array.from({ length: 6 }, () => {
    const g = new Sculpt()
    // Pierced caps and open ribs keep the bright core visible in silhouette.
    g.ball([0, 0, 0], [5.87, 7.24, 5.87], 0xffc526, 8)
    g.ball([0, 0, 0], [6.16, 5.38, 6.16], 0xfff8b4, 8)
    for (const s of sides) {
      g.line([[0, s * 5.12, 0], [0, s * 6.8, 0], [0, s * 10.83, 0]], [5.42, 5.32, 0.9], metal, 8)
      g.line([[0, s * 5.11, 0], [0, s * 5.98, 0]], 5.81, gold, 8)
      g.ball([0, s * 10.77, 0], [1.32, 1.81, 1.32], glint, 6)
    }
    for (let k = 0; k < 4; k++) {
      const x = Math.sin(k * tau / 4), z = Math.cos(k * tau / 4)
      g.line([[4.1 * x, -7, 4.1 * z], [7.03 * x, 0, 7.03 * z], [4.1 * x, 7, 4.1 * z]], 0.84, metal, 6)
    }
    return g.addTo(parent)
  })
  const ginger = 0xe9933b
  const fox = quadruped(ginger, 0x522237, (g) => {
    g.ball([0, -3.2, 1], [6.9, 4.71, 10.74], cream)
    g.line([[0, -5, 8], [0, 0, 12], [0, 5, 13]], [2, 4.31, 3.2], cream)
    for (const s of sides) {
      g.line([[s * 2.3, 7.24, 16.5], [s * 5.2, 6.1, 13.6], [s * 6.71, 7.43, 12]], [1.32, 1.36, 0.1], cream)
      g.ball([s * 3.28, 10.57, 17.45], [0.39, 0.41, 0.48], glint, 6)
    }
  })(parent)
  fox.root.name = 'lantern-fox'
  const ears = sides.map((s) => {
    const ear = new Sculpt()
    ear.line([[0, 0, 0], [s * 3.2, 5.52, -0.5], [s * 7.5, 14.31, -2.13]], [2.78, 4.65, 0.43], ginger)
    ear.line([[0, 2.21, 3.24], [s * 3.2, 5.52, 3.2], [s * 7.31, 14, -1.72]], [1.69, 2.82, 0.27], 0x95344b)
    const hinge = ear.addTo(fox.root)
    hinge.position.set(3.21 * s, 11.23, 12)
    hinge.name = 'fox-ear'
    return { hinge, s }
  })
  const brush = new Sculpt()
  brush.line([[0, 0, 0], [0, 2.1, -8], [0, 10.22, -15.36]], [3.27, 5.47, 5.35], ginger)
  brush.line([[0, 8.86, -14.3], [0, 12.98, -19.54], [0, 11.15, -27.13]], [5.47, 4.46, 0.1], cream)
  brush.ball([0, 10.62, -16.14], [5.33, 5.08, 5.39], cream)
  const tail = brush.addTo(fox.root)
  tail.name = 'fox-brush'
  tail.position.set(0, 0, -9.83)
  // Suspend a seventh light from the muzzle. Dark enamel encloses the
  // flame so it remains visible on both pale sand and water.
  const lantern = new Sculpt()
  lantern.line([[0, 0, 0], [0, -2.9, 3], [0, -5.3, 3]], 0.73, metal)
  for (const s of sides) {
    lantern.line([[0, -4, 3], [s * 4.7, -9.21, 3], [0, -15.34, 3]], 0.92, metal)
    lantern.line([[0, -4, 3], [0, -9.21, 3 + s * 4.7], [0, -15.34, 3]], 0.92, metal)
  }
  lantern.ball([0, -9.63, 3], [4.1, 5.21, 4.1], 0xffc526, 8)
  lantern.ball([0, -9.85, 3], [4.19, 3.2, 4.19], 0xfffdd8, 8)
  lantern.ball([0, -15.58, 3], [1.25, 1.78, 1.32], gold, 8)
  const light = lantern.addTo(fox.root)
  light.position.set(0, 5.96, 19.51)
  light.name = 'fox-light'
  return (t: number, walk: number, flourish: number, reveal: number) => {
    wheel.rotation.z = t * 0.23
    wheel.scale.setScalar(reveal)
    const angle = orbit(fox.root, t, reveal, { front: 102, flank: 104, rear: 104, low: 37, high: 119 })
    const step = angle * 6 + 0.49
    fox.root.position.y += (4 + 3 * walk) * Math.cos(step)
    fox.root.rotation.x -= 0.27 * Math.sin(step)
    tail.rotation.x = 0.41 * Math.cos(step + 0.69) + 0.17 * flourish
    tail.rotation.y = 0.58 * Math.sin(step / 2)
    light.rotation.x = -fox.root.rotation.x + 0.34 * Math.sin(step - 0.87)
    light.rotation.z = -fox.root.rotation.z + 0.24 * Math.sin(step * 0.5)
    for (const { hinge, s } of ears) {
      hinge.rotation.z = s * (0.25 * Math.sin(step - s * 0.54) + 0.24 * flourish)
      hinge.rotation.x = -0.35 + 0.28 * Math.cos(step)
    }
    for (const { j, s, d } of fox.legs) j.rotation.x = d * 0.79 * Math.cos(step + 0.32 * s)
    lights.forEach((v, i) => {
      const a = (i * tau) / 6
      v.position.set(64 * Math.sin(a), 59 - 43 * Math.cos(a), 61 * Math.cos(a))
      v.scale.setScalar(reveal * 0.84)
      v.rotation.z = 0.14 * Math.sin(i + t)
    })
  }
}
