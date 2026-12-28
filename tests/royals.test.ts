import { Box3, Mesh, Vector3, type Group } from 'three'
import { expect, test } from 'vitest'
import { identities } from '../src/data/queenIdentity'
import { courts } from '../src/i18n/registry'
import { makeQueen } from '../src/render/queen'
import { rivalQueen } from '../src/render/frostholm'

// Test the underlying cheek and chin without cosmetics, braids, regalia or
// paint. The first 48 rings form the sculpt before its features are added.
function faceOf(root: Group) {
  const face = root.getObjectByName('royal-portrait')!.children[0] as Mesh
  const points = face.geometry.getAttribute('position')
  return [7, 11, 16, 19, 21, 24, 27, 30].flatMap((y) =>
    [0, 4, 8, 12, 16].flatMap((x) => {
      const i = 64 * y + x
      return [points.getX(i), points.getY(i), points.getZ(i)]
    }),
  )
}
test('without colour or wardrobe, each completed portrait and figure remains distinct', () => {
  const faces = new Set<string>(),
    bodies = new Set<string>()
  for (const [id, shape] of Object.entries(identities)) {
    const d = courts.find((c) => c.id === id)!.queen.design
    const { root } = makeQueen(0, { ...d, beard: false, wig: 'raven' })
    const face = faceOf(root)
    expect(face.every(Number.isFinite)).toBe(true)
    faces.add(face.join())
    expect(new Box3().setFromObject(root.getObjectByName('royal-bodice')!, true).isEmpty()).toBe(false)
    bodies.add(shape.figure.join())
  }
  expect(faces.size).toBe(Object.keys(identities).length)
  expect(bodies.size).toBe(faces.size)
})

for (const court of courts) {
  if (!identities[court.queen.design.regalia]) continue
  test(court.id + ' retains her portrait, beard and identity across both thrones at every age', () => {
    let original: number[] | undefined
    const suits = new Set<string>()
    for (const n of [0, 1, 2, 3] as const) {
      const hero = makeQueen(n, { ...court.queen.design, beard: true })
      const foe = rivalQueen(n, court)
      original ??= faceOf(hero.root)
      for (const [i, rig] of [hero, foe].entries()) {
        expect(rig.root.name).toBe(court.id)
        expect(faceOf(rig.root)).toEqual(original)
        expect(rig.root.getObjectsByProperty('name', 'court-beard')).toHaveLength(i === 0 ? 1 : 0)
        const head = rig.root.getObjectByName('royal-head')!
        rig.animate(1.43, 0, 0)
        const rest = head.rotation.clone()
        rig.animate(2.16, 1, 1)
        expect(head.rotation.equals(rest)).toBe(false)
        const bounds = new Box3().setFromObject(rig.root, true)
        expect([...bounds.min.toArray(), ...bounds.max.toArray()].every(Number.isFinite)).toBe(true)
        expect(bounds.max.y).toBeGreaterThan(2)
      }
      const bodice = hero.root.getObjectByName('royal-bodice')!.children[0] as Mesh
      const p = bodice.geometry.getAttribute('position')
      suits.add([p.count, p.getX(80), p.getZ(80)].join())
    }
    if (['atlantis', 'greece', 'persia', 'woodland', 'arctic', 'rus', 'morocco', 'amazons', 'andes', 'mali', 'fae'].includes(court.id)) expect(suits.size).toBe(4)
    else expect(suits.size).toBeGreaterThan(1)
  })
}

test('the raven clears the striped sail and banks with its own wingbeats', () => {
  const rig = makeQueen(3, courts[0]!.queen.design)
  const bird = rig.root.getObjectByName('frost-raven')!
  const wing = bird.children[1]!
  const phases = new Set<number>()
  for (let i = 0; i < 120; i++) {
    rig.animate((5.6 * i) / 120, 0.73, 0.11)
    const { x, y, z } = bird.position
    expect(Math.hypot(x, z)).toBeGreaterThan(69)
    if (Math.abs(x) > 68) expect(Math.hypot(x, z)).toBeGreaterThan(83)
    if (z < 0 && Math.abs(x) < 19) expect(y).toBeGreaterThan(132)
    if (z > 35) expect(y).toBeLessThan(65)
    phases.add(Math.round(wing.rotation.z * 10))
  }
  expect(phases.size).toBeGreaterThan(8)
})

