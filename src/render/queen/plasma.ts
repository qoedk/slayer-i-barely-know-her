import { Color, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial } from 'three'
import { trims } from '../../data/wardrobe'
import type { QueenDesign } from '../../data/queen'
import { courtBeard } from './beards'
import { Sculpt, tau, glint, gold, type P, type Era } from './sculpt'
import { orbit as circuit } from './regent'

const { cos, sin, PI, max } = Math
const depth = 0x201151,
  royal = 0x532db8,
  violet = 0x9966ff,
  pulse = 0x48f8ff,
  ice = 0xe6ffff,
  coral = 0xff62ac
const pair = [-1, 1]
const point = (x: number, y: number, z: number, r: number, g: Sculpt, colour: number) => {
  g.ball([x, y, z], [r * 0.24, r, r * 0.18], colour, 6)
  g.ball([x, y, z], [r * 0.73, r * 0.23, r * 0.18], colour, 6)
}
function orbit(g: Sculpt, rx: number, rz: number, y: number, c: number, r: number, tilt = 0) {
  const p: P[] = []
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * tau
    p.push([rx * sin(a), y + tilt * sin(a), rz * cos(a)])
  }
  g.line(p, r, c, 6, 56)
}

// A wave travels down all the streamers. Two precomputed directions keep the
// lights on the same curves and leave their attachment points stationary.
function jellyArms(parent: Group, age: Era, staged: boolean) {
  const skirt = new Sculpt()
  const limbs: { arm: Group; s: number; wrist: P }[] = []
  const n = 8 + 2 * age
  for (let i = 0; i < n; i++) {
    const a = (tau * (i + 0.5)) / n
    // Cut two front streamers from the same sculpture only for hand-to-hand
    // scenes. Ordinary matches retain their single morphing mesh.
    const g = staged && (i === 1 || i === n - 2) ? new Sculpt() : skirt
    const billow = i % 2 === 0,
      flank = Math.abs(sin(a))
    const length = 44 + 6 * sin(3 * a) + 6 * flank + (billow ? 3 : -6)
    const ink = billow ? 0x6741bd : 0xc769fc
    const path: P[] = [],
      radii: number[] = []
    for (let j = 0; j <= 15; j++) {
      const k = j / 15
      const curl = k * PI * 2.15 + a * 3
      const r = 9 + (7 + age * 2.6) * k + sin(curl) * k * 6
      const x = r * sin(a) + k * 5 * cos(curl)
      const z = r * cos(a) * 0.71 - 3 * k + 4 * k * sin(curl)
      const p: P = [x, 62 - length * k, z]
      const width = (billow ? 3.9 : 2.56) * (1 - k * 0.92) * (0.92 + 0.26 * cos(curl))
      path.push(p)
      radii.push(width)
      if (j % 3 === 2 && j > 3)
        g.ball([x + sin(a) * width, p[1], z + cos(a) * width], [0.93, 1.14, 0.86], billow ? pulse : glint, 7)
      if (j === 15) g.ball(p, [1.16, 1.62, 1.16], billow ? pulse : coral, 8)
    }
    g.line(path, radii, (u, v) => (u < 0.21 ? pulse : v > 0.83 ? 0xaaaaff : ink), 9, 37)
    if (g !== skirt) {
      const arm = g.addTo(parent, path[0]!)
      const s = sin(a) < 0 ? -1 : 1
      arm.name = 'pelagia-grip'
      limbs.push({ arm, s, wrist: path.at(-1)! })
    }
  }
  limbs.sort((a, b) => a.s - b.s)
  const g = skirt
  // Split, pleated feeding arms form a skirt without a human body underneath.
  for (let i = 0; i < 6; i++) {
    const a = (tau * i) / 6
    g.surface(
      14,
      32,
      (u, v) => {
        const angle = a + 0.51 * (2 * u - 1) + 0.5 * sin(6 * v + i)
        const r = 7 + 6 * sin(PI * v) + v * age * 2 + 1.6 * cos(5 * PI * u + 11 * v)
        return [sin(angle) * r, 67 - (32 + 5 * cos(3 * a)) * v + v * 1.65 * cos(5 * PI * u), cos(angle) * r]
      },
      (u, v) => (u < 0.08 || u > 0.92 || v > 0.9 ? pulse : i % 2 ? 0xa272ff : royal),
    )
  }
  const mesh = g.addTo(parent).children[0] as Mesh
  mesh.name = 'pelagia-streamers'
  const geo = mesh.geometry,
    pos = geo.getAttribute('position')
  geo.morphTargetsRelative = true
  geo.morphAttributes.position = [0, PI / 2].map((phase) => {
    const values = new Float32Array(pos.count * 3)
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i)
      const w = max(0, (62 - y) / 58),
        a = 0.097 * y + 0.061 * x + 0.116 * z + phase
      values.set([6 * w * sin(a), 2.6 * w * cos(a), 3.7 * w * cos(a)], 3 * i)
    }
    return new Float32BufferAttribute(values, 3)
  })
  mesh.updateMorphTargets()
  function animate(t: number, walk: number, flourish: number) {
    const a = t * 3.1,
      gain = 0.84 + 0.58 * walk + 0.51 * flourish
    mesh.morphTargetInfluences![0] = gain * cos(a)
    mesh.morphTargetInfluences![1] = gain * sin(a)
    // Pivot around the attachment under the bell. Rotating around the
    // floor would displace the roots when she accelerates.
    const tip = 0.025 * sin(t * 2.6) + 0.27 * walk
    for (const { arm, s } of limbs)
      arm.rotation.set(-0.74 - 0.11 * sin(a + s) - 0.31 * flourish, 0, s * (0.32 + 0.1 * cos(a)))
    mesh.rotation.x = tip
    mesh.position.set(0, 62 * (1 - cos(tip)), -62 * sin(tip))
  }
  return { animate, limbs }
}

