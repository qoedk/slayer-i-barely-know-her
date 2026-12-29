import * as T from 'three'
import { courtFor } from '../i18n/registry'
import { makeQueen } from './queen'
import { enamel, propModel } from './storyProps'
import type { Run } from '../sim/stories'

export type Edition =
  'standing' | 'supper' | 'likeness' | 'letter' | 'mirror' | 'sketch' | 'blank' | 'rivalPlate'
export const isPlate = (edition: Edition) =>
  edition === 'supper' || edition === 'standing' || edition === 'blank' || edition === 'rivalPlate'
// The print shop sits off camera. Use the actual sitters for the porcelain,
// handover sketch, mirror and stamp, and expose each negative just once.
export function engrave(run: Run, edition: Edition, renderer: T.WebGLRenderer) {
  const plate = isPlate(edition),
    duo = plate || edition === 'sketch',
    close = edition === 'letter' || edition === 'likeness'
  const target = new T.WebGLRenderTarget(512, 512, { depthBuffer: true })
  const room = new T.Scene()
  const fill = new T.HemisphereLight(0xfff9dc, 0xe68c69, 1.883)
  const lamp = new T.DirectionalLight(0xffefcd, 2.77)
  lamp.position.set(-2, 3, 7)
  room.add(lamp, fill)
  room.background = new T.Color(
    plate
      ? enamel.chalk
      : edition === 'mirror'
        ? enamel.ice
        : edition === 'sketch'
          ? enamel.bread
          : enamel.grape,
  )
  function sitter(id: number, x: number, turn: number, bend: boolean) {
    const q = makeQueen(2, courtFor(id).queen.design)
    room.add(q.root)
    q.root.position.x = x
    q.root.rotation.y = turn
    q.animate(3.627, 0, bend ? 0 : 1)
    if (bend) {
      q.pose.upper.position.set(0, -14, -25)
      q.pose.upper.rotation.x = 0.52
      if (q.pose.hem) {
        q.pose.hem.scale.y = 0.73
        q.pose.hem.position.y = 46
      }
      q.pose.head.rotation.x += 0.53
    }
    return q
  }
  let aim = 1.54
  if (duo) {
    const standing = sitter(run.hero, -0.934, edition === 'sketch' ? 0.465 : 0.69, false)
    sitter(
      edition === 'rivalPlate' ? run.rival : run.friend,
      0.905,
      edition === 'sketch' ? -0.463 : -0.872,
      plate,
    )
    if (edition === 'blank' || edition === 'rivalPlate') {
      const face = standing.pose.head.getWorldPosition(new T.Vector3())
      const disk = new T.Mesh(
        new T.CircleGeometry(0.419, 32),
        new T.MeshBasicMaterial({ color: enamel.chalk }),
      )
      disk.position.set(face.x + 0.122, face.y, 1.62)
      const edge = new T.Mesh(
        new T.RingGeometry(0.419, 0.451, 32),
        new T.MeshBasicMaterial({ color: enamel.gold }),
      )
      edge.position.copy(disk.position)
      room.add(disk, edge)
    }
    if (edition === 'sketch') {
      const keys = propModel('keys')
      // A printed shadow keeps the spare keys distinct from gold sleeves
      // and the parchment, even on the smallest handover sketch.
      keys.scale.setScalar(1.386)
      keys.position.set(0, 0.877, 1.511)
      const shadow = new T.Mesh(keys.geometry, new T.MeshBasicMaterial({ color: enamel.bark }))
      shadow.scale.copy(keys.scale)
      shadow.position.copy(keys.position).add(new T.Vector3(0.048, -0.045, -0.183))
      room.add(shadow, keys)
    }
  } else {
    const q = sitter(run.friend, 0, 0.235, false)
    aim = q.pose.head.getWorldPosition(new T.Vector3()).y + 0.14
  }
  const half = plate ? 2.104 : close ? 0.826 : duo ? 2.06 : 1.027
  const camera = new T.OrthographicCamera(-half, half, half, -half, 0.1, 18)
  camera.position.set(0, aim, 6)
  const back = renderer.getRenderTarget()
  renderer.setRenderTarget(target)
  try {
    renderer.render(room, camera)
  } finally {
    renderer.setRenderTarget(back)
    room.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose()
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) m.dispose()
      }
    })
  }
  return target
}
