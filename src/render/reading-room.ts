import { Box3, type Group, Vector3 } from 'three'
import { Batch } from './craft'

// A split roof with gilt-edged pages and a bookmark. Fit the spine to the
// existing national roofline so that each court keeps its own architecture.
export function readingRoof(model: Group) {
  model.updateMatrixWorld(true)
  const bounds = new Box3().setFromObject(model)
  const size = bounds.getSize(new Vector3())
  const roof = new Batch()
  const binding = 0x7d2736
  roof.box([0, -.19, 0], [.35, .63, 1.65], binding)
  for (const sign of [-1, 1]) {
    const tilt = sign * .38
    roof.box([sign * .69, .22, 0], [1.52, .15, 1.95], binding, [0, 0, tilt])
    roof.box([sign * .66, .32, 0], [1.39, .13, 1.83], 0xe7a342, [0, 0, tilt])
    roof.box([sign * .65, .42, 0], [1.36, .12, 1.76], 0xfff0c1, [0, 0, tilt])
    for (let i = -2; i < 3; i++)
      roof.box([sign * .65, .49, i * .24], [.83, .025, .049], 0xb0824b, [0, 0, tilt])
  }
  roof.box([.19, .34, .44], [.18, .07, 1.21], binding, [0, 0, .38])
  roof.box([.19, -.04, 1.02], [.18, .8, .06], binding)
  const book = roof.mesh()
  book.scale.setScalar(Math.min(.83, Math.max(.52, size.x / 4.65)) / model.scale.x)
  book.position.copy(model.worldToLocal(new Vector3(0, bounds.max.y, 0)))
  model.add(book)
}