test('the solar scarab banks outside the coronation wings and presents the sun', () => {
  const rig = makeQueen(3, courts.find((c) => c.id === 'horizon')!.queen.design)
  const beetle = rig.root.getObjectByName('solar-scarab')!
  const sun = beetle.children[1]!
  const wing = beetle.children[2]!
  const phases = new Set<number>()
  let rear = false,
    front = false
  for (let i = 0; i < 120; i++) {
    rig.animate((7.8 * i) / 120, 0.9, 0.11)
    const { x, y, z } = beetle.position
    if (z < -90 && y > 115) rear = true
    if (z > 45 && y < 47) front = true
    if (z < 0) expect(Math.hypot(x, z)).toBeGreaterThan(108)
    expect(sun.position.y).toBeGreaterThan(17)
    phases.add(Math.round(wing.rotation.y * 10))
  }
  expect(sun.rotation.z).toBeGreaterThan(4)
  expect(phases.size).toBeGreaterThan(8)
  expect(rear && front).toBe(true)
})

test('Yumi gestures from the wrist while two koi trade places clear of the fan', () => {
  const shape = courts.find((c) => c.id === 'japan')!.queen.design
  for (const stage of [0, 1, 2, 3] as const) {
    const rig = makeQueen(stage, shape)
    const wrist = rig.root.getObjectByName('royal-wrist')!
    const anchor = wrist.position.clone()
    const rest = wrist.rotation.clone()
    rig.animate(1.37, 0.9, 0.85)
    expect(wrist.rotation.equals(rest)).toBe(false)
    expect(wrist.position.equals(anchor)).toBe(true)
    const koi = rig.root.getObjectsByProperty('name', 'pond-koi')
    expect(koi).toHaveLength(stage === 3 ? 2 : 0)
    if (stage !== 3) continue
    for (const fish of koi) {
      let front = false,
        back = false
      const bends = new Set<number>()
      for (let i = 0; i < 96; i++) {
        rig.animate((6.4 * i) / 96, 0.7, 0.12)
        const { x, y, z } = fish.position
        if (z > 55 && y < 53) front = true
        if (z < -65 && y > 115) back = true
        if (Math.abs(z) < 38) expect(Math.hypot(x, z)).toBeGreaterThan(85)
        bends.add(Math.round(fish.children[1]!.rotation.y * 10))
        expect(koi[0]!.position.distanceTo(koi[1]!.position)).toBeGreaterThan(145)
      }
      expect(front && back).toBe(true)
      expect(bends.size).toBeGreaterThan(10)
    }
  }
})

test('Reina keeps the beat and three two-sided monarchs clear her mantle', () => {
  const shape = courts.find((c) => c.id === 'mexicana')!.queen.design
  const rig = makeQueen(3, shape)
  const flock = rig.root.getObjectsByProperty('name', 'monarch-flight')
  expect(flock).toHaveLength(3)
  const wrist = rig.root.getObjectByName('royal-wrist')!
  const beats = new Set<number>()
  const wings = flock.map((m) => m.children[1]!)
  for (const w of wings) {
    const mesh = w.children[0] as Mesh
    const p = mesh.geometry.getAttribute('position'),
      c = mesh.geometry.getAttribute('color')
    const sides = new Set<number>()
    for (let i = 0; i < p.count; i++) {
      if (c.getX(i) > 0.6 && Math.abs(p.getZ(i)) > 1) sides.add(Math.sign(p.getZ(i)))
    }
    expect(sides.size).toBe(2)
  }
  for (let i = 0; i < 100; i++) {
    rig.animate((7.4 * i) / 100, 0.55, 0.13)
    for (const m of flock) {
      const { x, y, z } = m.position
      if (z > 33) expect(y).toBeLessThan(65)
      if (z < 12) expect(Math.hypot(x, z)).toBeGreaterThan(94)
    }
    beats.add(Math.round(wrist.rotation.z * 100))
  }
  expect(beats.size).toBeGreaterThan(20)
  expect(new Set(wings.map((w) => w.rotation.y)).size).toBe(3)
})

test('Jade turns her wrist as the entire dragon threads past both sleeves', () => {
  const shape = courts.find((c) => c.id === 'china')!.queen.design
  const rig = makeQueen(3, shape)
  const coil = rig.root.getObjectByName('dragon-coil') as Mesh
  const points = coil.geometry.getAttribute('position')
  const head = rig.root.getObjectByName('dragon-head')!
  const wrist = rig.root.getObjectByName('royal-wrist')!
  let nearest = Infinity, highest = -Infinity, lowest = Infinity
  const flicks = new Set<number>()
  for (let i = 0; i < 128; i++) {
    rig.animate((6.4 * i) / 128, i % 2, 0.6)
    const { z, y } = head.position
    if (z > 25) expect(y).toBeLessThan(62)
    highest = Math.max(highest, y)
    lowest = Math.min(lowest, y)
    flicks.add(Math.round(wrist.rotation.y * 100))
    for (let j = 0; j < points.count; j++) {
      nearest = Math.min(nearest, Math.hypot(points.getX(j), points.getZ(j)))
    }
  }
  expect(highest).toBeGreaterThan(108)
  expect(lowest).toBeLessThan(40)
  expect(nearest).toBeGreaterThan(56)
  expect(flicks.size).toBeGreaterThan(15)
})

