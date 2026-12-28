# Why the rival ran out of Grain

**Update on local main.** [Capital defence and matched trials](BALANCE.md) continue this work. The original measurements below describe the earlier rival checkpoint. The full recorded switch and plain run now agree on both builds.

## A match with two tower lines

The late Axiom versus Mali game on Mistbound Mount exposed a specific failure. At 52 minutes 30 seconds, Mali held **11,340 Timber, 7,064 Ore, 2,957 Gold and 23 Grain**. The player had 66 sites and 55 field troops. Mali had six completed capital sites, ten workers and ten troops at home, plus three outposts with four buildings and ten troops each. Counting the capital alone misses those outposts.

The game began on Easy. It changed to Hard after 27 minutes and 4.6 seconds. The session ended without a recorded winner. The ledger covers the full session, including another 18.7 seconds after the last sample.

| Use of Grain | Spent |
| --- | ---: |
| 123 Scout riders at 45 each | 5,535 |
| Guards | 1,740 |
| Workers | 975 |
| Seers | 672 |
| Founding outposts | 150 |
| Yards | 20 |
| Ages, Great Hall and other upgrades | 0 |
| **Total** | **9,092** |

Nearly **61%** of Grain spending went to scouts. The log shows 122 scout deaths, 66 after the change to Hard. Mali delivered 12,390 Timber but spent just 895. It bought Ore and never bought Grain. It did replace three buildings. That matters because the old recovery rule could delay a decision to age up after an attack. Eight consecutive half-minute samples had enough resources for Banner. The old log does not identify which decision blocked the purchase on each tick.

A second long match with 62 towers also recorded repeated scout losses. Among seven local exports, 27 distinct sessions survived deduplication by match ID and ten ran longer than five minutes. These include reloads, changed difficulties and unfinished games. They cannot establish a win rate. The short performance ZIP matched a reload. Its 50 frames cannot establish how the long game ran.

## Decisions to change

* Protect the next ceremony from repeated scout and reinforcement orders once the court has the required buildings. Release that reservation if a prerequisite falls. Keep the first defence and replacement workers possible. A surplus of one resource can pay for a shortage through normal market trades.
* Keep the starting routes staffed and change additional workers' assignments after unloading. A load has to reach an available drop-off point. A crop can be replanted manually while automation is still too expensive.
* Review research separately from the builder's recovery after a siege. A destroyed local building should delay rebuilding there. Losing an outpost should not cancel a study at home. Libraries, forges and workshops can work concurrently when each has paid for its own order.
* Search surveyed ground for buildable approaches and access to different deposits. Leave room to travel. Charge for the outpost, worker replacements, four annexes and garrison separately. A builder unable to reach a new settlement can abandon the order and reclaim the construction price once.
* Have a rider step away from visible danger and try a way around it. Give the army time to use the report. Price the next scout against the next age and wait after a loss. A report of a moving target lasts six seconds and a static one lasts at most 65 seconds in Strike a Pose.
* Count overlapping tower and armed wall coverage. Let a patrol breach a bare wall without demanding the same army as a defended gate. Bring an engine or overwhelming numbers to a fortified target. Let nearby escort groups use the same report while the main force is committed. A surviving outpost can send existing guards to investigate after the capital falls. Other courts in a free-for-all cannot use their sight.

## Fairness and pacing

The human and main rival share the normal store, age, research, unit cost, training rate and housing rules for their court. The difficulty setting changes worker targets, how soon another order is issued, and how many producers the AI tries to keep busy. It adds no free stock, resource multiplier, instant completion or extra damage. An additional queue requires another suitable building and beds for the troops in training. Each queue still runs at the normal rate for that building's tier.

The controllers have different jobs. The rival follows a court opening and a limited menu of actions. It does not issue every possible player command. Frontier villages have a smaller building roster. A player destroys the rival's defences and holds the capital, while an invasion of the player's home depletes its hit points. These existing differences matter when interpreting results.

