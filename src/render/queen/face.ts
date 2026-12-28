import { identities, type Identity } from '../../data/queenIdentity'
import { planes, sculptFace } from './portrait'
import type { QueenDesign } from '../../data/queen'
import { Color, Group } from 'three'
import { courtBeard } from './beards'
import { Sculpt, shade, jewel, tau, gold, glint, hair, umber, copper, type Era, type P } from './sculpt'

const cheek = (x: number, y: number) => Math.exp(-((Math.abs(x) - 5.8) ** 2 + (y + 1.35) ** 2) / 6)
const faceZ = (x: number, y: number) =>
  9.35 * Math.sqrt(Math.max(0.01, 1 - (x / 10.25) ** 2 - (y / 10.6) ** 2)) + 0.84 * cheek(x, y)
const lashes = 0x220f19

function face(g: Sculpt, design: QueenDesign) {
  const { complexion: skin, makeup } = design
  const horizon = design.makeup.wing
  const base = new Color(skin).lerp(new Color(0xffcd9c), 0.09),
    blush = new Color(makeup.blush),
    contour = new Color(makeup.contour)
  const c = new Color(),
    shadow = new Color(makeup.shadow)
  let x = 0,
    y = 0,
    z = 0
  g.surface(
    64,
    46,
    (u, v) => {
      x = 10.25 * Math.sin(u * tau) * Math.sin(v * Math.PI)
      y = -10.6 * Math.cos(v * Math.PI)
      z = 9.35 * Math.cos(u * tau) * Math.sin(v * Math.PI)
      return [x, y, z + (z > 0 ? 0.84 * cheek(x, y) : 0)]
    },
    () => {
      const eye = Math.exp(-((Math.abs(x) - 4.5) ** 2 / 8 + (y - 2.6) ** 2 / 2.5))
      return c
        .copy(base)
        .lerp(contour, Math.min(1, Math.max(0, 0.38 - z * 0.051)))
        .lerp(blush, cheek(x, y) * 0.85)
        .lerp(shadow, eye * 0.93)
    },
    true,
  )
  for (const s of [-1, 1]) {
    g.ball([9.85 * s, -0.6, 1], [1.68, 2.7, 1.3], skin, 16, -s * 0.2)
    g.ball([10.14 * s, -0.6, 2], [0.86, 1.72, 0.46], 0xdf7e5d, 12, -s * 0.2)
    g.ball([10.55 * s, -2.14, 2.75], [0.69, 0.75, 0.73], gold)
    g.line(
      [
        [s * 10.55, -2.4, 2.75],
        [s * 10.75, -3.6, 3],
      ],
      0.22,
      glint,
    )
    jewel(g, [s * 10.75, -5, 3], 1.47)
  }
  g.ball([0, 0.27, 9], [1.16, 2.52, 1.17], skin, 22)
  g.ball([0, -0.34, 10.05], [1.44, 0.95, 1.05], horizon ? 0xc97851 : 0xffac85, 20)
  g.ball([-0.28, 0.06, 11.02], [0.48, 0.21, 0.08], horizon ? 0xecab73 : 0xffd5a4, 10)
  for (const s of [-1, 1]) {
    g.ball([s * 1.14, -0.59, 9.78], [0.83, 0.59, 0.79], horizon ? 0xa15137 : 0xf09271)
    g.ball([s * 0.98, -0.84, 10.58], [0.45, 0.24, 0.14], 0x773428, 10, -s * 0.24)
  }
  // Smile rests on a forward muzzle so that both curled ends remain visible in profile.
  g.ball([0, -2.35, 8.52], [4.4, 2.03, 1.76], skin, 20)
  const lip = (u: number, v: number, top: boolean): P => {
    const x = (u - 0.5) * 8.8
    const a = Math.abs(2 * u - 1),
      crease = -2.56 + a * a * 0.96 + 0.24 * (u - 0.5)
    const edge = top ? 0.59 + 0.25 * Math.sin(a * 7) : -1
    return [x, crease + edge * (1 - a * a) * v, 10.56 - a * a * 1.41 + Math.sin(v * Math.PI) * 0.52 * (1 - a)]
  }
  g.surface(24, 5, (u, v) => lip(u, v, true), 0xaa1843)
  g.surface(24, 5, (u, v) => lip(u, v, false), makeup.lip, false, true)
  g.line(
    [
      [-3.9, -1.89, 9.59],
      [-2, -2.45, 10.5],
      [0.4, -2.55, 10.67],
      [2, -2.36, 10.49],
      [3.86, -1.71, 9.61],
    ],
    [0.05, 0.14, 0.19, 0.15, 0.06],
    0x5a1224,
  )
  g.line(
    [
      [-2, -2.47, 10.63],
      [0, -2.52, 10.78],
      [2.28, -2.32, 10.58],
    ],
    [0, 0.12, 0],
    0xffe6d4,
  )
  g.ball([-0.58, -3.06, 11.06], [0.69, 0.09, 0.06], 0xff8493, 10)
}

