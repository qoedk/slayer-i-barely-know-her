import { Group, Mesh, Sphere, Vector3 } from 'three'
import { flights } from '../../data/queenFlights'
import { Sculpt, gold, glint, tau, type P } from './sculpt'

const ink = 0x171628,
  ice = 0x81edff,
  snow = 0xfff7dc,
  lapis = 0x1548a3
const pink = 0xf52375,
  jade = 0x01b69b,
  flame = 0xff5715
const signs = [-1, 1]
type Companion = { root: Group; pose: (time: number, phase: number) => void }

function pair(root: Group, make: (g: Sculpt, s: number) => void) {
  return signs.map((s) => {
    const g = new Sculpt()
    make(g, s)
    return { s, joint: g.addTo(root) }
  })
}

function raven(parent: Group): Companion {
  const g = new Sculpt()
  g.ball([0, 0, 0], [5.3, 5.5, 10], 0x192442)
  g.ball([0, 4, 8], [5.4, 5.6, 6.1], ink)
  g.line(
    [
      [0, 4, 11],
      [0, 4, 17],
      [0, 2, 20],
    ],
    [3.3, 2, 0.15],
    0x29304d,
  )
  for (const s of signs) {
    g.ball([s * 4.4, 5.3, 10], [1.1, 1.1, 1.45], ice)
    g.line(
      [
        [s * 3, 3, 7],
        [s * 6, 1, 1],
        [s * 3, -4, -1],
      ],
      1.15,
      0x3784a4,
    )
  }
  for (let i = -2; i <= 2; i++)
    g.line(
      [
        [0, 0, -5],
        [i * 2, 0, -13],
        [i * 3.3, 1, -23 + Math.abs(i) * 2],
      ],
      [2.5, 2.1, 0.2],
      i % 2 ? 0x39578b : ink,
    )
  const root = g.addTo(parent)
  const wings = pair(root, (w, s) => {
    w.line(
      [
        [s * 2, 1, 4],
        [s * 10, 3, 5],
        [s * 19, 3, 1],
        [s * 28, 1, -6],
      ],
      [3.7, 4.6, 3, 0.12],
      0x213766,
    )
    for (let i = 0; i < 8; i++) {
      const tip: P = [s * (30 - 2.67 * i), 1 - i * 0.52, -7 - i * 1.65]
      w.line(
        [[s * (16 - i * 1.64), 3, 3], [s * (23 - i * 2.15), 1, -5 - i * 0.84], tip],
        [2.5, 2.3, 0.16],
        i % 2 ? 0x273c6a : ink,
      )
      w.line([[tip[0] - s * 3, tip[1] + 1, tip[2] + 3], tip], [1.3, 0.12], i % 2 ? ice : 0x68a1eb)
    }
  })
  return {
    root,
    pose(t, a) {
      const stroke = Math.sin(t * 7.5 + 0.7 * Math.sin(a))
      // Sweep the flight feathers back in a shallow dive beside the figureheads.
      const sweep = 0.83 * Math.sin(a) ** 2
      for (const { joint, s } of wings)
        joint.rotation.set(0.16 * stroke, s * sweep, s * (0.29 + 0.68 * stroke))
      root.rotation.z = 0.24 * Math.cos(a * 2)
    },
  }
}

