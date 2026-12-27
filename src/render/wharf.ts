import { mooring } from '../data/waterfront'
import { port } from '../sim/terrain'
import { villages } from '../data/villages'
import type { Architecture } from '../data/architecture'
import { crest } from './crest'
import * as T from 'three'
import { Batch, glow, shadow, tint, dice, type V } from './craft'
import { settings as cfg } from '../data/harbour'

const { PI, cos, sin } = Math
const TAU = 2 * PI
const iron = 0x433832,
  bronze = 0xb48047,
  rope = 0xc39c63,
  beam = 0x5d3925
export function wharf(style: Architecture) {
  const egypt = style === 'courtyard'
  const { deck, trim } = villages[style]
  const root = new T.Group(),
    b = new Batch(),
    lit = new Batch(),
    r = dice(8291)
  const y = cfg.height
  function barrel(x: number, z: number, scale: number) {
    const h = 0.92 * scale,
      w = 0.35 * scale
    if (egypt) {
      b.ball([x, y + 0.39 * h, z], [w, 0.47 * h, w], 0xb85e3b)
      b.rod([x, y + 0.7 * h, z], [x, y + h, z], w * 0.37, 0xce7b44, w * 0.45)
      b.rod([x, y + h, z], [x, y + h + 0.044, z], w * 0.51, 0xf5bd4a)
      for (const s of [-1, 1])
        b.rope(
          [
            [x + s * w * 0.31, y + h * 0.89, z],
            [x + s * w * 1.04, y + h * 0.82, z],
            [x + s * w * 0.87, y + 0.52 * h, z],
          ],
          w * 0.11,
          0xf1ad60,
        )
      return
    }
    for (let j = 0; j < 14; j++) {
      const a = (TAU * j) / 14,
        c = tint(0x985732, r(0.68, 1.35))
      for (const k of [-1, 1]) {
        const p: V = [x + sin(a) * w, y + h * (0.5 + k * 0.243), z + cos(a) * w]
        const q = new T.Quaternion().setFromEuler(new T.Euler(-k * 0.155, a, 0, 'YXZ'))
        b.add(new T.BoxGeometry(w * 0.418, h * 0.505, w * 0.19), c, p, [1, 1, 1], q)
      }
    }
    for (const k of [0.06, 0.3, 0.68, 0.886]) {
      const radius = w * (1.24 - 0.36 * Math.abs(k - 0.5))
      b.rod([x, y + k * h, z], [x, y + k * h + 0.081 * scale, z], radius, iron, radius, 14)
    }
    b.rod([x, y, z], [x, y + h * 0.94, z], w * 0.865, 0x714026, w * 0.85, 14)
    for (let j = -2; j <= 2; j++)
      b.box(
        [x + 0.29 * w * j, y + 0.979 * h, z],
        [0.266 * w, 0.028, w * (1.6 - 0.13 * j * j)],
        tint(0xaa693b, r(0.7, 1.2)),
      )
    b.rod([x + 0.1, y + h * 0.94, z], [x + 0.1, y + h * 1.02, z], 0.05, beam)
    const s = shadow(w * 4, w * 4, 0.9)
    s.position.set(x, y + 0.017, z)
    root.add(s)
  }
  function crate(x: number, z: number, w: number, lift = 0) {
    const u = y + w * 0.5 + lift
    if (!lift) {
      const contact = shadow(w * 2.35, w * 2.35, 0.86)
      contact.position.set(x, y + 0.012, z)
      root.add(contact)
    }
    b.box([x, u, z], [w * 0.93, w * 0.9, w * 0.93], 0x835032)
    for (const a of [-1, 1]) {
      for (const k of [-1, 1]) {
        b.box([x + k * w * 0.44, u, z + a * w * 0.44], [w * 0.12, w, w * 0.12], 0xb9844c)
        b.box([x, u + k * w * 0.44, z + a * w * 0.44], [w * 0.98, w * 0.1, w * 0.12], 0xcb9555)
        b.box([x + k * w * 0.44, u + a * w * 0.44, z], [w * 0.12, w * 0.1, w * 0.94], 0xac7441)
        b.box([x + w * 0.48 * k, u, z], [w * 0.06, w * 1.03, w * 0.105], 0xb57c40, [0.78, 0, 0])
      }
      b.box([x, u, z + a * w * 0.48], [w * 1.05, w * 0.105, w * 0.07], 0xbe864f, [0, 0, 0.785])
    }
    for (let i = 0; i < 5; i++)
      b.box(
        [x + (i - 2) * w * 0.15, u + w * 0.46, z],
        [w * 0.14, 0.021, w * 0.8],
        tint(0xc89359, r(0.64, 1.15)),
      )
  }
  function lamp(x: number, z: number) {
    const top = y + 1.24
    b.rod([x, y + 0.3, z], [x, top, z], 0.08, beam)
    b.rod([x, top - 0.12, z], [x, top, z], 0.19, iron, 0.145, 6)
    lit.rod([x, top, z], [x, top + 0.32, z], 0.127, 0xffdb7d, 0.18, 6)
    for (let j = 0; j < 6; j++) {
      const a = (j * PI) / 3
      b.rod(
        [x + sin(a) * 0.13, top, z + cos(a) * 0.13],
        [x + sin(a) * 0.18, top + 0.32, z + cos(a) * 0.18],
        0.018,
        iron,
      )
    }
    b.rod([x, top + 0.32, z], [x, top + 0.52, z], 0.245, iron, 0.04, 6)
    b.ball([x, top + 0.53, z], [0.065, 0.07, 0.065], bronze)
    root.add(glow(x, top + 0.2, z + 0.13, 1.25))
  }
  // Keep the royal landing clear of overhead detail. The east jetty
  // carries the same roofline as the court's gates and figureheads.
  if (style !== 'timber') {
    const [x, z, w, d] = port.fish
    const arch = new Batch()
    for (const side of [-1, 1]) {
      const u = side * (w / 2 - 0.08)
      arch.box([u, 1, 0], [0.21, 2, 0.22], trim)
      for (const h of [0.59, 1.72]) arch.box([u, h, 0], [0.29, 0.15, 0.3], 0xffcc66)
    }
    arch.box([0, 2, 0], [w + 0.28, 0.28, 0.52], trim)
    arch.box([0, 2.14, 0], [w + 0.36, 0.08, 0.56], 0xffcc66)
    crest(arch, style, 2.18, trim)
    const frame = arch.mesh()
    frame.position.set(x, y, z + d / 2 - 0.26)
    root.add(frame)
  }
  const berth = mooring(port)
  for (const pier of port.head ? [...port.landings, port.head] : port.landings) {
    const [x, z, w, d] = pier
    const royal = pier === port.royal
    const n = Math.floor(d / 0.335),
      start = z - d / 2
    for (const k of [-1, 0, 1]) b.box([x + k * (w * 0.5 - 0.24), y - 0.26, z], [0.29, 0.34, d], beam)
    b.box([x, y - 0.16, z], [w - 0.12, 0.2, d - 0.12], 0x472d24)
    for (let i = 0; i < n; i++) {
      const v = start + (d * (i + 0.5)) / n
      if (egypt) {
        for (const s of [-1, 1]) {
          b.box(
            [x + (s * w) / 4, y - 0.09, v],
            [w * 0.5 - 0.01, 0.17, d / n - 0.008],
            i % 3 ? 0xe1b178 : 0xe9be89,
          )
          b.box([x + s * (w / 2 - 0.24), y - 0.003, v], [0.1, 0.017, d / n], i % 3 ? 0x1c667e : 0xf2bc59)
        }
        continue
      }
      if (style !== 'timber') {
        for (const side of [-1, 1])
          b.box(
            [x + side * (w / 2 - 0.33), y + 0.008, v],
            [0.21, 0.018, d / n - 0.01],
            i % 4 === 0 ? 0xffcf67 : trim,
          )
      }
      const c = tint(deck, r(0.8, 1.28))
      b.box([x, y - 0.078, v], [w + r(-0.08, 0.08), 0.15, d / n - 0.01], c, [0, r(-0.006, 0.006), 0], 0.022)
      for (let j = 0; j < 11; j++) {
        const l = r(0.16, w * 0.65)
        b.box(
          [x + r(-(w - l) * 0.48, (w - l) * 0.48), y - 0.002, v + r(-0.13, 0.13)],
          [l, 0.003, r(0.004, 0.016)],
          tint(c, r(0.56, 1.25)),
          [0, r(-0.009, 0.009), 0],
        )
      }
      for (const k of [-1, 1]) {
        b.rod(
          [x + k * (w * 0.5 - 0.25), y - 0.01, v],
          [x + k * (w * 0.5 - 0.25), y + 0.005, v],
          0.025,
          iron,
          0.024,
          6,
        )
      }
    }
    const spans = royal ? 4 : 3
    for (const k of [-1, 1]) {
      const u = x + k * (w * 0.5 - 0.08)
      for (let i = 0; i <= spans; i++) {
        const delta = (d - 0.52) / spans,
          v = start + 0.26 + delta * i
        const h = y + r(0.53, 0.73)
        b.rod([u, -0.28, v], [u, h, v], 0.189, beam, 0.147, 10)
        b.rod([u, h, v], [u, h + 0.016, v], 0.143, 0xbe8a58, 0.14, 10)
        for (const a of [0.042, 0.083, 0.12])
          b.add(new T.TorusGeometry(a, 0.005, 3, 12), 0x6a462c, [u, h + 0.018, v], [1, 1, 1], [PI / 2, 0, 0])
        for (let j = 0; j < 4; j++)
          b.add(
            new T.TorusGeometry(0.164, 0.024, 5, 12),
            tint(rope, r(0.7, 1.2)),
            [u, h - 0.11 - j * 0.045, v],
            [1, 1, 1],
            [PI / 2 + 0.033 * j, 0, 0],
          )
        if (i > 0 && !(royal && k < 0 && i === 3)) {
          b.rope(
            [
              [u, y + 0.39, v],
              [u + k * 0.07, y + 0.15, v - delta / 2],
              [u, y + 0.39, v - delta],
            ],
            0.033,
            rope,
          )
        }
        if ((i === spans && (x !== port.fish[0] || style === 'timber')) || (i === 1 && k === 1 && royal)) lamp(u, v)
      }
    }
  }
  const { barrels, barrelZ, crates, end } = berth
  barrel(barrels, barrelZ, .82)
  barrel(barrels + .04, barrelZ - .69, .67)
  crate(crates - .16, end - 1.28, .79)
  crate(crates + .48, end - 1, .46)
  crate(crates, end - 1.32, .57, .795)
  if (port.west) {
    const [x,z,,d] = port.west
    barrel(x - .86, Math.min(2,z), .72)
    crate(x + .84, z + d/2 - 1.11, .58)
  }
  const fishX = port.fish[0]
  barrel(fishX + .92, 2.1, .76)
  barrel(fishX + .89, 1.43, .67)
  const clear = (x: number) => Math.abs(x - berth.x) > berth.width / 2 + .45
  if (clear(-5.45)) crate(-5.45, -.5, .67)
  if (clear(-4.84)) crate(-4.84, -.51, .49)
  if (clear(-3.04)) barrel(-3.04, -.54, .82)
  if (clear(-3.53)) barrel(-3.53, -.42, .62)
  if (clear(4.84)) barrel(4.84, -.33, .79)
  if (clear(5.41)) crate(5.41, -.49, .62)
  crate(10.27, -0.41, 0.68)
  crate(10.34, -0.45, 0.53, 0.685)

  // Coils of hemp at the mooring posts.
  for (const [x, z] of [
    [berth.logs - .03, 3.68],
    [berth.x + berth.width / 2 - .72, .5],
    [fishX - .5, 2.1],
  ] as const) {
    for (let i = 0; i < 5; i++)
      b.add(
        new T.TorusGeometry(0.12 + i * 0.048, 0.028, 5, 24),
        tint(rope, r(0.8, 1.08)),
        [x, y + 0.037 + i * 0.004, z],
        [1, 1, 1],
        [PI / 2, 0, 0],
      )
    b.rope(
      [
        [x + 0.3, y + 0.06, z],
        [x + 0.32, y + 0.045, z + 0.3],
        [x - 0.2, y + 0.036, z + 0.52],
        [x - 0.15, y + 0.042, z + 0.72],
      ],
      0.026,
      rope,
    )
  }
  root.add(b.mesh(), lit.mesh(new T.MeshBasicMaterial({ vertexColors: true }), false))
  return root
}