test('Sari offers a seat while the lotus clears the peacock and the elephant flaps its ears', () => {
  const shape = courts.find((c) => c.id === 'india')!.queen.design
  const rig = makeQueen(3, shape)
  const lotus = rig.root.getObjectByName('lotus-elephant')!
  const ears = lotus.getObjectsByProperty('name', 'lotus-ear')
  const trunk = lotus.getObjectByName('lotus-trunk')!
  const wrist = rig.root.getObjectByName('royal-wrist')!
  expect(ears).toHaveLength(2)
  const angles = [...ears, trunk, wrist].map(() => new Set<number>())
  let above = false, dipped = false
  for (let i = 0; i < 100; i++) {
    rig.animate((8.2 * i) / 100, 0.79, 0.31)
    const { x, y, z } = lotus.position
    if (z < -90 && y > 115) above = true
    if (z > 51 && y < 49) dipped = true
    if (z < 0) expect(Math.hypot(x, z)).toBeGreaterThan(94)
    const poses = [...ears.map((a) => a.rotation.y), trunk.rotation.z, wrist.rotation.z]
    poses.forEach((v, j) => angles[j]!.add(Math.round(v * 100)))
  }
  for (const motion of angles) expect(motion.size).toBeGreaterThan(28)
  expect(above && dipped).toBe(true)
})

test('the Banner veil follows Sari at the bun, keeping the whole lower panel behind her arms', () => {
  const shape = courts.find((c) => c.id === 'india')!.queen.design
  const rig = makeQueen(1, shape)
  const fabric = rig.root.getObjectByName('garden-veil')!.children[0] as Mesh
  const p = fabric.geometry.getAttribute('position')
  const head = rig.root.getObjectByName('royal-head')!
  const anchor = head.position.clone()
  const sample = (i: number) => anchor.set(p.getX(i), p.getY(i), p.getZ(i))
  const pin = sample(0).clone().applyQuaternion(head.quaternion.clone().invert())
  let back = -Infinity
  const swing = new Set<number>()
  for (let k = 0; k < 64; k++) {
    rig.animate(k / 8, 0.85, Math.sin(Math.PI * k / 64))
    expect(sample(0).applyQuaternion(head.quaternion.clone().invert()).distanceTo(pin)).toBeLessThan(0.001)
    for (let i = 0; i < p.count; i++)
      if (p.getY(i) < -16) back = Math.max(back, p.getZ(i))
    swing.add(Math.floor(p.getX(p.count - 1) * 10))
  }
  expect(back).toBeLessThan(-15)
  expect(swing.size).toBeGreaterThan(16)
})

test('Joan bows and her pegasus banks, beats its wings and gallops outside the velvet', () => {
  const shape = courts.find((c) => c.id === 'france')!.queen.design
  const rig = makeQueen(3, shape)
  const horse = rig.root.getObjectByName('celestial-pegasus')!
  const head = rig.root.getObjectByName('royal-head')!
  const wings = horse.getObjectsByProperty('name', 'pegasus-wing')
  const hooves = horse.getObjectsByProperty('name', 'pegasus-hoof')
  expect(wings).toHaveLength(2)
  expect(hooves).toHaveLength(4)
  const nods: number[] = []
  const motions = [horse, ...wings, ...hooves].map(() => new Set<number>())
  let high = false, low = false
  for (let k = 0; k < 100; k++) {
    rig.animate((7 * k) / 100, 0.63, 0.14)
    nods.push(head.rotation.x)
    const { x, y, z } = horse.position
    if (z < -91 && y > 114) high = true
    if (z > 51 && y < 49) low = true
    if (z < 0) expect(Math.hypot(x, z)).toBeGreaterThan(94)
    const angles = [horse.rotation.z, ...wings.map((j) => j.rotation.z), ...hooves.map((j) => j.rotation.x)]
    angles.forEach((v, j) => motions[j]!.add(Math.round(v * 100)))
  }
  expect(high && low).toBe(true)
  expect(Math.max(...nods) - Math.min(...nods)).toBeGreaterThan(0.19)
  for (const motion of motions) expect(motion.size).toBeGreaterThan(24)
})

