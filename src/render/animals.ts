import { type ColorRepresentation, DoubleSide, Group, MeshStandardMaterial, TorusGeometry } from 'three'
import { Batch, type V, tint, vec } from './craft'

const ink = 0x1d1521,
  cream = 0xffecd0,
  honey = 0xffbc47
const plumage = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.78 })
const sides = [-1, 1]
const { sin, cos } = Math

// Each batch is one moving part. Offsetting its geometry keeps the pivot at
// the joint, even for long feathers and the very tip of the cat's tail.
function joint(parent: Group, b: Batch, x = 0, y = 0, z = 0) {
  const m = b.mesh(plumage)
  m.geometry.translate(-x, -y, -z)
  m.position.set(x, y, z)
  parent.add(m)
  return m
}

// Actors can begin a reaction halfway through another one. Ease from the
// current pose, independently of frame rate, without interrupting the loop.
function response(rate: number) {
  let level = 0,
    previous: number | undefined
  return (t: number, on: boolean) => {
    const elapsed = previous === undefined || previous > t ? Infinity : t - previous
    previous = t
    level += (Number(on) - level) * (1 - Math.exp(-elapsed * rate))
    return level
  }
}

// Taper the outer half of each pinion to a narrow point.
function plume(b: Batch, base: V, end: V, width: number, c: ColorRepresentation, depth = width * 0.46) {
  const d = vec(...end).sub(vec(...base))
  const length = d.length()
  const p = vec(...base).lerp(vec(...end), 0.5)
  const g = b.flatBall([0, 0, 0], [width, depth, length * 0.5], c)
  const xyz = g.getAttribute('position')
  for (let i = 0; i < xyz.count; i++) {
    const k = xyz.getZ(i) / length
    xyz.setXYZ(i, xyz.getX(i) * (1 - k), xyz.getY(i) * (1 - k), xyz.getZ(i))
  }
  g.computeVertexNormals()
  g.rotateX(Math.asin(-d.y / length))
  g.rotateY(Math.atan2(d.x, d.z))
  g.translate(p.x, p.y, p.z)
}
function eye(b: Batch, p: V, r: number) {
  b.ball(p, [r, r, r], ink)
  b.ball([p[0] - 0.21 * r, p[1] + 0.45 * r, p[2] + 0.76 * r], [r * 0.3, r * 0.3, r * 0.3], 0xfff9df)
}
function feet(b: Batch, spread: number, height: number, colour: number) {
  for (const s of sides) {
    const u = s * spread
    b.rod([u, 0.021, 0], [u, height, -0.014], spread * 0.22, colour, spread * 0.27, 6)
    for (const toe of [-1, 0, 1])
      b.rod(
        [u, 0.016, -0.025],
        [u + 0.62 * toe * spread, 0.011, spread * 1.35],
        spread * 0.23,
        colour,
        spread * 0.115,
        6,
      )
  }
}

