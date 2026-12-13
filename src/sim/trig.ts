import { ANGLE_STEPS, ATAN_STEPS } from '../data/sim';

/*
 * Deterministic trigonometry. Engines may round Math.sin and friends differently in the last bit, which would split
 * a lockstep game. +, -, *, / and Math.sqrt are exactly rounded by IEEE 754 everywhere, so the tables are built from
 * those alone and every peer gets the same bits.
 *
 * Angles are integers in binary angle units: ANGLE_STEPS is a full turn, 0 points along +x and angles grow toward +z.
 */

const MASK = ANGLE_STEPS - 1;
const QUARTER = ANGLE_STEPS / 4;
const EIGHTH = ANGLE_STEPS / 8;
/** π from its digits rather than Math.PI, so the source states exactly which double is used. */
const PI = 3.141592653589793;

/** sin(x) for x in [0, π/2] by its Taylor series: 14 terms leave the error far below a double's last bit. */
function taylorSin(x: number): number {
  const x2 = x * x;
  let term = x;
  let sum = x;
  for (let n = 1; n < 14; n++) {
    term = (-term * x2) / ((2 * n) * (2 * n + 1));
    sum += term;
  }
  return sum;
}

const SIN = new Float64Array(ANGLE_STEPS);
for (let i = 0; i <= QUARTER; i++) {
  const s = taylorSin((i / ANGLE_STEPS) * 2 * PI);
  SIN[i] = s;
  if (i < QUARTER) SIN[2 * QUARTER - i] = s;
}
for (let i = 1; i < 2 * QUARTER; i++) SIN[2 * QUARTER + i] = -SIN[i]!;
SIN[0] = 0;
SIN[2 * QUARTER] = 0;

/** ATAN[i] is the angle, in binary units, whose tangent is i / ATAN_STEPS; it covers 0 to EIGHTH. */
const ATAN = new Int32Array(ATAN_STEPS + 1);
{
  let a = 0;
  for (let i = 0; i <= ATAN_STEPS; i++) {
    const want = i / ATAN_STEPS;
    // tan grows with the angle, so one sweep finds the nearest table angle for every ratio.
    while (a < EIGHTH && tanOf(a + 1) <= want) a++;
    const lo = tanOf(a);
    const hi = a < EIGHTH ? tanOf(a + 1) : lo;
    ATAN[i] = hi - want < want - lo ? a + 1 : a;
  }
}
function tanOf(a: number): number {
  return SIN[a]! / SIN[(a + QUARTER) & MASK]!;
}

export function wrap(a: number): number {
  return a & MASK;
}

export function sin(a: number): number {
  return SIN[a & MASK]!;
}

export function cos(a: number): number {
  return SIN[(a + QUARTER) & MASK]!;
}

/** The angle of the vector (x, z) in binary units, by octant and table. (0, 0) gives 0. */
export function atan2(z: number, x: number): number {
  const ax = x < 0 ? -x : x;
  const az = z < 0 ? -z : z;
  if (ax === 0 && az === 0) return 0;
  // Angle within the first octant, then reflected into the right one.
  const small = ax >= az ? az / ax : ax / az;
  let a = ATAN[Math.round(small * ATAN_STEPS)]!;
  if (az > ax) a = QUARTER - a;
  if (x < 0) a = 2 * QUARTER - a;
  if (z < 0) a = ANGLE_STEPS - a;
  return a & MASK;
}
