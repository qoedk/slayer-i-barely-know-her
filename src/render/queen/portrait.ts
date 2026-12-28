import { Color } from 'three'
import type { QueenDesign } from '../../data/queen'
import type { Identity } from '../../data/queenIdentity'
import { Sculpt, jewel, gold, glint, tau, type P } from './sculpt'

const { abs, sin, cos, exp, max, min, sqrt, PI } = Math
const falloff = (v: number, r: number) => exp(-((v / r) ** 2))
const blend = (a: number, b: number, k: number) => new Color(a).lerp(new Color(b), k).getHex()

// Each horizontal section has its own jaw width, forward chin and cheek plane.
// Sample the very same surface when setting features, including the eyelids.
export function planes(id: Identity) {
  const [width, height, jaw, chin, roundness] = id.outline
  const [centre, rise, full] = id.cheek
  const [space, , , , level] = id.eye
  const meridian = (y: number) => sqrt(max(0, 1 - (y / (y > 0 ? 10.6 : height)) ** 2))
  const span = (y: number) =>
    width * meridian(y) ** (y > 0 ? 1 : roundness) * (1 + (jaw - 1) * falloff(y + 6.6, 3.8))
  const cheek = (x: number, y: number) => falloff(abs(x) - centre, 2.77) * falloff(y - rise, 2.29)
  const base = (y: number) => 9.35 * meridian(y)
  const [smileWidth, mouthHeight, curl, tilt] = id.smile
  const dimple = (x: number, y: number) =>
    id.detail === 'dimples'
      ? 0.76 * falloff(abs(x) - smileWidth - 1.14, 0.72) *
        falloff(y - mouthHeight - 0.5 * curl - Math.sign(x) * tilt, 0.93)
      : id.detail === 'dimple'
        ? 0.53 * falloff(x + smileWidth + 0.97, 0.62) * falloff(y - mouthHeight - curl + tilt + 0.27, 0.83)
        : 0
  const crease = (x: number, y: number) => {
    if (id.detail !== 'laughLines') return 0
    const turn = y - mouthHeight - curl - Math.sign(x) * tilt
    return 0.37 * falloff(abs(x) - smileWidth - 0.86 + 0.29 * turn ** 2, 0.55) * falloff(turn, 1.25)
  }
  const cleft = (x: number, y: number) =>
    id.detail === 'cleft'
      ? 0.77 * falloff(x, 0.82) * falloff(y + height * 0.72, 1.55)
      : 0
  const relief = (x: number, y: number) =>
    full * cheek(x, y) +
    chin * falloff(x, 4.2) * falloff(y + 7.5, 2.32) +
    1.07 * falloff(x, 4.1) * falloff(y - id.smile[1], 1.78) -
    0.39 * falloff(abs(x) - space, 2.48) * falloff(y - 1.6 - level, 1.43) +
    0.43 * falloff(abs(x) - space, 3.4) * falloff(y - 4.1 - level, 1.37) -
    dimple(x, y) - crease(x, y) - cleft(x, y)
  function front(x: number, y: number) {
    const t = x / max(0.01, span(y))
    return base(y) * sqrt(max(0.006, 1 - t * t)) + relief(x, y)
  }
  return { span, cheek, base, relief, front }
}