export function makeCat() {
  const root = new Group()
  const ginger = 0xcd5b21,
    stripe = 0x77301c,
    apricot = 0xf08b39
  const torso = new Batch()
  torso.ball([-0.035, 0.13, -0.055], [0.28, 0.138, 0.187], ginger)
  torso.ball([-0.149, 0.134, 0.003], [0.169, 0.144, 0.176], apricot)
  torso.ball([0.073, 0.136, -0.014], [0.142, 0.127, 0.153], cream)
  for (let i = 0; i < 5; i++) {
    const a = 0.43 * i - 0.42
    torso.rope(
      [
        [-0.144 - 0.17 * cos(a), 0.149, -0.166 * sin(a)],
        [-0.144 - 0.149 * cos(a), 0.195, -0.148 * sin(a)],
        [-0.146 - 0.084 * cos(a), 0.256, -0.076 * sin(a)],
      ],
      0.013,
      stripe,
      6,
    )
  }
  for (let i = 0; i < 3; i++) {
    const x = 0.074 * i - 0.137
    torso.rope(
      [
        [x, 0.226, -0.185],
        [x + 0.014, 0.261, -0.103],
        [x + 0.035, 0.263, -0.05],
      ],
      0.012,
      stripe,
      5,
    )
  }
  const body = joint(root, torso)
  const paws = new Batch()
  for (const s of sides) {
    const x = 0.086 + s * 0.061
    paws.ball([x, 0.052, 0.157], [0.062, 0.047, 0.09], cream)
    for (const dx of [-0.018, 0.018])
      paws.rod([x + dx, 0.076, 0.231], [x + dx, 0.051, 0.247], 0.003, 0xb96431)
  }
  const stretch = joint(root, paws, 0, 0, 0.068)
  const tail = new Batch()
  const curl: V[] = [
    [-0.273, 0.093, 0.028],
    [-0.271, 0.079, 0.114],
    [-0.214, 0.062, 0.197],
    [-0.139, 0.058, 0.222],
    [-0.058, 0.061, 0.225],
    [0.016, 0.063, 0.215],
  ]
  tail.rope(curl, 0.052, ginger, 17)
  for (let i = 1; i < curl.length - 1; i++) {
    const p = vec(...curl[i]!)
    const v = vec(...curl[i + 1]!)
      .sub(vec(...curl[i - 1]!))
      .normalize()
    tail.rod(
      p.clone().addScaledVector(v, -0.014).toArray(),
      p.clone().addScaledVector(v, 0.014).toArray(),
      0.054,
      stripe,
      0.054,
      10,
    )
  }
  tail.ball([0.018, 0.063, 0.215], [0.065, 0.054, 0.053], cream)
  const flick = joint(root, tail, -0.27, 0.09, 0.028)
  const face = new Group()
  root.add(face)
  const skull = new Batch(),
    eyes = new Batch()
  skull.ball([0, 0, 0], [0.159, 0.135, 0.138], apricot)
  for (const s of sides) {
    const base: V = [0.103 * s, 0.066, -0.018],
      tip: V = [0.148 * s, 0.188, -0.039]
    skull.rod(base, tip, 0.077, ginger, 0.009, 3)
    skull.rod([0.108 * s, 0.084, 0.013], [0.145 * s, 0.167, -0.018], 0.051, 0xfb9880, 0.005, 3)
    skull.ball([0.065 * s, -0.037, 0.067], [0.084, 0.061, 0.069], cream)
    skull.ball([0.028 * s, -0.047, 0.118], [0.05, 0.04, 0.039], 0xfff6e1)
    for (let j = 0; j < 2; j++) {
      const y = 0.023 * j - 0.019
      skull.rope(
        [
          [s * 0.151, y, 0.027],
          [s * 0.136, y - 0.009, 0.073],
          [s * 0.117, y - 0.011, 0.091],
        ],
        0.009,
        stripe,
        6,
      )
      skull.rod([s * 0.056, -0.045, 0.153], [s * 0.181, -0.032 - j * 0.034, 0.169], 0.0038, cream, 0.001, 4)
    }
    skull.rope(
      [
        [s * 0.035, 0.015, 0.136],
        [s * 0.073, 0.002, 0.123],
        [s * 0.108, 0.017, 0.103],
      ],
      0.006,
      ink,
      7,
    )
    eyes.ball([s * 0.071, 0.011, 0.123], [0.032, 0.034, 0.021], 0xb1b34d)
    eye(eyes, [s * 0.069, 0.013, 0.13], 0.023)
  }
  for (const i of [-1, 0, 1])
    skull.rope(
      [
        [i * 0.047, 0.125, 0],
        [i * 0.047, 0.11, 0.07],
        [i * 0.03, 0.077, 0.113],
      ],
      0.009,
      stripe,
      6,
    )
  skull.ball([0, -0.027, 0.158], [0.019, 0.013, 0.011], 0x773137)
  joint(face, skull)
  const lids = joint(face, eyes, 0, 0.011, 0.125)
  const wake = response(5)
  function animate(t: number, awake: boolean) {
    const a = wake(t, awake),
      breath = sin(t * 2.7),
      blink = Math.max(0, cos(t * 2.18)) ** 80
    body.scale.y = 1 + 0.042 * breath
    stretch.scale.z = 1 + 0.58 * a
    flick.rotation.z = 0.069 + 0.064 * breath + 0.34 * a * (1 + sin(t * 5))
    face.position.set(0.103 + a * 0.035, 0.201 + 0.126 * a + 0.006 * breath, 0.092)
    face.rotation.set(
      0.122 - 0.47 * a,
      -0.49 + 0.46 * a * (1 + sin(2.4 * t)),
      0.26 - 0.26 * a + 0.073 * sin(t * 3) * a,
    )
    lids.visible = a > 0.18
    lids.scale.y = Math.max(0.02, a * (1 - blink))
  }
  animate(0, false)
  return { root, animate }
}

