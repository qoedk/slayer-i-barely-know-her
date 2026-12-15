# What happens after the opening?

> **Before the Great Hall update.** For the released settings and follow-up results, see [Great Hall last stand](BALANCE.md).

15 December 2026 · Research only · 72 duels, 22.25 simulated hours

**Test how the rival spends its income before increasing it.** Hard advances quickly and disrupts production early. When the player survives, the rival accumulates thousands of resources while recruiting at almost the same pace as Easy. Easy and Medium are hard to distinguish by final results.

The main comparison uses the Recovery plan described below. Across its 24 games, seventeen reached 20 minutes. The player won fifteen, lost seven and left two unresolved. In one unresolved Hard game the Vikings took the Egyptian hall on the Coast, but the rival outpost still had all 300 health at 30:00.

## Where the challenge comes from

1. **Worker survival changes the match.** On seed 981, replacing workers and resuming construction raised survival to minute 20 from 11/24 to 17/24. Nine pairings improved and three went the other way. The Hard Viking mirror on the Coast went from defeat at 14:13 to victory at 26:28 with 33 workers replaced. The same matchup on the Delta went from a late hall capture to a defeat at 15:05. Rebuilding can change where troops fight and what gets funded. The scripts do not isolate either effect.
2. **The rival progresses reliably.** Every Recovery rival reached Legend. In all eight Hard games the first player worker died between 3:51 and 4:12. Medium split sharply by opponent. Against Egypt it happened at 3:52–3:54, against Vikings at 8:59–12:03. A single Medium average hides two different experiences.
3. **Late income exceeds demand.** All 17 survivors exhausted their starting ore seam by minute 20, yet the median player still held 1,684 ore. All 17 rivals completed their five planned studies. Across minutes 15–20, their main settlements spent only 21% of incoming stock changes. The player spent 38% under a script with a limited research list and army target. Human players may find more uses for the surplus.
4. **Hall damage is a poor warning.** The 17 survivors had taken no hall damage at minute 20. In the seven defeats, the hall fell about three to six seconds after first damage. Track worker losses, interrupted production and breached approaches earlier.

## Why Hard can be rich and still slow

| Recovery games alive at 20:00 | Games | Median rival grain / timber / ore at 20:00 | Main recruits added from 15:00 to 20:00 | Main waves formed by 20:00 |
|---|---:|---|---:|---:|
| Easy | 7 | 1,210 / 1,717 / 1,254 | 11–14 | 6 |
| Medium | 7 | 3,206 / 4,876 / 1,445 | 13–14 | 6–7 |
| Hard | 3 | 4,745 / 7,397 / 2,095 | 13–14 | 5 |

