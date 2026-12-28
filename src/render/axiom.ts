import { Group } from 'three'
import { Batch } from './craft'
import type { Unit } from '../data/battle'
import { both } from './atelier'

const ink = 0x202235,
  steel = 0x9eaeb7,
  porcelain = 0xf4e1c4,
  bronze = 0x985230,
  ice = 0x6befff,
  rubber = 0x181721

// A guided demolition press. Travel is visual only, the match still decides the hit.
function demolitionPress(team: number) {
  const g = new Batch(),
    head = new Batch()
  g.box([0, 0.508, -0.082], [1.194, 0.296, 1.904], ink)
  g.box([0, 0.687, -0.31], [0.998, 0.176, 1.389], team)
  for (const d of both) {
    // Cleated tracks around three armoured road wheels.
    const x = d * 0.627
    g.box([x, 0.312, -0.06], [0.35, 0.507, 1.831], rubber)
    for (let i = -1; i <= 1; i++) {
      const z = i * 0.673 - 0.06
      g.rod([x, 0.337, z], [d * 0.835, 0.337, z], 0.314, rubber, 0.315, 10)
      g.rod([d * 0.835, 0.337, z], [d * 0.871, 0.337, z], 0.254, steel, 0.235, 10)
      g.rod([d * 0.871, 0.337, z], [d * 0.899, 0.337, z], 0.154, team, 0.117)
      g.rod([d * 0.898, 0.337, z], [d * 0.937, 0.337, z], 0.081, ink, 0.071, 6)
    }
    for (let i = -4; i <= 4; i++)
      for (const y of [0.054, 0.58])
        g.box([x, y, 0.216 * i - 0.06], [0.399, 0.103, 0.155], i % 2 ? 0x393949 : ink)
    for (const z of both)
      for (let j = -1; j <= 1; j++) {
        const angle = j * 0.758
        g.box(
          [x, 0.33 + Math.sin(angle) * 0.293, z * (0.673 + 0.291 * Math.cos(angle)) - 0.06],
          [0.393, 0.156, 0.114],
          0x383949,
          [-z * angle, 0, 0],
        )
      }
    g.box([x, 0.719, -0.073], [0.433, 0.137, 2.139], porcelain)
    for (let i = -2; i <= 2; i++)
      g.box([x, 0.79, -0.077 + i * 0.306], [0.371, 0.026, 0.148], i % 2 ? team : ink, [0, d * 0.362, 0])
    g.box([d * 0.37, 1.037, -0.059], [0.187, 0.583, 1.401], team)
    g.box([d * 0.47, 1.041, -0.066], [0.057, 0.211, 0.824], ink)
    g.box([d * 0.495, 1.036, -0.074], [0.038, 0.079, 0.631], ice)
    for (const z of [-0.576, 0.472]) {
      g.box([d * 0.361, 1.339, z], [0.151, 0.053, 0.141], steel)
      g.rod([d * 0.361, 1.357, z], [d * 0.361, 1.391, z], 0.045, ink, 0.045, 6)
    }
    g.rod([d * 0.398, 1.009, 0.448], [d * 0.398, 1.009, 0.875], 0.144, ink)
    g.rod([d * 0.398, 1.009, 0.805], [d * 0.398, 1.009, 0.964], 0.122, bronze)
    g.rod([d * 0.361, 0.659, -0.862], [d * 0.361, 1.432, -0.862], 0.112, steel)
    g.rod([d * 0.361, 1.327, -0.862], [d * 0.361, 1.464, -0.862], 0.125, ink)
    g.rod([d * 0.361, 1.463, -0.862], [d * 0.361, 1.48, -0.862], 0.081, rubber)
    head.rod([d * 0.398, 1.009, 0.486], [d * 0.398, 1.009, 1.283], 0.079, steel)
  }
  g.rod([0, 1.019, -0.871], [0, 1.019, 0.771], 0.349, ink)
  g.rod([0, 1.019, 0.704], [0, 1.019, 0.919], 0.324, porcelain)
  for (let i = -2; i <= 2; i++)
    g.box([0, 1.365, i * 0.221 - 0.116], [0.582, 0.068, 0.123], i % 2 ? steel : team)
  head.rod([0, 1.019, 0.333], [0, 1.019, 1.314], 0.209, steel)
  head.rod([0, 1.019, 1.046], [0, 1.019, 1.166], 0.286, bronze, 0.297)
  head.box([0, 1.019, 1.251], [1.129, 0.806, 0.271], ink)
  head.box([0, 1.019, 1.41], [1.17, 0.837, 0.119], team)
  for (let i = -1; i <= 1; i++) {
    head.box([i * 0.35, 1.019, 1.539], [0.247, 0.663, 0.173], steel)
    for (const edge of both)
      head.rod(
        [i * 0.35, 1.019 + edge * 0.281, 1.622],
        [i * 0.35, 1.019 + edge * 0.281, 1.649],
        0.039,
        ink,
        0.037,
        5,
      )
    head.box([i * 0.35, 1.019, 1.666], [0.193, 0.471, 0.112], ink)
  }
  const moving = head.mesh()
  moving.name = 'ram-piston'
  return new Group().add(g.mesh(), moving)
}