export function makeGoose() {
  const root = new Group(),
    torso = new Batch(),
    bill = 0xf89120,
    white = 0xfff7df,
    velvet = 0x31314b
  feet(torso, 0.081, 0.224, bill)
  for (const s of sides) torso.ball([s * 0.081, 0.023, 0.042], [0.054, 0.021, 0.085], bill)
  torso.ball([0, 0.31, -0.02], [0.192, 0.191, 0.287], white, [0.18, 0, 0])
  for (let i = -2; i <= 2; i++)
    plume(torso, [i * 0.038, 0.33, -0.1], [i * 0.026, 0.484, -0.383 + Math.abs(i) * 0.03], 0.06, cream)
  torso.rope(
    [
      [0, 0.308, 0.112],
      [0, 0.439, 0.159],
      [0, 0.58, 0.122],
      [0, 0.712, 0.127],
    ],
    0.095,
    white,
  )
  torso.ball([0, 0.5, 0.143], [0.116, 0.122, 0.114], white)
  // Bow tie and velvet neckband.
  torso.rod([0, 0.555, 0.127], [0, 0.598, 0.127], 0.101, velvet, 0.102, 14)
  for (const s of sides) {
    torso.ball([s * 0.07, 0.57, 0.239], [0.082, 0.057, 0.032], velvet, [0, 0.15 * s, 0.23 * s])
    torso.rod([s * 0.02, 0.57, 0.269], [s * 0.1, 0.57, 0.265], 0.004, 0x645678, 0.009, 5)
  }
  torso.ball([0, 0.571, 0.26], [0.037, 0.035, 0.025], 0x17182a)
  torso.ball([0, 0.571, 0.283], [0.021, 0.021, 0.011], honey)
  joint(root, torso)
  const head = new Group()
  root.add(head)
  head.position.set(0, 0.633, 0.128)
  const skull = new Batch()
  skull.ball([0, 0.109, 0.024], [0.137, 0.135, 0.14], white)
  skull.ball([0, 0.068, 0.168], [0.087, 0.039, 0.127], bill)
  for (const s of sides) {
    eye(skull, [s * 0.084, 0.127, 0.13], 0.027)
    skull.rod([s * 0.042, 0.146, 0.151], [s * 0.11, 0.177, 0.105], 0.014, 0x382331, 0.007)
    skull.ball([s * 0.04, 0.101, 0.202], [0.009, 0.006, 0.017], 0x84372b)
  }
  // The monocle sits off centre so his raised eyebrow still reads.
  skull.add(new TorusGeometry(0.059, 0.009, 6, 20), honey, [0.089, 0.125, 0.158], [1, 1, 1], [0, 0.37, 0])
  skull.rope(
    [
      [0.139, 0.104, 0.138],
      [0.148, 0.019, 0.082],
      [0.12, -0.052, 0.035],
      [0.096, -0.064, -0.037],
    ],
    0.004,
    honey,
    10,
  )
  skull.ball([0.144, 0.103, 0.139], [0.011, 0.011, 0.012], honey)
  joint(head, skull)
  const beak = new Batch()
  beak.ball([0, 0.032, 0.176], [0.086, 0.024, 0.114], 0xc45612)
  const jaw = joint(head, beak, 0, 0.052, 0.088)
  const wings = sides.map((s) => {
    const b = new Batch()
    b.ball([s * 0.17, 0.326, -0.026], [0.073, 0.137, 0.188], 0xf2e5ce, [0.22, 0, 0])
    for (let i = 0; i < 5; i++)
      plume(
        b,
        [s * 0.203, 0.254 + i * 0.031, 0.043],
        [s * 0.222, 0.24 + i * 0.054, -0.218 - 0.035 * i],
        0.031,
        i % 2 ? white : 0xe9d8bd,
        0.038,
      )
    return joint(root, b, s * 0.143, 0.389, 0.072)
  })
  const stop = response(9)
  function animate(t: number, alert: boolean) {
    const a = stop(t, alert),
      honk = a * Math.max(0, sin(t * 11))
    head.rotation.set(
      -0.164 - 0.16 * a - 0.2 * honk,
      -0.35 * cos(t * 2.2) * (1 - a),
      0.127 * sin(t * 1.65) - 0.2 * a,
    )
    jaw.rotation.x = 0.39 * honk
    wings.forEach((wing, i) => {
      const s = sides[i]!,
        lift = a * (i ? 0.53 : 1)
      wing.rotation.set(
        0.052 * lift,
        -s * lift * 1.28,
        s * (lift * (0.62 + 0.15 * sin(t * 13)) + 0.014 * cos(t * 3)),
        'ZYX',
      )
    })
  }
  animate(0, false)
  return { root, animate }
}

