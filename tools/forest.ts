// Pick distinct walkable starting tiles beside a forest road using the game's own
// connectivity and seed. The browser runner issues the real group march afterwards.
import { atlas, centre, nearest, passable, sq } from '../src/sim/terrain'
import { economy, meadow } from '../src/data/settlement'
import { clear, route } from '../src/sim/paths'

// For matched harbour frames, stay on the walkable side of the quay. A
// half-cell stagger leaves space around workers and resource deposits.
if (process.argv[2] === '--meadow') {
  const starts = []
  for (let x = meadow.gate.x; x <= meadow.east; x += meadow.cell)
    for (let z = meadow.north; z <= meadow.south; z += meadow.cell) {
      const p = { x, z }
      if (!Number.isInteger(x + z) || !clear(p, [])) continue
      if (economy.arrivals.some((a) => sq(p, a) < economy.separation ** 2)) continue
      if (route(meadow.gate, p, []).length) starts.push(p)
    }
  if (starts.length < 300) throw Error('Expected 300 reachable meadow cells, got ' + starts.length)
  console.log(
    JSON.stringify(starts.sort((a, b) => sq(a, meadow.centre) - sq(b, meadow.centre)).slice(0, 300)),
  )
  process.exit(0)
}

const origin = { x: 57, z: -42 }
const positions = atlas
  .map((_, i) => i)
  .filter(passable)
  .map(centre)
  .sort((a, b) => sq(a, origin) - sq(b, origin))
  .filter((p) => sq(p, nearest(p)) === 0)
  .slice(0, 300)
if (positions.length !== 300) throw Error('Expected 300 distinct starting tiles')
console.log(JSON.stringify(positions))
