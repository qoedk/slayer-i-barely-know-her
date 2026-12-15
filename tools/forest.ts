// Pick distinct walkable starting tiles beside a forest road using the game's own
// connectivity and seed. The browser runner issues the real group march afterwards.
import { atlas, centre, nearest, passable, sq } from '../src/sim/terrain'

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