| Shared cost | Earlier Grain / Timber / Ore | New Grain / Timber / Ore | Time |
| --- | ---: | ---: | ---: |
| Banner | 190 / 130 / 50 | 210 / 160 / 60 | 60 s |
| Crown | 490 / 330 / 150 | 675 / 475 / 210 | 90 s |
| Legend | 1,080 / 685 / 340 | 1,650 / 1,100 / 520 | 120 s |
| Great Hall II | 80 / 160 / 60 | 180 / 240 / 90 | 60 s |
| Great Hall III | 250 / 400 / 175 | 480 / 640 / 260 | 90 s |

The player could fund Crown almost immediately on reaching Banner and Legend on reaching Crown. They chose to advance later. Upgrading the home hall was a separate purchase much later still. Check the first affordable moment separately from the order and its completion. Preserve room for an early army and make expensive later choices compete with each other.

Harvest work per load now takes 4.1, 5, 6.5 and 8 seconds by age, previously 3.6, 4.2, 5.4 and 6.6. A boat spends 21 seconds on a haul, previously 18. Saves from before waterfront versions existed retain the original villager work clock for both sides. Travel, upgrades, obstruction and replanting also affect deliveries. A longer work cycle alone cannot predict a village's income.

## Comparing matched games

A win below means a win for the rival. The trial tools use `defeat` when the scripted player loses. A time limit is an unfinished game. Each run starts from a fresh seed and uses the ordinary simulation, placement checks and spending rules. The starting court, script, map, battle type, difficulty and time limit stay the same between versions. The earlier version is `610c269`. The local version includes the [recovery changes](AFTER_RAIDS.md) from `9204ae4` and the balance work here. The trials measure several interacting changes. They cannot isolate the effect of any single rule or predict a person's chance of winning.

### The two lines of towers

`tools/fortified-trials.ts` uses Axiom against Mali on Mistbound Mount, seed 141162, placement 2 and waterfront 1. The scripted player hires workers, builds a yard, barracks and mine, invests in docks, defends two approaches and tries to train up to 55 soldiers. The script can attempt all 23 towers. It can lose before finishing them. The switch case begins on Easy and changes to Hard at tick 32,492. The other cases use a single difficulty from the beginning. All three have a limit of 3,170 seconds.

These are new matches. The old play log supplies timings, purchases and building locations. It lacks enough movement orders and combat decisions to replay the recorded game. The scripted player leaves openings at home and cannot react like a person to a changing front.

| Start | Rules | Scout deaths | Grain paid for scouts | First age | Capital sites | Outposts | Player towers | Structures destroyed | Result |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Easy to Hard | Earlier | 90 | 4,095 | 25:59 | 16 | 3 | 21 | 12 | Rival won at 41:26 |
| Easy to Hard | Local | 12 | 585 | 3:53 | 20 | 4 | 23 | 27 | Rival won at 43:45 |
| Medium | Earlier | 135 | 6,120 | 5:33 | 15 | 2 | 20 | 5 | Open at 52:50 |
| Medium | Local | 3 | 180 | 3:08 | 18 | 3 | 11 | 3 | Rival won at 19:53 |
| Hard | Earlier | 58 | 2,655 | 10:17 | 16 | 3 | 9 | 12 | Rival won at 26:17 |
| Hard | Local | 3 | 180 | 3:05 | 21 | 4 | 9 | 15 | Rival won at 16:09.5 |

Times are game minutes and seconds. Capital sites and outposts are the largest counts at the five-minute checks, difficulty change and final tick. Player towers are the highest simultaneous completed count checked every second. Structures destroyed count resolved combat losses on the player side, including the home hall when it fell. A paid scout can still be alive when the game ends.

The first force in all six games launched at 75.75 seconds, made contact at 115.10 and damaged a player structure at 121.45. Later play separated the results. At 25 minutes in the switch case the earlier rival still had six completed sites at Hearth. The local rival had twelve at Crown. Both had one outpost. Following the change to Hard, the local rival lost no more scouts, reached Legend, pushed through both tower lines and dealt 8,172 structure damage compared with 2,903 before. It won later against a more developed settlement.

The activity timeline separates the 27:04.6 on Easy from the last 16:40.7 on Hard. The capital launched twice on Easy and 15 times on Hard. After the switch, the first group of 20 set out after 54.45 seconds. The second, third and fourth outposts opened after 59.55, 134.15 and 196.5 seconds respectively. There were 844 seconds of waiting for a fresh target over the whole match. Only 13 occurred on Hard. Count changes of target separately from a new dispatch, and check the damage log to see what the army actually reached.

