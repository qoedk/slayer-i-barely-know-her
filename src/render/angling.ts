import { port } from '../sim/terrain'
import { settings } from '../data/harbour'
import * as T from 'three'
import { harbourSound } from '../sound'
import { day } from '../data/life'
import { fishingSeconds, type Day } from '../sim/life'
import { Batch, vec } from './craft'
import { makeVillager } from './villagers'

function herring() {
  const b = new Batch()
  b.ball([0, 0, 0], [0.088, 0.255, 0.108], 0x8cccc3)
  b.ball([0, 0.021, -0.054], [0.077, 0.238, 0.082], 0x28616a)
  b.ball([0, 0.026, 0.057], [0.068, 0.219, 0.066], 0xe9ddc9)
  for (const s of [-1, 1]) {
    b.ball([s * 0.07, 0.144, 0.012], [0.021, 0.021, 0.022], 0x102126)
    b.ball([0, -0.243, s * 0.046], [0.035, 0.112, 0.046], 0x427b86, [-s * 0.52, 0, 0])
    b.ball([s * 0.075, 0.03, 0.069], [0.018, 0.069, 0.023], 0x549897, [-0.34, 0, 0.35 * s])
  }
  return b.mesh()
}

function fishingFloat() {
  const b = new Batch()
  b.rod([0, -0.135, 0], [0, 0.24, 0], 0.024, 0x632f1c)
  b.ball([0, 0, 0], [0.086, 0.11, 0.086], 0xf7ecc9)
  b.ball([0, 0.074, 0], [0.08, 0.085, 0.08], 0xd0442c)
  return b.mesh()
}
function handline() {
  const points = new T.BufferAttribute(new Float32Array(13 * 3), 3)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', points)
  const mesh = new T.Line(geo, new T.LineBasicMaterial({ color: 0xf8dfb2, transparent: true, opacity: 0.85 }))
  mesh.frustumCulled = false
  function join(a: T.Vector3, b: T.Vector3, slack: number) {
    for (let i = 0; i < points.count; i++) {
      const u = i / (points.count - 1)
      points.setXYZ(
        i,
        a.x + (b.x - a.x) * u,
        a.y + (b.y - a.y) * u - slack * u * (1 - u) * 4,
        a.z + (b.z - a.z) * u,
      )
    }
    points.needsUpdate = true
  }
  return { mesh, join }
}
const ease = T.MathUtils.smoothstep
export function fishing(boat: T.Group, fabric = 'wool', style = '') {
  const root = new T.Group()
  const haldis = makeVillager('fisher', 91, false,fabric,false,style)
  haldis.root.position.set(-0.33, 0.16, 0)
  haldis.root.rotation.y = -1.85
  haldis.root.scale.setScalar(0.91)
  const hook = fishingFloat(),
    fish = herring(),
    string = handline()
  const store = [herring(), herring(), herring()]
  store.forEach((f, i) => {
    f.rotation.set(Math.PI / 2, 0.83 + 0.27 * i, 0.28)
    f.scale.setScalar(0.77)
    f.position.set(0.56 + 0.1 * i, 0.31 + i * 0.041, -0.06)
    boat.add(f)
  })
  const ring = new T.Mesh(
    new T.RingGeometry(0.95, 1, 40),
    new T.MeshBasicMaterial({ color: 0xb8eceb, transparent: true, depthWrite: false }),
  )
  ring.rotation.x = -Math.PI * 0.5
  const ripple = ring.clone()
  const splash = new T.InstancedMesh(
    new T.SphereGeometry(0.035, 6, 4),
    new T.MeshBasicMaterial({ color: 0xd9fcff }),
    15,
  )
  splash.frustumCulled = false
  const transform = new T.Object3D()
  const hand = vec(0, 0, 0),
    bucket = vec(0, 0, 0)
  boat.add(haldis.root)
  root.add(hook, fish, ring, ripple, string.mesh, splash)
  const { sea, pier, shoal } = day.skiff
  const shift = port.fish[0] - settings.deck[2][0]
  let wasUnderwater = false
  function animate(t: number, elapsed: number, goods: Day, wave: boolean, receiver: T.Group) {
    const progress = ease(elapsed, day.cast, day.alongside) - ease(elapsed, day.depart, day.atSea)
    const phase =
      elapsed >= day.atSea ? (elapsed - day.atSea) / (fishingSeconds - day.atSea) : elapsed / day.cast
    const atSea = phase < 1
    const rowing = !atSea && progress > 0.025 && progress < 0.975
    boat.position.x = shift + T.MathUtils.lerp(sea[0], pier[0], progress)
    boat.position.z = T.MathUtils.lerp(sea[1], pier[1], progress)
    boat.rotation.y = 1.28 + progress * 0.27 + Math.sin(0.73 * t) * 0.024
    haldis.root.rotation.y = -1.84 + 2.03 * progress
    const passing = elapsed > day.alongside && elapsed < day.unload
    haldis.animate(t, atSea ? 'fish' : wave ? 'wave' : rowing || passing ? 'work' : 'idle', phase % 1)
    store.forEach((f, i) => {
      f.visible = i < goods.aboard
    })
    hook.visible = atSea && phase < day.basket
    string.mesh.visible = ring.visible = atSea
    splash.visible = fish.visible = ripple.visible = false
    if (passing) {
      // Toss the last silver fish across the rail just before the basket appears.
      const u = (elapsed - day.alongside) / (day.unload - day.alongside)
      fish.visible = true
      bucket.set(0.56, 0.36, 0)
      root.worldToLocal(boat.localToWorld(bucket))
      haldis.rightHand.getWorldPosition(hand)
      root.worldToLocal(hand)
      fish.position.copy(bucket).lerp(hand, ease(u, 0, 0.49))
      const throwPhase = ease(u, 0.49, 1)
      receiver.getWorldPosition(hand)
      root.worldToLocal(hand)
      fish.position.lerp(hand, throwPhase)
      fish.position.y += throwPhase * (1 - throwPhase) * 2.8
      fish.rotation.set(Math.PI / 2, 1.52 + throwPhase * Math.PI, Math.sin(t * 21) * 0.41)
      return
    }
    if (!atSea) return
    // Work in harbour coordinates. The animated wrist moves with the rocking boat.
    haldis.rightHand.getWorldPosition(hand)
    root.worldToLocal(hand)
    bucket.set(0.52, 0.46, 0)
    root.worldToLocal(boat.localToWorld(bucket))
    const cast = ease(phase, 0, 0.18),
      pull = ease(phase, day.bite, day.basket)
    const castOff = 1 - cast
    const splashPhase = (phase - day.bite) * 3.3
    const tug = ease(phase, 0.54, 0.61) * (1 - ease(phase, 0.61, 0.695))
    const x = shift + shoal[0] + Math.sin(t * 2) * 0.07,
      z = shoal[1] + Math.sin(t) * 0.12
    hook.position.set(x, 0.054 + 0.052 * Math.sin(6 * t) - 0.19 * tug, z)
    hook.position.lerp(hand, castOff).lerp(bucket, pull)
    hook.position.y += castOff * cast * 2.88 + pull * (1 - pull) * 4.55
    hook.rotation.z = 0.14 * Math.sin(t * 7)
    string.join(hand, hook.position, 0.134 * (1 - tug))
    ring.position.set(x, 0.018, z)
    ring.scale.setScalar(0.162 + 0.11 * (0.5 + 0.5 * Math.sin(5.2 * t)) + 0.17 * tug)
    ring.material.opacity = cast * 0.67
    if (phase <= day.bite) {
      wasUnderwater = true
      return
    }
    if (wasUnderwater) {
      harbourSound('splash')
      wasUnderwater = false
    }
    ripple.visible = splash.visible = true
    ripple.position.copy(ring.position)
    ripple.scale.setScalar(0.15 + splashPhase * 0.78)
    ripple.visible = splashPhase < 1
    for (let i = 0; i < splash.count; i++) {
      const a = i * 2.4,
        u = splashPhase * (1.16 + (i % 5) * 0.31)
      transform.position.set(
        x + Math.cos(a) * u * 0.65,
        u * (1 - u) * (1.24 + (i % 3)) * 0.84,
        z + Math.sin(a) * u * 0.65,
      )
      transform.scale.set(0.85, 1.9, 0.85).multiplyScalar(Math.max(0, 1 - u * u))
      transform.updateMatrix()
      splash.setMatrixAt(i, transform.matrix)
    }
    splash.instanceMatrix.needsUpdate = true
    fish.visible = phase < day.basket
    fish.position.copy(hook.position)
    fish.position.y -= 0.265
    fish.rotation.set(Math.sin(t * 23) * 0.46, Math.sin(t * 12), Math.sin(t * 24) * 0.67)
  }
  return { root, haldis: haldis.root, hook, animate }
}
