# Frostholm balance notes

## 15 December 2026 · Great Hall last stand

[Play the release](https://qoedk.github.io/slayer-i-barely-know-her/) · [Gameplay commit b744548](https://github.com/qoedk/slayer-i-barely-know-her/commit/b744548e4988d3e91e806364e5fe401bc3a8eadd) · [Pages run](https://github.com/qoedk/slayer-i-barely-know-her/actions/runs/49619871473)

The [opening research](DIFFICULTY_RESEARCH.md) and [72 baseline games](LONG_MATCH_RESEARCH.md)
identified two problems. A breached hall often fell in 3–6 seconds, and surviving rivals spent only
21% of their incoming stock changes in minutes 15–20. We changed hall defence and late reinforcement
timing together. Gathering, grants, prices, age timers and standard study durations stayed the same.

| Released change | Rule |
|---|---|
| Starting Great Hall or Palace | 1,920 HP, previously 480. All attackers share a limit of 96, 80 or 64 damage per simulation second at levels I, II or III. |
| Return fire | Both main halls fire once damaged even at level I. At half health they fire twice. The home HUD announces Last stand. |
| Other halls | Additional player Great Halls start at 960 HP. The rival main hall takes 12 uninterrupted seconds to occupy after its other buildings fall. Outposts still take five. |
| Reinforcements | In Legend after contact, rivals retaining 300 grain, 200 timber and 80 ore wait 16/14/13 seconds on Easy/Medium/Hard after completing a recruit. Below any threshold they wait 16 seconds. |
| Existing saves | Loading a legacy save scales remaining home HP proportionally. New saves record the maximum and damage already taken in the current second. |

### Results

Replayed the 24 [Recovery duels](LONG_MATCH_RESEARCH.md) on seed 981 with the fortified hall, longer
occupation and funded Legend recruitment. Each difficulty covered both maps and all four player/rival
pairings. The script starts attacking at 20 minutes and stops at 30. The results describe that opening.

| Difficulty | Player wins | Defeats | Unresolved | Main rival recruits in minutes 15–20, for survivors |
|---|---:|---:|---:|---|
| Miss Congeniality | 6 | 1 | 1 | 11–14 across 8 games |
| Petty LaBelle | 6 | 2 | 0 | 15–16 across 7 games |
| Mother of All Bitches | 2 | 6 | 0 | 15–17 across 2 games |

Twelve home halls took damage. Three recovered enough ground to win, with 226, 572 and 1,890 HP left.
Among the nine defeats, elapsed time from first hall damage to collapse ranged from about 37 to 215
seconds, median 150. The previous seven defeats took about 3–6 seconds. These intervals include gaps
between raids. A fresh hall requires at least 20, 24 or 30 simulation-second damage windows at levels
I, II or III. The first window can be partial.

Compared with the baseline, player wins went from 15 to 14, defeats from seven to nine and
unfinished games from two to one. Two previous losses became wins and four previous wins became
losses. One timeout became a win. The clearest comeback was Vikings against Egypt on the Coast
on Medium. An earlier loss at 17:10 became a win at 29:56 with 226 HP left.

[Baseline observations](LONG_MATCH_SAMPLES.csv) contain 369 rows and [release observations](HALL_REPLAY_SAMPLES.csv)
contain 146. Filter the baseline to Recovery, then match by seed, map, player, rival and difficulty.
Use the final non-playing row for outcomes. For recruitment, subtract rival_reinforcements at
900 seconds from the value at 1,200 seconds for games reaching both. Counts cover the main settlement.

### What remains open

Only two Hard games reached minute 20 in this replay. The increased recruitment counts are promising,
but the surviving games differ between runs. Check more seeds and earlier counterattacks. Measure the
time from the final sustained attack as well as first damage. Watch for a long wait after workers and
production buildings are gone. Easy and Medium each yielded six wins. Test their first economic
disruption against both cultures before changing gathering or research.

## Earlier benchmarks

Run `bun tools/balance.ts` to compare three openings against the three active rival settings over six minutes of game time. The opening orders, map, resource quantities and simulation clock are fixed. Every troop, technology and structure has a resource cost. Difficulty changes the timing, composition and priorities of Hilda's orders. Unbothered is the default for players who want to explore without raids.

| Rival | First raid when ready | Maximum party | Post expedition interval |
|---|---:|---:|---:|
| Miss Congeniality, Easy | 180 s | 2 | 160 s |
| Petty LaBelle, Medium | 125 s | 3 | 100 s |
| Mother of All Bitches, Hard | 85 s | 4 | 60 s |

## Hilda's war council (December 2026)

On any raiding temper Hilda now plays a longer game. Her army cap starts at 6, 8 or 10 and grows by 0.6, 0.9 or 1.3
a minute up to 16, 26 or 36. She hires harvesters up to 4, 6 or 8 for 40 Grain each, one a minute. Medium and Hard
get 2 or 3 Grain and Timber a second and a little ore. Waves need at least 3, 5 or 7 ready raiders, commit 70% of the
ready army while keeping two at home, muster for up to 20 seconds outside the gate, grow by 1, 1 or 2 each wave and
fall back below 35% strength. A new wave may gather 90 seconds after the last set out. She founds an outpost after
12, 9 or 6 minutes for 120 Grain, 180 Timber and 40 Ore. In a ten-minute Hard test with no opposition she reached
22 troops, 8 harvesters and an outpost by minute seven.

`bun tools/balance.ts` after the change: an opening with no troops still loses its hall on every temper, as before
(243, 198 and 179 seconds). The garrison opening holds on Easy and Medium and now falls on Hard at 318 seconds. The
early rush no longer wins on Easy or Medium inside six minutes; it holds instead, and on Hard it falls at 337
seconds rather than 230. Raise `waveBase` or `armyGrowth` in `warlord` to tune this.

## Play log

From 14 December 2026, every match records a play log in the browser. The pause menu summarises it and downloads all
stored matches. `bun tools/playlog.ts` pools a download: hits and seconds needed to raze each kind of building on
either side, troop losses by type and lifetime, villager losses and idle time. Use these logs, not scripted
openings alone, to judge what is too easy.

The first change from play feedback: three volleys razed a house. Buildings now start at 150 health and gain 75 per
level, up from 54 and 28. Rival camp buildings rise from 90 to 180. Walls take 260 and gates 320. Guards now answer
anyone who strikes them or their buildings, so the scripted 8-unit assault needs veterans or more troops.

## December 2026 checks

Hilda leaves at least one available defender at home. In six-minute duels her first hits against the undefended economy came at 225, 169 and 129 seconds respectively. The same 140-second rush won on Easy and Hard and lost on Medium. Hard still leaves an opening between raids.

Run `bun tools/teams.ts` for 45 scripted 2v2 matches. Each starts with normal stock and issues player orders on seeds 981, 42 and 317. The five plans rush, fortify, defend, hold a reserve or build a second Barracks. The 30-minute cap belongs to the test harness. The actual game is untimed.

| Difficulty | Wins | Losses | Defensive holds | Unfinished attacks |
|---|---:|---:|---:|---:|
| Miss Congeniality | 12 | 0 | 3 | 0 |
| Petty LaBelle | 6 | 2 | 3 | 4 |
| Mother of All Bitches | 3 | 8 | 2 | 2 |

The second Barracks plan won all three Hard games. The ally survived every match. Further work should test whether the opponent can recognise an exposed ally, whether one production strategy dominates, and how the two smaller economies can scale past their current unit caps. These counts describe the scripts, not human win probabilities.

Run `node tools/team-browser.mjs` with Vite serving port 5187. Chrome uses 1280 × 720, advances the actual simulation between three on-screen samples, and records 48 frame intervals per sample. The fortified Medium game on seed 981 finished at 8m 50s with two friendly halls standing. The final run submitted 1.82 to 1.97 million triangles per frame. Median frame times varied between 16.7 and 33.4 ms across runs. Different camera locations, armies and host load limit direct comparisons. Shadows, antialiasing and model detail are unchanged.

The separate stress fixture adds 180 guards to the player side. The final 6,000 simulation ticks took 465 ms locally, excluding rendering. This does not cover four full armies. Safari and long interactive matches remain open.

## Earlier release history

Game build `ed53128` served by GitHub Pages. The local browser suite covered the wardrobe, selection, movement, camera, Shift orders, gathering, construction, scouting, post capture, recruitment, battle, boats, upgrades, demolition and match controls. All seven scenarios passed. The final verification passed type checking, lint, 34 simulation tests and the production build.

The live Chrome pass used a fresh browser profile and a simulated save made during the last five seconds of an actual siege. It covered the four rival settings, regional map, tower menu, name preference, save and load, Legend army and fleet restoration, victory after 11 structures fell, banishment, training at Frostholm and building a mine. The defeat screen was triggered by setting the home hall to zero. Restart kept the manual save. The simulation suite separately covers losing the hall to raiders.

| Priority | Finding | Action |
|---|---|---|
| Red | No play blocker or save loss found in the covered cases | None open |
| Amber | Early rush beats all active levels | Track the garrison reserve and human openings |
| Amber | Three.js bundle exceeds Vite's 500 kB warning threshold | Profile first load and larger battles before increasing unit caps |
| Test issue, fixed | The northern mine click was above the viewport at the hall zoom | Use the Frostholm district button before placing the mine |

This pass covers desktop Chrome. Safari, mobile, very long saves and large unit stress tests remain unmeasured.