function scarab(parent: Group): Companion {
  const g = new Sculpt()
  g.ball([0, 0, 0], [7.1, 9.3, 4.6], gold)
  for (const s of signs) {
    g.ball([s * 3, 0.1, 2.6], [3.25, 7.8, 2.6], lapis)
    g.line(
      [
        [s * 3, 4, 0],
        [s * 10, 10, 1],
        [s * 7, 16, 2],
      ],
      [1.4, 1, 0.6],
      gold,
    )
    g.line(
      [
        [s * 3, -4, 0],
        [s * 9, -6, 0],
        [s * 10, -11, 0],
      ],
      [1.3, 0.96, 0.44],
      gold,
    )
  }
  g.ball([0, 7, 0], [4.9, 4.5, 4.5], jade)
  g.line(
    [
      [0, -8, 4],
      [0, 6, 5],
    ],
    0.76,
    glint,
  )
  const root = g.addTo(parent)
  const sun = new Sculpt()
  sun.ball([0, 0, -0.32], [9.56, 9.56, 3.9], lapis)
  sun.ball([0, 0, 0], [8.6, 8.6, 3.8], gold)
  sun.ball([0, 0, 1.2], [7.1, 7.1, 3.8], 0xff6420)
  sun.ball([0, 0, 3.7], [4.9, 4.9, 1.8], glint)
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12
    sun.line(
      [
        [8 * Math.cos(a), 8 * Math.sin(a), 0],
        [12 * Math.cos(a), 12 * Math.sin(a), 0],
      ],
      [1.18, 0.08],
      gold,
    )
  }
  const disc = sun.addTo(root)
  const wings = pair(root, (w, s) => {
    for (let i = 0; i < 7; i++) {
      const end: P = [s * (28 - i * 2.23), 12 - i * 3.72, 0]
      w.line(
        [[s * 5, 4 - i, 0], [s * (17 - i), 3 - i * 1.93, 0], end],
        [2.1, 2.45, 0.4],
        i % 2 ? lapis : jade,
      )
      w.line([[end[0] - s * 4, end[1] - 0.65, 0], end], [1.95, 0.3], gold)
    }
    w.line(
      [
        [s * 5, 5, 1.5],
        [s * 16, 6, 1.5],
        [s * 28, 12, 1],
      ],
      [1.6, 1.2, 0.36],
      glint,
    )
  })
  return {
    root,
    pose(t, a) {
      // Bank the lapis wing out towards the player on each side.
      root.rotation.set(-0.27, -0.76 * Math.sin(a), 0.26 * Math.sin(a * 2))
      disc.position.y = 19 + 1.6 * Math.cos(t * 3)
      disc.rotation.z = t * 0.55
      for (const { s, joint } of wings)
        joint.rotation.set(0, s * 0.48 * Math.sin(t * 5), s * 0.29 * Math.cos(t * 5))
    },
  }
}

function koi(parent: Group, second: boolean): Companion {
  const g = new Sculpt(),
    coat = second ? ink : snow,
    patch = second ? gold : 0xff391e
  g.line(
    [
      [0, 0, -11],
      [0, 0, -5],
      [0, 0, 3],
      [0, 0, 10],
      [0, 0, 12],
    ],
    [1.7, 4.4, 6, 4, 0.4],
    coat,
    16,
    20,
  )
  g.ball([0, 3, 6], [4.7, 3.25, 4.7], patch)
  g.ball([0, 4, -3], [3.2, 2.55, 3.3], patch)
  g.line(
    [
      [0, 4, 4],
      [0, 9, -2],
      [0, 3, -8],
    ],
    [0.44, 1, 0.36],
    gold,
  )
  for (const s of signs) {
    g.ball([s * 4.1, 0.72, 8], [1.66, 1.84, 1.44], gold)
    g.ball([s * 4.88, 0.89, 8.5], [1, 1.28, 1], ink)
    g.ball([s * 4.44, 0, 0], [1.57, 3.9, 3.2], patch)
    g.line(
      [
        [s * 2, -1, 10],
        [s * 6, -1, 13],
        [s * 8, -2, 10],
      ],
      [0.55, 0.29, 0.12],
      gold,
    )
    g.line(
      [
        [s * 4, 0, 4],
        [s * 8, -2, 0],
        [s * 12, -1, -5],
      ],
      [1, 2.42, 0.09],
      patch,
    )
  }
  const root = g.addTo(parent),
    tail = new Sculpt()
  for (const s of signs)
    tail.line(
      [
        [0, 0, 0],
        [s * 3, 1, -6],
        [s * 8, 3, -13],
      ],
      [1.7, 3.2, 0.09],
      patch,
    )
  const fin = tail.addTo(root)
  fin.position.z = -10
  return {
    root,
    pose(t, a) {
      const swim = Math.sin(6.7 * t + a)
      root.rotation.z = 0.46 * Math.sin(a * 2)
      root.rotateY(0.12 * swim)
      fin.rotation.y = -0.69 * swim
      fin.rotation.x = 0.22 * Math.cos(4 * t)
    },
  }
}

