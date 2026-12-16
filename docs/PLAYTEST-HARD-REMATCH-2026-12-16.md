# Hard rematch · 16 December 2026

**61 queen wins, five player wins and six unresolved at 25 minutes.** The [first run](PLAYTEST-HARD-2026-12-16.md) produced 13, 17 and 42 respectively. Of the original 42 timeouts, 38 became queen wins. Two previous player wins became timeouts.

All 72 recorded starting values and setups matched the previous records. The same Egyptian player script faced four Hard courts on Blossom Sound, seeds 73, 981 and 2027, placement 2, default personality and six strategies. Orders respond to game state. Both early groups launched in all 24 two-raid games. Halls used ordinary game values and capture rules. No protected halls, injected income, free replacements, discounts or combat bonuses were used. All times are simulated at 20 ticks per second.

| Opponent | Previous queen wins | New queen wins | Player wins | Unresolved |
|---|---:|---:|---:|---:|
| Vikings | 3 | 15 | 2 | 1 |
| Egypt | 1 | 16 | 1 | 1 |
| Japan | 5 | 16 | 0 | 2 |
| Mexicana | 4 | 14 | 2 | 2 |

## Recovering from raids

Gatherers can retreat briefly from visible attackers, keeping their cargo. The court prioritises grain gatherers and can fund hires by selling 20 Timber or Ore for 10 Gold and buying 12 Grain for 10 Gold. Each hire costs 25 Grain and takes the ordinary training time. In the 24 two-raid games, worker losses before minute 15 fell from 92 to 83. Replacements by then changed from 68 to 62. Earlier wins shorten the observation window.

| Previously stalled case | Grain purchased | Lost / replaced by 15 min | Workers at 15 min | Result |
|---|---:|---:|---:|---|
| Vikings 2027, raids | 108 | 15 / 8 | 0 | Player win |
| Vikings 2027, raids and fleet | 108 | 11 / 4 | 0 | Player win |
| Egypt 981, raids and fleet | 60 | 10 / 10 | 10 | Queen win |
| Mexicana 2027, raids and fleet | 168 | 17 / 10 | 0 | Player win |

Egypt launched a warship at 714 seconds and won at 924 seconds. The other three exhausted their buying power. Each had three Gold, fewer than 25 Grain and less than one sale lot of either material. Two additional single-raid games also ended in worker wipes. All five player wins followed those collapses. Protecting newly hired gatherers remains a weakness.

## Naval response

After a loss the queen postpones orders, avoids the last danger area, checks visible ships and seeks an escort after repeated losses. Of 37 lost warships, 36 had a subsequent launch before cutoff. Pairing losses with later launches once each gave delays of 40–81 seconds, previously 17 seconds every time. This measures fleet replenishment, including possible escort orders.

| Full garrison with defensive fleet | Previous | Rematch |
|---|---:|---:|
| Loaded crossings | 29 | 31 |
| Sunk with passengers | 12 | 10 |
| Active landings | 12 | 18 |
| Landing parties damaging structures | 5 | 13 |
| Other unloads | 5 | 3 |

Across all 72 games, 76 loaded crossings produced 57 active landings, 11 losses with passengers and eight other unloads. Forty parties damaged a structure, up from 38. A structural hit can be on any building. On 981 against the Viking fleet the first crossing sank, the next two landed and one hit a structure. Land attacks still mattered. The queens won 31 games without an active landing.

## Full garrisons and late games

Hard queens can queue the next purchase when a producer becomes free after the second age advance. They retain normal training times, housing, costs and technology requirements. They budget for ranged troops and siege units, gather a larger force, keep large assaults together and recall survivors when an attack expires. In the 48 full-garrison games they went from zero hall hits to damaging and defeating the player in 39. In the other 24 they won 22, up from 13.

The six 25-minute timeouts were rerun separately to 40 minutes. Orders and minute samples matched through the original cutoff in every case. Five queens won between 26:27 and 39:09. Mexicana on seed 73 against two raids without fleet defence was still playing at minute 40. A further rerun matched through minute 40 and ended in a Mexicana win at 41:14. All six eventually finished, giving 67 queen wins and five player wins. These extensions are excluded from the tables.

## Verification and limits

Both stock and cargo accounts reconciled in every run. The report checked 569 worker purchases at 25 Grain each, 102 warship orders at 65 Timber and 20 Ore each including unfinished orders, and the market exchange totals. This checks recorded spending and conservation. It cannot prove parity for every possible game action.

Run `bun tools/competitive.ts` then `BASELINE_DIR=output/competitive node tools/competitive-report.mjs` with the original local records. Omit the environment variable for a standalone report. The output is `output/competitive-rematch/1500/matches.csv` with adjacent per-game JSON. The CSV uses the player's perspective, so defeat means a queen win. All 72 tracked source diff hashes begin with `fd08f165`. The two deterministic checks used `bun tools/competitive.ts 981 0 1500 fleet verify` and `bun tools/competitive.ts 981 1 1500 both verify`. Extended games use the same commands with the relevant seed, court, 2400 or 3600 seconds and strategy, without the verify argument.

This tests one scripted player, one map and three seeds. The changes were tested together. The results cannot isolate the effect of each change or establish a human win rate. The next balance check should rotate player courts and include early defensive walls, siege and a mobile reserve before increasing Hard pressure further.
