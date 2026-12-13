import type { Joinery } from './joinery'

const dark = 0x412d27,
  cedar = 0xa66439,
  gold = 0xf1ba60
const sides = [-1, 1]

/** A pair of recurved animal heads at the crossing of the bargeboards. */
function carving(g: Joinery, sign: number, y: number, z: number, scale: number, gilded: boolean) {
  const point = (x: number, h: number, offset = 0): [number, number, number] => [
    x * sign * scale,
    h * scale + y,
    z + offset * scale,
  ]
  const cut = (x0: number, h0: number, x1: number, h1: number, size: number, paint: number) =>
    g.beam(point(x0, h0), point(x1, h1), scale * size, scale * 0.21, paint)
  const wood = gilded ? 0xb77636 : 0x884527
  cut(-0.13, -0.15, 0.28, 0.35, 0.17, wood)
  cut(0.25, 0.28, 0.26, 0.56, 0.165, wood)
  cut(0.21, 0.56, 0.44, 0.55, 0.18, wood)
  cut(0.37, 0.54, 0.66, 0.5, 0.105, wood)
  cut(0.57, 0.48, 0.67, 0.59, 0.078, gilded ? gold : cedar)
  cut(0.32, 0.43, 0.57, 0.4, 0.06, wood)
  cut(0.29, 0.57, 0.1, 0.76, 0.067, wood)
  cut(0.37, 0.59, 0.32, 0.73, 0.055, wood)
  g.beam(
    point(0.025, 0.025, 0.11),
    point(0.25, 0.32, 0.11),
    0.033 * scale,
    0.016 * scale,
    gilded ? gold : cedar,
  )
  g.boss(...point(0.307, 0.566, 0.11), 0.055 * scale, 0.01, gold, 5)
  g.boss(...point(0.307, 0.566, 0.13), 0.025 * scale, 0.01, dark, 5)
}

export function roof(
  g: Joinery,
  radius: number,
  centreZ: number,
  halfLength: number,
  eave: number,
  height: number,
  colour: number,
  tier: 'plain' | 'skirt' | 'top' | 'porch' = 'plain',
) {
  const rise = (t: number) => eave + height * t * (0.58 + 0.42 * t)
  const end = centreZ + halfLength,
    back = centreZ - halfLength
  const rows = Math.ceil(Math.hypot(radius, height) / 0.29)
  const tiles = Math.max(4, Math.round((halfLength * 2) / 0.28))
  const length = (halfLength * 2) / tiles
  const royal = tier !== 'plain'
  const tall = tier === 'skirt' || tier === 'top'
  const thickness = tall ? 0.185 : 0.145
  const trim = royal ? gold : 0xd69554
  const depth = end - back

  for (const s of sides) {
    // Every row laps over the next. An irregular note of lichen catches on the eaves.
    for (let row = 0; row < rows; row++) {
      const t = row / rows,
        t2 = (row + 1) / rows
      const x0 = s * radius * (1 - t),
        x1 = s * radius * (1 - t2)
      // The hall's lower canopy ends where the lantern storey starts.
      if (tier === 'skirt' && Math.abs(x0) < 1.38) break
      const y0 = rise(t),
        y1 = rise(t2)
      g.quad([x0, y0, back], [x0, y0, end], [x1, y1, end], [x1, y1, back], dark)
      for (let j = 0; j <= tiles; j++) {
        const start = back + (j - (row % 2) * 0.5) * length
        const l = Math.max(back, start),
          r = Math.min(end, start + length) - 0.012
        if (l >= r) continue
        const foot = y0 + 0.065 + g.random() * 0.032
        const lip = x0 + s * (0.007 + 0.025 * g.random())
        const moss = row < 3 && g.random() < 0.14
        const paint = g.stain(moss ? 0x75764a : colour, 0.57)
        const clip = Math.min(0.035, (r - l) * 0.2)
        g.quad(
          [lip, foot, l + clip],
          [lip, foot, r - clip],
          [x1, y1 + 0.015, r],
          [x1, y1 + 0.015, l],
          paint,
          1.22,
          0.71,
        )
        g.quad(
          [lip, foot - 0.045, l + clip],
          [lip, foot - 0.045, r - clip],
          [lip, foot, r - clip],
          [lip, foot, l + clip],
          paint,
          0.29,
          0.88,
        )
      }

      // Soffit and gold pinstripe follow the entire curve. The closed end shadow
      // avoids showing sky between the roof and the facade at shallow camera angles.
      for (const f of sides) {
        const z = centreZ + f * halfLength
        g.quad([x0, eave - 0.02, z], [x1, eave - 0.02, z], [x1, y1, z], [x0, y0, z], dark)
        g.beam([x0, y0 + 0.027, z], [x1, y1 + 0.027, z], thickness + 0.035, thickness, dark)
        g.beam(
          [x0, y0 + 0.036, z + f * 0.045],
          [x1, y1 + 0.036, z + f * 0.045],
          thickness - 0.015,
          thickness,
          cedar,
        )
        if (f === 1) {
          const face = z + thickness * 0.5 + 0.053
          g.beam([x0, y0 + 0.067, face], [x1, y1 + 0.067, face], royal ? 0.04 : 0.02, 0.022, trim)
          if (royal && row % 2 === 1) g.boss(x0, y0 - 0.003, face, 0.026, 0.026, trim, 4)
        }
      }
    }

    g.box(s * radius, eave - 0.038, centreZ, 0.143, 0.177, depth + 0.2, dark)
    g.box(s * (radius + 0.012), eave + 0.035, centreZ, 0.152, 0.073, depth + 0.24, cedar)
    if (royal) g.box(s * (radius + 0.022), eave + 0.027, centreZ, 0.155, 0.029, depth + 0.25, gold)
    for (const f of sides) {
      const z = centreZ + f * halfLength
      g.beam(
        [s * (radius - 0.22), eave + 0.11, z],
        [s * (radius + 0.12), eave + 0.06, z],
        thickness,
        0.196,
        cedar,
      )
      g.beam(
        [s * (radius + 0.08), eave + 0.05, z],
        [s * (radius + 0.23), eave + 0.23, z],
        thickness * 0.72,
        0.16,
        cedar,
      )
      if (royal) g.boss(s * (radius + 0.08), eave + 0.06, z + 0.11, 0.059, 0.046, gold, 6)
      const k = tall ? 1 : royal ? 0.75 : 0.54
      if (tier !== 'skirt') carving(g, s, eave + height + 0.05, z, k, royal)
    }
  }

  if (tier === 'skirt') return
  g.box(0, eave + height + 0.038, centreZ, 0.22, 0.186, depth + 0.13, dark)
  g.box(0, eave + height + 0.116, centreZ, 0.177, 0.088, depth + 0.16, royal ? 0xcd8d4a : cedar)
  for (let i = 0; i < Math.floor(depth / 0.62); i++) {
    g.box(0, eave + height + 0.091, back + 0.3 + i * 0.62, 0.235, 0.174, 0.064, royal ? gold : 0x62402d)
  }
}
