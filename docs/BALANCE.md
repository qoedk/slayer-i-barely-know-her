# Frostholm balance notes

## Phase 3 on integrated main

**29 December 2026. Player trial still open.** Use the [two Canopy starts](BETA_TEST.md#return-to-the-canopy). Record whether the warning helped before giving hints. The player confirmed that Hard on `050fa9f` felt like a good challenge. The tests below preserve the earlier assault schedule on that opening and change the time available to defend the Hall.

**Controls.** The alert centres the camera. Troops retain their orders. Its hover text and accessible description now name the defence command for the selected court when an order is available and the alert locates the Hall. A visible field target only gets the camera explanation. The warning button can be reached by keyboard and works while muted.

**What was checked.** A Hard Amazon game saved immediately after taking the level II damage budget resumed at 960 HP. With the attackers removed to prevent another hit, the attack alert expired and the double volley message stayed. Enter stopped tracking a selected guard and centred the Hall. The guard held its original post until **Defend Bronze arena** sent it to the door. Checked the order names across all 20 courts. The [side-by-side warning review](art/capital/hall-hints.jpg) shows the prior build on top and the preview below. Incoming, hit and half-health labels and bounds match at 1280 × 720. The additional hint is in the button’s title and description. No court models changed.

**Replay evidence.** The [84 controlled fights](release/capital-defence-563ad91.csv) and [six duels](release/capital-raids-563ad91.csv) matched the earlier results below. These tables compare `2d145d8` with `563ad91` before the text hint. Both clocks count 20 ticks per second. In the first table, only `delay_s` is in seconds. A blank order tick means the reserve was absent or the fight had ended before its turn. A blank combat tick means the reserve never engaged. Positions marked `inside` and `outside` use the starting stance. In the second table, the space-separated lists give dispatch ticks and sizes in order. Hard repeated all 270 command ticks through the original defeat and all six parties, including member IDs. The responsive script issued five further batches during the extra 19.90 seconds. They did not change the result.

## 28 December 2026 · More time to defend the capital

**Starting point.** The player’s 10:32 [Medium game on the public beta](PUBLIC_HANDOFF.md) exposed two separate problems. The warning competed with other news, then the starting Hall lost all 1,920 HP in 20.45 seconds. The final warning preceded the first hit by 36.25 seconds. The nearest surviving tower was about 39 units away. No siege weapon hit the Hall. Keep that human observation separate from these new simulations.

### Hard on the same public opening

The second player trial on `050fa9f` stayed on Hard from the start. The Amazons won against Axiom in **56:26** on seed 2027, The Midnight Canopy, They Came to Slay. The player enjoyed the challenge. This is a useful reason to protect Hard’s pressure. The earlier Medium defeat and this win involve different decisions and Hall levels. They cannot establish a win rate or a difficulty inversion.

At 18:00 no player troops were in the field. The level II Hall lost 1,182 HP during one breach. Eleven archers, three guards and two seers produced 4,352 incoming damage. The Hall dropped below half health and ended the breach with 738 HP. It stayed there to victory. The player rebuilt and captured all four outposts and the rival capital. All 67 player structures lost were walls or towers.

Applying the original 80 damage limit to each simulation second reproduced all 132 recorded before and after values. The same incoming hits under the revised 40 limit would leave 1,300 HP. Double volleys would never begin during that sequence. A fresh game can have different casualties, target choices and retreats. Treat this as a check of the budget alone. The older match was played during other work on the same machine and cannot establish a clean performance baseline. Keep raw exports and the detailed player review private.

### What changes in play

- **Home.** All attackers share a budget of 48, 40 or 32 damage per simulation second, down from 96, 80 or 64. That gives a full 1,920 HP Hall 40, 48 or 60 one-second budgets. An attack can begin partway through a second. Individual hits, lost attackers and the return fire matter. At 960 HP or below the Hall fires twice. Additional Great Halls still start at 960 HP and take ordinary building damage.
- **Other capitals.** Clear the buildings and hold the door continuously with ground troops for 20 seconds. Previously the principal rival needed 12 seconds and an ally or independent court needed five. A founded outpost still needs five. A break, competing sides or a rebuilt annex interrupts the hold. Switching owners cannot carry over the previous side’s progress. The Hall bar represents the time held. Increasing its displayed maximum alone would have changed nothing. Crown victory and the story field timers are separate.
- **Medium in They Came to Slay.** The main rival’s first overland party against the player has a ceiling of five. Above five the new ceiling is the largest Medium party actually launched plus two. A large reserve can no longer override this. A failed muster, landing or operation against another court cannot raise it. Outpost forces can still arrive separately. Hard keeps its existing army sizes.
- **Rival follow-through.** A surviving Medium or Hard invasion still hitting the home Hall can continue for up to 20 extra seconds beyond its 90-second limit. Both a recent hit and a member striking the doorway within three seconds are required. Stale contact, heavy losses and threats at home can still end a push. No new income, free units or hidden difficulty change.
- **Saves.** New envelopes carry `homeLimit` and `capitalHold`. The loader keeps HP, the proportion of this second’s damage already used and the uninterrupted fraction held at each door. It rounds in the defender’s favour. The old 480 HP conversion is retained. `war.homeHit` records actual damage. `war.largestRaid` records the largest Medium dispatch. Old games can only estimate the latter from the earlier wave curve and the party already in the field. After loading, only actual launches raise the record.

### Can the player see the danger?

[Before and after](art/capital/warnings.jpg) · [Amazons at normal zoom](art/capital/canopy.jpg) · [Muted, 1024 × 576](art/capital/muted.jpg) · [A later raid at half health](art/capital/later-raid.jpg)

Read the top row first, then the bottom. The columns show a warning, a hit and half health, using the same Amazon opening on the rival checkpoint and the new build. Before, only the number changed at the first hit. The new button below Royal Court turns red and says **Hall under attack**. It takes priority for six game seconds after the last damage. A separate live announcement carries the status without reading out every HP change. After six seconds of quiet the next raid can be located even if the Hall remains below half health. **Show target** follows a currently visible objective. **Show Hall** is the fallback under fog and during an invasion. The camera moves without issuing a command. Use **Defend Bronze arena** to send selected Amazon troops. The order follows the court, such as **Defend Seat of Power** for Axiom or **Defend hall** for the Vikings.

The Chrome fixture supplies a known operation and damage, allows an actual construction completion and adds routine news. It checks click, Enter, sound on and muted, selected worker, camera position, expiry and overlap at 1024 × 576, 1280 × 720 and 1920 × 1080. The comparison uses the older local build displaying `5e4f7a9` and the integrated production preview. It measures the interface separately from human reaction time.

### What the same attackers could do

The Midnight Canopy, seed 2027, Amazons against Axiom. Six guards, five archers and three seers start at the door. In the siege control, two catapults replace two archers. In the covered case, one tier III tower is on the closest legal tower plot, 11.51 units from the door. It has range 12 and must actually fire. These isolated formations measure the fight after contact. No claim about affording that army or tower follows from this setup.

| Hall | Exposed, old → new | With siege, old → new | With tower, old → new |
| --- | --- | --- | --- |
| I | 19.80 → 39.60 s | 19.50 → 39.60 s | 19.95 → 39.60 s |
| II | 23.40 → 47.25 s | 23.40 → 47.25 s | 24.00 s → held with 11 HP |
| III | 29.70 → 59.40 s | 29.70 → 59.85 s | 30.45 s → held with 582 HP |

Times run from the first HP loss to defeat. In the two holds all 14 attackers died. Testing 75% and 62.5% of the old caps in isolation gave an exposed level I Hall 26.10 and 31.50 seconds. Only the half-rate trial let the covered level II Hall survive. These are tuning choices for playtesting.

### How late could help arrive?

The same 14 attackers face a level I Hall. There is no tower. Four guards and eight archers are already available. The tool issues the same march to the door as **Defend Bronze arena**. The first run posts the reserve around the legal tower plot. The others use the walkway inside the port. Both use the normal pathfinder. Test the order at 0, 5, 10, 15–20, 25, 30 and 35–39 whole seconds after damage begins. Do not count orders after defeat.

| Position and stance | Earlier game | Revised game |
| --- | --- | --- |
| Outside, immediate order | Fell before contact | Fell before contact |
| Inside, Stand your ground | 0 of 8 held | 0 of 16 held |
| Inside, Attack-move | 7 of 8 held, latest at 19 s | 14 of 16 held, latest at 38 s |

The closest legal tower site can shoot across the gap. A soldier must walk round through the land gate. An immediate order inside brought the first combat with the reserve in 0.90 seconds. **Stand your ground** sends soldiers through the fight to their new posts. **Attack-move** lets them engage en route. At 38 seconds on the revised build the Hall survived with 96 HP and seven reinforcements. At 39 seconds it fell. Even the immediate Attack-move failed in both versions. The attackers were then at full strength. The results depend on formation, return fire and timing. Send help as soon as the situation calls for it. The game never changes stance automatically.

### How soon the waves arrive

These are new duels on seed 2027, terrain 4, placement 2, waterfront 1, normal speed, personality 0, player 14 and rival 19. Start on the chosen difficulty in They Came to Slay. The `walls` script plays the first game. Replay submits those exact queued orders by tick and goes idle when the original ends. Responsive runs keep choosing orders throughout. The old game uses `2d145d8`, with the same rival as `02831a0`. The player’s actual orders cannot be recovered from the public log.

| Difficulty and orders | Fighters at dispatch | Last dispatch | Within 12 units | First damage | Half health | Defeat |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Medium, old | 5, 8, 12 | 384.55 | 435.30 | 441.10 | 455.70 | 469.75 |
| Medium, saved orders | 5, 7, 9, 11, 9, 13 | 813.60 | 831.00 | 851.60 | 871.35 | 891.30 |
| Medium, responsive | 5, 7, 9, 11, 13, 15, 17, 19, 20 | 1167.00 | 1216.55 | 1221.45 | 1241.05 | 1261.10 |
| Hard, old | 4, 9, 15, 16, 16, 28 | 499.00 | 536.85 | 541.40 | 551.20 | 561.20 |
| Hard, saved or responsive | 4, 9, 15, 16, 16, 28 | 499.00 | 536.85 | 541.40 | 561.10 | 581.10 |

Times are game seconds, sampled immediately after each 20 Hz step. The map can show the objective while troops are gathering. Dispatch marks when they set out and trigger the raid event. First dispatch and first combat contact were unchanged at 149.95 and 176.90 on Medium, 165.05 and 166.45 on Hard. Neither is the final approach to the Hall.

The same 232 Medium command ticks with **only** the damage caps changed still led to the first hit at 441.10. The player survived that assault and lost on a later wave at 764.35. The smaller parties delayed the breakthrough further. With a responsive player the game lasted 21:01.10. On Hard the first 270 command ticks replayed unchanged. The last party still arrived at the same time and won after 39.70 seconds of Hall damage instead of 19.80. All six duels finished inside the 1,400-second limit. A scripted defence cannot establish whether a person sees or likes the extra time.

### Mistbound Mount is a different test

The [Axiom versus Mali](RIVAL_BALANCE.md) strategic game uses seed 141162 and a different script. It switches from Easy to Hard at tick 32,492. The merged game before tuning reproduced the earlier switch at 52,506 ticks. The revised game ran for 52,721 ticks. The rival still broke through 23 towers. It finished at 43:56.05 instead of 43:45.30, razed 28 structures instead of 27 and lost the same 12 scouts. Scout spending remained 3% of Grain. The first three rival promotions completed at 233.05, 730.05 and 1924.05 seconds on both builds. A longer Hall defence did not undo the economy correction in this game.

Plain and recorded summaries matched on both builds. The revised recording accounted for every decision tick, 1,871 retained events with zero omitted, 88 samples, 17 main dispatches, four outposts, 61 completed studies and the change to Hard. The Grain samples and ledger agreed. The older recording contained 1,865 events with zero omitted.

### Repeat locally

Use [capital trials](../tools/capital-trials.ts) unchanged in an archived copy of the baseline and in current main. Save the original JSON to a private result folder before replaying. The commands below assume `$results` is a fresh, writable absolute path. Run one job at a time.

```sh
# Archived baseline
bun tools/capital-trials.ts defence
bun tools/capital-trials.ts relief
bun tools/capital-trials.ts medium > "$results/medium.json"
bun tools/capital-trials.ts hard > "$results/hard.json"

# Integrated main
bun tools/capital-trials.ts defence
bun tools/capital-trials.ts relief
bun tools/capital-trials.ts medium "$results/medium.json"
bun tools/capital-trials.ts hard "$results/hard.json"
bun tools/capital-trials.ts medium
bun tools/capital-trials.ts hard
bun tools/fortified-trials.ts switch
bun tools/fortified-trials.ts switch --play-log > "$results/switch.json"
```

Record whether the warning changed a decision, the actual route, local tower range, response order, first loss of HP and the outcome. Keep build, difficulty, seed, both courts and orders together. Keep personal reports outside the repository. See [the remaining field checks](CONSOLIDATED_PLAN.md).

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
