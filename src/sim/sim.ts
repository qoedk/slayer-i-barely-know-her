import { SKELETON } from '../data/skeleton';
import type { MatchConfig } from '../data/skeleton';
import { TICK_HZ } from '../data/sim';
import { Rng } from './rng';
import { atan2, cos, sin } from './trig';
import type { Command, SimEvent, Unit } from './types';

/**
 * The whole game state and the only thing that decides. One way in: `apply(command)` and `step()`.
 * A replay is the config plus the list of commands.
 */
export class Sim {
  readonly config: MatchConfig;
  readonly rng: Rng;
  tick = 0;
  /** Kept sorted by id so every peer iterates in the same order. */
  readonly units: Unit[] = [];
  private nextId = 1;
  private pending: Command[] = [];
  private events: SimEvent[] = [];

  constructor(config: MatchConfig) {
    this.config = config;
    this.rng = new Rng(config.seed);
    for (let i = 0; i < config.units; i++) {
      const x = this.rng.range(0, config.mapSize);
      const z = this.rng.range(0, config.mapSize);
      this.units.push({ id: this.nextId++, x, z, facing: 0, tx: x, tz: z });
    }
  }

  /** Queues a command. Commands for the same tick apply in arrival order, which lockstep will fix by player. */
  apply(command: Command): void {
    this.pending.push(command);
  }

  step(): void {
    const due = this.pending.filter((c) => c.tick <= this.tick);
    this.pending = this.pending.filter((c) => c.tick > this.tick);
    for (const c of due) this.run(c);

    const stride = SKELETON.speed / TICK_HZ;
    for (const u of this.units) {
      const dx = u.tx - u.x;
      const dz = u.tz - u.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist <= SKELETON.arrive) continue;
      u.facing = atan2(dz, dx);
      const s = Math.min(stride, dist);
      u.x += cos(u.facing) * s;
      u.z += sin(u.facing) * s;
      if (dist - s <= SKELETON.arrive) this.events.push({ type: 'arrived', tick: this.tick, id: u.id });
    }
    this.tick++;
  }

  /** Events since the last drain, for the renderer, sound and interface to react to. */
  drain(): SimEvent[] {
    const out = this.events;
    this.events = [];
    return out;
  }

  /** A short hash of the whole state: two runs that agree here played the same game. */
  fingerprint(): string {
    const buf = new Float64Array(2 + this.units.length * 4);
    buf[0] = this.tick;
    buf[1] = this.rng.state;
    this.units.forEach((u, i) => buf.set([u.x, u.z, u.facing, u.id], 2 + i * 4));
    let h = 0x811c9dc5;
    for (const byte of new Uint8Array(buf.buffer)) h = Math.imul(h ^ byte, 0x01000193);
    return (h >>> 0).toString(16).padStart(8, '0');
  }

  private run(c: Command): void {
    if (c.type === 'move') {
      const wanted = new Set(c.ids);
      for (const u of this.units) {
        if (!wanted.has(u.id)) continue;
        u.tx = c.x;
        u.tz = c.z;
      }
    }
  }
}

/** Milestone 0's stand-in for an AI: every few seconds, send a random unit somewhere random. */
export function wander(sim: Sim): Command | null {
  if (sim.tick % (TICK_HZ * 2) !== 0 || sim.units.length === 0) return null;
  const unit = sim.units[sim.rng.int(sim.units.length)]!;
  const size = sim.config.mapSize;
  return { type: 'move', tick: sim.tick, ids: [unit.id], x: sim.rng.range(0, size), z: sim.rng.range(0, size) };
}
