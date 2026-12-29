# Medium and Hard after a raid

[Live game](https://qoedk.github.io/slayer-i-barely-know-her/) · [Earlier balance experiments](RELEASE_TRIALS.md) · [Player test guide](BETA_TEST.md) · [Release record](RELEASE_REHEARSAL.md)

**28 December 2026.** A lost barracks removes ten beds. If the builder dies in the same attack the court can have enough grain for a replacement and still be unable to provide a bed. The test that reproduced this problem now ends with **40 of 40 rivals rebuilding, hiring and training**. The first run recovered in 17 cases.

The prices, timings and results below describe the recovery update at `9204ae4`. See [the later balance check](RIVAL_BALANCE.md#recovery-after-the-same-raid) for the same attack with revised age costs, harvesting and worker assignments. [The integrated recovery check](RIVAL_BALANCE.md#recovery-across-all-20-rivals) repeated every court on Medium and Hard and includes the time to resume training.

## What changes during play

- On Medium and Hard, a surviving worker can take over construction when a lost builder cannot be rehired for lack of housing. The replacement walks to the work. The court respects occupation, the siege delay and the existing 60 quiet seconds after a player destroys a building in the capital. A returning force can interrupt the repair until the planned buildings are back. An occupied shelter, a delivery in progress and a paid hire take priority. A job change adds no workers or resources. A loss at an outpost cannot start or renew the capital’s recovery timer.
- These rivals can restore paid plots beyond the initial buildings. Losing the range used to leave some courts unable to meet the requirements for Legend. The repair uses the plot’s original ID, full building price and ordinary construction progress. If a surviving worker takes over unfinished work, that job retains its original payment.
- An independent opponent can destroy a building in a free-for-all. Repairing the site used to depend on whether the player earned the demolition. A rival can now rebuild after that attack with the score unchanged.
- On Hard an outpost must already be standing before the main court can sell one surplus timber lot per second for grain toward Banner. The court needs its opening, the normal prerequisite buildings and the ore for advancement. It keeps 1,145 timber for the three age advances, 560 for both Hall tiers and 750 for the military surplus threshold. A sale costs 20 timber and a purchase brings 12 grain for 10 gold. National sale bonuses still apply.

Easy and Peaceful retain their earlier decisions. Movement, damage, sight, construction rates, market prices, training times, age and Great Hall prices stay the same. The existing builder index, worker paths and construction progress survive a save. The optional saved field `war.town.capitalRaid` distinguishes a local siege from the overall score. An earlier save has no explicit location for a demolition. The reader keeps an unfinished delay when the score and the capital’s local damage timer both record an attack. A capital with no recorded damage can proceed.

## Controlled comparison

On Blossom Sound, seed 981, placement version 2, the Egyptian player followed the walls strategy for 150 seconds. The [fixture](../tools/raid-fixture.ts) then left the builder, a grain worker and the opening barracks one hit from destruction and attacked them through the ordinary combat code. The three extra attackers left after one tick. The player kept issuing orders. Each comparison kept the same real stock, army, workers and jobs at the start of the attack. This is a staged recovery test. It measures the response after those losses. It cannot tell us how common that combination is.

| Level | Resumed training by 180 s before | After | Median free beds just after the hit | Median blocked seconds before → after |
| --- | ---: | ---: | ---: | ---: |
| Medium | 1/20 | 20/20 | −5 | 180 → 60 |
| Hard | 16/20 | 20/20 | −3 | 120 → 60 |

Blocked seconds count one-second checks with the builder down, no paid replacement, no spare bed and at least 25 grain. After the change every handover occurred at 60.05 seconds. The median barracks completion was 77.10 seconds after the hit, troop training resumed at 81.05 seconds, and the two workers were back by 93.05 seconds at the median. The last pair returned at 106.05. Each replacement barracks cost 30 timber. Each replacement worker cost 25 grain. The spending column includes later hires as well, so some courts spent more than 50 grain.

[All 80 observations](release/pressure/recovery.csv) · [Controlled experiment](../tools/after-raid.ts) · [Save, cargo, range and occupation tests](../tests/after-raid.test.ts) · [Browser replay of the two saved attacks](../tests/rebuilding.spec.ts)

## Recorded attacks

[The 16 December report](PLAYTEST-HARD-REMATCH-2026-12-16.md) identified four difficult recovery cases on Blossom Sound. The saved inputs in [the replay file](release/blossom-orders.jsonl) come from revision `06c0534`. Both sides began with identical hall positions, stock and health in all 16 fixed-order runs per build. The original figures are losses and replacements up to minute 15.

| Original Hard opponent | Player plan | Lost / rehired | Grain bought | Result |
| --- | --- | ---: | ---: | --- |
| Vikings 2027 | Raids | 15 / 8 | 108 | Player win |
| Vikings 2027 | Raids and fleet | 11 / 4 | 108 | Player win |
| Egypt 981 | Raids and fleet | 10 / 10 | 60 | Rival win |
| Mexicana 2027 | Raids and fleet | 17 / 10 | 168 | Player win |

Replaying the original commands on the current game gave the rival eight wins on each difficulty. No rival worker died. Orders for a unit or target that has moved or disappeared may have little effect after the two games diverge.

The adaptive rematch let the same player strategy choose fresh orders once a second. It used the same four setups on Medium and Hard with both Stand Ground and Attack-move. Medium won five of eight and rehired all 12 lost workers. All three of the player's victories were with Attack-move. Hard won eight of eight and rehired all three losses. These totals run to the end of each rematch. The original report used an earlier build and an earlier cutoff, so the two sets do not measure a percentage improvement.

## Hoarder siege

The [December operations report](PLAYTEST-OPERATIONS-2026-12-16.md) describes the earlier case in which one dispatch destroyed 34 replacements on the same plot. The follow-up had four sieges with one, zero, one and zero structures destroyed. [The archived event list](release/hoarder-operations.json) has 19 dispatches on Hard.

The new replay uses the same Viking seats on Blossom Sound, seed 981, placement 2, Hoarder style and free-for-all. It keeps the old observation rule that suppresses dispatches to the idle human seat. Dispatch counts and contact are distinct. A strike is an actual attack on a target.

| Version | Level | Dispatches | Parties landing a hit | Sieges | Structures lost per siege | Outcome |
| --- | --- | ---: | ---: | ---: | --- | --- |
| 16 December | Hard | 19 | 14 | 4 | 1, 0, 1, 0 | Open at 720 s |
| 17bd985 | Medium | 2 | 2 | 0 | — | independent at 332.6 s |
| Revised | Medium | 2 | 2 | 0 | — | independent at 332.6 s |
| 17bd985 | Hard | 18 | 13 | 4 | 1, 1, 1, 0 | Open at 720 s |
| Revised | Hard | 23 | 15 | 6 | 1, 1, 0, 0, 0, 0 | Open at 720 s |

[All operations](release/pressure/operations.csv) · [Replay controller](../tools/operation-balance.mjs) · [Match observer](../tools/operation-match.mjs)

## Reading the matched trials

The main comparison uses **112 starts per version**. The later validation set has its own results below. Every case uses a Duel, placement 2, the default personality, Stand Ground, normal simulation speed, two difficulties, both starting courts and both battle rules. The player runs an adaptive [strategy](../tools/competitive-player.ts) through ordinary game orders. Each start ends in a result or at 60 game minutes. Where play continued after the 40-minute cutoff, the first cutoff is retained in the checkpoints. All 20 courts and all nine terrains appear.

| Set | Starting boards | Purpose |
| --- | ---: | --- |
| Field | 4 × 8 games | Seeds 73, 981 and 2027 on four maps, including the Fae and Pelagia on Canopy. |
| First holdout | 4 × 8 games | Seeds 181, 887, 429 and 362. The 887 pair led to the grain experiment, so these boards became diagnostic cases. |
| Additional seats | 6 × 8 games | Seeds 1423, 2143, 2841, 3436, 5171 and 6359. Chosen before testing trade, including the ten other courts. The same extra seats were reused after reviewing the first trading rule. |

Four archived attacks, two stances, two levels and two ways of issuing commands add another 32 duels per version. Those repeats have their own results above. The staged recovery experiment adds 40 cases, and the independent siege adds two. That gives 186 comparisons per version. A run of the same script on the same board is a paired check. The repeated appearances of the same court or seed do not constitute independent player sessions.

### Results by mode

A win belongs to the rival. The percentage uses completed starts. Open games remain in the all-starts denominator. The 95% Wilson ranges describe the scale of uncertainty in this small sample. The paired change in percentage points uses 2,000 resamples of the original boards with seed 20261228. Each pair of seats stays together. The smaller sets share geography and players, so treat these as descriptions of the trials.

| Format | Level | Before W / L / open | After W / L / open | Wins among completed games (95% range) | Wins among starts | Change, paired 95% range in points |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| They Came to Slay | Medium | 23 / 4 / 1 | 22 / 5 / 1 | 81.48% (63.3–91.82%) | 78.57% | -11.54 to 0 |
| They Came to Slay | Hard | 27 / 1 / 0 | 27 / 1 / 0 | 96.43% (82.29–99.37%) | 96.43% | 0 to 0 |
| Strike a Pose | Medium | 8 / 19 / 1 | 8 / 19 / 1 | 29.63% (15.85–48.48%) | 28.57% | -10.71 to 10.71 |
| Strike a Pose | Hard | 14 / 13 / 1 | 14 / 13 / 1 | 51.85% (33.99–69.26%) | 50% | 0 to 0 |

The earlier [336-game rotation](RELEASE_TRIALS.md) and this set use different player strategies and starting cases. The balance target is a provisional 20% relative increase in Medium wins among completed games. Medium still won 8 of 27 completed strategic games. In raids it fell from 23 of 27 to 22 of 27. This set shows better recovery in specific situations without evidence of an overall win-rate improvement. A Greek siege against Persia on seed 2841 changed the result in Strike a Pose. Before the change Persia restored four plots and lost at 1,360.05 seconds. With repairs alone it restored seven and won at 1,413.10. With the separate capital timer it restored five and won at 1,417.55. A second strategic game on seed 2027 switched in the other direction. In the raid format Persia lost a match it previously won.

On Canopy, seed 73, with Pelagia attacking, the Medium Fae lost their range at 836 seconds, rebuilt it at 1,617, bought Legend at 1,617.05 and reached it at 1,737.05. Before repairs they stayed at Crown. They won both versions, after 2,115.15 seconds before the change and 1,989.10 after it.

The first attempt on Hard traded whenever an outpost was active, Banner was short of grain, the required buildings and ore were ready, and 750 timber would remain. Japan and Mali both advanced. It changed 12 of the 28 Hard strategic games and increased the number still open after an hour from one to three. We rejected it despite an extra rival win.

The second attempt set aside 2,455 timber, the cost of the three age advances and two Hall upgrades plus the 750 surplus. This allowed Mali to reach Banner but left Japan stuck. In the [old saved game](../tests/fixtures/17bd985-raid.json.gz) at minute 12 Japan had two outposts, 8 grain, 3,300 timber and 639 ore. The player had razed an outpost building. Two guards standing within 25 units of the undamaged capital kept resetting its recovery clock.

The first local timer ended as soon as the quiet period elapsed. On Canopy it let the builder replace three houses in succession while enemy troops returned and destroyed them. The final timer stays active until the planned buildings are standing. On strategic seed 887, Japan reached Banner at 825.05 seconds and Mali at 796.05. Both rivals still lost. The first 32 checking games on the original holdout boards kept all their previous winners. After trying variants on these boards, the best next test is a fresh set of human games.

### Checking a shorter pause at Crown

The alternative let Medium plan recruits two seconds sooner after contact at Crown, as it already does at Legend, with at least 300 grain, 200 timber and 80 ore left after training. Each recruit still needed the full price, building, housing and training time. In the first 112 games the shorter pause raised the raid result from 22 wins in 27 completed games to 25 in 28, while reducing strategic wins from eight in 27 to seven in 27. In the adaptive rematch against Egypt, seed 981, Attack-move with a fleet, a player victory became an hour-long game without a result.

### Fresh court pairings

We chose ten new boards after the first comparisons and kept the same setups for all three versions. On each board we swapped the courts and tested both levels in both formats. These 80 starts per build put every court in the rival seat once per level and format. The three versions give 240 additional games. In the two repair variants all 40 Hard games had identical outcomes, timings and orders. The table shows rival wins, player wins and games still open after an hour.

| Format | Difficulty | Before | With repairs | With repairs and shorter pause | Pressure with repairs |
| --- | --- | ---: | ---: | ---: | ---: |
| They Came to Slay | Medium | 14 / 5 / 1 | 14 / 5 / 1 | 13 / 6 / 1 | 20/20 |
| They Came to Slay | Hard | 19 / 1 / 0 | 19 / 1 / 0 | 19 / 1 / 0 | 20/20 |
| Strike a Pose | Medium | 5 / 15 / 0 | 5 / 15 / 0 | 5 / 15 / 0 | 18/20 |
| Strike a Pose | Hard | 9 / 11 / 0 | 9 / 10 / 1 | 9 / 10 / 1 | 20/20 |

We kept the existing Crown pause. The shorter pause lost one Medium raid on the new boards and brought no additional strategic wins. Against the older build, Hard finished with the same number of wins. The two strategic seats on seed 8803 changed from opposite winners to one player win and one open game. On seed 9041 the Rus rival reversed its previous defeat against France. The additional unfinished game warrants a closer look in player sessions.

[All 80 comparisons](release/pressure/validation.csv) · [Results and uncertainty](release/pressure/validation-results.csv)

### Pressure and recovery

| Level | Established a post | First post, median | Pressure | Home hall damaged | Army back to size | Workers replaced |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Medium | 53/56 | 437 s | 54/56 | 39/56 | 48/56 · 88.95 s | 173/189 · 7.95 s |
| Hard | 53/56 | 351 s | 56/56 | 48/56 | 50/56 · 94.95 s | 96/98 · 12.85 s |

The expansion and pressure table returns to the 112 main starts. Pressure counts actual hit ticks on the player's workers, queen or troops within the home visibility radius, or damage to a player structure, including walls. A marching party alone cannot qualify. The home hall column counts games in which the player's hall fell below its starting health. The outpost column counts starts with a living rival outpost while the rival capital was still up.

The main guard count excludes scouts for the first-loss comparison. The recovery interval ends when the count returns to its size before that loss. A hire counts when a live worker fills the lost slot. Unreplaced workers at the end of a game stay in the denominator. The [loss history](release/pressure/workers.csv) preserves individual losses and the [site history](release/pressure/plots.csv) identifies replaced buildings on reused plot IDs. Sites are sampled once per second while the capital is alive.

### When only outposts remain

In all five games still open after an hour, the player had already taken the rival’s capital. Replaying the original strategy matched each recorded order, the final tick, remaining grain and army size. At least one rival outpost survived each time. Each replay below issued the same player commands until capture. The first alternative changed the stance to Attack-move at the next whole second. The other kept Stand Ground. It waited to send a full army to a previously seen outpost until ten non-scout troops were alive. Scouts could keep exploring.

| Board | Level | Capital captured (s) | Posts left at capture | Attack-move win (s) | Stand Ground with a larger party win (s) | Both changes (s) |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 73, raid | Medium | 967.80 | 2 | 1,131.05 | 1,268.05 | 1,131.05 |
| 3436, strategic | Medium | 1,607.40 | 2 | 1,766.05 | 1,908.05 | 1,766.05 |
| 3436, strategic | Hard | 976.85 | 3 | 1,106.60 | 1,348.05 | 1,106.60 |
| 8581, raid | Medium | 1,091.10 | 2 | 1,222.05 | 1,331.05 | 1,223.05 |
| 8803, strategic | Hard | 1,084.00 | 3 | Open | Open | Open |

All times run from the start of the game. The three alternatives in the table produced wins in 12 of 15 attempts. The [28 replays including the original runs](release/pressure/continuations.csv) use [ordinary game commands](../tools/outpost-review.ts) and no free resources. We retain the original open results in the tables above.

We tried four more strategies on each of the two new boards. The 8581 player had no Workshop and enough grain. The production variant therefore repeated the existing larger-party result. On 8803, the player captured the capital at 18:04 with 27 troops, including four catapults. The original controller stopped replacing siege engines. It eventually ran out of troops with six grain left and three intact posts. Buying grain through the market helped pay for more guards but left all three posts standing on Stand Ground and two on Attack-move.

Keeping an existing Workshop in use and continuing to train guards gave a different result. The controller tried to maintain four siege engines and up to 18 troops, waited for 15 before a new assault on a known post, and used the normal training queues. Stand Ground still left two posts after an hour. **Attack-move with continued production won at 20:18.05.** The player still had 13 troops. The replay file counts extra orders issued, including unsuccessful attempts. The original match stays open in the results.

## Deliveries, age costs and Great Hall tiers

Players and the main rival both use [the gathering clock](../src/sim/settlement.ts). A base load is 10 grain, 10 timber or 5 ore. The gathering part of a trip takes 3.6, 4.2, 5.4 and 6.6 seconds in Hearth, Banner, Crown and Legend. Walking to the resource and back adds time. A matching facility, its upgrades, court bonuses and research can raise the load. A higher age alone lengthens gathering time.

| Purchase | Grain / timber / ore | Seconds | Eligibility |
| --- | ---: | ---: | --- |
| Banner | 190 / 130 / 50 | 60 | House and timber yard |
| Great Hall II | 80 / 160 / 60 | 60 | Banner |
| Crown | 490 / 330 / 150 | 90 | Barracks and farm |
| Great Hall III | 250 / 400 / 175 | 90 | Crown |
| Legend | 1,080 / 685 / 340 | 120 | Store and range |

[Prices and prerequisites](../src/data/expansion.ts) apply to both sides. A player uses the Reading Room for a Hall upgrade. The rival checks its opening, existing project, hires and scout queue. Hall improvements use the project timer. The age ceremony has a separate timer. Two consecutive purchases can therefore finish in a different order. The ledger check compares every observed age and Hall payment with the price table in each resource.

| Level | Minute | Capitals | Median crew / buildings / posts | Delivered per minute G / T / O | Spent G / T / O | In store G / T / O |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Medium | 5 | 55 | 8 / 7 / 0 | 164 / 248 / 29 | 673 / 508 / 145 | 193 / 755 / 49 |
| Medium | 12 | 39 | 8 / 13 / 2 | 231.33 / 284.58 / 69.08 | 2,535 / 1,787 / 690 | 367 / 1,616 / 302 |
| Hard | 5 | 55 | 10 / 7 / 0 | 164 / 252 / 37 | 685 / 505 / 150 | 123 / 889 / 129 |
| Hard | 12 | 28 | 10 / 12 / 3 | 227.62 / 315.83 / 93.33 | 2,592 / 1,667 / 582.5 | 127 / 2,077.5 / 662.5 |

[Delivery and spending data](release/pressure/economy.csv). G, T and O refer to grain, timber and ore.

Each row includes only starts whose main rival capital still stood at that checkpoint. The delivery rates count ordinary loads divided by minutes elapsed. Totals for income, spending and remaining stock include market and shared outpost activity. Each entry is a separate median. Adding medians will not reproduce a particular account. The comparisons use the [individual checkpoints](release/pressure/checkpoints.csv), including surviving games at minutes 5, 12, 15, 25 and 40 plus the final result.

| Completed purchase | Medium, count and median seconds | Hard, count and median seconds |
| --- | ---: | ---: |
| Banner | 55/56 · 261.05 s | 56/56 · 280.55 s |
| Hall II | 54/56 · 373.55 s | 49/56 · 357.05 s |
| Crown | 45/56 · 678.05 s | 26/56 · 721.05 s |
| Hall III | 33/56 · 845.05 s | 17/56 · 835.05 s |
| Legend | 20/56 · 1,002.05 s | 9/56 · 1,023.05 s |

[Milestone and recovery times](release/pressure/progression.csv). Each median covers games in which the event occurred. A quick victory can end a game before later purchases become possible.

A potential idle second has a completed barracks, affordable basic guard, free bed, no pending recruit, room below the programmed field target and no recruitment rest. A commander may still need a different unit, a particular producer, or resources for another job. The share of observed capital seconds meeting those conditions was 4.5% on Medium and 4.7% on Hard.

These results support keeping the prices and gathering schedule. The [eight sessions](BETA_TEST.md) should test whether players can identify a raid, answer it and recover. Hard won more of the paired starts than Medium. That result cannot determine which setting a person will find enjoyable.

## Reproduce the comparison

Start in the new checkout. Set `NEW` to its absolute path, `OLD` to the comparison path and `RESULTS` to an empty results directory. Use an isolated checkout of `17bd985` and a second checkout of the released change. Install locked dependencies in both. The intervening commit `610c269` changed garden rendering, its data and the associated checks and documentation. The [main rival](../src/sim/rival.ts) uses separate [capital](../src/sim/battle.ts) and [outpost](../src/sim/realm.ts) events. [Save handling](../src/match.ts) recognises older states. For the earlier build, copy the new measurement scripts below into a throwaway checkout and keep its `src` and `tools/competitive-player.ts` intact.

```sh
cp tools/pressure-source.ts tools/pressure.ts tools/after-raid.ts tools/raid-fixture.ts tools/raid-checkpoint.ts "$OLD/tools/"
cp tools/operation-match.mjs tools/operation-balance.mjs tools/outpost-review.ts "$OLD/tools/"
mkdir -p "$OLD/docs/release"
cp docs/release/blossom-orders.jsonl "$OLD/docs/release/"
(cd "$OLD" && bun tools/raid-checkpoint.ts "$RESULTS/old-save.json.gz")
```

Use absolute paths and run each build once. Use a single process at a time.

```sh
for version in before after
do
  root="$OLD"
  if [ "$version" = after ]; then root="$NEW"; fi
  (
    cd "$root" || exit 1
    for series in orders rematch field holdout reserve validation
    do
      bun tools/pressure.ts "$RESULTS/$version" "$series" || exit 1
    done
    bun tools/after-raid.ts "$RESULTS/$version" || exit 1
    bun tools/operation-balance.mjs "$RESULTS/$version/operations" 1 981 720 1 --blossom
  ) || exit 1
done
for group in field holdout reserve validation
do
  for policy in original move gather gather-move
  do
    bun tools/outpost-review.ts "$RESULTS/after/$group" "$policy" > "$RESULTS/after/posts-$group-$policy.jsonl"
  done
done
for policy in market both siege siege-move
do
  bun tools/outpost-review.ts "$RESULTS/after/validation" "$policy" > "$RESULTS/after/posts-validation-$policy.jsonl"
done
python3 tools/pressure-report.py "$RESULTS/before" "$RESULTS/after" "$RESULTS/summary" --follow-up --validation
```

The [duel list](release/pressure/duels.csv) includes the setup, strategy, observed timings and both outcomes. [Results by set](release/pressure/results.csv) include both denominators. [Changed matches](release/pressure/variants.csv) also include the intermediate variants. The first three used the earlier global demolition score to gate production. To reproduce them on the earlier checkout, use the same paid-plot and construction changes. Omit the call to `supplyBanner` for repairs alone. Set the trade floor to 750 for the early rule and to 2,455 for the budget rule. In the timer trial the capital’s repair delay ended immediately after 60 quiet seconds, even with repairs pending. In the alternative trial the Medium timing differs at Crown. Pass these folders as `--repairs`, `--early`, `--budget`, `--timer` and `--alternative` to the [report script](../tools/pressure-report.py).

A saved replay records ordinary player orders, starting state and the build identifier. When reusing results, [the source check](../tools/pressure-source.ts) compares both the revision and the working simulation, data, strategy and fixture files. The [runner](../tools/pressure.ts) checks both sides’ stock and carried goods. The game sends no match data to an external service. The [archived save](../tests/fixtures/17bd985-raid.json.gz) is a disposable game produced by [the checkpoint script](../tools/raid-checkpoint.ts).

### Checking a return to the previous release

For the integrated beta, use `849b39e` in a disposable copy at `PREVIOUS`, with its dependencies installed. Set `RESULTS` to a new absolute directory. Use a copy made from a Git archive so this does not change a working checkout. These commands compare three [unfinished barracks](../tools/raid-rollback.ts) and 60 [ordinary saves](../tools/save-probes.ts) per direction. Both copies read the same test directories.

Vikings and Axiom on Medium have both lost their original builder and a Grain gatherer at the moment of saving. A survivor has switched jobs. Hard Axiom has already bought two replacements. The reader checks the full saved position, another 100 ticks, then the crew, stock, plots, builder and tick after another 40 seconds.

The original `610c269` exercise predates the new rival rules. Read the [integrated results](RELEASE_REHEARSAL.md#save-and-repair-comparisons) before testing that version or `050fa9f`. They can load the fixtures but will make different decisions. Copy a save before changing versions.

```sh
cp tools/raid-rollback.ts tools/save-probes.ts "$PREVIOUS/tools/"
bun tools/raid-rollback.ts write "$RESULTS/rollback"
(cd "$PREVIOUS" && bun tools/raid-rollback.ts read "$RESULTS/rollback")
bun tools/save-probes.ts write "$RESULTS/new" --flight
(cd "$PREVIOUS" && bun tools/save-probes.ts read "$RESULTS/new" --flight --vault)
(cd "$PREVIOUS" && bun tools/save-probes.ts write "$RESULTS/earlier" --flight)
bun tools/save-probes.ts read "$RESULTS/earlier" --flight --vault
```

Repeat the reads without `--vault` for direct slot access. For a full list of differences, add `--observed "$RESULTS/a-new-directory"` to a save probe read. Use a fresh path for each reader and method. This writes each generated pair of game states for comparison with the corresponding fixture’s `expected` array. The command still fails if any state differs. Without this option it stops on the first mismatch. Never use a player save or share a vault for this test.