A large stockpile needs context. In the revised Axiom switch trial, Mali still held 9,522 Grain, 470 Timber and 4,117 Ore at the end. Its capital had 17 workers, 54 fighters and one scout. All four outposts were in place, every one of the 14 upgraded building types was at tier III, and its army was marching. It was still paying for new troops in the last 75 seconds. This court had completed Legend and Great Hall III. The recorded opponent with 23 Grain had yet to pay for Banner. Compare the next bill, any missing prerequisite and the last action alongside stock.

### A longer opening on the Coast

A separate private trial used the Pelagia and Viking game on the Coast, seed 8006. It attempted the recorded locations of 111 completed structures including 62 towers. Only the script knew that plan. It sent builders, paid normal costs and used the same military orders in both versions. The game started peaceful, changed briefly at 7:47, settled on Easy at 7:51, then switched to Medium at 39:41.8 and was scheduled to switch to Hard at 45:26.05. The human game lasted over 89 minutes without a recorded winner.

Both scripts completed the three player ceremonies and two hall studies within one second of the recorded times. At 40 minutes each rival had reached Legend with twelve capital buildings and one outpost. The earlier rival had ten field troops and had lost 101 scouts. The local rival had 21 field troops and had lost 20 scouts. Both player halls still had full health.

The earlier rival won at 66:35 after paying 7,155 Grain for scouts and losing 158 of them. The revised rival won at 44:51 after paying 945 Grain and losing 20. The script finished 36 towers in the first game and 23 in the second. The revised rival ended the game before the switch to Hard. This comparison tests a transition into Medium. It cannot tell us how Hard would handle all 62 towers.

A second version of this opening kept the peace until 45:26.05 and then switched directly to Hard. The earlier and revised simulations faced 35 and 36 completed towers respectively, each with 53 field troops and a full player hall. At that point both rivals had five buildings, six workers, five troops and no outposts.

| Coast after the switch | Earlier | Local |
| --- | ---: | ---: |
| Time from the switch to a rival win | 27:45 | 7:52 |
| Total outposts still held at the end | 1 | 3 |
| Scout purchases / deaths | 86 / 85 | 1 / 0 |
| Grain paid for scouts | 3,870 | 45 |
| Player structures razed | 42 | 9 |

The script kept trying to build after the switch. It left the hall vulnerable to an attack that bypassed much of its investment in towers. The number of towers destroyed is a poor measure of whether an army can reach the hall.

### Matched openings

| Opening set | Difficulty | Earlier wins / losses / open | Local wins / losses / open |
| --- | --- | ---: | ---: |
| Scheduled raids | Medium | 1 / 1 / 1 | 3 / 0 / 0 |
| Scheduled raids | Hard | 2 / 1 / 0 | 3 / 0 / 0 |
| Strike a Pose | Medium | 1 / 2 / 0 | 2 / 1 / 0 |
| Strike a Pose | Hard | 3 / 0 / 0 | 3 / 0 / 0 |
| Additional openings | Medium | 2 / 2 / 0 | 4 / 0 / 0 |
| Additional openings | Hard | 1 / 3 / 0 | 4 / 0 / 0 |
| Mali, Fae, Pelagia and Axiom | Medium | 0 / 4 / 0 | 3 / 1 / 0 |
| Mali, Fae, Pelagia and Axiom | Hard | 2 / 2 / 0 | 4 / 0 / 0 |

Seeds 73, 981 and 2027 cover a siege, combined fleet and walled opening. The limit was 40 game minutes. Across these twelve starts the earlier rivals paid for 71 scouts and the local rivals paid for 20. The scripted siege on seed 73 still beat the revised rival on Medium. On seed 981, a strategic Medium rival reached the player’s home in just over three minutes and brought it down at 15:47. The additional strategic matches use two other seeds, 229 and 823, with the courts swapping seats. The scripts use a raid or an escort. In those eight games scout purchases fell from 131 to 11. The earliest of these Hard games finished at 7:11.

