import { z } from 'zod';

/** Milestone 0 only: a handful of wandering markers that prove the sim, renderer and tests are wired together. */
export const SKELETON = {
  mapSize: 32,
  units: 24,
  /** Tiles per second. */
  speed: 2.5,
  /** Within this many tiles a unit counts as arrived. */
  arrive: 0.25,
} as const;

export const MatchConfigSchema = z.object({
  seed: z.number().int().nonnegative(),
  mapSize: z.number().int().min(8).max(160),
  units: z.number().int().min(0).max(1000),
});
export type MatchConfig = z.infer<typeof MatchConfigSchema>;

export function defaultConfig(seed: number): MatchConfig {
  return MatchConfigSchema.parse({ seed, mapSize: SKELETON.mapSize, units: SKELETON.units });
}