export function makeRaven() {
  const root = new Group()
  const feathers = 0x192331,
    black = 0x141721
  const legs = new Batch()
  feet(legs, 0.046, 0.149, black)
  const claws = joint(root, legs, 0, 0.135, 0)
  const body = new Group()
  body.position.set(0, 0.202, 0)
  root.add(body)
  const b = new Batch()
  b.ball([0, 0, 0], [0.117, 0.12, 0.204], feathers, [0.15, 0, 0])
  b.ball([0, 0.055, 0.085], [0.112, 0.119, 0.122], 0x293449)
  for (let i = -2; i <= 2; i++) {
    plume(
      b,
      [0.021 * i, 0.026, -0.09],
      [0.04 * i, -0.039, -0.37 + 0.016 * Math.abs(i)],
      0.031,
      i % 2 ? feathers : black,
      0.018,
    )
    b.ball([0.033 * i, 0.002, 0.166 - Math.abs(i) * 0.02], [0.025, 0.06, 0.02], i % 2 ? 0x303d5c : feathers, [
      0.24,
      0,
      0.08 * i,
    ])
  }
  joint(body, b)
  const head = new Group()
  body.add(head)
  head.position.set(0, 0.121, 0.121)
  const face = new Batch()
  face.ball([0, 0.04, 0.031], [0.106, 0.102, 0.107], black)
  face.ball([0, 0.074, 0.038], [0.102, 0.067, 0.095], 0x212e42)
  face.rod([0, 0.038, 0.11], [0, 0.008, 0.258], 0.05, 0x272635, 0.008)
  face.rope(
    [
      [0, 0.078, 0.099],
      [0, 0.055, 0.19],
      [0, 0.034, 0.24],
      [0, 0.004, 0.254],
    ],
    0.012,
    0x3c3b4a,
    10,
  )
  for (const s of sides) {
    face.ball([s * 0.078, 0.048, 0.095], [0.027, 0.026, 0.027], 0xedad50)
    eye(face, [s * 0.077, 0.047, 0.107], 0.02)
    face.rod([s * 0.038, 0.06, 0.129], [s * 0.094, 0.088, 0.083], 0.011, feathers, 0.004)
  }
  joint(head, face)
  const treasure = new Batch()
  treasure.add(new TorusGeometry(0.059, 0.011, 6, 16), honey, [0, -0.055, 0.245])
  treasure.ball([0, -0.054, 0.245], [0.051, 0.051, 0.023], 0xf67b0c)
  treasure.ball([-0.013, -0.038, 0.267], [0.017, 0.015, 0.006], 0xffed96)
  treasure.rod([0, -0.123, 0.246], [0, -0.151, 0.246], 0.024, 0xffcb45, 0.002, 5)
  const jewel = joint(head, treasure, 0, 0.008, 0.246)
  const wings = sides.map((s) => {
    const arm = new Batch()
    arm.ball([0.089 * s, 0.047, -0.044], [0.056, 0.074, 0.151], 0x25394a, [0.28, 0, 0])
    for (let j = 0; j < 7; j++) {
      const d = j / 6
      plume(
        arm,
        [s * 0.111, 0.08 - 0.053 * d, 0.057],
        [s * (0.12 - 0.026 * d), 0.064 - 0.134 * d, -0.36 + 0.14 * d * d],
        0.025,
        j % 2 ? black : 0x273652,
        0.024,
      )
    }
    for (let j = 0; j < 4; j++)
      plume(
        arm,
        [s * 0.115, 0.105 - j * 0.024, 0.071],
        [s * 0.138, 0.068 - 0.032 * j, -0.124 - j * 0.016],
        0.018,
        j % 2 ? 0x28435b : 0x393d62,
        0.021,
      )
    return joint(body, arm, 0.086 * s, 0.043, 0.082)
  })
  const flight = response(11)
  function animate(t: number, flying: boolean, carrying: boolean) {
    const f = flight(t, flying)
    const beat = sin(t * 16.5)
    claws.rotation.x = f * 1.12
    claws.scale.setScalar(1 - 0.48 * f)
    body.rotation.x = -0.36 + f * 0.42
    body.position.y = 0.211 + 0.012 * cos(t * 4) + 0.036 * f * beat
    head.rotation.set(0.16 - 0.24 * f + 0.087 * sin(t * 3), 0.36 * cos(t * 3) * (1 - f), 0.16 * sin(t * 4))
    jewel.visible = carrying
    jewel.rotation.x = 0.214 + 0.61 * f + 0.2 * sin(t * 6)
    jewel.rotation.z = 0.23 * sin(t * 8)
    wings.forEach((wing, i) => {
      const s = sides[i]!
      wing.rotation.set(0.115, -s * (0.02 + f * 1.57), s * f * (0.15 + 0.93 * beat), 'ZYX')
      wing.scale.z = 0.64 + 0.49 * f
      wing.scale.y = 0.87 + 0.44 * f
    })
  }
  animate(0, false, false)
  return { root, animate }
}

