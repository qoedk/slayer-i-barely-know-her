/** The sim's contracts with every other layer. Change them deliberately: saved replays and peers rely on them. */

export interface Unit {
  /** Stable, never reused; the sim always walks units in id order. */
  id: number;
  x: number;
  z: number;
  /** Facing in binary angle units (src/sim/trig.ts). */
  facing: number;
  tx: number;
  tz: number;
}

/** Everything a player can do arrives as a command, stamped with the tick it applies on. */
export type Command = { type: 'move'; tick: number; ids: number[]; x: number; z: number };

export type SimEvent = { type: 'arrived'; tick: number; id: number };
