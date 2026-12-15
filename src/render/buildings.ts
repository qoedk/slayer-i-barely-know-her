import { Vector3, type Group } from 'three'
import { Joinery } from './architecture/joinery'
import { roof } from './architecture/roof'

type Kind = 'hall' | 'house' | 'boathouse' | 'tower'
const sides = [-1, 1]
const dark = 0x412d28,
  timber = 0x78442c,
  honey = 0xb77846,
  gold = 0xf6be61
const stone = 0x88817b,
  pine = 0x276570,
  slate = 0x465964,
  red = 0x914431

function foundation(g: Joinery, w: number, d: number, h: number) {
  g.box(0, h / 2 - 0.155, 0, w, h + 0.29, d, 0x504843)
  for (let face = 0; face < 4; face++) {
    g.yaw((face * Math.PI) / 2)
    const length = face % 2 ? d : w,
      z = (face % 2 ? w : d) / 2
    for (let i = 0; i < 2; i++) {
      let x = -length / 2
      while (x < length / 2 - 0.01) {
        const width = Math.min(0.33 + g.random() * 0.42, length / 2 - x)
        g.box(
          x + width / 2,
          h * (i * 0.5 + 0.25) - 0.03,
          z,
          width - 0.01,
          h * 0.5 + 0.025,
          0.07 + g.random() * 0.09,
          g.stain(stone, 0.55),
        )
        x += width
      }
    }
    g.box(0, h, z, length + 0.12, 0.105, 0.147, dark)
  }
  g.yaw(0)
}

function chimney(g: Joinery, x: number, z: number, top: number) {
  g.box(x, top - 0.69, z, 0.38, 1.24, 0.39, dark)
  for (let i = 0; i < 6; i++) {
    g.box(x + g.random() * 0.04, top - 0.24 - i * 0.185, z, 0.44, 0.177, 0.45, g.stain(stone, 0.52))
  }
  g.box(x, top - 0.08, z, 0.54, 0.16, 0.53, 0x665954)
  g.box(x, top, z, 0.365, 0.019, 0.355, 0x291e28)
  g.smoke.push(new Vector3(x, top, z))
}

function banner(g: Joinery, x: number, top: number, z: number, w: number, h: number) {
  g.box(x, top, z, w * 1.3, 0.065, 0.09, honey)
  for (const sign of sides) {
    g.boss(x + sign * w * 0.64, top, z + 0.049, 0.055, 0.05, gold, 6)
    // Shade the folds along the embroidered hem of each pennant.
    g.quad(
      [x, top - h, z + 0.042],
      [x + (sign * w) / 2, top - h * 0.81, z],
      [x + (sign * w) / 2, top, z],
      [x, top, z + 0.022],
      pine,
      0.73,
      1.2,
    )
    g.beam(
      [x, top - h + 0.04, z + 0.05],
      [x + (sign * w) / 2, top - h * 0.81 + 0.04, z + 0.016],
      0.036,
      0.022,
      gold,
    )
    g.box(x + sign * (w / 2 - 0.032), top - h * 0.4, z + 0.012, 0.022, h * 0.8, 0.02, gold)
    g.beam(
      [x, top - h * 0.17, z + 0.067],
      [x + sign * w * 0.27, top - h * 0.44, z + 0.067],
      0.038,
      0.017,
      gold,
    )
    g.beam(
      [x, top - h * 0.68, z + 0.067],
      [x + sign * w * 0.27, top - h * 0.44, z + 0.067],
      0.038,
      0.017,
      gold,
    )
  }
  g.boss(x, top - h * 0.44, z + 0.071, w * 0.124, 0.031, gold, 6)
}

function casement(g: Joinery, x: number, y: number, z: number, w: number, h: number) {
  g.box(x, y, z + 0.04, w + 0.16, h + 0.15, 0.125, dark)
  g.light(x, y, z + 0.11, w, h, 0.29)
  g.box(x, y, z + 0.14, 0.042, h + 0.02, 0.044, timber)
  g.box(x, y + 0.045, z + 0.14, w + 0.012, 0.039, 0.044, timber)
  g.box(x, y - h / 2 - 0.048, z + 0.127, w + 0.21, 0.066, 0.186, honey)
  g.box(x, y + h / 2 + 0.065, z + 0.104, w + 0.18, 0.075, 0.143, timber)
}

