// bun tools/voxel-atlas.ts. Orthographic voxel rasteriser, no browser or art dependencies.
import { deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'
import { sequences, frames, type Sequence } from '../src/data/voxels'
const size = 96,
  width = frames * size,
  height = sequences.length * size
const rgba = Buffer.alloc((width * 4 + 1) * height)
const gold = 0xffc448,
  amber = 0xe88c32,
  wood = 0xb76531,
  oak = 0x794126,
  grey = 0x95acbe,
  stone = 0x657484,
  red = 0xe65337,
  cyan = 0x4af5ee,
  white = 0xfff0c3,
  green = 0x70bb46,
  sea = 0x2889af,
  teal = 0x199488,
  plum = 0x8545bb,
  ink = 0x30324a

function draw(kind: Sequence, f: number, row: number) {
  const blocks = new Map<string, [number, number, number, number]>()
  const put = (x: number, y: number, z: number, c: number) => {
    blocks.set([x, y, z].join(','), [x, y, z, c])
  }
  function box(x: number, y: number, z: number, w: number, h: number, d: number, c: number) {
    for (let i = 0; i < w; i++)
      for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) put(x + i, y + j, z + k, c)
  }
  const bob = [0, 1, 2, 2, 1, 0][f]!,
    spark = [white, gold, amber, cyan, white, gold][f]!
  function boat() {
    for (let i = -4; i <= 4; i++) {
      const z = Math.abs(i) > 2 ? 1 : 0
      box(i, 1 + z, 0, 1, 1, 1, oak)
      for (const d of [-1, 1]) put(i, 2 + z, d, i % 2 ? wood : amber)
    }
    for (let i = 0; i < 5; i++) put(i - 2, 0, 2 + ((i + f) % 2), i === f % 5 ? white : sea)
  }
  function tool(pick: boolean) {
    const a = [-0.7, -0.45, 0, 0.49, 1.08, 0.54][f]!
    for (let n = 0; n < 6; n++) put(Math.round(n * Math.sin(a)) - 1, 2 + Math.round(n * Math.cos(a)), 1, wood)
    for (let n = -2; n <= 2; n++) {
      const x = Math.round(5 * Math.sin(a) + n * Math.cos(a)) - 1,
        y = 2 + Math.round(5 * Math.cos(a) - n * Math.sin(a))
      put(x, y, 1, n === 0 ? gold : grey)
      if (!pick || Math.abs(n) > 1) put(x, y - 1, 1, stone)
    }
  }
  function house(col: number, h = 4, w = 3) {
    box(-w, 0, -2, w * 2 + 1, 1, 5, stone)
    box(-w, 1, -2, w * 2 + 1, h - 1, 5, wood)
    for (const d of [-1, 1]) {
      box(d * w, 1, 2, 1, h - 1, 1, oak)
      put(d * (w - 1), 2, 2, bob === 2 ? white : gold)
    }
    box(0, 1, 2, 1, 2, 1, ink)
    for (let i = 0; i <= w; i++) box(-w + i, h + i, -2, 2 * (w - i) + 1, 1, 6, i === w ? gold : col)
    // A fluttering pennant and lit eaves give each miniature a six-pose loop.
    box(-w, h, -1, 1, 4, 1, oak)
    for (let j = 0; j < 3; j++) put(-w + j, h + 4 - Number((j + f) % 6 < 2), -1, j === 2 ? spark : red)
  }
  switch (kind) {
    case 'house':
      house(red)
      break
    case 'hall':
      house(teal, 5)
      for (const d of [-1, 1]) box(0, 8, d * 3, 1, 2, 1, gold)
      break
    case 'outpost':
      house(sea, 4, 2)
      box(3, 0, -1, 1, 5, 1, white)
      put(3, 5, -1, red)
      break
    case 'store':
      house(amber, 3)
      for (let n = 0; n < 3; n++) box(n, 0, 3, 1, n + 1, 1, gold)
      break
    case 'library':
      house(plum)
      for (let n = -2; n < 3; n++) box(n, 1, 3, 1, 2 + (n & 1), 1, [red, cyan, gold, green, white][n + 2]!)
      break
    case 'forge':
      house(ink, 3)
      box(2, 2, 0, 2, 5, 2, stone)
      put(2, 7 + (f % 3), 0, spark)
      box(-1, 1, 3, 3, 1, 1, red)
      break
    case 'sanctum':
      house(teal, 4)
      for (const d of [-1, 1]) {
        box(d * 3, 0, 3, 1, 2, 1, oak)
        put(d * 3, 2, 3, cyan)
        box(d, 6, -2, 1, 1, 6, plum)
        put(d, 8, 0, gold)
      }
      put(0, 8 + bob, 0, cyan)
      break
    case 'obelisk':
    case 'temple':
      box(-3, 0, -3, 7, 1, 7, stone)
      for (let j = 0; j < 8; j++) {
        const r = j < 2 ? 2 : j < 7 ? 1 : 0
        box(-r, j + 1, -r, r * 2 + 1, 1, r * 2 + 1, j === f + 1 ? cyan : j % 2 ? gold : amber)
      }
      if (kind === 'temple') for (const d of [-3, 3]) box(d, 1, 2, 1, 5, 1, white)
      put(0, 9, 0, spark)
      break
    case 'tower':
    case 'barracks':
      house(kind === 'tower' ? stone : red, kind === 'tower' ? 6 : 4, 2)
      if (kind === 'tower') for (let j = -2; j <= 2; j++) box(j, 5, 2, 1, j % 2 ? 1 : 2, 1, grey)
      else
        for (const d of [-1, 1]) {
          box(3, 0, d, 1, 5, 1, oak)
          put(3, 5, d, white)
        }
      break
    case 'wall':
    case 'gate':
      for (let i = -4; i <= 4; i++) {
        const post = Math.abs(i) >= 3
        box(i, 0, 0, 1, post ? 7 : kind === 'wall' ? 5 : 0, 2, i % 2 ? grey : stone)
        if (kind === 'gate' && !post) box(i, 1 + bob, 0, 1, 5 - bob, 1, i % 2 ? wood : oak)
        put(i, 5, 0, i === f - 3 ? spark : gold)
      }
      break
    case 'road':
    case 'bridge':
      for (let j = -4; j <= 4; j++) {
        box(j, 1, -2, 1, 1, 5, kind === 'road' ? (j % 2 ? stone : grey) : j % 2 ? wood : amber)
        put(j, 1, 0, j === f - 3 ? gold : oak)
      }
      if (kind === 'bridge') for (const d of [-2, 2]) box(-4, 3, d, 9, 1, 1, amber)
      break
    case 'farm':
    case 'grain':
      if (kind === 'farm') {
        box(-4, 0, -3, 9, 1, 7, green)
        box(-3, 1, -2, 3, 3, 3, white)
        box(-3, 4, -2, 3, 1, 3, red)
      }
      for (let n = -2; n <= 2; n++) {
        const h = 4 + ((n + 2) % 3),
          z = kind === 'farm' ? 2 : 0
        box(n, 0, z, 1, h, 1, green)
        box(n, h - 2, z, 1, 3, 1, n % 2 ? amber : gold)
        put(n + Number((n + f + 2) % 6 < 3), h + 1, z, n + 2 === f ? white : gold)
      }
      box(-1, 2, 1, 3, 1, 1, amber)
      put(f - 3, 7 + bob, 0, spark)
      break
    case 'yard':
    case 'timber':
      for (let i = -2; i <= 2; i++) {
        box(-3, i % 2 === 0 ? 1 : 2, i, 6, 1, 1, oak)
        put(3, i % 2 === 0 ? 1 : 2, i, amber)
      }
      if (kind === 'yard') {
        box(-2, 1, 0, 1, 7, 1, wood)
        for (let j = 0; j < 5; j++) {
          const r = 2 - Math.floor(j / 2)
          box(-2 - r, 4 + j, -r, 2 * r + 1, 1, 2 * r + 1, j % 2 ? teal : green)
        }
        put(f - 3, 5 + bob, 2, spark)
      } else tool(false)
      break
    case 'mine':
    case 'ore':
      for (let n = -3; n <= 3; n++) box(n, 0, -1, 1, 4 - Math.abs(n), 3, n % 2 ? grey : stone)
      if (kind === 'mine') {
        box(-1, 0, 1, 3, 3, 1, ink)
        box(-2, 3, 1, 5, 1, 1, wood)
        put(f - 3, 4 + bob, 1, spark)
      } else tool(true)
      put(2, 2, 1, cyan)
      break
    case 'range':
      house(green, 3)
      for (let i = -2; i <= 2; i++)
        for (let j = -2; j <= 2; j++)
          if (i * i + j * j <= 5) put(i, 3 + j, 3, i * i + j * j > 2 || (!i && !j) ? red : white)
      break
    case 'workshop':
      house(oak, 3)
      tool(false)
      break
    case 'harbour':
    case 'fish':
    case 'sail':
      boat()
      if (kind === 'fish') {
        box(-1, 3, 0, 1, 2, 1, red)
        put(-1, 5, 0, gold)
        box(0, 4, 0, 4, 1, 1, wood)
        box(3, 2 + bob, 1, 1, 1, 3, cyan)
        put(3, 3 + bob, 3, white)
        put(3, 2 + bob, 0, teal)
        put(f - 3, 0, 2, white)
      } else {
        box(0, 2, 0, 1, 7, 1, oak)
        for (let n = -2; n <= 2; n++) box(n, 4, (n + f) % 3 === 1 ? 1 : 0, 1, 4, 1, n % 2 ? white : red)
        if (kind === 'harbour') box(-3, 0, 2, 1, 6, 1, oak)
      }
      break
    case 'build':
    case 'mend':
      for (let j = 0; j < 3; j++) box(-3, j, 0, 5 + (j % 2), 1, 2, kind === 'build' ? wood : grey)
      tool(false)
      put(f - 3, 4 + bob, 2, spark)
      break
    case 'haul':
      box(-2, bob, -2, 5, 4, 5, wood)
      for (const h of [0, 3]) box(-2, bob + h, 2, 5, 1, 1, gold)
      box((f % 3) - 1, 4 + bob, 0, 1, 1, 1, spark)
      break
    case 'idle':
    case 'walk':
      for (const d of [-1, 1]) box(d, 0, kind === 'walk' ? d * (bob - 1) : 0, 1, 3, 1, oak)
      box(-1, 3, 0, 3, 2, 2, teal)
      box(-1, 5, 0, 3, 2, 2, amber)
      box(-1, 7, 0, 3, 1, 2, gold)
      put(f - 3, 8, 1, spark)
      break
    default: {
      const colour = {
        spirit: white,
        valour: gold,
        arcane: plum,
        wreck: wood,
        rubble: stone,
        crown: gold,
        mount: amber,
        sinking: cyan,
      }[kind]
      const crash = kind === 'wreck' || kind === 'rubble' || kind === 'sinking'
      for (let n = 0; n < 8; n++) {
        const a = (n * Math.PI) / 4 + f * 0.23,
          r = 1 + f * 0.58
        put(
          Math.round(r * Math.sin(a)),
          crash ? Math.max(0, 2 + bob - f + (n % 2)) : f + 1 + (n % 3),
          Math.round(r * Math.cos(a)),
          n % 3 ? colour : spark,
        )
      }
      if (kind === 'crown') {
        box(-2, 1 + f, 0, 5, 2, 1, gold)
        for (const d of [-2, 0, 2]) put(d, 3 + f, 0, amber)
      } else if (kind === 'valour') {
        box(-1, f, 0, 3, 3, 1, red)
        box(0, f + 1, 1, 1, 2, 1, white)
      } else if (kind === 'mount') {
        for (const d of [-1, 1]) box(d, f, 0, 1, 4, 1, amber)
        box(-1, f, 0, 3, 1, 1, gold)
      } else if (!crash) box(0, f + 1, 0, 1, 3, 1, colour)
    }
  }
  if (row < 21) put(f - 3, 1, 3, spark)
  if (kind === 'fish' || kind === 'sail') put(f - 3, 1, 3, white)
  const pixel = (x: number, y: number, c: number, k: number) => {
    if (x < 0 || x >= size || y < 0 || y >= size) throw Error(kind + ' clipped')
    const o = (row * size + y) * (width * 4 + 1) + 1 + 4 * (f * size + x)
    for (let i = 0; i < 3; i++) rgba[o + i] = Math.min(255, ((c >> (16 - 8 * i)) & 255) * k)
    rgba[o + 3] = 255
  }
  for (const [x, y, z, c] of [...blocks.values()].sort((a, b) => a[0] + a[2] + a[1] - b[0] - b[2] - b[1])) {
    const cx = 48 + 5 * (x - z),
      cy = 71 + 2 * (x + z) - 6 * y
    for (let i = -5; i < 5; i++) {
      const slope = Math.floor(Math.abs(i + 0.5) * 0.4)
      for (let j = -4 + slope; j < 6 - slope; j++)
        pixel(cx + i, cy + j, c, j < -slope ? 1.18 : i < 0 ? 0.94 : 0.68)
    }
  }
}
sequences.forEach((s, i) => {
  for (let f = 0; f < frames; f++) draw(s, f, i)
})
for (let row = 0; row < sequences.length; row++) {
  const poses = new Set<string>()
  for (let f = 0; f < frames; f++) {
    const lines = []
    for (let i = 0; i < size; i++) {
      const offset = (row * size + i) * (width * 4 + 1) + 1 + 4 * f * size
      lines.push(rgba.subarray(offset, offset + size * 4))
    }
    poses.add(Buffer.concat(lines).toString('base64'))
  }
  if (poses.size !== frames) throw Error(sequences[row] + ' has repeated poses')
}
const word = (n: number) => {
  const a = Buffer.alloc(4)
  a.writeUInt32BE(n >>> 0)
  return a
}
function chunk(type: string, data: Buffer) {
  const body = Buffer.concat([Buffer.from(type), data])
  let crc = -1
  for (const n of body) {
    crc ^= n
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
  }
  return Buffer.concat([word(data.length), body, word(~crc)])
}
writeFileSync(
  'public/voxel-atlas.png',
  Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([word(width), word(height), Buffer.from([8, 6, 0, 0, 0])])),
    chunk('IDAT', deflateSync(rgba)),
    chunk('IEND', Buffer.alloc(0)),
  ]),
)
