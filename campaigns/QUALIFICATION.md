# Campaign checks on main · 29 December 2026

**Contains spoilers for both campaigns.** See the [phase tracker](../docs/PROGRESS.md) for what players can try and [deployment history](../docs/RELEASE_STATUS.md#verified-deployments) for the corresponding public beta. Tests below use isolated profiles or a process-local save store. No player saves are included.

## Escape from the supper

On `849b39e`, `bun tools/storyCasting.ts 6` tested each ordered pair of 20 distinct leads and 19 possible friends twice. The rival was the first remaining court. Orders A and B in each pair shared the same five prior decisions, seed and command delay. Seeds were 9, 79468 or 298784. Delays varied between 0, 30, 60 and 120 ticks. The simulation runs at 20 ticks per second.

| First rescue | Wins | Ticks from rescue to opening, min / median / max | Longest wait for the other rescue | Queen HP at quay | Shots |
|---|---:|---|---:|---:|---:|
| Admirals | 380 | 117 / 156 / 242 | 699 | 155–185 | 2–3 |
| Riders | 380 | 119 / 209 / 309 | 759 | 80–185 | 0 |

[All 760 results](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/prison-cast-849b39e.csv) include 15,751 checkpoint reads. Every party brought two distinct escorts and a living queen to the quay. In the first layout 146 riders could open the grille in exactly the 80 ticks needed to turn the winch. With the new approach every party travelled first. Even the fastest needed 119 ticks. The second release always beat the 1,600-tick deadline.

### Why some times changed

The [32 timing trials](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/prison-32-849b39e.csv) repeat [the earlier run](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/prison-handover.csv) at 0, 60, 120 and 240 ticks of delay across both entrances, both passages and both orders. All 32 won with 512 checkpoint reads. All 16 admiral runs matched exactly. In 15 rider runs at least one timing changed. The 240-tick gallery route after `BAAAA` finished with 95 HP instead of 170. The second rescue took at most 947 ticks across both orders.

[Eight deliberate withdrawals](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/retry-eight-849b39e.csv) reproduced all four royal and four hostage losses at the [original ticks](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/prison-retry.csv). Each retry kept the order, returned to the split at phase 2 and won without earning an ending. Only the four rider victory times changed.

In an isolated copy of `849b39e`, restoring only `e257903`’s `src/sim/march.ts` and corresponding riding multiplier in `src/sim/battle.ts` reproduced every field in both earlier tables, including the 170 HP. Integrated main applies the mounted speed once, including during pursuit. We retained that shared rule. These runs exercise scripted orders. A player may split or withdraw differently.

### Save compatibility and sound

- Reopened and completed 54 generated saves made with the earlier five-stop route, without asking for an order twice. The reconstructed tick 469 save returned to phase 3 with A committed and finished at tick 936. The archived ending stayed `BAAAABBA`. See [how to recognise old saves](HANDOVER.md#older-crown-6-saves).
- The [browser check](../tests/storyOrchestra.spec.ts) opened the orchestra from a real phase transition, issued the march and observed the live audio calls, objective text and next order. Chrome registered four click transients at offsets 0, 16, 32 and 48 ticks. The old counter rounded down, so the first knock showed zero and the last count never appeared. The corrected display showed 1/4 through 4/4. The gallery path remains silent for that cue.
- The [render checks](REVIEW.md#the-escape-on-integrated-main) use the actual actors. No new speech, recordings, save keys, movement rules or balance changes were needed for the escape. Timing tests establish that the sounds play in sequence. A human listener should judge volume and intelligibility against the score.

### Keyboard and camera checks

The [cinematic test](../tests/storyCuts.spec.ts) opened two genuine chapter records with seed 9. On 1280 × 720, Hippolyta Hotness and Dee Frag took the tables and the orchestra before the admirals. On 1024 × 640 with reduced motion, Casablanca Blanca and Stella Plasma took the signet and gallery before the riders. Both casts had Yrsa Major as rival. The committed choice comes from a completed simulation of that operation.

Left and right arrows moved between the signed plate and the close-up. Reloading kept the correct signature, cast, caption and keyboard focus. At each checked frame the centres of all active buttons were reachable. The matching gun or rider shot was followed by the loaded throne and the stagehands. The cinematic sound observer recorded four knocks during the turn and one clash at the paired gun flash. The reduced-motion frames preserved the passing column and the riders behind the guns. Both records retained the correct rescue order, with no premature ending in history. The tests ran in Chrome on a production build of the changes to `849b39e`.

### Orders on the field

The [field checks](../tools/storyFields.spec.ts) in Chrome used both 1280 × 720 and 1024 × 640 with reduced motion at the smaller size. All 30 scenarios passed on the revised field. The first 14 per width used Japan, Egypt and the Vikings at seed 9. Each loaded an actual march, sought a live post or objective, checked the command strip against the map, stocks and other buttons, then gave a March order. The pictures include the selected units. The last case used joint ownership and the Takeover perimeter to keep the two formerly duplicated fixtures independent.

| What the player sees | Fixture names |
|---|---|
| Cordon, defence at the tables and the signet | `cordon`, `firstTable`, `ring` |
| Captain turning, gallery closed and partway up | `musicbox`, `sideGate`, `galleryOpen` |
| Prisoners, the cutter and the paired guns | `admiralty`, `saddle`, `cutter`, `discharge` |
| Wheel in motion, grille raised and both companies out | `handle`, `lifted`, `release`, `rearguard` |
| Takeover chapter 11, Shah at the perimeter | `opened` |

Use the held count or the moment the guns fire to prepare this checkpoint. The screenshot follows a real pan and the simulation keeps moving while Chrome draws, so the exact frame can vary.

### Following the movement

The [comparisons](REVIEW.md#the-escape-on-integrated-main) follow the same models through the scenes. The local inspection used three separate checks.

- Drove `prisoners` with the simulation through 7,424 ticks across four wins. With an Amazon lead, seed 9 and a 30-tick order delay, Axiom and Pelagia took the orchestra. Egypt and Morocco took the gallery. The horn pivots stayed fixed while the bells turned. The two gun runs fired six paired volleys in total. Restoring after 2, 8 and 14 ticks of each flight reproduced both positions in all 18 cases. The other two runs operated the winch and never fired. A separate in-game capture followed the Japanese lead’s second salvo from tick 560.
- Drew eight shots for each ordered pair 14/19, 13/18, 19/17, 17/13 and 18/1. Inspected 654 frames, sampling every tenth of a second for the first pair and adding the firing and reduced-motion poses. Followed the cuff, ring, lettering, gun flashes, mounted escort, chair sling, deck and crank. The largest measured separation between paired points was under 0.0004 world units, at the crank. The first inspection script looked for the veterans in the prop inventory. Reading their actual troop models fixed that test.
- Compared 20 signatures, all 20 moored ships and the clearance required on each. The first pass exposed collisions with stern roofs and raised decks. A removable wooden platform now sits over the benches. The queen has the forecastle on the junk and cog. The [deck test](../tests/storyDeck.test.ts) checks real hull triangles for obstructions over the platform and the queen’s place. Rechecked the hoist, approach and landing from both sides. None of these adjustments change skirmish boats or the cast selected by the player.

## Return to the capital

The buildings belong to the player's court. The banner and field orders identify the occupier until the six-second hold is complete. Then the player can give the seventh order. Losses leave all six earlier decisions intact. The direction, relief and mobilisation come from orders 2, 6 and 1 respectively.

Run `bun tools/storyCasting.ts 7` on main. Each of the 380 ordered pairs played both choices. With seeds 9, 79468 and 298784 and delays of 0, 30, 60 and 120 ticks spread across the pairings, all [760 runs](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/gate-cast.csv) reached the right capital and won. The 11,140 checkpoint reads include two extra checks for each rescue, one at release and one at completion of construction. Orders within a pair used the same map, earlier decisions and delay. The spread below measures time to victory with that mix of delays. It does not rank the tactics.

| Way in | Relief | Rally | Wins | Ticks, min / median / max |
|---|---|---|---:|---|
| Mill | Ship | Ovens | 100 | 756 / 867.5 / 1,117 |
| Mill | Ship | Builders | 98 | 1,076 / 1,236 / 1,430 |
| Mill | Riders | Ovens | 100 | 715 / 838.5 / 1,249 |
| Mill | Riders | Builders | 102 | 995 / 1,229 / 1,532 |
| Quarry | Ship | Ovens | 80 | 650 / 709 / 877 |
| Quarry | Ship | Builders | 98 | 976 / 1,034 / 1,212 |
| Quarry | Riders | Ovens | 80 | 610 / 725.5 / 934 |
| Quarry | Riders | Builders | 102 | 896 / 1,023 / 1,250 |

The slowest pair used Egypt, Greece and the Vikings (courts 1, 8 and 0), seed 298784, earlier orders `AABAAB` and a six-second delay. The six villagers were freed at tick 893 and work ended at 1,129. The hall fell at tick 1,532 (76.6 seconds). Both orders became available after the hold.

During the [first pass](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/gate-first-pass.csv) a field inspection showed that map snapping put six captives on just two cells. The new rescue formation puts the six behind the grille on six separate cells. All 400 rescues freed the workers on the same tick as before. The walk changed 398 finishing times, from 52 ticks earlier to 5 ticks later. The median shift on these rescue routes was 20 ticks earlier. Both decisions remained available after every victory. The 360 veterans’ runs matched throughout.

[An extra 64 trials](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/gate-delays.csv) used seed 9 with the same eight combinations twice at each of four delays. The cast rotated from Amazons against Axiom with Japan as third court. The armies won 48 of 48 when waiting up to six seconds at each marker. Waiting twelve seconds cost five ships. The quarry can fall to the starting guard before the first order. The ship then starts its approach immediately. The revised briefing and live orders call for a rush on the guns and show the actual hull. The first revision matched every timing row from `f41bce4`, including all five losses. Giving each prisoner a separate square changed 29 finishing times, between 45 ticks earlier and five ticks later. All changes were on the rescue route. Every loss and all 32 veteran runs stayed the same.

[Eight deliberate withdrawals](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/gate-retries.csv) used the Japanese lead and Egyptian occupier. Try `bun tools/storyRetries.ts byoc7 1 ABAAAA`, then replace the last two arguments with `3 AAAAAA`, `3 BBAAAB` and `4 AAAAAB`. The two ship losses retried at tick 47. The building and two hall timeouts each retried at the start of their own objective. Moving the six workers advanced the last retry on the riders’ route by 30 ticks, exactly when the preceding objective now ends. Both possible seventh orders won in each case. No loss recorded a vote or an ending.

[The focused tests](../tests/storyHome.test.ts) exercise the captive selection and vision rules, mismatched owners, invalid builder counts, the one supply grant, player placement, cancellation and the loss of an original worker. All six villagers must reach the barracks. A hand-placed building in the area counts once. The normal bill is 30 timber. The veterans rally at the ovens without a rescue or a building bill. The [field comparisons](REVIEW.md#the-occupied-capital) show the orders, workers and buildings in Chrome.

### Continuing the old assault

[The save checks](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/gate-compatibility.csv) used the source from `849b39e`, the public Phase 3 beta, for the older side. The Amazons faced Axiom with Japan as third court, seed 9. Combined all eight routes with both final orders and sent March at 30 ticks. Wrote the version 1 records in memory on entering a phase, at elapsed ticks 1, 25 and 70 when available, at the reveal and at victory. Each side read the same record. The current reader retained every battle and attached retry. Continuing the actual orders matched the original victory tick in all 296 cases. This includes 84 starts with the old two-cell prisoner placement and empty roll, and 16 closing scenes. No personal saves were read or uploaded.

## Rescue at the quay

Run `bun tools/storyCasting.ts 1`. Every one of the 380 ordered pairs played both choices. The first unused court played the rival. The seed and waits followed the same three seeds and four delays as the escape above. The wait applies at each new objective. The clock runs at 20 ticks a second.

| Delay before each order | Wins | Final tick, min / median / max |
|---|---:|---|
| Immediate | 160 | 630 / 656 / 656 |
| 1.5 seconds | 200 | 698 / 717 / 729 |
| 3 seconds | 200 | 777 / 800 / 820 |
| 6 seconds | 200 | 980 / 1,006 / 1,016 |

The [first pass](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/island-first-pass.csv) on `bcd4651` found six workers sharing two squares. In [the repeat](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/island-cast.csv) every passenger has a separate square. That count was the only column that changed. Both passes made 16,712 checkpoint reads. All 760 rescues took the volley 94 ticks after the turn. The first passenger boarded 44 or 45 ticks later, the baker another 50 ticks after that. The ship finished with 118 to 163 HP.

In 756 runs the scout dropped the crown and the escort picked it up two to four ticks later. For a longer interruption, [the separated escort](../tests/storyEscort.ts) sent the reserve back to the ledger. Only the carrier headed for the bridge. Loading at tick 284 restored the crown where it fell. **Recover · Crown** called the escort over and **March** continued the crossing. The browser check used Japan as lead, Egypt as friend and the Vikings as the enemy, with seed 9. The [six additional withdrawals](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/island-retries.csv) tested a thief escape and both timeouts in the same cast. Use `bun tools/storyRetries.ts '^byoc1$' 0 ''` and repeat with 1 and 2. Two retries started at tick 0, two at 211 and two at 522. All six finished at 740, with the original first choice still open until the ceremony.

The [older records](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/island-compatibility.csv) used `849b39e`, Amazons, Axiom, Japan, seed 9 and a 30-tick wait. All 26 island records and 70 records from the three final battles resumed on the same tick and won on the original tick. That includes all 30 records from Pact, using both the prison and the harbour. Each final pair retains the chosen tactic. See [the record format](SAVES.md#rescue-at-the-quay).

### When the scout falls behind

[Longer waits on the island](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/island-delays.csv) used seed 9, the Amazons as lead, Axiom as friend and Japan as rival. Both choices won with waits through 120 ticks. In ten attempts with waits of 240 to 480 ticks a guard pinned the thief, but the scout stopped short and the minute ran out. At 600 and 780 ticks the thief escaped at tick 761. Neither loss earned a choice.

The pursuit has two jobs. A guard can stop the thief. A living scout still has to take the crown. The earlier order panel showed a complete count while the scout was out of reach. The marker, map, count and **March again** instruction now follow the same condition as the objective. If the scout has fallen, a substitute can still take the crown.

[The 48 interceptions](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/island-intercept.csv) used the same cast and a second run with Japan, Egypt and the Vikings. Both used seed 9, a wait of 210 to 600 ticks before March and 30 ticks at subsequent posts. Compare a single order, a reload and second order 80 ticks after a guard arrived alone, and orders every 80 ticks during the chase. In both casts, all six waits from 235 through 480 needed help. A second order after loading caught the thief in all twelve. At 210 ticks one order was enough. At 600 no order could reverse the escape. The guard could buy time without earning the crown.

[A second set of 48 trials](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/island-bridge.csv) followed the reload policy to the bridge. The order was sent 30 ticks into the crossing. Five approaches left ten guards at the post and a carrier 5.66 units from the centre, just beyond the 5.25-unit delivery radius. Waiting let the clock expire. In each case loading at 350 ticks into the crossing and using either **Rally carriers** or **March** delivered the crown. No extra help or change of range was needed. A dropped crown still needs recovery. Only a carried crown at the crossing can mark the bridge held. [Regression tests](../tests/storyRescue.test.ts) exercise both orders and the separate scout rule.

The guard can reach the last landing ahead of the carrier, too. Send the first March to the whole party at each of the first two posts after 30 ticks. At the quay leave the crown on the bridge and send the rest ahead. The guards arrived ten ticks later. The crown was still 11.60 units from the landing with Japan in front, 11.63 with the Amazons. Both older panels marked it held. After a reload 100 ticks later, either order brought the crown in. The ceremony began at tick 789 for Japan and tick 803 for the Amazons. The revised marker and panel keep this landing open until delivery. [The two fixtures](../tests/storyEscort.ts) use the ordinary march commands and real pickup and reload rules.

## The procession through the locks

Run `bun tools/storyCasting.ts 4`. The two choices in chapter four happen **after** the chase. It is the third earlier order that sends the riders (A) or provides the signal (B). For each of the 380 ordered pairs, both subsequent choices use the same battlefield. All counts below include both choices. Do not interpret them as 760 independent balance samples.

| Route | [First pass](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/lock-first-pass.csv) | [Revised run](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/lock-cast.csv) | Boat HP left | Won on tick |
| --- | ---: | ---: | ---: | ---: |
| Riders | 376 / 376 | 376 / 376 | 45–105 | 979 |
| Private signal | 308 / 384 | 384 / 384 | 15–120 | 442–738 |

The previous **March** moved the entire bank guard during the counterattack. At 120 ticks of delay at each stop this sank the boat in 76 of the 102 signal runs. Keeping only archers in position still lost five of 51 pairs. Holding troops already covering the bank helped, but regrouping the reinforcements put them in the wrong lane in those same five pairs. The intermediate run finished 750 of 760. An attempt to filter out the defenders before assigning targets also produced an empty group. The final dispatch preserves the lanes, sends a relief party and keeps the stationary defenders at their post. A normal direct order still lets the player move anyone on shore. No change to damage, hull strength, enemy numbers, other difficulties or the six-second hold.

All 760 finished with 10,562 reads. The six other changed times were improvements of 15 ticks for 8 / 1, 8 / 17 and 12 / 5 at 120 ticks of delay. Both routes needed two real passengers with a third soldier on shore. The signal intercepted the barge on ticks 262–400 in these runs, between z −6.704 and −13.040. The button for time remaining now centres on the interception when the barge is alongside. The riders' boat waits nearer z −40. The gate can close before the boat has a crew.

### Missed boarding and retry

- [84 split parties](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/lock-party.csv) used the Japanese lead, Egyptian ally, Viking rival, seed 9 and the riders. Sent zero to three archers on ahead. The first party left 30 ticks into the lock objective. Additional orders were sent at the listed absolute ticks, or withheld at zero. There were 33 boardings, 30 escapes and 21 sunk launches. One sentry could keep the bank without filling the boat. With two, the first passenger could lose the ship while the second kept watch.
- `tests/storyBarge.test.ts` restores the closed gate with one sentry. Calling the rest on tick 1,115 puts the second guard aboard on 1,141. The 120th tick of the hold is 1,260. A call on 1,116 loses on 1,261. Leaving the gate open lets the vessel through at 860. The clock stays accurate through both pauses at 344 and 602.
- [Ten losses and ten successful retries](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/lock-retries.csv) tested both orders at both rider checkpoints and all three signal checkpoints. Returning to the pursuit never preselected the fourth decision.
- [84 earlier saves](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/lock-compatibility.csv) from `849b39e` covered eight pursuits. All reopened. All eight finished on the original tick.
- [72 timings](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/lock-delays.csv) covered both approaches, two casts and 18 delays of up to 870 ticks. The barge got away 37 times. The 35 crews that boarded had to hold the bank. These were deliberate waits, including cases past the final lock.
- On both routes, withdrew the bank guard 21 ticks into the hold. A saved and restored zero hold retained the original interception time and both passengers. The next **March** had to earn the full hold again. Both parties made it. Old sail and disembark orders were blocked.

## The keeper and the last reply bird

Run `bun tools/storyCasting.ts 5`. Order four selects the front door or the back stair. Order five is taken after the reveal. Each pair of rows therefore shares its fight. All 380 ordered casts finished on the same tick and with the same army as in the [first pass](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/aviary-first-pass.csv). The [repeat](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/aviary-cast.csv) reads four more checkpoints in each run, bringing the total from 9,880 to 12,920. Every pigeon travelled with a different guard from the keeper.

| Approach | Wins | Entrance tick | Keeper freed | Bird freed | Start of last hold | Finish |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Printed passes | 376 / 376 | 117–245 | 229–487 | 336–724 | 489–1,031 | 608–1,150 |
| Back stair | 384 / 384 | 160–289 | 301–555 | 411–794 | 559–1,096 | 678–1,215 |

### Detours and the kitchen deadline

The comparison uses Japan with Egypt against the Vikings and Amazons with Axiom against Japan. Both casts used seed 9, orders `AAAA` and `ABBB`, and 30 ticks of initial delay on ordinary legs. The six cases are an ordinary party, a missing keeper, two wrong lofts, a missing pigeon at delivery and a missing keeper at delivery. `late` counts waiting ticks at the split or at the start of the cage objective. `status` records whether the game falsely claimed control while an escort was still away. An empty field marks an ordinary party.

- The [old indication](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/aviary-control.csv) turned green for all 60 split parties. The corrected marker stayed incomplete in all 320 splits in [384 trials](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/aviary-delays.csv). All 72 comparable times and outcomes matched. The ordinary door, guard and captive rules still apply. Entering an unsealed loft uses up travel time without imposing another penalty.
- All six cases on both routes and both casts still reached the reveal after waiting 1,200 ticks. Longer waits brought the totals to 261 reveals, 89 lost birds and 34 late deliveries. Rescuing the pigeon cancels the kitchen clock. Delivery has its own 1,800 ticks, including a continuous six-second hold.
- `tests/storyAviary.test.ts` returns the keeper from the north loft after 1,352 ticks of waiting on the front route and 1,309 on the back route for Japan. The sixteenth tick at the seal falls on tick 1,800. Both saves still work at that boundary. One tick later in either trial, the kitchen takes the bird.
- [Sixteen retries](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/aviary-retries.csv) failed and recovered at all four stops on both approaches and both orders. The fifth order stayed open. [136 records](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/aviary-compatibility.csv) across eight runs on `849b39e` reopened with the same checkpoint and finished at the old tick.

## The signal tower and the palace

`bun tools/storyFinales.ts Crown` runs each of the 380 ordered pairs twice with each of the two chapter 7 benefits. It rotates a third court seven places on, or thirteen when the first rotation would duplicate the friend. All 20 appear as rivals. The four versions of each pairing share a seed and delay. The seeds are 9, 79468 and 298784. Each of four delays (0, 30, 60 and 120 ticks before ordering each leg) occurs in 380 runs. Saves are reloaded during the fight. The additional reads check the launch, the breach and the penultimate tick of the hold.

[Before](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/title-before.csv), five of 1,520 attempts timed out at tick 5,275 with ten survivors. The five shared Persia as friend, the safe landing, the coffin and a six-second delay. Reissuing the palace order with the old rules at tick 978 recovered all five at tick 1,340. The default order had left half the army at the captured signal tower while the other half faced both the palace garrison and the reserve. Pressing March after casualties reassigned soldiers by their position in the surviving army, sometimes stripping a post that was already safe.

[Now](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/title-cast.csv) one section stays at the tower. Once the doors open, March uses the posts and destinations of the survivors. It sends spare soldiers first. No additional soldiers, health, time or weaker opposition. The player can still direct individual units. The hold only starts with both posts clear. A single enemy at either post or a withdrawal resets it. There were 216 interruptions during the 1,520 victories and 19,000 successful record reads.

| Chapter 7 | Chapter 8 | Wins | Interrupted holds | Finish tick, min / median / max |
| --- | --- | ---: | ---: | --- |
| Safe passage | Water gate | 380 | 103 | 750 / 881 / 1,062 |
| Safe passage | Stair | 380 | 23 | 785 / 936.5 / 1,202 |
| Bearers | Water gate | 380 | 46 | 696 / 890.5 / 1,142 |
| Bearers | Stair | 380 | 44 | 783 / 957.5 / 1,221 |

A second test ordered one section off a post after the relief column was defeated. We saved when the ring emptied and used just that post’s March button. [Earlier orders](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/title-detour.csv) took defenders from the other site 40 times in 48 attempts, including every attempt to retake the palace. One tower order left the palace deserted. [The same 48 withdrawals](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/title-returns.csv) now recover with zero soldiers transferred away from the held post. `tests/storyRetake.ts` uses normal moves. `tests/storyTitle.test.ts` checks the resulting fight, the last tick, the pass or recall, the garrison and the landing list. `tests/storyInterventions.test.ts` tests an enemy contesting each post on the last tick.

[118 checkpoint reads from the live beta](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/title-saves.csv) kept the earlier orders. The 78 positions preceding the final dispatch finished 25 to 99 ticks sooner. The other 40 kept their finish times. We also [recovered all five stalled attacks](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/title-resume.csv) from three saves each. With one new palace order at ticks 978, 1,128 or 1,848, the final hold ended at ticks 1,349, 1,534 or 2,275. At least six guards stayed inside the tower ring. The first isolated transfer attempt omitted the destination map. That produced invalid paths on a skirmish map. We discarded those results and repeated the transfers after generating the destination theatre, as the game does on load.

The tests also isolate one surviving sentry. A soldier could no longer march from the tower to the palace without leaving the tower. The orders now explain how to bring in another. Building a barracks using two workers spent timber. Enlisting a guard spent grain. Both a reload of the queue and losing the last sentry with a guard still in training kept the battle open. The new guard took the palace while the original sentry kept watch. With no replacement, army or stock, the same position correctly ended in defeat and could not be saved as a win.

The [six previous retries](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/title-retries.csv) and [six current ones](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/title-repeat.csv) exhaust the entrance, tower and palace timers once for each tactic. The final order stays committed on every retry. On seed 9 and prefix `BAAAABB` the new finish times are 878 and 966. Rechecked the eight standard routes with waits of zero, 60 and 120 ticks.

## The three masts

A controlled approach sends one section to each mast. The enemy attacks the exposed harbour after 80 ticks of combined control. Leaving a post during the approach pauses this countdown. The six-second hold begins only once the column is defeated and restarts from zero if a guard contests a post or the player withdraws.

### What the original battles exposed

[The old rules](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/masts-before.csv) timed out in 17 of 1,520 runs. Each used the marines and the admirals. All 17 reached the counterattack. A defender who survived a broadside could heal six HP every second. The cannon applied 32 damage every six seconds without recording a hit for recovery. The defender could heal 36 between those shots. Setting the existing `struck` tick on impact brought cannon fire under the ordinary recovery rule. The original force, grouping, damage, firing interval and hold length stayed in place.

[Before](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/masts-split.csv) every one of 72 recapture orders moved at least one soldier out of a different post. The test armies were strong enough to win anyway. [After](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/masts-retake.csv) no order moved a sentry away from either of the other occupied masts. All 72 won. Each trial left the chosen mast at least 48 ticks into the hold, waited for the ring to clear, reloaded and issued one March. A second trial took the third soldier away from a three-person watch. Two could not start a hold. A loose third soldier could retake the vacant post. [Saved positions and recovery](SAVES.md#the-three-masts).

### Outcomes with the revised hit record

[All 1,520 runs](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/masts-cast.csv) finished after exactly 120 consecutive ticks of clear control. The run covered the same 380 ordered pairs, 20 rivals in rotation, both choices in chapter 7 and both final tactics. There were 15,200 successful reads. Each pairing called the rival to the harbour once for each passage. All 760 of those land battles finished on the same tick as before. On the naval route, the 17 timeouts cleared, 741 finished earlier and two finished one tick later. Recovery now respects the most recent hit even when another soldier takes the target.

| Chapter 7 | Last order | Wins | Final tick, min / median / max | Troops left, min / median / max |
| --- | --- | ---: | --- | --- |
| Marines | Admirals | 380 | 737 / 827 / 1,034 | 11 / 14 / 15 |
| Marines | Rival | 380 | 846 / 979 / 1,153 | 15 / 18 / 19 |
| Recall | Admirals | 380 | 685 / 756 / 902 | 13 / 16 / 16 |
| Recall | Rival | 380 | 767 / 889 / 1,088 | 18 / 19 / 20 |

The reference routes gave another 24 wins at delays of 0, 60 and 120 ticks with 192 checkpoint reads. [Four deliberate withdrawals](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/masts-retries.csv) ran out of time, kept their selected tactic and restarted at the correct approach or group of masts. All four then won. This driver repeats March if no hold is underway. With those repeat orders the admirals finished one tick later and the rival 107 ticks earlier than before. The isolated retakes above cover the difference.

To repeat, use `bun tools/storyFinales.ts Courts`, `bun tools/storyRoutes.ts 60 '^Courts$'` and `bun tools/storyRetries.ts '^Courts$' 1 AAAAABB`. Repeat the withdrawal at phase 0. For the cast rerun on the shared Mac we added idle time between cases only. The simulation rate and inputs stayed the same.

[Film and field review](REVIEW.md#first-class-postage). The first 16 browser views passed, but the garden view showed a marker drawn on top of a command. At both widths the Castle button now stays above a marker. Retested the garden, a vacant mast, an army with only two guards and the dropped crown. Reload preserved the caption timing and the focused button in the normal and reduced-motion endings.

## The last boat

The queen steals the standards, sends the recall and keeps a second section at the moorings. The captain leads six prisoners away or the baker organises the families while the queen stays to open the boom. A single order for the prison or boom must leave the existing watch on the quay. A direct order can still take them away.

### Why families fell

[Before the change](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/quay-before.csv), 1,404 of 1,520 runs succeeded. All 760 captain’s routes worked. The baker succeeded on all 570 approaches with waits up to three seconds but only 74 of 190 with a six-second delay. That delay applies to every new objective, including the return to the landing.

In the first failure, [March took all five defenders](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/quay-trace.csv) at tick 945. The families reached the landing at 1,152. Guards attacked from the bridge at 1,232. By 1,392 the second passenger was dead. The first boarded at 1,430. The game reported the loss at the next boarding attempt at 1,440. The revised game offers a retry as soon as any of the six falls.

In a [comparison of five orders](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/quay-plans.csv), leaving one soldier behind got all six aboard but sometimes left the landing exposed. [Repeating the 116 failures](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/quay-watch.csv) confirmed it. Both a single soldier and a pair got everyone away. With just one soldier, 114 of the 116 landings were left empty during the attack. With two, none were. March now keeps up to two soldiers actually at the landing, capped at half the available army. It never brings back a soldier sent elsewhere. The same guard still attacks and the last hold still takes six seconds.

### Send the standards

A second issue was visible while the flag bearer was still in the yard. [Sixteen split parties](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/quay-split.csv) held the recall post without the standards. All sixteen got a green marker before the bearer arrived, across 2,888 ticks. The marker now waits for the real carrier to reach delivery range. The landing has its own separate status. The link to the bearer works both while they are moving and when someone drops the flag.

The last pair could lose the landing for a second reason. If a replacement bearer was second in the column, the original March order sent neither soldier to the landing. The standard now stays with the recall group. When a party has to retake a post, it uses the soldiers already at that post or heading there, then the loose ranks. A lone bearer cannot hold both posts.

[All 160 delayed carriers](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/quay-carrier.csv) returned to the recall on an order sent to the bearer alone. No false signal during 20,124 ticks without the standard. All 160 reached the landing with two sentries in position and rescued their six. In one of these extra trials the landing later went unguarded for a single tick during combat. These trials changed the timing of the recall. The original 116 cases above used the original approach.

[We ordered a withdrawal from one post](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/quay-posts.csv) during an active hold. We then reloaded and issued a single order to the vacant site. This covered all 20 casts, both earlier benefits, both posts and four groups. One group kept every surviving soldier, two used just the last pair with either file carrying the standard, and one used three soldiers. All 320 retook the post. No one left the opposite ring. The final six seconds started again from zero.

[With direct orders](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/quay-retake.csv) all 16 parties could leave the quay and return at the next objective. When players waited until the civilians were exposed, all eight parties from the boom could still save them. Without any relief, eight passengers fell and eight prison parties ran out of time. The prison column did not reach these passengers. A separate set of eight orders waiting for exposure there never fired and also timed out.

### The two orders

[All 1,520 cases](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/quay-cast.csv) reached the end with six passengers, a six-second hold and 30,400 successful reads in total. The same 380 ordered pairs, both earlier benefits, both tactics and the original delays produced these results.

| Chapter 7 | Last order | Wins | Final tick, min / median / max | Troops left, min / median / max |
| --- | --- | ---: | --- | --- |
| Marines | Captain | 380 | 1,077 / 1,296.5 / 1,658 | 7 / 11 / 12 |
| Marines | Baker | 380 | 1,019 / 1,254 / 1,614 | 7 / 10 / 12 |
| Recall | Captain | 380 | 1,098 / 1,292 / 1,678 | 10 / 13 / 14 |
| Recall | Baker | 380 | 1,031 / 1,270 / 1,702 | 8 / 11.5 / 13 |

Of the 1,404 earlier successes, 1,272 now finish sooner, 13 finish on the same tick and 119 take longer. The largest difference was 13.4 seconds earlier or 6.35 seconds later. After fixing the last pair, all 1,520 result rows matched the previous run with the two sentries, including the checkpoint counts.

[All 24 reference runs](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/quay-waits.csv) with delays of zero, three and six seconds passed, including 288 reads. [Eight deliberate timeouts](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/quay-retries.csv) returned to the right step. Each preserved an order already made and let the player choose one still pending. All eight ultimately earned their choice. To repeat, use `bun tools/storyFinales.ts Pact`, `bun tools/storyRoutes.ts 120 '^Pact$'` and `bun tools/storyRetries.ts '^Pact$' 3 AABAABB`. Repeat the withdrawal for phases 0, 1 and 2.

### Save and retry

[All 147 saved positions](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/quay-saves.csv) loaded and won. Of those, 69 finished at the earlier tick and 78 were up to 69 ticks faster. [A further 348 positions](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/quay-resume.csv) came from the earlier 116 losses. All three groups recovered after new orders. A player already at the launch had to send relief to the empty landing.

- [Saved orders and counts](SAVES.md#the-last-boat) · [Field and film review](REVIEW.md#the-last-boat)

## Miss Conquest

The Judges ending gives the orders to the Contender. Shah has to intercept the key bearer. Sari has to stop the guards locking the panel back in. Three judges and the fan must make the silver carpet. Players can use the shield wall or the chute. The six seconds at the carpet start again if anyone leaves.

### The two releases

Played both eliminations with Yrsa, Autumn and the pair. For each, the road, bearer and balcony votes made eight combinations. Tested each with both tactics and with orders held for zero, 60 and 120 ticks. Run `bun tools/storyContest.ts Judges 0 60 120`. [The first pass](Campaign%20-%20Neighbourhood%20Takeover/evidence/judges-before.csv) and [the repeat](Campaign%20-%20Neighbourhood%20Takeover/evidence/judges.csv) finished all 288 at identical ticks, with 6,312 successful reads per pass. The original issue was the signal. The release marker lit early in all 288. The score marker lit early in 222, for a total of 8,406 ticks with judges still on their way and 1,653 with only the fan outstanding. Both counts are zero on the repeat.

### Leaving the carpet

We moved each of the four escorts off the mark in turn and repeated after losing that escort. Each set covered both tactics, all neighbours and both Hostesses on both reference roads. [Originally](Campaign%20-%20Neighbourhood%20Takeover/evidence/judges-split-before.csv) all 96 living escorts came back but the other 96 recoveries sent every remaining soldier, pulling three good escorts off the carpet. Those battles were still in play 32 seconds after the order. [All 192 now finish](Campaign%20-%20Neighbourhood%20Takeover/evidence/judges-split.csv). One person moves, the other three stay. The living escort took 22 to 45 ticks. A replacement collected the fallen charge and got back in 81 to 113 ticks. These bounds describe the prepared positions in `tests/storyPanel.ts`, separate from the time to hold the carpet.

- [Earlier saves, waits and retries](SAVES.md#miss-conquest) · [Field and film review](REVIEW.md#miss-conquest)

## First out, last bow

A clear fountain could turn green with people still in the street. That happened in 282 of [288 earlier games](Campaign%20-%20Neighbourhood%20Takeover/evidence/crowd-before.csv). There were 18,117 early green ticks. The fan was missing for 13,077 ticks and a group was still walking for 10,836, including times when both were missing. On [the second pass](Campaign%20-%20Neighbourhood%20Takeover/evidence/crowd.csv) the marker waited for the hold in every game. All 288 wins stayed on the same tick, including the 48 games where the bearer dropped the fan. Both passes made 7,503 checkpoint reads each.

To repeat, use `bun tools/storyContest.ts Crowd 0 60 120`. Shah and Sari each led 144 runs with three neighbours, eight combinations of road, escort and court, two rescues and three delays. The lead took the west stand, the east stand and then either the band or the children. The fountain needed all three parties, the bearer and a six-second hold. The band still drew two of the three guards away.

### When the line breaks

[The 120 rescue cases](Campaign%20-%20Neighbourhood%20Takeover/evidence/crowd-split.csv) use prepared positions from `tests/storyFestival.ts`. After a normal pickup, move the army beyond the escort radius, put one opposing guard beside the party and let the game run five ticks. Compare two orders from the same save. Run `bun tools/storyAudience.ts` to repeat.

| Party | Lost after withdrawal | Arrived with help | Ticks to reach the fountain with help |
|---|---:|---:|---:|
| West stand | 24/24 | 24/24 | 116–118 |
| East stand | 24/24 | 24/24 | 220–222 |
| Band | 9/12 | 12/12 | 187–189 |
| Children | 6/12 | 12/12 | 53–57 |

In these cases two soldiers went to the named group. The first clear tick was 14 to 24 ticks after the order. The fan stayed with its own bearer. In the other 48 cases we moved the fan away during a real hold. All 24 living bearers returned in 35 to 68 ticks. Replacements retrieved the fallen fan and returned in 82 to 154 ticks in the other 24. All 48 completed the new hold. The simulation runs at 20 ticks per second.

[Transfers and retries](SAVES.md#first-out-last-bow) · [Field and film review](REVIEW.md#first-out-last-bow)

## There goes the neighbourhood

**29 December 2026.** Run `bun tools/storyContest.ts Street 0 60 120` for the [288 battles](Campaign%20-%20Neighbourhood%20Takeover/evidence/street.csv). For each timing, use both Hostesses, all three deeds, both tactics and the eight combinations of the last three votes. Compare the [same orders before the change](Campaign%20-%20Neighbourhood%20Takeover/evidence/street-before.csv).

| Orders | Earlier wins | Current wins | Checkpoint reads | Ticks marked held too early |
|---|---:|---:|---:|---:|
| All 288 | 281 | 288 | 7,141 | 0 |

The earlier marker turned green on 45,862 ticks in 283 battles while the fan or a rider was missing. Four joint armies lost the bridge and ran out of time. In two other battles both riders were in, but a replacement fan bearer stopped just beyond the arch. The separation clock kept running. In the last defeat Autumn left the carpet without a guard.

Yrsa now sends the first file to the wharf ahead of the marines. The rest of her company covers the bridge. Autumn holds the outpost. A solo owner leaves sentries with the first procession. Both fan guards march to the centre. The first change to the formation solved the original losses but stranded Autumn twice on a late order. Troops were already inside the outpost ring at the end of the road. They could draw out both attacks before receiving their first order. The river posts now distinguish the initial march from a recapture.

Every new run had both riders at the arch. The elephants faced three reinforcements after the extra delay. The carpet faced two. In these runs the first qualifying tick came 79 to 147 ticks after the junction. The hold ran for 120 ticks. The last of the 288 games finished on tick 2,693. There were 37 games with a dropped fan. The new orders changed the timings of the battle.

### Leaving the guard behind

[Prepared positions](Campaign%20-%20Neighbourhood%20Takeover/evidence/street-split.csv) · `bun tools/storyArch.ts`. Start from 24 routes. Compare a withdrawal and a rescue from the same interrupted procession. The player still needs soldiers at the arch to stop the counterattack.

| Test | Positions | Result |
|---|---:|---|
| Vacate each post in turn | 72 | Retook it and held for six seconds. Neither other post fell. |
| Separate the elephant or carpet | 48 | All 48 withdrawals lost. All 48 relief orders followed by a march to the arch brought both riders in. |
| Walk the bearer out | 24 | One escort returned in 47 to 60 ticks and restarted the hold. |
| Drop the fan outside | 24 | One replacement returned in 124 to 149 ticks and restarted the hold. |

The initial challenge sent the whole army away from both riders. Sending just two soldiers without defending the arch lost 22 of 48. A subsequent march to defend the arch still lost two when the other procession had no watch. The final test moves guards away from one rider, keeps the other rider’s existing guard, then sends a pair and marches the company once the endangered rider is clear. Those two soldiers took 13 to 47 ticks to clear the danger. The army can still abandon either side.

[Transfers and retries](SAVES.md#there-goes-the-neighbourhood) · [Field and film review](REVIEW.md#there-goes-the-neighbourhood)

## Evening wear

**29 December 2026.** On the first integrated pass all 484 routes finished when ordered immediately. Waiting three seconds left twelve runs in Takeover 8 until time ran out. They reached the carpet, then waited for the other post. The old formation sent every third rider around the picket. All five were guards. Against Sari’s double guard there were no bows in that section.

Both individual March buttons remain available. **March together** sends the two sections on the same tick. The last two archers now cover the flank against the double guard. A casualty between the two button presses leaves the remaining files intact. After Shah secures the carpet the survivors can form a new section. The rider at the switchback can be a scout. The two guards needed beside Shah must be able to board. Enemy strength, damage, clocks, the boarding radius and the rule for holding both posts are unchanged.

| Check | Result |
|---|---|
| [Earlier formation](evidence/integration/picket-before.csv) | 53 of the 181 trials with Sari as Hostess ran out of time. The 181 against the train finished. |
| [Same tick](evidence/integration/picket.csv) | 362 of 362 finished with four riders aboard. Read 4,342 checkpoints. |
| [Three seeds](evidence/integration/picket-landings.csv) | 144 of 144. Both Hostesses, three deeds, both tactics and four delays. 1,980 reads with the crossing and the landing. |
| [Separate orders](evidence/integration/picket-split.csv) | 158 of 180 on the first attempt. All 84 gaps of up to 24 ticks passed. |
| [Repeat a missing order](evidence/integration/picket-relief.csv) | 166 of 180. All eight empty posts recovered. All 84 runs sending the flank first finished. |

Run `bun tools/storyCarpet.ts` for the landing matrix. Run `bun tools/storyPicket.ts` for waits of zero through 180 ticks on every stage with seed 9 and the two reference roads. Each delay uses one answer. The choice comes after the gate. Add `split` to vary the gap by 0, 6, 12, 24, 40, 60, 90 or 120 ticks on six starting delays in either order. Add `relief` instead to repeat a missing march once after 38 seconds on that stage. In the last column 1 means the first order, 2 the flank and 3 both. The simulation runs at 20 ticks per second.

The other 14 delays were combat losses. Sending Shah two to six seconds ahead of her flank against the double guard cost Shah eleven times and the last guard three times. For an easier crossing send the flank first or send both together. See [earlier saves](SAVES.md#evening-wear) and the [command and flight review](REVIEW.md#evening-wear).

## Both campaign paths on main

**29 December 2026 · `f92e0dcf`.** The simulation tests start from generated positions. The browser journeys separately earn each battle from home.

| Coverage | Result |
|---|---|
| Decision rules | All 4,352 order histories repeated for each of the three deeds. Checked every reachable prefix, commander and scoring window in `tests/stories.test.ts`. |
| [Immediate orders](evidence/integration/routes-0.csv) | 484 of 484 victories with 5,818 reads. |
| [Three seconds before each order](evidence/integration/routes-60.csv) | 484 of 484 with 5,826 reads. The [first pass](evidence/integration/routes-60-before.csv) had 12 timeouts, all at the double picket. |
| [Loss, reload and retry](evidence/integration/retries.csv) | 48 of 48 reached a genuine loss and then won, two per scenario. Sixteen causes. The 22 committed orders survived. All twelve finale victories earned an ending. |
| [Cavalry and catapults](evidence/integration/peace.csv) | 432 of 432 reloaded and reached the order screen. Both commands were cut inside the 600-tick deadline. Two runs needed reinforcement. |
| [Lotus](evidence/integration/lotus.csv) | 64 of 64 victories with 704 reads. Checked both toasts, preparations and orders, the three stranded soldiers on each chain route and the tow or landing. |

Run `bun tools/storyRoutes.ts 0`, then repeat with `60`. Each pass contains 390 distinct starting combinations of scenario, previous orders, decision, owner and cast. Early chapters recur when later paths share a prefix. Both timings checked 112 Crown lead-ins, 264 Takeover lead-ins, 24 Crown finales and 84 Takeover finales. Each Takeover finale covered all eight combinations of bridge, fan and entrance. All 36 combinations of three finales, two Hostesses, three deeds and two final tactics passed. The two chapter seven results in Crown changed who joined the battle or which garrison went home.

Compared with the first integrated pass, the only rows that changed at each order delay were twelve [Evening wear](#evening-wear) cases. The campaign clock still runs at 20 ticks per second. Repeat the final three checks with `bun tools/storyRetries.ts`, `bun tools/storyTiming.ts` and `bun tools/storyBlockade.ts`.

The 256 Crown histories gave 110 Crown endings, 80 Courts and 66 Pact. The 4,096 Takeover histories gave 896 Judges, 1,920 Crowd and 1,280 Street. Each Takeover total split evenly between the two Hostesses. The final tactic did not vote.

### Remaining chapter comparisons

Ran one simulation worker on the same checkout. The eight checks below covered 3,050 cases and 41,811 checkpoint reads. Every party finished. These overlap with the general scenario pass.

| Chapter and command in `tools/` | Cases | Reads | What changed |
|---|---:|---:|---|
| [Strictly personal](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/departure.csv) · `storyCasting.ts 2` | 760 | 9,880 | Identical file. |
| [One of a kind](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/landings.csv) · `storyCasting.ts 3` | 760 | 13,596 | Identical file. |
| [The receiving line and Plus twenty-two](evidence/integration/reception.csv) · `storyReception.ts` | 90 | 837 | 48 rows changed from the earlier branch. |
| [Grace in defeat](evidence/integration/foundation.csv) · `storyFoundation.ts` | 576 | 6,696 | All 576 Halls used the intended plot. Twenty-seven second buildings used an alternate plot. The latest roof went up at 348 ticks. |
| [A little something for the hostess](evidence/integration/silver.csv) · `storySilver.ts` | 48 | 542 | 20 rows changed. |
| [An inch off the bottom](Campaign%20-%20Neighbourhood%20Takeover/evidence/witness.csv) · `storyWitness.ts` | 96 | 1,056 | Identical file. Both escorts arrived alive in all 96 cases. |
| [Both sides of the river](evidence/integration/banks.csv) · `storyBanks.ts` | 144 | 2,256 | The final army count changed in all 144. All 144 repelled the attack. |
| [Hold that door](Campaign%20-%20Neighbourhood%20Takeover/evidence/palace.csv) · `storyPalace.ts` | 576 | 6,948 | Identical file. Thirty-six holds had to restart. |

The earlier branch also differed in 386 of the 432 command timings and 24 of the 64 Lotus rows. To isolate changes in this phase, we repeated the reception, foundation, silver, banks, palace, timing and blockade scripts from an isolated checkout of public `849b39e`. All seven files matched `f92e0dcf` byte for byte. Keep those earlier tables as historical comparisons.

## Films, sound and recovery on main

Chrome 159.0.8154.113 ran the production build of `becf8bfc` with one worker and isolated storage. All 43 checks passed. The [Library recovery pass](SAVES.md#library-recovery) separately covers Chrome, Firefox and WebKit.

| Suite | Passed | Observations |
| --- | ---: | --- |
| [Story cuts](../tests/storyCuts.spec.ts) | 27 | Both opening roles, keyboard focus, reduced motion, field surveys, delayed reveals, the six finales and each deed at the arch. Pausing and resuming kept the next cue with the picture. |
| [Escape](../tests/storyOrchestra.spec.ts) | 1 | The captain's four knocks reached the audio engine through an actual escape. |
| [Recovery](../tests/storyRecovery.spec.ts) | 4 | An earlier five-stop route, a timed loss, an interrupted order, chapter restart, and both the recent and earlier Street positions. |
| [Voices](../tests/storyVoices.spec.ts) | 11 | Checked actual clip completion, speaker, caption and order. The three silent cases stayed silent. |

The approved takes are listed in the [recording sheet](Campaign%20-%20Neighbourhood%20Takeover/evidence/takes.csv). The voices suite covers all eleven GP lines. GP-40 plays only after Sari is eliminated and GP-44 needs Yrsa alone. The cuts suite verified IN-10 under both Hostesses, including pause and mute. An unavailable file kept its caption. No replacement voice was used.

A listener still needs to judge whether each voice, the four knocks and the cannon can be heard over the score through laptop speakers. Browser media events and effect timings do not measure that balance.

## Six journeys and six earned replays

**29 December 2026 · `becf8bfc` · Chrome 159.0.8154.113 · 1440 × 900.** One worker used the production build on the same origin throughout. [Start and resume](README.md#start-or-continue). These are automated playthroughs. Use [the player trials](../docs/BETA_TEST.md) for first impressions.

[Each A run](../tools/storyJourney.spec.ts) opened the home menu in a fresh browser profile, cast the story, used the on-screen orders at 2× and won every chapter. The player can skip lead-in briefings. The driver used that control and advanced the later scenes with buttons and keys. No direct writes to the game or its storage. Each run opened the archive, reviewed a film, checked that the saved record stayed the same and kept its profile privately.

For B the driver reopened the corresponding profile, selected the last earned chapter and accepted the replay warning. The cast, earlier choices, seed, placement, terrain and opposing court matched A. Each B win kept the A award. At the second shot of each closing scene the driver stepped back and forward with the arrow keys, then reloaded. In all six the same shot, simulation tick and awards returned. The caption was visible and **Next** had focus. All six books ended with two performances. Replaying a film from the archive did not change the result.

The table uses **A** for the upper order and **B** for the lower. The last tactical order follows the route shown. Ticks are elapsed simulation ticks in the final chapter. See the [paired field and film views](REVIEW.md#both-tactics-from-the-same-save).

| Ending · earlier orders | First win A · replay B | Seed · ticks A / B | Reload on B · closing check on both |
| --- | --- | --- | --- |
| The rightful ruler · `BAAAABB` | Coffin at the water gate · baker on the ceremonial stair | 655369 · 788 / 869 | `standardsUp` · the original keys |
| First-class postage · `AAAAABB` | Clear the admirals’ firing lane · meet the old rival | 753427 · 732 / 821 | `lastGuard` · the order for two hundred |
| The last boat · `AABAABB` | Captain frees six prisoners · baker opens the boom | 604481 · 1154 / 1133 | `stranded` · the dance a year later |
| Miss Conquest · `AAA AAAABBBB` | Ballroom stairs · laundry chute | 305879 · 1267 / 1326 | `crowned` · the chair is measured |
| First out, last bow · `AAA AAAAABBB` | Rescue the band · rescue the children’s table | 429953 · 1641 / 1610 | `hollow` · the judges’ fans cool the winner |
| There goes the neighbourhood · `AAA BAAAABBB` | Elephants lead · carpet leads | 238886 · 1811 / 1887 | `joint` · the beam rises and both bow |

[27 Crown results](evidence/integration/earned-crown.csv) include three eight-chapter wins and three final replays with Japan, Egypt and the Vikings. [39 Takeover results](evidence/integration/earned-takeover.csv) include three twelve-chapter wins and three final replays with both neighbours and Shah eliminated. The [wider trials](#both-campaign-paths-on-main) cover both eliminations and all three deeds. The six full runs used one cast per campaign.

Across 66 chapter wins the driver recorded 452 views with a shot ID. These include repeat viewings. No page errors or requests to private output paths were recorded. [The extraction script](../tools/storyEvidence.mjs) omits tokens, browser profiles, recordings and local storage. The older pilot files remain in the two story folders.

## All fields on one build

On 29 December 2026 Chrome 159.0.8154.113 passed all 243 [field checks](../tools/storyFields.spec.ts) in one run on the production build of `becf8bfc`. There were 241 field positions at 1280 × 720, followed by two escort checks at 1024 × 640. One worker, 23.6 minutes, no retries. The checks open saved formations and exercise the real interface. The full journeys above start at home.

In Takeover 7 the relief order recovered the dropped bag. In the other check the enemy took the carpenter. The loss message named him, **Retry checkpoint** restored both charges and the player could issue the other order. Both runs ended with the two arrivals and the selected order in the record. The carpenter case used reduced motion.

The dedicated [campaign configuration](../story.playwright.config.ts) discovered 255 cases. The 243 field cases plus six routes from home and six earned replays account for all 255 on the same build. The 43 playback and recovery checks are part of the separate project suite. See the [handover](HANDOVER.md#commands-for-the-next-implementation-pass) for reproduction and the [whole-game plan](../docs/CONSOLIDATED_PLAN.md) for subsequent checks.