[The main rival's training routine](../src/sim/battle.ts) uses one training timer. After contact, every completed recruit sets a [16-second rest instead of four](../src/data/battle.ts). Even a five-second unit then takes about 21 seconds per repeat, or roughly 14 in five minutes. Hard also waits for larger groups. The wave count excludes independent outpost attacks and says nothing about group size. The three surviving Hard cases are a small, selected sample.

### What to test next

- **Production first.** Keep income fixed. Compare the current post-contact rest with a shorter rest only when the rival has an intact barracks, surplus stock and housing. Measure reinforcements, worker disruption and the defender's recovery time. Separate this trial from any wave-size change.
- **Medium consistency.** Test the same scout and first raid priorities against both cultures. Compare the time to first economic disruption and how often the player can recover after losing two workers.
- **Map and civilisation checks.** With recovery, eight Coast games and nine Delta games reached minute 20. The large map difference in the fixed opening shrank. The Egyptian player lost all four Hard matchups. Repeat with an Egyptian opening that actively funds chariots and magic before changing faction prices. Rotate seeds independently of strategy and allow earlier counterattacks.
- **Research pacing.** The player reached Legend in 23/24 games, typically around 11:51. Test whether a competing late investment, such as a forward economy or defensive upgrade, changes that decision. A longer ceremony alone leaves more time to accumulate stock.

## Recovery results

| Player | Rival | Map | Easy | Medium | Hard |
|---|---|---|---|---|---|
| Vikings | Vikings | Coast | Won 28:02 | Won 24:56 | Won 26:28 |
| Vikings | Vikings | Delta | Won 23:48 | Won 26:43 | Lost 15:05 |
| Vikings | Egypt | Coast | Won 24:56 | Lost 17:10 | Open 30:00 |
| Vikings | Egypt | Delta | Won 24:21 | Won 27:16 | Won 23:40 |
| Egypt | Vikings | Coast | Lost 19:57 | Won 29:36 | Lost 18:31 |
| Egypt | Vikings | Delta | Open 30:00 | Won 25:47 | Lost 11:28 |
| Egypt | Egypt | Coast | Won 25:52 | Won 26:12 | Lost 19:47 |
| Egypt | Egypt | Delta | Won 23:42 | Won 24:20 | Lost 15:14 |

Times use the simulation clock, rounded to the nearest second. A win requires the rival hall and all hostile outposts to fall. Open means unresolved at 30 minutes.

| Group | Games | Reached 20 min | Wins | Defeats | Open |
|---|---:|---:|---:|---:|---:|
| Easy | 8 | 7 | 6 | 1 | 1 |
| Medium | 8 | 7 | 7 | 1 | 0 |
| Hard | 8 | 3 | 2 | 5 | 1 |
| Coast | 12 | 8 | 7 | 4 | 1 |
| Delta | 12 | 9 | 8 | 3 | 1 |
| Vikings player | 12 | 10 | 9 | 2 | 1 |
| Egypt player | 12 | 7 | 6 | 5 | 1 |
| Vikings rival | 12 | 8 | 7 | 4 | 1 |
| Egypt rival | 12 | 9 | 8 | 3 | 1 |
| Total | 24 | 17 | 15 | 7 | 2 |

## Rival timing

| Level | First muster | Banner | Crown | Legend | Outpost | Reached Legend |
|---|---:|---:|---:|---:|---:|---:|
| Easy | 3:20 | 3:32 | 8:18 | 15:34 | 8:00 | 8/8 |
| Medium | 2:46 | 2:50 | 6:56 | 11:41 | 6:30 | 8/8 |
| Hard | 3:12 | 2:40 | 5:29 | 10:03 | 5:00 | 8/8 |

Medians include games reaching each milestone. First muster records when the main settlement forms a party. It excludes outpost raids and the time needed to reach the player.

## Economy through minute 20

These tables follow the same 17 recovery games that reached 20 minutes. They show how surviving economies developed before the scripted counterattack. Early losses are excluded from every row.

| End of interval | Player in/min | Player out/min | Player spent | Rival in/min | Rival out/min | Rival spent |
|---|---:|---:|---:|---:|---:|---:|
| 5 min | 616 | 430 | 70% | 569 | 352 | 62% |
| 10 min | 820 | 683 | 83% | 941 | 697 | 74% |
| 15 min | 703 | 348 | 50% | 922 | 479 | 52% |
| 20 min | 658 | 250 | 38% | 965 | 203 | 21% |

Each interval lasts five minutes. Rates are pooled averages of positive and negative changes in stocks per tick. The percentage divides outflows by inflows. Simultaneous deliveries and purchases can cancel within a tick. Grain, timber and ore each count as one unit here, so use this as a measure of stock accumulation. It does not measure purchasing power. Rival figures cover the main settlement, including grants and post income.

| Minute | Player grain | Timber | Ore | Rival grain | Timber | Ore | Main waves |
|---|---:|---:|---:|---:|---:|---:|---:|
| 5 | 109 | 497 | 299 | 261 | 817 | 100 | 1 |
| 10 | 289 | 478 | 670 | 356 | 1229 | 543 | 3 |
| 15 | 1354 | 1064 | 1359 | 1485 | 2752 | 793 | 5 |
| 20 | 2234 | 1807 | 1684 | 3194 | 4759 | 1464 | 6 |

These are median balances and cumulative main settlement musters, sampled before the first assault order at 20:00.

## How the tests worked

I ran 72 headless duels with the local simulation at 20 ticks per second. Each of three plans covered both player civilisations, both rival civilisations, both maps and all three active levels. Each game started with ordinary resources, the standard personality and patron, and a 30-minute ceiling. No simulation files or balance values changed. The relevant simulation revision was d604f3c.

- **Recovery** is the main comparison. Seed 981. Aim for twelve living workers. Replace casualties and reassign a builder to interrupted projects. Start with three grain gatherers, two woodcutters and a miner. Immediately divert a woodcutter to construction. Prioritise barracks, yard, house, farm, mine, a second barracks, store, range and tower. Vikings then attempt two workshops, Egypt an obelisk and sanctum. Seek Banner, Crown and Legend as soon as eligible. Study workers, guards, seers and archers in order, then improve the hall. Check orders every three seconds. Aim for roughly twenty troops. From 20:00 check every 30 seconds for at least twelve idle troops, leave three behind and send the others. March on surviving outposts after the hall falls.
- **Fixed** uses the same seed and opening. It counts fallen villagers towards the twelve slots and does not explicitly resume abandoned buildings. This was a script limitation. It stops at the rival hall, so compare survival at 20 minutes only. Eleven of 24 reached that point. Eight took a hall, thirteen lost and three were unresolved. Seven of the eight captures happened on the Delta.
- **Regroup** uses seed 42, requests up to 26 troops, redirects labour periodically, regroups distant troops, uses Rally and plans to attack at 25:00. It shares the fixed script's worker limitation. All 24 lost before 20:00. Its longest games lasted 19:48. The seed and several behaviours changed together, so this cannot isolate the effect of any single choice.

These scripts deliberately leave posts uncontested early. They do not model expert use of queens, ships, trade or Egyptian special units. A side can lose before its distinctive buildings come online. The common opening makes timings comparable, but a single recovery seed and one plan per cell cannot establish human win rates or a faction advantage. Match length partly reflects the planned delay before attacking.

[Download the observations](LONG_MATCH_SAMPLES.csv). Each match has a two-minute reading, five-minute checkpoints and its final state. Stock changes are cumulative magnitudes. Empty milestone cells mean the event had not happened or the field was unavailable. Worker losses and replacements are measured only for Recovery. The CSV calls the first plan that stops on capture “Fixed” and uses “hall taken” for that result.
