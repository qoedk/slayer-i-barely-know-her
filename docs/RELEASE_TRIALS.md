# Rival difficulty trials

See also the [28 December follow-up](AFTER_RAIDS.md) with the recorded Blossom Sound orders, the Hoarder rematch, matched court swaps and controlled worker losses. The results here preserve the earlier builds.

## What to take into the beta

Keep Stand Ground as the player’s starting stance. The [latest main duels](#stand-ground-at-the-start) finished with **20 Medium wins out of 36 completed raids** and **16 out of 39 completed strategic games** for the rival. Hard won 37 of 40 and 21 of 37 respectively. Four raids and four strategic games were still open after an hour. All 60 crown games finished. Difficulty separated the main duel results more clearly than the crown and held-out results.

The starting stance matters to these numbers. [Switching the same player script to Attack-move](#other-starts-and-the-stance-control) changed 105 of 336 outcomes across all formats. Keep a note of orders and stance changes during the [eight player sessions](BETA_TEST.md). The trial cannot isolate a 20% gain in Medium’s strength from changes to the way the scripted player moves. Ask people what they noticed, which response they tried and whether another attempt felt winnable.

The last complete replay was on `4186fbc`. The simulation and save reader are unchanged through the 20-queen build `24d0dee`. The later [outpost experiments](#eight-duels-at-the-one-hour-limit) alter only the test player’s orders. They leave the original outcomes intact.

## What the rates mean

A win here is a **loss for the scripted player**. A completed game includes a draw. The other denominator is every start, including a match still running at the cutoff. The scripted player issues ordinary orders once per game second. The order policy stays fixed, so actions can vary when a sighting, stock balance or opponent changes. The trials describe specific matchups. They do not measure human win rates.

Duel seeds 73, 981 and 2027 use terrain IDs 3, 6 and 5 respectively. Their openings are siege, combined fleet and walled defence. Each court plays both its next neighbour and itself, giving 40 starts per ruleset and difficulty. Each simulation continues to a result or 60 game minutes. We also score the same runs at 25 and 40 minutes. There is no second count for the pilot sample. [Trial orders](../tools/competitive-player.ts) and [recorder](../tools/release-trials.ts) run locally, without player logs or network requests.

We compare the original build `1e8a294` against `b34fd14` for the older raid rules. The original checkout used a compatible recorder with the same scripted player. The integration also changed geography, so this comparison cannot attribute the difference to a single AI decision. The first strategic baseline is `b34fd14`. Its search cache change in `8197ceb` on the trial branch, shipped in `a92d9f9`, preserved 12,062 exact routes and the ordered trace for a 72,000-tick Hard walls case.

Each rate has a 95% Wilson interval. The paired change in percentage points uses 2,000 block bootstrap resamples with seed 20261227. Each starting court and its mirror stay together. For a seat reversal both directions stay in one block. The intervals describe variation among these test cases. With only three original seeds, the results depend strongly on the map and opening. A relative improvement of 20% is a calibration target for Medium and can come from very few additional wins.

## Primary results at 60 minutes

| Build | Battle | Level | Wins | Losses | Draws | Open | Completed | All starts |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1e8a294 | Raids | Medium | 7 | 32 | 0 | 1 | 17.9% | 17.5% |
| b34fd14 | Raids | Medium | 9 | 31 | 0 | 0 | 22.5% | 22.5% |
| 1e8a294 | Raids | Hard | 24 | 14 | 0 | 2 | 63.2% | 60.0% |
| b34fd14 | Raids | Hard | 34 | 6 | 0 | 0 | 85.0% | 85.0% |
| b34fd14 | Strategic | Medium | 5 | 34 | 0 | 1 | 12.8% | 12.5% |
| b34fd14 | Strategic | Hard | 15 | 21 | 0 | 4 | 41.7% | 37.5% |

Medium raids improved by 25.4% relative to the original build. The paired change interval spans a decline of 5.0 points to a gain of 14.3 points. The historical 288-start Hard rotation had a different map set, roster and time limit, so we report the contemporary comparison separately.

## Isolating decisions

- **Hold out for a bigger attack.** On Medium, wait for five available fighters after reserves before attempting a strategic siege or invasion. This produced four wins in 38 completed starts with two open. Rejected.
- **After a breach.** Try one further objective in sight when the same strategic party has at least three quarters of its original members. Require an attainable target, a favourable local comparison and a safe home. Keep the original deadline, losses and reserve. Medium won seven of 39 completed starts, with one open. This is a relative increase of 40%, but the paired interval runs from −9.7 to +21.1 points. A previously unresolved Arctic mirror ended and a new Andes defence case ran to the cutoff. There were 368 main attacks compared with 366, plus 140 local follow-ups. On Hard the same rule changed 15 wins in 36 completed games to 17 in 39. Four games ran to the limit before the change and one after. One repeated siege on the walls map targeted successive buildings going up on the same plot. A local follow-up lets survivors use the opening without an extra purchase, a longer attack or hidden information.
- **Preserve the first age advance.** In the Hard Egypt mirror on seed 981, replacing scouts after contact consumed the grain needed for Banner. This rival needed a chariot for the first attack. The original lost without launching that attack. Reserving the age cost while the opening needs a locked unit allowed the rival to reach Banner at 271 seconds, attack at 289 and win at 437.6. The first scout, production rules and prices are unchanged. Test other courts and seeds separately.

## Secondary samples

The initial held-out seeds are 229 and 823 with raiding and escorted openings. The additional rotation uses 2189, 1337, 1447, 1889 and 4761 on terrain IDs 0, 2, 7, 1 and 8. Adjacent pairs swap sides across all 20 courts. These seeds and assignments were fixed before starting that rotation. These are independent of the primary three-seed comparison.

| Strategic set at 60 minutes | Difficulty | Before, wins / finished | After, wins / finished | Open before → after |
| --- | --- | ---: | ---: | ---: |
| 229 and 823, opposite seats | Medium | 0 / 4 | 1 / 4 | 0 → 0 |
| 229 and 823, opposite seats | Hard | 1 / 4 | 1 / 4 | 0 → 0 |
| Five more maps, 20 courts | Medium | 1 / 16 | 1 / 18 | 4 → 2 |
| Five more maps, 20 courts | Hard | 5 / 18 | 6 / 20 | 2 → 0 |

The first pair used the local follow-up. We separately replayed the two Hard openings affected by the age reserve. They had the same outcomes. The five-map comparison included both changes. On that set Medium won the same number of games and finished two more. Its completed rate fell from 6.25% to 5.56%, with a paired difference interval of −18.0 to +16.7 points. Hard rose from 27.8% to 30.0% with an interval of −14.4 to +19.4 points. The reason to keep the change is progress in repeated sieges. The extra maps do not establish a 20% gain in Medium strength.

Compare [Hard after a breach](release/hard-breach.csv), [the two affected Egypt starts](release/budget-egypt.csv), [the first holdouts](release/reference-holdout.csv), [the same starts after the follow-up](release/breach-holdout.csv), [the age reserve replays](release/budget-egypt-holdout.csv), [the rotation before](release/rotation-control.csv) and [the rotation after](release/rotation.csv).

## Crown contests

The scout script makes ordinary orders once per second, first towards a public stand, then to a visible crown and back to the home stand. It can pay for a replacement. The other units follow the opening policy. A free-for-all defeat can mean either opponent scored. Each row below repeats the same 36 starts on a different revision. They cover Duel, free-for-all and teams, three openings, both seats and both difficulties. They are paired replays, not independent samples of people.

| Revision | Player wins | Player defeats | Open at 60 min | Scored | Thefts | Drops | Returns | Lost scouts | Replacements |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Initial AI](release/first-crowns.csv) · 8197ceb | 19 | 8 | 9 | 27 | 124 | 94 | 94 | 773 | 733 |
| [Committed searches](release/redirect-crowns.csv) · f0f6136 | 19 | 11 | 6 | 30 | 131 | 98 | 98 | 870 | 829 |
| [Reachable work sites](release/gate-crowns.csv) · 5b44e0b | 21 | 12 | 3 | 33 | 106 | 71 | 71 | 754 | 716 |
| [Escorts and walls](release/escort-crowns.csv) · 76171e0 | 20 | 15 | 1 | 35 | 109 | 72 | 72 | 607 | 566 |
| [Quay gate](release/quay-crowns.csv) · d8c01d6 | 20 | 16 | 0 | 36 | 109 | 71 | 71 | 423 | 383 |
| [Obstructed roads](release/road-crowns.csv) · e5bb0e9 | 20 | 16 | 0 | 36 | 109 | 71 | 71 | 420 | 377 |
| [Remembered sentries](release/watch-crowns.csv) · 3932a0e | 19 | 17 | 0 | 36 | 102 | 63 | 63 | 215 | 175 |

Every completed match in these sets ended by scoring. The counts for thefts, drops, returns, dead scouts and replacements include every court in every game, including unfinished ones. A drop followed by a recovery in the same tick counts as both events. In the last set a rider waited on its stand for its own missing crown for a total of 205 ticks, or 10.25 seconds across these matches. The simultaneous return and draw cases have separate tests in [the Crown rules suite](../tests/crowns.test.ts). Do not use the once-per-second `blocked` field as a count of failed scores. It includes a rider travelling while its own crown is missing.

The linked side ledgers use one row per court. Divide the recorded ticks by 20 for seconds. The recovery list measures the delay from losing the scout to fielding another. Scout and carrier counts include transport passengers. The stand counter excludes passengers. Look up economies at the cutoffs in the corresponding [first](release/first-contests.csv), [search](release/redirect-contests.csv), [gate](release/gate-contests.csv), [escort](release/escort-contests.csv), [quay](release/quay-contests.csv), [road](release/road-contests.csv) and [sentry](release/watch-contests.csv) observations.

The Japan versus Egypt duels on seed 981 illustrate why the causes matter. Workers could not reach a house pressed against the inside of a wall. The player reached the 17-bed limit and never replaced the first scout. Reaching the free edge through an open gate raised capacity to 22. Those duels finished at 256.05 and 438.05 seconds. In the seed 2027 walls opening the guard escort also needed to attack a blocking section. After that change both previously open duels scored. One free-for-all still lost 133 primary rival scouts within an hour. On that same opening the player’s internal wall covered the normal path from the quay to the meadow. Routing through a permitted gate freed the builders. The 36 games then all scored within 37 minutes. The median was 134.85 seconds. These timings are properties of the scripted openings.

The separate road fix handles a moving unit whose next waypoint is across the footprint of a rival building. It arose while comparing an optional change to the rival’s choice of stand. In the new path the carrier met a rival obelisk at (173, −66). A straight approach repeatedly collided with it. An initial reroute after every displacement also interfered with brushed corners and changed an unrelated opening. The final check only diverts a blocked path and keeps the requested destination. The same 36 starts finished, with two changes in finishing time. See [the carrier and player route tests](../tests/obstructed-road.test.ts).

### Checking a second route after a defended stand

Two rival scouts repeatedly chose the same guarded stand in the free-for-all. The final experiment lets a court keep one report of a stand it saw with more visible defenders than its escort. The current rider completes the journey. For the next 45 seconds a fresh search can try a different available crown. Seeing only hidden units, having only one target or losing sight during an existing approach gives no new order. The first experiment exposed the blocked obelisk and was set aside until both routes had been fixed. The two rows for e5bb0e9 and 3932a0e isolate the change after those fixes.

The slowest of the 36 games fell from 2,212.4 to 990.4 seconds. The median rose from 112.3 to 119.85. The primary rival lost 31 scouts in the Medium 2027 walls free-for-all before the change and one after. We repeated the comparison on 24 games on seeds 229 and 823. All 24 finished in both runs. Total scout losses fell from 71 to 60 across all courts. The player won 19 before and 20 after. The maximum remained 425.3 seconds. A change in one win is weak evidence of difficulty. The benefit in this sample was avoiding repeated losses at defended approaches.

See the [earlier](release/road-holdout-crowns.csv) and [later](release/watch-holdout-crowns.csv) side ledgers, with the corresponding [earlier](release/road-holdout-contests.csv) and [later](release/watch-holdout-contests.csv) economies.

## All changes through the crown route fix

The gameplay source of local rehearsal `3932a0e` matches published `0ad96fa`. This is the last full comparison before changing aircraft production. In the [160 duels](release/combined.csv), 157 finished. Three strategic openings with the walls script were still playing at one hour. All three kept full home health throughout. The matches were Arctic against Rus, Arctic against Arctic and Amazons against Amazons.

| Battle and difficulty | Rival wins | Player wins | Still open | Rival share of completed games, 95% interval | All starts | Paired change from b34fd14 in points, 95% interval |
| --- | ---: | ---: | ---: | --- | ---: | --- |
| Raids Medium | 8 | 32 | 0 | 20.0% (10.5–34.8%) | 20.0% | −2.5 (−12.5 to +5.0) |
| Raids Hard | 33 | 7 | 0 | 82.5% (68.1–91.3%) | 82.5% | −2.5 (−10.0 to +5.0) |
| Strategic Medium | 6 | 32 | 2 | 15.8% (7.4–30.4%) | 15.0% | +3.0 (−15.0 to +22.8) |
| Strategic Hard | 18 | 21 | 1 | 46.2% (31.6–61.4%) | 45.0% | +4.5 (−8.2 to +20.4) |

The strategic Medium estimate rose 23.2% relative to the integrated baseline and the raids estimate fell 11.1%. Against the older `1e8a294` raids baseline, Medium went from 7/39 to 8/40 (+11.4% relative). Each Medium result depends on very few games. The intervals include a decline. A general 20% gain remains unproven.

In the [two held-out openings in both seats](release/combined-holdout.csv), Medium won 2/4 raids and 0/4 strategic games. Hard won 4/4 and 1/4. The [five-map rotation](release/combined-rotation.csv) gave strategic Medium 1/20 and Hard 6/20. All finished. The [easier levels](release/difficulty.csv) gave the player 12 wins across three openings per level and ruleset. We observed no main-court attack on Peaceful. A human response panel is still needed before drawing conclusions about difficulty or deciding on another adjustment.

### Airfield comparison

With the Airfield change on `b8486d3`, [158 of 160 duels](release/airfield.csv) finished. In raids the rival won 9 of 40 Medium matches and 33 of 40 Hard matches. In strategic play each level had one unresolved match. Medium won 8 of 39 completed games (20.5%, Wilson 10.8–35.5%) and Hard won 18 of 39 (46.2%, 31.6–61.4%). The separate [40-game strategic rotation](release/airfield-rotation.csv) gave just one Medium and six Hard wins in 20 games per level, unchanged from the earlier rotation. These differences between openings limit what we can infer about difficulty for human players.

With the [two held-out openings in both seats](release/airfield-holdout.csv), Medium won 1/4 raids and 0/4 strategic. Hard won 4/4 raids and 1/4 strategic. All [12 easier matches](release/airfield-difficulty.csv) went to the scripted player. In [team and free-for-all play](release/airfield-formats.csv), all 24 team games finished and nine of 24 free-for-alls ran to the full hour. The script won 15 team games and six free-for-alls.

All 60 crown contests finished, including every team game and free-for-all. The rival won 9/18 Medium and 8/18 Hard on the main set, then 2/12 on each level in the held-out games. This offers little evidence of a difficulty gap for crown play. Compare [36 contests](release/airfield-contests.csv) with the [24 held-out contests](release/airfield-holdout-contests.csv) and inspect the [standard](release/airfield-crowns.csv) and [held-out](release/airfield-holdout-crowns.csv) rider histories.

### Defending villagers

After the tower and worker changes on `926d39c`, [158 of 160 duels](release/combat.csv) finished. The rival won 8 of 39 completed raids on Medium and 32 of 40 on Hard. In strategic play the corresponding results were 10 of 40 and 18 of 39. The strategic Medium difference from Airfields was +4.5 percentage points, with the paired 95% interval spanning −10.0 to +16.7 points. The held stance still defaulted to Attack-move in this sample.

The [strategic rotation](release/combat-rotation.csv) saw 0/20 Medium and 5/20 Hard wins. All [12 Peaceful and Easy matches](release/combat-difficulty.csv) went to the player. The [held-out cases](release/combat-holdout.csv) kept the same four results by difficulty and ruleset as the Airfield build. In the [48 other games](release/combat-formats.csv) all 24 team matches and 15 of 24 free-for-alls finished. The player won 13 team matches and six free-for-alls. The team win count fell by one in Medium raids and one in Hard strategic games compared with Airfields.

All 60 crown games finished. Across duels, teams and free-for-alls, the rival won 9/18 on Medium and 8/18 on Hard in the [main tests](release/combat-contests.csv), and 2/12 on both levels in the [held-out games](release/combat-holdout-contests.csv). See the [main](release/combat-crowns.csv) and [held-out](release/combat-holdout-crowns.csv) crown histories for carrier, interception and recovery details.

### Stand Ground at the start

The [same 160 duels](release/posted.csv) on `860289c` use the new player stance. The scripts continue to issue regular marches. A marching guard now follows the destination and then defends its post. It needs a direct assault or another stance to intercept a distant enemy en route. Rival policy, prices, health and attack values did not change in this step. This comparison therefore combines the change to how the player moves with the fixes to posted behaviour. It cannot measure independent rival improvements.

| Mode | Level | Rival wins | Player wins | Unresolved | Rival share of completed games, Wilson 95% | Paired change since 926d39c, points |
| --- | --- | ---: | ---: | ---: | --- | --- |
| Raids | Medium | 20 | 16 | 4 | 55.6% (39.6–70.5%) | +35.0 (+10.4 to +57.5) |
| Raids | Hard | 37 | 3 | 0 | 92.5% (80.1–97.4%) | +12.5 (0.0 to +27.5) |
| Strategic | Medium | 16 | 23 | 1 | 41.0% (27.1–56.6%) | +16.0 (−2.1 to +35.5) |
| Strategic | Hard | 21 | 16 | 3 | 56.8% (40.9–71.3%) | +10.6 (−8.9 to +28.0) |

The independent [rotation](release/posted-rotation.csv) also changed. Medium won 4/20 and Hard won 7/19 completed strategic games. The remaining Hard game ran to the cutoff. The size of the change depends on the opening. In playtesting, record the starting stance and whether the player switches.

#### Other starts and the stance control

All [12 easier duels](release/posted-difficulty.csv) went to the player. In [16 held-out duels](release/posted-holdout.csv) the rival won 2/4 Medium and 4/4 Hard raids, then 2/4 Medium and 1/4 Hard strategic games. These small sets use two openings in both seats. Difficulty did not separate the opponents consistently.

Of [48 other games](release/posted-formats.csv), 14/24 free-for-alls finished with six player wins and eight losses. Teams finished 22/24 with eight player wins and fourteen losses. All [36 main crown contests](release/posted-contests.csv) and [24 held-out contests](release/posted-holdout-contests.csv) finished. The rival won 10/18 on each level in the main set and 6/12 Medium against 4/12 Hard in the held-out set. The [main](release/posted-crowns.csv) and [held-out](release/posted-holdout-crowns.csv) rider logs distinguish racing, snatching, interception and return.

I also replayed [the ten unfinished free-for-alls](release/posted-occupations.csv) on the same revision. In four, the player had already taken the main hall and the replay stayed unchanged. In six an independent had taken it. Starting the same visible search after that loss of the hall, while preserving all orders through the capture, ended three games with a rival win. The other three remained open. A detour in the script can explain some of the long games. These ten alternate runs do not enter the win rates.

**How much of the change comes from the starting stance?** I replayed all 336 starts on `860289c` with a single Attack-move command through the War Table before any other orders. [Compare each game](release/stance-control.csv) with the same version on Stand Ground and with the previous version, `926d39c`.

- With Attack-move, all 336 results matched the earlier version. In 328, the recorded orders, objectives, snapshots, timing and outcome all matched after removing the initial toggle. This includes all 160 main duels.
- Two rotation games and six held-out games differed in timing. All eight used the escort script. A recall can now keep a siege unit moving past combat. This affects the replay even when the War Table stance matches.
- Switching only the starting stance on `860289c` changed the result category in 105/336 games, including 58/160 main duels. This counts unresolved games as a separate outcome. The scripted march does not adapt to every engagement. Keep the requested Stand Ground default. Ask testers when they chose a pursuit, a specific assault or a stance change before retuning the rival.

To repeat, use the matching simulation and a fresh directory per group. Collect `combat-<group>` with the earlier build, `posted-<group>` on Stand Ground and `active-<group>` on the same build with `--attack-move` last. Run `python3 tools/stance-comparison.py ../trials --csv ../stance-control.csv` in the checkout containing the tools. The comparison rejects missing pairs, a different time limit and an extra or late toggle.

**Direct pursuit replay.** I repeated all seven groups with the same 3,600-second limit on `4186fbc`. All 336 runs matched `860289c` on every recorded field apart from the build identifier, including the orders, objective changes and checkpoints. Use prefix `final-<group>` for this set and add `--replay final` to the comparison command above. The scripted player issues marches without the new explicit focus on a moving target. These replays check existing play. Separate targeted tests cover direct attacks on moving opponents, loss of vision, and marching after a fight in both graphics and simulation tests. The browser cases passed in Chromium, Firefox and WebKit and on the public site in Chrome.

#### Eight duels at the one-hour limit

Two seed 2027 sieges were still progressing. With the same player and orders, the [longer runs](release/posted-long.csv) matched all 1,424 and 1,246 earlier order batches, 239 and 269 recorded decisions and four samples per game. The rival took the hall at 3,653.10 seconds on Medium (Amazon mirror) and 3,703.50 on Hard (Arctic against Rus). Keep both as unresolved in the one-hour comparison.

All six seed 981 coastal games had a captured main hall and at least one defended outpost. Five ended with 4–13 grain. In the sixth, a guard reached the outpost repeatedly but the defence broke the hold before the required five seconds. I replayed [six continuations per game](release/posted-outposts.csv). Every scheduled order matched until the change. The trials used existing commands and only sightings available to the player.

| Player orders after taking the hall | Games finished by the hour |
| --- | ---: |
| Repeat the original script | 0/6 |
| Buy grain below 32, selling spare timber when necessary | 0/6 |
| Select Attack-move when the hall falls | 4/6 |
| Attack-move and market purchases | 4/6 |
| Keep Stand Ground and wait for ten fighters before marching on a known outpost | 4/6 |
| Wait for ten and select Attack-move | 4/6 |

Five distinct starts finished in at least one continuation. Gathering troops helped in the Woodland mirror where Attack-move alone failed. Against the Amazon outposts on Hard the small force still failed to win. These are deliberately selected losses of momentum, so the counts cannot be applied to random games. Keep the public default. For a defended outpost, gather an escort before marching, or choose Attack-move at the War Table so troops fight along the way. Take and hold the hall with land troops.

Reproduce with `bun tools/outpost-review.ts ../trials-posted/roster original` on the simulation revision used for the trials. Repeat with `market`, `move`, `both`, `gather` and `gather-move`. Use a separate output directory and 5400 seconds for the two longer strategic starts.

### The other formats before Airfields

The [48 other matches](release/formats.csv) gave 24 finished team games and 15 finished free-for-alls. Team wins for the scripted player were 6/6 and 3/6 in raids and 4/6 and 2/6 in strategic, in Medium then Hard order. The player won 6 of 15 finished free-for-alls. The other nine starts remained unresolved.

We replayed all nine with the saved commands. In eight, an independent opponent had taken the main hall. The script kept ordering assaults there because its search began only when the player personally took the hall. The normal HUD already hides the main assault order after either outcome. In one, the player had taken the main hall and was still trying to find or defeat a remaining town.

The [separate diagnostic](release/occupations.csv) starts the script’s existing search after an independent occupation too. Every order up to the change had to match the original. Four then ended in player defeat. Five remained open at one hour, including the direct capture. These exploratory outcomes stay separate from the primary comparison. A zero in either occupation column means that side never took the main hall. Run `bun tools/ffa-review.ts ../trials-formats` from the matched simulation revision to repeat. The optional switch is off in all regular trials.

## Records and reproduction

Open the [original raids](release/original-raids.csv), [integrated baseline](release/integrated.csv), [Medium breach](release/medium-breach.csv) and [larger muster](release/medium-muster.csv) ledgers. Every row has a build identifier, numeric level, participant format, terrain, placement version, port version, resolved rival style and both court slugs. Level 0 is Peaceful, 1 Easy, 2 Medium and 3 Hard. Format 0 is Duel, 1 free-for-all and 2 teams. Multiple rows are observations of the **same game**. Group by revision, battle, difficulty, format, seed, terrain, strategy, court and rival before counting results. Use the last row for the final outcome. The raw outcome column follows the player's perspective. In particular, `defeat` counts as a rival win.

The snapshots use 300, 720, 1,500 and 2,400 seconds when a game runs that long. The final row is recorded at the result or cutoff. The snapshot columns include casualties, units near home, stock, cumulative unit and building spending, ability to afford a basic guard and a complete barracks with no active land recruit. These are observations at a point in time. A free barracks alone cannot prove a missed purchase. The first loss and time to recover to the prior headcount describe the first reduction in the guard roster. A zero timing denotes an event that was never observed. The last two columns count advances and local follow-ups by the observation time. First-event times, regroup reasons and crown event totals refer to the full match. Commands, reports and individual route choices are retained in the local JSON outputs.

The script for the returning player was byte-identical across the two original checkouts. Its file digest is `230e40b99ac62e29bb9755d1177785ef00b6442520d766c9d3ba80051a3cf3cd`. The two baseline commits are in main. Experimental identifiers refer to isolated trial branches and should not be used as live revision numbers.

Use a separate empty results directory per revision and group. The recorder resumes a partial set at the next missing game. A release build should have a clean simulation and player script. To compare a different checkout, run its recorder in that checkout, then point the summariser at both output directories. Never combine a pilot with trials of the same games.

```sh
bun tools/release-trials.ts ../trials-current roster 3600
python3 tools/trial-summary.py ../trials-current --previous ../trials-previous --csv ../observations.csv
bun tools/release-trials.ts ../crowns-current crown 3600
bun tools/release-trials.ts ../crowns-holdout crown-holdout 3600
python3 tools/trial-summary.py ../crowns-current --crowns ../riders.csv --csv ../contests.csv
```
