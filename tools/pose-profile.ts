// Isolate articulated animation and matrix uploads from the browser, AI and GPU.
import { Group, Vector3 } from 'three'
import { courtFor } from '../src/i18n/registry'
import { formation } from '../src/render/folk/formation'
import { model } from '../src/render/war'

const positions = Array.from({ length: 300 }, (_, i) => new Vector3(i % 20, 0, Math.floor(i / 20)))
for (const compact of [false, true]) {
  const { rig } = model('guard', false, 0, courtFor(0).art, 0, compact)
  const batch = formation(new Group(), rig.root)
  const samples: number[] = []
  for (let frame = 0; frame < 140; frame++) {
    const start = performance.now()
    for (const [id, p] of positions.entries()) {
      rig.pose(frame / 60 + id * 0.9, 'walk', id + 91)
      batch.pose(p)
    }
    batch.finish()
    if (frame >= 20) samples.push(performance.now() - start)
  }
  samples.sort((a, b) => a - b)
  console.log(
    JSON.stringify({
      compact,
      actors: positions.length,
      frames: samples.length,
      medianMs: samples[59],
      p95Ms: samples[113],
    }),
  )
}