function butterfly(parent: Group, index: number): Companion {
  const g = new Sculpt()
  g.ball([0, 0, 0], [1.44, 7, 1.47], ink, 8)
  for (const s of signs)
    g.line(
      [
        [0, 5, 0],
        [s * 2, 9, 0],
        [s * 4, 10, 0],
      ],
      [0.5, 0.3, 0.16],
      ink,
    )
  const root = g.addTo(parent)
  const wings = pair(root, (w, s) => {
    for (const upper of [true, false]) {
      const y = upper ? 4.8 : -4.7,
        x = upper ? 7 : 5
      w.ball([s * x, y, 0], [upper ? 8.2 : 5.7, upper ? 6 : 5.1, 1], ink, 12, s * (upper ? 0.64 : -0.53))
      // The wings turn over on each beat. Carry the pattern onto the pale
      // underside so that a rear view still reads as a monarch.
      for (const z of signs) {
        const colour = index === 1 ? (z > 0 ? gold : 0xffdf84) : z > 0 ? flame : 0xffa336
        for (let j = 0; j < 3; j++) {
          const angle = (upper ? 0.15 : -1.32) + j * 0.44
          w.ball(
            [s * (x + 0.48), y + (j - 1) * 2.36, z],
            [upper ? 5.3 : 3.47, 1.3, 0.51],
            colour,
            9,
            s * angle,
          )
          w.ball(
            [s * (x + 3.1 + j), y + (upper ? 5 : -3.67) + (upper ? -j : j) * 1.46, z],
            [0.62, 0.62, 0.48],
            snow,
            6,
          )
        }
      }
    }
  })
  return {
    root,
    pose(t, a) {
      root.rotation.set(-0.24, 0.39 * Math.cos(a), 0.55 * Math.cos(t * 2 + index))
      for (const { s, joint } of wings)
        joint.rotation.y = s * (0.38 + 0.77 * Math.sin((10 + index * 1.2) * t + index))
    },
  }
}

function lotus(parent: Group): Companion {
  const g = new Sculpt(),
    skin = 0x9588bb
  g.ball([0, -3, 0], [9, 9, 8], skin)
  g.ball([0, 6, 1], [10, 9, 8.4], skin)
  g.ball([0, 11, 7], [3, 4.4, 1], gold)
  g.ball([0, 11, 8], [1.6, 2.45, 0.82], jade)
  for (const s of signs) {
    g.ball([s * 4.8, 5.5, 8], [1.31, 1.65, 0.9], ink)
    g.ball([s * 4.4, 6.1, 8.8], [0.45, 0.46, 0.32], snow)
    g.ball([s * 5.7, -6, 6], [3.4, 3.7, 3.1], skin)
    g.ball([s * 5.7, -6.5, 8.5], [2.9, 2.2, 1], 0xf2929c)
    g.line(
      [
        [s * 3, 2, 7],
        [s * 4, -1, 11],
      ],
      [1.15, 0.12],
      snow,
    )
  }
  const root = g.addTo(parent)
  // The ears fold at the skull as the lotus turns. Each leaf catches up
  // a fraction later than the head, independently of the curling trunk.
  const ears = signs.map((s) => {
    const ear = new Sculpt()
    ear.ball([s * 10, 6, 0], [6.8, 7.5, 2.8], skin)
    ear.ball([s * 11, 6, 1.64], [4.84, 5.32, 1.75], 0xf2929c)
    const hinge = ear.addTo(root, [s * 6.4, 6, 0])
    hinge.name = 'lotus-ear'
    return { s, hinge }
  })
  const trunk = new Sculpt()
  trunk.line(
    [
      [0, 0, 0],
      [0, -4, 5],
      [3, -5, 9],
      [7, -2, 10],
      [7, 2, 10],
    ],
    [3, 2.45, 1.96, 1.64, 1.81],
    skin,
    12,
  )
  const curl = trunk.addTo(root)
  curl.name = 'lotus-trunk'
  curl.position.set(0, 4, 7)
  const flower = new Sculpt()
  for (let j = 0; j < 12; j++) {
    const a = (j * tau) / 12,
      x = Math.sin(a),
      z = Math.cos(a)
    flower.line(
      [
        [0, -13, 0],
        [x * 11, -11, z * 11],
        [x * 18, -4 + (j % 2) * 4, z * 18],
      ],
      [1.8, 4.55, 0.09],
      j % 2 ? pink : 0xff779d,
      9,
    )
    flower.line(
      [
        [0, -14, 0],
        [x * 10, -14, z * 10],
        [x * 16, -12, z * 16],
      ],
      [1, 2, 0.17],
      jade,
    )
  }
  const bowl = flower.addTo(root)
  return {
    root,
    pose(t, a) {
      root.rotation.set(-0.11, 0.65 * Math.sin(a), 0.09 * Math.sin(t * 3))
      for (const { hinge, s } of ears)
        hinge.rotation.y = s * (0.12 + 0.46 * Math.sin(t * 3.3 - 0.68 + s * 0.16))
      curl.rotation.z = 0.5 * Math.sin(t * 3.3)
      bowl.rotation.y = t * 0.66
    },
  }
}

