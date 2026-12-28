import { Group, MeshStandardMaterial, TorusGeometry } from 'three'
import { trims } from '../../data/wardrobe'
import type { QueenDesign } from '../../data/queen'
import { Batch, type V } from '../craft'
import { courtBeard } from './beards'
import { orbit, sides, tau, type Era } from './regent'

const { cos, sin } = Math
const iron = 0x353142, shadow = 0x1d192b, enamel = 0xeee7d9, bronze = 0xb55520
const brass = 0xffac38, orange = 0xff7722, solder = 0xaddaec, jade = 0x195857
const lamp = 0x5ef7ff, alert = 0xff395c, white = 0xfff6b6, coal = 0x101324

// Static engraving, pins and chips are baked into the same part. Only
// components which move relative to one another need their own joint.
function part(parent: Group, name: string, at: V = [0, 0, 0]) {
  const q = new Group()
  q.name = name
  q.position.set(...at)
  parent.add(q)
  return q
}
function fit(g: Batch, root: Group, glow = false) {
  const material = new MeshStandardMaterial({ vertexColors: true, roughness: glow ? 0.28 : 0.59,
    metalness: glow ? 0.03 : 0.18 })
  const m = g.mesh(material)
  root.add(m)
  return material
}
function wheel(g: Batch, radius: number, tube: number, paint: number, z = 0) {
  const ring = new TorusGeometry(radius, tube, 7, 36)
  g.add(ring, paint, [0, 0, z])
  ring.dispose()
}
function gear(parent: Group, name: string, at: V, radius: number, teeth: number, paint: number) {
  const base = part(parent, name, at)
  const g = new Batch()
  const t = radius / teeth
  wheel(g, radius, t * 0.93, paint)
  wheel(g, radius - 1.16 * t, t * 0.43, shadow)
  for (let k = 0; k < teeth; k++) {
    const a = k * tau / teeth
    g.box([(radius + t) * sin(a), (radius + t) * cos(a), 0], [t * 2.71, t * 2.63, t * 1.73],
      k % 3 ? paint : bronze, [0, 0, -a])
  }
  fit(g, base)
  return base
}