function lantern(g: Joinery, x: number, y: number, z: number) {
  g.box(x, y + 0.31, z - 0.09, 0.074, 0.084, 0.43, timber)
  g.box(x, y + 0.22, z, 0.033, 0.18, 0.033, dark)
  g.light(x, y, z, 0.192, 0.245, 0.35)
  for (const s of sides) {
    g.box(x, y + s * 0.146, z, 0.244, 0.056, 0.205, honey)
    g.box(x + s * 0.092, y, z + 0.033, 0.026, 0.26, 0.061, dark)
  }
}

function door(g: Joinery, z: number, base: number, eave: number, w: number, royal: boolean) {
  const h = eave - base - 0.1,
    y = base + h / 2
  g.box(0, y, z, w + 0.14, h, 0.08, 0x221b1d)
  const n = royal ? 10 : 6
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (w * (i + 0.5)) / n
    g.box(x, y, z + 0.05, w / n - 0.013, h, 0.068, g.stain(royal ? 0x693526 : timber))
  }
  for (const s of sides) {
    g.box(s * (w / 2 + 0.095), y, z + 0.048, 0.133, h + 0.06, 0.167, honey)
    for (const dy of [-0.31, 0.29]) {
      g.box(s * w * 0.265, y + h * dy, z + 0.117, w * 0.448, 0.068, 0.071, dark)
      g.boss(s * w * 0.11, y + h * dy, z + 0.161, 0.035, 0.02, gold, 5)
    }
    g.boss(s * w * 0.12, y, z + 0.114, 0.073, 0.04, gold, 6)
    if (royal) {
      g.box(s * 0.037, y, z + 0.12, 0.036, h, 0.036, gold)
      g.box(s * (w / 2 + 0.094), y, z + 0.14, 0.039, h, 0.024, gold)
    }
  }
  g.box(0, eave - 0.1, z + 0.056, w + 0.45, 0.155, 0.237, dark)
  g.box(0, eave - 0.07, z + 0.103, w + 0.49, 0.057, 0.206, honey)
}

function steps(g: Joinery, z: number, w: number, count: number) {
  for (let i = 0; i < count; i++) {
    const h = (count - i) * 0.112
    g.box(0, h / 2, z + 0.14 * i + 0.059, w + 0.04 * i, h, 0.154, g.stain(stone))
  }
}

function gable(g: Joinery, y: number, z: number, span: number, h: number, royal: boolean) {
  const n = Math.round(span / 0.162)
  for (let k = -n + 1; k < n; k++) {
    const t = 1 - (Math.abs(k) + 0.4) / n
    const height = h * t * (0.58 + 0.42 * t)
    g.box(
      (k * span) / n,
      y + height / 2,
      z + 0.013,
      span / n - 0.014,
      height,
      0.038,
      g.stain(royal ? 0x915335 : timber),
    )
  }
  g.box(0, y - 0.012, z, span * 2, 0.124, 0.136, dark)
  g.box(0, y + 0.031, z + 0.05, span * 2, 0.043, 0.075, honey)
  if (royal) {
    for (const s of sides) {
      g.beam(
        [s * 0.22, y + 0.085, z + 0.067],
        [s * span * 0.551, y + h * 0.32, z + 0.067],
        0.085,
        0.072,
        honey,
      )
      g.beam([s * 0.41, y + 0.06, z + 0.075], [s * 0.41, y + h * 0.56, z + 0.075], 0.081, 0.061, honey)
    }
    const cy = y + h * 0.38
    g.boss(0, cy, z + 0.072, 0.36, 0.065, dark)
    g.boss(0, cy, z + 0.147, 0.315, 0.025, gold)
    g.boss(0, cy, z + 0.18, 0.259, 0.023, pine)
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      g.beam([0, cy, z + 0.213], [0.21 * Math.sin(a), cy + 0.21 * Math.cos(a), z + 0.213], 0.05, 0.026, gold)
    }
    g.boss(0, cy, z + 0.23, 0.113, 0.075, gold, 8)
    g.boss(0, cy, z + 0.313, 0.064, 0.043, red, 6)
  } else {
    casement(g, 0, y + 0.27, z + 0.055, 0.34, 0.25)
  }
}

