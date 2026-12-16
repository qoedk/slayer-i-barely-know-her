import { createHash } from 'node:crypto'
import { start, step } from '../src/sim/harbour'
import { fighter } from '../src/sim/battle'
import { standard } from '../src/sim/realm'
import { atlas, centre, nearest, passable, sq } from '../src/sim/terrain'
import { settings } from '../src/data/harbour'

for (const layout of ['forest', 'village', 'battle']) {
  const s = start({ ...standard, faction: 0, rival: 0, temper: 1 })
  const origin = { x: 57, z: -42 }
  const spots = atlas
    .map((_, i) => i)
    .filter(passable)
    .map(centre)
    .sort((a, b) => sq(a, origin) - sq(b, origin))
    .filter((p) => sq(p, nearest(p)) === 0)
  const clash = layout === 'battle'
  for (let i = 0; i < (clash ? 120 : 300); i++) {
    const enemy = clash && i >= 60
    const p =
      layout === 'forest'
        ? spots[i]!
        : clash
          ? { x: 14 + (i % 10) * 0.82, z: -6 + (enemy ? -1 : 1) * (0.8 + Math.floor((i % 60) / 10) * 0.72) }
          : { x: -7 + (i % 20) * 0.75, z: -9 + Math.floor(i / 20) * 0.65 }
    const u = fighter(clash && i % 60 >= 40 ? 'archer' : 'guard', s.war.next++, p)
    u.raid = enemy
    ;(enemy ? s.war.guards : s.war.army).push(u)
  }
  const ids = s.war.army.map((u) => u.id)
  const target = layout === 'forest' ? { x: 113, z: -58 } : { x: 39, z: -6 }
  const t = performance.now()
  step(s, clash ? [] : [{ type: 'march', ids, target }])
  const first = performance.now() - t
  const times: number[] = []
  const hash = createHash('sha256')
  for (let i = 1; i < settings.tick * 60; i++) {
    const t = performance.now()
    step(s)
    times.push(performance.now() - t)
    if (s.tick % settings.tick === 0) hash.update(JSON.stringify([s.war, s.stock, s.workers, s.realm]))
  }
  const total = times.reduce((a, b) => a + b)
  times.sort((a, b) => a - b)
  console.log(
    JSON.stringify({
      layout,
      first,
      total,
      p95: times[Math.floor(times.length * 0.95)],
      moving: s.war.army.filter((u) => u.moving).length,
      losses: s.war.losses,
      kills: s.war.defeated,
      digest: hash.digest('hex'),
    }),
  )
}