test('Aqua keeps her cheek fins without her wig and the kraken curls all eight tips', () => {
  const shape = courts.find((c) => c.id === 'atlantis')!.queen.design
  for (const stage of [0, 1, 2, 3] as const) {
    const rig = makeQueen(stage, { ...shape, head: 'plain' })
    const fins = rig.root.getObjectsByProperty('name', 'tidal-fin')
    expect(fins).toHaveLength(2)
    const former = fins.map((f) => f.rotation.y)
    rig.animate(1.33, 1, 0)
    for (const [i, fin] of fins.entries()) expect(fin.rotation.y).not.toBe(former[i])
    const arms = rig.root.getObjectsByProperty('name', 'tentacle')
    expect(arms).toHaveLength(stage === 3 ? 8 : 0)
    if (stage !== 3) continue
    const kraken = rig.root.getObjectByName('pocket-kraken')!
    const curves = arms.map(() => new Set<number>())
    let high = false, low = false
    for (let k = 0; k < 100; k++) {
      rig.animate(7 * k / 100, 0.6, 0.19)
      const { x, y, z } = kraken.position
      expect(Math.hypot(x, z)).toBeGreaterThan(78)
      if (z > 51 && y < 49) low = true
      if (z < -85 && y > 115) high = true
      for (const [i, arm] of arms.entries()) {
        const mesh = arm.children[0] as Mesh
        curves[i]!.add(Math.round(mesh.morphTargetInfluences![0]! * 100))
      }
    }
    expect(low && high).toBe(true)
    for (const curve of curves) expect(curve.size).toBeGreaterThan(35)
  }
})

test('Aphrodisiac receives applause with both hands while the phoenix flares and dives', () => {
  const design = courts.find((c) => c.id === 'greece')!.queen.design
  const rig = makeQueen(3, design)
  const wrists = rig.root.getObjectsByProperty('name', 'royal-wrist')
  const bird = rig.root.getObjectByName('solar-phoenix')!
  const wings = bird.getObjectsByProperty('name', 'phoenix-wing')
  const tail = bird.getObjectByName('phoenix-train')!.children[0] as Mesh
  expect(wrists).toHaveLength(2)
  expect(wings).toHaveLength(2)
  const samples = [bird, tail, ...wings, ...wrists].map(() => new Set<number>())
  let above = false, below = false
  for (let n = 0; n < 100; n++) {
    rig.animate((n * 7) / 100, 0.84, 0.22)
    const { x, y, z } = bird.position
    if (z > 51 && y < 44) below = true
    if (z < -90 && y > 129 && bird.scale.x < 0.14) above = true
    if (Math.abs(z) < 30) expect(Math.abs(x)).toBeGreaterThan(95)
    const angles = [bird.rotation.z, tail.morphTargetInfluences![0]!, ...wings.map((j) => j.rotation.z), ...wrists.map((j) => j.rotation.z)]
    angles.forEach((v, j) => samples[j]!.add(Math.round(v * 100)))
  }
  expect(above && below).toBe(true)
  for (const sample of samples) expect(sample.size).toBeGreaterThan(30)
})

// Sample the court clock, including the near and far sides of one full lap.
// The paths are also checked visually against each costume and with queen-clearance.
function lap(id: string, subject: string, radius: number, joints: [string, number, 'x' | 'y' | 'z'][]) {
  const shape = courts.find((c) => c.id === id)!.queen.design
  const rig = makeQueen(3, shape)
  const pet = rig.root.getObjectByName(subject)!
  const pieces = joints.flatMap(([name, count, axis]) => {
    const parts = pet.getObjectsByProperty('name', name)
    expect(parts, name).toHaveLength(count)
    return parts.map((part) => ({ part, axis, motion: new Set<number>() }))
  })
  let front = false, rear = false
  const track = []
  // A prime sample count avoids seeing the same 20 phases of six strides
  // per lap when a fox jumps through the six lights.
  const samples = 127
  for (let k = 0; k < samples; k++) {
    rig.animate((7 * k) / samples, 0.63, 0.12)
    const { x, y, z } = pet.position
    if (z > 51 && y < 58) front = true
    if (z < -51 && y > 90) rear = true
    expect(Math.hypot(x, z)).toBeGreaterThan(radius)
    for (const { part, axis, motion } of pieces) motion.add(Math.round(part.rotation[axis] * 1000))
    track.push({ x, y, z, bank: pet.rotation.z, pitch: pet.rotation.x })
  }
  expect(front && rear).toBe(true)
  for (const { part, motion } of pieces) expect(motion.size, part.name).toBeGreaterThan(32)
  return track
}

test('the winged lion reaches out on each stroke and banks above the carpet fringe', () => {
  const path = lap('persia', 'winged-lion', 85, [
    ['lion-wing', 2, 'z'], ['foreleg', 2, 'x'], ['hindleg', 2, 'x'], ['lion-tail', 1, 'y'],
  ])
  expect(path.some((p) => p.y > 136 && p.z < -92)).toBe(true)
  expect(path.some((p) => p.x > 91 && p.bank > 0.28)).toBe(true)
  expect(path.some((p) => p.x < -91 && p.bank < -0.28)).toBe(true)
})

