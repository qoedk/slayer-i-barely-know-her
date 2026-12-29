import { factions } from '../data/dynasty'
import * as T from 'three'
import { Batch, type V, dice, glow, shadow } from './craft'
import { enamel, loop, propModel, type Prop } from './storyProps'
import { landmark } from './storyLandmarks'
import { exposure, lighting, postage, type Backdrop } from '../data/storyFilm'
import { makeQueen } from './queen'
import { makeVillager, type VillagerRole } from './villagers'
import { mount, model } from './war'
import { makeHull } from './realms'
import { townBuilding } from './town'
import { courtFor } from '../i18n/registry'
import { dramatis, storyName, type Character } from '../i18n/storyCast'
import type { Run } from '../sim/stories'
import type { Gesture } from '../data/life'
import type { Scenic } from '../data/storyScenery'
import { engrave, isPlate, type Edition } from './storyPrint'
import { dies, printFrame } from './storyProps'

const { teak, bronze, gold, light, plum, ruby, green, spruce, rose, grape, oak } = enamel
export const ease = (time: number, from = 0, to = 2) => {
  const d = Math.min(1, Math.max(0, (time - from) / (to - from)))
  return d * d * (3 - 2 * d)
}
export const tween = (a: number, b: number, q: number) => a + (b - a) * q
const both = [-1, 1]
const floor = (g: Batch, kind: Backdrop) => {
  const scheme = lighting[kind],
    random = dice(364)
  g.box([0, -0.213, -3], [45, 0.39, 37], scheme.floor)
  if (kind === 'deck') {
    for (let n = -10; n < 12; n++) {
      g.box([0, -0.086, n * 0.67], [19, 0.146, 0.659], n % 3 ? teak : oak)
      for (const i of both) g.ball([i * 3.2, -0.01, n * 0.67], [0.038, 0.017, 0.041], bronze)
    }
    g.rod([-9, 1, -3], [9, 1, -3], 0.099, teak)
    for (let i = -6; i <= 6; i++) {
      g.rod([i * 1.517, 0, -3], [i * 1.517, 1.119, -3], 0.101, oak)
      g.rod([i * 1.517, 0.978, -3], [i * 1.517, 1.134, -3], 0.107, gold)
    }
  } else if (kind === 'river' || kind === 'night') {
    for (let n = 0; n < 286; n++)
      g.box(
        [random(-13, 13), random(-0.019, -0.01), random(-9, 6)],
        [random(0.08, 0.84), 0.013, random(0.021, 0.076)],
        n % 5 ? scheme.trim : scheme.sky,
        [0, random(-0.14, 0.14), 0],
      )
  } else if (kind === 'garden') {
    for (let n = 0; n < 94; n++) {
      const a = random(0, 6.29),
        r = random(3, 10)
      g.rock(
        [Math.sin(a) * r, -0.017, Math.cos(a) * r],
        [random(0.05, 0.13), 0.04, 0.057],
        n % 4 ? rose : light,
      )
    }
    g.rod([0, -0.11, 0], [0, 0.002, 0], 4.19, scheme.trim, 4.19, 32)
    for (const r of [3.65, 3.98]) loop(g, [0, 0, 0], r, 0.021, light, true)
  } else {
    for (let x = -7; x <= 7; x++)
      for (let z = -6; z <= 3; z++) {
        const c = (x + z) % 2 ? scheme.floor : scheme.trim
        g.box([x * 1.24, -0.111, z * 1.24], [1.231, 0.219, 1.231], c)
      }
    for (const r of [2.786, 2.95]) loop(g, [0, 0.004, 0], r, 0.019, gold, true)
    for (let n = 0; n < 16; n++) {
      const a = (n * Math.PI) / 8
      g.box([Math.sin(a) * 2.87, 0.013, Math.cos(a) * 2.87], [0.188, 0.02, 0.188], gold, [0, a + 0.785, 0])
    }
  }
}
// A shallow set with side wings. The same court architecture is brought
// forward for an exterior and kept in silhouette for a close-up.
export function setModel(kind: Backdrop, setback = 0) {
  const g = new Batch(),
    room = new T.Group(),
    scheme = lighting[kind],
    random = dice(188)
  floor(g, kind)
  const open = ['deck', 'river', 'night', 'garden', 'lane'].includes(kind)
  if (open) {
    // The procession camera looks along both sides of the avenue.
    // Both rows must sit outside the camera orbit. Otherwise a bank of
    // roofs between the camera and the riders obscures the procession.
    if (setback)
      for (const side of both)
        for (let n = -5; n <= 5; n++) {
          const z = 1.874 * n,
            h = 2.094 + 0.462 * ((n + 8) % 5)
          const x = side * 20.756
          g.box([x, h / 2, z], [1.658, h, 1.827], n % 2 ? spruce : scheme.wall)
          g.rod([x, h, z], [x, h + 1.132, z], 1.314, teak, 0.008, 6)
          for (const i of both)
            g.box([x - side * 0.839, h - 0.678, z + i * 0.283], [0.067, 0.452, 0.169], n % 3 ? bronze : gold)
        }
    for (let j = 0; j < 2; j++)
      for (let i = -12; i <= 12; i++) {
        const x = i * 1.743 + random(-0.5, 0.5),
          h = random(0.06, 3.86) + j * 0.802,
          z = -10 - j * 5
        g.box([x, h * 0.5 - 0.026, z], [random(1.13, 2.07), h, 1.97], j ? scheme.wall : spruce)
        g.rod([x, h, z], [x, h + random(0.582, 1.986), z], 1.272, j ? scheme.wall : teak, 0.01, 6)
        if (h > 1.564)
          for (const d of both)
            g.box([x + d * 0.295, h - 0.62, z + 1], [0.159, 0.408, 0.096], random() > 0.47 ? gold : bronze)
      }
    if (kind === 'garden' || kind === 'lane') {
      for (const x of [-7, -4.75, 4.75, 7]) {
        const tree = landmark('grove')
        tree.position.set(x, 0, -4.78 - setback)
        tree.scale.setScalar(1.541)
        room.add(tree)
        for (let i = 0; i < 8; i++) {
          g.rock(
            [x * 0.898 + random(-1, 1), random(0.15, 0.769), random(-3.75, -2.62) - setback],
            [0.616, 0.548, 0.498],
            i % 2 ? green : spruce,
          )
          g.rock(
            [x * 0.898 + random(-1, 1), random(0.43, 0.861), random(-3, -2.46) - setback],
            [0.142, 0.19, 0.16],
            i % 2 ? rose : ruby,
          )
        }
      }
    }
  } else {
    g.box([0, 5, -7.77], [38, 11, 0.83], scheme.wall)
    for (let i = -3; i <= 3; i++) {
      const x = i * 3.337
      g.box([x, 3.347, -7.216], [2.617, 6.7, 0.126], scheme.trim)
      g.box([x, 3.446, -7.12], [2.412, 6.71, 0.126], scheme.wall)
      g.rock([x, 3.718, -6.979], [0.686, 1.371, 0.17], scheme.trim)
      g.rock([x, 3.728, -6.88], [0.316, 0.647, 0.187], bronze)
      for (const d of both) {
        const col = x + d * 1.565
        g.rod([col, 0, -6.56], [col, 6.29, -6.56], 0.264, scheme.trim, 0.226, 10)
        for (const y of [0.052, 0.257, 5.291, 5.531])
          g.rod([col, y, -6.56], [col, y + 0.165, -6.56], 0.324, bronze)
        g.ball([col, 2.552, -6.096], [0.086, 0.241, 0.124], light)
      }
    }
  }
  for (const i of both) {
    if (!open) {
      for (let j = 0; j < 7; j++) {
        const x = i * (4.7 + j * 0.41)
        g.ball([x, 3.37, -2.91], [0.459, 4.101, 0.371], j % 2 ? grape : plum, [0, 0, i * (0.058 + j * 0.036)])
        g.rod([x - 0.203, 1.244, -2.567], [x + 0.241, 1.267, -2.567], 0.068, gold)
      }
    }
    for (let n = 0; n < 4; n++) {
      const x = i * (1.757 + n * 1.934),
        z = -5.825 - 0.42 * (n % 2) - setback * 0.532,
        h = 1.971 + (n % 3) * 1.266
      g.rod([x, 6.695, z], [x, h, z], 0.012, bronze)
      g.rod([x, h - 0.209, z], [x, h + 0.235, z], 0.133, light, 0.202)
      g.rod([x, h + 0.231, z], [x, h + 0.352, z], 0.252, gold, 0.061)
      room.add(glow(x, h, z + 0.152, 1.582))
    }
  }
  room.add(g.mesh())
  return room
}