function walls(g: Joinery, w: number, d: number, base: number, eave: number, paint: number, royal: boolean) {
  const height = eave - base
  g.box(0, base + height / 2, 0, w, height, d, dark)
  // Lay up the two long elevations along the grain. Alternate ends project beyond the corner post.
  for (let f = 0; f < 4; f++) {
    g.yaw((f * Math.PI) / 2)
    const span = f % 2 ? d : w,
      z = (f % 2 ? w : d) / 2
    const n = Math.ceil(height / 0.158)
    for (let j = 0; j < n; j++) {
      g.box(
        0,
        base + ((j + 0.5) * height) / n,
        z,
        span + ((j + f) % 2 ? 0.2 : 0.068),
        height / n - 0.012,
        0.088,
        g.stain(paint),
      )
    }
    const bays = royal ? 4 : 3
    for (let j = 0; j <= bays; j++) {
      const x = (j / bays - 0.5) * span
      if (f === 0 && j > 0 && j < bays) continue
      g.box(x, base + height / 2, z + 0.067, 0.135, height, 0.131, dark)
      g.box(x, base + height / 2, z + 0.11, 0.086, height, 0.089, timber)
      g.box(x, base + 0.14, z + 0.09, 0.166, 0.182, 0.158, 0x534340)
      if (royal) g.box(x, base + 0.24, z + 0.09, 0.173, 0.058, 0.162, gold)
    }
    g.box(0, eave - 0.056, z, span + 0.27, 0.158, 0.181, dark)
    if (f % 2) {
      for (let j = 0; j < bays; j++) {
        const x = ((j + 0.5) / bays - 0.5) * span
        casement(g, x, base + height * 0.52, z + 0.062, 0.42, royal ? 0.71 : 0.48)
      }
    }
  }
  g.yaw(0)
}

function hall(g: Joinery, enchanted: boolean) {
  foundation(g, 5.34, 4.25, 0.42)
  walls(g, 5.16, 4.08, 0.42, 2.24, red, true)
  roof(g, 2.99, 0, 2.272, 2.21, 2.33, enchanted ? 0x215960 : 0x445661, 'skirt')
  gable(g, 2.21, 2.272, 2.99, 2.33, false)

  // A second, narrower lantern storey peeks through the long roof.
  walls(g, 2.76, 4.59, 3.105, 4.27, 0x8c4c33, true)
  roof(g, 1.814, 0, 2.493, 4.24, 1.594, enchanted ? 0x46406c : 0x42616b, 'top')
  gable(g, 4.24, 2.493, 1.814, 1.594, true)
  for (const s of sides) {
    casement(g, s * 0.875, 3.773, 2.356, 0.38, 0.406)
    g.box(s * 1.295, 3.76, 2.36, 0.176, 0.94, 0.18, honey)
    g.box(s * 1.295, 4.063, 2.36, 0.197, 0.082, 0.206, gold)
  }
  chimney(g, -1.34, -1.45, 4.91)

  // Recessed doors, a smaller projecting gable, and a pair of flanking standards.
  g.box(0, 1.12, 2.188, 2.735, 2.21, 0.428, dark)
  door(g, 2.408, 0.42, 2.344, 1.434, true)
  for (const s of sides) {
    const x = s * 1.282
    g.box(x, 1.266, 2.418, 0.242, 2.159, 0.27, timber)
    g.box(x, 1.27, 2.572, 0.083, 2.065, 0.044, honey)
    g.box(x, 0.255, 2.418, 0.37, 0.467, 0.366, stone)
    for (const y of [0.53, 0.69, 2.025, 2.208]) {
      g.box(x, y, 2.418, 0.27, 0.078, 0.337, gold)
    }
    lantern(g, x, 1.42, 2.784)
    banner(g, s * 2.081, 2.168, 2.336, 0.694, 1.547)
  }
  roof(g, 1.612, 2.153, 0.516, 2.341, 1.257, enchanted ? 0x46406c : 0x42616b, 'porch')
  gable(g, 2.341, 2.669, 1.612, 1.257, true)
  steps(g, 2.468, 2.06, 4)
}