function mantle(parent: Group, age: Era, dye?: number) {
  const radius = [21, 24, 27, 31][age]!
  const jelly = new Sculpt(),
    lining = new Sculpt()
  const indigo = new Color(dye ?? royal),
    blue = dye === undefined ? new Color(pulse) : indigo.clone().lerp(new Color(ice), 0.38),
    mix = new Color()
  // A translucent scalloped bell with radial canals and an inner bioluminescent rim.
  const dome = (u: number, v: number): P => {
    const a = tau * u
    const r = radius * cos((PI / 2) * v) * (1 + 0.05 * cos(12 * a) * (1 - v))
    return [r * sin(a), 82 + 23 * sin((PI / 2) * v) + 2.2 * (1 - v) * cos(12 * a), r * 0.91 * cos(a) - 1]
  }
  jelly.surface(
    96,
    23,
    dome,
    (u, v) => mix.copy(indigo).lerp(blue, 0.15 + v * 0.45 + 0.32 * cos(u * tau * 12) ** 4),
    true,
  )
  const top = jelly.addTo(parent, [0, 82, -1], 0.22)
  const mesh = top.children[0] as Mesh
  const glass = mesh.material as MeshStandardMaterial
  glass.transparent = true
  glass.opacity = 0.53
  glass.depthWrite = false
  mesh.castShadow = false
  mesh.name = 'pelagia-bell'
  mesh.renderOrder = 1
  const rim: P[] = []
  for (let i = 0; i <= 96; i++) rim.push(dome(i / 96, 0))
  lining.line(rim, 1.24, dye ?? pulse, 8, 104)
  for (let i = 0; i < 12; i++) {
    const u = (i + 0.5) / 12
    const line: P[] = [],
      width: number[] = []
    for (let j = 0; j <= 10; j++) {
      line.push(dome(u, j / 10))
      width.push(0.39 + 0.46 * cos(j * 0.69) ** 2)
    }
    lining.line(line, width, i % 3 ? (dye ?? 0x81d0fc) : ice, 6, 19)
    lining.ball(line[0]!, [1.65, 1.88, 1.65], i % 3 ? ice : coral, 9)
    for (const k of [0.31, 0.66]) lining.ball(dome(u + 0.035, k), [0.65, 0.8, 0.65], ice, 7)
  }
  lining.addTo(parent)
}