// A field-service terminal. The processor, cooling fins and powered traces
// are readable from the back. The front panel displays a crown in pixels.
function mainboard(parent: Group, age: Era, design: QueenDesign, metal: number, dye?: number) {
  const panel = part(parent, 'motherboard', [0, 71, 0])
  const pcb = new Batch()
  pcb.box([0, 0, 0], [53, 47, 15], dye ?? iron, [0, 0, 0], 3.11)
  pcb.box([0, 0, -7.91], [50, 44, 1.8], dye ?? jade, [0, 0, 0], 2.1)
  pcb.box([0, 0, 7.87], [51.23, 45, 1.8], bronze, [0, 0, 0], 1.78)
  pcb.box([0, 0, 8.86], [48.61, 43.26, 1.3], dye ?? jade, [0, 0, 0], 2.11)
  for (const s of sides) {
    pcb.box([s * 24.36, 0, 0], [4.52, 33.25, 16.9], metal, [0, 0, 0], 0.93)
    for (const d of sides) {
      pcb.box([s * 22.14, d * 17.68, 0.01], [9.71, 11.74, 20.21], metal, [0, 0, 0], 1.44)
      for (const f of sides) {
        const x = s * 22.8, y = d * 18.24
        pcb.rod([x, y, f * 9.77], [x, y, f * 11.24], 2.13, shadow, 2.13, 8)
        pcb.box([x, y, f * 11.34], [2.67, 0.69, 0.28], brass, [0, 0, 0.73 * s * d])
      }
      for (let i = 0; i < 4; i++) {
        const x = s * (5.14 + i * 2.99), y = d * (12.1 + (3 - i) * 2.31)
        const z = -8.97
        pcb.box([x, y / 2, z], [0.83, Math.abs(y), 0.51], brass)
        pcb.box([s * 0.5 * (19 + Math.abs(x)), y, z], [19 - Math.abs(x), 0.83, 0.57], brass)
        pcb.ball([s * 19, y, z], [1.01, 1.02, 0.71], i % 2 ? lamp : solder)
      }
    }
    for (let k = 0; k < 7; k++) {
      const y = 3.19 * (k - 3)
      pcb.box([s * 23.83, y, 9.62], [3.51, 1.64, 1.21], k === 4 ? alert : k < 5 ? lamp : shadow)
      pcb.box([s * 25.11, y, -9.19], [6.43, 1.49, 1.52], brass)
    }
  }
  pcb.box([0, 3.61, 10.77], [44.11, 27.68, 6.63], dye ?? shadow, [0, 0, 0], 2.46)
  pcb.box([0, 3.61, 13.65], [40.91, 24.42, 2.77], brass, [0, 0, 0], 1.37)
  pcb.box([0, 3.61, 15.18], [38, 21.75, 1.61], coal, [0, 0, 0], 1.31)
  pcb.box([0, 0, -10.38], [24.14, 23.48, 3.6], shadow, [0, 0, 0], 1.49)
  pcb.box([0, 0, -12.06], [20.17, 20.18, 2.41], metal)
  for (let k = -4; k <= 4; k++) {
    pcb.box([k * 3.28, 19.8, 10.26], [1.61, 4.12, 1.29], k === 0 ? alert : brass)
    pcb.box([k * 3.48, -14.41, 10.29], [2.71, 8.11, 2.78], k % 2 ? iron : shadow)
    pcb.box([k * 3.48, -17.11, 11.89], [2.13, 1.98, 1.43], k % 2 ? lamp : orange)
  }
  fit(pcb, panel)
  const cooler = part(panel, 'processor-fan', [0, 0, -13.27])
  const blades = new Batch()
  blades.rod([0, 0, -0.5], [0, 0, -3.1], 2.91, brass)
  for (let k = 0; k < 6; k++) {
    const a = k * tau / 6
    blades.box([5.96 * sin(a), 5.96 * cos(a), -1.41], [3.26, 6.88, 1.84], iron, [0, 0, 0.47 - a])
  }
  wheel(blades, 10.24, 0.88, bronze, -1.31)
  fit(blades, cooler)
  const pixel = new Batch()
  const pattern = [
    '      X      ',
    'X    XXX    X',
    'XX   XXX   XX',
    'XXX XXXXX XXX',
    ' XXXXXXXXXXX ',
    ' XX  XXX  XX ',
    ' XXXXXXXXXXX ',
    '             ',
    '  XXXXXXXXX  ',
  ]
  for (const [j, row] of pattern.entries()) {
    for (let k = 0; k < row.length; k++) {
      if (row[k] !== 'X') continue
      pixel.box([(k - 6) * 2.12, 4.12 + (4 - j) * 2, 16.19], [1.97, 1.86, 0.6],
        j < 5 ? white : orange)
    }
  }
  for (const s of sides) {
    for (let j = 0; j < 6; j++)
      pixel.box([s * 16.71, 3.61 + (j - 2.5) * 2.76, 16.34], [0.76, 1.36, 0.58], j < 4 ? lamp : alert)
  }
  const crown = part(panel, 'pixel-crown')
  const rows = fit(pixel, crown, true)
  rows.emissive.set(0xff6a00)
  const scan = part(panel, 'display-scan', [0, 0, 16.86])
  const beam = new Batch()
  beam.box([0, 0, 0], [30.61, 0.49, 0.39], lamp)
  for (const s of sides) beam.box([s * 15.11, 0, 0], [1.3, 1.31, 0.54], white)
  fit(beam, scan, true)
  const shutters = sides.map((s) => {
    const slide = part(panel, 'display-shutter', [0, 3.65, 17.4])
    const shutter = new Batch()
    for (let j = -2; j <= 2; j++)
      shutter.box([0.49 * Math.abs(j) * s, j * 3.91, 0], [3.81, 3.53, 2.11],
        j === 0 ? alert : j % 2 ? orange : metal)
    fit(shutter, slide)
    return { s, slide }
  })
  const sockets = part(panel, 'plug-bank', [0, -4.13, 0.61])
  sockets.scale.set(1.71, 1.42, 1.62)
  if (design.beard) courtBeard(sockets, design)
  const comb = new Batch()
  for (let i = -3; i <= 3; i++) {
    const x = i * 5.61
    const h = 3.42 + (3 - Math.abs(i)) * 0.66
    comb.box([x, 23 + h / 2, 0], [3.82, h, 12.62], metal)
    comb.box([x, 23.45 + h, 0], [3.97, 1.42, 12.99], i % 2 ? brass : lamp)
  }
  if (age < 2) {
    comb.rod([16.87, 24.74, 0], [22.17, 34.18, 0], 1.34, bronze, 1.1)
    comb.ball([22.17, 34.18, 0], [2.83, 2.83, 2.83], alert)
  } else {
    // The heat sink unfolds into a crown of power rails, complete with
    // exposed terminals. Its conductors can be seen from both sides.
    for (let k = -2; k <= 2; k++) {
      const x = k * 11.74, y = 44 + (age - 2) * 7.24 + (k === 0 ? 8 : Math.abs(k) === 2 ? 3 : -4.21)
      comb.rod([k * 7.87, 24, 0], [x, y, 0], 3.25, bronze, 4.73, 6)
      comb.rod([k * 7.87, 24, 3.74], [x, y, 5.41], 1.34, brass, 1.78, 6)
      comb.box([x, y, 0], [8, 6.14, 11.34], shadow, [0, 0, -k * 0.14])
      comb.box([x, y + 3.73, 0], [7, 5.67, 8.53], k % 2 ? lamp : k === 0 ? alert : white,
        [0, 0, -k * 0.14], 1.15)
    }
  }
  fit(comb, panel)
  function animate(time: number, walk: number, flourish: number) {
    // A small search, a fast acquisition, then a firm stop.
    const seek = Math.tanh(3.2 * sin(1.27 * time))
    panel.rotation.y = 0.31 * seek - 0.17 * flourish
    panel.rotation.x = 0.058 * cos(2.54 * time) - 0.14 + 0.13 * walk
    panel.rotation.z = 0.041 * sin(3.81 * time)
    panel.position.y = 71 + 2.14 * sin(2.54 * time) + 3.84 * flourish
    cooler.rotation.z = time * 6.3 + 0.75 * sin(time * 3.81)
    rows.emissiveIntensity = 0.23 + 0.11 * sin(time * 5.28) + 0.52 * flourish
    scan.position.y = 3.64 + 9.34 * sin(3.1 * time)
    sockets.rotation.x = 0.081 * sin(2.9 * time) - 0.12 * walk
    for (const { s, slide } of shutters) {
      slide.position.y = 3.65
      slide.position.x = s * (21.34 - 4.38 * Math.max(0, cos(time * 3.81)) ** 6)
      slide.rotation.y = s * (0.32 - 0.24 * cos(time * 3.81))
    }
  }
  function expression(blink: number, left: number, right: number) {
    for (const { s, slide } of shutters) {
      slide.position.x *= 1 - 0.79 * blink
      slide.position.y += (s < 0 ? left : right) * 2.8
    }
  }
  return { animate, head: panel, expression }
}

