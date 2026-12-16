# Gates, siege and the last outpost · 16 December 2026

## 192 scripted Hard matches

**Raids, an outer wall and coordinated siege won the most games.** All four courts played both sides. Each player court won at least seven games. Every capital capture ended in a win within the time limit. Hard difficulty, starting resources and objective health were unchanged.

| Player plan | Player wins | Queen wins | Timeouts | Loaded trips | Sunk while loaded | Landings | Landings dealing damage |
|---|---:|---:|---:|---:|---:|---:|---:|
| Inner wall | 0 | 44 | 4 | 59 | 0 | 52 | 38 |
| Siege | 11 | 31 | 6 | 52 | 1 | 18 | 11 |
| Combined | 17 | 26 | 5 | 30 | 4 | 15 | 9 |
| Combined with fleet | 7 | 37 | 4 | 52 | 19 | 21 | 7 |
| Total | 35 | 138 | 19 | 193 | 24 | 106 | 65 |

Loaded trips include those that aborted or were in progress at the end. A damaging landing requires a passenger to score a positive structural hit after disembarking. Naval counts refer to queen expeditions.

Both combined plans sent two raids and launched siege attacks in all 48 games each. The fleet plan fielded 212 warships including replacements. More trips were intercepted, yet more parties landed because the queens loaded 52 trips against 30. The median first assault came 12 seconds later with a fleet. Siege hits fell from 1,235 to 977. These matches cannot isolate the cost of the fleet from subsequent changes to the battle. Test a smaller fleet triggered by sightings before changing Hard.

| Player court | Player wins | Queen wins | Timeouts |
|---|---:|---:|---:|
| Vikings | 9 | 34 | 5 |
| Egypt | 10 | 34 | 4 |
| Japan | 9 | 34 | 5 |
| Mexicana | 7 | 36 | 5 |

All stock and cargo accounts reconciled. The 96 matched openings agreed with the previous setup and initial state. Replaying one match per plan reproduced outcomes, accounts, trips, snapshots, losses and ships. Five of 48 seed, rival and plan combinations produced identical outcomes, end times and remaining hall health across all player courts.

## Matched plans

The inner wall improved median Ore deliveries from 12.28 to 16.13 per minute. All 48 players advanced at least once, up from 20. Only 12 mounted an assault and none won. The queens won 44, up from 41.

Siege won 11 games, up from zero. Seven wins came against Japan and four against Mexicana. The player fielded 1,151 engines compared with 1,409 previously. They scored 1,549 structural hits across 46 games, up from 1,022 across 42. The median first assault stayed at 422 seconds in the 47 games per round that launched one. This comparison includes both routing and order changes.

## What changed in the game

- Gathering. When a wall covers the chosen work position, the worker can reach another edge of the same deposit. The fallback requires a real path and checks that a wall does not separate the worker from the resource.
- Gates. When the main road is blocked, movement can join the local and regional grids at an accessible gate or a gap. The gate's access rules still apply. A formation slot inside a wall can move to an adjacent walkable position.
- Siege. An assaulting engine can stop at firing range. A building order takes priority over retaliation on approach, and escorts can still engage defenders. Damage, range, cooldowns, movement speed and health are unchanged.
- Exploration. After capture, an exploring scout prioritises unseen clearings. Undiscovered outposts no longer steer scouts away. The scripted player remembers sightings, searches around a captured keep with mobile groups, prioritises a paid scout and redirects troops to a reported outpost. Human armies still act on the player's orders.

## Regression cases

**Inner wall.** Vikings against Egypt on Blossom Sound 981 delivered 40 Ore in the [previous five-minute check](PLAYTEST-HARD-ROTATION-2026-12-16.md). Worker 3 stalled at the gate. The new minute totals are 15, 45, 65, 80 and 90. The outer wall and open approach both delivered 120. Repeating on 73 and 2027 gave the same three totals. There is still a travel cost to placing a wall across the route.

**Broken gate.** In the first combined trial on 2027, Viking builders approached the intact wall beside the destroyed gate. They could not finish the workshop against Egypt. Rerouting through the gap let them finish it and field 12 engines. The match ended in a player win at 13:59. A regression checks passage in both directions.

**Last outpost.** The previous Egyptian siege of Mexicana on 73 had still not finished at 40 minutes. Replaying the original commands on the previous simulation produced a normal capture save at 672.75 seconds. Starting the revised search from this save revealed the outpost at 682.45 and ended the match at 753.05 seconds. The scout cost 45 Grain. The player's hall had its ordinary 1,920 HP and the accounts balanced. A fresh run of the same pairing lost at 20:20 before the capital fell. Only the saved position isolates the search.

## Siege trade-off

In three matched Egyptian assaults against Vikings, each engine was counted once on its first assault order. Survival excludes engines whose first minute extended past the end of the game. A hit is a positive structural attack event.

| Approach | Dispatched | Hit a structure | Alive after 60s | Structural hits |
|---|---:|---:|---:|---:|
| Previous rotation | 71 | 23 | 17/67 | 31 |
| Revised targeting and escorts | 76 | 63 | 14/72 | 186 |
| Cautious recall trial | 16 | 5 | 10/16 | 22 |

The revised approach reached structures more often but lost many engines. The optional recall script sends damaged or exposed engines home and waits for recovery. All three cautious games ended in defeat. Keep withdrawal under human control and test more escort compositions before changing durability. These samples do not isolate targeting from changes to the player script.

## Method and reproduction

Each plan gets the same 16 ordered court pairings, including mirrors, on Blossom Sound seeds 73, 981 and 2027. Hard uses temper 3, starts 2 and personality 0. Both sides start with equal stock and their normal vulnerable objectives. Neither receives a top-up. A timeout means play was still live after 25 simulated minutes. A captured capital alone need not end a game.

- **Walls** repeats the inner crossing from the previous rotation.
- **Siege** builds up the economy and waits for at least 14 available escorts and two engines before launching a push.
- **Combined** adds early worker raids and an outer screen of eight sections and one gate costing 38 Stone.
- **Combined with fleet** also pays for a harbour and attempts to maintain up to three warships after the second age.

Only walls and siege have directly matched plans in the previous rotation. Both combined plans were rerun in full after the breach fix. The other plans never build the outer gate that triggers that route. The capture save and recall experiments are separate from the totals. Scripted opponents on one map and repeated outcomes across courts limit what these results say about human play and faction balance.

Run from the repository root with Bun and Node. Omit BASELINE_DIR when the prior rotation is unavailable.

```sh
TACTICS=1 bun tools/competitive.ts
TACTICS=1 BASELINE_DIR=output/competitive-rotation node tools/competitive-rotation.mjs
TACTICS=1 bun tools/competitive.ts 2027 1 1500 combined verify 0
```

The runner writes orders, resource accounts and events under `output/competitive-tactics/1500`. The report checks starting states, stock and cargo differences, purchase prices and landing counts before writing `matches.csv`. The last command replays the Viking breach case against Egypt from recorded orders.
