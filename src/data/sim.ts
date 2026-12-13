/** Tunable numbers for the simulation core. Every number the sim reads lives under src/data. */

/** Fixed simulation rate. Lockstep needs every peer on the same tick, so this never follows the frame rate. */
export const TICK_HZ = 20;

/**
 * A full turn in binary angle units. A power of two so wrapping is a mask, and fine enough (about 0.09 degrees)
 * that steering never visibly snaps.
 */
export const ANGLE_STEPS = 4096;

/** Resolution of the arctangent table over a ratio of 0 to 1. */
export const ATAN_STEPS = 1024;
