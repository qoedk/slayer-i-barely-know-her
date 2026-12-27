import type { Identity } from '../../data/queenIdentity'
import type { P } from './sculpt'

// Match the contours of the bodice, trim and skirt at each seam. The boots stay
// on the ground, and all sculpted layers share the same shoulder and waist lines.
export function tailor(shape: Identity) {
  const [shoulder, rib, waist, seat, hem, depth, neck] = shape.figure
  const mix = (a: number, b: number, t: number) => a + (b - a) * t * t * (3 - 2 * t)
  const width = (y: number) =>
    y <= 0
      ? hem
      : y < 37
        ? mix(hem, seat, y / 37)
        : y < 56
          ? mix(seat, waist, (y - 37) / 19)
          : y < 67
            ? mix(waist, rib, (y - 56) / 11)
            : y < 74
              ? mix(rib, shoulder, (y - 67) / 7)
              : y < 84
                ? mix(shoulder, 1, (y - 74) / 10)
                : 1
  const fit = (x: number, y: number, z: number): P => {
    const f = width(y),
      collar = Math.min(1, Math.max(0, (y - 74) / 8))
    return [x * f, y + collar * neck, z * (1 + (depth - 1) * (1 - collar) + 0.24 * (f - 1))]
  }
  return fit
}