function eye(parent: Group, s: number, palette: QueenDesign['makeup'], shape?: Identity) {
  const horizon = palette.wing
  const g = new Sculpt()
  const a = (u: number) => s * (1.56 + u * 5.77)
  const lower = (u: number) => 0.83 + 0.73 * u - 0.38 * Math.sin(Math.PI * u)
  const rim = (u: number) => lower(u) + 1.66 * Math.sin(Math.PI * u)
  const z = (u: number, y: number) => faceZ(a(u), y) + 0.18 + 0.33 * Math.sin(Math.PI * u)
  const makeup = shade(palette.lid)
  g.surface(
    20,
    5,
    (u, v) => {
      const y = rim(u) + 1.64 * v * Math.sin(Math.PI * u)
      return [a(u), y, z(u, y) - 0.12 * v]
    },
    (u, v) => makeup(0.42 + 0.9 * v + 0.25 * Math.cos(4 * u)),
    false,
    s < 0,
  )
  g.surface(
    20,
    6,
    (u, v) => {
      const y = lower(u) + (rim(u) - lower(u)) * v
      return [a(u), y, z(u, y)]
    },
    0xfff3df,
    false,
    s < 0,
  )
  // Clip iris and pupil to the almond of the lid.
  for (const [w, h, colour, bias] of [
    [1.24, 1.32, 0x331523, 0.05],
    [1.08, 1.15, palette.iris, 0.1],
    [0.76, 0.86, 0x1e1218, 0.15],
  ] as const) {
    g.surface(
      14,
      4,
      (u, v) => {
        const f = 0.48 + ((u - 0.5) * 2 * w + (shape?.eye[5] ?? 0) * s) / 5.77
        const r = h * Math.sqrt(1 - (2 * u - 1) ** 2)
        const l = Math.max(lower(f), 1.68 - r),
          t = Math.min(rim(f), 1.68 + r)
        const y = l + (t - l) * v
        return [a(f), y, z(f, y) + bias]
      },
      colour,
      false,
      s < 0,
    )
  }
  const q = 0.48 - 0.073 * s + (shape?.eye[5] ?? 0)*s/5.77
  g.ball([a(q), 1.84, z(q, 1.84) + 0.21], [0.26, 0.28, 0.16], 0xfffef3, 8)
  const liner = (u: number, dy = 0): P => [a(u), rim(u) + dy, z(u, rim(u)) + 0.21]
  g.line(
    [
      liner(0),
      liner(0.18),
      liner(0.43),
      liner(0.68),
      liner(0.92),
      [s * 8.15, 1.96, 6.42],
      horizon ? [s * 10.1, 2.85, 4.5] : [s * 9.52, 3.2, 5.08],
    ],
    [0.06, 0.22, 0.35, 0.48, 0.54, 0.42, 0],
    lashes,
  )
  g.line(
    [0.02, 0.35, 0.75, 0.97].map((u) => [a(u), lower(u), z(u, lower(u)) + 0.13]),
    horizon ? [0.1, 0.21, 0.28, 0.44] : [0.02, 0.08, 0.14, 0.24],
    horizon ? lashes : 0x4f2021,
  )
  g.line(
    [0.09, 0.36, 0.63, 0.94].map((u) => [a(u), rim(u) + Math.sin(u * Math.PI) * 1.01, z(u, rim(u) + 0.83)]),
    [0, 0.13, 0.15, 0],
    0x784032,
  )
  for (let i = 0; i < 4; i++) {
    const u = 0.64 + i * 0.083
    g.line(
      [
        liner(u),
        [a(u) + s * 0.95, rim(u) + 0.52, z(u, rim(u)) - 0.24],
        [a(u) + s * 1.67, 3.27 + i * 0.09, z(u, rim(u)) - 1],
      ],
      [0.16, 0.19, 0],
      lashes,
      5,
    )
  }
  const brow = new Sculpt()
  const lift = s < 0 ? shape?.brow[3] ?? 0.55 : 0
  const browAt = (x: number, y: number): P => [s * x, y, faceZ(s * x, y) + 0.45]
  if (shape?.detail === 'notch' && s < 0) {
    // A break in the actual arch follows the expression when it lifts.
    const colour = horizon ? 0x271720 : 0x672411
    brow.line(
      [browAt(1.47, 3.87), browAt(2.14, 4.35), browAt(4.62, 5.14 + lift), browAt(5.23, 5.18 + lift)],
      [0.29, 0.83, 0.91, 0.73], colour, 10, 14,
    )
    brow.line(
      [browAt(6.14, 5.11 + lift), browAt(6.92, 4.74 + lift), browAt(8.43, 3.15)],
      [0.66, 0.59, 0.02], colour, 10, 10,
    )
  } else brow.line(
    [
      browAt(1.47, 3.87),
      browAt(2.14, 4.35),
      browAt(4.62, 5.14 + lift),
      browAt(6.39, 4.94 + lift),
      browAt(8.43, 3.15),
    ],
    [0.21, 0.6, 0.66, 0.45, 0.02].map(w=>w*(shape?.brow[2]??1)),
    horizon ? 0x271720 : 0x672411,
    10,
    19,
  )
  if (shape) {
    const [spacing, width, opening, tilt, level] = shape.eye
    const [rise,peak]=shape.brow
    const {front}=planes(shape)
    const fit=(arch:boolean)=>(x:number,y:number,z:number):P=>{
      const dx=x*s-4.44
      const newX=s*(spacing+dx*width)
      const newY=arch ? y+rise+peak*Math.exp(-(dx**2)/5.6)
        : 1.54+(y-1.54)*opening+level+tilt*dx/5.77
      // Retain the liner's projection beyond the cheek at both outer corners.
      const offset=front(newX,newY)-faceZ(x,y)
      return [newX,newY,z+Math.max(-1.6,Math.min(1.6,offset))]
    }
    g.fit(fit(false))
    if (shape.detail === 'browRing' && s > 0) {
      // The clasp rides with the arch when she raises an eyebrow.
      const [x, y, z] = browAt(5.83, 5.02)
      brow.line(
        Array.from({ length: 10 }, (_, i): P => {
          const a = i * tau / 9
          return [x + 0.17 * Math.sin(a), y + 0.75 * Math.sin(a), z + 0.72 * Math.cos(a)]
        }),
        0.16, gold, 8, 18,
      )
      brow.ball([x, y - 0.59, z + 0.52], [0.26, 0.28, 0.3], glint, 9)
    }
    brow.fit(fit(true))
  }
  return { lid: g.addTo(parent, [s * 4, 1.41+(shape?.eye[4]??0), 8]), arch: brow.addTo(parent, [s * 4, 4, 8]) }
}

