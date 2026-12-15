import * as T from 'three'
import { Batch, canvasTexture, dice, shadow, tint, type V } from './craft'
export { washingLine } from './market/line'

const oak = 0x66371f,
  honey = 0xb4783e,
  brass = 0xf0af4a
const { PI, sin, cos } = Math

function canopy(fish: boolean) {
  const map = canvasTexture(576, (ctx) => {
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = i % 2 ? '#f8deb4' : fish ? '#2d6d73' : '#a8402a'
      ctx.fillRect(i * 64, 0, 64, 576)
      ctx.fillStyle = i % 2 ? '#dca460' : '#ffce87'
      for (const j of [4, 58]) ctx.fillRect(i * 64 + j, 0, 2, 576)
      ctx.fillStyle = '#55240d77'
      for (let j = 0; j < 576; j += 11) ctx.fillRect(i * 64, j, 2, 6)
    }
    ctx.fillStyle = '#dca054'
    ctx.fillRect(0, 546, 576, 16)
    ctx.fillStyle = '#ffde9a'
    ctx.fillRect(0, 550, 576, 4)
    ctx.fillStyle = '#4226091c'
    for (let i = 0; i < 576; i += 4) {
      ctx.fillRect(0, i, 576, 1)
      ctx.fillRect(i, 0, 1, 576)
    }
  })
  map.anisotropy = 4
  const fabric = new T.PlaneGeometry(1, 1, 90, 16)
  const p = fabric.getAttribute('position'),
    uv = fabric.getAttribute('uv')
  for (let i = 0; i < p.count; i++) {
    const u = uv.getX(i),
      v = 1 - uv.getY(i)
    // Pull the four corners taut, letting the strips bow and scallop at the edge.
    const forward = Math.min(1, v / 0.75),
      fall = Math.max(0, 4 * v - 3)
    const belly = sin(PI * forward)
    const pleat = sin(u * 9 * PI) ** 2
    p.setXYZ(
      i,
      (u - 0.5) * 1.79,
      1.635 -
        0.136 * forward -
        0.042 * belly +
        0.018 * pleat -
        0.047 * sin(u * PI) -
        (0.107 + 0.07 * pleat) * fall,
      -0.413 + 0.659 * forward + 0.025 * fall + 0.02 * pleat * fall,
    )
  }
  fabric.computeVertexNormals()
  const mesh = new T.Mesh(fabric, new T.MeshStandardMaterial({ map, side: T.DoubleSide, roughness: 0.96 }))
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
}

// A cool back, a silver stripe and a pale belly keep the catch readable at harbour scale.
function herring(b: Batch, x: number, z: number, yaw: number, raised = false) {
  const at = (u: number, h: number, l: number): V => [
    x + cos(yaw) * u + sin(yaw) * l,
    0.785 + h - l * 0.245 + (raised ? 0.066 : 0),
    z + cos(yaw) * l - sin(yaw) * u,
  ]
  const skin = new T.SphereGeometry(1, 10, 8)
  const p = skin.getAttribute('position'),
    colours: number[] = []
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i),
      v = p.getY(i),
      w = p.getZ(i)
    p.setXYZ(i, ...at(0.074 * u * (1 + w * 0.32), 0.054 * v, 0.164 * w))
    const colour = u < -0.27 ? 0x2d6871 : u < 0 ? 0x83aeb0 : 0xe9ddc9
    colours.push(...tint(colour, 1 + 0.12 * v).toArray())
  }
  skin.setAttribute('color', new T.Float32BufferAttribute(colours, 3))
  skin.computeVertexNormals()
  b.add(skin, 0xffffff)
  for (const s of [-1, 1]) b.rod(at(0, 0, -0.116), at(0.067 * s, 0.006, -0.219), 0.018, 0x538588, 0.025, 5)
  b.ball(at(0.011, 0.043, 0.094), [0.019, 0.016, 0.02], 0xffd776)
  b.ball(at(0.011, 0.054, 0.096), [0.012, 0.011, 0.014], 0x1e1c1e)
}

