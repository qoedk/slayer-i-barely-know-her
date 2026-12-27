import { Group, TorusGeometry } from 'three'
import { Joinery } from './architecture/joinery'
import { roof as shingleRoof } from './architecture/roof'
import { Batch } from './craft'
import { building } from './buildings'
import { roundel } from './barracks'
import { quarry, yard, port } from './industry'

const oak = 0xa96036,
  bark = 0x532c20,
  pine = 0xd38c4e,
  brass = 0xf6b94e,
  stone = 0x626071,
  slate = 0x264256,
  snow = 0xffe6bd,
  fire = 0xff822b,
  ice = 0x62ffed
const sides = [-1, 1],
  { PI, sin, cos } = Math
// Built on the same four-pace plot. Each trade has a different roof or open working yard.
export function fjordSite(kind: string, rival = false) {
  const team = rival ? 0x94273c : 0x13646b
  const g = new Batch()
  const root =
    kind === 'house'
      ? building('house', 1)
      : kind === 'tower'
        ? building('tower', 19)
        : kind === 'mine'
          ? quarry()
          : kind === 'yard'
            ? yard()
            : kind === 'harbour'
              ? port()
              : new Group()
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, c: number) =>
    g.box([x, y, z], [w, h, d], c)
  const post = (x: number, z: number, h: number, r = 0.12) => {
    g.rod([x, 0, z], [x, h, z], r, bark, r * 0.85, 8)
    for (const y of [0.16, h - 0.18, h - 0.11])
      g.rod([x, y, z], [x, y + 0.05, z], r * 1.07, pine, r * 1.07, 8)
  }
  function deck(y = 0.1) {
    for (let i = -5; i <= 5; i++) box(i * 0.32, y, 0, 0.313, 0.18, 3.52, i % 2 ? oak : pine)
    for (const s of sides) box(s * 1.77, y, 0, 0.13, 0.23, 3.64, bark)
  }
  function roof(x: number, y: number, z: number, w: number, d: number, c: number) {
    const beams = new Joinery(Math.round(100 * d))
    shingleRoof(beams, w, z, d * 0.5, y - w * 0.68, w * 0.68, c, kind === 'hall' ? 'porch' : 'plain')
    const ridge = beams.finish()
    ridge.position.x = x
    root.add(ridge)
  }
  function banner(x: number, z: number, h: number) {
    post(x, z, h, 0.07)
    g.rock([x, h + 0.11, z], [0.09, 0.19, 0.09], brass)
    box(x + 0.33, h - 0.42, z, 0.64, 0.76, 0.045, team)
    g.box([x + 0.33, h - 0.43, z + 0.03], [0.26, 0.26, 0.04], brass, [0, 0, 0.785])
  }
  function drum(x: number, y: number, z: number, r: number, h: number) {
    g.rod([x, y, z], [x, y + h, z], r, oak, r, 12)
    for (const f of [0.15, 0.81])
      g.rod([x, y + f * h, z], [x, y + f * h + 0.05, z], r + 0.016, slate, r + 0.016, 12)
  }
  function wheel(x: number, y: number, z: number, r: number) {
    g.add(new TorusGeometry(r, 0.077, 6, 16), pine, [x, y, z])
    for (let i = 0; i < 4; i++) g.box([x, y, z], [r * 2, 0.075, 0.09], bark, [0, 0, (i * PI) / 4])
    g.rod([x, y, z - 0.11], [x, y, z + 0.12], 0.13, brass)
  }
  switch (kind) {
    case 'house':
      root.scale.setScalar(0.92)
      break
    case 'tower':
      for (const s of sides) {
        g.rod([s * 0.62, 2.4, 0.53], [s * 1.03, 3, 0.81], 0.064, bark)
        g.rod([s * 1.03, 3, 0.81], [s * 1.03, 3.2, 0.81], 0.13, slate, 0.24)
        g.rock([s * 1.03, 3.33, 0.81], [0.14, 0.36, 0.15], fire)
      }
      break
    case 'store':
      for (const x of [-1.25, 0, 1.25]) for (const z of [-1.2, 1.04]) post(x, z, 1, 0.18)
      deck(0.81)
      for (let i = -5; i <= 5; i++) box(i * 0.28, 1.62, -0.25, 0.274, 1.54, 2.42, i % 2 ? oak : pine)
      for (const s of sides) {
        box(s * 0.4, 1.57, 0.99, 0.78, 1.46, 0.09, bark)
        g.box([s * 0.4, 1.58, 1.06], [0.09, 1.47, 0.07], pine, [0, 0, s * 0.49])
        drum(s * 1.22, 0.91, 1.31, 0.31, 0.64)
      }
      roof(0, 3.41, -0.24, 1.74, 2.91, 0x597337)
      for (const x of [-1.12, 1.12])
        for (let i = 0; i < 4; i++) box(x, 1.42 + i * 0.18, 0.992, 0.41, 0.068, 0.12, bark)
      for (let i = 0; i < 5; i++) box(0, 0.1 + i * 0.17, 2.02 - i * 0.19, 1.12, 0.17, 0.23, oak)
      break
    case 'boathouse':
      for (const s of sides) for (const z of [-1.5, 0, 1.46]) post(s * 1.46, z, 2.21)
      roof(0, 3.32, 0, 1.74, 3.6, 0x963c26)
      for (let j = -4; j <= 4; j++) {
        const z = j * 0.415,
          w = 1.19 - 0.045 * j * j
        g.rope(
          [
            [-w, 1, z],
            [0, 0.14, z],
            [w, 1, z],
          ],
          0.077,
          pine,
        )
      }
      g.rod([0, 0.17, -1.89], [0, 0.17, 1.93], 0.12, bark)
      for (const s of sides)
        g.rope(
          [
            [s * 0.48, 1, -1.66],
            [s * 1.18, 1, 0],
            [s * 0.48, 1, 1.66],
          ],
          0.1,
          oak,
        )
      break
    case 'barracks':
      deck()
      for (const s of sides) {
        for (const z of [-1.36, -0.16]) post(s * 1.56, z, 1.9)
        banner(s * 1.54, 1.34, 2.92)
        for (let i = 0; i < 6; i++) box(s * 1.54, 0.56, i * 0.43 - 1.11, 0.15, 0.78, 0.4, oak)
      }
      for (let i = -4; i <= 4; i++) box(i * 0.36, 0.96, -1.39, 0.35, 1.6, 0.15, i % 2 ? pine : oak)
      roof(0, 2.93, -0.82, 1.85, 1.84, 0x963d2a)
      box(0, 0.6, 1.21, 2.59, 0.66, 0.14, bark)
      for (let i = -1; i <= 1; i++) roundel(g, i * 0.82, 0.73, 1.31, 0.423, i ? team : 0xa63c26)
      break
    case 'range':
      // Open lanes keep the targets visible behind the firing line.
      for (let j = -7; j <= 7; j++) {
        const h = 1.4 + (7 - Math.abs(j)) * 0.091
        box(j * 0.229, h / 2, -1.39, 0.221, h, 0.13, j % 2 ? oak : bark)
      }
      for (const s of sides) {
        post(s * 1.71, -1.35, 1.67)
        post(s * 1.71, 0.14, 0.69)
        box(s * 1.71, 0.48, -0.58, 0.11, 0.105, 1.6, pine)
        for (let j = 0; j < 3; j++)
          g.box([s * 0.87, 2.23 - j * 0.073, -1.64 + j * 0.226], [1.93, 0.091, 0.26], j % 2 ? slate : team, [0.27, 0, -s * 0.36])
        drum(s * 1.57, 0, 1.38, 0.225, 0.52)
        for (let j = -1; j <= 1; j++) {
          const x = s * 1.57 + j * 0.116
          g.rod([s * 1.57, 0.44, 1.38], [x, 1.01, 1.38], 0.024, pine)
          box(x, 0.98, 1.38, 0.062, 0.15, 0.059, j ? team : snow)
        }
      }
      for (let i = -1; i <= 1; i++) {
        const x = i * 1.21,
          y = i ? 0.98 : 1.55
        for (const s of sides) g.rod([x + s * 0.43, 0, -0.69], [x, y + 0.47, -0.96], 0.089, bark)
        for (let j = 0; j < 5; j++)
          g.rod(
            [x, y, -0.99 + j * 0.08],
            [x, y, -0.89 + j * 0.08],
            0.585 - 0.113 * j,
            j % 2 ? 0xa82d24 : j ? snow : pine,
            0.585 - 0.113 * j,
            16,
          )
        g.rod([x, y, -0.5], [x + 0.13, y + 0.12, -0.04], 0.025, bark)
        box(x + 0.13, y + 0.12, -0.04, 0.08, 0.07, 0.12, snow)
        for (let j = 0; j < 3; j++) box(x, 0.05, 0.17 + j * 0.55, 0.85, 0.08, 0.42, 0xba8642)
      }
      banner(-1.68, -1.37, 2.73)
      break
    case 'outpost':
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4,
          x = 1.46 * sin(a),
          z = 1.46 * cos(a)
        post(x, z, 2.03)
        if (i !== 0) g.box([x, 0.41, z], [1.08, 0.32, 0.38], oak, [0, a, 0])
      }
      g.rod([0, 1.91, 0], [0, 2.86, 0], 2.01, team, 0.4, 8)
      for (let j = 0; j < 8; j++) {
        const a = (j * PI) / 4
        g.rod([0.39 * sin(a), 2.88, 0.39 * cos(a)], [1.99 * sin(a), 1.92, 1.99 * cos(a)], 0.047, brass)
        roundel(g, 1.46 * sin(a), 1.38, 1.46 * cos(a) + 0.11, 0.24, j % 2 ? team : 0xad412c)
      }
      g.rod([0, 2.83, 0], [0, 3.09, 0], 0.49, brass, 0.08, 8)
      g.rod([0, 0, 0], [0, 0.42, 0], 0.65, stone)
      g.rock([0, 0.68, 0], [0.4, 0.74, 0.38], fire)
      break
    case 'hall':
      deck()
      for (const s of sides) {
        for (let i = 0; i < 8; i++) box(s * 1.29, 0.34 + i * 0.31, 0.33, 1, 0.3, 1.97, i % 2 ? oak : bark)
        roof(s * 1.29, 3.17, 0.33, 0.74, 2.34, slate)
        roundel(g, s * 1.29, 1.77, 1.35, 0.39, team)
        banner(s * 1.61, -1.43, 4.02)
      }
      box(0, 1.37, -0.69, 2.46, 2.41, 1.61, oak)
      roof(0, 3.74, -0.69, 1.53, 2.06, 0x385566)
      box(0, 1.11, 0.18, 1.34, 1.8, 0.12, bark)
      for (let j = 0; j < 3; j++) box(0, 0.23 + j * 0.17, 1.48 - j * 0.26, 1.52, 0.23, 0.32, pine)
      roundel(g, 0, 2.17, 0.27, 0.39, team)
      break
    case 'library':
      for (let j = 0; j < 3; j++) {
        const w = 2.58 - j * 0.57,
          y = j * 1.38
        box(0, y + 0.73, 0, w, 1.46, w, bark)
        for (let i = -2; i <= 2; i++) box(i * w * 0.17, y + 0.84, w * 0.501, w * 0.106, 0.68, 0.054, 0xffbd56)
        for (const s of sides)
          for (const f of sides) box(s * w * 0.5, y + 0.74, f * w * 0.5, 0.16, 1.5, 0.16, pine)
        for (let i = 0; i < 5; i++) {
          const r = w * (0.91 - 0.081 * i)
          g.rod(
            [0, y + 1.26 + i * 0.125, 0],
            [0, y + 1.39 + i * 0.125, 0],
            r,
            i === 0 ? pine : i % 2 ? slate : team,
            r - 0.11,
            8,
          )
        }
        for (const s of sides)
          for (let k = -1; k <= 1; k++)
            box(s * (w * 0.5 + 0.01), y + 0.79, k * w * 0.24, 0.062, 0.61, 0.163, 0xffbb60)
      }
      roof(0, 4.95, 0, 1.11, 2.11, team)
      for (let j = -5; j <= 5; j++)
        box(j * 0.22, 0.48, 1.46, 0.19, 0.68 + 0.13 * sin(j), 0.36, [team, 0x99392a, pine][(j + 6) % 3]!)
      for (const y of [0.16, 0.94]) box(0, y, 1.46, 2.7, 0.1, 0.51, oak)
      break
    case 'sanctum':
      for (let j = 0; j < 3; j++)
        g.rod(
          [0, j * 0.18, 0],
          [0, j * 0.18 + 0.18, 0],
          1.86 - j * 0.23,
          j === 1 ? brass : slate,
          undefined,
          12,
        )
      for (let j = 0; j < 7; j++) {
        const a = (j * PI * 2) / 7,
          x = sin(a) * 1.44,
          z = -cos(a) * 1.44,
          h = 1.75 + cos(a)
        g.rod([x, 0.27, z], [x, h, z], 0.27, 0x49405b, 0.17, 5)
        g.rock([x, h + 0.17, z], [0.15, 0.42, 0.15], ice)
      }
      for (let i = 0; i < 14; i++) {
        const a = (i * PI) / 7
        g.box([sin(a) * 1.23, 0.55, cos(a) * 1.23], [0.21, 0.06, 0.21], i % 2 ? brass : ice, [
          0,
          a + 0.785,
          0,
        ])
      }
      g.rock([0, 2.13, 0], [0.69, 1.16, 0.71], ice)
      for (const s of sides)
        g.add(new TorusGeometry(0.99, 0.055, 6, 32), brass, [0, 2.07, 0], [1, 1, 1], [s * 0.84, 0, 0.46])
      break
    case 'forge':
      for (let j = 0; j < 7; j++)
        for (let i = 0; i < 10; i++) {
          const a = ((i + j * 0.5) * PI) / 5,
            r = 1.25 - j * 0.105
          if (j < 3 && cos(a) > 0.72) continue
          g.box(
            [sin(a) * r, j * 0.34 + 0.21, cos(a) * r - 0.3],
            [r * 0.63, 0.33, 0.42],
            (j + i) % 2 ? stone : 0x494152,
            [0, a, 0],
          )
        }
      g.rod([0, 2.36, -0.3], [0, 3.43, -0.3], 0.65, bark, 0.48, 10)
      for (const h of [2.4, 3.23]) g.rod([0, h, -0.3], [0, h + 0.16, -0.3], 0.62, slate)
      for (let i = 0; i < 7; i++)
        g.rock(
          [0.61 * cos((i * PI) / 6), 0.42 + 0.69 * sin((i * PI) / 6), 0.84],
          [0.23, 0.216, 0.19],
          i % 2 ? stone : 0x826255,
        )
      g.ball([0, 0.45, 0.65], [0.76, 0.65, 0.46], fire)
      box(0, 0.18, 1.34, 1.38, 0.26, 0.92, 0xffaf25)
      for (const s of sides) {
        box(s * 0.8, 0.18, 1.34, 0.21, 0.38, 1, slate)
        drum(s * 1.44, 0, 0.66, 0.33, 0.77)
      }
      break
    case 'workshop':
      deck()
      for (const s of sides) {
        g.rod([s * 1.37, 2, 0], [s * 0.52, 3.15, 0], 0.086, pine)
        for (const y of [2.83, 2.92, 3.01]) g.rod([s * 1.39, y, 0], [s * 1.39, y + 0.052, 0], 0.19, snow)
      }
      for (const s of sides) {
        for (const z of [-1, 1]) g.rod([s * 1.39, 0.2, z], [s * 1.39, 3.22, 0], 0.15, oak)
        wheel(s * 1.11, 0.79, 1.38, 0.61)
      }
      box(0, 3.13, 0, 3.72, 0.24, 0.31, bark)
      wheel(0, 3, 0.16, 0.34)
      for (const s of sides) g.rod([s * 0.31, 3, 0.15], [s * 0.58, 1.44, 0.15], 0.04, snow)
      box(0, 1.43, 0.15, 1.86, 0.26, 0.36, pine)
      for (let i = 0; i < 4; i++) g.rod([-0.91, 0.39 + i * 0.24, -1], [0.91, 0.39 + i * 0.24, -1], 0.13, oak)
      break
    case 'harbour':
      post(-1.31, 1, 2.75, 0.125)
      box(-0.49, 2.57, 1, 2.36, 0.18, 0.2, pine)
      g.rod([-1.31, 1.52, 1], [-0.33, 2.57, 1], 0.08, bark)
      g.rod([0.52, 2.57, 1], [0.52, 1.49, 1], 0.029, snow)
      drum(0.52, 0.91, 1, 0.34, 0.58)
      break
    case 'yard':
      wheel(1.34, 0.71, 1.35, 0.63)
      break
  }
  if (!['mine', 'house'].includes(kind)) root.add(g.mesh())
  root.name = 'fjord-' + kind
  return root
}