type Royal = ReturnType<typeof makeQueen>
type Age = Parameters<typeof makeQueen>[0]
type Time = (seconds: number) => void
type Pose =
  | 'listen'
  | 'march'
  | 'turn'
  | 'show'
  | 'hesitate'
  | 'kneel'
  | 'kneeling'
  | 'rise'
  | 'bow'
  | 'sit'
  | 'seating'
  | 'squint'
  | 'flinch'
  | 'shut'
  | 'smile'
  | 'inspect'
  | 'point'
  | 'curl'
  | 'surrender'
  | 'dance'
type Person = ReturnType<typeof makeVillager>
type Placement = [x: number, z?: number, size?: number, turn?: number, y?: number]
export class Company {
  readonly cast: ReturnType<typeof dramatis>
  readonly stock = new Map<string, T.Object3D>()
  readonly royalty = new Map<string, Royal>()
  readonly villagers = new Map<string, Person>()
  readonly room = new T.Scene()
  readonly camera = new T.OrthographicCamera(-4, 4, 2, -2, 0.05, exposure.far)
  readonly sun = new T.DirectionalLight(0xffe6bc, 2.489)
  readonly rim = new T.DirectionalLight(0xaccaff, 1.738)
  readonly fly = new T.HemisphereLight(0xe4eaff, 0xe29b8e, 1.742)
  readonly run: Run
  private times: Time[] = []
  private fittings: Time[] = []
  private seen = new Set<string>()
  private width: number = exposure.width
  private gaze = new T.Vector3()
  private pitch: number = exposure.angle
  private azimuth = 0
  private prints = new Map<Edition, T.WebGLRenderTarget>()
  private troops = new Map<string, Person>()
  constructor(
    run: Run,
    private renderer: T.WebGLRenderer,
  ) {
    this.run = run
    this.cast = dramatis(run)
    this.sun.position.set(-5, 8, 7)
    this.sun.castShadow = true
    this.sun.shadow.mapSize.set(1024, 1024)
    Object.assign(this.sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.1, far: 36 })
    this.sun.shadow.normalBias = 0.023
    this.sun.shadow.bias = -0.00043
    this.rim.position.set(1, 4, -8)
  }
  reset() {
    this.times = []
    this.fittings = []
    this.seen.clear()
    this.room.clear()
    this.room.add(this.sun, this.rim, this.fly)
  }
  set(
    kind: Backdrop,
    width = 9,
    x = 0,
    y = 1.5,
    z = 0,
    pitch: number = exposure.angle,
    azimuth = 0,
    setback = 0,
  ) {
    const scheme = lighting[kind],
      low = kind === 'night' || kind === 'ashes' || kind === 'deck'
    this.room.background = new T.Color(scheme.sky)
    this.room.fog = new T.Fog(scheme.wall, low ? 13.89 : 14.8, low ? 28.35 : 34.65)
    this.fly.color.set(low ? 0xc8dfff : 0xe4eaff)
    this.sun.color.set(low ? 0xffcd93 : 0xffe6bc)
    this.sun.intensity = low ? 2.301 : 2.489
    this.rim.color.set(scheme.sky)
    this.rim.intensity = low ? 2.724 : 1.738
    this.place(
      this.single('background.' + kind + (setback ? '.' + setback : ''), () => setModel(kind, setback)),
      0,
    )
    this.look(width, x, y, z, pitch, azimuth)
  }
  look(width: number, x = 0, y = 1.5, z = 0, pitch: number = exposure.angle, azimuth = 0) {
    this.width = width
    this.gaze.set(x, y, z)
    this.pitch = pitch
    this.azimuth = azimuth
  }
  frame(at: number, aspect: number) {
    for (const time of this.times) time(at)
    for (const fit of this.fittings) fit(at)
    const c = this.camera,
      w = this.width * 0.5 * Math.max(1, aspect / 2.34),
      h = w / aspect
    Object.assign(c, { left: -w, right: w, top: h, bottom: -h })
    c.position.setFromSphericalCoords(14, Math.PI / 2 - this.pitch, this.azimuth).add(this.gaze)
    c.lookAt(this.gaze)
    c.updateProjectionMatrix()
    c.updateMatrixWorld()
  }
  during(f: Time) {
    this.times.push(f)
  }
  // Accessories follow after all the movement, including a change of heading.
  fit(f: Time) {
    this.fittings.push(f)
  }
  key(key: string) {
    let n = 0
    while (this.seen.has(key + '.' + n)) n++
    key += '.' + n
    this.seen.add(key)
    return key
  }
  single(key: string, create: () => T.Object3D) {
    const k = this.key(key)
    if (!this.stock.has(k)) this.stock.set(k, create())
    return this.stock.get(k)!
  }
  place<T extends T.Object3D>(node: T, x: number, z = 0, size = 1, turn = 0, y = 0) {
    node.position.set(x, y, z)
    node.rotation.set(0, turn, 0)
    node.scale.setScalar(size)
    node.visible = true
    this.room.add(node)
    return node
  }
  prop(kind: Scenic, ...pos: Placement) {
    const node = this.single('prop.' + kind, () =>
      Object.hasOwn(dies, kind) ? propModel(kind as Prop) : landmark(kind as Parameters<typeof landmark>[0]),
    )
    return this.place(node, ...pos)
  }
  queen(
    who: Character | number,
    x: number,
    z = 0,
    turn = 0,
    action: Pose | ((time: number) => Pose) = 'listen',
    age: Age = 2,
    size = 1,
    y = 0,
  ) {
    const id = typeof who === 'number' ? who : this.cast[who]
    const key = this.key('q' + id + '.' + age)
    if (!this.royalty.has(key)) this.royalty.set(key, makeQueen(age, courtFor(id).queen.design, true))
    const actor = this.royalty.get(key)!
    const { root, pose } = actor
    this.place(root, x, z, size, turn, y)
    for (const { boot } of pose.sides) if (boot) boot.rotation.z = 0
    const shade = this.place(
      this.single('shadow', () => shadow(3.229, 2.293, 0.49)),
      x,
      z,
      size,
      0,
      0.026,
    )
    shade.rotation.x = -Math.PI / 2
    const { upper, head, hem, sides, expression } = pose
    this.during((t) => {
      const act = typeof action === 'function' ? action(t) : action
      const inView = ease(t, 0.183, 1.451),
        beat = ease(t, 0.75, 2.52),
        gait = act === 'march' ? 1 : act === 'dance' ? 0.69 : 0
      const welcome = act === 'show' || act === 'point' || act === 'smile' || act === 'curl'
      // Hand-to-hand business temporarily turns the shoulder out of the
      // ordinary walking plane. The next frame begins from the rig again.
      for (const { arm } of sides) {
        arm.rotation.y = 0
        arm.scale.setScalar(1)
      }
      actor.animate(t + id * 0.239, gait, welcome ? inView : 0)
      // Bend around the waist and let the train settle behind the feet.
      // The next kneeler gets her own cut. Keep the first on her knees
      // even on the first frame after a reload or a change of camera.
      const kneel =
        act === 'kneeling'
          ? 1
          : act === 'kneel'
            ? beat
            : act === 'rise'
              ? 1 - ease(t, postage.rise, postage.crown)
              : 0
      const dip = act === 'bow' ? 0.721 * beat : act === 'inspect' ? 0.236 * inView : 0.411 * kneel
      const seated = act === 'seating' ? ease(t, 0.148, 1.436) : act === 'sit' ? 1 : 0
      const lower = 0.379 * seated + 0.322 * kneel
      upper.position.z = -Math.sin(dip) * 52
      upper.position.y += 52 * (1 - Math.cos(dip)) - lower * 53
      upper.rotation.x += dip
      if (hem) {
        hem.scale.y = 1 - lower * 0.837
        hem.position.y -= lower * 53
        hem.rotation.x += lower * 0.245
      }
      head.rotation.x += dip * 0.333
      for (const side of sides) {
        if (side.boot) {
          side.boot.position.z += lower * 34
          side.boot.position.y += 7 * seated
        }
        if (act === 'point' && side.s === -1) side.arm.rotation.z -= 0.64 * beat
        if (act === 'curl' && side.s === -1) {
          side.arm.rotation.z += 0.116 * inView
          side.arm.rotation.x += 0.415 * beat
        }
        if (act === 'surrender') side.arm.rotation.z += side.s * 0.46 * beat
      }
      if (act === 'hesitate') {
        head.rotation.y += 0.57 * (ease(t, 0.25, 0.73) - ease(t, 1.524, 2.44))
        expression(0, 0.29, 1.079 * beat)
      }
      if (act === 'turn') root.rotation.y = turn + Math.PI * ease(t, 0.5, 2.767)
      if (act === 'flinch') {
        const recoil = ease(t, 0.43, 0.592) - ease(t, 0.598, 1.123)
        head.rotation.x -= 0.33 * recoil
        head.rotation.z += 0.217 * recoil
        expression(recoil, 0.753, 0.74)
      }
      if (act === 'shut') expression(ease(t, 0.47, 1.269), -0.39, -0.56)
      if (act === 'squint') expression(0.713 * inView, 1.29 * inView, -0.834 * inView)
      if (act === 'smile') head.rotation.z += 0.083 * Math.sin(t * 7) * beat
    })
    // Positions can still change after the pose, including on a single still.
    this.fit(() => {
      shade.visible = root.visible
      shade.position.x = root.position.x
      shade.position.z = root.position.z
    })
    return actor
  }
  hand(actor: Royal, side: number, out = new T.Vector3()) {
    const limb = actor.pose.sides[side < 0 ? 0 : 1]!
    return limb.arm.localToWorld(out.set(...limb.wrist).sub(limb.arm.position))
  }
  folk(
    role: VillagerRole,
    x: number,
    z = 0,
    turn = 0,
    act: Gesture | 'aim' | 'offer' | ((time: number) => Gesture) = 'idle',
    size = 1.425,
    y = 0,
    id?: Character,
  ) {
    const art = id ? courtFor(this.cast[id]).art : undefined
    const fabric = art?.villagers ?? 'wool'
    // Keep the original cast seed. Some courts share cloth but have different
    // bodies, so their actors cannot share the same costume between shots.
    const costume = 'v.' + role + '.' + fabric
    const k = this.key(art ? costume + '.' + art.architecture : costume)
    if (!this.villagers.has(k)) {
      const seed = role === 'baker' ? 63 : role === 'carpenter' ? 32 : (costume + '.0').length
      this.villagers.set(k, makeVillager(role, seed, false, fabric, false, art?.architecture))
    }
    const v = this.villagers.get(k)!
    this.place(v.root, x, z, size, turn, y)
    if (role === 'child') for (const { hip } of v.joints) if (hip) hip.rotation.z = 0
    const shade = this.place(
      this.single('shadow', () => shadow(2, 1.122, 0.49)),
      x,
      z,
      size,
      0,
      0.026,
    )
    shade.rotation.x = -Math.PI / 2
    this.during((t) => {
      const action = typeof act === 'function' ? act(t) : act
      if (action === 'offer') v.animate(t, 'carry', 0, undefined, false, false)
      else v.animate(t, action)
      if (action !== 'carry' && action !== 'work') v.cargo.visible = false
    })
    this.fit(() => {
      shade.visible = v.root.visible
      shade.position.x = v.root.position.x
      shade.position.z = v.root.position.z
    })
    return v.root
  }
  performer(root: T.Object3D) {
    return Array.from(this.villagers.values()).find((v) => v.root === root)!
  }
  troop(role: Character, kind: 'guard' | 'catapult' | 'archer', x: number, z = 0, turn = 0, walking = false) {
    const art = courtFor(this.cast[role]).art
    const k = this.key('unit.' + kind + this.cast[role])
    if (!this.troops.has(k)) this.troops.set(k, model(kind, false, 36, art).rig)
    const v = this.troops.get(k)!
    const root = v.root
    this.place(root, x, z, kind === 'catapult' ? 1.67 : 1.55, turn)
    this.during((t) => v.pose(t * 1.24 + x, walking ? 'walk' : 'idle', 36))
    return root
  }
  animal(tusker: boolean, x: number, z = 0, turn = 0, size = 1, walk = false, marble = false) {
    const root = this.single('mount.' + tusker + marble, () => {
      const horse = mount(tusker ? 'elephant' : 'horse')
      if (marble)
        horse.horse.traverse((o) => {
          if (o instanceof T.Mesh) {
            o.material.dispose()
            o.material = new T.MeshStandardMaterial({ color: enamel.chalk })
          }
        })
      for (const { m, phase } of horse.legs) m.userData.stride = phase
      return horse.horse
    })
    this.place(root, x, z, size, turn)
    this.during((t) => {
      for (const limb of root.children)
        if (limb.userData.stride)
          limb.rotation.x = walk ? 0.389 * limb.userData.stride * Math.sin(t * 8 + x) : 0
    })
    return root
  }
  ship(
    who: Character,
    x: number,
    z = 0,
    turn = 0,
    size = 1,
    ferry = false,
    moored = false,
    fitting: '' | 'rescue' = '',
  ) {
    const art = courtFor(this.cast[who]).art
    const node = this.single('hull.' + this.cast[who] + '.' + ferry + moored + fitting, () =>
      makeHull(art.ships, ferry ? 0 : 1, moored),
    )
    this.place(node, x, z, size, turn, 0.146)
    this.during((t) => {
      node.position.y = 0.136 + 0.067 * Math.sin(t * 1.891 + x)
      node.rotation.x = 0.043 * Math.sin(2.03 * t + x)
      node.rotation.z = 0.034 * Math.sin(1.46 * t)
    })
    return node
  }
  town(who: Character | number, x: number, z: number, size = 0.65, turn = 0) {
    const id = typeof who === 'number' ? who : this.cast[who]
    return this.place(
      this.single('town.' + id, () => townBuilding(courtFor(id).art, 'hall', this.run.seed, false)),
      x,
      z,
      size,
      turn,
    )
  }
  move(item: T.Object3D, to: V, start = 0, end = 2.1, arc = 0) {
    const a = item.position.clone()
    this.during((t) => {
      const f = ease(t, start, end)
      item.position.set(
        tween(a.x, to[0], f),
        tween(a.y, to[1], f) + arc * 4 * f * (1 - f),
        tween(a.z, to[2], f),
      )
    })
    return item
  }
  titling(lines: string[], at: V, width: number, size = 0.54, turn = 0, paper: string | null = '#ffebba') {
    const card = this.single('titles.' + lines.join('|') + size + paper, () => {
      const canvas = document.createElement('canvas')
      canvas.width = 1024
      canvas.height = Math.round(canvas.width * size)
      const ctx = canvas.getContext('2d')!
      if (paper) {
        ctx.fillStyle = paper
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.lineWidth = 7
        ctx.strokeStyle = '#b17432'
        ctx.strokeRect(17, 17, 990, canvas.height - 34)
        ctx.lineWidth = 2
        ctx.strokeRect(27, 27, 970, canvas.height - 54)
      }
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const step = canvas.height / (lines.length + 0.54)
      for (const [i, line] of lines.entries()) {
        ctx.fillStyle = paper ? (i % 2 ? '#702036' : '#2e1828') : '#fff3b2'
        ctx.font = (i % 2 ? 'italic ' : 'bold ') + Math.round(step * 0.686) + 'px Georgia, serif'
        ctx.fillText(line, 512, step * (i + 0.79), 928)
      }
      const map = new T.CanvasTexture(canvas)
      map.colorSpace = T.SRGBColorSpace
      const mesh = new T.Mesh(
        new T.PlaneGeometry(1, size),
        new T.MeshBasicMaterial({ map, transparent: true, toneMapped: false, side: T.DoubleSide }),
      )
      mesh.userData.ink = map
      return mesh
    })
    return this.place(card, at[0], at[2], width, turn, at[1])
  }
  print(edition: Edition, ...pos: Placement) {
    const obj = this.single('print.' + edition, () => {
      if (!this.prints.has(edition)) this.prints.set(edition, engrave(this.run, edition, this.renderer))
      const plate = isPlate(edition)
      const frame = printFrame(plate ? 'plate' : edition === 'letter' ? 'stamp' : 'portrait')
      const ink = new T.Mesh(
        plate ? new T.CircleGeometry(0.48, 48) : new T.PlaneGeometry(0.784, 1.025),
        new T.MeshBasicMaterial({ map: this.prints.get(edition)!.texture }),
      )
      ink.position.set(0, 0.622, 0.14)
      frame.add(ink)
      return frame
    })
    return this.place(obj, ...pos)
  }
  initialling(x: number, y: number, z: number, width: number) {
    const monogram = [this.run.hero, this.run.friend].map((i) => storyName(i).slice(0, 1)).join('  ·  ')
    return this.titling([monogram], [x, y, z], width, 0.37, 0, null)
  }
  audience(count = 6, z = -2.311) {
    for (let n = 0; n < count; n++) {
      const role = (['baker', 'porter', 'weaver', 'fisher'] as const)[n % 4]!
      this.folk(
        role,
        (n - (count - 1) * 0.5) * 1.044,
        z + (n % 2) * 0.34,
        (count / 2 - n) * 0.144,
        n % 3 ? 'celebrate' : 'wave',
        1.124,
      )
    }
  }
  judges(z = -1.426, y = 0) {
    return (['never', 'yumi', 'joan'] as const).map((who, i) =>
      this.queen(who, (i - 1) * 2.44, z, 0.21 * (1 - i), 'listen', 2, 0.989, y),
    )
  }
  guests(count: number, except: number[] = []) {
    const all = factions.filter((i) => !except.includes(i))
    return all.slice(0, count)
  }
  dispose() {
    const release = (root: T.Object3D) =>
      root.traverse((o) => {
        if (o.userData.ink instanceof T.Texture) o.userData.ink.dispose()
        if (o instanceof T.Sprite) o.material.dispose()
        if (o instanceof T.Mesh) {
          o.geometry.dispose()
          // Each unfurled national sail owns its canvas texture.
          if (o.name === 'royal-ensign' && o.material instanceof T.MeshStandardMaterial)
            o.material.map?.dispose()
          for (const m of Array.isArray(o.material) ? o.material : [o.material]) m.dispose()
        }
      })
    for (const node of this.stock.values()) release(node)
    for (const { root } of this.royalty.values()) release(root)
    for (const { root } of this.villagers.values()) release(root)
    for (const { root } of this.troops.values()) release(root)
    for (const target of this.prints.values()) target.dispose()
    this.sun.shadow.dispose()
    this.room.clear()
  }
}
