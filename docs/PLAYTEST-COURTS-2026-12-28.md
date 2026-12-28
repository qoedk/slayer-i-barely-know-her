# Rival pressure and recovery · 28 December 2026

**Hard built an outpost sooner in all 50 pairs where both opponents founded one.** The median lead was 79 seconds. The first damage to any player building was almost equally likely to come earlier on Medium or Hard. In the 67 pairs where both reached the player's home hall, Hard struck it first 54 times, with a median lead of 116 seconds across those 67 pairs.

The [subsequent recovery release](AFTER_RAIDS.md) addresses the builder shortage identified below. This report preserves the baseline so that the effect of future changes can be checked.

These are results from [610c269](https://github.com/qoedk/slayer-i-barely-know-her/commit/610c269b5492d87ef1d2267df021df51daa4c1cc). All 72 original setups and initial values, including starting stock, positions and hall health, matched the saved Hard games from December 16. The same adaptive player faced each of four rivals in 18 openings at both difficulties. The comparisons use the new game's default **Stand Ground** posture. The older source started in **Attack Move**, so the change in wins cannot be attributed to rival strength alone.

[144 games with the original four rivals](release/court-pressure-610c269.csv) · [54 fantasy court games](release/fantasy-pressure-610c269.csv) · [Eight paired stance checks](release/stance-checks-610c269.csv)

## Did the army get there?

| Opponent | Damaged any player building | Damaged home hall | Rival wins | Player wins | Unfinished at 25 min |
| --- | ---: | ---: | ---: | ---: | ---: |
| Saved Hard games | — | 61 | 61 | 5 | 6 |
| Medium | 72 | 67 | 66 | 2 | 4 |
| Hard | 72 | 72 | 72 | 0 | 0 |

All 144 current opponents spent resources on training and construction. On Medium, 71 paid for an outpost and 66 got one into play. On Hard, 66 paid for one and 52 got one into play. Median runs lasted 609 and 462 seconds respectively. Shorter games left less time for completion.

Across the 24 two-raid openings, before minute 15, the saved Hard rivals replaced 62 of 83 lost workers. In the new runs Medium replaced 26 of 26 and Hard replaced 30 of 30. A match ending early stops the count. Fewer losses also leave fewer occasions to test recovery.

### Changing the player's orders

We cross-checked the four previously stalled openings against the project's separate 17bd985 stance trials. The 610c269 update affected ground rendering only. Both levels reproduced every recorded Stand Ground order and end time. The comparison used an opening Attack Move order and then the same reactive strategy.

| Previously stalled case | Saved Hard losses / replacements before minute 15 | Current Hard with Stand Ground | Medium winner with Attack Move | Hard winner with Attack Move |
| --- | ---: | ---: | --- | --- |
| Vikings 2027, raids | 15 / 8 | 0 / 0 | Rival | Rival |
| Vikings 2027, raids and fleet | 11 / 4 | 1 / 1 | Player | Rival |
| Egypt 981, raids and fleet | 10 / 10 | 0 / 0 | Player | Rival |
| Jaguar Court 2027, raids and fleet | 17 / 10 | 2 / 2 | Player | Rival |

The scripted player lost all eight games with Stand Ground. Switching to Attack Move changed three Medium outcomes in this selected group. These results tell us which openings to test with people. They do not estimate how often a person should win.

### Losing the builder and the barracks together

A separate controlled ambush on Blossom Sound at 150 seconds removed Axiom's builder, a grain worker and the barracks. The test used normal combat for the last hit, then removed the three attackers. At that moment the rival had five more occupants than beds. Medium had at least 124 Grain throughout the next 180 seconds and never had a free bed. Both workers and the building were still missing at the end. Hard replaced the two workers at 127 and 135 seconds after the attack, completed the barracks at 149 and resumed training at 153. The follow-up [recovery records](release/pressure/recovery.csv) for 9204ae4 show the surviving Axiom worker taking over at 60.05 seconds on both difficulties, after the quiet period. The barracks finished at 77.1 seconds and training resumed at 81.05. Normal hiring and timber costs still applied. The [browser replay](../tests/rebuilding.spec.ts) on public 9204ae4 also passed with Axiom on Medium. It reloaded a save at 59 seconds after the ambush, then checked the new builder, one completed barracks, both returning workers, the cleared raid flag and the stock against an uninterrupted run.

## Fantasy courts

In the second sample the scripted player faced Motherboard, the Higher Jellies and the Dandy Lions. Each rival faced three openings on each of the same three seeds at both difficulties. The player either kept a garrison at home, attempted two raids or planned those raids alongside a fleet.

| Rival | Medium wins | Hard wins | Medium and Hard worker losses replaced |
| --- | ---: | ---: | ---: |
| Motherboard | 6/9 | 9/9 | 32/32 and 7/7 |
| Higher Jellies | 6/9 | 9/9 | 32/32 and 7/7 |
| Dandy Lions | 5/9 | 9/9 | 34/34 and 7/7 |

All 54 rivals damaged a player structure. Medium reached the player's capital in 21 of 27 games and won 17. The player won six. Four were unresolved after 25 minutes. Hard reached the capital and won in all 27. In the 24 pairs where both founded an outpost, Hard did so first every time, with a median lead of 69.5 seconds. Medium landed the first capital hit sooner in 15 of the 21 pairs where both managed one. In these games earlier expansion and a stronger finish on Hard were more consistent than an earlier attack.

The recorded rival IDs were 19, 18 and 17 respectively. Motherboard and Pelagia had identical player orders, building completions, structure hits, worker losses and results in all 18 comparisons. The Fae had one different outcome against the same openings. These are repeated checks of shared decisions. They offer little independent information about which court is stronger.

## Siege recovery

The [operations rematch](PLAYTEST-OPERATIONS-2026-12-16.md) tracked a siege on Blossom Sound that once destroyed 34 successive copies of a structure. For the check on 610c269, the same observer excluded the idle human from enemy targets. Both game levels used the Hoarder, seed 981, starting layout 2 and a 12-minute cutoff. Both fort positions matched the December record.

The independent court won on Medium at 332.6 seconds without a siege. Hard was unresolved at the cutoff. Its four sieges destroyed one, one, one and zero structures. The saved Hard record was one, zero, one and zero. No siege repeated the old behaviour. This case is separate from the Egyptian player matches and measures sieges specifically. A general invasion can destroy several distinct structures.

## What the rivals paid for

The resource order in these tables is Grain, Timber and Ore. All 72 archived rival ledgers match prefixes of the current age and hall prices. In 610c269 the gathering work takes 3.6 seconds in Hearth, 4.2 in Banner, 5.4 in Crown and 6.6 in Legend. The same work intervals appear in the older source. Walking, unloading, cargo size and interruptions affect actual deliveries.

| Project | Price | Prerequisite | Duration |
| --- | --- | --- | ---: |
| Banner | 190 / 130 / 50 | House and yard | 60 s |
| Crown | 490 / 330 / 150 | Barracks and farm | 90 s |
| Legend | 1,080 / 685 / 340 | Store and range | 120 s |
| Great Hall II | 80 / 160 / 60 | Banner | 60 s |
| Great Hall III | 250 / 400 / 175 | Crown | 90 s |

For each purchase, the observer checked the cost of each debit, the finished prerequisites and the cumulative bill. An upgrade paid for shortly before the game ended could still be under way. Affordability starts with the first observed balance that covered the bill and met those prerequisites, including payment on the delivery tick. A full account can still have other jobs ahead of the upgrade. The observer reconciled both stock and in-transit cargo for each side.

### Five minutes into play

All 72 Medium and 71 of the Hard games were still running at five minutes. These medians use the surviving games. The rival's stockpile is a snapshot, while deliveries and spending are totals up to this point.

| Level | Completed sites | Active workers | Delivered | Spent | Remaining |
| --- | ---: | ---: | ---: | ---: | ---: |
| Medium | 9 | 8 | 820 / 1,220 / 150 | 600 / 630 / 180 | 267.5 / 648.5 / 52 |
| Hard | 9 | 10 | 790 / 1,240 / 247 | 665 / 608 / 175 | 183 / 786 / 153 |

### Affordability and completion

Each cell counts rivals that met the resource and prerequisite test, then those that paid, then those that completed the project. Each difficulty started with 72 games.

| Project | Medium ready / paid / complete | Hard ready / paid / complete |
| --- | ---: | ---: |
| Banner | 72 / 72 / 72 | 72 / 72 / 72 |
| Crown | 65 / 65 / 45 | 37 / 35 / 19 |
| Legend | 22 / 22 / 13 | 3 / 3 / 0 |
| Great Hall II | 70 / 68 / 66 | 70 / 66 / 59 |
| Great Hall III | 35 / 32 / 26 | 19 / 19 / 7 |

The median Banner completion time was 216 seconds on Medium and 234 on Hard. Hard had two more workers at five minutes and spent more Grain by then. Early victories on Hard left several paid upgrades unfinished. Vary player orders and fortifications before drawing conclusions about late-game costs.

## Reading the records

One run is a 25-minute maximum in game time at 20 ticks per second. The setup was Blossom Sound, placement 2, Balanced, They Came to Slay, Egyptian player and seeds 73, 981 and 2027. The [player script](../tools/competitive-player.ts) checks the board once per second. It reacts to different game states, so its orders may change. The archived results come from the [December 16 rematch](PLAYTEST-HARD-REMATCH-2026-12-16.md).

Each row identifies the rival by its game slug. Difficulty 2 is Medium and 3 is Hard. The six opening names follow the script. `shore` and `fleet` hold a garrison. `raid` and `both` attempt two raids. `thin` and `thinFleet` attempt one raid and keep a smaller reserve. The fleet options are `fleet`, `both` and `thinFleet`. Blank cells mean the event never occurred, the checkpoint was after the end of the game or there was no matching historical row.

- `firstContact` is the game's combat flag. Either side can trigger it. `launch` records the rival's first launched wave. `firstHit` and `firstCapital` require a real drop in the health of a player structure or home hall respectively. A raider can cause damage before the first formal wave.
- `firstOutpost` counts a living rival outpost, separately from completed capital buildings. Sites are sampled once per game second. The Great Hall is excluded from the site count. A worker loss ends when the same slot returns to service.
- Age and hall times record completion in seconds. In the first table of games, `available_` and `paidAt_` columns give the first affordability and payment times for each tier. The five-minute snapshot includes completed sites, available home workers, cumulative deliveries, total spending and remaining stock. A rival can trade, levy income and take losses in addition to gathering. The resource columns have separate medians.