Mali and the Fae traded places on seed 1889. Pelagia and Axiom did the same on seed 4761. The rivals paid for 246 scouts in these eight games under the earlier rules and 30 under the local rules. The two Hard escort games ended at 5:21 and 5:43. An early breach can still be decisive, especially against an opening that sends its escorts away.

Across these 28 starts, Medium went from four wins, nine losses and one unfinished game to twelve wins and two losses. Hard went from eight wins and six losses to fourteen wins. Scout purchases fell from 448 to 61. The scripted opponents have limited defences at home. Try the opening against human defenders before raising Hard any further. If Medium becomes too punishing, the first lever to test is the interval between campaigns on Medium. Keep prices and travel rules equal.

The median peak number of outposts at the recorded checks rose from 0.5 to three on Medium. On Hard it stayed at one, while the median game time fell from 11:32.5 to 7:47.2. The Hard opening on the tower map lasted long enough for four. Compare outposts at the same time in long games before concluding that a shorter game showed less willingness to expand.

### What limits early upgrades

For a separate 1,050-second run, `--earliest` requests each ceremony and hall study as soon as the opening allows. It still pays for the same military plan and pursues the worker study. The first three rows hold the earlier controller constant. The last row uses the revised opponent as well.

| Rules | Banner | Crown | Legend | Great Hall II | Great Hall III |
| --- | ---: | ---: | ---: | ---: | ---: |
| Earlier | 4:09 | 8:05 | 11:27 | 6:32 | 9:36 |
| New prices only | 4:13 | 8:19 | 12:24 | 6:32 | 10:19 |
| New prices and gathering | 4:15 | 9:18 | 12:54 | 6:32 | 10:49 |
| All local changes | 4:15 | 8:25 | 13:04 | 6:32 | 10:28 |

These are completion times. Hall II was funded before its Reading Room was free in every case. The new rules mainly moved later choices. With a fixed controller the raw price for Hall III first became affordable at 6:25, previously 3:55. Reaching Crown and completing Hall II were still mandatory. The tactical opponent changes travel, losses and spending, which explains why the final row differs. A larger economy can still stockpile enough to pay for successive ceremonies. In the opening that deliberately waits until 11:22 to finish Crown, Legend is already affordable at that point.

### Recovery after the same raid

On Blossom Sound, seed 981, a staged attack at 2:30 killed a builder and a Grain worker and destroyed the barracks. All 40 opponents had too few beds for an immediate hire. Each had to use its own stock and wait for its own workers. The [recovery experiment](AFTER_RAIDS.md) ran again with each of the 20 courts on Medium and Hard. Every court restored both worker slots, paid 30 Timber once for the missing barracks and resumed training within 180 seconds. Both stock and cargo accounts balanced in all 40 games.

| Level | A survivor took over | Builder slot restored | Barracks complete | Training observed after rebuilding |
| --- | ---: | ---: | ---: | ---: |
| Medium | 19/20 | 90.05 s | 90.45 s | 96.20 s |
| Hard | 1/20 | 40.05 s | 73.75 s | 87.85 s |

Times are medians after the attack. On Hard, 19 courts could pay and house both replacements before the 60 quiet seconds ended. Egypt needed a survivor. On Medium, India was the one court that could rehire both workers first. The longest wait for training was 124.55 seconds. This test checks a specific severe loss. It does not measure how often a player can inflict one.

The [reload checks](../tests/rebuilding.spec.ts) save the Viking and Axiom courts 59 seconds after the hit. Both Medium saves need a survivor. The Hard Axiom court has already rehired. A separate save from `17bd985` starts with eight Grain and 3,300 Timber. In the simulation its court sold 40 Timber, used Gold to buy 132 Grain and paid the full Banner price after 25.05 seconds. Ordinary deliveries and other purchases continue during that wait.

### Two previously difficult openings

These eight additional Strike a Pose games use the adaptive player in `tools/pressure.ts` with Stand Ground. The comparison is against the **recovery update** at `9204ae4`, recorded in the after columns of [the original series](release/pressure/duels.csv) and [the new pairings](release/pressure/validation.csv). We picked two known failures, so keep them separate from the 28 matched openings. Times show when the game ended, rounded to the nearest second.