function bakery(b: Batch) {
  for (let n = 0; n < 5; n++) {
    const x = (n % 3) * 0.233 - 0.6,
      y = n < 3 ? 0.799 : 0.917
    const centre = x + (n >= 3 ? 0.109 : 0)
    b.ball([centre, y, 0.065], [0.119, 0.095, 0.264], n % 2 ? 0xd98232 : 0xe8973f, [0.21, 0, 0])
    for (const z of [-0.103, 0, 0.103]) {
      b.ball(
        [centre, y + 0.09 - z * 0.21 - z * z * 0.63, 0.066 + z],
        [0.091, 0.012, 0.022],
        0xffdd94,
        [0.22, 0.34, 0],
      )
    }
  }
  for (const i of [0, 1, 2]) {
    for (const j of [0, 1]) {
      const x = 0.164 + 0.223 * i,
        z = j * 0.205 - 0.013,
        y = 0.81 - j * 0.047
      b.ball([x, y, z], [0.116, 0.097, 0.113], j % 2 ? 0xe69036 : 0xc56a24)
      for (const s of [-1, 1]) b.ball([x, y + 0.091, z], [0.081, 0.011, 0.017], 0xffda8b, [0, s * 0.785, 0])
    }
  }
  for (const n of [0, 1])
    b.add(
      new T.TorusGeometry(0.09, 0.036, 7, 18),
      n ? 0xe9a154 : 0xbd6223,
      [0.4, 0.903 + n * 0.062, 0.077],
      [1, 1, 1],
      [1.29, 0.17, 0],
    )
}

export function marketStand(kind: 'fish' | 'bread') {
  const root = new T.Group(),
    b = new Batch(),
    fish = kind === 'fish'
  const trim = fish ? 0x285962 : 0x9e3f2a
  for (const s of [-1, 1]) {
    const x = s * 0.775
    for (const z of [-0.327, 0.267]) {
      const h = z < 0 ? 1.56 : 1.447
      b.box([x, h / 2, z], [0.073, h, 0.074], oak)
      for (const y of [0.15, 0.52, 1.32]) b.box([x, y, z], [0.089, 0.046, 0.09], honey)
      b.box([x, 1.398, z], [0.08, 0.044, 0.086], brass)
    }
    b.rod([x, 0.949, -0.324], [x, 1.446, 0.123], 0.032, honey)
    b.rod([x, 1.554, -0.39], [x, 1.421, 0.267], 0.035, oak)
    b.rod([x, 1.414, 0.206], [s * 0.574, 1.413, 0.206], 0.03, honey)
    b.rod([x, 1.2, 0.26], [s * 0.574, 1.413, 0.206], 0.032, honey)
    b.box([x, 0.306, -0.002], [0.078, 0.306, 0.65], 0x8c4d28)
    b.box([x, 0.719, 0.023], [0.043, 0.12, 0.721], honey, [0.228, 0, 0])
  }
  for (let i = 0; i < 11; i++) {
    const x = (i - 5) * 0.136
    b.box(
      [x, 0.32, 0.326],
      [0.131, 0.401, 0.069],
      tint(i % 2 ? 0x9c5e33 : 0x92502b, 0.85 + 0.15 * cos(i * 12.23)),
    )
  }
  for (const y of [0.159, 0.533]) {
    b.box([0, y, 0.354], [1.645, 0.082, 0.061], oak)
    for (const x of [-0.765, -0.375, 0.375, 0.765]) b.rod([x, y, 0.377], [x, y, 0.394], 0.018, brass)
  }
  b.box([0, 0.588, 0], [1.697, 0.057, 0.79], honey, [0, 0, 0], 0.009)
  b.box([0, 0.677, 0.007], [1.515, 0.054, 0.666], 0x543119, [0.225, 0, 0])
  b.box([0, 0.722, 0.005], [0.042, 0.118, 0.695], honey, [0.225, 0, 0])
  b.box([0, 0.641, 0.36], [1.591, 0.094, 0.048], 0xb5753e)
  b.box([0, 0.814, -0.322], [1.59, 0.097, 0.047], honey)
  // Two rows of chipped ice or fresh buns in a pair of sloping trays.
  if (fish) {
    const r = dice(417)
    for (let i = 0; i < 58; i++) {
      const x = r(0.063, 0.703) * (i % 2 ? 1 : -1),
        z = r(-0.24, 0.285)
      b.rock([x, 0.715 - z * 0.228, z], [0.057, 0.029, 0.06], i % 3 ? 0x9ababe : 0xe4eded, [0, r(0, PI), 0])
    }
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) herring(b, s * (0.155 + 0.151 * i), 0.063, 0.17 * s + i * 0.042)
      for (let i = 0; i < 2; i++) herring(b, s * (0.231 + 0.312 * i), -0.016, -0.087 * s, true)
    }
  } else bakery(b)
  b.rod([-0.891, 1.546, -0.387], [0.891, 1.546, -0.387], 0.036, honey)
  b.rod([-0.89, 1.405, 0.192], [0.89, 1.405, 0.192], 0.033, oak)
  // A brass-edged trade badge over the counter.
  b.rod([0, 0.344, 0.369], [0, 0.344, 0.4], 0.197, brass, 0.197, 12)
  b.rod([0, 0.344, 0.399], [0, 0.344, 0.41], 0.172, trim, 0.172, 12)
  if (fish) {
    b.ball([0.018, 0.344, 0.407], [0.104, 0.058, 0.022], 0xffda88)
    b.ball([0.075, 0.353, 0.427], [0.014, 0.014, 0.009], oak)
    for (const s of [-1, 1])
      b.rod([-0.058, 0.344, 0.421], [-0.116, 0.344 + s * 0.055, 0.421], 0.01, brass, 0.023)
  } else {
    b.rod([0, 0.237, 0.415], [0, 0.449, 0.415], 0.01, brass)
    for (const s of [-1, 1])
      for (let n = 0; n < 3; n++)
        b.ball([0.034 * s, 0.304 + n * 0.055, 0.416], [0.021, 0.045, 0.012], 0xffdb8b, [0, 0, -s * 0.85])
  }
  const base = shadow(2.6, 1.19, 0.86)
  base.position.y = 0.019
  if(fish){
    for(const s of [-1,1]){
      b.rod([s*.76,1.47,-.32],[s*.76,1.98,-.32],.045,oak)
      b.rod([s*.76,1.98,-.32],[0,2.19,-.32],.035,honey)
      for(let j=0;j<3;j++){
        const x=s*(.17+.21*j)
        b.rod([x,2.16-j*.06,-.32],[x,1.92-j*.06,-.32],.012,honey)
        b.ball([x,1.87-j*.048,-.32],[.062,.129,.048],0x81b3ba)
      }
    }
  }
  root.add(b.mesh(), canopy(fish), base)
  return root
}

