# AI operations rematch · 16 December 2026

**The 45 decided matches split 22 wins for the main side and 23 for independent queens.**
The original 41 decisions all went to the main side. At 12 minutes, 63 of 108 distinct
matches remained unresolved, down from 67. The sides are much closer in aggregate.
Most games still ran past the cutoff.

All 135 fixtures matched the original starting positions and resolved personalities
across nine maps, five style settings and seeds 981, 73 and 2027. All 27 Seeded surprise
runs repeated their named style exactly and are excluded from the tables.

## Matched outcomes

| Previous result at 12 minutes | Main now | Independent now | Still playing now |
| --- | ---: | ---: | ---: |
| Main won | 8 | 7 | 26 |
| Still playing | 14 | 16 | 37 |

Thirty previous timeouts now finished. Twenty-six previous victories ran past 12 minutes.

**At 25 minutes, 21 of 27 Balanced games finished, up from 12.** Independent queens
won 12 and the main side won nine. Six games remained unresolved, down from 15.
Only Balanced games received extra time. All 13 replays of unfinished Balanced games
matched the recorded opening events.

## Operations

| Final objective | Previous successes | New successes | Previous rate | New rate | New troop losses |
| --- | ---: | ---: | ---: | ---: | ---: |
| Raid | 132/282 | 128/274 | 46.8% | 46.7% | 15.9% |
| Skirmish | 350/678 | 53/102 | 51.6% | 52.0% | 7.5% |
| Siege | 289/347 | 148/208 | 83.3% | 71.2% | 15.0% |
| Invasion | 44/319 | 146/584 | 13.8% | 25.0% | 27.7% |

Of 1,226 dispatches, 58 were unfinished. Each counts once under its final objective.
Success requires a worker down, a fighter killed, the assigned structure razed or a hall
captured respectively. Losses are the fraction of troops lost in ended final assignments.

- **Invasions.** Independent queens went from 0/101 to 123/337 captures. They took 28 main halls in 186 attempts and 95 outposts in 151 attempts. Their ended invasions had 12 to 16 fighters. The main court fell from 41/68 to 22/138.
- **Outposts.** There were zero solo invasions. The baseline had 84 ended solo invasions and another 17 solo launches redirected en route. Outposts still contributed to only one capture in 109 ended invasions. Coordinating with the main army remains worth testing.
- **Sieges.** Repeat demolitions fell from 26 assignments to zero. On Blossom Sound, seed 981, Hoarder, the old dispatch 4 destroyed 34 copies. The new match had four sieges with one, zero, one and zero structures destroyed. A separate regression test forces demolition and checks delayed rebuilding on plot 50.
- **Skirmishes.** Parties landed no hit in 15/102 ended skirmishes (14.7%), down from 183/678 (27.0%). Queens also chose far fewer skirmishes. Full armies continued towards halls more often. This comparison combines selection and pursuit changes.

## Where the averages hide differences

The main side won all five decisions on the Sun Delta. Independent queens won all eight
on the Shattered Coast and nine of ten against the Hoarder. With only three seeds per
map and personality, repeat on fresh seeds before tuning individual maps. Check outpost
coordination and long stalemates first.

| Seed | Previous main wins | Main wins | Independent wins | Unresolved |
| --- | ---: | ---: | ---: | ---: |
| 981 | 13 | 6 | 7 | 23 |
| 73 | 25 | 8 | 9 | 19 |
| 2027 | 3 | 8 | 7 | 21 |

| Style | Previous main wins | Main wins | Independent wins | Unresolved |
| --- | ---: | ---: | ---: | ---: |
| Balanced | 10 | 8 | 6 | 13 |
| The Warmonger | 11 | 7 | 3 | 17 |
| The Hoarder | 7 | 1 | 9 | 17 |
| The Opportunist | 13 | 6 | 5 | 16 |

| Map | Previous main wins | Main wins | Independent wins | Unresolved |
| --- | ---: | ---: | ---: | ---: |
| The Shattered Coast | 3 | 0 | 8 | 4 |
| The Sun Delta | 5 | 5 | 0 | 7 |
| Japan · Petal Bay | 8 | 2 | 2 | 8 |
| The Bronze Downs | 4 | 5 | 3 | 4 |
| The Midnight Canopy | 5 | 1 | 5 | 6 |
| The Jade Stair | 2 | 3 | 1 | 8 |
| Blossom Sound | 6 | 3 | 0 | 9 |
| The Monsoon Gardens | 3 | 2 | 3 | 7 |
| The Mistbound Mount | 5 | 1 | 1 | 10 |

## Who achieved the objective

Each cell shows successes over ended assignments.

| Source | Raid | Skirmish | Siege | Invasion |
| --- | ---: | ---: | ---: | ---: |
| Main | 21/73 | 12/23 | 26/49 | 22/138 |
| Independent | 80/107 | 18/41 | 77/96 | 123/337 |
| Outpost | 27/94 | 23/38 | 45/63 | 1/109 |

## What changed

- Independent queens recruit larger armies with their existing income and training times. On Hard they can train 19 troops and need 12 available for an invasion after keeping three home. A force of nine or more marching on an AI hall keeps its objective when it spots a smaller opportunity. Troops occupying the hall at the 90-second deadline can finish that hold.
- Outposts wait for three available fighters. Waiting preserves the attack turn and its timer.
- Each hit on a main court structure postpones new construction for 25 seconds. The builder can finish work already in progress. A destroyed plot stays empty long enough for attackers to notice.
- Queens choose isolated soldiers within pursuit distance. They forget a lost soldier sighting after three seconds. The main queen checks for a fresh report after muster. Parties follow visible movement and update their routes during a skirmish.

No changes to damage, health, troop speed or capture duration. Two exploratory runs on seed 981 informed the Hard recruitment cap. That seed is part of the final comparison, so the results include maps used for tuning. The changes were tested together and their individual contributions are uncertain.

## How to reproduce

Use the [original observer method and scoring rules](PLAYTEST-OPERATIONS-2026-12-15.md). Hard free-for-all with a Viking main queen, an independent town and an idle human excluded from target selection. Only the main queen has a personality. A win requires eliminating every opposing AI hall, including founded outposts. A party can capture an outpost without winning the match. Two parties can share credit for one capture.

Run from the root with fresh output directories. The second and third batches reuse the first bundle. The overtime check replays unresolved Balanced games from the start and verifies the earlier completed events.

```sh
bun tools/operation-balance.mjs output/rematch-981 1 981 720 3
SLAYER_BUNDLE=output/rematch-981/match.mjs bun tools/operation-balance.mjs output/rematch-73 1 73 720 3
SLAYER_BUNDLE=output/rematch-981/match.mjs bun tools/operation-balance.mjs output/rematch-2027 1 2027 720 3
bun tools/operation-overtime.mjs output/rematch-{981,73,2027}
bun tools/operation-summary.mjs output/operation-rematch output/rematch-{981,73,2027}
```

Working tree based on `2318b7e`. Frozen rematch bundle SHA-256 `c645910a9fd2e68394ab4b66e7a2a16f492fc21daffb9f26a972692e40023583`.