function luminescence(parent: Group, design: QueenDesign, age: Era) {
  const g = new Sculpt()
  const head = new Group()
  head.position.set(0, 74, 0)
  head.name = 'pelagia-constellation'
  parent.add(head)
  g.ball([0, 2, -1], [16.8, 17.4, 14.4], (u, v) => (v > 0.64 ? 0x7d47c9 : depth), 36)
  // The opaque central lens is just below the glass rim.
  g.ball([0, -1.7, 7], [15.4, 10.75, 9.75], 0x342379, 30)
  g.ball([0, -2.16, 8.35], [14.93, 9.85, 9.13], depth, 30)
  const blush = pair.map((s) => {
    const lights = new Sculpt()
    for (let k = -1; k <= 1; k++)
      lights.ball([s * k * 1.77, -0.07 + 0.36 * (k + 1), -0.71 * k], [0.82, 0.77, 0.66],
        k === -1 ? 0xffc7ea : coral, 9)
    const cheek = lights.addTo(head)
    cheek.name = 'stella-blush'
    cheek.position.set(s * 8.44, -6.03, 15.26)
    const glow = (cheek.children[0] as Mesh).material as MeshStandardMaterial
    glow.emissive.set(0xff3995)
    return { cheek, glow }
  })
  const eyes = pair.map((s) => {
    const lens = new Sculpt()
    lens.ball([0, 0.1, 0], [4.62, 5.51, 2.4], 0xba70f2, 19)
    lens.ball([0, -0.28, 0.6], [4.4, 4.76, 2.53], pulse, 23)
    lens.ball([0, 0, 1.14], [3.83, 4.33, 2.25], 0x130c44, 22)
    lens.ball([0.7 * s, -0.6, 2.7], [2.5, 2.5, 0.85], royal, 12)
    lens.ball([0, 0, 2.75], [1.84, 2.24, 1.08], 0x110b27, 15)
    lens.ball([-0.99, 1.41, 3.54], [1.02, 1.11, 0.42], ice, 12)
    lens.ball([1.13, -1.39, 3.72], [0.48, 0.5, 0.21], 0x9fffff, 8)
    for (let j = 0; j < 3; j++)
      lens.line(
        [
          [s * (2.5 + 0.47 * j), 3.3 - 0.29 * j, 1.25],
          [s * (4.24 + 0.61 * j), 5 - j * 0.35, 1],
          [s * (4.81 + 0.88 * j), 6.74 - 0.55 * j, 0.39],
        ],
        [0.44, 0.39, 0.04],
        0xe9a8ff,
        5,
        8,
      )
    const eye = lens.addTo(head)
    eye.position.set(s * 7.23, -0.33, 14.49)
    eye.rotation.y = s * 0.21
    eye.name = 'pelagia-lens'
    for (let j = 0; j < 3; j++) {
      const a = 1.14 + j * 0.68
      g.ball(
        [s * 16.34 * sin(a), 1.2 * sin(3 * a), 14.18 * cos(a) - 1],
        [1.86, 1.98, 1.94],
        j % 2 ? pulse : ice,
        10,
      )
    }
    return eye
  })
  g.line(
    [
      [-2.53, -3.93, 17.55],
      [-1.85, -4.64, 17.6],
      [0, -5.27, 17.48],
      [1.85, -4.64, 17.6],
      [2.89, -3.47, 17.55],
    ],
    [0.13, 0.53, 0.62, 0.56, 0.11],
    0xff94d3,
    8,
    18,
  )
  point(0, 4.1, 16.56, 2.62, g, glint)
  for (let i = 0; i < 8; i++) {
    const a = (tau * i) / 8
    const x = 18 * sin(a),
      z = 16 * cos(a) - 3
    const y = 5 + sin(a * 3) * 2.5
    g.line([[x * 0.72, 0, z * 0.62], [x, y - 8, z]], [0.86, 0.56], violet, 6)
    g.ball([x, y - 8, z], [2.33, 3, 2.33], age % 2 ? coral : violet)
  }
  // Hair colour in the wardrobe changes the luminous inner filaments.
  const filament = trims.pelagia[design.wig]
  for (let i = 0; i < 7; i++) {
    const a = (tau * i) / 7,
      r = 10
    g.line(
      [
        [0, 1, 0],
        [r * sin(a), 12, r * cos(a)],
        [r * sin(a + 0.45), 20, r * cos(a + 0.45)],
        [2 * sin(a), 25, 2 * cos(a)],
      ],
      [1.4, 3.21, 2.67, 0.2],
      filament,
      9,
      16,
    )
  }
  g.addTo(head)
  const jaw = new Group()
  head.add(jaw)
  jaw.position.set(0, -2.29, 7.77)
  jaw.scale.set(1.35, 1.29, 1.23)
  const beard = design.beard ? courtBeard(jaw, design) : undefined
  function animate(t: number, walk: number, flourish: number) {
    head.rotation.x = head.rotation.z = 0
    head.rotation.y = 0.065 * sin(1.2 * t) + 0.21 * flourish
    const glance = 1 - 0.93 * max(0, 1 - Math.abs((t % 4.17) - 2.27) / 0.16)
    const flash = 0.16 + 0.39 * (1 + sin(3.47 * t)) + 0.78 * flourish
    for (const { cheek, glow } of blush) {
      cheek.scale.set(1, 0.69 + flash * 0.46, 1 + 0.27 * flash)
      glow.emissiveIntensity = flash
    }
    for (const eye of eyes) {
      eye.position.y = -0.33
      eye.scale.y = glance * (1 + 0.074 * flourish)
    }
    beard?.(t, flourish, walk * sin(t * 3))
  }
  function expression(blink: number, left: number, right: number) {
    for (const eye of eyes) {
      eye.scale.y *= 1 - 0.93 * blink
      eye.position.y += eye.position.x < 0 ? left : right
    }
  }
  return { head, animate, expression }
}