export function machineGear(kind: Unit, rival: boolean, role: number) {
  const team = rival ? 0xe13930 : 0xff972b
  if (kind === 'ram') return demolitionPress(team)
  const g = new Batch(kind !== 'seer')
  // Recessed chest plate and large enamel pauldrons carry the team colour from above.
  g.box([0, 0.687, -0.204], [0.458, 0.579, 0.139], ink)
  for (const d of both) {
    g.box([d * 0.268, 0.842, 0], [0.264, 0.219, 0.427], team, [0, 0, -d * 0.22])
    for (const z of [-0.128, 0.128])
      g.box([d * 0.338, 0.945, z], [0.071, 0.029, 0.048], ink, [0, 0, -d * 0.22])
    g.box([d * 0.36, 0.792, 0], [0.103, 0.136, 0.368], porcelain, [0, 0, -d * 0.22])
  }
  g.box([0, 0.707, 0.178], [0.299, 0.22, 0.059], ink)
  g.box([0, 0.707, 0.214], [0.234, 0.091, 0.026], team)
  for (let i = -1; i <= 1; i++) g.box([0, 0.71 + i * 0.144, -0.277], [0.356, 0.079, 0.03], i ? team : steel)
  const job = ['', 'herbalist', 'mounted', 'patrol', 'valkyrie'][role] || kind
  // Hardpoints stay on the shoulder frame while the grippers reach forward.
  function socket() {
    g.rod([-0.259, 0.848, 0.139], [-0.387, 0.704, 0.204], 0.078, ink)
    g.rod([-0.387, 0.616, 0.204], [-0.392, 0.812, 0.204], 0.094, ink)
    g.rod([-0.386, 0.668, 0.204], [-0.39, 0.739, 0.204], 0.099, team)
  }
  if (job === 'guard' || job === 'warden') {
    socket()
    g.rod([0.266, 0.833, 0.139], [0.318, 0.684, 0.311], 0.086, steel)
    const wall = job === 'warden'
    const w = wall ? 0.79 : 0.476,
      h = wall ? 1.163 : 0.64
    g.box([0.319, 0.664, 0.332], [w, h, 0.127], ink)
    g.box([0.319, 0.664, 0.411], [w * 0.84, h * 0.88, 0.06], team)
    for (const d of both) {
      g.box([0.319 + d * w * 0.281, 0.683, 0.452], [w * 0.105, h * 0.887, 0.064], porcelain)
      if (wall) g.box([0.319 + d * 0.39, 0.665, 0.31], [0.24, 1.007, 0.102], steel, [0, d * 0.69, 0])
    }
    if (wall)
      for (let i = -1; i <= 1; i++) g.box([0.319, 0.656 + i * 0.243, 0.465], [0.371, 0.113, 0.054], ink)
    else g.box([0.319, 0.713, 0.45], [0.159, 0.162, 0.083], ink, [0, 0, 0.785])
    g.rod([-0.362, 0.213, 0.174], [-0.432, 1.498, 0.231], 0.051, steel)
    g.box([-0.429, 1.322, 0.229], [0.158, 0.236, 0.153], ink)
    if (wall) {
      g.box([-0.43, 1.528, 0.239], [0.421, 0.176, 0.262], team)
      for (const d of both) g.box([-0.43 + d * 0.21, 1.528, 0.239], [0.067, 0.249, 0.291], steel)
    } else g.rod([-0.43, 1.393, 0.236], [-0.451, 1.776, 0.257], 0.129, ice, 0.012, 4)
  } else if (job === 'berserker' || job === 'valkyrie' || job === 'colossus') {
    for (const d of both) {
      g.box([d * 0.356, 0.78, 0.062], [0.292, 0.337, 0.54], ink)
      g.box([d * 0.376, 0.774, 0.291], [0.378, 0.327, 0.36], team)
      for (let i = -1; i <= 1; i++) g.box([d * 0.376 + i * 0.116, 0.763, 0.496], [0.077, 0.244, 0.145], steel)
      g.rod([d * 0.289, 0.707, -0.24], [d * 0.479, 1.429, -0.391], 0.103, ink)
      g.rod([d * 0.46, 1.331, -0.376], [d * 0.515, 1.546, -0.416], 0.121, team)
      if (job === 'valkyrie')
        for (let j = 0; j < 3; j++)
          g.box(
            [d * (0.464 + 0.144 * j), 1.221 - j * 0.031, -0.331],
            [0.11, 1.357 - 0.22 * j, 0.228],
            j % 2 ? porcelain : team,
            [0.12, 0, -d * 0.536],
          )
    }
  } else if (job === 'scout' || job === 'mounted' || job === 'patrol' || job === 'chariot') {
    for (const d of both) {
      g.box([d * 0.318, 0.244, -0.289], [0.264, 0.483, 0.669], team)
      g.box([d * 0.446, 0.263, -0.342], [0.081, 0.241, 0.371], ink)
    }
    if (job === 'mounted' || job === 'chariot') {
      g.box([0, 0.116, -0.53], [0.979, 0.252, 0.316], steel)
      g.rod([-0.397, 0.289, 0.096], [-0.397, 1.852, 0.096], 0.046, ink)
      g.rod([-0.397, 1.763, 0.096], [-0.397, 2.119, 0.096], 0.112, ice, 0.009)
      g.box([-0.576, 1.502, 0.1], [0.416, 0.246, 0.086], team)
    } else if (job === 'patrol') {
      g.box([-0.274, 0.689, 0.427], [0.212, 0.192, 0.813], ink)
      g.box([-0.274, 0.779, 0.417], [0.187, 0.081, 0.701], team)
      g.box([-0.274, 0.659, 0.638], [0.786, 0.122, 0.127], porcelain)
    } else {
      g.rod([-0.306, 0.489, -0.273], [-0.306, 1.712, -0.273], 0.041, steel)
      g.rod([-0.306, 1.582, -0.273], [-0.306, 1.861, -0.273], 0.118, team)
      g.rod([-0.306, 1.854, -0.273], [-0.306, 1.951, -0.273], 0.114, ice)
    }
  } else {
    socket()
    g.box([0, 0.824, -0.279], [0.853, 0.177, 0.128], ink)
    const medic = job === 'herbalist'
    const light = medic ? 0x5bffc2 : job === 'witch' ? 0xb6fc52 : job === 'warlock' ? 0xb85dff : ice
    g.rod([-0.358, 0.14, 0.208], [-0.383, 1.598, 0.208], 0.053, steel)
    g.rod([-0.383, 1.364, 0.208], [-0.383, 1.507, 0.208], 0.147, ink)
    g.rock([-0.383, 1.637, 0.208], [0.154, 0.254, 0.154], light)
    if (medic) {
      g.box([0, 0.72, -0.339], [0.596, 0.586, 0.264], porcelain)
      for (const d of both) {
        g.rod([d * 0.229, 0.584, -0.33], [d * 0.229, 1.11, -0.33], 0.103, light)
        g.rod([d * 0.229, 1.105, -0.33], [d * 0.229, 1.179, -0.33], 0.114, ink)
      }
      g.box([0.25, 0.618, 0.281], [0.421, 0.472, 0.181], ink)
      g.box([0.25, 0.618, 0.381], [0.238, 0.22, 0.036], light, [0, 0, 0.785])
    } else if (job === 'seer') {
      // A receiver dish on a rear mast, with a projecting feed horn.
      g.rod([0, 0.642, -0.264], [0, 1.502, -0.471], 0.072, steel)
      g.rod([0, 1.439, -0.567], [0, 1.549, -0.382], 0.193, ink, 0.664, 12)
      g.rod([0, 1.55, -0.384], [0, 1.571, -0.337], 0.554, team, 0.498, 12)
      for (let j = 0; j < 6; j++) {
        const a = (j * Math.PI) / 3
        g.rod(
          [0, 1.57, -0.319],
          [0.521 * Math.sin(a), 1.571 + 0.432 * Math.cos(a), -0.336 - 0.266 * Math.cos(a)],
          0.027,
          steel,
          0.016,
        )
      }
      g.rod([0, 1.573, -0.343], [0, 1.757, -0.153], 0.053, ink, 0.093)
      g.rock([0, 1.773, -0.129], [0.119, 0.11, 0.12], light)
    } else
      for (const d of both) {
        if (job === 'warlock') {
          for (let i = 0; i < 3; i++)
            g.rock(
              [d * (0.361 + i * 0.134), 1.037 + i * 0.257, -0.315],
              [0.19, 0.224, 0.151],
              i === 1 ? light : ink,
            )
        } else if (job === 'witch') {
          g.box([d * 0.317, 0.859, -0.326], [0.127, 0.356, 0.108], ink)
          g.box([d * 0.422, 1.187, -0.341], [0.234, 0.702, 0.131], steel, [0, 0, -d * 0.516])
          g.box([d * 0.496, 1.303, -0.266], [0.27, 0.064, 0.043], light, [0, 0, -d * 0.516])
          g.box([d * 0.41, 1.134, -0.267], [0.256, 0.071, 0.032], light, [0, 0, -d * 0.516])
        } else {
          g.rod([d * 0.357, 0.733, -0.326], [d * 0.357, 1.656, -0.326], 0.086, steel)
          for (let i = 0; i < 3; i++)
            g.rod(
              [d * 0.357, 1.072 + i * 0.189, -0.326],
              [d * 0.357, 1.148 + i * 0.189, -0.326],
              0.184,
              i === 1 ? light : team,
            )
          g.rock([d * 0.357, 1.698, -0.326], [0.14, 0.161, 0.14], light)
        }
      }
  }
  return g.mesh()
}