test('Autumn checks the path and the white stag gathers all four feet for a bound', () => {
  const shape = courts.find((c) => c.id === 'woodland')!.queen.design
  const rest = makeQueen(0, shape)
  const head = rest.root.getObjectByName('royal-head')!
  rest.animate(1.13, 0, 0)
  const first = head.rotation.y
  rest.animate(3.66, 0, 0)
  expect(Math.abs(first - head.rotation.y)).toBeGreaterThan(0.35)
  const path = lap('woodland', 'white-stag', 73, [
    ['stag-antler', 2, 'x'], ['foreleg', 2, 'x'], ['hindleg', 2, 'x'],
  ])
  expect(path.some((p) => Math.abs(p.x) > 102)).toBe(true)
  expect(path.some((p) => p.y > 127 && p.z < -74)).toBe(true)
})

test('Aurora steadies her head while her narwhal dives and resurfaces through the lights', () => {
  const shape = courts.find((c) => c.id === 'arctic')!.queen.design
  const rig = makeQueen(0, shape)
  const head = rig.root.getObjectByName('royal-head')!
  const gaze: number[] = []
  for (let k = 0; k < 60; k++) {
    rig.animate(k / 10, 0.96, 0)
    gaze.push(head.rotation.y)
  }
  expect(Math.max(...gaze) - Math.min(...gaze)).toBeGreaterThan(0.55)
  const path = lap('arctic', 'narwhal', 73, [
    ['narwhal-flukes', 1, 'x'], ['narwhal-fin', 2, 'z'], ['narwhal-fin', 2, 'y'],
  ])
  expect(path.some((p) => p.y > 112 && p.z < -74)).toBe(true)
  expect(path.some((p) => p.y < 36 && p.z > 65)).toBe(true)
  expect(path.some((p) => p.pitch > 0.35)).toBe(true)
  expect(path.some((p) => p.pitch < -0.5)).toBe(true)
})

test('Catherine and the ballroom bear keep time with their wrists, steps, paws and bows', () => {
  const shape = courts.find((c) => c.id === 'rus')!.queen.design
  const rig = makeQueen(3, shape)
  const wrists = rig.root.getObjectsByProperty('name', 'royal-wrist')
  expect(wrists).toHaveLength(2)
  const palace = rig.root.getObjectByName('turning-palace')!
  rig.animate(0, 0, 0)
  const start = palace.rotation.y
  rig.animate(9, 0, 0)
  expect(palace.rotation.y - start).toBeCloseTo(Math.PI * 2)
  const angles = new Set<number>()
  for (let k = 0; k < 60; k++) {
    rig.animate((3 * k) / 60, 0, 0)
    angles.add(Math.round((wrists[0]!.rotation.z - wrists[1]!.rotation.z) * 100))
  }
  expect(angles.size).toBeGreaterThan(30)
  const turns = lap('rus', 'ballroom-bear', 81, [
    ['bear-head', 1, 'y'], ['bear-step', 2, 'x'], ['bear-paw', 2, 'z'],
  ])
  expect(turns.some((v) => v.z < -104 && v.y > 112)).toBe(true)
  expect(turns.some((v) => v.z > 78 && v.y < 34 && v.pitch > 0.61)).toBe(true)
})

test('Casablanca offers a seat while the fox carries a swinging lantern around the wheel', () => {
  const shape = courts.find((c) => c.id === 'morocco')!.queen.design
  const rig = makeQueen(3, shape)
  const hand = rig.root.getObjectByName('royal-wrist')!
  const yaw: number[] = []
  for (let k = 0; k < 60; k++) {
    rig.animate((6 * k) / 60, 0, 0)
    yaw.push(hand.rotation.y)
  }
  expect(Math.max(...yaw) - Math.min(...yaw)).toBeGreaterThan(0.39)
  const turns = lap('morocco', 'lantern-fox', 90, [
    ['fox-light', 1, 'x'], ['fox-brush', 1, 'y'], ['fox-ear', 2, 'z'], ['foreleg', 2, 'x'], ['hindleg', 2, 'x'],
  ])
  expect(turns.some((v) => v.z < -93 && v.y > 112)).toBe(true)
  expect(turns.some((v) => v.z > 93 && v.y < 39)).toBe(true)
})