// A single strip follows the same path as its owner. No sprites, new meshes or
// point history are allocated in the frame loop, even when a preview is scrubbed.
function wake(parent: Group, colour: number) {
  const g = new Sculpt(),
    n = 36
  g.surface(
    4,
    n,
    (u, v) => [u, v, 0],
    (u) => (u === 0 ? glint : colour),
    true,
  )
  const mesh = g.addTo(parent).children[0] as Mesh
  const geo = mesh.geometry,
    pos = geo.getAttribute('position')
  mesh.name = 'companion-trail'
  geo.boundingSphere = new Sphere(new Vector3(0, 77, 0), 148)
  return (path: (a: number, p: Vector3) => void, phase: number, p: Vector3) => {
    for (let j = 0; j <= n; j++) {
      const v = j / n,
        a = phase + 0.21 + v * 1.92,
        r = (1 - v) * 1.46
      path(a, p)
      const x = r * Math.sin(a),
        z = r * Math.cos(a)
      pos.setXYZ(4 * j, p.x + x, p.y, p.z + z)
      pos.setXYZ(4 * j + 1, p.x, p.y + r, p.z)
      pos.setXYZ(4 * j + 2, p.x - x, p.y, p.z - z)
      pos.setXYZ(4 * j + 3, p.x, p.y - r, p.z)
    }
    pos.needsUpdate = true
    geo.computeVertexNormals()
  }
}

export function companions(parent: Group, style: keyof typeof flights) {
  const { name, count, period, size, path: [front, side, rear, climb] } = flights[style]
  const flock = Array.from({ length: count }, (_, i) => {
    const actor =
      style === 'fjord'
        ? raven(parent)
        : style === 'horizon'
          ? scarab(parent)
          : style === 'japan'
            ? koi(parent, !!i)
            : style === 'mexicana'
              ? butterfly(parent, i)
              : lotus(parent)
    actor.root.name = name
    const trail =
      style === 'mexicana'
        ? null
        : wake(
            parent,
            style === 'fjord' ? ice : style === 'horizon' ? gold : style === 'japan' ? 0x49cde4 : pink,
          )
    const next = new Vector3()
    let clock = 0,
      lift = 0
    function path(a: number, p: Vector3) {
      const flutter = style === 'mexicana'
      // A smooth turn out past the costume's widest point. Both koi
      // climb behind the pleated fan and dip towards the hem at the front.
      const c = Math.cos(a)
      const curve = side + ((c > 0 ? front : rear) - side) * c * c
      const r = curve + 3 * Math.sin(3 * a + clock) + lift * 3 + (flutter ? i * 3 : 0)
      const y =
        62 -
        27 * c +
        climb * Math.max(0, -c) ** 2 +
        6 * Math.sin(2 * a - clock * 2 + i) +
        lift * 4 +
        // Dip beside the sash, then level out above the hem.
        (flutter ? 8 * Math.sin(clock * 4 + i) - i * 3 - 32 * Math.max(0, c) * (1 - c) : 0)
      p.set(r * Math.sin(a), y, r * c)
    }
    return (t: number, walk: number, flourish: number, reveal: number) => {
      clock = t
      lift = walk * 0.32 + flourish
      const a =
        1.43 - (t * tau) / period + i * (style === 'japan' ? Math.PI : 2.13) + 0.09 * Math.sin(2 * t + i)
      const { root } = actor
      path(a, root.position)
      root.scale.setScalar(size * (1 - i * (style === 'mexicana' ? 0.17 : 0.09)) * (0.4 + 0.6 * reveal))
      if (style === 'fjord' || style === 'japan') {
        path(a - 0.055, next)
        next.sub(root.position).normalize()
        root.rotation.set(-Math.asin(next.y), Math.atan2(next.x, next.z), 0, 'YXZ')
      }
      actor.pose(t, a)
      trail?.(path, a, next)
    }
  })
  return (t: number, walk: number, flourish: number, reveal: number) => {
    for (const fly of flock) fly(t, walk, flourish, reveal)
  }
}