export function timberPile() {
  const root = new T.Group(),
    b = new Batch(),
    r = dice(721)
  for (let row = 0; row < 3; row++) {
    const count = 5 - row
    for (let log = 0; log < count; log++) {
      const x = (log - (count - 1) * 0.5) * 0.234,
        y = 0.116 + 0.198 * row
      const length = r(0.305, 0.372)
      const radius = r(0.112, 0.12)
      b.rod([x, y, -length], [x, y, length], radius, tint(0x754327, r(0.75, 1.4)), radius, 10)
      for (const s of [-1, 1]) {
        const z = length * s
        b.rod([x, y, z], [x, y, z + s * 0.003], radius * 0.875, 0xeeb370, radius * 0.875, 10)
        for (const rad of [0.034, 0.069])
          b.add(new T.TorusGeometry(rad, 0.004, 3, 10), 0xad6d3e, [x + 0.008, y - 0.007, z + s * 0.005])
      }
      for (let i = 0; i < 6; i++) {
        const a = (PI * i) / 3
        const u = x + sin(a) * radius * 0.97,
          h = y + cos(a) * radius * 0.97
        b.rod([u, h, -length + 0.012], [u, h, length - 0.013], 0.009, 0x4f2e21, 0.008, 4)
      }
    }
  }
  for (const z of [-0.222, 0.222]) {
    for (const d of [-0.012, 0.012]) {
      b.rope(
        [
          [-0.59, 0.054, z + d],
          [-0.584, 0.169, z + d],
          [-0.339, 0.6, z + d],
          [0, 0.646, z + d],
          [0.339, 0.6, z + d],
          [0.584, 0.169, z + d],
          [0.59, 0.054, z + d],
        ],
        0.015,
        0xbe9154,
        22,
      )
    }
  }
  const shade = shadow(1.94, 1.159, 0.8)
  shade.position.y = 0.014
  root.add(b.mesh(), shade)
  return root
}