function stellarCrown(parent: Group, age: Era) {
  const g = new Sculpt()
  const vanes: { fin: Group; s: number }[] = []
  const fan = (t: number, flourish: number) => {
    for (const { fin, s } of vanes) {
      fin.rotation.z = s * (0.17 * sin(2.58 * t - 0.42) + 0.11 * flourish)
      fin.rotation.y = s * 0.15 * cos(2.58 * t - 0.8)
    }
  }
  const r = 21 + 3 * age
  for (const s of pair) {
    if (age === 1 || age === 3) {
      const rays = new Sculpt()
      // Fan vanes flare out behind the glass. They leave the forward rim unobstructed.
      for (let j = 0; j < (age === 1 ? 2 : 4); j++) {
        const h = 12 + 8 * age - 6 * j,
          w = 13 + 4 * age + 2 * j
        const blade = (u: number, v: number): P => [
          s * (r * 0.69 + w * v + (u - 0.5) * 8 * sin(PI * v)),
          74 + v * h + 8 * sin(u * PI) * sin(PI * v) - j * 5,
          -7 - j * 2 - v * 6,
        ]
        rays.line([[s * 9.5, 73, -6.73], [s * 14.66, 73 - j * 2.23, -8.13], blade(0.5, 0)],
          [1.73, 1.27, 1.43], j % 2 ? pulse : violet, 7)
        rays.surface(
          9,
          18,
          blade,
          (u, v) => (u < 0.1 || u > 0.9 || v > 0.9 ? ice : j % 2 ? 0x22bdda : violet),
          false,
          s === -1,
        )
        rays.line(
          [blade(0.5, 0), blade(0.5, 0.4), blade(0.5, 0.73), blade(0.5, 1)],
          [1.53, 1.12, 0.89, 0.06],
          j % 2 ? pulse : glint,
          7,
        )
        rays.ball(blade(0.5, 1), [1.32, 1.34, 1.42], glint, 8)
      }
      const fin = rays.addTo(parent, [s * 9.5, 73, -6.73])
      fin.name = 'pelagia-fan'
      vanes.push({ fin, s })
    }
    g.line(
      [
        [s * 6, 101, 0],
        [s * 10, 107, 0],
        [s * 8, 111, 1],
      ],
      [1.32, 0.81, 0.38],
      pulse,
      8,
    )
    g.ball([s * 8, 111, 1], [1.83, 1.9, 1.9], coral)
  }
  if (!age) {
    g.ball([0, 104.16, 1.3], [5.3, 1.92, 5.1], 0xcf68c2)
    point(0, 108.7, 1, 4.46, g, glint)
  } else if (age === 1) {
    orbit(g, 14, 13, 105, gold, 1.25, 4)
    g.ball([0, 109, 0], [5.6, 5.36, 5.41], 0x393194, 16)
    orbit(g, 9.87, 8.5, 109, pulse, 0.75, -3.6)
  } else {
    const n = age === 2 ? 7 : 11
    orbit(g, 16, 15, 101, gold, 1.52)
    for (let i = 0; i < n; i++) {
      const a = (tau * i) / n
      const x = sin(a),
        z = cos(a),
        h = 114 + (1 + cos(3 * a)) * 3
      g.line(
        [
          [12 * x, 101, 12 * z],
          [17 * x, 106, 17 * z],
          [20 * x, h, 20 * z],
        ],
        [3.89, 2.24, 0.5],
        gold,
        8,
      )
      g.ball([20 * x, h, 20 * z], [2.29, 2.29, 2.29], i % 2 ? pulse : coral)
    }
    g.ball([0, 113, 0], [8, 8, 8], 0xd35edc, 19)
    orbit(g, 14, 12, 113, glint, 0.89, -5)
    point(0, 124.4, 0, 5.9, g, ice)
  }
  g.addTo(parent)
  if (age < 2) return fan
  const ring = new Sculpt()
  orbit(ring, r + 7, r + 4, 0, glint, 0.56, 6)
  for (let i = 0; i < 16; i++) {
    const a = (tau * i) / 16,
      x = (r + 7) * sin(a),
      z = (r + 4) * cos(a)
    const d = i % 4 ? 1 : 2.79
    ring.ball([x, 6 * sin(a), z], [d, d, d], i % 3 ? pulse : coral, 8)
  }
  const spinner = ring.addTo(parent)
  spinner.name = 'stellar-ring'
  spinner.position.y = 99
  if (age === 3) {
    const disc = new Sculpt()
    for (let i = 0; i < 28; i++) {
      const a = (tau * i) / 28,
        r = 49 + 4 * sin(7 * a)
      const x = r * sin(a),
        y = 82 + r * cos(a)
      if (i % 2) point(x, y, -28, 3.8, disc, i % 3 ? glint : ice)
      else disc.ball([x, y, -28], [2.5, 2.5, 2.5], i % 4 ? coral : pulse)
    }
    const track: P[] = Array.from({ length: 57 }, (_, i) => [
      48 * sin((i * tau) / 56),
      82 + 48 * cos((i * tau) / 56),
      -28,
    ])
    // Give the stars a darker track on pale terrain.
    disc.line(track, 1.14, depth, 6, 56)
    disc.line(track.map(([x, y, z]) => [x, y, z + 1]), 0.61, 0xbc9dff, 6, 56)
    disc.addTo(parent)
  }
  return (t: number, flourish: number) => {
    fan(t, flourish)
    spinner.rotation.set(0.16 * sin(t * 1.72), t * 0.7, 0.19 + flourish * 0.31)
  }
}