function cottage(g: Joinery, boat: boolean, seed: number) {
  const w = boat ? 3.22 : 2.66,
    d = boat ? 3.46 : 3.022
  const base = boat ? 0.182 : 0.293,
    eave = boat ? 1.876 : 1.591
  const half = d / 2,
    radius = w / 2 + 0.26,
    height = boat ? 1.35 : 1.245
  const colour = boat ? 0x965136 : [0x655043, 0x884434, 0x566162, 0x666346][(seed >>> 0) % 4]!
  foundation(g, w + 0.12, d + 0.12, base)
  walls(g, w, d, base, eave, boat ? 0x88412c : 0x996340, false)
  roof(g, radius, 0, half + 0.239, eave, height, colour)
  gable(g, eave, half + 0.239, radius, height, false)
  door(g, half + 0.088, base, eave, boat ? 1.86 : 0.74, false)
  if (boat) {
    for (const s of sides) lantern(g, s * 1.252, 1.14, half + 0.326)
    for (let i = 0; i < 7; i++)
      g.box((i - 3) * 0.294, 0.096, half + 0.257, 0.285, 0.051, 0.445, g.stain(honey))
  } else {
    steps(g, half + 0.127, 0.99, 3)
    const s = seed % 2 ? 1 : -1
    casement(g, s * 0.901, 0.989, half + 0.071, 0.366, 0.505)
    lantern(g, -s * 0.797, 1.061, half + 0.287)
    if(seed%3===2){
      // A covered porch opens onto the harbour.
      for(const sign of sides)g.box(sign*.66,.74,half+.54,.11,1.48,.11,timber)
      roof(g,.79,half+.32,.37,1.39,.51,0x557044)
    }else if(seed%3===0){
      for(const sign of sides)g.box(sign*.71,.71,half+.31,.07,1.42,.07,honey)
      g.box(0,1.41,half+.31,1.58,.075,.069,dark)
      for(let j=-2;j<=2;j++)g.box(j*.29,1.21,half+.31,.245,.35,.04,j%2?pine:0xffe6bc)
    }
    chimney(g, -s * 0.738, -0.778, 3.004)
  }
}

function lookout(g: Joinery) {
  foundation(g, 1.622, 1.622, 0.336)
  for (let f = 0; f < 4; f++) {
    g.yaw((f * Math.PI) / 2)
    g.beam([-0.678, 0.291, 0.678], [-0.577, 3.738, 0.577], 0.174, 0.174, timber)
    for (const s of sides) g.beam([s * 0.64, 0.435, 0.683], [-s * 0.577, 2.254, 0.638], 0.099, 0.088, honey)
    g.box(0, 1.403, 0.659, 1.476, 0.127, 0.144, dark)
    g.box(0, 2.269, 0.684, 1.967, 0.176, 0.147, dark)
    g.box(0, 2.466, 0.936, 1.971, 0.273, 0.136, timber)
    for (let i = -2; i <= 2; i++) g.box(i * 0.425, 2.712, 0.924, 0.073, 0.415, 0.088, honey)
    g.box(0, 2.936, 0.925, 1.978, 0.087, 0.164, timber)
    g.box(0, 3.609, 0.667, 2.099, 0.193, 0.196, timber)
    for (const s of sides) g.beam([s * 0.56, 3.18, 0.604], [s * 0.946, 3.634, 0.594], 0.121, 0.105, honey)
  }
  g.yaw(0)
  g.box(0, 2.285, 0, 1.998, 0.132, 1.998, dark)
  g.box(0, 3.674, 0, 1.944, 0.074, 1.944, dark)
  banner(g, 0, 2.976, 1.031, 0.666, 1.542)
  lantern(g, 0, 3.24, 0.641)
  roof(g, 1.074, 0, 1.041, 3.677, 0.942, slate)
  gable(g, 3.677, 1.041, 1.074, 0.942, false)
}

/** Front faces +Z. Smoke is returned in building-local space so the harbour can
 * animate all the chimneys with one particle system, even for rotated buildings. */
export function building(kind: Kind, seed: number, enchanted = false): Group {
  const g = new Joinery(seed)
  if (kind === 'hall') hall(g, enchanted)
  else if (kind === 'tower') lookout(g)
  else cottage(g, kind === 'boathouse', seed)
  return g.finish()
}
