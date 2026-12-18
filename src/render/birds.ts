import { newCourt } from './newCourts'
import { harbourPet } from './critters'
import * as T from 'three'
import { Batch, canvasTexture } from './craft'

// The ducklings follow the same wake with a delay, so the family stays in
// order as it rounds the bend between the pilings.
export function ducks(fabric='wool') {
  const family = new T.Group()
  const rings = canvasTexture(128, (ctx) => {
    ctx.lineWidth = 1.6
    for (const rad of [42, 56]) {
      ctx.beginPath()
      ctx.strokeStyle = '#d5fffeb0'
      ctx.arc(64, 64, rad, 0.2, Math.PI * 0.83)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(64, 64, rad, 3.33, Math.PI * 1.83)
      ctx.stroke()
    }
    const shade = ctx.createRadialGradient(64, 64, 0, 64, 64, 49)
    shade.addColorStop(0, '#07212df2')
    shade.addColorStop(1, '#15353200')
    ctx.fillStyle = shade
    ctx.fillRect(0, 0, 128, 128)
  })
  const ringMaterial = new T.MeshBasicMaterial({
    map: rings,
    transparent: true,
    opacity: 0.67,
    depthWrite: false,
  })
  const birds = [1, 0.56, 0.52, 0.45].map((scale, i) => {
    const bird = new T.Group(),
      b = new Batch(),
      body = i ? 0xffcc59 : 0xfff3d9
    b.ball([0, 0.087, 0], [0.202, 0.157, 0.307], body)
    b.ball([0, 0.159, -0.216], [0.124, 0.092, 0.183], body, [0.46, 0, 0])
    for (const s of [-1, 1]) {
      b.ball([s * 0.143, 0.138, -0.036], [0.067, 0.109, 0.204], i ? 0xe59124 : 0xd9c7aa, [0.16, 0, 0])
    }
    b.ball([0, 0.283, 0.147], [0.118, 0.202, 0.122], body, [-0.27, 0, 0])
    b.ball([0, 0.421, 0.181], [0.154, 0.145, 0.154], body)
    b.ball([0, 0.391, 0.334], [0.091, 0.045, 0.112], 0xf08215, [0.06, 0, 0])
    for (const s of [-1, 1]) b.ball([s * 0.104, 0.441, 0.277], [0.025, 0.028, 0.026], 0x221b18)
    if (!i) {
      const gold = 0xe6a43b
      b.rod([0, 0.544, 0.181], [0, 0.6, 0.181], 0.081, gold, 0.099, 9)
      for (let n = 0; n < 5; n++) {
        const a = (2 * Math.PI * n) / 5
        b.rod(
          [0.074 * Math.cos(a), 0.58, 0.181 + 0.074 * Math.sin(a)],
          [0.113 * Math.cos(a), 0.685, 0.181 + 0.113 * Math.sin(a)],
          0.046,
          gold,
          0.008,
          5,
        )
      }
    }
    const water = new T.Mesh(new T.PlaneGeometry(1.05, 1.05), ringMaterial)
    water.rotation.x = -Math.PI * 0.5
    water.position.y = 0.018
    const mesh = newCourt(fabric)?harbourPet(fabric,4).root:b.mesh()
    bird.scale.setScalar(scale)
    bird.add(mesh, water)
    family.add(bird)
    return { bird, mesh, water }
  })
  function swim(t: number) {
    birds.forEach(({ bird, mesh, water }, i) => {
      const a = t * 0.34 + 0.65 - i * 0.75,
        angle = a + 0.15 * Math.sin(3 * a)
      const x = 3.27 + 0.79 * Math.cos(angle)
      const z = 5.65 + 0.86 * Math.sin(angle)
      bird.position.set(x, 0, z)
      bird.rotation.y = Math.atan2(-0.79 * Math.sin(angle), 0.86 * Math.cos(angle))
      mesh.position.y = Math.sin(t * 3 + i) * 0.017
      mesh.rotation.x = Math.sin(t * 4 + i) * 0.051
      water.scale.setScalar(1 + Math.sin(4 * t + i) * 0.079)
    })
  }
  return { family, swim }
}
