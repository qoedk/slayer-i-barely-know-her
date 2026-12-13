import * as T from 'three'
import { Shipyard, type Point, fabric, tar, hemp, red, ivory, pine, teal, iron, gold, tau } from './yard'

export const railHeight = (x: number) => 0.77 + 0.65 * (x / 3.35) ** 4
export const railWidth = (x: number) => 0.934 * (1 - (x / 3.35) ** 2) * (1 + 0.33 * (x / 3.35) ** 2)

export function hull(yard: Shipyard, small: boolean) {
  const scale = small ? 0.41 : 1
  const forward = 3.35 * scale
  const strakes = small ? 5 : 7
  const height = (x: number) => scale * (small ? 0.76 + 0.29 * (x / forward) ** 4 : railHeight(x))
  const width = (x: number) => (small ? 0.485 : 1) * railWidth(x / scale)
  const bottom = (x: number) => scale * (-0.41 + 0.46 * (x / forward) ** 4)
  for (const side of [-1, 1]) {
    const skin = (u: number, v: number, lip = 0): Point => {
      const t = 2 * u - 1
      const x = t * forward * (0.824 + 0.176 * v)
      const y = bottom(x) * (1 - v) + height(t * forward) * v
      const z = width(t * forward) * (Math.sqrt(v) * (1.19 - 0.19 * v) + lip)
      return [x, y, side * z]
    }
    const edge = (v: number, lip = 0) => Array.from({ length: 17 }, (_, i) => skin(i / 16, v, lip))
    // Let each strake overhang the one below so the hull catches alternating bands of light.
    for (let i = 0; i < strakes; i++) {
      const planks = small
        ? [tar, 0x84492b, 0xbb7842, 0xa05e33, teal]
        : [tar, 0x663425, 0x834724, 0x9d552b, 0x8c4122, pine, 0x5c3122]
      const face = (u: number, v: number) => skin(u, (i + v) / strakes, 0.038 * (1 - v))
      yard.place(fabric(24, 2, face), planks[i]!)
      if (i)
        yard.place(
          fabric(24, 1, (u, v) => skin(u, i / strakes, 0.038 * v)),
          tar,
        )
    }
    yard.curl(edge(1), 0.073 * scale, tar, false, 24)
    yard.curl(edge(1.035), 0.045 * scale, small ? pine : 0xbb793b, false, 24)
    yard.curl(edge(0.73, 0.042), 0.023 * scale, small ? ivory : gold, false, 24)
    if (!small) {
      yard.curl(edge(0.86, 0.053), 0.032, teal, false, 24)
      for (let j = 0; j <= 16; j++) {
        const [x, y, z] = skin(0.06 + 0.055 * j, 0.63, 0.036)
        yard.spar([x, y, z], [x, y, z + side * 0.022], 0.021, gold, 0.016, true, 6)
      }
    }
  }

  // Cut the deck against the inside of the hull so the planks stay inside the curved bow.
  const n = small ? 5 : 9
  for (let i = 0; i < n; i++) {
    const deck = (u: number, v: number): Point => {
      const t = forward * (u * 2 - 1)
      const y = 0.37 * scale
      let h = 0.5
      for (let j = 0; j < 5; j++) {
        const keel = bottom(t * (0.824 + 0.176 * h))
        h = (y - keel) / (height(t) - keel)
      }
      const w = width(t) * Math.sqrt(h) * (1.19 - 0.19 * h)
      return [t * (0.824 + 0.176 * h), y, w * (((i + v) * 2) / n - 1)]
    }
    yard.place(fabric(18, 1, deck), i % 2 === 0 ? 0x8d4e2c : 0x9e5d38)
  }
  for (const side of [-1, 1]) {
    yard.curl(
      [
        [side * forward * 0.82, -0.38 * scale, 0],
        [side * forward * 0.95, height(forward) * 0.54, 0],
        [side * forward, height(forward), 0],
      ],
      0.105 * scale,
      tar,
    )
    const cap = (u: number, v: number): Point => {
      const x = side * forward * (0.65 + 0.35 * u)
      return [x, height(x) - 0.033 * scale, width(x) * (2 * v - 1)]
    }
    yard.place(fabric(9, 2, cap), pine)
    yard.plank(
      [0.07 * scale, 0.095 * scale, 2 * width(0.65 * forward)],
      [side * 0.65 * forward, height(0.65 * forward) - 0.08 * scale, 0],
      tar,
    )
    for (let k = 1; k < 5; k++) yard.spar(cap(k / 5, 0), cap(k / 5, 1), 0.012 * scale, tar)
  }
  const seats = small ? [-0.71, 0.12, 0.65] : [-1.88, -1.23, -0.62, 0.62, 1.23, 1.88]
  for (const x of seats) {
    const z = width(x) * (0.935 - 0.4 * (x / forward) ** 2)
    yard.plank([0.33 * scale, 0.088 * scale, z * 2], [x, 0.59 * scale, 0], 0xca8652)
    for (const side of [-1, 1])
      yard.spar([x, 0.63 * scale, z * 0.84 * side], [x, 0.64 * scale, z * 0.84 * side], 0.03 * scale, iron)
  }
}