export function makeChicken(seed: number) {
  const root = new Group()
  const phase = seed * 1.37
  const [coat, ruff, tip] = (
    [
      [0xd68c49, 0xe5b25e, 0x7d3726],
      [0xffedd7, 0xe6ba85, 0x815341],
      [0x823d27, 0xd66a31, 0x28453e],
    ] as const
  )[Math.abs(seed | 0) % 3]!
  const bodyB = new Batch()
  bodyB.ball([0, 0.218, 0], [0.143, 0.136, 0.181], coat, [0.18, 0, 0])
  for (const s of sides) {
    bodyB.ball([s * 0.115, 0.235, -0.024], [0.049, 0.091, 0.119], ruff, [0.32, 0, -0.13 * s])
    for (let j = 0; j < 4; j++)
      plume(
        bodyB,
        [s * 0.134, 0.259 - 0.023 * j, 0.055],
        [s * 0.136, 0.288 - 0.023 * j, -0.166 + 0.023 * j],
        0.027,
        tint(coat, 1.12 - 0.08 * j),
        0.025,
      )
  }
  for (let j = -2; j <= 2; j++) {
    plume(
      bodyB,
      [0.025 * j, 0.227, -0.066],
      [0.045 * j, 0.412 - 0.025 * Math.abs(j), -0.234 + 0.024 * Math.abs(j)],
      0.048,
      j % 2 ? tip : tint(tip, 1.27),
      0.027,
    )
    plume(bodyB, [0.021 * j, 0.243, -0.04], [0.032 * j, 0.357 - 0.027 * Math.abs(j), -0.19], 0.029, coat)
  }
  const body = joint(root, bodyB, 0, 0.218, 0)
  const neck = new Group()
  neck.position.set(0, 0.24, 0.082)
  root.add(neck)
  const comb = 0xd33928
  const face = new Batch()
  face.ball([0, 0.074, 0.045], [0.1, 0.135, 0.102], ruff, [0.45, 0, 0])
  face.ball([0, 0.139, 0.092], [0.096, 0.088, 0.086], coat)
  face.rod([0, 0.12, 0.142], [0, 0.109, 0.232], 0.037, honey, 0.003, 5)
  face.ball([0, 0.078, 0.162], [0.026, 0.041, 0.018], comb)
  for (let j = -1; j <= 1; j++)
    face.ball([0, 0.224 + 0.018 * Math.cos(j * 2.7), 0.092 + 0.048 * j], [0.023, 0.043, 0.032], comb)
  for (const s of sides) {
    eye(face, [s * 0.067, 0.149, 0.143], 0.021)
    face.ball([s * 0.082, 0.118, 0.123], [0.018, 0.021, 0.015], 0xe15d35)
  }
  joint(neck, face)
  const legs = sides.map((s) => {
    const foot = new Batch(),
      u = s * 0.053
    foot.rod([u, 0.015, 0], [u, 0.151, 0], 0.014, 0xd8781d, 0.018, 6)
    for (let j = -1; j <= 1; j++)
      foot.rod([u, 0.012, -0.018], [u + 0.028 * j, 0.01, 0.067 - 0.014 * Math.abs(j)], 0.01, honey, 0.005, 5)
    return joint(root, foot, u, 0.126, 0)
  })
  function animate(t: number, walking: boolean) {
    const beat = t * 13 + phase
    const peck = walking ? 0 : Math.pow(Math.max(0, sin(t * 3.48 + phase)), 5)
    const bounce = walking ? 0.019 * Math.abs(cos(beat)) : 0
    body.position.y = 0.218 + 0.005 * sin(beat * 0.22) + bounce
    body.rotation.x = 0.46 * peck - 0.16 + 0.044 * sin(beat * 2)
    neck.position.y = 0.24 + bounce - 0.08 * peck
    neck.rotation.set(
      peck * 1.66 + 0.088 * cos(beat),
      0.23 * sin(phase + t * 2) * (1 - peck),
      0.06 * Math.sin(beat * 0.6),
    )
    legs.forEach((leg, i) => {
      const s = sides[i]!
      leg.rotation.x = walking ? s * 0.53 * sin(beat) : 0
      leg.position.y = 0.126 + (walking ? 0.032 * Math.max(0, s * cos(beat)) : 0)
    })
  }
  animate(0, false)
  return { root, animate }
}
