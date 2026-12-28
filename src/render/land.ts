import { port, seat } from '../sim/terrain'
import { homeX, homeZ } from '../data/realm'
import { landscape, scattered } from '../sim/terrain'
import { nativeTree } from './landscapes'
import { cherry } from './japan'
import { berths } from '../data/expansion'
import * as T from 'three'
import { Batch, canvasTexture, dice, tint, vec, type V, shadow } from './craft'
import { coastline, fishingRack } from './shoreline'
import { settings as cfg } from '../data/harbour'

const { sin, cos, PI } = Math
const clip = (x: number) => Math.max(0, Math.min(x, 1))
const ease = (v: number) => {
  const t = clip(v)
  return t * t * (3 - 2 * t)
}
export function shore(x: number) {
  const [extent, inner] = x < 0 ? seat.west : seat.east
  // Leave the royal ship and fishing circuit clear, then flare out on
  // either side. Feather the eastern point out before the buildable berths.
  const u = Math.abs(x)
  const start = x < 0 ? 6.7 : port.fish[0] - 1
  const arm = inner * ease((u - start) / 2) + (extent - inner) * ease((u - 8.5) / 2)
  const fade = x < 0 ? ease((16 - u) / 3) : ease((13 - u) / 1.3)
  return (
    arm * fade + 0.24 * sin(1.45 * x) + 0.12 * sin(2.2 * x) + 0.42 * cos(0.68 * x) +
    Math.max(0, Math.abs(x) - 11) * 0.24 + 0.67 * clip((x - 11) / 3)
  )
}
export function bluff(x: number, z: number) {
  const bank = x < 0 ? seat.west : seat.east
  const edge = x < 0 ? 10.95 : 10.5
  return bank[2] * ease((Math.abs(x) - edge + 1.25) / 1.25) *
    ease((z + 1.1) / 1.7) * ease((shore(x) - z) / 1.3)
}
function hill(x: number, z: number) {
  const dx = Math.abs(x - seat.hall.x)
  const dz = z - seat.hall.z
  const shoulder = ease((5.15 - dx) / 1.95) * ease((dz + 5.2) / 2.4)
  const { foot, top } = seat.stairs
  const slope = clip((foot - z) / (foot - top))
  return seat.lift * shoulder * slope
}
export function elevation(x: number, z: number) {
  const distance = z - shore(x)
  // Keep the back lane level under the houses and start the hillside behind them.
  const ridge = Math.max(7 + 7.6 * clip((x - 8.5) * 0.34), 7 + 4.5 * clip((x + 14) / 4))
  const back = clip((-z - ridge) * 0.22) + clip(-x - 13) * clip(0.66 - distance)
  return (
    cfg.height + bluff(x, z) + hill(x, z) -
    0.06 -
    clip((distance + 0.4) * 1.5) * 1.55 +
    (0.45 * sin(x * 1.7) + 0.33 * cos(z * 4) + 0.3 * sin(6 * x - z * 4)) * 0.036 +
    back * (2.5 + 0.6 * sin(x * 2 + z) + 0.35 * cos(z * 3))
  )
}
export function texture() {
  const r = dice(211)
  const t = canvasTexture(512, (ctx) => {
    ctx.fillStyle = '#938575'
    ctx.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 21000; i++) {
      ctx.fillStyle = i % 2 ? '#331e0c' : '#fff4d9'
      ctx.globalAlpha = r(0.04, 0.22)
      const rad = i < 500 ? r(3, 10) : r(0.5, 2)
      ctx.beginPath()
      ctx.ellipse(r(0, 512), r(0, 512), rad * 1.8, rad, r(-1, 1), 0, PI * 2)
      ctx.fill()
    }
  })
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.repeat.set(10, 5)
  t.anisotropy = 4
  t.colorSpace = T.NoColorSpace
  return t
}
export function land(planted = false) {
  const root = new T.Group()
  const r = dice(cfg.seed)
  const width = scattered ? 44 : 60
  const g = new T.PlaneGeometry(width, 30, width * 4, 120)
  g.rotateX(-PI / 2)
  g.translate(29 - width / 2, 0, -3)
  const pos = g.getAttribute('position')
  const hues = new Float32Array(pos.count * 3)
  const paths = planted ? new Uint8Array(pos.count) : undefined
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      y = elevation(x, z)
    pos.setY(i, y)
    const mix = clip(0.5 + 0.18 * sin(2 * x + cos(z * 2)) + 0.28 * cos(z * 2 - x * 0.43) + r(-0.09, 0.09))
    const track = Math.abs(z + 1.5 + 0.21 * sin(x * 2))
    const edge = Math.abs(x - 12.1 + 0.16 * sin(z * 2.5))
    const fork = Math.abs(x - 16.65 + 0.14 * cos(z * 1.8))
    const path = clip(
      Math.max(
        ...seat.walks.map(([u, end]) => z >= -1.5 && z <= end ? .82 - Math.abs(x - u) : 0),
        (1.38 - Math.abs(z + 6)) * clip((x - 21) * 0.24),
        (1.4 - track) * clip((19 - x) * 0.28),
        (1 - edge) * clip((z + 11) * 0.37) * clip(-z),
        (0.75 - fork) * clip((z + 13) * 0.32) * clip(-z),
        (0.81 - Math.abs(z + 7 + 0.12 * sin(x * 2))) * clip(x - 11) * clip((23 - x) * 0.27),
        0,
      ) +
        0.13 * sin(x * 3) +
        r(-0.18, 0.13),
    )
    if (paths) paths[i] = Math.round(path * 255)
    const east = clip((x - 10) * 0.25)

    new T.Color(landscape?.turf[0] ?? 0x687533)
      .lerp(new T.Color(landscape?.turf[1] ?? 0xa6a847), mix)
      .lerp(new T.Color(landscape?.turf[0] ?? 0x608241), east * (0.37 + 0.2 * cos(x + z * 0.8)))
      .lerp(new T.Color(landscape?.track ?? 0xc69c6a), path)
      .lerp(new T.Color(0x695143), clip((z - shore(x) + 0.4) * 1.4))
      .multiplyScalar(1.58)
      .toArray(hues, i * 3)
  }
  g.setAttribute('color', new T.BufferAttribute(hues, 3))
  g.computeVertexNormals()
  const ground = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, map: texture() }))
  ground.receiveShadow = true
  if (paths) ground.userData.soil = { paths, port: { x: homeX(), z: homeZ() } }
  root.add(ground)
  const b = new Batch()
  for (let i = 0; i < 1300; i++) {
    const x = r(-20, 36),
      z = shore(x) + r(-0.48, 1.08)
    if (x > 29 || (scattered && x < -15)) continue
    if (port.landings.some(([u, , w]) => Math.abs(u - x) < w / 2 - 0.24)) continue
    const rad = r(0.07, 0.53)
    const underPier = berths.some((p) => Math.abs(p.x - homeX() - x) < 1.17)
    b.rock(
      [x, Math.max(-0.13, elevation(x, z) - (underPier ? 0.58 : 0.13)), z],
      [rad * 1.4, rad, rad],
      tint(i % 4 ? 0x756b60 : 0x97928a, r(0.63, 1.15)),
      [r(-0.3, 0.3), r(0, 6), 0.2],
    )
  }
  for (let i = 0; i < 590; i++) {
    const x = r(-13, 13),
      z = r(-2.6, -0.38)
    const rad = r(0.019, 0.136)
    b.rock(
      [x, elevation(x, z), z],
      [rad * 1.35, 0.025 + rad * 0.28, rad],
      tint(i % 3 ? 0xb29b79 : 0x987455, r(0.84, 1.26)),
      [0.04, r(0, 6), 0],
    )
  }
  for (let i = 0; i < 240; i++) {
    const x = r(-26, 26),
      z = r(-19, -8)
    if ((scattered && x < -15) || (x > 8.5 && z > -16)) continue
    const w = r(0.6, 2.5)
    const rockZ = x > -12 && z > -12 - w ? -12 - w : z
    b.rock([x, elevation(x, rockZ) - 1, rockZ], [w, w * r(0.7, 1.15), w], tint(0x645d50, r(0.6, 1.4)), [
      0.06,
      r(0, 6),
      r(-0.5, 0.5),
    ])
  }
  // Round off the shoulders of the inlet where the ground falls into deeper water.
  for (let i = 0; i < 142; i++) {
    const x = (i % 2 ? 1 : -1) * r(13.45, 23.5),
      z = shore(x) + r(-0.21, 1.66)
    if (x > 0 || (scattered && x < -15)) continue
    const w = r(0.26, 0.97)
    b.rock(
      [x, Math.max(-0.22, elevation(x, z) - 0.35), z],
      [w * 1.12, w * 0.98, w],
      tint(i % 4 ? 0x716c63 : 0x939184, r(0.65, 1.12)),
      [0.16, r(0, 6), -0.15],
    )
  }
  // Exposed rock faces on the steep inner walls.
  for (const side of [-1, 1]) {
    const x = side < 0 ? -10.65 : 10.25
    for (let z = .15; z < shore(x); z += .58) {
      const h = bluff(x, z)
      if (h < .6) continue
      b.rock([x, .55 + h * .38, z], [.68, h * .65, .81],
        tint(0x837c70, r(.7, 1.25)), [r(-.1,.1), r(-.4,.4), -side * .19])
    }
  }
  coastline(b)
  fishingRack(b)
  root.add(b.mesh())
  return root
}