function carriage(parent: Group, age: Era, metal: number, dye?: number) {
  const base = part(parent, 'hover-cradle')
  const g = new Batch()
  const r = 22 + age * 3.28
  g.rod([0, 15, 0], [0, 21, 0], r - 3.7, shadow, r, 12)
  g.rod([0, 20.52, 0], [0, 31, 0], r, dye ?? metal, r, 12)
  g.rod([0, 23, 0], [0, 25.82, 0], r + 0.52, orange, r + 0.52, 12)
  g.rod([0, 30.87, 0], [0, 33.62, 0], r + 1.31, iron, r + 1.33, 12)
  g.rod([0, 33.61, 0], [0, 36.12, 0], r, brass, r - 3.3, 12)
  // A turntable and telescoping lift with a reinforced cable loom.
  g.rod([0, 35, 0], [0, 51.27, 0], 10.1, shadow, 10.11, 12)
  for (const s of sides) {
    for (const d of sides) {
      const x = 14.37 * s, z = 5.12 * d
      g.rod([x, 35.2, z], [x, 45, z], 3.91, bronze)
      g.rod([x, 44.12, z], [x, 53.67, z], 2.71, solder)
    }
    g.rope([[s * 6.67, 55, -4.11], [s * 15.41, 51, -14.18], [s * 19.11, 37, -16.42],
      [s * 7.82, 34, -9.74]], 2.04, orange)
  }
  const plumes = part(parent, 'thruster-pulses', [0, 10.67, 0])
  const glow = new Batch()
  const count = 3 + age
  for (let i = 0; i < count; i++) {
    const t = tau * i / count, x = (r - 3.54) * sin(t), z = (r - 3.54) * cos(t)
    g.rod([x, 12.43, z], [x, 28.63, z], 6.56, iron, 8.11, 8)
    g.rod([x, 17.12, z], [x, 24.62, z], 7.71, bronze, 8.74)
    g.rod([x, 10.16, z], [x, 15.07, z], 7.99, dye ?? enamel, 6.73)
    g.rod([x, 9.11, z], [x, 11.29, z], 7.12, shadow)
    glow.rod([x, -2.13, z], [x, 0.14, z], 5.71, lamp, 5.84)
    glow.rod([x, -8.67, z], [x, -1.84, z], 0.42, lamp, 3.78)
  }
  fit(g, base)
  const fuel = fit(glow, plumes, true)
  fuel.emissive.set(0x008bff)
  const radials = new Batch()
  for (let k = 0; k < 18; k++) {
    const a = k * tau / 18, radius = r - 1.03
    radials.box([sin(a) * radius, 36.34, cos(a) * radius], [4.1, 2.31, 4.12],
      k % 3 ? bronze : lamp, [0, a, 0])
  }
  const turn = part(parent, 'motor-track')
  fit(radials, turn)
  const cells = sides.map((s) => {
    const rail = part(parent, 'service-rail', [s * (r - 5.77), 27.1, -6.31])
    const battery = new Batch()
    battery.box([s * 9.43, 3.1, 0], [24.31, 8.68, 8.41], iron)
    battery.box([s * 8.74, 3.81, 0], [16.4, 3.21, 9.13], brass)
    if (age) {
      const x = s * 17.51, h = 39 + 5.49 * age
      battery.box([x, h * 0.51, -0.5], [13.25, h, 17.71], shadow, [0, 0, 0], 1.45)
      for (let i = 0; i < 5; i++) {
        const y = 6.41 + i * (h - 9.38) / 5
        battery.box([x, y, 0.69], [14.86, 5.21, 17.14], i % 2 ? orange : bronze, [0, 0, 0], 0.91)
        battery.box([x, y, 9.8], [9.23, 2.76, 1.12], i === 4 ? alert : lamp)
      }
      battery.box([x, h, 0], [16.89, 6.68, 18.42], metal, [0, 0, 0], 1.27)
      battery.rod([x, h + 2.31, 0], [x, h + 6.24, 0], 4.23, brass, 3.67)
      if (age >= 2) {
        // A bank of cooling louvres, angled towards the rear.
        for (let j = 0; j < 5; j++) {
          const y = h * 0.34 + j * 7.78
          battery.box([x + 8.87 * s, y, -6.81], [18.52, 3.64, 18.73],
            j % 2 ? metal : enamel, [0, 0.12 * s, 0.37 * s])
          battery.box([x + 16.51 * s, y + 3.11, -6.27], [3.42, 3.64, 18.73],
            j === 4 ? lamp : orange, [0, 0.12 * s, 0.37 * s])
        }
      }
    }
    fit(battery, rail)
    return { rail, s }
  })
  // One telescoping manipulator under the deck and a separate welding
  // tool. Neither is attached to the control board.
  const tools = sides.map((s) => {
    const axis = part(parent, 'service-pivot', [s * (r - 3.44), 24.47, 8.76])
    const boom = new Batch()
    boom.rod([0, 0, 0], [s * 17.3, 3, 0], 3.64, shadow)
    boom.box([s * 8.53, 1.51, 0], [13.44, 5.31, 8.12], orange, [0, 0, 0.17 * s])
    boom.rod([s * 17.3, 3, -4.26], [s * 17.3, 3, 4.23], 5.07, iron)
    boom.rod([s * 17.3, 3, 4.12], [s * 17.3, 3, 5.2], 3.43, brass)
    fit(boom, axis)
    const piston = part(axis, 'tool-slide', [s * 17.3, 3, 0])
    const tool = new Batch()
    tool.rod([0, 0, 1.53], [s * 8.92, 0, 10.31], 2.84, solder)
    tool.box([s * 9.86, 0, 10.43], [7, 7.91, 9], iron, [0, 0, 0], 1.11)
    if (s < 0) {
      tool.rod([-9.91, 0, 14.53], [-13, 0, 22.56], 3.16, bronze, 1.27)
      tool.ball([-13.41, 0, 22.79], [1.71, 1.76, 1.71], lamp)
    }
    fit(tool, piston)
    const grabs = s < 0 ? [] : sides.map((d) => {
      const hinge = part(piston, 'clamp', [10.11, d * 1.72, 13.41])
      const jaw = new Batch()
      jaw.box([0, d * 2.21, 4.89], [4.11, 3.61, 11.32], metal, [-0.39 * d, 0, 0])
      jaw.box([0, d * 3.26, 11.1], [4.24, 3.33, 6.65], bronze, [0.61 * d, 0, 0])
      fit(jaw, hinge)
      return { hinge, d }
    })
    const wrist: V = [0, 0, 0]
    return { s, arm: axis, piston, grabs, wrist }
  })
  function animate(time: number, walk: number, flourish: number) {
    const power = sin(8.13 * time)
    plumes.scale.y = 0.77 + 0.14 * power + 0.18 * walk + 0.16 * flourish
    fuel.emissiveIntensity = 0.31 + 0.18 * power + 0.31 * walk
    turn.rotation.y = 0.61 * time + 0.14 * power
    for (const { rail, s } of cells) {
      rail.rotation.z = -s * (0.054 + 0.036 * sin(time * 2.54) + 0.22 * flourish)
      rail.rotation.x = -0.079 + 0.045 * cos(time * 2.54 + s)
    }
    for (const { s, arm: axis, piston, grabs, wrist } of tools) {
      const sweep = sin(time * 2.76 + 0.49 * s)
      axis.rotation.x = 0
      axis.rotation.y = -s * (0.51 + 0.31 * sweep)
      axis.rotation.z = s * (0.16 + 0.22 * cos(time * 2.76 + 0.49 * s) + 0.33 * flourish)
      piston.rotation.x = -0.27 - 0.27 * sweep
      // Include the moving slide when passing a prop between the clamp and torch.
      const tip = s < 0 ? 22.79 : 24.51
      wrist[0] = axis.position.x + piston.position.x + (s < 0 ? -13.41 : 10.11)
      wrist[1] = axis.position.y + piston.position.y - tip * sin(piston.rotation.x)
      wrist[2] = axis.position.z + tip * cos(piston.rotation.x)
      for (const { hinge, d } of grabs) hinge.rotation.x = -d * (0.02 + 0.24 * sin(time * 4.77))
    }
  }
  return { animate, tools }
}