export function sculptFace(g: Sculpt, design: QueenDesign, id: Identity) {
  const { complexion: skin, makeup } = design
  const p = planes(id)
  const light = new Color(skin),
    shadow = new Color(makeup.contour),
    rouge = new Color(makeup.blush)
  const pigment = new Color(),
    powder = new Color(makeup.shadow)
  const [space, , , , level] = id.eye
  let x = 0,
    y = 0,
    z = 0
  g.surface(
    64,
    48,
    (u, v) => {
      const a = cos(tau * u)
      y = -cos(PI * v) * (v < 0.5 ? id.outline[1] : 10.6)
      x = p.span(y) * sin(tau * u)
      z = p.base(y) * a
      return [x, y, z + min(1, max(0, a * 6)) * p.relief(x, y)]
    },
    () => {
      const lid = falloff(abs(x) - space, 2.91) * falloff(y - level - 2.55, 1.52)
      return pigment
        .copy(light)
        .lerp(shadow, max(0, 0.27 - 0.048 * z))
        .lerp(rouge, 0.69 * p.cheek(x, y))
        .lerp(powder, 0.88 * lid)
    },
    true,
  )
  const edge = blend(skin, makeup.contour, 0.42),
    tip = blend(skin, makeup.blush, 0.31)
  const highlight = blend(skin, 0xffefd4, 0.49)
  for (const s of [-1, 1]) {
    if (id.detail === 'dimples') {
      const [width, level, curl, tilt] = id.smile
      const x = s * (width + 1.14), y = level + curl / 2 + s * tilt
      g.line([-0.63, 0, 0.68].map((v) => {
        const a = x + s * (0.18 * v - 0.32 * v * v)
        return [a, y + v, p.front(a, y + v) + 0.06] as P
      }), [0.02, 0.18, 0.02], blend(skin, makeup.contour, 0.8), 6, 8)
    }
    if (id.detail === 'petals') {
      // The lobes grow out of the apple of each cheek. A regular circular
      // earring would hide the leaf veins in profile.
      for (let k = 0; k < 3; k++) {
        const a = 0.72 - k * 0.62, tint = k === 1 ? 0xf3ee9c : 0xf6987d
        const reach = 7.72 - k * 0.67
        const petal = (t: number, w: number): P => {
          const u = sin(t * PI) * (w - 0.5) * 4.12
          return [s * (7.52 + reach * t * cos(a) - u * sin(a)),
            -1.05 + reach * t * sin(a) + u * cos(a), 5.94 - 6.46 * t + 0.23 * u ** 2 + sin(t * PI)]
        }
        g.surface(9, 14, (u, v) => petal(v, u),
          (u, v) => blend(makeup.blush, tint, min(1, v + 0.24 * abs(2 * u - 1))))
        g.line([petal(0, 0.5), petal(0.52, 0.5), petal(0.93, 0.5)], [0.23, 0.15, 0.02], glint, 6)
      }
      for (let k = 0; k < 3; k++) {
        const x = s * (5.43 + k * 1.15), y = -1.18 - Math.sin(k * 1.45) * 0.83
        g.ball([x, y, p.front(x, y) + 0.13], [0.36, 0.41, 0.33], k === 1 ? glint : 0xfffdd4, 8)
      }
      continue
    }
    if (id.detail === 'fins') {
      // The gill marks sit on the cheek, in front of the hinged fins.
      for (let k = 0; k < 4; k++) {
        const fx = s * (7.2 + 0.55 * k),
          fy = -0.75 - 0.43 * k
        g.line(
          [[fx, fy, p.front(fx, fy)], [fx - s, fy - 0.84, p.front(fx - s, fy - 0.84)]],
          [0.23, 0.045],
          k % 2 ? 0x5dede7 : 0xf9ffc9,
        )
      }
      continue
    }
    const ear = p.span(-0.52) - 0.49
    const lobe = ear + 0.79
    g.ball([s * ear, -0.47, 1.15], [1.68, 2.63, 1.27], skin, 16, -s * 0.2)
    g.ball([s * (ear + 0.27), -0.6, 2.11], [0.87, 1.61, 0.46], tip, 12, -s * 0.2)
    g.ball([s * lobe, -2.16, 2.72], [0.71, 0.78, 0.76], gold)
    g.line(
      [
        [s * lobe, -2.44, 2.75],
        [s * (lobe + 0.17), -3.68, 3],
      ],
      0.22,
      glint,
    )
    jewel(g, [s * (lobe + 0.17), -5, 3], 1.46)
  }
  const [width, length, bridge, bulb, lean] = id.nose
  const baseY = -0.28 - length
  // A continuous bridge leaves the brow and meets the tip at a different angle on each face.
  g.surface(
    16,
    18,
    (u, v) => {
      const a = 2 * u - 1,
        arch = max(0, 1 - a * a)
      const x = lean * v + width * a * (1.15 - 0.29 * sin(v * PI))
      const y = 3.79 + (baseY - 3.79) * v
      const z = p.front(x, y) + arch * (v * (bridge + 0.58) + 0.49 * bridge * sin(v * PI)) - 0.105
      return [x, y, z]
    },
    (u, v) =>
      pigment
        .copy(light)
        .lerp(shadow, 0.38 * abs(u * 2 - 1) ** 2)
        .lerp(rouge, 0.24 * v),
    false,
    true,
  )
  const tipZ = p.front(lean, baseY) + bridge * 0.75 + 0.29
  g.ball([lean, baseY, tipZ], [width, bulb * 0.76, bulb], tip, 20)
  g.ball([lean - 0.23, baseY + bulb * 0.28, tipZ + bulb * 0.95], [width * 0.31, 0.14, 0.08], highlight, 10)
  for (const s of [-1, 1]) {
    const nx = lean + s * width * 0.85
    g.ball([nx, baseY - 0.23, tipZ - 0.38], [width * 0.61, 0.48, 0.62], tip, 14)
    g.ball(
      [lean + s * width * 0.76, baseY - 0.51, tipZ + 0.39],
      [width * 0.32, 0.14, 0.105],
      edge,
      10,
      -s * 0.22,
    )
  }
  if (id.detail === 'noseStud') {
    // A five-petal setting fitted to the wing of her nose.
    const nx = lean - width,
      nz = tipZ + 0.31
    for (let k = 0; k < 5; k++) {
      const a = k * tau / 5
      g.ball([nx + 0.34 * sin(a), baseY + 0.34 * cos(a), nz], [0.19, 0.26, 0.18], gold, 8, -a)
    }
    g.ball([nx, baseY, nz + 0.14], [0.33, 0.33, 0.3], 0x008877, 12)
    g.ball([nx - 0.08, baseY + 0.14, nz + 0.39], [0.12, 0.1, 0.08], glint, 8)
  }
  const [w, h, lift, asym, fullness, grin] = id.smile
  const mouth = (u: number, v: number, part: 'top' | 'open' | 'lower' | 'teeth'): P => {
    const a = 2 * u - 1,
      b = 1 - a * a,
      x = w * a,
      bow = id.detail === 'cupid'
        ? 0.34 + 0.71 * falloff(abs(a) - 0.27, 0.19) + 0.28 * abs(a)
        : 0.63 + 0.23 * sin(7 * abs(a))
    const line = h + lift * a * a + asym * a
    const gap = grin * b
    const y =
      line +
      (part === 'top'
        ? bow * fullness * v * b
        : part === 'lower'
          ? -gap - 0.84 * fullness * v * b
          : part === 'teeth'
            ? -gap * v * 0.68
            : -gap * v)
    const z = p.front(x, line) + 0.32 + 0.41 * fullness * sin(v * PI) * b
    return [x, y, part === 'teeth' ? p.front(x, line) + 0.27 : part === 'open' ? p.front(x, line) + 0.19 : z]
  }
  g.surface(30, 6, (u, v) => mouth(u, v, 'top'), blend(makeup.lip, 0x62162f, 0.35))
  g.surface(30, 6, (u, v) => mouth(u, v, 'lower'), makeup.lip, false, true)
  if (grin > 0) {
    g.surface(28, 4, (u, v) => mouth(u, v, 'open'), 0x59172e, false, true)
    if (id.detail === 'gap') {
      // Part the front teeth at the lower edge of the smile.
      for (const sign of [-1, 1])
        g.surface(
          14, 4,
          (u, v) => {
            const inner = 0.5 + sign * (0.012 + v * 0.014)
            return mouth(sign === 1 ? inner + u * (1 - inner) : u * inner, v, 'teeth')
          },
          0xffefd9, false, true,
        )
    } else g.surface(28, 4, (u, v) => mouth(u, v, 'teeth'), 0xffefd9, false, true)
  } else {
    g.line(
      Array.from({ length: 15 }, (_, i) => mouth(i / 14, 0, 'top')),
      0.08,
      0x61132a,
      7,
      22,
    )
  }
  const sheen = Array.from({ length: 6 }, (_, i) => mouth(0.34 + i * 0.054, 0.49, 'lower'))
  g.line(sheen, [0.02, 0.08, 0.09, 0.08, 0.06, 0.02], blend(makeup.lip, 0xffefdf, 0.65), 6)
  const mark = (x: number, y: number, r: number, colour: number) =>
    g.ball([x, y, p.front(x, y) + 0.046], [r, r, r * 0.79], colour, 8)
  const ink = blend(makeup.contour, 0x3c2025, 0.67)
  if (id.detail === 'cupid') {
    // A pinprick of light on one peak of her lip, and the folds of a knowing smile.
    g.ball(mouth(0.37, 0.55, 'top'), [0.26, 0.11, 0.1], glint, 8, 0.14)
    for (const s of [-1, 1]) {
      for (let k = 0; k < 2; k++) {
        const corner = (v: number): P => {
          const x = s * (6.84 + v * 1.65)
          const y = 0.48 - k * 0.42 - v * (0.25 + 0.33 * k)
          return [x, y, p.front(x, y) + 0.09]
        }
        g.line([corner(0), corner(0.47), corner(1)], [0.034, 0.109, 0.026], ink, 5)
      }
    }
  }
  if (id.detail === 'crescent') {
    // A small crescent and diamond catch the light as she glances over her shoulder.
    const inset = (x: number, y: number): P => [x, y, p.front(x, y) + 0.12]
    g.line(
      [inset(5.58, -1.02), inset(6.32, -1.66), inset(7.11, -1.48), inset(7.36, -0.62)],
      [0.015, 0.26, 0.19, 0.01], gold,
    )
    g.ball(inset(6.63, -2.43), [0.31, 0.39, 0.23], 0x008d9c, 5)
    mark(6.58, -2.27, 0.14, glint)
    mark(-4.99, -3.72, 0.24, ink)
  }
  if (id.detail === 'specs') {
    // Half-height reading glasses. Fine gold across the top leaves her glance clear.
    const mint = 0x006d69
    for (const s of [-1, 1]) {
      const rim = (t: number): P => {
        const a = PI * t
        const x = 4.85 - 3.64 * cos(a)
        return [s * x, 0.32 - 2.26 * sin(a) - 0.52 * cos(a), 11.84 - 0.043 * x * x]
      }
      g.line(Array.from({ length: 19 }, (_, k) => rim(k / 18)), 0.34, mint, 8, 24)
      g.line(Array.from({ length: 11 }, (_, k) => {
        const [x, y, z] = rim((k + 3) / 17)
        return [x, y - 0.31, z] as P
      }), 0.17, gold, 6, 12)
      g.line([rim(0), [s * 4.1, 0.14, 11.21], [s * 6.71, 0.4, 10.08], rim(1)], 0.145, glint)
      g.line([rim(1), [s * 10.49, 1.54, 7.59], [s * 10.82, 0.6, -0.36]], [0.46, 0.39, 0.21], mint)
      g.ball(rim(1), [0.52, 0.57, 0.5], glint, 8)
    }
    g.line([[-1.28, -0.2, 11.72], [0, 0.41, 12.32], [1.28, -0.2, 11.72]], 0.24, gold)
  }
  if (id.detail === 'heart') {
    // A velvet heart patch mirrors the enamel brooch on the bodice.
    const inset = (x: number, y: number): P => [x, y, p.front(x, y) + 0.12]
    for (const sign of [-1, 1]) {
      const x = -6.19 + sign * 0.24
      g.ball(inset(x, -2.35), [0.31, 0.32, 0.26], 0x311725)
      g.line([inset(x, -2.4), inset(-6.19, -2.98)], [0.29, 0.02], 0x311725)
    }
    mark(5.5, -1.32, 0.2, glint)
  }
  if (id.detail === 'crystal') {
    // A catch of ice high on the cheek, with a second, smaller reflection.
    const inset = (x: number, y: number): P => [x, y, p.front(x, y) + 0.13]
    for (let k = 0; k < 3; k++) {
      const x = 0.73 * cos(k * PI / 3), y = 0.83 * sin(k * PI / 3)
      g.line([inset(-6 - x, -1.52 - y), inset(-6, -1.52), inset(-6 + x, -1.52 + y)], [0.05, 0.19, 0.05], 0xc3fafd)
    }
    mark(-6, -1.52, 0.25, 0xe7fff9)
    mark(-7.26, -0.75, 0.19, glint)
    mark(5.8, -1.72, 0.21, 0xc3fafd)
  }
  if (id.detail === 'sunburst') {
    // Leaf gold radiates from each outer corner and follows the cheekbone.
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const x = s * (6.12 + 0.63 * k)
        const y = -1.32 + 0.42 * k
        const dx = s * (0.36 + 0.12 * k)
        const dy = 0.93 - 0.14 * k
        g.line(
          [[x, y, p.front(x, y)], [x + dx, y - dy, p.front(x + dx, y - dy)]],
          [0.24, 0.035], k === 1 ? glint : gold,
        )
      }
      mark(s * 5.85, -2.37, 0.18, glint)
    }
  }
  if (id.detail === 'freckles') {
    const dots = [
      [3.72, -0.92, 0.17],
      [4.72, -1.47, 0.22],
      [5.91, -0.73, 0.14],
      [6.68, -1.45, 0.17],
      [5.72, -2.25, 0.12],
      [2.65, -0.83, 0.11],
    ]
    for (const s of [-1, 1])
      for (const [x, y, r] of dots as P[]) mark(s * x, y + s * 0.12, r, blend(ink, skin, 0.22))
  }
  if (id.detail === 'laughLines') {
    for (const s of [-1, 1]) {
      const curve = (t: number): P => {
        const x = s * (w + 0.86 - 0.29 * t * t)
        const y = h + lift + s * asym + t
        return [x, y, p.front(x, y) + 0.09]
      }
      g.line(
        [-1.59, -1.02, -0.5, 0, 0.56, 1.02].map(curve),
        [0.01, 0.075, 0.135, 0.12, 0.065, 0.01],
        blend(edge, makeup.contour, 0.46),
      )
    }
  }
  if (id.detail === 'dimple') {
    // Set a narrow crescent into the cheek above the raised corner of the mouth.
    const inset = (x: number, y: number): P => [x, y, p.front(x, y) + 0.09]
    const x = -w - 0.98,
      y = h + lift - asym - 0.27
    g.line(
      [inset(x + 0.14, y + 0.61), inset(x - 0.04, y + 0.11), inset(x + 0.17, y - 0.52)],
      [0.02, 0.14, 0.02],
      blend(edge, makeup.contour, 0.54),
    )
    g.line([inset(x - 0.31, y - 0.14), inset(x - 0.17, y - 0.49)], [0.07, 0.01], highlight)
  }
  if (id.detail === 'beautySpot') mark(-4.46, -3.22, 0.31, ink)
}