// Spruce boughs are overlapping, serrated skirts. Colour each tier from
// deep shade at the trunk to sunlit needles at its tips.
export function spruce(seed: number) {
  if (landscape) return nativeTree(landscape.tree, seed)
  const r = dice(seed),
    verts: number[] = [],
    hues: number[] = []
  const base = new T.Color(seed % 2 ? 0x254334 : 0x23413a)
  const tip = new T.Color(seed % 3 ? 0x708741 : 0x63917a)
  function tri(a: V, b: V, c: V, light: number) {
    verts.push(...a, ...b, ...c)
    for (const p of [a, b, c])
      hues.push(
        ...base
          .clone()
          .lerp(tip, clip((p[1] - 0.1) * 0.52 + Math.hypot(p[0], p[2]) * 1.15))
          .multiplyScalar(light)
          .toArray(),
      )
  }
  for (let layer = 0; layer < 10; layer++) {
    const y = 0.16 + layer * 0.08,
      w = (1 - layer / 11) * 0.209
    for (let i = 0; i < 9; i++) {
      const t = (i * PI * 2) / 9 + layer * 2.15
      const len = w * r(0.78, 1.25),
        height = y + r(-0.027, 0.023)
      const pt = (a: number, l: number, dy: number): V => [cos(a) * l, height + dy, sin(a) * l]
      const top = pt(t, 0, 0.159),
        edge = pt(t, len, -0.04),
        mid = pt(t, len * 0.59, 0.022)
      const l = pt(t - 0.56, len * 0.68, -0.036),
        right = pt(t + 0.56, len * 0.68, -0.036)
      const light = r(0.76, 1.21)
      tri(top, mid, l, light)
      tri(mid, edge, l, light * 0.95)
      tri(top, right, mid, light * 0.83)
      tri(right, edge, mid, light * 0.84)
      tri(l, mid, pt(t - 0.3, len * 0.96, -0.055), light)
      tri(mid, right, pt(t + 0.32, len * 0.9, -0.055), light * 0.9)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(hues, 3))
  g.computeVertexNormals()
  // Two-sided needles catch light even where a bough curls under.
  const b = new Batch()
  b.rod([0, -0.08, 0], [0, 0.91, 0], 0.025, 0x563424, 0.007)
  b.add(g, 0xffffff)
  return b.mesh(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }))
}
export function forest(blossom=false) {
  const root = new T.Group(),
    r = dice(132)
  const spots: V[] = []
  for (let i = 0; i < 155; i++) {
    const x = r(-24, 17),
      z = r(-20, -8.7)
    if (x < 10.5 || z < -15) spots.push([x, x > -11 ? Math.min(-12, z) : z, r(2.5, 8)])
  }
  for (let i = 0; i < 48; i++) {
    const x = (i % 2 ? -1 : 1) * r(12.8, 19),
      z = r(-10, 1)
    if (x < 0) spots.push([x, z, r(2, 7)])
  }
  for (let i = 0; i < 116; i++) {
    const side = i % 3 === 0
    spots.push([side ? r(28.6, 36) : r(10.3, 36), side ? r(-16, 3) : r(-24, -15.5), r(2.7, 7.6)])
  }
  spots.push(
    [10.5, -11.6, 5.3],
    [11, -9.7, 3.8],
    [16, 1.3, 2.1],
    [16.65, 1.8, 1.65],
    [24.5, 2.2, 3.3],
    [25, 1.4, 2.5],
    [26, 1.6, 2.9],
    [-11.5, -4, 4.7],
    [-10.6, -7.36, 5.6],
    [-6.3, -4.3, 4],
    [-6.58, -5.84, 3.1],
    [-1, -5.7, 4.9],
    [0.1, -6.8, 5.4],
    [-0.65, -4.3, 2.1],
    [7.2, -4.6, 4.8],
    [7.55, -3, 3.4],
    [7.58, -8.73, 4.7],
  )
  for (let j = 0; j < 4; j++) {
    const pink=blossom && j===1
    const proto = pink?cherry():spruce(130 + j)
    if(pink)proto.geometry.scale(.235,.235,.235)
    const list = spots.filter(([x, z], k) => k % 4 === j && Math.hypot(x - seat.hall.x, z - seat.hall.z) > 3.9 && (!scattered || (x >= -15 && z >= -18)) && x < 29 && !(x >= 27 && Math.abs(z + 6) < 3.1))
    const pines = new T.InstancedMesh(proto.geometry, proto.material, list.length)
    pines.receiveShadow = true
    pines.castShadow = true
    list.forEach(([x, z, h], i) => {
      const y = elevation(x, z) - 0.12
      const o = new T.Object3D()
      o.position.set(x, y, z)
      o.rotation.set(r(-0.08, 0.08), r(0, 6), r(-0.07, 0.07))
      o.scale.set(h * r(0.87, 1.2), h, h)
      o.updateMatrix()
      pines.setMatrixAt(i, o.matrix)
      pines.setColorAt(i, tint(0xffffff, r(0.7, 1.2)))
      if (z > -7 && Math.abs(x) < 12) {
        const s = shadow(h * 0.86, h * 0.78, 0.68)
        s.position.set(x, y + 0.165, z)
        root.add(s)
      }
    })
    root.add(pines)
  }
  return root
}
export function meadow() {
  const b = new Batch(),
    r = dice(907)
  const positions: number[] = [],
    colors: number[] = []
  for (let i = 0; i < 1150; i++) {
    const x = r(-14, 14),
      z = r(-4, 0.85)
    if (z < -2.3 && (Math.abs(x - 6.16) < 1.02 || Math.abs(x + 0.96) < 1.03)) continue
    if (Math.abs(z + 1.5 + 0.2 * sin(x * 2)) < r(0.76, 1.3) || z > shore(x) - 0.32) continue
    if (z > -0.8 && port.landings.some(([u, , w]) => Math.abs(x - u) < w * 0.5)) continue
    const h = r(0.12, 0.44)
    for (let j = 0; j < 11; j++) {
      const a = r(0, PI * 2),
        u = x + r(-0.14, 0.14),
        v = z + r(-0.11, 0.11),
        y = elevation(u, v) - 0.04
      const top = vec(u + sin(a) * 0.11, y + h * r(0.55, 1.22), v + cos(a) * 0.12)
      positions.push(u - 0.035, y, v, u + 0.035, y, v, ...top.toArray())
      const color = tint(j % 2 ? 0x8c9737 : 0xc2aa4b, r(0.73, 1.22))
      colors.push(...tint(color, 0.26).toArray(), ...tint(color, 0.38).toArray(), ...color.toArray())
      if (h > 0.31 && j % 4 === 0 && i % 3 === 0)
        b.rock(top.toArray(), [0.055, 0.052, 0.054], i % 6 ? 0xffbe35 : 0xefdbab)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  b.add(g, 0xffffff)
  return b.mesh(new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true }), false)
}
