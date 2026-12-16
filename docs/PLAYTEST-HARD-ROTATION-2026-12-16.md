# Hard playtests with all four player courts · 16 December 2026

**The queens won 242 of 288 games (84%). The scripted player won two and 44 were unresolved at 25 minutes.** Early raids produced both player wins. Walls affected the player's economy, and fleets stopped crossings, but neither approach won a game on its own.

## Design

Each of 16 ordered court pairings, including mirrors, played six strategies on Blossom Sound seeds 73, 981 and 2027. Each player and opponent court appeared 72 times. These were headless duels with ordinary halls, Hard throughout, default personality, placement 2, 20 simulation ticks per second and a 1,500-second limit. Each match started from the game setup. Only regular orders were issued once per simulated second. No prebuilt armies, income grants, damage changes or protected halls. Each strategy includes its economic costs.

The common opening gathered resources, built a barracks, aimed for ten workers, trained guards and seers, expanded housing and attempted age advances. The control defended on land and attempted an assault from minute 15 with five troops left back. Raids and naval defence used the [previous rematch](PLAYTEST-HARD-REMATCH-2026-12-16.md) orders. Walls added a paid screen. Siege changed the opening to prioritise the workshop, 14 workers, Ore purchases, guards and mounted escorts. It could attack earlier with at least two engines and twelve troops.

| Player strategy | Player wins | Queen wins | Unresolved | Median match duration |
|---|---:|---:|---:|---:|
| Garrison control | 0 | 43 | 5 | 13m 48s |
| Inner wall and gate | 0 | 41 | 7 | 12m 45s |
| Outer wall and gate | 0 | 40 | 8 | 13m 40s |
| Siege push | 0 | 42 | 6 | 19m 19s |
| Two early raids | 2 | 34 | 12 | 14m 48s |
| Naval defence | 0 | 42 | 6 | 13m 47s |

Durations include timeouts at 25 minutes. A timeout counts for neither side. Taking the rival capital still leaves any enemy outposts to defeat.

## Which matchups were difficult?

Each cell is **queen wins out of 18**, with player courts down the left. Both player wins came against Vikings on seed 2027, once as Vikings and once as Egypt. All other games outside these win counts were unresolved.

| Player court | Viking queen | Egyptian queen | Japanese queen | Mexicana queen | Player wins | Unresolved |
|---|---:|---:|---:|---:|---:|---:|
| Vikings | 15 | 15 | 14 | 14 | 1 | 13 |
| Egypt | 15 | 14 | 14 | 13 | 1 | 15 |
| Japan | 17 | 16 | 16 | 17 | 0 | 6 |
| Mexicana | 15 | 16 | 15 | 16 | 0 | 10 |
| All | 62 | 61 | 59 | 60 | 2 | 44 |

Placement mattered. Seed 73 accounted for 30 of the 44 timeouts. The other seeds produced five and nine. Only one of 72 matched groups had the same outcome, end time and player hall health across all four player courts. Some pairs produced identical results. Repeated seeds and shared decision rules limit how far these numbers generalise.

## What happened in play

**Raids.** All 48 launched both six-person groups and reached the capital area before minute 15. The queens replaced 71 of 85 worker losses by that point. In the two player wins the Viking queen lost 15 workers including replacements and replaced eight. Eleven games that the control lost reached the cutoff with raids, and two became wins. Four control timeouts became losses.

**Walls.** Each wall game paid 38 Stone for eight wall sections and one gate. Attackers damaged the line in 46 inner and all 48 outer games. The outer line left the resource nodes inside. Median gross Ore delivered per minute was 20.20 for the control, 12.28 with the inner wall and 19.42 with the outer wall. All 48 controls advanced at least once, compared with 20 inner and 41 outer games.

A separate five-minute check with Vikings against Egypt on 981 exposed a routing problem. With the inner line, worker 3 stayed beside the gate at the same sampled position from minute one through five. Ore delivered by minute five was 40, compared with 120 for both other layouts. A wall detour in this matchup also caused a freeze by trying to follow a missing path predecessor between grid points. The pathfinder now rejects that invalid destination. The freeze is fixed, but movement can still stall. Investigate wall placement over occupied routes and detours to gates before tuning wall health.

**Siege.** All 48 games produced engines. Of those, 47 issued assaults and 42 recorded engine hits on structures. The Mexicana mirror on 981 ended before its assault. Across the set, players ordered 1,487 engines and fielded 1,409. Siege produced the longest median game, but the scripted player only took one capital. The count of hits measures positive attack events, not buildings destroyed.

Egypt took the Mexicana capital on 73. A separate 40-minute run matched the first 25 minutes and still left an outpost. The player had 44 field units and used 63 of 63 population slots at the end. On 59 of 60 scout checks in the extension, housing was already full before that second's orders. Giving scouts first priority in a separate replay spent 45 Grain on scouts but still left the outpost. The script needs better exploration and follow-through after capture.

**Naval defence.** All 48 fleets launched, with 200 player warships over the matches. They intercepted 25 of 71 loaded crossings. Active landings fell from 52 in the control to 38, and landing parties damaging a structure fell from 40 to 26. The fleet changed the result from a loss to a timeout six times and the other way five times. Land pressure remained decisive. A structure hit includes attacks on buildings other than the hall.

## Interpretation and checks

This measures Hard against a shared script on one map. The player did not use a human's full range of queen powers, unique units or reactive tactics. Keep Hard settings unchanged until testing a mobile reserve, escort protection, paid scout capacity and combined approaches against human opponents.

Stock and cargo reconciled for every game. The report checked normal opening stock, hall values, worker and hull spending, wall costs, siege orders, mounted recruits and market exchange rates. These checks cover recorded transactions. They cannot establish parity for every possible action.

Run `ROTATION=1 bun tools/competitive.ts` then `node tools/competitive-rotation.mjs`. The per-match files and `matches.csv` are in `output/competitive-rotation/1500`. Results use the player's perspective. Each JSON records starting values, revision, tracked source diff hash, orders, observations and accounts. Optional `.resume` in the output directory reuses records with matching experiment hashes. To check the former freeze use `ROTATION=1 bun tools/competitive.ts 981 1 1500 walls verify 0`.

The simulator changed during the batch only to guard the invalid path. A completed match could not have taken the hanging branch. The interrupted group was rerun. Concurrent music and menu edits also changed source fingerprints. The 36 overlapping Egyptian games matched prior setups, orders, minute samples, accounts and original result fields. Four selected replays matched across walls, early raids, siege and fleet. Extra diagnostic runs and repeats are excluded from the tables.
