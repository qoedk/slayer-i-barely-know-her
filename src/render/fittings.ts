import { Group, Mesh, Object3D } from 'three'
import { Batch } from './craft'

// Only released courts have a kit. The fabric is intentionally not an owner key:
// several courts share it. Parts are baked into the existing rigid batch.
type Craft = {
  land: string
  army: string
  fleet: string
  cloth: number
  edge: number
  frame: number
  light: number
  // Some hulls launch down the centre between piers. Keep the waterway clear.
  sidePiers?: boolean
  staffGuard?: boolean
  special?: (g: Batch, kind: string, c: number) => void
  crest: (g: Batch, x: number, y: number, z: number, r: number, c: number) => void
}
const sides = [-1, 1]
const kits: Craft[] = [
  {
    land: 'timber',
    army: 'cavalry',
    fleet: 'longship',
    cloth: 0x14616b,
    edge: 0xe9aa4c,
    frame: 0x633520,
    light: 0xffe6bc,
    crest(g, x, y, z, r, c) {
      for (const d of sides) {
        g.rod([x, y, z], [x + d * r * 0.79, y + r * 0.49, z], r * 0.25, c, r * 0.172, 5)
        g.rod(
          [x + d * r * 0.79, y + r * 0.49, z],
          [x + d * r, y + 1.19 * r, z - r * 0.18],
          r * 0.172,
          0xffe6bc,
          0,
          5,
        )
      }
      g.rock([x, y, z], [r * 0.34, r * 0.42, r * 0.31], 0xe9aa4c)
    },
  },
  {
    land: 'courtyard',
    army: 'chariot',
    fleet: 'sun barge',
    cloth: 0x00768b,
    edge: 0xffb62f,
    frame: 0xa65b2b,
    light: 0xfff1cd,
    crest(g, x, y, z, r, c) {
      g.rod([x, y, z], [x, y, z + 0.082], r * 0.677, 0xe78329, r * 0.677, 8)
      for (const d of sides)
        for (let i = 0; i < 3; i++)
          g.rod(
            [x, y, z],
            [x + d * r * (1.36 - i * 0.227), y + r * (0.613 - i * 0.42), z],
            r * 0.138,
            i === 1 ? 0xffbe41 : c,
            r * 0.086,
          )
    },
    special(g, k, c) {
      for (const d of sides) {
        if (k === 'colossus') {
          g.rod([d * 0.289, 0.856, 0], [d * 0.619, 1.4, -0.131], 0.115, 0x018a92, 0.188)
          g.rock([d * 0.615, 1.434, -0.131], [0.197, 0.29, 0.198], 0xffbe41)
        }
        if (k === 'chariot')
          g.rod([d * 0.45, 0.268, 0.279], [d * 0.483, 0.821, 0.054], 0.075, 0xffd362, 0.018)
        if (k === 'house' || k === 'library' || k === 'sanctum') {
          const x = d * 1.482
          g.rod([x, 0.253, 1.285], [x, 1.693, 1.285], 0.148, 0xffdda4)
          g.rod([x, 1.633, 1.285], [x, 1.94, 1.285], 0.14, c, 0.326)
          g.rod([x, 1.945, 1.285], [x, 2.046, 1.285], 0.332, 0xffb62f)
        }
        if (k === 'ram') g.rod([0, 1.217, 0.42], [d * 0.444, 1.532, 0.216], 0.126, c, 0.016)
        if (k === 'warship') g.rod([d * 2.323, 0.813, 0], [d * 2.726, 1.671, 0], 0.082, 0xffce42, 0.131)
      }
    },
  },
  {
    land: 'upfall',
    army: 'pelagia',
    fleet: 'skyLens',
    cloth: 0x6390ff,
    edge: 0x70efef,
    frame: 0x523479,
    light: 0xffe0f4,
    crest(g, x, y, z, r, c) {
      g.ball([x, y + r * 0.49, z], [r * 0.89, r * 0.73, r * 0.48], c)
      for (let j = -1; j <= 1; j++)
        g.rod(
          [x + j * r * 0.46, y + r * 0.44, z],
          [x + j * r * 0.64, y - r * 0.61, z + r * 0.21],
          r * 0.126,
          0x68faff,
          r * 0.041,
        )
    },
    special(g, k, c) {
      if (k === 'hall' || k === 'outpost') {
        const big = k === 'hall',
          r = big ? 2.23 : 1.381,
          h = big ? 3.628 : 2.398
        for (let j = 0; j < 10; j++) {
          const t = (j * Math.PI) / 5,
            v = t + Math.PI / 5
          const x = r * Math.sin(t),
            z = r * Math.cos(t) - 0.55
          g.rod([x, h, z], [r * Math.sin(v), h, r * Math.cos(v) - 0.55], 0.088, 0xf8c24e)
          if (big) {
            g.rod([x, h, z], [x * 0.86, h + 0.635 + (j % 2) * 0.364, (z + 0.55) * 0.86 - 0.55], 0.062, c)
            g.rock(
              [x * 0.86, h + 0.635 + (j % 2) * 0.364, (z + 0.55) * 0.86 - 0.55],
              [0.211, 0.276, 0.211],
              j % 2 ? 0xffadcf : c,
            )
          } else if (j % 2 === 0)
            g.rod([x, h, z], [x * 0.75, h - 0.773, (z + 0.55) * 0.75 - 0.55], 0.108, 0x552467)
        }
      }
      if (k === 'tower')
        for (const d of sides) g.rod([0, 2.911, 0], [d * 1.013, 3.669, -0.35], 0.164, 0xffd66b, 0.06)
      if (k === 'guard') g.rod([0.31, 0.73, 0.291], [0.31, 0.73, 0.491], 0.36, 0x623196, 0.208)

      for (const d of sides) {
        if (
          [
            'house',
            'store',
            'outpost',
            'library',
            'workshop',
            'forge',
            'boathouse',
            'tower',
            'sanctum',
            'hangar',
          ].includes(k)
        ) {
          const x = d * 1.531
          g.rod([x, 0, 1.34], [x, 1.019, 1.34], 0.145, 0x7752ac, 0.064)
          g.ball([x, 1.144, 1.34], [0.259, 0.41, 0.253], c)
          g.rod([x, 1.103, 1.34], [x, 1.194, 1.34], 0.298, 0x72ffff)
        }
        if (k === 'ram' || k === 'warship')
          for (let j = -1; j <= 1; j++)
            g.rock([d * 0.716, 0.886, j * 0.476], [0.139, 0.409, 0.132], 0x7affff, [0.4, 0, -d * 0.61])
        if (
          ['guard', 'warden', 'witch', 'warlock', 'wizard', 'seer', 'berserker', 'scout', 'chariot'].includes(
            k,
          )
        )
          g.rock([d * 0.319, 1.398, -0.178], [0.095, 0.252, 0.073], 0x94ffff, [0.433, 0, -d * 0.84])
      }
    },
  },
  {
    land: 'keep',
    army: 'samurai',
    fleet: 'coaster',
    cloth: 0x28376d,
    edge: 0xf7bd4d,
    frame: 0x68292e,
    light: 0xffe2c6,
    crest(g, x, y, z, r, c) {
      for (let j = 0; j < 5; j++) {
        const a = j * Math.PI * 0.4
        g.rock(
          [x + r * 0.61 * Math.sin(a), y + r * 0.61 * Math.cos(a), z],
          [r * 0.44, r * 0.69, r * 0.24],
          j === 0 ? c : 0xffa7b2,
          [0, 0, -a],
        )
      }
      g.rod([x, y, z], [x, y, z + r * 0.39], r * 0.29, c)
    },
    special(g, k, c) {
      for (const d of sides) {
        if (k === 'guard' || k === 'warden' || k === 'ram')
          g.rod([0, 1.27, 0.138], [d * 0.436, 1.66, 0.08], 0.083, 0xffcb58, 0.009)
        if (k === 'berserker' && d === 1) {
          g.rod([0.29, 0.4, -0.31], [0.29, 1.98, -0.31], 0.038, 0x54211a)
          g.box([0.49, 1.59, -0.31], [0.4, 0.74, 0.042], c)
          g.rock([0.49, 1.68, -0.277], [0.143, 0.156, 0.06], 0xffc767)
        }
        if (k === 'warship') g.rod([d * 2.35, 0.64, 0], [d * 2.64, 1.294, 0], 0.144, c, 0.057)
        if (k === 'hall' || k === 'forge' || k === 'house') {
          const x = d * (k === 'hall' ? 2.17 : 1.168)
          g.rod([x, 0.25, 1.07], [x, 1.46, 1.07], 0.063, 0x652321)
          g.rod([x, 0.77, 1.07], [x, 1.32, 1.07], 0.178, 0xff7153, 0.182)
          for (const y of [0.76, 1.32]) g.rod([x, y, 1.07], [x, y + 0.065, 1.07], 0.18, c)
        }
      }
    },
  },
  {
    land: 'terrace',
    army: 'jaguar',
    fleet: 'canoe',
    cloth: 0x068974,
    edge: 0xffb428,
    frame: 0x703221,
    light: 0xfff1c8,
    crest(g, x, y, z, r, c) {
      for (let i = -2; i <= 2; i++)
        g.rod(
          [x, y - r * 0.36, z],
          [x + i * r * 0.57, y + r * (1.41 - 0.34 * Math.abs(i)), z],
          r * 0.25,
          i % 2 ? 0x00c5a0 : c,
          r * 0.045,
        )
      g.box([x, y - r * 0.33, z], [r * 1.52, r * 0.59, r * 0.53], 0xed5527)
    },
    special(g, k, c) {
      for (const d of sides) {
        if (k === 'ram' || k === 'warship')
          for (let i = 0; i < 4; i++)
            g.rock([d * 0.74, 0.92, i * 0.366 - 0.55], [0.115, 0.396, 0.145], i % 2 ? 0xfda823 : c, [
              -0.55,
              0,
              -d * 0.4,
            ])
        if (k === 'guard' || k === 'warden' || k === 'berserker')
          g.rod([d * 0.179, 1.34, -0.065], [d * 0.382, 1.789, -0.254], 0.094, c, 0.014)
        if (k === 'hall' || k === 'sanctum' || k === 'barracks') {
          const x = d * 1.15
          for (let i = 0; i < 3; i++)
            g.box(
              [x, 0.26 + i * 0.374, 1.44],
              [0.74 - i * 0.102, 0.385, 0.74 - i * 0.102],
              i === 1 ? c : 0xe69746,
            )
          g.rock([x, 1.51, 1.44], [0.34, 0.672, 0.355], 0xff6821)
        }
      }
    },
  },
  {
    land: 'pagoda',
    army: 'imperial',
    fleet: 'junk',
    cloth: 0xb82c21,
    edge: 0xfac046,
    frame: 0x502322,
    light: 0xfff1cc,
    crest(g, x, y, z, r, c) {
      g.rod([x, y, z], [x, y, z + r * 0.38], r * 0.95, c, r * 0.95, 8)
      g.box([x, y, z + r * 0.39], [r * 0.76, r * 0.76, r * 0.16], 0x742316)
      g.rod([x, y - r * 0.6, z], [x, y - r * 1.78, z], r * 0.134, 0xe74123, r * 0.36)
    },
    special(g, k, c) {
      if (k === 'workshop') {
        g.rod([0, 2.1, -0.7], [0, 2.94, -0.7], 0.102, 0x572921)
        for (let i = 0; i < 6; i++)
          g.box(
            [0.54 * Math.sin((i * Math.PI) / 3), 2.87, -0.7 + 0.54 * Math.cos((i * Math.PI) / 3)],
            [0.36, 0.18, 1.08],
            i % 2 ? c : 0xffc444,
            [0, (i * Math.PI) / 3, 0],
          )
      }
      if (k === 'yard')
        for (let j = -1; j < 2; j++)
          g.rod([-1.38, 2.31, j * 0.39 - 0.7], [1.38, 2.31, j * 0.39 - 0.7], 0.198, 0xbe7938)
      if (k === 'sanctum') g.rod([0, 3, -0.7], [0, 5.08, -0.7], 0.63, 0xffcb43, 0.048)
      if (k === 'barracks')
        for (const d of sides) {
          g.rod([d * 1.12, 1.94, -0.7], [d * 1.12, 3.54, -0.7], 0.065, 0x552314)
          g.box([d * 1.5, 3.16, -0.7], [0.78, 0.628, 0.073], c)
        }

      for (const d of sides) {
        if (k === 'warden' || k === 'guard')
          for (let j = 0; j < 3; j++)
            g.box([d * 0.34, 0.97 - j * 0.102, 0.036], [0.26, 0.084, 0.44], j === 1 ? 0xf9ba44 : c, [
              0,
              0,
              -d * 0.33,
            ])
        if (k === 'ram' || k === 'warship')
          g.rod([d * 0.295, 0.87, 0.79], [d * 0.563, 1.52, 1.168], 0.122, 0xffcb43, 0.012)
        if (k === 'hall' || k === 'outpost' || k === 'library') {
          const x = d * 1.17
          g.rod([x, 0, 1.2], [x, 2.1, 1.2], 0.081, 0x732313)
          g.box([x, 1.52, 1.2], [0.396, 0.832, 0.082], c)
          g.box([x, 1.224, 1.2], [0.427, 0.111, 0.101], 0xfbc344)
          g.rock([x, 2.11, 1.2], [0.134, 0.233, 0.134], 0xffca53)
        }
      }
    },
  },
  {
    land: 'haveli',
    army: 'procession',
    fleet: 'dhow',
    cloth: 0xc72867,
    edge: 0xffbd32,
    frame: 0x903925,
    light: 0xfff4d9,
    crest(g, x, y, z, r, c) {
      for (const d of sides)
        g.rock([x + d * r * 0.59, y, z], [r * 0.52, r * 0.93, r * 0.35], c, [0, 0, -d * 0.61])
      g.rock([x, y + r * 0.25, z + r * 0.16], [r * 0.54, r * 1.28, r * 0.44], 0x049287)
      g.rock([x, y + r * 0.35, z + r * 0.54], [r * 0.32, r * 0.53, r * 0.16], 0x1944a2)
    },
    special(g, k, c) {
      for (const d of sides) {
        if (k === 'warden' || k === 'berserker')
          g.rock([d * 0.27, 1.05, 0], [0.178, 0.243, 0.29], c, [0, 0, d * 0.46])
        if (k === 'ram' || k === 'warship') {
          g.rod([d * 0.35, 0.698, 0.82], [d * 0.563, 0.54, 1.28], 0.115, 0xffefbf, 0.089)
          g.rod([d * 0.563, 0.54, 1.28], [d * 0.62, 0.84, 1.69], 0.094, 0xffefbf, 0.012)
        }
        if (k === 'barracks' || k === 'library' || k === 'store') {
          const x = d * 1.41
          g.rod([x, 0.03, 1.33], [x, 1.95, 1.33], 0.092, 0xffd692)
          g.rod([x, 1.88, 1.33], [x, 2.38, 1.33], 0.532, k === 'library' ? 0x0b9287 : c, 0.044)
          g.ball([x, 2.42, 1.33], [0.11, 0.16, 0.11], 0xffcc33)
        }
        if (k === 'workshop') g.rod([d * 0.8, 0.3, 1.25], [d * 1.15, 2.68, 0.7], 0.144, 0xc17a39, 0.081)
      }
    },
  },
  {
    land: 'gothic',
    army: 'couture',
    fleet: 'cog',
    cloth: 0x2853b5,
    edge: 0xf1bd44,
    frame: 0x583323,
    light: 0xfff0cd,
    crest(g, x, y, z, r, c) {
      g.rock([x, y + r * 0.37, z], [r * 0.4, r * 1.14, r * 0.32], c)
      for (const d of sides)
        g.rock([x + d * r * 0.62, y + r * 0.16, z], [r * 0.348, r * 0.8, r * 0.33], c, [0, 0, -d * 0.76])
      g.box([x, y - r * 0.35, z], [r * 1.47, r * 0.282, r * 0.66], 0xffda73)
    },
    special(g, k, c) {
      for (const d of sides) {
        if (k === 'hall' || k === 'library' || k === 'sanctum') {
          const x = d * (k === 'hall' ? 2.43 : 1.55)
          g.rod([x, 0.1, 1.278], [x, 2.3, 1.278], 0.31, 0xcac1b2, 0.221, 6)
          g.rod([x, 2.286, 1.278], [x, 3.27, 1.278], 0.385, c, 0.01, 6)
          g.ball([x, 3.26, 1.278], [0.108, 0.15, 0.108], 0xf6c244)
        }
        if (k === 'warden' || k === 'berserker')
          g.rock([d * 0.194, 1.59, -0.214], [0.129, 0.483, 0.202], d === 1 ? c : 0xfff0ce, [
            0.68,
            0,
            -d * 0.25,
          ])
        if (k === 'warship' || k === 'ram') g.box([d * 0.69, 1.021, 0], [0.082, 0.394, 1.79], c)
        if (k === 'workshop') g.rod([d * 0.91, 0.06, 1.184], [d * 0.91, 2.76, 1.184], 0.104, 0x71442b, 0.067)
      }
    },
  },
  {
    land: 'reef',
    army: 'tidal',
    fleet: 'nautilus',
    cloth: 0x007d9b,
    edge: 0x8affed,
    frame: 0x164767,
    light: 0xffeedc,
    crest(g, x, y, z, r, c) {
      for (let j = 0; j < 7; j++) {
        const a = j * 0.86
        g.ball(
          [x + Math.sin(a) * r * j * 0.16, y + Math.cos(a) * r * j * 0.16, z],
          [r * 0.44, r * 0.41, r * 0.261],
          j % 2 ? c : 0xff987e,
        )
      }
    },
    special(g, k, c) {
      if (k === 'barracks') {
        g.rod([0, 1.3, -0.77], [0, 3.55, -0.77], 0.098, 0xe2922c)
        for (let i = -1; i <= 1; i++) {
          g.rod([0, 3, -0.77], [i * 0.58, 3.38, -0.77], 0.108, 0xe2922c)
          g.rod([i * 0.58, 3.38, -0.77], [i * 0.58, 4.21 - Math.abs(i) * 0.27, -0.77], 0.17, 0xffcb37, 0.013)
        }
      }
      if (k === 'store')
        for (let i = -1; i <= 1; i++)
          g.ball([i * 0.51, 2.77 - Math.abs(i) * 0.31, -0.77], [0.418, 0.428, 0.418], i ? 0xffabac : 0xfff0d7)

      for (const d of sides) {
        if (k === 'hall' || k === 'harbour' || k === 'sanctum') {
          const x = d * 1.52
          for (let i = -1; i <= 1; i++) {
            const h = 1.98 - 0.48 * Math.abs(i)
            g.rod([x, 0.11, 1.34], [x + i * 0.45, h, 1.34], 0.163, 0xfa7663, 0.105, 6)
            g.ball([x + i * 0.45, h, 1.34], [0.17, 0.23, 0.17], 0x87fff3)
          }
        }
        if (k === 'ram' || k === 'warship')
          for (let j = -1; j < 2; j++)
            g.rock([d * 0.681, 0.928, j * 0.46], [0.16, 0.47, 0.29], j ? c : 0x8af8ef, [-0.56, 0, -d * 0.61])
        if (k === 'warden' || k === 'witch')
          g.rod([d * 0.228, 1.1, -0.19], [d * 0.63, 1.64, -0.42], 0.166, 0x68fff1, 0.016, 5)
      }
    },
  },
  {
    land: 'marble',
    army: 'bronze',
    fleet: 'trireme',
    cloth: 0x702591,
    edge: 0xe7ad42,
    frame: 0x713a24,
    light: 0xfff7dc,
    crest(g, x, y, z, r, c) {
      for (const d of sides)
        for (let i = 0; i < 4; i++) {
          const a = i * 0.68
          g.rock(
            [x + d * r * Math.cos(a), y + r * (i * 0.52 - 0.76), z],
            [r * 0.24, r * 0.493, r * 0.186],
            c,
            [0, 0, d * 0.66],
          )
        }
    },
    special(g, k, c) {
      if (k === 'hall') {
        for (const d of sides)
          for (let i = 0; i < 3; i++)
            g.rod([0, 5.4, 1.79], [d * (1.71 - i * 0.329), 5.86 + i * 0.29, 1.79], 0.236, 0xe3aa38, 0.054, 6)
        g.rod([0, 5.21, 1.79], [0, 6.17, 1.79], 0.322, 0xad6d22, 0.143)
      }
      if (k === 'outpost') {
        g.rod([0, 3.8, 0], [0, 5.71, 0], 0.088, 0x623720)
        g.box([0.551, 5.181, 0], [1.15, 0.84, 0.075], c)
        g.box([0.551, 4.87, 0], [1.16, 0.145, 0.09], 0xffca57)
      }

      for (const d of sides) {
        if (k === 'hall' || k === 'library' || k === 'sanctum') {
          const x = d * (k === 'hall' ? 2.74 : 1.55)
          g.rod([x, 0.11, 1.52], [x, 1.46, 1.52], 0.225, 0xffefd7, 0.158)
          g.rod([x, 1.4, 1.52], [x, 1.7, 1.52], 0.16, 0xab6726, 0.462)
          g.rock([x, 1.94, 1.52], [0.29, 0.55, 0.29], k === 'library' ? c : 0xff9d25)
        }
        if (k === 'warden' || k === 'berserker')
          g.box([d * 0.11, 1.62, -0.13], [0.138, 0.29, 0.69], c, [-0.42, 0, -d * 0.42])
        if (k === 'warship')
          for (let j = -2; j <= 2; j++)
            g.rod([j * 0.73, 0.7, d * 0.595], [j * 0.73, 0.7, d * 0.674], 0.25, j % 2 ? c : 0xd9a330)
        if (k === 'ram') g.rod([0, 0.66, 1.02], [d * 0.295, 0.65, 1.64], 0.131, 0xc58237, 0.015)
      }
    },
  },
  {
    land: 'turquoise',
    army: 'satrap',
    fleet: 'sambuk',
    cloth: 0x007e88,
    edge: 0xfcc552,
    frame: 0x732822,
    light: 0xffe7be,
    crest(g, x, y, z, r, c) {
      for (const a of [0, Math.PI / 4]) g.box([x, y, z], [r * 1.65, r * 1.65, r * 0.32], c, [0, 0, a])
      g.rock([x, y, z + r * 0.17], [r * 0.71, r * 0.71, r * 0.41], 0x1052a4)
    },
    special(g, k, c) {
      for (const d of sides) {
        if (k === 'hall' || k === 'library' || k === 'outpost') {
          const x = d * (k === 'hall' ? 2.29 : 1.55),
            h = k === 'hall' ? 3.74 : 2.48
          g.rod([x, 0.1, 1.3], [x, h, 1.3], 0.278, 0xffd392, 0.21)
          g.rod([x, h - 0.31, 1.3], [x, h, 1.3], 0.258, 0x12528b, 0.469)
          g.ball([x, h + 0.246, 1.3], [0.396, 0.502, 0.396], c)
          g.rod([x, h + 0.562, 1.3], [x, h + 1.073, 1.3], 0.097, 0xffbe38, 0.012)
        }
        if (k === 'ram' || k === 'warship')
          for (let j = -1; j < 2; j++)
            g.box([d * 0.843, 0.839, j * 0.569], [0.052, 0.273, 0.273], c, [0.785, 0, 0])
        if (k === 'warden' || k === 'wizard')
          g.rock([d * 0.26, 1.22, -0.17], [0.17, 0.49, 0.18], 0x0c9d99, [0.45, 0, -d * 0.58])
      }
    },
  },
  {
    land: 'bark',
    army: 'trail',
    fleet: 'dugout',
    cloth: 0xac4424,
    edge: 0xe8b556,
    frame: 0x502819,
    light: 0xfbe4ba,
    crest(g, x, y, z, r, c) {
      g.rock([x, y, z], [r * 0.67, r * 1.1, r * 0.48], c)
      for (const d of sides)
        g.rock([x + d * r * 0.72, y - r * 0.18, z], [r * 0.47, r * 0.87, r * 0.328], 0xe67423, [
          0,
          0,
          -d * 0.84,
        ])
      g.rod([x, y - r, z], [x, y + r * 0.73, z + r * 0.48], r * 0.096, 0xffeca3)
    },
    special(g, k, c) {
      for (const d of sides) {
        if (k === 'hall' || k === 'tower' || k === 'outpost') {
          const x = d * (k === 'hall' ? 2.31 : 0.87),
            h = k === 'outpost' ? 2.55 : 3.76
          g.rod([x, 0.11, 0.73], [x * 1.17, h, 0.73], 0.174, 0x632f17, 0.076)
          for (let i = 0; i < 3; i++) {
            g.rod(
              [x * 1.12, h - 0.72, 0.73],
              [x * 1.17 + d * 0.381 * i, h - i * 0.23, 0.73],
              0.093,
              0x532c1a,
              0.042,
            )
            g.rock(
              [x * 1.17 + d * 0.381 * i, h - i * 0.23, 0.73],
              [0.3, 0.518, 0.318],
              i === 1 ? c : 0xed972a,
              [0, 0, -d * i * 0.45],
            )
          }
        }
        if (k === 'warship' || k === 'ram')
          g.rod([d * 0.49, 0.67, 0.94], [d * 0.63, 1.411, 1.33], 0.143, 0xf6d996, 0.023)
        if (k === 'warden' || k === 'berserker')
          for (let i = 0; i < 2; i++)
            g.rock([d * 0.28, 0.98 - i * 0.17, -0.16], [0.208, 0.299, 0.19], i ? c : 0xe69725, [
              0.2,
              0,
              d * 0.49,
            ])
      }
    },
  },
  {
    land: 'snowhouse',
    army: 'floe',
    fleet: 'umiak',
    cloth: 0x2169aa,
    edge: 0x95efff,
    frame: 0x354863,
    light: 0xfff6dc,
    crest(g, x, y, z, r, c) {
      for (let j = 0; j < 3; j++)
        g.box([x, y, z], [r * 0.284, r * 2.33, r * 0.24], c, [0, 0, (j * Math.PI) / 3])
      g.rock([x, y, z + r * 0.16], [r * 0.532, r * 0.621, r * 0.27], 0x40b8d5)
    },
    special(g, k, c) {
      for (const d of sides) {
        if (k === 'hall' || k === 'outpost' || k === 'sanctum') {
          const x = d * (k === 'hall' ? 2.23 : 1.41),
            h = k === 'sanctum' ? 2.28 : 1.55
          g.rod([x, 0.1, 1.08], [x, h, 1.08], 0.142, 0x354863)
          g.rod([x, h - 0.114, 1.08], [x, h + 0.35, 1.08], 0.213, 0xff9632, 0.281)
          g.rod([x, h + 0.35, 1.08], [x, h + 0.492, 1.08], 0.3, c, 0.085)
        }
        if (k === 'ram' || k === 'warship')
          g.rod([d * 0.57, 0.21, -0.93], [d * 0.57, 0.21, 1.07], 0.099, 0xb6edff)
        if (k === 'warden' || k === 'warlock' || k === 'berserker')
          g.rock([d * 0.252, 1.04, -0.11], [0.265, 0.28, 0.266], 0xfff2d2)
        if (k === 'store') g.rod([d * 0.93, 0.1, 1.45], [d * 1.52, 1.89, 1.45], 0.155, 0x85e1f3, 0.029, 5)
      }
    },
  },
  {
    land: 'kremlin',
    army: 'streltsy',
    fleet: 'riverBarge',
    cloth: 0xac163b,
    edge: 0xf3ae34,
    frame: 0x562027,
    light: 0xfff2dc,
    crest(g, x, y, z, r, c) {
      for (const d of sides)
        g.box([x + d * r * 0.45, y, z], [r * 0.36, r * 1.72, r * 0.33], c, [0, 0, d * 0.639])
      g.rock([x, y + r * 0.58, z], [r * 0.6, r * 0.91, r * 0.43], 0xffb637)
    },
    special(g, k, c) {
      if (k === 'outpost')
        for (const d of sides) {
          g.rod([d * 1.41, 0.11, 1.56], [d * 1.41, 3.376, 1.56], 0.089, 0x572621)
          g.box([d * 1.41, 2.44, 1.56], [0.583, 1.51, 0.121], c)
          g.box([d * 1.41, 1.873, 1.56], [0.61, 0.14, 0.133], 0xffc246)
          g.rock([d * 1.41, 3.412, 1.56], [0.16, 0.31, 0.16], 0xffbf32)
        }

      for (const d of sides) {
        if (k === 'hall' || k === 'library' || k === 'barracks') {
          const x = d * (k === 'hall' ? 2.51 : 1.55),
            h = k === 'library' ? 2.73 : 1.8
          g.box([x, h / 2, 1.31], [0.67, h, 0.67], 0xfbe0b8)
          for (let i = 0; i < 3; i++) g.box([x, h - i * 0.46, 1.31], [0.73, 0.124, 0.73], c)
          g.rod([x, h, 1.31], [x, h + 0.95, 1.31], 0.63, 0x195d66, 0.018, 8)
          g.ball([x, h + 0.947, 1.31], [0.12, 0.154, 0.12], 0xf9bd29)
        }
        if (k === 'warden' || k === 'berserker')
          g.box([d * 0.21, 0.65, 0.216], [0.117, 0.724, 0.07], 0xffeac6, [0, 0, d * 0.196])
        if (k === 'ram' || k === 'warship') g.box([d * 0.739, 1.035, -0.028], [0.14, 0.161, 1.9], 0xecb446)
      }
    },
  },
  {
    land: 'kasbah',
    sidePiers: true,
    staffGuard: true,
    army: 'caravan',
    fleet: 'felucca',
    cloth: 0x086f68,
    edge: 0xfdb839,
    frame: 0x713322,
    light: 0xfff1cf,
    crest(g, x, y, z, r, c) {
      for (const d of sides) {
        g.box([x + d * r * 0.51, y, z], [r * 0.824, r * 0.824, r * 0.34], c, [0, 0, Math.PI / 4])
        g.box([x, y + d * r * 0.513, z], [r * 0.73, r * 0.73, r * 0.32], 0x2078a7, [0, 0, Math.PI / 4])
      }
      g.rock([x, y, z + r * 0.17], [r * 0.54, r * 0.52, r * 0.31], 0xffc241)
    },
    special(g, k, c) {
      const brass = 0xf5b73f,
        cedar = 0x642e1e,
        cream = 0xffebc5
      if (k === 'house' || k === 'store') {
        const h = k === 'store' ? 2.16 : 1.04,
          z = k === 'store' ? 0.07 : 0.86,
          w = k === 'store' ? 1.61 : 0.883
        for (const d of sides) g.rod([d * w, 0, z + 1.05], [d * w, h, z + 1.05], 0.059, cedar)
        for (let j = -3; j <= 3; j++) {
          const x = j * w * 0.32
          g.box([x, h + 0.127, z + 0.512], [w * 0.32, 0.076, 1.278], j % 2 ? c : cream, [0.21, 0, 0])
          g.box([x, h - 0.083, z + 1.127], [w * 0.316, 0.216, 0.063], j % 2 ? c : cream)
        }
      }
      if (k === 'tower' || k === 'outpost') {
        const h = k === 'tower' ? 3.69 : 2.17,
          z = k === 'tower' ? 0 : -0.55
        g.rod([0, h - 0.65, z], [0, h + 0.64, z], 0.081, cedar)
        if (k === 'tower') {
          g.rod([0, h + 0.06, z], [0, h + 0.31, z], 0.334, brass, 0.55)
          g.rock([0, h + 0.56, z], [0.361, 0.678, 0.374], 0xff6524)
        } else {
          g.box([0.49, h + 0.31, z], [1.02, 0.609, 0.056], c)
          g.box([0.448, h + 0.132, z], [1.063, 0.09, 0.062], cream)
        }
      }
      if (k === 'guard') {
        g.rock([-0.426, 1.48, 0.246], [0.115, 0.33, 0.079], cream, [0, 0, 0.187])
        g.box([-0.44, 1.252, 0.249], [0.331, 0.066, 0.086], brass)
        g.box([0.302, 0.727, 0.465], [0.184, 0.184, 0.044], c, [0, 0, 0.785])
      }
      if (k === 'ram') {
        for (const d of sides) {
          for (const z of [-0.68, 0.64]) g.rod([d * 0.515, 0.46, z], [d * 0.527, 1.245, z], 0.056, cedar)
          g.box([d * 0.292, 1.325, -0.026], [0.687, 0.105, 1.77], c, [0, 0, -d * 0.325])
          for (const z of [-0.691, 0.633])
            g.box([d * 0.292, 1.384, z], [0.712, 0.065, 0.114], brass, [0, 0, -d * 0.325])
        }
        g.rod([0, 0.823, 1.25], [0, 0.823, 1.563], 0.366, cedar, 0.407)
        g.rod([0, 0.823, 1.55], [0, 0.823, 1.789], 0.41, brass, 0.228)
      }
      for (const d of sides) {
        if (k === 'hall' || k === 'library') {
          const x = d * (k === 'hall' ? 2.126 : 1.11),
            z = k === 'hall' ? 1.588 : -0.42,
            h = k === 'hall' ? 3.51 : 2.31
          g.rod([x, h - 0.145, z], [x, h + 0.305, z], 0.36, cedar, 0.324)
          g.rod([x, h + 0.3, z], [x, h + 0.823, z], 0.637, c, 0.053, 4)
          g.ball([x, h + 0.862, z], [0.113, 0.162, 0.113], brass)
        }
        if (k === 'warship') g.rod([d * 2.634, 1.09, 0], [d * 2.98, 1.795, 0], 0.118, c, 0.041)
        if (k === 'warden' || k === 'seer')
          g.box([d * 0.245, 1.038, -0.224], [0.276, 0.228, 0.357], c, [0.17, 0, -d * 0.48])
      }
    },
  },
  {
    land: 'arenaFort',
    army: 'hippodrome',
    fleet: 'triremeRace',
    sidePiers: true,
    staffGuard: true,
    cloth: 0x97102e,
    edge: 0xf3b24c,
    frame: 0x5b241d,
    light: 0xfff1cf,
    crest(g, x, y, z, r, c) {
      g.rod([x, y, z], [x, y, z + r * 0.39], r * 0.706, c, r * 0.51)
      for (const d of sides)
        for (let i = 0; i < 3; i++) {
          g.rod(
            [x + d * r * 0.32, y - r * 0.41, z],
            [x + d * r * (1.46 - 0.31 * i), y + r * (0.274 + 0.487 * i), z],
            r * 0.22,
            i === 1 ? 0xc36323 : c,
            r * 0.038,
          )
        }
    },
    special(g, k, c) {
      if (k === 'warden') {
        for (const d of sides) {
          g.rod([d * 0.138, 1.396, -0.14], [d * 0.476, 1.751, -0.337], 0.124, 0xffcb63, 0.018)
          g.rod([d * 0.148, 1.36, -0.14], [d * 0.48, 1.556, -0.405], 0.083, c, 0.017)
        }
      }
      if (k === 'sanctum') {
        g.rod([0, 2.973, 0], [0, 3.54, 0], 0.144, 0x873416)
        for (const d of sides)
          for (let i = 0; i < 3; i++)
            g.rock(
              [d * (0.326 + i * 0.274), 3.49 + 0.167 * i, 0],
              [0.212, 0.589, 0.154],
              i === 1 ? 0xffcd6b : c,
              [0, 0, -d * (0.66 + 0.231 * i)],
            )
      }

      const bronze = 0xcf7b29,
        gold = 0xffc550,
        wood = 0x5b271d
      // Keep the ring open. Tiered seating on the far side frames the arena floor.
      if (k === 'hall') {
        for (let i = -4; i <= 4; i++) {
          const a = (i * Math.PI) / 6
          for (let j = 0; j < 3; j++) {
            const r = 1.145 + j * 0.348
            g.box(
              [r * Math.sin(a), 1.187 + j * 0.345, -0.55 - r * Math.cos(a)],
              [r * 0.543, 0.37 + j * 0.69, 0.367],
              j === 2 ? c : j ? bronze : 0xe6b77f,
              [0, -a, 0],
            )
          }
        }
        for (const d of sides) {
          const x = d * 2.35
          g.rod([x, 3.54, -0.55], [x, 4.85, -0.55], 0.088, wood)
          g.box([x + d * 0.462, 4.35, -0.55], [0.912, 0.721, 0.107], c)
          g.box([x + d * 0.738, 4.35, -0.55], [0.107, 0.764, 0.119], gold)
        }
      }
      if (k === 'outpost')
        for (let j = 0; j < 8; j++) {
          const a = (j * Math.PI) / 4,
            x = 1.44 * Math.sin(a),
            z = -0.55 + 1.44 * Math.cos(a)
          g.rod([x, 1.97, z], [x, 2.964, z], 0.085, wood)
          g.rod([x, 2.768, z], [x, 3.313, z], 0.199, gold, 0.013)
        }
      if (k === 'house' || k === 'tower') {
        const h = k === 'house' ? 1.61 : 4.59
        g.rod([0, h - 0.19, 0], [0, h + 0.183, 0], 0.327, bronze, 0.486)
        if (k === 'tower')
          for (let i = -1; i <= 1; i++)
            g.rock(
              [0.21 * i, h + 0.489, 0],
              [0.191, 0.659 - 0.2 * Math.abs(i), 0.212],
              i ? 0xe03012 : 0xffae33,
              [0, 0, -0.38 * i],
            )
        else g.rod([0, h + 0.181, 0], [0, h + 0.223, 0], 0.373, wood)
      }
      if (k === 'guard' || k === 'warden') {
        g.rod([-0.42, 1.361, 0.237], [-0.43, 1.881, 0.282], 0.119, 0xffedbd, 0.006, 4)
        const r = k === 'guard' ? 0.326 : 0.501
        g.rod([0.3, 0.73, 0.331], [0.3, 0.73, 0.41], r, bronze, r - 0.012)
        g.rod([0.3, 0.73, 0.41], [0.3, 0.73, 0.428], r * 0.797, c)
        g.rod([0.3, 0.73, 0.426], [0.3, 0.73, 0.526], r * 0.404, gold, r * 0.22)
      }
      if (k === 'ram') {
        for (const z of [-0.641, 0.627]) {
          for (const d of sides) g.rod([d * 0.524, 0.62, z], [d * 0.328, 1.345, z], 0.104, wood)
          g.rod([-0.376, 1.345, z], [0.376, 1.345, z], 0.101, bronze)
          g.rod([0, 1.327, z], [0, 0.812, z], 0.079, 0x353145)
        }
        for (const d of sides) {
          g.rod([d * 0.196, 0.859, 1.389], [d * 0.634, 1.234, 1.507], 0.142, bronze, 0.097)
          g.rod([d * 0.634, 1.234, 1.507], [d * 0.413, 1.367, 1.763], 0.103, gold, 0.009)
        }
        g.rock([0, 0.813, 1.662], [0.278, 0.311, 0.342], gold)
      }
      if (k === 'warship')
        for (const d of sides) g.rod([d * 2.311, 0.52, 0], [d * 3.39, 0.234, 0], 0.23, bronze, 0.025)
      if (k === 'wizard')
        for (const d of sides)
          g.rock([d * 0.391, 1.294, -0.212], [0.19, 0.485, 0.127], 0xc2e8fc, [0.186, 0, -d * 0.886])
    },
  },
  {
    land: 'terraceHouse',
    army: 'sunbirds',
    fleet: 'reedRaft',
    sidePiers: true,
    staffGuard: true,
    cloth: 0xc83522,
    edge: 0xffcb32,
    frame: 0x643620,
    light: 0xffe9bb,
    crest(g, x, y, z, r, c) {
      for (let j = -2; j <= 2; j++) {
        const h = 2.16 - Math.abs(j) * 0.576
        g.box([x + j * r * 0.418, y, z], [r * 0.435, h * r, 0.334 * r], j % 2 ? 0x148b92 : c)
      }
      g.box([x, y, z + 0.204 * r], [r * 0.781, r * 0.781, r * 0.135], 0xffca34, [0, 0, Math.PI / 4])
    },
    special(g, k, c) {
      if (k === 'outpost') {
        for (const d of sides) {
          g.rod([d * 0.57, 2.4, -0.54], [d * 0.57, 3.994, -0.54], 0.064, 0x68401c)
          g.box([d * 0.852, 3.579, -0.54], [0.627, 0.618, 0.061], c)
          g.box([d * 0.852, 3.416, -0.54], [0.659, 0.11, 0.067], 0xe9c277)
        }
      }
      if (k === 'sanctum') {
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4
          g.rod([0, 3.52, 0], [0.894 * Math.cos(a), 3.523, 0.894 * Math.sin(a)], 0.133, 0xffc235, 0.024)
        }
        g.rod([0, 3.391, 0], [0, 3.801, 0], 0.343, 0xfcac28, 0.213)
      }

      const cord = 0xffebb2,
        wood = 0x5e341f,
        stone = 0x827d77,
        turquoise = 0x0e8a8a
      if (k === 'hall') {
        // Paired feathered rafters project past the stepped ridge.
        for (const d of sides) {
          g.rod([0, 4.471, -0.55], [d * 2.365, 5.28, -0.55], 0.182, wood, 0.087)
          for (let j = 0; j < 5; j++)
            g.box(
              [d * (0.542 + j * 0.387), 4.817 + j * 0.142, -0.55],
              [0.34, 0.154, 1.598 - j * 0.16],
              j % 2 ? c : 0xffb521,
              [0.144, d * 0.249, d * 0.335],
            )
        }
        g.rock([0, 4.781, -0.192], [0.458, 0.383, 0.633], cord)
        g.rod([0, 4.735, 0.234], [0, 4.511, 0.965], 0.174, wood, 0.017)
      }
      if (k === 'outpost' || k === 'house') {
        const post = k === 'outpost',
          x = post ? 1.698 : 1.04,
          z = post ? 1.367 : 1.184,
          h = post ? 2.36 : 1.315
        for (const d of sides) g.rod([d * x, 0, z], [d * x, h + 0.138, z], 0.081, wood)
        for (const d of sides) g.rod([d * x, h, z], [0, h - 0.308, z], 0.049, cord)
        for (let j = -3; j <= 3; j++) {
          const y = h - 0.308 + Math.abs(j) * 0.075
          g.rod(
            [j * x * 0.248, y, z],
            [j * x * 0.248, y - (post ? 0.63 : 0.374), z],
            x * 0.148,
            j % 2 ? c : post ? 0xffbe24 : turquoise,
            0.017,
            4,
          )
        }
      }
      if (k === 'tower') {
        g.rod([0, 4.986, 0], [0, 5.59, 0], 0.094, wood)
        g.rod([-0.746, 5.725, 0], [0.744, 5.435, 0], 0.361, 0xffcb32, 0.098)
        g.rod([-0.77, 5.726, 0], [-0.74, 5.711, 0], 0.276, wood)
      }
      if (k === 'ram') {
        for (const d of sides) {
          g.rod([d * 0.498, 0.69, -0.74], [d * 0.498, 1.47, 0.05], 0.09, wood)
          g.rod([d * 0.498, 1.47, 0.05], [d * 0.498, 0.69, 0.79], 0.09, wood)
        }
        for (const z of [-0.557, 0.324]) g.rod([0, 0.824, z], [0, 0.824, z + 0.109], 0.304, cord)
        g.rod([-0.597, 1.47, 0.05], [0.597, 1.47, 0.05], 0.123, wood)
        g.rod([0, 1.47, 0.05], [0, 1.063, 0.05], 0.086, cord)
        for (let i = 0; i < 3; i++)
          g.box(
            [0, 0.825, 1.364 + i * 0.179],
            [0.844 - i * 0.191, 0.786 - i * 0.17, 0.215],
            i === 1 ? turquoise : stone,
          )
      }
      if (k === 'guard' || k === 'warden') {
        g.rock([-0.426, 1.492, 0.248], [0.182, 0.271, 0.126], stone, [0, 0, 0.4])
        g.box([-0.429, 1.311, 0.242], [0.11, 0.116, 0.122], cord)
        for (const d of sides)
          g.box([d * 0.243, 0.8, -0.25], [0.504, 0.135, 0.134], turquoise, [0, 0, d * 0.28])
      }
      if (k === 'warship')
        for (const d of sides)
          for (let j = 0; j < 3; j++)
            g.rod(
              [d * (2.14 + j * 0.272), 0.688 + j * 0.232, -0.534],
              [d * (2.14 + j * 0.272), 0.688 + j * 0.232, 0.534],
              0.072,
              j === 1 ? c : cord,
            )
      if (k === 'witch')
        for (const d of sides) g.rod([d * 0.3, 0.952, -0.25], [d * 0.427, 1.84, -0.437], 0.048, wood, 0.081)
    },
  },
  {
    land: 'banco',
    army: 'goldCourt',
    fleet: 'riverPirogue',
    sidePiers: true,
    staffGuard: true,
    cloth: 0x362a88,
    edge: 0xefb933,
    frame: 0x5a2c1f,
    light: 0xfde7ba,
    crest(g, x, y, z, r, c) {
      g.rock([x, y, z], [r * 0.89, r * 1.174, r * 0.337], c)
      for (const d of sides)
        g.rock([x + d * r * 0.247, y, z + r * 0.238], [r * 0.288, r * 0.874, r * 0.229], 0xffedc7, [
          0,
          0,
          d * 0.08,
        ])
      g.box([x, y, z + r * 0.338], [r * 0.119, r * 1.127, r * 0.11], 0x513524)
    },
    special(g, k, c) {
      const gold = 0xffbc2b,
        tim = 0x5b301f,
        cream = 0xffedc7
      if (k === 'hall') {
        // A recessed upper court behind the three earthen buttresses.
        for (let j = 0; j < 3; j++) {
          const h = 2.552 + j * 0.334
          g.box([0, h, -1.194], [3.173 - j * 0.51, 0.357, 1.836 - j * 0.323], j === 1 ? c : 0xde9d56)
          g.box([0, h + 0.179, -1.194], [3.286 - j * 0.51, 0.066, 1.884 - j * 0.323], gold)
        }
        for (const d of sides) {
          g.rod([d * 0.686, 3.319, -1.18], [d * 0.686, 3.686, -1.18], 0.27, tim, 0.417)
          g.rock([d * 0.686, 3.98, -1.18], [0.324, 0.537, 0.315], gold)
        }
      }
      if (k === 'house' || k === 'outpost') {
        const market = k === 'outpost',
          x = market ? 1.372 : 0.836,
          z = market ? -0.977 : -0.531,
          h = market ? 2.36 : 1.55
        for (const d of sides)
          for (const a of sides) g.rod([d * x, 0.8, z + a * 0.449], [d * x, h, z + a * 0.449], 0.066, tim)
        if (market) {
          for (let j = -3; j <= 3; j++)
            for (const d of sides)
              g.box([j * 0.43, h + 0.152, z + d * 0.304], [0.423, 0.089, 0.764], j % 2 ? c : cream, [
                d * 0.45,
                0,
                0,
              ])
          for (let j = -3; j <= 3; j++)
            g.box([j * 0.43, h - 0.121, z + 0.646], [0.418, 0.225, 0.061], j % 2 ? c : cream)
        } else {
          for (let j = -1; j <= 1; j++) g.rod([-x, h, z + j * 0.36], [x, h, z + j * 0.36], 0.068, tim)
          for (let j = -1; j <= 1; j++) g.box([j * 0.361, h + 0.086, z], [0.327, 0.067, 1.069], j ? c : cream)
        }
      }
      if (k === 'tower') {
        g.rod([0, 2.573, -0.32], [0, 4.527, -0.32], 0.143, tim)
        g.rod([0, 4.212, -0.32], [0, 4.493, -0.32], 0.318, gold, 0.569)
        g.rock([0, 4.802, -0.32], [0.351, 0.725, 0.356], 0xff6929)
      }
      if (k === 'store')
        for (let j = -1; j <= 1; j++) {
          for (let i = 0; i < 3; i++)
            g.box([j * 0.558, 1.702 + i * 0.191, -1.477], [0.476, 0.198, 0.731], i === 1 ? 0xc47718 : gold)
        }
      if (k === 'ram') {
        for (const d of sides) {
          for (const z of [-0.715, 0.724]) g.rod([d * 0.495, 0.487, z], [d * 0.39, 1.271, z], 0.086, tim)
          g.box([d * 0.385, 1.281, 0], [0.2, 0.133, 1.829], gold)
        }
        for (let j = -2; j <= 2; j++) g.box([0, 1.328, j * 0.335], [0.943, 0.14, 0.319], j % 2 ? tim : c)
        for (let i = 0; i < 3; i++)
          g.rod(
            [0, 0.813, 1.347 + i * 0.137],
            [0, 0.813, 1.484 + i * 0.137],
            0.42 - i * 0.033,
            i === 1 ? tim : gold,
          )
        g.box([0, 0.813, 1.763], [0.312, 0.312, 0.13], tim, [0, 0, 0.785])
      }
      if (k === 'guard' || k === 'warden') {
        g.rod([-0.421, 1.438, 0.238], [-0.421, 1.854, 0.277], 0.145, gold, 0.008, 4)
        g.rod([0.3, 0.73, 0.44], [0.3, 0.73, 0.478], 0.131, c, 0.121, 6)
        g.box([0.3, 0.73, 0.482], [0.106, 0.106, 0.026], cream, [0, 0, 0.785])
        const size = k === 'warden' ? 0.438 : 0.271
        for (const d of sides)
          g.box([0.301 + d * size * 0.327, 0.739, 0.399], [size * 0.21, size * 1.54, 0.069], gold, [
            0,
            0,
            -d * 0.426,
          ])
        if (k === 'warden')
          for (const d of sides)
            g.rock([d * 0.314, 1.273, -0.183], [0.182, 0.465, 0.143], cream, [0.45, 0, -d * 0.678])
      }
      if (k === 'seer')
        for (const d of sides) {
          g.rod([d * 0.247, 0.641, -0.371], [d * 0.349, 1.225, -0.375], 0.118, cream)
          g.rod([d * 0.281, 0.841, -0.373], [d * 0.298, 0.947, -0.373], 0.132, c)
        }
      if (k === 'warship')
        for (const d of sides) {
          g.rod([d * 2.39, 0.67, 0], [d * 2.39, 1.506, 0], 0.088, tim)
          g.box([d * 2.661, 1.376, 0], [0.601, 0.37, 0.056], c)
        }
    },
  },
  {
    land: 'dandelion',
    army: 'fae',
    fleet: 'lilypad',
    sidePiers: true,
    staffGuard: true,
    cloth: 0xf9bd26,
    edge: 0x60a633,
    frame: 0x31532b,
    light: 0xfff3c4,
    crest(g, x, y, z, r, c) {
      for (const d of sides) {
        g.rock([x + d * r * 0.403, y + r * 0.38, z], [r * 0.39, r * 0.748, r * 0.214], c, [0, 0, -d * 0.62])
        g.rock([x + d * r * 0.391, y - r * 0.27, z], [r * 0.541, r * 0.261, r * 0.161], 0x41bdb2, [
          0,
          0,
          -d * 1.04,
        ])
      }
      g.rock([x, y, z + r * 0.178], [r * 0.148, r * 0.69, r * 0.186], 0x31532b)
    },
    special(g, k, c) {
      const leaf = 0x53962b,
        stem = 0x25552e,
        cream = 0xfff6d2,
        honey = 0xf49b1a
      function bud(x: number, y: number, z: number, r: number) {
        for (const d of sides)
          g.rock([x + d * r * 0.41, y, z], [r * 0.482, r * 1.009, r * 0.468], leaf, [0, 0, d * 0.27])
        g.rock([x, y + r * 0.297, z], [r * 0.682, r * 1.242, r * 0.641], c)
      }
      if (k === 'hall') {
        // Radiating sepals and two handrails carry the eye to the main clock above the entrance.
        for (let j = 0; j < 10; j++) {
          const a = (j * Math.PI) / 5
          g.rod(
            [0, 1.71, -0.55],
            [Math.sin(a) * 2.712, 2.77, -0.55 + Math.cos(a) * 2.712],
            0.277,
            j % 2 ? leaf : stem,
            0.029,
          )
        }
        for (const d of sides) {
          g.rod([d * 0.918, 0.167, 2.626], [d * 0.847, 1.55, 1.161], 0.089, stem)
          g.rod([d * 0.918, 0.248, 2.625], [d * 0.918, 0.814, 2.625], 0.084, leaf)
          bud(d * 0.918, 0.884, 2.625, 0.238)
          g.rod([0, 3.187, -0.55], [d * 1.068, 4.241, -0.69], 0.143, stem, 0.024)
          g.rock([d * 0.744, 3.966, -0.674], [0.352, 0.771, 0.196], leaf, [0, 0, -d * 0.816])
        }
        for (let i = 0; i < 11; i++) {
          const a = (i * Math.PI * 2) / 11
          const x = Math.sin(a) * 1.472,
            z = -0.55 + Math.cos(a) * 1.472,
            y = 5.416 + 0.473 * Math.cos(a * 3)
          g.rod([0, 5.292, -0.55], [x, y, z], 0.046, cream, 0.019)
          g.rock([x, y, z], [0.221, 0.275, 0.232], i % 3 ? cream : c)
        }
        g.rock([0, 5.292, -0.551], [0.42, 0.43, 0.327], honey)
      }
      if (k === 'house' || k === 'tower' || k === 'outpost') {
        const tower = k === 'tower',
          h = tower ? 3.045 : k === 'house' ? 1.278 : 1.961,
          z = k === 'outpost' ? -0.55 : 0
        g.rod([0, h - 0.291, z], [0, h + 0.421, z], 0.106, stem)
        if (tower) {
          g.rod([0, h + 0.2, z], [0, h + 0.41, z], 0.514, stem, 0.663)
          for (const d of sides) {
            g.rod([d * 0.431, h + 0.38, z], [d * 0.431, h + 0.979, z], 0.067, leaf)
            g.rock([d * 0.432, h + 0.962, z], [0.291, 0.657, 0.279], leaf, [0, 0, -d * 0.33])
          }
          g.rock([0, h + 0.934, z], [0.4, 0.697, 0.407], 0xa6fafa)
        } else if (k === 'house') bud(0, h + 0.59, z, 0.457)
        else
          for (const d of sides) {
            g.rod([0, h + 0.15, z], [d * 1.862, h + 1.577, z], 0.139, stem, 0.046)
            g.rock([d * 1.189, h + 1.063, z], [0.585, 1.341, 0.257], stem, [0, 0, -d * 0.927])
            g.rock([d * 1.219, h + 1.085, z], [0.414, 1.138, 0.289], 0x78edce, [0, 0, -d * 0.927])
            g.rock([d * 1.497, h + 1.296, z], [0.284, 0.352, 0.314], c)
            g.rock([d * 1.36, h + 0.541, z + 0.159], [0.723, 0.27, 0.198], leaf, [0, 0, -d * 0.16])
          }
      }
      if (k === 'store') {
        for (let j = -1; j <= 1; j++) {
          g.rod([j * 1.36, 1.292, 1.21], [j * 1.36, 1.504, 1.21], 0.544, stem, 0.575)
          g.rod([j * 1.36, 1.504, 1.21], [j * 1.36, 1.601, 1.21], 0.477, honey, 0.419)
          g.rock([j * 1.36 + 0.07, 1.35, 1.695], [0.15, 0.356, 0.115], honey)
        }
      }
      if (k === 'barracks')
        for (const d of sides)
          for (let i = 0; i < 4; i++)
            g.rod(
              [d * 1.27, 1.344 + i * 0.293, 0],
              [d * 1.27, 1.635 + i * 0.293, 0],
              0.851 - i * 0.154,
              i % 2 ? honey : stem,
              0.741 - i * 0.143,
              6,
            )
      if (k === 'harbour' || k === 'boathouse') {
        for (const d of sides) {
          const z = k === 'harbour' ? 1.851 : 1.433
          g.rod([d * 1.683, 0.338, z], [d * 1.683, 1.291, z], 0.064, stem)
          bud(d * 1.683, 1.476, z, 0.269)
        }
      }
      if (k === 'guard') {
        g.rod([0.32, 0.334, 0.509], [0.32, 0.684, 0.595], 0.023, iron)
        g.rod([0.32, 0.684, 0.595], [0.32, 1.092, 0.515], 0.023, iron)
        g.rod([-0.391, 0.312, 0.165], [-0.42, 1.478, 0.243], 0.044, stem)
        g.rod([-0.42, 1.422, 0.237], [-0.42, 1.862, 0.291], 0.119, stem, 0.012, 4)
      }
      if (k === 'warden') {
        g.rod([0.29, 0.732, 0.393], [0.29, 0.732, 0.448], 0.464, stem, 0.419)
        for (let i = -1; i <= 1; i++)
          for (const d of sides)
            g.rod(
              [0.292, 0.658 + i * 0.17, 0.46],
              [0.291 + d * (0.338 - Math.abs(i) * 0.07), 0.795 + i * 0.17, 0.46],
              0.042,
              cream,
              0.014,
            )
        g.rod([0.291, 0.316, 0.46], [0.291, 1.159, 0.46], 0.037, leaf)
      }
      if (k === 'warlock' || k === 'witch')
        for (const d of sides) {
          const dark = k === 'warlock'
          g.rock(
            [d * 0.635, 1.061, -0.402],
            [0.312, dark ? 0.815 : 0.597, 0.122],
            dark ? 0x4a277d : 0xf64387,
            [0, 0, -d * (dark ? 0.719 : 0.491)],
          )
          g.rock([d * 0.807, 1.297, -0.422], [0.166, 0.2, 0.137], dark ? honey : cream)
        }
      if (k === 'wizard')
        for (const d of sides)
          g.rock([d * 0.422, 0.618, -0.392], [0.174, 0.408, 0.163], 0xe9fa5c, [0, 0, d * 0.376])
      if (k === 'berserker') {
        g.rod([-0.514, 1.821, 0.17], [-0.514, 2.084, 0.17], 0.234, stem, 0.052)
        for (const d of sides) g.rod([-0.514, 1.811, 0.17], [-0.515 + d * 0.341, 2.123, 0.17], 0.14, c, 0.014)
      }
      if (k === 'warship')
        for (const d of sides) {
          g.rod([d * 1.984, 0.412, 0], [d * 2.444, 1.19, 0], 0.077, stem)
          bud(d * 2.452, 1.371, 0, 0.33)
        }
      if (k === 'ferry' || k === 'fish')
        for (const d of sides)
          g.rock([d * 0.807, 0.418, 0.35], [0.157, 0.179, 0.484], k === 'fish' ? honey : cream, [
            0,
            d * 0.411,
            0,
          ])
    },
  },
  {
    land: 'presswork',
    army: 'axiom',
    fleet: 'steelTug',
    sidePiers: true,
    cloth: 0xf68c22,
    edge: 0x9cbac7,
    frame: 0x333444,
    light: 0x8cf6ff,
    crest(g, x, y, z, r, c) {
      for (let j = 0; j < 4; j++) {
        const a = (j * Math.PI) / 4
        g.box([x, y, z], [r * 0.486, r * 2, r * 0.298], c, [0, 0, a])
      }
      g.rod([x, y, z], [x, y, z + r * 0.371], r * 0.595, 0x211c34)
      g.rod([x, y, z + r * 0.371], [x, y, z + r * 0.475], r * 0.324, 0x8cf6ff)
    },
    special(g, k, c) {
      const steel = 0x9caeba,
        iron = 0x2a263c,
        lamp = 0x70edff
      function coil(x: number, y: number, z: number, r: number) {
        g.rod([x, y, z], [x, y + r * 2.9, z], r * 0.83, iron)
        for (let j = 0; j < 4; j++) {
          const h = y + (0.33 + j * 0.58) * r
          g.rod(
            [x, h, z],
            [x, h + r * 0.37, z],
            j === 1 || j === 2 ? r : r * 1.14,
            j === 1 || j === 2 ? lamp : steel,
          )
        }
        g.rod([x, y + r * 2.73, z], [x, y + r * 3.07, z], r * 0.661, c)
      }
      if (k === 'hall') {
        // Recessed generator and heat sinks, with a gantry linking both side blocks.
        g.box([0, 3.892, -0.868], [3.892, 0.271, 1.763], iron)
        g.rod([0, 3.928, -0.851], [0, 4.157, -0.851], 1.107, c)
        coil(0, 4.143, -0.85, 0.669)
        for (const d of sides) {
          g.box([d * 1.636, 4.207, -0.885], [0.473, 0.572, 1.188], c)
          for (let j = -1; j <= 1; j++)
            g.box([d * 1.636, 4.513, -0.888 + j * 0.313], [0.522, 0.116, 0.127], steel)
          g.rod([d * 1.629, 4.498, -0.842], [d * 0.523, 5.627, -0.842], 0.121, iron)
          g.rod([d * 1.598, 3.846, 1.039], [d * 1.598, 4.533, 1.039], 0.103, steel)
          g.box([d * 1.598, 4.477, 1.039], [0.286, 0.19, 0.28], lamp)
        }
      }
      if (k === 'outpost') {
        g.box([0, 2.489, -0.557], [2.219, 0.166, 0.669], iron)
        g.rod([0, 2.512, -0.516], [0, 3.039, -0.516], 0.157, steel)
        g.rod([0, 2.92, -0.746], [0, 3.253, -0.224], 0.227, iron, 0.967)
        g.rod([0, 3.249, -0.223], [0, 3.324, -0.123], 0.908, c, 0.836)
        g.rod([0, 3.311, -0.118], [0, 3.62, 0.358], 0.095, iron, 0.06)
        g.rock([0, 3.62, 0.359], [0.134, 0.148, 0.131], lamp)
      }
      if (k === 'house') {
        for (const d of sides) {
          g.box([d * 0.678, 1.719, 0], [0.754, 0.132, 1.779], iron, [0, 0, d * 0.241])
          for (let i = -1; i <= 1; i++)
            g.box([d * 0.678, 1.79, i * 0.521], [0.642, 0.044, 0.426], i ? steel : c, [0, 0, d * 0.241])
        }
      }
      if (k === 'tower') {
        g.box([0, 4.119, 0], [1.84, 0.186, 1.626], iron)
        g.rod([0, 4.15, 0], [0, 4.68, 0], 0.526, steel, 0.383)
        g.box([0, 4.773, 0.063], [1.677, 0.689, 1.427], c)
        g.box([0, 4.773, 0.791], [1.471, 0.473, 0.167], iron)
        g.rod([0, 4.784, 0.849], [0, 4.784, 1.194], 0.396, steel, 0.33)
        g.rod([0, 4.784, 1.192], [0, 4.784, 1.244], 0.253, lamp)
        g.rod([-0.672, 5.041, -0.406], [-0.672, 5.88, -0.406], 0.041, iron)
        g.rock([-0.672, 5.911, -0.406], [0.115, 0.135, 0.112], c)
      }
      if (k === 'store') {
        for (let i = -1; i <= 1; i++) {
          g.rod([i * 1.36, 0.137, 1.21], [i * 1.36, 1.362, 1.21], 0.598, iron)
          g.rod([i * 1.36, 1.337, 1.21], [i * 1.36, 1.536, 1.21], 0.577, steel)
          g.rod([i * 1.36, 1.511, 1.21], [i * 1.36, 1.632, 1.21], 0.381, c)
        }
      }
      if (k === 'barracks')
        for (const d of sides) {
          g.rod([d * 1.226, 1.868, 0], [d * 1.226, 2.103, 0], 0.511, steel)
          g.box([d * 1.221, 2.216, 0], [0.999, 0.418, 0.669], iron)
          for (const x of [-0.227, 0.227])
            g.rod([d * 1.222 + x, 2.246, 0.16], [d * 1.222 + x, 2.281, 1.006], 0.1, c)
        }
      if (k === 'sanctum') {
        for (const d of sides) coil(d * 0.991, 2.817, 0, 0.47)
        g.box([0, 3.037, 0], [1.913, 0.235, 0.579], iron)
      }
      if (k === 'forge')
        for (const d of sides) {
          g.rod([d * 1.34, 3.169, 0.23], [d * 1.34, 3.551, 0.23], 0.479, steel)
          g.rod([d * 1.34, 3.549, 0.23], [d * 1.34, 3.618, 0.23], 0.347, 0xe94315)
          for (let i = 0; i < 3; i++)
            g.box([d * 0.879, 1.201, 0.947 + i * 0.332], [1.211, 0.148, 0.106], iron)
        }
      if (k === 'harbour' || k === 'boathouse') {
        const x = 1.681
        g.box([x, 1.096, 0.399], [0.257, 1.896, 0.356], iron)
        g.rod([x, 1.381, 0.399], [x, 1.76, 1.633], 0.09, steel)
        g.box([x, 1.953, 1.045], [0.243, 0.244, 1.694], c, [0.236, 0, 0])
        g.rod([x, 1.762, 1.798], [x, 1.107, 1.798], 0.034, iron)
        g.box([x, 1.063, 1.801], [0.253, 0.221, 0.162], steel)
      }
      if (k === 'warship')
        for (const d of sides) {
          g.box([d * 2.19, 0.738, 0], [0.456, 0.41, 0.865], iron)
          g.rod([d * 2.19, 0.858, 0], [d * 2.19, 1.347, 0], 0.158, steel)
          g.box([d * 2.19, 1.264, 0], [0.356, 0.167, 0.61], c)
        }
      if (k === 'fish' || k === 'ferry')
        for (const d of sides) {
          g.box([d * 0.586, 0.576, 0.193], [0.288, 0.16, 1.473], c)
          for (let j = -1; j <= 1; j++)
            g.box([d * 0.586, 0.67, 0.193 + j * 0.374], [0.313, 0.053, 0.131], iron, [0, d * 0.31, 0])
        }
    },
  },
]
const iron = 0x323441
function bake(root: Object3D, g: Batch) {
  if (!g.parts.length) return
  const target = [root, ...root.children].find(
    (o) =>
      o instanceof Mesh &&
      o.geometry.userData.craft &&
      !o.name &&
      o.position.lengthSq() === 0 &&
      o.rotation.x === 0 &&
      o.rotation.y === 0 &&
      o.rotation.z === 0 &&
      o.scale.x === 1 &&
      o.scale.y === 1 &&
      o.scale.z === 1,
  )
  if (target instanceof Mesh) {
    g.parts.unshift(target.geometry)
    target.geometry = g.mesh(target.material).geometry
  } else root.add(g.mesh())
}

