import { Group, Matrix4, Mesh, Sphere, Vector3 } from 'three'
import { Sculpt, cream, gold, glint, tau } from './sculpt'

const jade = 0x099d87,
  shadow = 0x075954,
  vermilion = 0xe03c1d
const sections = 96,
  sides = 16,
  span = 4.88

function dragonHead(parent: Group) {
  const g = new Sculpt()
  g.ball([0, 0, 0], [9, 9, 11], jade)
  g.ball([0, -2, 10], [7.5, 4.7, 8], jade)
  g.ball([0, -4, 12], [7.4, 2.1, 6], 0x771b25)
  g.ball([0, -5.7, 10], [7, 1.9, 7.8], gold)
  g.ball([0, 0.7, 15], [7.3, 2.8, 4.2], gold)
  for (const s of [-1, 1]) {
    g.ball([s * 3.6, 2.2, 17], [1.3, 1, 1], shadow)
    g.ball([s * 5.8, 3.8, 6.1], [3.3, 3.2, 3.6], cream)
    g.ball([s * 6, 3.9, 8.6], [2.25, 2.3, 1.9], 0x241322)
    g.ball([s * 6.6, 4.8, 10], [0.8, 0.85, 0.76], glint)
    g.line(
      [
        [s * 2, 5, 8],
        [s * 7, 7, 6],
        [s * 12, 8, -2],
      ],
      [1.6, 2.1, 0.14],
      gold,
    )
    g.line(
      [
        [s * 5, 6, -3],
        [s * 9, 13, -8],
        [s * 8, 17, -16],
      ],
      [2.4, 1.6, 0.18],
      gold,
    )
    g.line(
      [
        [s * 8, 12, -7],
        [s * 15, 16, -11],
      ],
      [1.4, 0.15],
      gold,
    )
    g.line(
      [
        [s * 4, -1, 16],
        [s * 15, 1, 16],
        [s * 21, 5, 9],
        [s * 20, 8, 2],
        [s * 17, 8, 0],
      ],
      [1, 0.8, 0.58, 0.41, 0.13],
      glint,
    )
    g.line(
      [
        [s * 5, -1, 14],
        [s * 5, -4, 14],
      ],
      [1.2, 0.06],
      cream,
    )
    for (let j = 0; j < 5; j++)
      g.line(
        [
          [s * 6, 6 - j * 3, -1],
          [s * 11, 8 - j * 4, -6],
          [s * (14 - j), 12 - j * 6, -15],
        ],
        [2.6, 2.8, 0.12],
        j % 2 ? gold : vermilion,
      )
  }
  g.line(
    [
      [0, -6, 9],
      [0, -11, 6],
      [0, -13, -4],
    ],
    [3.2, 2.6, 0.12],
    vermilion,
  )
  const head = g.addTo(parent)
  head.name = 'dragon-head'
  return head
}

// Each longitudinal ring follows the same orbit a little later than the head.
// The near arc dips below Jade's sleeves. The far arc rises behind her crown.
export function dragon(parent: Group) {
  const coil = new Group()
  coil.name = 'imperial-dragon'
  parent.add(coil)
  const head = dragonHead(coil)
  const g = new Sculpt()
  g.surface(
    sides,
    sections,
    (u, v) => {
      const r = (5.6 + 0.34 * Math.cos(32 * tau * v)) * (1 - 0.98 * v ** 3)
      const ridge = u === 0 ? r * (1.3 + 0.95 * Math.max(0, Math.sin(v * tau * 16))) : 0
      return [r * Math.sin(tau * u), ridge || r * Math.cos(tau * u), 0]
    },
    (u, v) =>
      u === 0
        ? vermilion
        : u === 1 / sides || u === 1 - 1 / sides
          ? gold
          : u > 0.32 && u < 0.68
            ? Math.round(v * sections) % 6 === 0
              ? gold
              : cream
            : (Math.round(v * sections) + Math.round(u * sides)) % 6 === 0
              ? 0x3ad6ac
              : jade,
    true,
  )
  const body = g.addTo(coil).children[0] as Mesh
  body.name = 'dragon-coil'
  const geo = body.geometry
  const position = geo.getAttribute('position'),
    rest = position.clone()
  geo.boundingSphere = new Sphere(new Vector3(0, 65, 0), 115)
  const centres = Array.from({ length: sections + 1 }, () => new Vector3())
  const tangent = new Vector3(),
    right = new Vector3(),
    up = new Vector3(),
    vertical = new Vector3(0, 1, 0)
  const rotation = new Matrix4()
  return (t: number, walk: number, flourish: number, reveal: number) => {
    const phase = 1.35 - (t * tau) / 6.4 + 0.12 * Math.sin(t * 1.7)
    const opened = Math.min(1, Math.max(0, reveal))
    coil.scale.setScalar(0.87 + 0.13 * opened)
    for (let j = 0; j <= sections; j++) {
      const v = j / sections,
        a = phase + v * span
      const wave = Math.sin(a * 3 - t * 1.25)
      // Allow room for the open sleeves at the sides. The tail follows the
      // same path as the head, sweeping behind the crown and below the hands.
      const front = Math.cos(a),
        behind = Math.min(0, front)
      const radius = 71 + 9 * (1 - front * front) + wave * 3 + flourish * 4 + walk * 2
      centres[j]!.set(
        radius * Math.sin(a),
        64 - 34 * front + 16 * behind * behind + 5 * wave + flourish * 3 - 7 * v,
        radius * front - 3,
      )
    }
    for (let j = 0; j <= sections; j++) {
      const p = centres[j]!
      tangent.subVectors(centres[Math.max(0, j - 1)]!, centres[Math.min(sections, j + 1)]!).normalize()
      right.crossVectors(vertical, tangent).normalize()
      up.crossVectors(tangent, right)
      if (!j) {
        head.position.copy(p)
        head.quaternion.setFromRotationMatrix(rotation.makeBasis(right, up, tangent))
        head.rotateZ(0.18 * Math.sin(t * 2.7))
      }
      for (let k = j * sides; k < (j + 1) * sides; k++) {
        const x = rest.getX(k),
          y = rest.getY(k)
        position.setXYZ(
          k,
          p.x + x * right.x + y * up.x,
          p.y + x * right.y + y * up.y,
          p.z + x * right.z + y * up.z,
        )
      }
    }
    position.needsUpdate = true
    geo.computeVertexNormals()
  }
}