| Seed | Player plan | Rival | Level | Recovery update | Local |
| --- | --- | --- | --- | --- | --- |
| 887 | Raid | Japan | Medium | Player 21:33 | Rival 15:14 |
| 887 | Raid | Japan | Hard | Player 19:18 | Rival 8:40 |
| 887 | Raid | Mali | Medium | Player 19:01 | Rival 42:45 |
| 887 | Raid | Mali | Hard | Player 18:34 | Rival 12:33 |
| 8803 | Siege | China | Medium | Player 16:02 | Rival 21:02 |
| 8803 | Siege | China | Hard | Player 19:12 | Rival 7:11 |
| 8803 | Siege | Amazons | Medium | Player 12:40 | Player 20:11 |
| 8803 | Siege | Amazons | Hard | Open at 60:00 | Rival 8:33 |

On seed 887, Hard Japan reached Banner at 4:39 instead of 13:45, and Hard Mali at 4:03 instead of 13:16. Mali replaced all 24 losses among its capital workers. Japan replaced 29 of 32 before the game ended. On Medium, Mali held three outposts and kept fighting for more than 42 minutes. A faster first age need not produce a short game.

On seed 8803, Hard Amazons damaged the player's home at 4:47. The Medium Amazons still lost with a tier III hall, Legend and two outposts. They never hit the player's home. Track that distinction in player games. Growth alone does not ensure the army can break through.

The comparisons checked the cost of each paid ceremony and each Hall study against the recorded price table at each checkpoint. The report keeps repeated purchases if an interrupted job must be paid for again. Stock and cargo balanced in all eight runs. The production reports count the actual occupied sites, including jobs in additional queues.

### Interpreting pressure

A dispatch, first combat and damage to the home hall are three different events. A fight over a deposit can draw both armies away from a capital. An earlier Medium candidate on seed 823 reached the 40-minute limit with both halls intact, a lost outpost and 552 combined combat losses. The two sides were still fighting. Both final Medium escort games on that map finished in under 19 minutes.

The separate Hard Hoarder regression used Blossom Sound, seed 981, a Viking mirror and free-for-all with the idle player excluded. The independent town won at 7:41. Its single siege order destroyed one structure. The later invasions captured the remaining settlements.

An earlier candidate stalled on seed 2027 for a different reason. The surviving outposts could see a bare gate, but their small patrols always waited for siege engines they could no longer train. On loading that exact state after the fix, the guards broke through and brought the home hall down in another 216.55 game seconds. A separate test checks that a visible guard or arrow turret still holds the patrol back. A hidden soldier cannot affect the decision.

Two saved trial states exposed stalled scouting. On seed 1889 the rider's safe route ended on the wrong side of an inlet, just outside sight. A rider now tries the coastal road when a nearby route ends too far from the target. In that save the rider reported a site after three seconds and the army launched after 23. On seed 4761 the rival had built a tower over a waypoint on the scout's route. Rechecking the next waypoint let the rider leave, report a target after 22 seconds and then fall in combat. Neither rule reveals a target before it enters sight.

### Repeating the checks

Use a fresh output directory for each build. The release trial commands save a JSON record per game. The loop selects only the four courts in the final two rows. The tower tool prints one record per run, including launch times, ages, payments, stock and separate counts of capital sites and outposts. It also checks both cargo and treasury balances.

```sh
bun tools/release-trials.ts output/balance/pilot pilot 2400
bun tools/release-trials.ts output/balance/holdout holdout 2400 strategic
for court in 16 17 18 19
do
  for difficulty in 2 3
  do
    bun tools/release-trials.ts output/balance/rotation rotation 2400 strategic "$difficulty" "$court"
  done
done
bun tools/after-raid.ts output/balance/recovery
bun tools/pressure.ts output/balance/checks holdout strategic-887-
bun tools/pressure.ts output/balance/checks validation strategic-8803-
bun tools/fortified-trials.ts switch
bun tools/fortified-trials.ts medium
bun tools/fortified-trials.ts hard
bun tools/fortified-trials.ts switch 1050 --earliest
bun tools/fortified-trials.ts switch --play-log > output/balance/example.json
```