function coiffure(g: Sculpt, age: Era) {
  g.ball([0, 2.64, -3.88], [11.32, 11.33, 8.74], umber, 22)
  if (age > 0) g.ball([0, 8.23, -4.88], [9.6, 6.03, 6.7], hair, 17)
  for (const s of [-1, 1]) {
    // Sweep each row back under the coronet into the nape.
    for (let i = 0; i < 5; i++) {
      const h = 7.6 - 2 * i
      const z = age === 0 ? -10.77 : -10.04
      const paint = shade(i % 2 ? hair : 0x9d4118)
      g.line(
        [
          [s * 10.4, h, -2],
          [s * 9.39, h + 1.5, -7],
          [s * 6.37, h + 1.1, z],
          [s * 2.21, h - 0.1, z - 1.34],
          [s * -2.3, h - 2.2, z - 1.16],
        ],
        [0.44, 1.56, 1.86, 1.93, 0.19],
        (u, v) => paint(0.8 + 0.24 * Math.cos(tau * u * 4 - v * 5)),
        10,
        10,
        0.056,
      )
    }
    for (let i = 0; i < 4; i++) {
      const paint = shade([copper, hair, 0xae431a, 0x853413][i]!)
      const p: P[] = [
        [-s * 0.68, 8.74 + 0.9 * i, 6 - i * 1.4],
        [s * 4.8, 9.19 + i, 5.86 - 1.22 * i],
        [s * 8.7, 6.15 + i, 4.25 - i * 0.8],
        [s * 10.25, 4.65 + i, 1 - i * 0.52],
        [s * 10.16, 3 + i, -5 - i],
        [s * 5.7, 5, -11],
      ]
      g.line(
        p,
        [0.54, 2.1, 2.09, 2.16, 2.7, 0.1],
        (u, v) => paint(0.77 + 0.21 * Math.sin(u * tau * 7 + v * 3) + 0.19 * Math.sin(Math.PI * v)),
        18,
        18,
        0.047,
      )
    }
    for (let k = 0; k < 4; k++) {
      const delta = k * 0.54
      g.line(
        [
          [s * 0.42, 9.7 + delta, 6.14],
          [s * 4.68, 9.83 + delta, 7.99 - delta * 0.37],
          [s * 8.19, 7.07 + delta, 6.43 - delta * 0.11],
          [s * 10.44, 4.75 + delta, 3.54],
          [s * 11.01, 4 + delta, 1],
        ],
        [0.04, 0.082, 0.14, 0.12, 0.02],
        k % 2 ? 0xe17933 : hair,
        5,
        16,
      )
    }
    for (let i = 0; i < 9; i++) {
      const f = i / 8
      const paint = shade(i % 2 ? hair : copper)
      g.ball(
        [s * (10.3 - f * 6), 3.7 - f * 13, -3.49 - 1.83 * f],
        [3.2, 3.27, 3.84],
        (u, v) => paint(0.63 + 0.27 * Math.sin(tau * u * 3 + v * 5) + 0.37 * v),
        10,
        s * (i % 2 ? 0.59 : -0.81),
      )
    }
    if (age !== 3)
      for (let i = 0; i < 8; i++) {
        const a = (i / 7) * 2
        const paint = shade(i % 2 ? 0xa74014 : 0xc5531c)
        g.ball(
          [s * 11.06 * Math.sin(a), 12.03 * Math.cos(a) - 0.17, age === 0 ? -1.39 : 1.55],
          [2.32, 2.69, 2.02],
          (u, v) => paint(0.58 + 0.23 * Math.cos(tau * u * 3 + v * 4) + 0.56 * v),
          10,
          s * (-a + (i % 2 ? 0.68 : -0.48)),
        )
      }
  }
}