test('Hippolyta pumps opposite arms and the panther stretches its paws in a pounce', () => {
  const shape = courts.find((c) => c.id === 'amazons')!.queen.design
  const rig = makeQueen(3, shape)
  const wrists = rig.root.getObjectsByProperty('name', 'royal-wrist')
  expect(wrists).toHaveLength(2)
  const flags = rig.root.getObjectsByProperty('name', 'arena-flag')
  expect(flags).toHaveLength(2)
  const swings = [], folds = new Set<number>()
  for (let k = 0; k < 60; k++) {
    rig.animate((3 * k) / 60, 1, 0)
    swings.push(wrists[0]!.parent!.rotation.x - wrists[1]!.parent!.rotation.x)
    folds.add(Math.round((flags[0]!.children[0] as Mesh).morphTargetInfluences![0]! * 100))
  }
  expect(Math.max(...swings)).toBeGreaterThan(1.4)
  expect(Math.min(...swings)).toBeLessThan(-1.4)
  expect(folds.size).toBeGreaterThan(24)
  const turns = lap('amazons', 'armoured-panther', 80, [
    ['panther-tail', 1, 'y'], ['panther-tip', 1, 'x'], ['foreleg', 2, 'x'], ['hindleg', 2, 'x'],
  ])
  expect(turns.some((v) => v.z < -98 && v.y > 119)).toBe(true)
  expect(turns.some((v) => v.z > 77 && v.y < 34)).toBe(true)
})

test('Llama’s alpaca lands above each step and retires its glitter between arcs', () => {
  const shape = courts.find((c) => c.id === 'andes')!.queen.design
  const rig = makeQueen(3, shape)
  const pet = rig.root.getObjectByName('rainbow-alpaca')!
  const steps = rig.root.getObjectsByProperty('name', 'alpaca-terrace')
  const sparks = rig.root.getObjectsByProperty('name', 'alpaca-spark')
  expect(steps).toHaveLength(18)
  expect(sparks).toHaveLength(10)
  const counts = new Set<number>()
  for (let k = 0; k < 18; k++) {
    const t = 7 * (1.49 / (2 * Math.PI) + k / steps.length)
    rig.animate(t, 0.63, 0.12)
    const step = steps[(18 - k) % steps.length]!
    expect(step.visible).toBe(true)
    expect(step.scale.x).toBeCloseTo(1)
    expect(pet.position.x).toBeCloseTo(step.position.x)
    expect(pet.position.z).toBeCloseTo(step.position.z)
    expect(pet.position.y - step.position.y).toBeCloseTo(20.2)
    counts.add(sparks.filter((f) => f.visible).length)
    for (const f of sparks.filter((v) => v.visible)) {
      expect(f.position.y).toBeGreaterThan(16)
      expect(f.position.z).toBeLessThan(53)
    }
  }
  expect(counts.has(0) && counts.has(10)).toBe(true)
  lap('andes', 'rainbow-alpaca', 95, [
    ['alpaca-ear', 2, 'z'], ['alpaca-jaw', 1, 'x'], ['alpaca-tail', 1, 'z'],
    ['foreleg', 2, 'x'], ['hindleg', 2, 'x'],
  ])
})

test('Sahara’s spotted leopard walks through the centre of both treasury gates', () => {
  const shape = courts.find((c) => c.id === 'mali')!.queen.design
  const rig = makeQueen(3, shape)
  const cat = rig.root.getObjectByName('golden-leopard')!
  const gates = rig.root.getObjectsByProperty('name', 'treasury-gate')
  expect(gates).toHaveLength(2)
  for (const gate of gates) {
    const side = Math.sign(gate.position.x)
    const t = 7 * ((1.49 - side * Math.PI / 2) / (2 * Math.PI) + 1)
    rig.animate(t - 0.16, 0, 0)
    expect(side * cat.position.z).toBeLessThan(-10)
    rig.animate(t, 0, 0)
    expect(gate.position.distanceTo(cat.position)).toBeLessThan(0.01)
    expect(cat.rotation.x).toBeCloseTo(side * gate.rotation.x)
    rig.animate(t + 0.16, 0, 0)
    expect(side * cat.position.z).toBeGreaterThan(10)
  }
  const path = lap('mali', 'golden-leopard', 80, [
    ['leopard-tail', 1, 'y'], ['leopard-tip', 1, 'x'], ['foreleg', 2, 'x'], ['hindleg', 2, 'x'],
  ])
  expect(path.some((v) => v.z < -101)).toBe(true)
})