// A smaller comet jelly leads with its bell. A contraction drives the
// little jet, then the five trailing limbs fan out again as the bell fills.
function comet(parent: Group) {
  const pulseHead = new Sculpt()
  pulseHead.ball([0, 0, 0], [8.14, 8.41, 12.26], depth, 19)
  pulseHead.ball([0, 0, 3.26], [8.91, 8.97, 9.91], violet, 19)
  for (const s of pair) {
    pulseHead.ball([s * 5.76, 1.12, 9.51], [2.91, 3.67, 2.64], depth, 11)
    pulseHead.ball([s * 6.36, 1.42, 10.77], [1.71, 2.47, 1.83], pulse, 10)
    pulseHead.ball([s * 6.48, 2.41, 12.21], [0.61, 0.79, 0.61], ice, 7)
  }
  point(0, 2.21, 12.72, 2.84, pulseHead, ice)
  const little = pulseHead.addTo(parent)
  little.name = 'pelagia-companion'
  const canopy = new Sculpt()
  canopy.surface(48, 16, (u, v) => {
    const a = u * tau, span = (12.27 + 1.22 * cos(a * 6)) * cos(v * PI * 0.5)
    return [span * sin(a), span * cos(a), -4.11 + 12.22 * sin(v * PI / 2)]
  }, (u, v) => v < 0.09 ? pulse : v > 0.58 ? violet : cos(u * tau * 6) > 0 ? coral : 0x8038aa, true)
  for (let i = 0; i < 6; i++) {
    const a = i * tau / 6
    canopy.ball([13.21 * sin(a), 13.21 * cos(a), -4.12], [1.47, 1.53, 1.37], ice, 8)
  }
  const cap = canopy.addTo(little)
  cap.name = 'comet-bell'
  const streamers = Array.from({ length: 5 }, (_, i) => {
    const a = tau * i / 5
    const f = new Sculpt()
    const l = 17 + 3.53 * cos(2 * a)
    f.line([[0, 0, 0], [2.38 * sin(a), 2.38 * cos(a), -l * 0.4],
      [3.62 * cos(a), -3.62 * sin(a), -l * 0.79], [0.66 * sin(a), 0.66 * cos(a), -l]],
      [1.63, 1.36, 0.83, 0.26], i % 2 ? coral : pulse, 7, 17)
    f.ball([0.66 * sin(a), 0.66 * cos(a), -l], [1.67, 1.54, 2.01], i % 2 ? glint : ice, 8)
    const limb = f.addTo(little)
    limb.name = 'comet-limb'
    limb.position.set(6.31 * sin(a), 6.31 * cos(a), -4.74)
    return { limb, a }
  })
  const jet = new Sculpt()
  for (let i = 0; i < 6; i++) {
    const a = i * tau / 6
    jet.ball([1.37 * sin(a), 1.37 * cos(a), -7.76 - i * 2.48],
      [1.88 - i * 0.27, 1.88 - i * 0.27, 2.98 - i * 0.35], i % 2 ? pulse : ice, 8)
  }
  const thrust = jet.addTo(little)
  thrust.name = 'comet-jet'
  thrust.position.z = -5.47
  return (time: number, walk: number, flourish: number, reveal: number) => {
    const phase = tau * time
    const beat = cos(phase)
    const clock = time + 0.105 * sin(phase)
    const turn = circuit(little, clock, reveal, { front: 81, flank: 95, rear: 103, low: 34, high: 119 })
    little.position.y += (6.6 + 2.39 * walk) * sin(3 * turn + 0.64)
    little.rotation.z += 0.46 * sin(phase / 2)
    little.rotation.x += 0.16 * sin(phase) - 0.09 * flourish
    cap.scale.set(1 - 0.23 * beat, 1 - 0.23 * beat, 1 + 0.17 * beat)
    thrust.scale.z = 0.62 + 0.49 * beat
    for (const { limb, a } of streamers) {
      const sway = 0.16 - 0.21 * beat
      limb.rotation.x = sway * cos(a) + 0.21 * sin(phase - 0.82 + a)
      limb.rotation.y = -sway * sin(a) + 0.22 * cos(phase - 1.1 + a)
    }
  }
}