// Orient each boss along the local outward normal so the line of shields curls round the bow.
export function shields(yard: Shipyard) {
  for (const side of [-1, 1])
    for (let i = -4; i <= 4; i++) {
      const x = i * 0.558
      const angle = Math.atan((railWidth(x - 0.005) - railWidth(x + 0.005)) / 0.01)
      const point = (u: number, v: number, w: number): Point => [
        x + u * Math.cos(angle) + w * Math.sin(angle),
        railHeight(x) + 0.016 + v,
        (railWidth(x) + 0.07 + w * Math.cos(angle) - u * Math.sin(angle)) * side,
      ]
      const disk = (r: number, w: number, colour: number, start = 0, length = tau, metal = false) => {
        const geo = new T.CircleGeometry(r, Math.ceil((18 * length) / tau), start, length)
        geo.rotateY(side === 1 ? angle : Math.PI - angle)
        yard.place(geo, colour, point(0, 0, w), metal)
      }
      const field = i % 2 === 0 ? teal : red
      yard.spar(point(0, 0, 0), point(0, 0, 0.068), 0.288, tar, 0.288, false, 18)
      disk(0.284, 0.069, gold, 0, tau, true)
      disk(0.258, 0.071, iron)
      disk(0.24, 0.073, field)
      for (const a of [0, Math.PI]) {
        disk(0.24, 0.075, ivory, a + 0.28, Math.PI * 0.5)
      }
      disk(0.122, 0.078, gold, 0, tau, true)
      yard.spar(point(0, 0, 0.08), point(0, 0, 0.139), 0.103, iron, 0.072, true)
      yard.spar(point(0, 0, 0.138), point(0, 0, 0.149), 0.056, gold, 0.047, true)
    }
}

export function ends(yard: Shipyard) {
  const head = new T.Shape()
  head.moveTo(-3.41, 1.32)
  head.bezierCurveTo(-3.53, 1.65, -3.22, 1.83, -3.29, 1.98)
  head.lineTo(-3.74, 2.025)
  head.lineTo(-3.81, 2.075)
  head.lineTo(-3.4, 2.105)
  head.lineTo(-3.85, 2.23)
  head.lineTo(-3.94, 2.4)
  head.lineTo(-3.79, 2.46)
  head.lineTo(-3.56, 2.4)
  head.quadraticCurveTo(-3.38, 2.63, -3.12, 2.55)
  head.lineTo(-2.87, 2.73)
  head.lineTo(-2.95, 2.44)
  head.lineTo(-2.77, 2.43)
  head.lineTo(-2.97, 2.19)
  head.lineTo(-2.8, 2.16)
  head.lineTo(-2.99, 1.97)
  head.bezierCurveTo(-3.02, 1.83, -3.3, 1.6, -3.24, 1.33)
  head.closePath()
  yard.place(
    new T.ExtrudeGeometry(head, {
      depth: 0.182,
      bevelSegments: 2,
      bevelSize: 0.02,
      bevelThickness: 0.023,
      curveSegments: 8,
    }),
    0xd48932,
    [0, 0, -0.091],
    true,
  )
  for (const sign of [-1, 1]) {
    const z = 0.115 * sign
    yard.curl(
      [
        [-3.79, 2.395, z],
        [-3.52, 2.36, z],
        [-3.28, 2.49, z],
        [-3.12, 2.48, z],
        [-2.93, 2.65, z],
      ],
      0.035,
      gold,
      true,
    )
    yard.curl(
      [
        [-3.05, 2.33, z],
        [-3.15, 1.94, z],
        [-3.34, 1.58, z],
        [-3.33, 1.33, z],
      ],
      0.037,
      0xf5bd54,
      true,
    )
    yard.curl(
      [
        [-3.16, 2.09, z],
        [-3.29, 2.15, z],
        [-3.21, 2.29, z],
        [-3.05, 2.12, z],
        [-3.12, 1.87, z],
      ],
      0.028,
      tar,
    )
    yard.spar([-3.4, 2.333, z], [-3.4, 2.333, z * 1.1], 0.091, iron, 0.09)
    yard.spar([-3.415, 2.333, z * 1.1], [-3.415, 2.333, z * 1.21], 0.046, 0xffcf54)
    yard.spar([-3.83, 2.37, z], [-3.83, 2.37, z * 1.05], 0.034, tar)
    yard.spar([-3.69, 2.27, z * 0.93], [-3.65, 2.118, z * 0.94], 0.048, ivory, 0.004)
  }
  const loop: Point[] = [
    [3.33, 1.29, 0],
    [3.41, 1.72, 0],
    [3.27, 2.12, 0],
    [2.94, 2.18, 0],
    [2.787, 1.94, 0],
    [2.92, 1.78, 0],
    [3.082, 1.86, 0],
  ]
  yard.curl(loop, 0.116, 0x82421f, false, 24)
  for (const sign of [-1, 1])
    yard.curl(
      loop.map(([x, y]) => [x, y, 0.11 * sign]),
      0.036,
      gold,
      true,
      24,
    )
  yard.place(new T.IcosahedronGeometry(0.135, 1), gold, loop[6], true)
  for (const sign of [-1, 1]) {
    const x = 3.35 * sign
    for (const y of [1.32, 1.41, 1.5])
      yard.spar([x, y, 0], [x, y + 0.075, 0], 0.176, y === 1.41 ? teal : gold, 0.174, true, 10)
    for (let k = 0; k < 4; k++) {
      const t = 0.95 - 0.035 * k,
        z = railWidth(t * 3.35)
      yard.spar(
        [sign * t * 3.35, railHeight(t * 3.35) - 0.032, -z],
        [sign * t * 3.35, railHeight(t * 3.35) - 0.032, z],
        0.024,
        hemp,
      )
    }
  }
}
