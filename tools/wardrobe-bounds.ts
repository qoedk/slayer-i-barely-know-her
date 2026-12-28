// Sweep both an idle orbit and its reveal at every possible yaw of the wardrobe.
// Project each vertex onto the vertical screen axis, taking the worst turn in either
// direction. Pass one court id or leave blank for the whole cast.
import { Mesh, Vector3 } from 'three'
import { courts } from '../src/i18n/registry'
import { fitting, fittingPitch as pitch, spanRatios } from '../src/data/wardrobe'
import { settings } from '../src/data/harbour'
import { makeQueen } from '../src/render/queen'

const selected = process.argv.slice(2)
const p = new Vector3()

const side = Math.sin(pitch),
  up = Math.cos(pitch)
for (const c of courts) {
  if (selected.length && !selected.includes(c.id)) continue
  for (const age of [0, 1, 2, 3] as const) {
    const { root, animate } = makeQueen(age, { ...c.queen.design, beard: true })
    let top = -Infinity,
      below = Infinity,
      extent = 0,
      at = 0
    const [centre, span] = fitting(c.queen.design.regalia, age)
    const count = age === 3 ? 140 : 20
    for (let i = 0; i < count; i++) {
      const t = i * 0.089
      const reveal = Math.min(1, t / settings.revealTime)
      animate(t, 0, Math.sin(Math.PI * reveal), reveal)
      root.updateMatrixWorld(true)
      root.traverseVisible((m) => {
        if (!(m instanceof Mesh)) return
        const attr = m.geometry.getAttribute('position')
        for (let j = 0; j < attr.count; j++) {
          if (m.morphTargetInfluences) m.getVertexPosition(j, p)
          else p.fromBufferAttribute(attr, j)
          p.applyMatrix4(m.matrixWorld)
          const r = Math.sqrt(p.x * p.x + p.z * p.z)
          const y = p.y * up
          if (y + r * side > top) {
            top = y + r * side
            at = t
          }
          below = Math.min(below, y - r * side)
          extent = Math.max(extent, r)
        }
      })
    }
    const margin = (d: number) => Math.round((0.5 - d / span) * 720)
    console.log(
      c.id,
      age,
      ...[below, top, extent, at].map((n) => n.toFixed(2)),
      'px(top,bottom)',
      margin(top - centre * up),
      margin(centre * up - below),
      'width spare',
      Math.floor(720 * (spanRatios[age] - (2 * extent) / span)),
    )
  }
}