export function plasma(age: Era, design: QueenDesign, staged = false, dye?: number) {
  const root = new Group(),
    colony = new Group(),
    body = new Group(),
    bell = new Group()
  root.add(colony)
  colony.add(body)
  body.add(bell)
  root.name = 'pelagia'
  colony.scale.setScalar(0.0245)
  const trail = jellyArms(body, age, staged)
  const look = luminescence(body, design, age)
  mantle(bell, age, dye)
  const diadem = stellarCrown(bell, age)
  const visitor = age === 3 ? comet(colony) : undefined
  function animate(t: number, walk: number, flourish: number, reveal = 1) {
    const beat = 2.58 * t,
      jet = sin(beat),
      swell = (1 + 0.38 * walk) * 0.044 * jet
    body.position.z = 0
    body.position.y = 8.61 + 2.3 * cos(beat) + 6.25 * flourish
    body.rotation.set(
      -0.053 + 0.091 * walk + 0.035 * cos(beat),
      0.051 * sin(1.25 * t),
      0.048 * sin(1.93 * t) + 0.07 * flourish,
    )
    bell.scale.set(1 + swell, 1 - swell * 0.63, 1 + swell)
    bell.position.y = swell * 51
    look.animate(t, walk, flourish)
    trail.animate(t, walk, flourish)
    diadem?.(t, flourish)
    visitor?.(t, walk, flourish, reveal)
  }
  animate(0, 0, 0)
  return { root, animate, pose: {
    model: colony, upper: body, head: look.head, expression: look.expression, sides: trail.limbs,
  } }
}
