import { carriage, flanks, quiver } from './workshop'
import { Group } from 'three'
import { Batch } from './craft'
import type { Unit } from '../data/battle'
const red = 0xad2c22,
  gold = 0xf6b541,
  ink = 0x202335,
  jade = 0x12675b,
  stone = 0xdfbd90,
  wood = 0x683224
export function pagoda(kind: string, seed: number, rival = false) {
  const root = new Group(),
    g = new Batch(),
    tile = rival ? 0x483459 : jade,
    flag = rival ? 0xb51b55 : 0xf9a730
  function block(x: number, y: number, z: number, w: number, h: number, d: number, c: number) {
    g.box([x, y + h / 2, z], [w, h, d], c)
  }
  function pavilion(x: number, z: number, w: number, d: number, floors = 1, base = 0) {
    block(x, base, z, w + 0.45, 0.34, d + 0.45, stone)
    for (let j = 0; j < floors; j++) {
      const y = base + 0.34 + 2.16 * j,
        a = w - j * 0.46,
        b = d - j * 0.43
      block(x, y, z, a, 1.34, b, red)
      for (const s of [-1, 1]) {
        for (let i = -1; i <= 1; i++)
          block(x + i * a * 0.29, y + 0.24, z + s * b * 0.5, a * 0.19, 0.86, 0.07, i === 0 ? ink : gold)
        for (const t of [-1, 1]) {
          const X = x + s * a * 0.49,
            Z = z + t * b * 0.49
          block(X, y, Z, 0.16, 1.52, 0.17, wood)
          block(X, y + 0.14, Z, 0.19, 0.19, 0.2, gold)
          g.rod([X, y + 1.53, Z], [X + s * 0.81, y + 1.98, Z + t * 0.8], 0.15, tile, 0.055)
          g.ball([X + s * 0.46, y + 1.19, Z + t * 0.46], [0.18, 0.27, 0.18], flag)
        }
      }
      for (let k = 0; k < 6; k++)
        block(
          x,
          y + 1.34 + k * 0.144,
          z,
          (a + 1.18) * (1 - k * 0.124),
          0.155,
          (b + 1.18) * (1 - k * 0.155),
          k ? tile : gold,
        )
      block(x, y + 2.18, z, a * 0.55, 0.16, 0.29, gold)
    }
  }
  const palace = kind === 'hall'
  if (palace) {
    block(0, 0, 0, 10, 0.63, 7, stone)
    pavilion(0, -0.8, 5.6, 4.1, 3, 0.6)
    for (const s of [-1, 1]) pavilion(s * 3.94, 1.04, 2, 2.1, 2, 0.61)
    for (let j = 0; j < 4; j++) block(0, j * 0.16, 4 - j * 0.4, 3.8, 0.18, 0.52, j % 2 ? stone : wood)
  } else if (kind === 'tower' || kind === 'outpost') pavilion(0, 0, 2.8, 2.8, kind === 'tower' ? 3 : 2)
  else if (kind === 'farm') {
    for (let j = 0; j < 4; j++) {
      block(0, 0, j - 1.5, 4.7, 0.17 + j * 0.17, 1, 0x966635)
      block(0, 0.15 + j * 0.17, j - 1.5, 4.5, 0.04, 0.89, 0x5ca7a1)
      for (let i = -4; i <= 4; i++)
        g.rod(
          [i * 0.47, 0.18 + j * 0.17, j - 1.5],
          [i * 0.47 + 0.08, 0.56 + j * 0.17, j - 1.42],
          0.105,
          j % 2 ? 0x9eb532 : 0xc2c83f,
          0.04,
        )
    }
  } else if (kind === 'obelisk') {
    for (let i = 0; i < 8; i++)
      block(0, i * 0.53, 0, 1.5 - i * 0.12, 0.54, 1.5 - i * 0.12, i % 2 ? gold : tile)
  } else {
    const waterfront = kind === 'harbour' || kind === 'boathouse'
    const house = kind === 'house'
    if (waterfront) for (let i = -4; i <= 4; i++) block(i * 0.48, -0.22, 0.7, 0.45, 0.36, 5.3, wood)
    pavilion(
      0,
      house ? 0 : -0.7,
      house ? 2.45 : kind === 'barracks' ? 4.4 : 3.26,
      house ? 2.22 : 2.48,
      kind === 'library' || kind === 'sanctum' ? 2 : 1,
      waterfront ? 0.13 : 0,
    )
    if (kind === 'house') block(seed % 2 ? 0.62 : -0.62, 0, 1.36, 0.51, 0.51, 0.51, flag)
    if (kind === 'range')
      for (const x of [-1.4, 0, 1.4]) {
        block(x, 0, 1.5, 1.28, 0.17, 1.41, stone)
        for (const d of flanks) {
          g.rod([x + d * 0.4, 0.12, 1.17], [x, 0.99, 1.43], 0.078, wood)
          block(x + d * 0.57, 0.17, 1.5, 0.071, 0.06, 1.39, tile)
        }
        block(x, 1.52, 1.4, 1.22, 0.11, 0.48, tile)
        block(x, 0.17, 1.4, 0.15, 1.39, 0.14, red)
        g.rod([x, 1, 1.68], [x + 0.26, 1.19, 2.13], 0.034, wood)
        block(x + 0.26, 1.14, 2.13, 0.052, 0.15, 0.13, flag)
        for (let j = 0; j < 3; j++)
          g.rod([x, 1, 1.48 + j * 0.06], [x, 1, 1.55 + j * 0.06], 0.49 - j * 0.16, j % 2 ? red : stone)
      }
    if (kind === 'store') for (const x of [-1, 0, 1]) g.rod([x, 0, 1.31], [x, 1.3, 1.31], 0.48, 0xba7925, 0.4)
    if (kind === 'yard')
      for (let j = 0; j < 7; j++)
        g.rod(
          [-1.9, 0.18 + (j % 3) * 0.29, 1.1 + j * 0.16],
          [1.9, 0.18 + (j % 3) * 0.29, 1.1 + j * 0.16],
          0.15,
          0x879a3b,
        )
    if (kind === 'mine' || kind === 'forge') {
      for (let j = 0; j < 6; j++)
        g.rock(
          [Math.cos(j) * 1.13, 0.37, 1.5 + 0.54 * Math.sin(j)],
          [0.6, 0.7, 0.5],
          kind === 'mine' ? 0xb5704c : ink,
        )
      if (kind === 'forge') {
        block(1, 0, -0.7, 0.71, 3.65, 0.71, ink)
        g.ball([0, 0.6, 1.5], [0.6, 0.76, 0.5], gold)
      }
    }
    if (kind === 'workshop')
      for (let i = -2; i <= 2; i++)
        g.rod([i * 0.53, 0, 1.3], [i * 0.53, 1.91 - Math.abs(i) * 0.27, 1.75], 0.22, red)
    if (kind === 'library')
      for (let j = 0; j < 6; j++) block(0, j * 0.18, 1.26, 2 - j * 0.11, 0.15, 0.65, j % 2 ? stone : jade)
    if (kind === 'barracks' || kind === 'sanctum' || waterfront)
      for (const s of [-1, 1]) {
        block(1.71 * s, 0, 1.75, 0.09, 3, 0.09, wood)
        if (kind === 'sanctum') g.box([s * 1.71, 2.81, 1.75], [0.89, 0.89, 0.12], gold, [0, 0, 0.785])
        else
          block(
            1.71 * s,
            1.51,
            1.75,
            waterfront ? 0.9 : 0.57,
            waterfront ? 1 : 1.55,
            0.09,
            waterfront ? stone : flag,
          )
      }
  }
  if (palace) root.scale.setScalar(0.78)
  if (kind === 'sanctum') {
    for (const s of [-1, 1]) g.box([s * 1.6, 4.78, 0], [1.3, 1.3, 0.16], flag, [0, 0, 0.785])
  }
  if (kind === 'library') for (const s of [-1, 1]) pavilion(s * 1.85, 0.16, 1.4, 1.5)
  if (kind === 'workshop') for (const x of [-1, 0, 1]) g.rod([x, 1.3, -1], [x, 3.8, 0.12], 0.26, red)
  if (kind === 'yard')
    for (let i = 0; i < 5; i++)
      g.rod([1.5, 0, 0.22], [1.1 + i * 0.25, 3.15 + (i % 3) * 0.45, 0.45], 0.11, 0x76882b)
  if (kind === 'boathouse')
    for (const s of [-1, 1]) g.box([s * 1.12, 0.52, 1.7], [0.64, 0.52, 3.05], tile, [0, s * 0.14, 0])
  if (kind === 'harbour') for (const s of [-1, 1]) block(s * 1.8, 2.1, 1.7, 0.64, 2, 0.16, red)
  if (kind === 'mine')
    for (let j = 0; j < 4; j++) g.rock([1.25, 1.2 + j * 0.45, 0.38], [1.23 - j * 0.18, 0.85, 0.77], 0x985442)
  root.name = 'pagoda-' + kind
  root.add(g.mesh())
  return root
}
export function panda(g: Batch) {
  g.ball([0, 0.83, 0], [0.55, 0.52, 0.86], 0xfbe9d2)
  g.ball([0, 0.82, 0.39], [0.57, 0.54, 0.34], ink)
  g.ball([0, 1.03, 0.82], [0.55, 0.49, 0.43], 0xffefdc)
  for (const s of [-1, 1]) {
    g.ball([s * 0.39, 1.39, 0.76], [0.18, 0.18, 0.14], ink)
    g.ball([s * 0.21, 1.08, 1.18], [0.135, 0.15, 0.074], ink)
    g.ball([s * 0.2, 1.11, 1.244], [0.036, 0.04, 0.03], stone)
  }
  g.ball([0, 0.94, 1.26], [0.09, 0.06, 0.05], ink)
}
export function imperialGear(kind: Unit, rival: boolean, role: number) {
  const g = new Batch(!role && (kind === 'archer' || kind === 'mage')),
    c = rival ? 0xc22862 : jade
  if (kind === 'catapult') {
    const { g: rack } = carriage(red, ink, c)
    for (const z of [-0.54, 0.48]) {
      rack.box([0, 1.29 + z * 0.44, z], [1.24, 0.69, 0.1], wood, [-0.414, 0, 0])
      for (const d of flanks)
        rack.box([0, 1.29 + z * 0.44 + d * 0.36, z - d * 0.158], [1.32, 0.06, 0.12], gold, [-0.414, 0, 0])
    }
    for (let i = -2; i <= 2; i++)
      for (let j = -1; j <= 1; j++) {
        const x = i * 0.237,
          y = 1.29 + j * 0.249,
          z = -j * 0.108
        rack.rod([x, y - 0.33, z - 0.75], [x, y + 0.33, z + 0.75], 0.105, j ? red : ink, 0.105, 6)
        rack.rod([x, y + 0.33, z + 0.75], [x, y + 0.46, z + 1.04], 0.113, gold, 0.008, 6)
        rack.rod([x, y - 0.359, z - 0.81], [x, y - 0.33, z - 0.75], 0.093, ink, 0.093, 6)
      }
    return rack.mesh()
  }
  if (kind === 'ram') {
    g.box([0, 0.58, 0], [1, 0.38, 1.68], red)
    for (const s of [-1, 1])
      for (const z of [-0.6, 0.6]) g.rod([s * 0.42, 0.32, z], [s * 0.64, 0.32, z], 0.314, wood)
    g.box([0, 1, 0], [0.56, 0.54, 2.75], wood)
    g.ball([0, 1, 1.25], [0.52, 0.45, 0.49], jade)
    for (const s of [-1, 1]) g.rod([s * 0.23, 1.25, 1.25], [s * 0.43, 1.8, 0.84], 0.1, gold, 0.01)
    return g.mesh()
  }
  g.rod([0, 1.12, 0], [0, 1.4, 0], 0.365, ink, 0.07)
  g.ball([0, 1.4, 0], [0.09, 0.12, 0.09], red)
  g.box([0, 0.76, -0.22], [0.52, 0.76, 0.11], c)
  if (kind === 'guard' || kind === 'warden') {
    if (kind === 'warden')
      for (const s of [-1, 1]) g.box([s * 0.31, 1, 0], [0.32, 0.19, 0.53], gold, [0, 0, s * 0.37])
    g.box([0.32, 0.68, 0.28], [0.54, kind === 'guard' ? 0.64 : 1.09, 0.14], c)
    g.box([0.32, 0.67, 0.39], [0.34, 0.34, 0.06], gold, [0, 0, 0.785])
    g.rod([-0.33, 0.04, 0.14], [-0.33, 1.8, 0.14], 0.032, wood)
  } else if (!role && kind === 'archer') {
    quiver(g, red, c, false)
    g.box([0, 0.76, 0.44], [0.14, 0.115, 0.85], wood)
    g.box([0, 0.89, 0.45], [0.17, 0.18, 0.38], red)
    g.box([0, 0.99, 0.45], [0.19, 0.04, 0.41], gold)
    for (const d of flanks) {
      g.rod([0, 0.76, 0.68], [d * 0.44, 0.76, 0.63], 0.055, ink, 0.044, 5)
      g.rod([d * 0.44, 0.76, 0.63], [d * 0.67, 0.76, 0.39], 0.045, gold, 0.024, 5)
      g.rod([d * 0.67, 0.76, 0.39], [0, 0.76, 0.17], 0.012, stone, 0.012, 3)
    }
    g.rod([0, 0.84, 0.62], [0, 0.84, 1], 0.026, ink)
    g.rod([0, 0.84, 0.98], [0, 0.84, 1.12], 0.052, gold, 0)
  } else if (!role && kind === 'mage') {
    g.rod([-0.42, 0.04, 0.1], [-0.42, 1.91, 0.1], 0.042, wood)
    g.rod([-0.42, 1.68, 0.1], [-0.42, 1.86, 0.1], 0.46, c, 0.095)
    g.rod([-0.42, 1.64, 0.1], [-0.42, 1.68, 0.1], 0.467, gold, 0.46)
    for (const d of flanks) {
      g.rod([-0.42 + d * 0.37, 1.66, 0.1], [-0.42 + d * 0.37, 1.33, 0.1], 0.024, gold)
      g.rod([-0.42 + d * 0.37, 1.33, 0.1], [-0.42 + d * 0.37, 1.14, 0.1], 0.022, 0x68ddff, 0.071)
      g.box([d * 0.21, 0.65, -0.304], [0.19, 0.83, 0.079], 0x3899d3, [0.18, 0, d * 0.28])
    }
    g.ball([-0.42, 1.49, 0.1], [0.155, 0.226, 0.155], 0x68ddff)
  } else if (kind === 'archer') {
    g.box([0, 0.72, 0.48], [1, 0.076, 0.1], gold)
    g.box([0, 0.8, 0.44], [0.15, 0.22, 0.69], wood)
  } else if (kind === 'berserker' || role === 4) {
    for (const s of [-1, 1]) g.rod([s * 0.13, 1.32, 0], [s * 0.56, 1.98, -0.38], 0.096, red, 0.03)
    g.box([-0.38, 1, 0.24], [0.14, 1.21, 0.13], gold, [0.2, 0, 0.18])
  } else if (kind === 'scout') g.box([0, 1, -0.38], [0.55, 0.78, 0.09], red)
  else {
    const colour =
      kind === 'mage'
        ? 0x4caeff
        : kind === 'witch'
          ? 0x83df78
          : kind === 'warlock'
            ? 0x872180
            : kind === 'wizard'
              ? 0xfee778
              : red
    g.rod([-0.38, 0.05, 0], [-0.38, 1.7, 0], 0.048, gold)
    if (kind === 'warlock')
      for (const d of [-1, 1]) g.rod([0, 0.6, -0.24], [d * 0.63, 1.4, -0.33], 0.14, colour)
    if (kind === 'seer' || kind === 'warlock')
      g.box([-0.4, 1.69, 0], [0.56, 0.56, 0.07], colour, [0, 0, 0.785])
    else g.ball([-0.38, 1.67, 0], [0.21, 0.31, 0.21], colour)
    for (let j = 0; j < (role === 1 ? 5 : kind === 'wizard' ? 3 : kind === 'mage' ? 2 : 1); j++)
      g.rod([0, 0.69, -0.26], [0.38 - j * 0.17, 1.73, -0.38], 0.06, colour)
  }
  if (role === 4)
    for (const s of [-1, 1])
      for (let i = 0; i < 5; i++)
        g.rod([0, 0.7, -0.2], [s * (1 + i * 0.11), 1.9 - i * 0.25, -0.53], 0.14, i % 2 ? gold : c, 0.05)
  return g.mesh()
}