function fullAssembly(parent: Group) {
  // A pair of contra-rotating wheels around the shaft. The outer teeth
  // are still visible above the terminal when viewed from behind.
  const hub = part(parent, 'escapement', [0, 79, -41])
  const dial = gear(hub, 'drive-gear', [0, 0, 0], 59, 24, brass)
  const inner = gear(hub, 'idler-gear', [0, 0, 0.6], 46.5, 16, bronze)
  const markers = new Batch()
  for (let k = 0; k < 12; k++) {
    const a = k * tau / 12
    markers.box([59 * sin(a), 59 * cos(a), 0.28], [5.43, 5.12, 6.43], k % 3 ? lamp : alert, [0, 0, -a])
  }
  fit(markers, dial)
  const spokes = new Batch()
  for (let k = 0; k < 6; k++) {
    const a = k * tau / 6
    spokes.rod([0, 0, 0], [45.3 * sin(a), 45.3 * cos(a), 0], 2.64, iron)
    spokes.rod([12 * sin(a), 12 * cos(a), -2.54], [44.3 * sin(a), 44.3 * cos(a), -2.54], 0.79, lamp)
  }
  spokes.rod([0, 0, -6.31], [0, 0, 7.61], 11.63, shadow, 11.61, 12)
  spokes.rod([0, 0, -8.31], [0, 0, -5.23], 7.71, orange)
  fit(spokes, inner)
  const axle = new Batch()
  axle.rod([0, 0, 0], [0, -29.42, 24.91], 6.39, bronze)
  axle.rod([0, -29.42, 24.91], [0, -46.41, 28.72], 6.39, iron)
  for (const s of sides) {
    axle.rod([0, 0, 0], [s * 41.72, -41.72, 0], 2.86, iron)
    axle.rod([s * 41.72, -41.72, 0], [s * 32, -49.34, 34.21], 2.86, bronze)
  }
  fit(axle, hub)
  const core = new Batch()
  core.box([0, 0, 0], [11.51, 10.77, 19.73], iron, [0, 0, 0], 2.71)
  core.rod([0, 0, -8.42], [0, 0, -15.41], 5.22, bronze, 1.73)
  core.ball([0, 0, -15.2], [1.71, 1.61, 2.11], lamp)
  core.box([0, 1.62, 8.43], [14.14, 11.41, 10.25], orange, [0, 0, 0], 2.06)
  core.box([0, 1.54, 13.42], [12.87, 5.53, 2.11], shadow, [0, 0, 0], 0.93)
  for (const s of sides) {
    core.rod([4.76 * s, 5.27, 8.15], [7.63 * s, 15.92, 7.37], 3.64, iron, 0.23, 4)
    core.rod([4.76 * s, 5.27, 10.72], [7.43 * s, 13.57, 8.6], 1.94, brass, 0.22, 4)
    core.box([s * 3.17, 1.55, 14.56], [3.47, 2.34, 0.94], lamp, [0, 0, s * 0.17])
    core.rod([s * 3.17, -2.53, 11.84], [s * 2.71, -6.17, 12.52], 1.11, white, 0.11, 5)
    core.rod([s * 2.63, -3.72, -6.33], [s * 4.93, -5.41, -11.2], 1.01, brass)
  }
  const bat = part(parent, 'axiom-companion')
  fit(core, bat)
  const wings = sides.map((s) => {
    const shoulder = part(bat, 'bat-hinge', [s * 4.21, 2.21, 2.41])
    const panel = new Batch()
    panel.box([s * 5.31, 0, -1.11], [11.07, 1.21, 11.86], bronze, [0, -0.31 * s, 0])
    panel.rod([0, 0.51, 2.74], [s * 11.41, 0.51, 7.23], 1.41, brass)
    panel.rod([0, 0.11, -6.74], [s * 11.41, 0.11, 5.96], 0.88, shadow)
    panel.rod([s * 11.13, -1.58, 5.78], [s * 11.13, 1.81, 5.78], 2.54, iron)
    panel.ball([s * 11.13, 2.11, 5.78], [1.41, 1.31, 1.41], lamp)
    fit(panel, shoulder)
    const wrist = part(shoulder, 'bat-spar', [s * 11.41, 0.51, 6.67])
    const fins = new Batch()
    for (let k = 0; k < 3; k++) {
      const x = s * (1.84 + 4.19 * k)
      const length = 15.62 - k * 3.29
      fins.box([x, 0, -0.5 * length - 2 * k], [4.57, 0.98, length],
        k % 2 ? iron : shadow, [0, -0.16 * s, 0])
      fins.rod([x, 0.51, -2 * k], [x, 0.51, -length - 2 * k], 0.43, orange, 0.14)
      fins.rod([x, 0, 0.5 - 2 * k], [x + 2.52 * s, -0.36, -length - 4.11 - k * 2], 1.11, iron, 0.18)
    }
    fins.rod([0, 0, 0], [14.23 * s, 0, -5.99], 1.34, brass, 0.61)
    fins.rod([14.23 * s, 0, -5.99], [19.25 * s, -0.62, -16.88], 0.91, orange, 0.13)
    fit(fins, wrist)
    return { shoulder, wrist, s }
  })
  return (time: number, walk: number, flourish: number, reveal: number) => {
    hub.scale.setScalar(reveal)
    dial.rotation.z = time * 0.43
    inner.rotation.z = -time * 0.645
    const a = orbit(bat, time, reveal, { front: 87, flank: 107, rear: 114, low: 43, high: 119 })
    const beat = 10.31 * time
    bat.position.y += (10.13 + 3.13 * walk) * sin(4 * a) - 1.79 * sin(beat)
    bat.rotation.z += 0.39 * cos(4 * a)
    bat.rotation.x += 0.18 * cos(beat) - 0.13 * flourish
    for (const { shoulder, wrist, s } of wings) {
      shoulder.rotation.z = s * (0.28 + 0.78 * sin(beat))
      shoulder.rotation.y = -0.16 * s * cos(beat)
      wrist.rotation.z = s * (-0.31 + 0.61 * sin(beat - 0.82))
      wrist.rotation.y = s * (0.11 + 0.23 * cos(beat - 0.49))
    }
  }
}

export function dee(age: Era, design: QueenDesign, dye?: number) {
  const root = new Group()
  root.name = 'axiom'
  const unit = part(root, 'powered-chassis')
  unit.scale.setScalar(0.0245)
  const metal = trims.axiom[design.wig]
  const upper = part(unit, 'chassis-pivot')
  const display = mainboard(upper, age, design, metal, dye)
  const drive = carriage(upper, age, metal, dye)
  const fly = age === 3 ? fullAssembly(upper) : undefined
  function animate(time: number, walk: number, flourish: number, reveal = 1) {
    unit.position.y = 0.113 + 0.053 * sin(2.54 * time) + 0.11 * flourish
    unit.rotation.set(0.077 * walk + 0.021 * cos(2.54 * time), 0.037 * sin(time), 0.02 * sin(3.81 * time))
    upper.position.set(0, 0, 0)
    upper.rotation.set(0, 0, 0)
    display.animate(time, walk, flourish)
    drive.animate(time, walk, flourish)
    fly?.(time, walk, flourish, reveal)
  }
  animate(0, 0, 0)
  return { root, animate, pose: {
    model: unit, upper, head: display.head, expression: display.expression, sides: drive.tools,
  } }
}