export function furnish(root: Group, style: string, kind: string, rival: boolean) {
  const kit = kits.find((k) => k.land === style)
  if (!kit || kind === 'range') return root
  const { frame: f, light: l, edge: e, crest } = kit,
    c = rival ? 0x99284b : kit.cloth
  const g = new Batch(true),
    b = g.box.bind(g),
    rod = g.rod.bind(g)
  function crate(x: number, z: number, y = 0) {
    b([x, y + 0.32, z], [0.699, 0.637, 0.627], f)
    for (const d of sides) b([x + d * 0.24, y + 0.32, z], [0.085, 0.66, 0.65], e)
    b([x, y + 0.32, z + 0.33], [0.763, 0.085, 0.06], l, [0, 0, 0.644])
  }
  function torch(x: number, z: number, h: number) {
    rod([x, 0, z], [x, h, z], 0.086, f)
    rod([x, h - 0.28, z], [x, h, z], 0.102, iron, 0.22)
    g.rock([x, h + 0.136, z], [0.15, 0.338, 0.15], 0xff932d)
  }
  function rack(x: number, z: number) {
    for (const d of sides) b([x + d * 0.419, 0.593, z], [0.111, 1.19, 0.111], f)
    for (const y of [0.39, 0.94]) b([x, y, z], [1.04, 0.117, 0.127], e)
  }
  // The fjord skyline is visible beyond the palisade at playing zoom.
  if (style === 'timber') {
    if (kind === 'forge') {
      for (let j = 0; j < 8; j++) {
        const t = (j * Math.PI) / 4
        b([0.51 * Math.sin(t), 3.49, -0.3 + 0.51 * Math.cos(t)], [0.337, 0.27, 0.189], j % 2 ? iron : e, [
          0,
          t,
          0,
        ])
      }
      for (let j = -1; j <= 1; j++)
        g.rock(
          [0.21 * j, 3.54, -0.27],
          [0.18, 0.34 + 0.21 * (1 - Math.abs(j)), 0.16],
          j ? 0xe45121 : 0xffbe38,
        )
    }
    if (kind === 'outpost') crest(g, 0, 3.01, 0, 0.543, e)
    if (kind === 'workshop') {
      for (const d of sides) {
        rod([d * 1.471, 0.322, -0.696], [d * 1.472, 2.947, 0], 0.086, iron)
        b([d * 1.39, 3.279, 0], [0.437, 0.202, 0.435], c)
      }
      crest(g, 0, 3.245, 0.063, 0.425, e)
    }
    if (kind === 'yard' || kind === 'mine') {
      const x = kind === 'mine' ? 1.595 : -1.683
      rod([x, 0.03, 1.346], [x, 2.172, 1.346], 0.119, f)
      b([x, 1.78, 1.346], [0.91, 0.56, 0.153], c)
      for (const d of sides) b([x, 1.78, 1.446], [0.724, 0.094, 0.069], l, [0, 0, d * 0.571])
    }
    if (kind === 'house' || kind === 'boathouse') {
      for (const d of sides) rod([d * 0.995, 0.06, 1.86], [d * 0.995, 1.486, 1.86], 0.092, f)
      b([0, 1.53, 1.866], [2.25, 0.148, 0.156], f)
      for (let j = -2; j <= 2; j++)
        b([j * 0.396, 1.62, 1.641], [0.389, 0.091, 0.865], j % 2 ? c : l, [0.311, 0, 0])
    }
    if (kind === 'library') {
      for (const d of sides) {
        b([d * 1.325, 0.78, 1.431], [0.612, 1.55, 0.411], f)
        for (let j = -1; j <= 1; j++)
          b([d * 1.325, 0.823 + j * 0.416, 1.614], [0.529, 0.176, 0.161], j ? l : c)
      }
    }
  }
  switch (kind) {
    case 'hall':
    case 'barracks':
      for (const d of sides) {
        const x = d * (kind === 'hall' ? 1.68 : 1.55)
        rod([x, 0, 1.64], [x, 2.71, 1.64], 0.102, f)
        b([x, 1.81, 1.64], [0.596, 1.28, 0.116], c)
        b([x, 2.462, 1.64], [0.78, 0.094, 0.145], e)
        crest(g, x, 1.734, 1.73, 0.247, l)
        if (kind === 'barracks')
          for (let j = -1; j <= 1; j++) {
            const u = x + j * 0.153
            rod([u, 0.12, 1.873], [u, 1.142, 1.873], 0.029, f)
            rod([u, 1.142, 1.873], [u, 1.473, 1.873], 0.081, iron, 0)
          }
        else torch(d * 1.152, 1.89, 1.028)
      }
      break
    case 'house':
    case 'boathouse':
      if (kind === 'boathouse' && kit.sidePiers) {
        for (const d of sides) {
          const x = d * 1.66
          // Cradles for spare oars sit along the outer edges of the slip.
          for (const z of [-0.5, 0.94]) b([x, 0.54, z], [0.48, 0.39, 0.132], f)
          for (const off of [-0.116, 0.116]) {
            rod([x + off, 0.758, -0.83], [x + off, 0.758, 1.35], 0.046, l)
            b([x + off, 0.758, 1.45], [0.153, 0.082, 0.499], c)
          }
        }
        break
      }
      for (const d of sides) {
        b([d * 0.716, 0.248, 1.48], [0.469, 0.49, 0.617], f)
        for (let j = -1; j <= 1; j++)
          g.rock([d * 0.716 + j * 0.129, 0.567, 1.48], [0.129, 0.263, 0.204], kind === 'house' ? 0x66823d : c)
      }
      for (let i = 0; i < 3; i++)
        b([0, 0.058 + i * 0.092, 1.964 - i * 0.227], [0.944, 0.112, 0.251], i === 1 ? f : e)
      break
    case 'outpost':
    case 'tower':
      for (const d of sides) {
        const x = d * (kind === 'tower' ? 1.074 : 1.498)
        b([x, 0.143, 1.1], [0.561, 0.298, 0.61], iron)
        rod([x, 0.226, 1.1], [x, 1.767, 1.1], 0.113, f)
        if (kind === 'tower') torch(x, 1.1, 1.91)
        else crest(g, x, 1.78, 1.1, 0.338, c)
        b([x, 1.29, 1.1], [0.31, 0.123, 0.285], e)
      }
      break
    case 'farm':
      rack(-1.342, 1.54)
      for (let i = -1; i <= 1; i++) {
        const x = -1.342 + 0.261 * i
        rod([x, 0.04, 1.651], [x, 0.937, 1.651], 0.112, e, 0.19)
        rod([x, 0.357, 1.651], [x, 0.482, 1.651], 0.166, f)
      }
      break
    case 'store':
      crate(1.71, 1.839)
      crate(-1.74, 1.79)
      crate(-1.74, 1.79, 0.652)
      break
    case 'mine':
      for (const d of sides) {
        b([d * 0.573, 0.082, 1.35], [0.127, 0.174, 1.877], iron)
        for (const z of [1.124, 1.756]) rod([d * 0.468, 0.331, z], [d * 0.671, 0.331, z], 0.236, f)
      }
      b([0, 0.613, 1.44], [1.026, 0.482, 0.996], f)
      for (let i = -1; i <= 1; i++) g.rock([i * 0.308, 0.926, 1.44], [0.285, 0.321, 0.387], i ? iron : e)
      break
    case 'yard':
      rack(-1.097, 1.743)
      for (let i = 0; i < 4; i++)
        rod([-1.53, 0.252 + i * 0.217, 1.643], [-0.681, 0.252 + i * 0.217, 1.643], 0.134, i % 2 ? f : e)
      break
    case 'harbour':
      for (const d of sides) {
        rod([d * 1.678, 0, 1.851], [d * 1.678, 1.174, 1.851], 0.135, f)
        for (let j = 0; j < 3; j++)
          rod([d * 1.678, 0.695 + j * 0.109, 1.851], [d * 1.678, 0.783 + j * 0.109, 1.851], 0.179, l)
      }
      if (kit.sidePiers) crate(-1.68, 0.635, 0.35)
      else crate(-0.759, 1.61, 0.33)
      break
    case 'forge':
      b([1.178, 0.396, 1.545], [0.62, 0.793, 0.579], f)
      b([1.178, 0.879, 1.545], [0.74, 0.176, 0.45], iron)
      b([1.178, 1.057, 1.545], [0.385, 0.285, 0.268], iron)
      b([1.178, 1.229, 1.545], [0.823, 0.178, 0.378], iron)
      rod([0.793, 1.238, 1.545], [0.421, 1.256, 1.545], 0.137, iron, 0.025)
      rod([1.09, 1.386, 1.476], [1.667, 1.429, 1.84], 0.05, e)
      b([1.041, 1.406, 1.454], [0.191, 0.183, 0.367], iron, [0, -0.52, 0])
      break
    case 'workshop':
      rack(0, 1.77)
      for (let i = -1; i <= 1; i++) {
        rod([i * 0.27, 0.21, 1.854], [i * 0.27, 1.204, 1.854], 0.046, f)
        b([i * 0.27, 1.19, 1.854], [0.214, 0.272, 0.116], i ? iron : e)
      }
      break
    case 'library':
      b([0.86, 0.458, 1.779], [0.491, 0.908, 0.386], f)
      for (const d of sides) {
        b([0.86 + d * 0.249, 0.998, 1.79], [0.515, 0.148, 0.739], c, [0.362, 0, d * 0.17])
        b([0.86 + d * 0.249, 1.089, 1.79], [0.478, 0.103, 0.681], l, [0.362, 0, d * 0.17])
      }
      break
    case 'sanctum':
    case 'obelisk':
      for (const d of sides) {
        const x = d * 1.34
        rod([x, 0, 1.348], [x, 0.942, 1.348], 0.349, iron, 0.198)
        rod([x, 0.887, 1.348], [x, 1.074, 1.348], 0.188, e, 0.342)
        g.rock([x, 1.374, 1.348], [0.247, 0.622, 0.234], kind === 'sanctum' ? 0x80e4ff : c)
        crest(g, x, 0.87, 1.535, 0.236, l)
      }
      break
    case 'hangar':
      for (const d of sides) {
        const x = d * 1.568
        b([x, 0.267, 1.38], [0.274, 0.137, 1.397], iron)
        for (let i = -1; i <= 1; i++)
          b([x, 0.343, 1.38 + i * 0.41], [0.236, 0.051, 0.157], i ? e : l, [0, d * 0.42, 0])
      }
      break
  }
  kit.special?.(g, kind, c)
  bake(root, g)
  return root
}

