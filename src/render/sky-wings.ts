import { Group, TorusGeometry } from 'three'
import { Batch, type V } from './craft'

// Rigid moving parts are posed before the same crowd pass as the national crew.
// Keep animation off the save and out of simulation ticks.
type Pose = (time: number, moving: boolean, lunge: number) => void
const motions = new WeakMap<Group, Pose>()
export const wingMotion = (model: Group) => motions.get(model)
const { PI, sin, cos } = Math
const tau = 2 * PI,
  sides = [-1, 1]
const yellow = 0xffc634,
  ivory = 0xfff3cf,
  wood = 0x6a371e,
  ink = 0x15233c,
  leaf = 0x60b535,
  grass = 0x20753b
const ice = 0x9bfeff,
  violet = 0x6034c5,
  pink = 0xf15fce,
  deep = 0x272065
const iron = 0x293345,
  steel = 0x90a7b6,
  copper = 0xbe612b,
  amber = 0xffaa21

function hoop(g: Batch, centre: V, r: number, tube: number, tint: number, rot: V = [PI / 2, 0, 0]) {
  g.add(new TorusGeometry(r, tube, 5, 24), tint, centre, [1, 1, 1], rot)
}

export function skyAirframe(id: number, root: Group, g: Batch, team: number) {
  const parts: Pose[] = []
  function joint(
    name: string,
    at: V,
    shape: Batch,
    pose: (pivot: Group, time: number, moving: boolean, lunge: number) => void,
  ) {
    const pivot = new Group()
    pivot.name = name
    pivot.position.set(...at)
    pivot.add(shape.mesh())
    root.add(pivot)
    parts.push((t, m, a) => pose(pivot, t, m, a))
  }
  function jewelWeevil() {
    // Split beetle cases over a fine pair of beating flight wings.
    g.ball([0, 0.09, -0.17], [0.68, 0.56, 0.98], ink)
    g.ball([0, 0.27, 0.68], [0.55, 0.47, 0.54], grass)
    g.rod([0, 0.31, 0.89], [0, 0.1, 1.66], 0.18, leaf, 0.1)
    g.ball([0, 0.1, 1.64], [0.18, 0.16, 0.19], ink)
    for (const s of sides) {
      g.ball([s * 0.36, 0.41, 1.06], [0.16, 0.19, 0.12], ink)
      g.ball([s * 0.38, 0.48, 1.16], [0.056, 0.058, 0.053], ivory)
      g.rope(
        [
          [s * 0.19, 0.55, 0.88],
          [s * 0.35, 0.87, 0.96],
          [s * 0.63, 1.04, 0.83],
        ],
        0.032,
        wood,
      )
      g.ball([s * 0.63, 1.04, 0.83], [0.094, 0.12, 0.1], yellow)
      g.ball([s * 0.61, 0.62, -0.54], [0.44, 0.24, 1.02], s < 0 ? 0x06877d : 0x08a389, [0.3, -s * 0.55, 0])
      for (let j = 0; j < 3; j++)
        g.ball(
          [s * (0.42 + 0.2 * j), 0.73 + 0.084 * j, -0.22 - 0.32 * j],
          [0.15, 0.077, 0.15],
          j === 1 ? team : yellow,
        )
      const wing = new Batch()
      wing.ball([s * 0.89, 0, -0.04], [1.08, 0.075, 0.42], 0xf8df9d, [0, s * 0.14, 0])
      wing.ball([s * 1.41, 0.03, -0.12], [0.34, 0.073, 0.27], ivory)
      for (let j = 0; j < 4; j++)
        wing.rod([0, 0.035, 0], [s * (1.16 + 0.2 * j), 0.046, -0.52 + j * 0.16], 0.023, wood, 0.008, 4)
      wing.rod([0, 0, 0.24], [s * 1.94, 0.01, -0.14], 0.052, yellow, 0.018)
      joint('flight-wing', [s * 0.44, 0.19, 0.24], wing, (p, t, m) => {
        p.rotation.z = s * (0.16 + 0.42 * sin(t * (m ? 24 : 18)))
      })
    }
    return -0.34
  }
  function mushroom() {
    g.rod([0, -0.32, 0], [0, 0.65, 0], 0.25, ivory, 0.41, 12)
    g.ball([0, -0.21, 0], [0.5, 0.17, 0.5], wood)
    const cap = new Batch()
    cap.ball([0, 0.1, 0], [1.5, 0.19, 1.5], ivory)
    cap.rod([0, 0.08, 0], [0, 0.41, 0], 1.49, 0xbc2426, 1.28, 24)
    cap.ball([0, 0.34, 0], [1.31, 0.68, 1.31], 0xe84225)
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12
      const x = sin(a),
        z = cos(a)
      cap.rod([0.31 * x, 0, 0.31 * z], [x * 1.43, 0.04, z * 1.43], 0.057, 0xe68c47, 0.018, 5)
      cap.ball([1.13 * x, 0.65, 1.13 * z], [0.16, 0.128, 0.16], i % 3 ? ivory : team)
      if (i % 2) cap.ball([0.67 * x, 0.9, 0.67 * z], [0.22, 0.13, 0.22], ivory)
      cap.rod([x * 1.42, 0.05, z * 1.42], [x * 1.42, -0.19, z * 1.42], 0.03, wood)
      cap.ball([x * 1.42, -0.2, z * 1.42], [0.124, 0.16, 0.125], yellow)
    }
    cap.ball([0, 1.01, 0], [0.34, 0.13, 0.34], yellow)
    joint('spore-bell', [0, 0.35, 0], cap, (p, t, m, a) => {
      p.rotation.y = 0.18 * t
      p.scale.y = 1 + 0.09 * sin(t * 4) - 0.21 * a
    })
    return -0.26
  }
  function seedFerry() {
    for (const s of [-1, 0, 1]) {
      const x = s * 1.04,
        y = s ? 0.87 : 1.55,
        z = s ? 0.21 : -0.49
      g.rod([s * 0.36, -0.17, 0.02], [x, y, z], 0.086, grass, 0.04)
      g.ball([s * 0.72, 0.16, -0.05], [0.21, 0.098, 0.57], leaf, [0.27, -s * 0.94, 0.08])
      const seeds = new Batch(true)
      seeds.ball([0, 0, 0], [0.28, 0.25, 0.28], yellow)
      for (let j = 0; j < 20; j++) {
        const a = (tau * j) / 20,
          r = j % 2 ? 0.68 : 0.49
        const tip: V = [sin(a) * r, j % 2 ? 0.18 : 0.48, cos(a) * r]
        seeds.rod([0, 0, 0], tip, 0.027, ivory, 0.013)
        seeds.ball(tip, [0.166, 0.18, 0.16], j % 4 ? ivory : team)
      }
      joint('parachute-seed', [x, y, z], seeds, (p, t) => {
        p.rotation.y = t * 0.66 + s
        p.rotation.z = 0.19 * sin(t * 2.7 + s) - 0.22 * s
      })
    }
    g.ball([0, -0.04, 0], [1.13, 0.29, 0.69], grass)
    for (const s of sides) g.ball([s * 0.61, 0.14, 0.1], [0.47, 0.19, 0.65], leaf, [0.2, 0.46 * s, s * 0.27])
    return -0.27
  }
  function skate() {
    g.ball([0, 0.06, 0], [0.55, 0.5, 1.06], deep)
    g.ball([0, 0.28, 0.29], [0.51, 0.39, 0.87], violet)
    g.rod([0, 0.31, 0.41], [0, 0.37, 1.58], 0.32, ice, 0.03, 6)
    for (const s of sides) {
      g.ball([s * 0.24, 0.49, 0.82], [0.12, 0.09, 0.19], team)
      const fin = new Batch()
      // The trailing stroke is an open crescent, clear of the straight bow.
      for (let j = 0; j < 9; j++) {
        const t = j / 8
        const tip: V = [s * (1.78 - 0.61 * t), 0.55 - 0.42 * t, -1.03 - 1.08 * t]
        const base: V = [s * 0.04, 0, 0.71 - 1.43 * t]
        fin.rod(base, tip, 0.22, j % 2 ? 0x245cd3 : violet, 0.046, 5)
        fin.ball(tip, [0.099, 0.084, 0.11], j % 2 ? ice : pink)
      }
      fin.rope(
        [
          [0, 0.05, 0.79],
          [s * 0.9, 0.36, 0.19],
          [s * 1.82, 0.56, -1.18],
        ],
        0.079,
        ice,
      )
      joint('comet-fin', [s * 0.36, 0.14, 0.28], fin, (p, t) => {
        p.rotation.z = s * (0.12 + 0.31 * sin(t * 4.2))
      })
    }
    g.rope(
      [
        [0, 0.2, -0.68],
        [0.28, 0.56, -1.2],
        [0, 0.31, -1.71],
        [0.19, 0.47, -2.16],
      ],
      0.073,
      pink,
    )
    g.rock([0.19, 0.47, -2.16], [0.17, 0.23, 0.17], ice)
    return -0.37
  }
  function eclipse() {
    g.ball([0, 0.39, 0], [0.93, 0.93, 0.93], 0x37228d)
    // The amber rim follows the eclipsed side under both lighting rigs.
    g.ball([0.03, 0.57, 0.28], [0.85, 0.81, 0.78], 0xfe8c36)
    g.ball([-0.07, 0.65, 0.37], [0.85, 0.81, 0.78], 0x100924)
    for (let i = 0; i < 2; i++) {
      const ring = new Batch()
      const r = 1.09 + i * 0.46
      hoop(ring, [0, 0, 0], r, 0.11, i ? ice : pink)
      for (let j = 0; j < 8; j++) {
        const a = (tau * j) / 8,
          x = r * sin(a),
          z = r * cos(a)
        ring.rock([x, 0, z], [0.19, j % 2 ? 0.18 : 0.38, 0.19], j % 2 ? ivory : i ? team : yellow)
        if (!i) ring.rod([x, 0, z], [x * 1.27, 0, z * 1.27], 0.11, pink, 0.012)
      }
      joint('eclipse-orbit', [0, 0.47, 0], ring, (p, t, m, a) => {
        p.rotation.set(0.47 + 0.1 * sin(t * 2) + a * 0.18, (i ? -1 : 1) * t * 1.4, i ? 0.45 : -0.45, 'ZXY')
      })
    }
    return -0.54
  }
  function moons() {
    for (const s of sides) {
      const bell = new Batch()
      bell.ball([0, 0.23, 0], [0.92, 0.88, 0.92], s > 0 ? 0x528ae5 : 0x7734d8)
      hoop(bell, [0, 0.02, 0], 0.91, 0.121, ice)
      hoop(bell, [0, 0.28, 0], 0.91, 0.037, pink)
      bell.ball([-0.14, 0.68, 0.24], [0.61, 0.48, 0.6], 0x9685fa)
      for (let j = 0; j < 6; j++) {
        const a = (tau * j) / 6
        bell.ball([0.79 * sin(a), 0.62, 0.79 * cos(a)], [0.122, 0.13, 0.122], j % 2 ? team : ice)
      }
      joint('moon-bell', [s * 0.92, 0.28, 0], bell, (p, t) => {
        p.scale.y = 1 + 0.14 * sin(t * 3 + s)
        p.rotation.z = -s * 0.12
      })
      for (let j = -1; j <= 1; j++)
        g.rope(
          [
            [s * (1.17 + 0.24 * j), 0.28, 0.32 * j],
            [s * 1.56, -0.41, 0.5 * j],
            [s * 1.2, -0.79, 0.49 * j],
            [s * 0.62, -0.9, 0.51 * j],
          ],
          0.061,
          j ? pink : ice,
        )
    }
    g.ball([0, -0.14, 0], [0.96, 0.28, 0.68], violet)
    g.rock([0, 0.56, 0.41], [0.26, 0.48, 0.29], team)
    return -0.38
  }
  function quadrotor() {
    g.box([0, 0.17, 0], [1, 0.74, 1.34], iron, [0, 0, 0], 0.09)
    g.box([0, 0.58, 0], [0.9, 0.13, 1.09], amber)
    g.box([0, 0.66, 0], [0.66, 0.08, 0.71], team)
    g.rod([0, 0.17, 0.57], [0, 0.17, 0.96], 0.39, steel, 0.31, 12)
    g.ball([0, 0.17, 0.98], [0.28, 0.28, 0.13], ink)
    g.ball([-0.05, 0.22, 1.07], [0.15, 0.15, 0.06], ice)
    for (const x of sides)
      for (const z of sides) {
        const centre: V = [x * 1.17, 0.54, z * 0.95]
        g.rod([0, 0.18, 0], centre, 0.16, copper, 0.104, 6)
        hoop(g, centre, 0.65, 0.078, iron)
        g.rod([centre[0], 0.38, centre[2]], [centre[0], 0.61, centre[2]], 0.2, amber, 0.14)
        const propeller = new Batch()
        for (let j = 0; j < 3; j++) {
          const a = (tau * j) / 3
          propeller.box([0.29 * sin(a), 0, 0.29 * cos(a)], [0.19, 0.069, 0.51], steel, [0.13, a, 0])
          propeller.ball([0.51 * sin(a), 0, 0.51 * cos(a)], [0.103, 0.039, 0.102], team)
        }
        joint('rotor', centre, propeller, (p, t) => {
          p.rotation.y = x * z * t * 10
        })
      }
    return -0.23
  }
  function press() {
    g.rod([0, -0.34, 0], [0, 0.65, 0], 0.59, iron, 0.45, 10)
    for (let i = 0; i < 2; i++) {
      const disc = new Batch()
      const r = 1.36 - i * 0.45
      hoop(disc, [0, 0, 0], r, 0.21, i ? steel : copper)
      for (let j = 0; j < 12; j++) {
        const a = (tau * j) / 12,
          x = sin(a),
          z = cos(a)
        disc.box([x * (r + 0.18), 0, z * (r + 0.18)], [0.37, 0.35, 0.47], j % 3 ? amber : team, [0, a, 0])
        if (!(j % 3)) disc.rod([0, 0, 0], [x * r, 0, z * r], 0.13, steel, 0.19, 4)
        disc.ball([x * r, 0.164, z * r], [0.066, 0.064, 0.066], iron)
      }
      joint('drive-gear', [0, 0.12 + i * 0.49, 0], disc, (p, t) => {
        p.rotation.y = t * (i ? -2.35 : 1.55)
      })
    }
    const piston = new Batch()
    piston.rod([0, 0, 0], [0, 0.57, 0], 0.24, steel)
    piston.rod([0, 0.38, 0], [0, 0.65, 0], 0.45, ink, 0.45, 8)
    piston.box([0, 0.67, 0], [0.64, 0.08, 0.29], team)
    joint('press-piston', [0, 0.52, 0], piston, (p, t, m, a) => {
      p.position.y = 0.57 + 0.12 * sin(5 * t) - 0.47 * a
    })
    return -0.41
  }
  function crane() {
    for (const z of sides) {
      g.box([0, 0.21, z * 0.57], [3.25, 0.25, 0.32], amber)
      g.box([0, 0.58, z * 0.57], [2.45, 0.12, 0.17], iron)
      for (let i = -2; i <= 2; i++)
        g.box([i * 0.51, 0.43, z * 0.57], [0.11, 0.58, 0.16], copper, [0, 0, i % 2 ? -0.83 : 0.83])
    }
    for (const s of sides) {
      g.box([s * 1.43, 0.34, 0], [0.51, 0.51, 1.83], iron, [0, 0, 0], 0.06)
      g.box([s * 1.43, 0.65, 0], [0.53, 0.22, 1.54], amber)
      for (let i = -2; i <= 2; i++) g.box([s * 1.43, 0.78, i * 0.26], [0.51, 0.068, 0.12], ink, [0, 0.36, 0])
      for (const z of sides) {
        const x = s * 1.45
        g.rod([x, 0.07, z * 0.57], [x, -0.21, z * 0.57], 0.31, steel, 0.41)
        g.rod([x, -0.21, z * 0.57], [x, -0.32, z * 0.57], 0.35, iron, 0.32)
        const exhaust = new Batch()
        exhaust.rod([0, 0, 0], [0, -0.68, 0], 0.23, team, 0.052)
        exhaust.rod([0, 0, 0], [0, -0.32, 0], 0.27, ivory, 0.13)
        joint('thruster', [x, -0.32, z * 0.57], exhaust, (p, t, m) => {
          p.scale.y = (m ? 1.32 : 0.76) + 0.18 * sin(t * 16 + s * z)
        })
      }
      g.rod([s * 0.98, 0.22, 0.59], [s * 0.76, -0.81, 0.5], 0.069, iron)
      g.rod([s * 0.98, 0.22, -0.59], [s * 0.76, -0.81, -0.5], 0.069, iron)
    }
    g.box([0, 0.69, 0], [0.98, 0.65, 1.08], copper, [0, 0, 0], 0.09)
    g.box([0, 0.79, 0.53], [0.83, 0.33, 0.13], team)
    g.box([0, 1.06, 0], [1.13, 0.14, 1.24], amber)
    g.box([0, -0.16, 0], [0.63, 0.69, 0.66], steel)
    return -0.43
  }

  const builds = [jewelWeevil, mushroom, seedFerry, skate, eclipse, moons, quadrotor, press, crane]
  const build = builds[id - 51]
  if (!build) throw Error('Missing aircraft ' + id)
  const bottom = build()
  const animate: Pose = (t, m, lunge) => {
    for (const part of parts) part(t, m, lunge)
  }
  motions.set(root, animate)
  animate(0, false, 0)
  return bottom
}
