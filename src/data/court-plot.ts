import { battle, type plots } from './battle'

// The atlas moves the court when switching between legacy and expanded layouts.
// Resolve the offset when the builder reads the plan, regardless of module load order.
export function courtPlot(kind: (typeof plots)[number]['kind'], dx: number, z: number) {
  return {
    kind,
    get x() {
      return battle.keep.x + dx
    },
    get z() {
      return battle.keep.z + (z + 44)
    },
  }
}