export function equip(root: Object3D, army: string, kind: string, role: number, rival: boolean) {
  const kit = kits.find((k) => k.army === army)
  if (!kit || (!role && ['mage', 'archer', 'catapult'].includes(kind))) return
  const { frame: f, light: l, edge: e, crest } = kit,
    c = rival ? 0xae2544 : kit.cloth
  const g = new Batch(true),
    b = g.box.bind(g),
    rod = g.rod.bind(g)
  switch (['', 'herbalist', 'mounted', 'patrol', 'valkyrie'][role] || kind) {
    case 'guard':
      // This guard's existing staff carries the new blade.
      if (kit.staffGuard) break
      if (army === 'procession') {
        b([0, 0.756, -0.25], [0.513, 0.714, 0.069], c, [0.17, 0, 0])
        b([0, 0.465, -0.32], [0.55, 0.098, 0.073], e)
        break
      }
      if (army === 'cavalry')
        for (const d of sides) g.rock([d * 0.307, 0.879, -0.099], [0.203, 0.134, 0.303], l)

      rod([-0.349, 0.33, 0.31], [-0.424, 1.188, 0.387], 0.04, f)
      b([-0.473, 1.083, 0.388], [0.269, 0.246, 0.086], iron, [0, 0, 0.25])
      b([-0.611, 1.082, 0.389], [0.057, 0.288, 0.096], l, [0, 0, 0.25])
      b([0, 0.73, -0.267], [0.528, 0.686, 0.093], c, [0.14, 0, 0])
      break
    case 'warden':
      for (const d of sides) {
        b([d * 0.241, 0.67, -0.309], [0.301, 0.812, 0.123], c, [0.235, 0, d * 0.212])
        b([d * 0.314, 0.913, 0.022], [0.294, 0.096, 0.52], e, [0, 0, -d * 0.252])
      }
      crest(g, 0, 1.33, army === 'goldCourt' ? 0.302 : 0.157, 0.234, e)
      break
    case 'ram':
      if (army === 'fae') break
      if (army === 'procession') {
        for (const d of sides) {
          b([d * 0.57, 0.81, 0], [0.062, 0.524, 1.18], c, [0, 0, d * 0.123])
          b([d * 0.59, 0.584, 0], [0.072, 0.106, 1.19], e)
        }
        break
      }
      if (army === 'cavalry') for (const z of [-0.913, 0.893]) crest(g, 0, 1.447, z, 0.296, e)

      for (const d of sides) {
        if (army !== 'cavalry')
          for (const z of [-0.54, 0.54]) rod([d * 0.32, 0.456, z], [d * 0.724, 0.853, z], 0.081, f)
        for (let j = -1; j <= 1; j++) {
          rod([d * 0.72, 0.815, j * 0.574], [d * 0.79, 0.815, j * 0.574], 0.245, c)
          rod([d * 0.79, 0.815, j * 0.574], [d * 0.83, 0.815, j * 0.574], 0.108, e, 0.057)
        }
        b([d * 0.711, 0.558, 0], [0.112, 0.083, 1.978], iron)
      }
      break
    case 'berserker':
      for (const d of sides) {
        rod([d * 0.212, 0.376, -0.316], [-d * 0.518, 1.38, -0.399], 0.053, f)
        b([d * 0.514, 1.377, -0.407], [0.488, 0.218, 0.099], iron, [0, 0, -d * 0.478])
        b([d * 0.551, 1.498, -0.401], [0.485, 0.069, 0.112], l, [0, 0, -d * 0.478])
      }
      break
    case 'scout':
    case 'mounted':
    case 'patrol':
      for (const d of sides) {
        b([d * 0.338, 0.31, -0.224], [0.223, 0.367, 0.398], f)
        b([d * 0.338, 0.379, -0.224], [0.244, 0.086, 0.416], e)
      }
      if (role === 3 && army === 'sunbirds') {
        // The mounted slinger keeps stones in a belt pouch.
        rod([0.318, 0.41, 0.17], [0.318, 0.74, 0.17], 0.158, f, 0.206)
        for (const d of sides) g.rock([0.318 + d * 0.087, 0.782, 0.17], [0.09, 0.1, 0.112], 0xb9a893)
      } else if (role === 3) {
        for (let j = -1; j <= 1; j++) rod([0.28, 0.79, -0.26], [0.493 + j * 0.088, 1.426, -0.387], 0.026, l)
        rod([0.245, 0.49, -0.231], [0.378, 1.127, -0.331], 0.123, c)
      } else if (role === 2) {
        rod([-0.34, 0.17, 0.17], [-0.376, 1.91, 0.197], 0.041, f)
        rod([-0.376, 1.91, 0.197], [-0.389, 2.2, 0.199], 0.087, l, 0)
        b([-0.556, 1.736, 0.19], [0.397, 0.253, 0.057], c, [0, 0, 0.15])
      } else rod([-0.277, 0.751, 0.284], [-0.642, 1.052, 0.5], 0.059, e, 0.147)
      break
    case 'valkyrie':
      for (const d of sides)
        for (let i = 0; i < 4; i++)
          rod(
            [d * 0.196, 0.757, -0.296],
            [d * (0.932 - i * 0.103), 1.339 + i * 0.179, -0.432],
            0.105,
            i % 2 ? l : e,
            0.015,
          )
      break
    case 'herbalist':
      b([0, 0.702, -0.33], [0.543, 0.52, 0.318], f)
      for (let i = -1; i <= 1; i++)
        g.rock([i * 0.183, 1.064, -0.337], [0.116, 0.267, 0.119], i ? 0x629a45 : 0xc9d976, [
          0.23,
          0,
          -i * 0.377,
        ])
      break
    case 'seer':
      for (const d of sides) {
        b([d * 0.274, 0.704, -0.241], [0.189, 0.859, 0.16], l, [0.228, 0, d * 0.291])
        rod([d * 0.154, 1.24, 0], [d * 0.473, 1.706, -0.205], 0.075, e, 0.018, army === 'procession' ? 4 : 8)
      }
      break
    case 'wizard':
    case 'solar':
      for (let i = -2; i <= 2; i++) {
        const t = i * 0.533
        rod(
          [0, 0.819, -0.29],
          [0.693 * Math.sin(t), 0.984 + 0.725 * Math.cos(t), -0.374],
          0.059,
          i % 2 ? e : c,
          0.115,
        )
      }
      crest(g, 0, 1.35, 0.233, 0.223, l)
      break
    case 'witch':
      for (const d of sides) {
        rod([d * 0.198, 0.674, -0.278], [d * 0.528, 1.337, -0.36], 0.059, f)
        for (let i = 0; i < 3; i++)
          g.rock(
            [d * (0.372 + i * 0.1), 1.128 + i * 0.127, -0.366],
            [0.138, 0.19, 0.076],
            i % 2 ? 0xa9d454 : 0x38764c,
            [0, 0, -d * 0.621],
          )
      }
      break
    case 'warlock':
      for (const d of sides) {
        g.rock([d * 0.378, 0.908, 0], [0.232, 0.189, 0.28], iron)
        rod([d * 0.38, 0.936, -0.08], [d * 0.68, 1.562, -0.316], 0.139, 0x9644bb, 0.014)
      }
      break
  }
  kit.special?.(g, kind, c)
  bake(root, g)
}
export function masonry(mesh: Mesh, style: string, kind: string, h = 0) {
  const kit = kits.find((k) => k.land === style)
  if (!kit) return mesh
  const g = new Batch(true),
    { edge: e, frame: f, cloth: c, crest } = kit
  if (kind === 'gate') {
    for (const d of sides) {
      g.box([d * 0.918, 1.128, 0.391], [0.141, 1.921, 0.143], f)
      for (const y of [0.369, 1.743]) g.box([d * 0.899, y, 0.446], [0.432, 0.141, 0.129], e)
    }
    crest(g, 0, 2.139, 0.367, 0.377, c)
  } else if (kind === 'wall') {
    for (const y of [0.331, h - 0.166]) g.box([0, y, 0], [0.69, 0.105, 0.69], f)
    g.box([0, h + 0.217, 0], [0.477, 0.084, 0.477], e, [0, 0.785, 0])
  } else if (kind === 'bridge') {
    for (const d of sides)
      for (const z of [-0.851, 0.851]) {
        g.box([d * 0.923, 0.547, z], [0.242, 0.102, 0.239], e)
        g.rock([d * 0.929, 0.774, z], [0.114, 0.144, 0.114], c)
      }
  } else if (kind === 'road') {
    for (const d of sides)
      for (const z of [-0.532, 0.532]) g.box([d * 0.883, 0.111, z], [0.149, 0.073, 0.884], f)
  } else if (kind === 'temple') {
    for (const d of sides) {
      g.rod([d * 0.87, 0.083, 0.792], [d * 0.87, 1.236, 0.792], 0.137, f)
      crest(g, d * 0.87, 1.25, 0.792, 0.269, e)
    }
  }
  bake(mesh, g)
  return mesh
}
export function rigBoat(root: Group, style: string, kind: number) {
  const kit = kits.find((k) => k.fleet === style)
  if (!kit) return root
  const g = new Batch(true),
    { edge: e, frame: f, light: l, cloth: c, crest } = kit
  for (const d of sides) {
    if (kind === 1) {
      if (style === 'triremeRace') {
        // Use the seven swept shafts already built into each side of the racing hull.
        for (let j = -3; j <= 3; j++)
          g.box([j * 0.67 + 0.7, 0.043, d * 2.08], [0.178, 0.077, 0.55], e, [0, d * 0.462, 0])
      } else
        for (let j = -2; j <= 2; j++) {
          const x = j * 0.775
          g.rod([x, 0.621, d * 0.618], [x + 0.426, 0.081, d * 1.684], 0.042, f)
          g.box([x + 0.428, 0.091, d * 1.67], [0.141, 0.069, 0.442], e, [0, d * 0.352, 0])
        }
      crest(g, d * 2.332, 0.968, 0, 0.359, c)
    } else if (kind === 2) {
      g.rod([d * 0.437, 0.396, -0.31], [d * 0.437, 0.918, 0.292], 0.046, f)
      for (let j = -2; j <= 2; j++)
        g.rod([d * 0.437, 0.857, j * 0.114 + 0.198], [d * 0.534, 0.195, j * 0.141 + 0.36], 0.016, l)
      g.rock([d * 0.521, 0.209, 0.548], [0.099, 0.088, 0.096], c)
    } else {
      g.rod([d * 0.278, 0.191, -0.24], [d * 0.278, 0.886, -0.24], 0.042, f)
      g.box([d * 0.278, 0.759, -0.245], [0.216, 0.253, 0.057], c)
      g.box([d * 0.278, 0.868, -0.245], [0.246, 0.046, 0.069], e)
    }
  }
  kit.special?.(g, kind === 1 ? 'warship' : kind === 2 ? 'fish' : 'ferry', c)
  bake(root, g)
  return root
}

// Use the very same device as the Hall, sentries and warships when a
// character hoists her colours away from home.
export function courtCrest(g: Batch, style: string, x: number, y: number, z: number, r: number) {
  const kit = kits.find((k) => k.land === style)
  kit?.crest(g, x, y, z, r, kit.light)
}

export function workwear(style: string) {
  const k = kits.find((k) => k.land === style)
  return k && ([k.cloth, k.edge, k.light] as const)
}