test('Polly beats her wings at every age and releases seven wishes with a darting courier at Legend', () => {
  const shape = courts.find((c) => c.id === 'fae')!.queen.design
  for (const age of [0, 1, 2, 3] as const) {
    const rig = makeQueen(age, shape)
    expect(rig.root.getObjectsByProperty('name', 'fae-companion')).toHaveLength(age === 3 ? 1 : 0)
    expect(rig.root.getObjectsByProperty('name', 'wish-seed')).toHaveLength(age === 3 ? 7 : 0)
    const wings = rig.root.getObjectsByProperty('name', 'meadow-wing')
    const feelers = rig.root.getObjectsByProperty('name', 'pollen-feeler')
    expect(wings).toHaveLength(4)
    expect(feelers).toHaveLength(2)
    const rest = [...wings, ...feelers].map((j) => j.rotation.clone())
    rig.animate(1.34, 0, 0)
    for (const [k, j] of [...wings, ...feelers].entries()) expect(rest[k]!.equals(j.rotation)).toBe(false)
    if (age === 3) {
      const pet = rig.root.getObjectByName('fae-companion')!
      rig.animate(1.21, 0, 0, 0)
      expect(pet.scale.x).toBe(0)
      rig.animate(1.21, 0, 0, 1)
      expect(pet.scale.x).toBe(1)
    }
  }
  const route = lap('fae', 'fae-companion', 80, [
    ['courier-wing', 4, 'z'], ['courier-abdomen', 1, 'y'],
  ])
  const steps = route.slice(1).map(({ x, z }, i) => Math.hypot(route[i]!.x - x, route[i]!.z - z))
  expect(Math.max(...steps)).toBeGreaterThan(5 * Math.min(...steps))
})

test('Stella keeps a pulsing bell, attached streamers and blinking lenses on both thrones', () => {
  const court = courts.find((c) => c.id === 'pelagia')!
  const counts = new Set<number>()
  for (const age of [0, 1, 2, 3] as const) {
    for (const [i, rig] of [makeQueen(age, { ...court.queen.design, beard: true }), rivalQueen(age, court)].entries()) {
      expect(rig.root.name).toBe('pelagia')
      expect(rig.root.getObjectByName('royal-bodice')).toBeUndefined()
      expect(rig.root.getObjectByName('royal-portrait')).toBeUndefined()
      expect(rig.root.getObjectsByProperty('name', 'court-beard')).toHaveLength(i === 0 ? 1 : 0)
      expect(rig.root.getObjectsByProperty('name', 'pelagia-companion')).toHaveLength(age === 3 ? 1 : 0)
      expect(rig.root.getObjectsByProperty('name', 'stellar-ring')).toHaveLength(age >= 2 ? 1 : 0)
      const bell = rig.root.getObjectByName('pelagia-bell')!
      const glass = bell.parent!.parent!
      const tendrils = rig.root.getObjectByName('pelagia-streamers') as Mesh
      const lenses = rig.root.getObjectsByProperty('name', 'pelagia-lens')
      const lights = rig.root.getObjectsByProperty('name', 'stella-blush')
      expect(lenses).toHaveLength(2)
      expect(lights).toHaveLength(2)
      counts.add(tendrils.geometry.getAttribute('position').count)
      rig.animate(0.5, 0, 0)
      const width = glass.scale.x, wave = tendrils.morphTargetInfluences!.slice()
      const fins = rig.root.getObjectsByProperty('name', 'pelagia-fan')
      expect(fins).toHaveLength(age === 1 || age === 3 ? 2 : 0)
      const extensions = fins.map((fin) => fin.rotation.z)
      const flush = lights[0]!.scale.y
      rig.animate(2.27, 1, 1)
      expect(glass.scale.x).not.toBeCloseTo(width)
      expect(tendrils.morphTargetInfluences).not.toEqual(wave)
      expect(lights[0]!.scale.y).toBeGreaterThan(flush)
      for (const [k, fin] of fins.entries()) expect(fin.rotation.z).not.toBeCloseTo(extensions[k]!)
      for (const eye of lenses) expect(eye.scale.y).toBeLessThan(0.1)
      tendrils.updateMatrix()
      const origin = new Vector3(0, 62, 0)
      expect(origin.clone().applyMatrix4(tendrils.matrix).distanceTo(origin)).toBeLessThan(1e-5)
      const box = new Box3().setFromObject(rig.root, true)
      expect(box.max.y).toBeGreaterThan(2)
      expect([...box.min.toArray(), ...box.max.toArray()].every(Number.isFinite)).toBe(true)
      rig.animate(0.5, 0, 0)
      expect(tendrils.morphTargetInfluences).toEqual(wave)
      for (const t of [1.29, 3.69, 3.78, 6.09]) {
        for (const walk of [0, 1]) {
          rig.animate(t, walk, 0)
          rig.root.updateMatrixWorld(true)
          expect(new Box3().setFromObject(tendrils, true).min.y).toBeGreaterThan(0.06)
        }
      }
    }
  }
  expect(counts.size).toBe(4)
})