export function visage(parent: Group, age: Era, bearded: boolean, design: QueenDesign) {
  const head = new Group()
  parent.add(head)
  head.name = 'royal-head'
  const shape=identities[design.regalia]
  head.position.set(0, 89.35+(shape?.figure[6]??0), 2.7)
  const g = new Sculpt()
  if(shape)sculptFace(g,design,shape)
  else face(g, design)
  const moveBeard = bearded ? courtBeard(head, design) : undefined
  if (!shape && !bearded) g.ball([4.94, -1.62, 8.94], [0.32, 0.32, 0.28], 0x402333)
  if (design.head === 'braids') coiffure(g, age)
  head.scale.set(...design.scale)
  g.addTo(head).name = 'royal-portrait'
  const l = eye(head, -1, design.makeup, shape),
    r = eye(head, 1, design.makeup, shape)
  const expression = shape?.walk[5] ?? 1
  return {
    head,
    expression(blink: number, left: number, right: number) {
      for (const eye of [l,r]) eye.lid.scale.y *= 1 - .93 * blink
      l.arch.position.y += left
      r.arch.position.y += right
    },
    emote(time: number, flourish: number, step: number) {
      moveBeard?.(time, flourish, step)
      const blink = Math.max(0, 1 - Math.abs(((time * expression + 1.3) % 4.7) - 2.35) / 0.128)
      l.lid.scale.y = r.lid.scale.y = 1 - 0.91 * blink
      l.arch.position.y = 4 + 0.21 * Math.sin(time * 1.42 * expression) + flourish * 0.66 * expression
      r.arch.position.y = 4 - 0.13 * Math.sin(time * 1.42 * expression) + flourish * 0.22 / expression
    },
  }
}
