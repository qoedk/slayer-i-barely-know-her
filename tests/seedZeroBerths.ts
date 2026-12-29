import { berths } from '../src/data/expansion'
import { homeX, homeZ } from '../src/data/realm'

// A different match in this Playwright worker can move the simulation's
// berths. Browser fixtures on seed zero always use the local coordinates.
export const seedZeroBerths = berths.map(({ x, z }) => ({ x: x - homeX(), z: z - homeZ() }))