test('the comet jelly expels a jet as the bell contracts and its five arms trail behind', () => {
  lap('pelagia', 'pelagia-companion', 80, [['comet-limb', 5, 'x']])
  const rig = makeQueen(3, courts.find((c) => c.id === 'pelagia')!.queen.design)
  const bell = rig.root.getObjectByName('comet-bell')!
  const jet = rig.root.getObjectByName('comet-jet')!
  rig.animate(0, 0, 0)
  const width = bell.scale.x, thrust = jet.scale.z
  rig.animate(0.5, 0, 0)
  expect(bell.scale.x).toBeGreaterThan(width)
  expect(jet.scale.z).toBeLessThan(thrust)
})

test('Dee’s diagnostic screen, fan, jets and tools run on both thrones without human anatomy', () => {
  const court = courts.find((c) => c.id === 'axiom')!
  const counts = new Set<number>()
  for (const age of [0, 1, 2, 3] as const) {
    for (const [i, rig] of [makeQueen(age, { ...court.queen.design, beard: true }), rivalQueen(age, court)].entries()) {
      const { root, animate } = rig
      expect(root.name).toBe('axiom')
      for (const part of ['royal-portrait', 'royal-bodice', 'royal-head', 'royal-wrist'])
        expect(root.getObjectByName(part)).toBeUndefined()
      const sockets = root.getObjectByName('plug-bank')!
      expect(sockets.getObjectsByProperty('name', 'court-beard')).toHaveLength(i === 0 ? 1 : 0)
      expect(root.getObjectsByProperty('name', 'axiom-companion')).toHaveLength(age === 3 ? 1 : 0)
      expect(root.getObjectsByProperty('name', 'clamp')).toHaveLength(2)
      expect(root.getObjectsByProperty('name', 'display-shutter')).toHaveLength(2)
      const thrust = root.getObjectByName('thruster-pulses')!
      counts.add((thrust.children[0] as Mesh).geometry.getAttribute('position').count)
      const read = () => [
        root.getObjectByName('display-scan')!.position.y,
        root.getObjectByName('display-shutter')!.position.x,
        root.getObjectByName('processor-fan')!.rotation.z,
        root.getObjectByName('service-pivot')!.rotation.z,
        root.getObjectByName('clamp')!.rotation.x,
        thrust.scale.y,
      ]
      animate(0, 0, 0)
      const first = read()
      animate(0.61, 1, 1)
      read().forEach((value, j) => expect(value).not.toBeCloseTo(first[j]!, 3))
      const box = new Box3().setFromObject(root, true)
      expect(box.min.y).toBeGreaterThan(0)
      expect([...box.min.toArray(), ...box.max.toArray()].every(Number.isFinite)).toBe(true)
      animate(0, 0, 0)
      expect(read()).toEqual(first)
    }
  }
  expect(counts.size).toBe(4)
})

test('the Full Assembly turns opposing gears and the bat folds its spars on each stroke', () => {
  const lapData = lap('axiom', 'axiom-companion', 86, [['bat-hinge', 2, 'z'], ['bat-spar', 2, 'z']])
  expect(lapData.some((p) => p.z < -105 && p.y > 119)).toBe(true)
  const { root, animate } = makeQueen(3, courts.find((c) => c.id === 'axiom')!.queen.design)
  for (const reveal of [0, 0.4, 1]) {
    animate(2.5, 0, 1, reveal)
    for (const part of ['escapement', 'axiom-companion']) expect(root.getObjectByName(part)!.scale.x).toBe(reveal)
  }
  expect(root.getObjectByName('drive-gear')!.rotation.z).toBeGreaterThan(0)
  expect(root.getObjectByName('idler-gear')!.rotation.z).toBeLessThan(0)
})

test('stage gestures follow both real limbs and reset on the next frame for every court and age', () => {
  for (const court of courts) {
    for (const age of [0, 1, 2, 3] as const) {
      const { root, pose, animate } = makeQueen(age, court.queen.design, true)
      expect(pose.sides.map((v) => v.s)).toEqual([-1, 1])
      const grip = () => pose.sides.map(({ arm, wrist }) =>
        arm.localToWorld(new Vector3(...wrist).sub(arm.position)))
      animate(0.47, 0, 0)
      const before = grip()
      expect(before[0]!.distanceTo(before[1]!)).toBeGreaterThan(0.2)
      const face = pose.head.rotation.clone()
      pose.head.rotation.x += 0.4
      pose.head.rotation.z -= 0.25
      pose.expression(1, 0.7, -0.5)
      animate(1.6, 1, 1)
      for (const [i, p] of grip().entries()) expect(p.distanceTo(before[i]!)).toBeGreaterThan(0.001)
      animate(0.47, 0, 0)
      expect(pose.head.rotation.equals(face)).toBe(true)
      for (const [i, p] of grip().entries()) expect(p.distanceTo(before[i]!)).toBeLessThan(1e-6)
      root.traverse((object) => {
        if (object instanceof Mesh) object.geometry.dispose()
      })
    }
  }
})
