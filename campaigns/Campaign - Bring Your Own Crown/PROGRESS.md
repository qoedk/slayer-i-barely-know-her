# Return to Sender · implementation and trials

## 29 December 2026 · The three earned endings

- [24 home chapters and three replays](../evidence/integration/earned-crown.csv) in Chrome on `becf8bfc`. Japan led with Egypt as the friend and the Vikings as the old rival. The three seeds were 655369, 753427 and 604481 for Crown, Courts and Pact.
- [Both orders in the field and the closing shots](../REVIEW.md#both-tactics-from-the-same-save) show the stair, second mast approach and opened boom on replay. The three earlier performances stayed in their respective archives after a reload at the second closing shot.
- [The six routes](../QUALIFICATION.md#six-journeys-and-six-earned-replays) include chapter timings and the other story. Keep the listener and physical control checks open.

## 29 December 2026 · The last boat

- [Two guards at the quay](../QUALIFICATION.md#the-last-boat) keep the landing staffed while the escort leaves for the prison or boom. The standards have to reach the signal post. Both routes require six real passengers. The queen stays behind.
- The friend turns back and hands over the keys. The queen takes her crown into custody for the morning trial. The throne is empty. The two share a cloak, the baker taps her shoe on the rail and the queen asks her friend to dance.
- [The film and the field](../REVIEW.md#the-last-boat) passed on both layouts. The first view of the third boarding was taken late. The repeat followed all four counts from three to six.

## 29 December 2026 · First-class postage

- [Three masts](../QUALIFICATION.md#the-three-masts). Retried the full 1,520 cases. The naval gun now registers a hit for healing and all 17 timeouts clear. Kept the garden and palace guarded on 51 older recoveries, fixed 72 recaptures and checked 72 other saves. All 24 timed routes and four retries passed.
- A player must still defeat the harbour column and control all three masts together for six seconds. The counter resets on a contested or abandoned mast. Before the counterattack the player can still split the party or march by hand. The land order sends the old rival in alongside the player.

- [Courts film and field](../REVIEW.md#first-class-postage). Compared the three masts, national flags, final kneel, portrait and post office. Tested both paths, one forced pause and reduced motion. All 16 field views passed. Repeated the command overlap and dropped crown checks at both sizes after the marker fix.

## 29 December 2026 · The rightful ruler

- [1,520 wins](../QUALIFICATION.md#the-signal-tower-and-the-palace) with all cast pairs, both chapter 7 benefits and both assaults. Five timed out in the original run. Recovered all 15 old positions from those five and all 118 other checkpoints. The one-order recapture no longer abandons the other post. The palace still needs 240 continuous ticks.
- Victory belongs to the player. Her friend kneels first, then her rival. The next queen remains standing. The player’s face fills the plate. The friend goes back to her own palace with the spare keys. The player keeps the originals. [Comparison](../REVIEW.md#the-rightful-ruler).

## 29 December 2026 · The last reply bird

- [760 wins and 12,920 checkpoint reads](../QUALIFICATION.md#the-keeper-and-the-last-reply-bird) preserved the original win times. The cage and postmistress wait for the real escorts before turning green. Tested the kitchen deadline, two wrong lofts, late deliveries and all sixteen retries.
- [The keeper and the sender](../REVIEW.md#the-keeper-and-the-sender) compares every friend and the two approaches. The cuff stays above the table, the bird takes four little steps, and the napkin changes hands before the flag is named. The flag carries the occupying court’s own crest. The Hall belongs to the player.

## 29 December 2026 · Six men to carry an aunt

- [760 pursuits](../QUALIFICATION.md#the-procession-through-the-locks) finished after preserving the defenders at the bank. The first run lost 76 launches. The deliberate split parties still sank some launches and missed the lock. A retry leaves the fourth order open. A late move away from the bank resets the hold, even through a save.
- [The procession](../REVIEW.md#the-procession-on-the-water) includes two lanes, a closing gate, the riders and the signal crew and all twenty boats. The exchange of hats, the dive, both sets of kneeling figures, the evidence and both replies follow the cast. The same blank standing face is painted in the last chapter.

## 29 December 2026 · The woman who came back

- [760 island runs](../QUALIFICATION.md#rescue-at-the-quay) kept their times with the six workers in separate places. All 96 earlier records from the island and three finales resumed successfully. The scout and the carrier both recovered with a second order after long delays.
- [Playing views and camera comparisons](../REVIEW.md#six-at-the-quay) include both Pact landings and all twenty ship designs. The baker boards last. The splash waits for the shoe. The same saved battle still loads after the crown has fallen and before the company recovers it.

## 29 December 2026 · The occupied capital

- [Checked 760 victories](../QUALIFICATION.md#return-to-the-capital) after the change to the starting positions. All eight routes worked. The original builders start on six different squares. A local barracks placed through the ordinary build menu counts once. The admiral needs prompt relief. A delayed ship can still sink. None of the eight deliberate losses granted a seventh vote.
- The [field comparisons](../REVIEW.md#the-occupied-capital) show the revised battery, breach, grille and banner. The hero's original hall remains in place. The occupier holds the standard until the end of the assault. Verified all twenty homes, both widths and the commands after rescue. A human trackpad check remains open.

## 29 December 2026 · Crown 6 on integrated main

- [Current results](../QUALIFICATION.md#escape-from-the-supper) include the three tables from `849b39e`. All 760 revised escapes succeeded. The quickest rescue party still had to travel to the winch. Every deliberate withdrawal led to a successful retry after the correct defeat. The integrated riding rules explain the timing changes.
- [Fourteen field views and the Takeover gate](../QUALIFICATION.md#orders-on-the-field) passed on both desktop sizes. The keys, mirror, signed plate, captain, battery and hoist use the real cast and the earlier decisions. [Side-by-side review](../REVIEW.md#the-escape-on-integrated-main) includes grey action frames and loaded ships.
- The [save guide](../SAVES.md) now covers the old five-stage and new six-stage operations. Both keep committed orders. A human listener should check the four knocks against the score.

## 28 December 2026 · first integration

The branch began on 5b44e0b with the notes empty. The menu reload baseline in tests/menu.spec.ts passed in Chrome. The first implementation commit was replayed on a7e0fd2 after the movement, court and worker updates. No publishing.

- Initial resolver tests cover 128 histories × two tactics, giving Crown 110, Courts 80 and Pact 66. The player, chosen friend and third rival persist by court. The friendly escort and ship use the friend's art. The six villagers board in order.
- Initial scenarios 1–7 and all three battles run through the local game and its simulation. A first pass with marker holds, escort cargo and checkpoints is insufficient for production. Still staging the physical pursuit, rescue, ambushes, city assaults, real ship evacuation, cinematics and callbacks.
- Chrome on 5b44e0b with campaign changes restored an opening checkpoint. Finals starting from saved prefixes won both Crown and Courts tactics and Pact B. Pact A held the quay while a carrier missed formation. The UI test timed out. Restore this case after improving boarding. No claim of a full playthrough.
- On a7e0fd2 with the first campaign commit, 54 focused Vitest cases passed across both stories. Seed 9, Japanese player, Egyptian ally, Viking rival for this initial simulation. This pass reissued march orders every nine seconds.

## 28 December · field and storage pass

On top of a4a96ff, using a7e0fd2 as the shared base, the army now fights across two bridges, an orchard, a working harbour, locks and the two capitals. The choice at the ceremony changes both the escape and the mobilisation. The landing, post house fire, barge, aviary, two groups of prisoners, six workers and rebuilding use the normal pathfinder, cargo, troop, worker and naval commands. The first six board in order, and the Pact extraction counts six separate workers again. The captain can start a party behind the water gate. The alternative removes a detachment from the first signal point in each final battle.

- The earlier test repeated a march every nine seconds. Replaced that behaviour with **one HUD dispatch per objective**, including a separate half or third of the army per flag. The first trials lost an escort to pursuit, let a garrison kill a prisoner before the release and left a fan out of range. Gave the force its existing stand-ground stance, kept still-imprisoned workers out of target selection, waited for all six distinct arrivals before the build and put the valuables under guard.
- [Immediate orders](evidence/routes-0.csv) give 104 wins with 1,208 checkpoint deserialisations. [Three seconds before each dispatch](evidence/routes-60.csv) gives 104 wins with 1,232 deserialisations. Reproduce the joint matrix with `bun tools/storyRoutes.ts` or `bun tools/storyRoutes.ts 60`. The two CSVs are filtered for this story. Includes the six 7A and 7B pairs with both tactics and Egyptian or Fae ally. The ordinary 48-variant Vitest suite also covers the three reference prefixes. These are **automated simulation trials**, including deliberate earlier-order variants. Browser evidence is separate.
- Seed 9, placement 0, Normal (temper 1), mode 0, personality 0, ordinary speed, Japanese player, Egyptian or Fae ally and Viking rival. During occupation the former friend is the opponent. Island terrain 0, capital 3, locks 1, banquet 5, palace 8. Scenario, prefix, pending choice, ending tick, phase start ticks and remaining army are in the CSV.
- Campaign saves use `ravenfjord.campaign.1.byoc` and a small `.chapters` recovery index. The latest tick and the last useful phase boundary are separate. A pending order is saved immediately. Only victory appends to the ledger. A saved closing shot restores the previous perspective with the win already recorded. A new run or replay uses a new token. Whole-record replacement preserves the previous save if writing fails. Revision checks reject stale tabs. No changes to the saga slot version.
- Further passes cover staged scenes, art, live UI, delayed intervention review and browser routes. No release or upload.

## 28 December · directed scenes and first browser journeys

Replayed the earlier work onto 1c3cc4e. Chapter 1 uses the chosen friend for the returning ship, the portrait and the shoe. The cuff and monogram return. The signature, napkin, dedication, throne heater and empty capitals are staged before their consequences. There are separate tactical and closing shots for each earned battle. The final review uses the archived cast, including the former friend. See [visual comparisons](../REVIEW.md).

First three complete **automated Chrome journeys** from home on the production candidate based on 23082f4. Japanese lead, Egyptian friend, Viking rival. Normal, placement 0, speed increased through the pause controls. No console failures or private recording requests. Each run inspected the archive after victory. These are pilot numbers, before the later animation and tuning changes.

| Earned battle | Orders including tactic | Seed | Winning tick | Last image |
| --- | --- | --- | --- | --- |
| Crown | BAAAABBA | 249354 | 827 | The originals |
| Courts | AAAAABBA | 414393 | 720 | The aunt's order for two hundred |
| Pact | AABAABBA | 163189 | 1291 | Both women dance |

The first pass exposed a fast capture on the private signal in chapter 4. Review the barge timing and physical interception. Repeat the alternate orders through the saved archive, pressure tests and full regressions after tuning.

## 28 December · field tuning and the second order

Pilots on the same base. Played all three saved victories again in Chrome through the replay warning and the earned chapter 8. The seed and first seven orders survived. The second tactic added its own review. Crown B won on tick 1003, Courts B on 870 and Pact B on 1199. Checked the keys in hand, the aunt's order card and the dance. See the [pilot log](evidence/pilots.csv) for the initial chapters and earned replays. The replays used the later build with the ceasefire correction.

- Chapter 1 now shows the pursuing rival and an actual volley. Six distinct people, including the baker last, must board. The [captain](evidence/captain.jpg) is identifiable by his cuff when he sees the keys, gives the guest his berth, looks away and takes the prisoners.
- Chapter 4 now makes the crew catch a moving scow, man the bank and board under a lock deadline. The rival's riders and the private signal bring boats to different locks. Checked going over the deadline and restoring either approach. In chapter 5 the keeper must be there to release the bird.
- Chapter 7's recall no longer cancels the rival at a mast. The Courts counterattack waits for all three positions. The coffin carries real guards and the stair is fought on foot. Interrupted the palace occupation on tick 240 and repeated the same test at the tower and the three masts. All the interventions and the two earlier orders have separate assertions in tests/storyInterventions.test.ts.
- [20 simulation defeats and recoveries](evidence/retries.csv) via `bun tools/storyRetries.ts`. Seed 9, Normal, placement 0 and the Japanese, Egyptian and Viking cast above. Each row retreats, waits for the loss, restores the stored boundary and wins with the selected order. No vote on loss.
- These are intermediate results. Re-run both sets of journeys after the remaining reliability and visual checks. Recording approval in the other story is still open.

## 28 December · field of view and records

Rechecked the moving funeral barge with its new deck attachment. Compare [riders at the lock](evidence/lock.jpg) and [the captain's signal](evidence/signal.jpg). The coffin follows the heading and roll. The posted route, height of the lock and real number on board stay legible in action. Before boarding the last two the shore party can still get into difficulty.

The [new save checks](../SAVES.md) reject damaged manifests, duplicate or invalid IDs and mismatched patrol data. The archive test fills the book with different castings and then appends more. It keeps the oldest Pact B discovery even after 306 Crown A results. Negative checks include duplicate troop numbers, a forged passenger, a false court in joint command and the wrong mode. See tests/storySave.test.ts for the individual fixtures.

## 28 December · headroom at the bridge

[The mounted guard and the rescue boat](evidence/overpass.jpg) now travel on two different levels. The deck clears the rigging, and the soldiers, markers, selection and pointer use the slope of each approach. Tested the contested bridge with both routes open in the 1024 × 640 reduced-motion field suite. The [shared review](../REVIEW.md) compares the lower crossing, the new deck and the original lotus fords. The skirmish post at the foot of the bridge has moved off the line in story maps. Retest the final timing and route matrices on the finished build.

## 28 December · Strictly personal

Chapter 2 from aa5e1f0. After the first playthroughs it was possible to rely on the captain to sail without you. Split the work between a shore command and a naval command. While the party is on foot the captain holds station upriver. The enemy has to keep a battery free of your troops to fire. Watch for the [incoming salvo](evidence/volley.jpg). The first warning lasts eleven seconds, each subsequent interval five and a half. Each shot takes seventeen ticks to reach the original target. The ship can move out of its way once you have the helm.

- Send [the queen and guards](evidence/meeting.jpg) to the quay. Bring the ship to its [own marker](evidence/moorings.jpg). The queen and two to four guards must be able to board the same vessel. The second order opens only after the two positions are clear. A damaged hull gets a field repair. The boat, crew and order survive the handover.
- Give her the river gate and [see her marines there](evidence/marines.jpg). Take the hill fort yourself. Give her the hill fort and [fight for the river gate](evidence/last-battery.jpg) instead. If all your other soldiers are aboard, the relief company can answer a march order. The captain starts [three dispatch boats](evidence/packets.jpg). Take [the royal party](evidence/guest.jpg) to sea and hold the remaining battery. Both sites must be held together for 120 ticks after the last boat reaches its own channel.
- Seed 9, Normal, placement 0, mode and personality 0. [Ship lost before embarkation](evidence/b2-retry.csv) and [withdrawal after commitment](evidence/b2-gate.csv) via `bun tools/storyRetries.ts byoc2` and `bun tools/storyRetries.ts byoc2 2`. Both post-order retries restore the same gate at tick 863. Tested a save one tick before impact, a meeting without the queen, the last ground party, altered manifests, the wrong post, a sunk flagship on the last tick and an order repeated during the handover.
- Two Chrome runs beginning at the live decision, Catherine the Extra, Polly Nation and Yrsa Major. [Mid-gesture](evidence/promise.jpg), [reduced motion](evidence/promise-small.jpg), [arrival](evidence/arrival.jpg). Both survived reload on the keys and again on the closing shot. The first run exposed a loader that advanced tick 843 to 845 before mounting the pause controls. After fixing the first frame both runs retained tick 843 through the ceremony, recorded one order on victory and reached the heralds at tick zero.

[All 380 ordered cast pairs](evidence/departure.csv) via `bun tools/storyCasting.ts 2` took both orders. All 760 runs won, with 9,880 validated checkpoint reads, including departure and the last of the three dispatch boats. Every route used the casting desk's first eligible third rival. Seeds 9, 79468 and 298784 and delays of 0, 30, 60 or 120 ticks rotate between pairs. These are simulation cases. In Chrome, nine field checkpoints passed at 1024 × 640 with reduced motion and nine at 1366 × 768 with movement. The wider set uses a noun for the garrison already under the ally's command, leaving the imperative for the player's own order.

## 28 December · One of a kind

Chapter 3 from 37afcdb. The opening sees both invitations and the rescue behind the marble horse. A survey of the live field starts at the clerk’s desk and ends above the upper crossing. With reduced motion it opens on the wide view. The battle stays at tick zero until the player takes command.

- **River gate** · [The marines](evidence/bridge-tug.jpg) bring a warship. Steer it by hand or use Sail. The queen travels on her own barge with four guards. The tug carries three marines and has to hold station for the tow to land. Clear the bowmen on the bank, or chance the fire while moving upstream. A turn leaves the barge on the actual wake. If the tug approaches from beyond the steps it hauls in the cable. Sinking either hull before the party reaches shore loses the landing.
- **Hill fort** · [The two siege crews](evidence/yard.jpg) assemble under pressure from the upper bridge. At least one must reach the west approach. Get a surviving engine across and into range to [open the yard](evidence/grille.jpg). The gate takes native siege hits with the crew’s normal cooldown. Infantry alone cannot open it. Losing both engines after the breach does not close it again.
- **Rescue** · The fire starts counting only after landing. Bring the postmistress with you to the book, leave neither alone and [withdraw across the upper bridge](evidence/both-escorts.jpg). A fallen escort can be replaced. A loose charge at the fire or by an enemy is at risk after twelve seconds. The counter resets on recovery. Get both over and hold for six seconds against the west approach. Only now do the itineraries come out.
- **Evidence** · [All 760 runs](evidence/landings.csv), 400 by water and 360 through the yard, using `bun tools/storyCasting.ts 3`. Both orders per pair, first eligible rival, Normal, placement 0, mode and personality 0, seeds 9, 79468 and 298784. Delays of 0, 30, 60 and 120 ticks on **each** landing. The first run coupled the low bits of cast and delay. Rotating the delay independently exposed 106 crossings under fire. All completed with two distinct escorts. 13,596 validated reads. Longest landing to both rescues was 515 ticks of 1,600. The extra time allows for a carrier loss, a second attempt and learning how to lead the clerk to the book.
- **Recovery** · [Eight defeats and retries](evidence/landingretry.csv) using `bun tools/storyRetries.ts byoc3` followed by phase and prefix, respectively 2 AA, 3 AB, 3 AA and 4 AB. On seed 9 the ledger burnt at ticks 1870 and 2091. The next launch restored the successful landing or breach at tick 269 or 490 and kept both later decisions available. The final four withdrawals failed on time with both charges still under escort. In `tests/storyPost.test.ts` a delayed march got the book with one tick left to run at save time. A one-tick later start burnt it. Other cases included a tow coming downstream, a save between impacts, damage to the manifest and both last-tick handovers. Those last two isolate the reserve at the pickup point. The cast runs use normal movement throughout.

In Chrome, eleven field fixtures passed at 1280 × 720, then eleven at 1024 × 640 with reduced motion. After adjusting the lighting and pen stand, repeated five affected shots at 1024 × 640 and both projector tests. The [side-by-side review](../REVIEW.md#one-of-a-kind--28-december) includes the old scene, crowded approach, matching silhouettes, invitations, sealing wax, itinerary, private signal and breakfast.
