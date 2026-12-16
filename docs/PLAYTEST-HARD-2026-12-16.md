# Hard competitive playtests, 16 December 2026

**The queens can punish a small garrison. They struggle to break a large one, and some cannot restart their economy after losing grain workers.** The player side won 17 games and the queens won 13. Another 42 were unresolved after 25 minutes. These are scripted tests of specific strategies, with nearly 25 hours of simulated play.

## Setup and controls

Each of the four rivals played 18 Hard duels on Blossom Sound. Seeds 73, 981 and 2027 used placement version 2, terrain 6, mode 0, standard personality 0, speed 1 and patron 0. Egypt was the fixed player court, including mirror matches. Both halls used their normal game rules, starting at 1,920 player HP and 325 rival HP. No health overrides, granted units, resource changes, forced reports or teleportation. The rival capital requires occupation and victory requires the last opposing settlement to fall.

The player script could issue regular commands once per simulated second. It opened with a barracks, trained guards and seers, gathered supplies, aimed for ten workers, added housing and attempted age advances. It used the known starting ore approach and the game's visibility mask for targets. Naval defence paid for a harbour and up to three concurrent warships and steered towards visible hostile warships near home. That investment changes the land economy too.

In the 48 main games the garrison could grow with housing. Two six-person raids targeted the ore approach as soon as seven troops were available and again from minute six with eleven available. Controls kept their troops home. In the 24 additional games the script sent one six-person raid and limited home recruitment to five defenders until minute 15. Every strategy attempted a final assault from minute 15 with at least twelve troops, leaving five back. The script searched for surviving outposts after capital capture.

| Player strategy | Player wins | Queen wins | Unresolved | Active landings | Parties hitting structures |
|---|---:|---:|---:|---:|---:|
| Shore defence | 2 | 0 | 10 | 20 | 12 |
| Shore defence and two raids | 4 | 0 | 8 | 14 | 12 |
| Fleet and garrison | 4 | 0 | 8 | 5 | 2 |
| Fleet, garrison and two raids | 5 | 0 | 7 | 7 | 3 |
| Five defenders and one raid | 1 | 9 | 2 | 8 | 5 |
| Five defenders, fleet and one raid | 1 | 4 | 7 | 9 | 4 |

The full garrison kept the player hall at starting health in all 48 games, even where other buildings took damage. With the smaller garrison, 12 of 13 defeats occurred without an active enemy landing. Land pressure alone can end the match. The script took the rival capital in 24 games but only won 17. Seven still had a surviving settlement at cutoff.

## Economic pressure

Compare the 24 two-raid games with the same seed, rival and naval policy without early raids. All 24 sent both groups and reached the capital area. Fifteen inflicted worker losses before minute 15. Ore is gross delivery to the rival treasury by minute ten, including outposts. The table totals six raided games per court and six corresponding controls. A replacement can itself be lost again.

| Rival | Workers lost before 15 min | Replaced by 15 min | Ore with raids | Ore in control | Reached Legend with raids |
|---|---:|---:|---:|---:|---:|
| Vikings | 44 | 32 | 4,640 | 7,000 | 4/6 |
| Egypt | 19 | 14 | 5,031 | 6,804 | 4/6 |
| Japan | 5 | 5 | 7,114 | 7,436 | 6/6 |
| Mexicana | 24 | 17 | 5,323 | 5,998 | 5/6 |

Raids cut aggregate Ore deliveries by 18.8%. Of 92 worker losses, 68 were replaced by minute 15 with a median delay of 11.8 seconds among recovered slots. All 24 controls reached Legend and launched warships. Among the two-raid runs 19 reached Legend and 20 launched warships. Across pairs where both launched, the median delay was 32.5 seconds.

Japan resisted this opening best. The Vikings lost a third of their Ore deliveries. Outcomes varied greatly by map placement. On 981 the Viking queen replaced three early losses and launched her first warship 140 seconds later than the shore control. On 2027 the two raids stopped both Viking openings.

### Four stalled economies

| Rival and seed | Fleet defence | Workers at 15 min | Grain | Timber | Gold |
|---|---|---:|---:|---:|---:|
| Vikings 2027 | No | 3 | 1 | 950 | 65 |
| Vikings 2027 | Yes | 0 | 9 | 180 | 17 |
| Egypt 981 | Yes | 3 | 14 | 900 | 27 |
| Mexicana 2027 | Yes | 0 | 4 | 300 | 15 |

All four stayed in the opening era, never launched a warship and lost. Each could have funded a 25 Grain hire at the existing market rates. For example, the Viking queen with nine Grain could sell 20 Timber for 10 Gold, then spend 20 Gold on 24 Grain. The current market decision in `src/sim/rival.ts` buys Ore. The replacement queue in `src/sim/battle.ts` waits for Grain.

## Naval pressure

Across the full-garrison games, adding a fleet reduced active landings from 34 to 12 and parties recording a structural hit from 24 to five. Of 29 loaded crossings against those fleets, 12 sank with passengers, 12 landed on active raids and five unloaded without an active raid. Against shore defence alone, 34 of 38 loaded parties landed on active raids.

Across all 72 games, 114 musters led to 99 loaded crossings. Of these, 63 landed on active raids, 23 sank carrying troops, 12 unloaded without a confirmed active raiding party and one was still unresolved. The observer follows passenger IDs. A hit is a positive structural attack reported after landing, not a confirmed hall hit or a count of all combat. The observer checks actual cargo when unloading and sinking occur on the same tick. This corrected two initially misclassified crossings.

Every one of 45 lost rival warships was replaced exactly 17 seconds later. The recorded treasury checks balanced for every game. This suggests a predictable rebuilding decision. It does not show whether a different landing route would have succeeded.

## Recommended next tests

1. Give the queen a market fallback for a paid replacement when Grain delivery stops. Prioritise a grain gatherer and check the four stalled matches again without changing income or prices.
2. After an intercepted landing, reassess visible defenders and compare a different shore or a coordinated land push against immediate replacement. Measure damage ashore and cost per successful landing.
3. Investigate the 33 full-garrison timeouts, including capital captures with surviving outposts. Test siege targeting and outpost discovery separately before changing combat stats.

These trials cover three placements, one map, a fixed player court and scripted decisions. They cannot establish general win rates or replace human competitive play.

## Reproduction

Run `bun tools/competitive.ts` and then `node tools/competitive-report.mjs`. The latter checks all 72 records and writes `output/competitive/1500/matches.csv`. Times are in simulation seconds. Zero first-event times indicate an event never observed. The per-game JSON contains setup, initial balances, orders, minute samples, losses, hulls, passenger IDs, accounts and outcome. The local base revision was `06c0534` with uncommitted changes. Each file includes the full revision and a tracked source diff hash. Concurrent UI edits changed that hash between batches.

For one case run `bun tools/competitive.ts 981 0 1500 raid`. Append `verify` to rerun deterministically against a retained case and compare commands, snapshots, accounting and outcome without overwriting the record.