The optional `--play-log` flag uses the game recorder. The output includes `synthetic: true`, the recording and the same summary produced by a plain trial. The earlier recorded run, before integrating the builder fix, finished at the same tick (52,506) with identical final stock and spending by reason. Its 88 samples and 1,865 rival activity events included 540 grouped transactions, 43 changes in the outpost decision and 17 capital launches. No activity rows were omitted. The main army’s decision durations summed to all 52,506 ticks. Each sample agreed with the independent stock snapshot. The combined build without recording reproduced every field in the earlier summary. The final recorder command also matched all summary fields with and without recording through tick 1,200. A full recorded run of the combined build is still open.

See [Following the rival](DIAGNOSTICS.md#following-the-rival) to compare a human game. Try a fresh Medium and Hard game with the same map, then the late difficulty switch. Track when defenders have to turn back, how soon the rival rebuilds a damaged economy, and whether buying the next age leaves a real choice between expansion and defence.

## Verification and open checks

The local work builds on `050fa9f`. Preserve the following when continuing with another checkout.

| Already in the base | Where the balance work meets it |
| --- | --- |
| Per-harbour Fish, Wood or Balanced collection in `8cb8b9e` | `realm.ts`, `court.ts` and `settlement.ts` still use each harbour's choice. The shared haul now takes 21 seconds. The tests check deposited stock across the half-minute counter reset. |
| Single and group disband in `df14afb` | `harbour.ts` reports the accepted selection from `disband.ts`. Preserve the existing passenger protections and the new distinction between disbanding and combat losses. |
| Fantasy workers in `832ffca` and its predecessors | Preserve Fae, Pelagia and Axiom bodies. The renderer follows the current assignment for a worker's tool. |
| Living gardens in `17bd985` and `610c269` | Preserve completion dates, 20 seconds of growth, the 50% extension, grass clearing and restoration. The rival builder must reach the plot for construction to count. |
| Siege recovery in `9204ae4` and the Axiom reload check in `050fa9f` | Keep `capitalRaid` local, the full quiet period and the survivor fallback. Research can continue while construction waits. Use the actual worker assignments when choosing a successor. |

The first full run had seven failures. Four original harbour saves exposed a changed work clock and new empty fields in the saved state. Keep the four existing 500-tick fixtures unchanged. The other failures covered rebuilding a house after a siege, job reassignment logging and an interrupted building route. The corrected build passed 1,071 tests, type checking, lint, court verification and the build before the recovery integration. The focused run with that integration passed all 106 cases across seven suites. The comparison scripts also checked cargo and treasury balances. The pressure report accepted historical prices and a repeated Hall purchase at the new prices, and rejected a one-Timber discrepancy in each.

**Checkpoint on 28 December.** Game revision `02831a0` passed the full single-worker verification, including 1,124 tests across 46 files, lint, type checking, registration of all 20 courts and the production build. A concurrent [Xbox documentation handoff](XBOX_EDGE_HANDOVER.md) means the built revision reads `5e4f7a9`. Its game sources are identical. Node warned about its local storage file argument and the bundler flagged large chunks. The command exited successfully. The offline archive held 1,408 game files. All four launchers served the expected index and URL in their local start checks and shut down again. Those checks did not open a browser.

### Next checks after the pause

1. Build from the checkpoint and test in a single browser worker on the shared machine. Use `tests/harbour.spec.ts` for direct Medium and Hard starts, reloading, difficulty changes, a named save and the actual downloaded JSON and matching performance ZIP. Use `tests/rebuilding.spec.ts` for Medium Vikings, both Axiom levels and the older stockpile save. Recheck `tests/court-workers.spec.ts`, `tests/gardens.spec.ts` and the selection, harbour and disband flows. The final browser passes remain open.
2. Repeat the full switch case with `--play-log`. Compare its `summary` with the plain case, the event totals with retained rows plus omissions, and `decisionTicks` with elapsed game ticks. Historical games lack the new timeline.
3. For an unscripted game, use `?battle=strategic&seed=141162&terrain=mount&faction=axiom&rival=mali&difficulty=medium`, then repeat with `hard`. Also try switching from Easy at 27:04.6. Test the first attack against a defended home, incoming siege engines and the response to a destroyed barracks. Check the first affordable age and hall separately. Keep the original human play log and the synthetic tower case separate.

This is a local checkpoint. The scripted results do not replace human balance testing. No deployment, device performance claim or full browser pass is implied.

## Recognising reassigned workers

[Playing scale](art/rival-work/playing.png) · [Unlabelled greyscale](art/rival-work/silhouette.png) · [Close views](art/rival-work/detail.png)

The seventh capital worker previously kept the timber tool after changing to Grain. The renderer now follows the active job. `node tools/rival-work.mjs` draws the actual rigs with the same seed, position, lighting and animation time. The first column uses the old slot rule. Compare it with the reaping worker and the unchanged chopping pose beside it. The playing view uses the normal camera span of 28 at 720 pixels high.

In greyscale the wing pairs, rounded bell and tracked chassis still separate the fantasy workers from one another and the Viking. The axe extends further than the short, square farm tool, and the pick has a longer swing. Individual tool heads are small at playing zoom. The close sheet verifies the handle, carrying basket and rear view. The player and rival use the same poses. No new body, portrait or queen art is involved. See [the full worker review](FANTASY_WORKERS.md) for action groups, team palettes, field views and changes of outpost ownership.

## Research behind the choices

[0 A.D.'s Petra economy](https://raw.githubusercontent.com/0ad/0ad/master/binaries/data/mods/public/simulation/ai/petra/headquarters.js) compares desired and observed income. Its [queue manager](https://raw.githubusercontent.com/0ad/0ad/master/binaries/data/mods/public/simulation/ai/petra/queueManager.js) allocates stock to competing orders. Ravenfjord needs only a small reservation for a reachable next age, with explicit room for recovery. The [Age of Empires II AI notes](https://www.ageofempires.com/news/a-sneak-peek-at-new-content-coming-to-age-of-empires-ii-definitive-edition/) describe scouts finding another approach when the same route fails. That is particularly relevant to the two lines of towers.

[OpenRA's unit and squad settings](https://raw.githubusercontent.com/OpenRA/OpenRA/bleed/mods/ra/rules/ai.yaml) illustrate how producer choices, defence and the size of an attack can differ. The [build-order research by Churchill, Buro and Kelly](https://davechurchill.ca/publications/pdf/cog19_buildorder.pdf) evaluates strength over time. Compare early contact, midgame pressure and recovery alongside outcomes. An impressive army at the end can have spent most of the game at home.

[Hostetler and colleagues](https://proceedings.mlr.press/r10/hostetler12a.html) studied what a strategy game can infer from limited scouting. Here a rider can see one end of a tower line without knowing where it finishes. If future logs show repeated losses on a guarded approach, test one cheap response at a time. For example, remember the last two failed approaches for one scouting cycle, send the next patrol to look for an exposed yard or dock, then require a fresh sighting before committing. No access to the opponent’s hidden stock or play log is necessary.

In a [60-person study of five RTS opponents](https://usp.game.dev.br/downloads/papers/MeasuringPlayerExperienceOnRuntimeDynamicDifficultyScalingInRTS.pdf) by Hagelbäck and Johansson, participants gave the highest enjoyment scores to two adaptive opponents. A fixed opponent won the most games. The small groups each saw only one opponent. This motivates a separate human check in Ravenfjord. Ask when the rival first changed the player's plan, whether it came back by a different route and whether the player could recover from the first breach. A win total alone misses all three. This build keeps the difficulty chosen by the player.

Other games make different choices about bonuses. [Age of Empires IV patch 6.1.130](https://www.ageofempires.com/news/age-of-empires-iv-season-four-patch-6-1-130/) withdrew a gather bonus on Hardest and put 1.2×, 1.5× and 2× rates on three higher difficulties. [Petra's configuration](https://raw.githubusercontent.com/0ad/0ad/master/binaries/data/mods/public/simulation/ai/petra/config.js#L311-L323) uses 1× on Medium, 1.25× on Hard and 1.56× on Very Hard for gathering and trade. The [Stronghold Crusader manual, page 9](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/40970/manuals/Stronghold_Crusader_HD_Manual_-_English.pdf?t=1758726250#page=9) describes choosing starting gold and troops. None of those bonuses are part of this difficulty change.
