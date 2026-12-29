# Campaign progress, replay and recovery

Current main can resume an original five-stop Crown 6 field and its retry. The current six-stop escape applies to a new playthrough. See [the compatibility checks](HANDOVER.md#older-crown-6-saves) before using chapter recovery.

The two books live in the current browser profile. A saved place depends on that origin. There is no account upload or server copy.

| Book | Active key | Small chapter record |
| --- | --- | --- |
| Return to Sender | `ravenfjord.campaign.1.byoc` | `ravenfjord.campaign.1.byoc.chapters` |
| Neighbourhood Takeover | `ravenfjord.campaign.1.takeover` | `ravenfjord.campaign.1.takeover.chapters` |

Open **Campaigns** from home. Pick **New campaign**, choose the cast or neighbour and select **Begin**. A confirmed replacement starts a fresh run and keeps the archive. **Continue** opens the current place, including the shot in progress. **Finish the scene** means the win is already recorded. A completed book offers its chapter list and ending archive.

### What gets written

- The version 1 envelope holds a revision, the run (seed, token, story, cast, neighbour and winning orders), the ordered decision IDs, cast slugs and archive. Court numbers use the same append-only registry as the skirmish saves. A name change does not affect a casting. The ledger and slugs cross-check the numeric record. Test fixtures can omit those two derived lists.
- The active chapter holds the current battle and one serialised world. The world includes the map, roster, stock, actors, routes, simulation tick, player and opposition. The battle stores the pending order, phase, commitments, escort manifest, ownership, deadlines, scheduled attacks, scene mode and shot. The retry keeps at most one more world and battle. There is no full world for every order.
- Choosing an order in the panel only highlights it. Escape clears that choice. Confirmation during a fight records a commitment. Only victory appends an order. Returning to the menu during a closing scene restores that scene with the same result. Repeated saves of the closing shot cannot append again.
- The game saves changes of phase, meaningful scene changes, confirmations, victories, loss recovery, a periodic checkpoint every 400 ticks, and leave and page-hide progress. The retry point favours a phase start with enough time left. Losing restores a playable boundary. A chapter restart uses the original seed and earlier wins.
- At the Crown harbour, the attack can still sink the transport. Before embarkation, ship and queen must meet beside the quay with at least two guards. During the five shots of the handover, Continue restores the specific shot, passenger list and order. The defensive post, relief and dispatch fleet enter play on the first tick back in command. The new retry point is just before that tick. Losing here retains the choice. Only getting to sea adds it to the ledger.
- The renderer draws a frame before the controls mount. For both campaigns that frame contributes no world time. In particular a reload at a decision, at the exchange of keys or after a win cannot consume the next salvo or move any units. The Chrome check compares the stored tick before and after each load.
- At the gate the order survives a missed welcome. A late rider retries from the start of the approach. At the second crossing Continue preserves the actual ranks, their position, exposure, the lead and the guard detail. A loss before the toast takes the party back to the bridge. Once the second order has been given it stays fixed on a retry.
- At the lotus pools, Continue can resume in the middle of a tow. Both fleets, passengers, the last impact, the pavilion and its trail are checked against the world. A defeat after the rescue order returns to the broadside checkpoint with that choice still confirmed. Reaching the judges does not overwrite that retry.
- The mine stores each cart and its remaining path, the landing party, the wharf owner, the mine crew and the turn through the copse. In the joint campaign a checkpoint after the landing gives control to Autumn. A completed chapter requires two different finished buildings with their correct owners.
- The carpenter and his bag have their own escorts. Each can be recovered. The footmen must hold an abandoned charge uncontested for 300 ticks to take it permanently. Continue keeps the current count. Defeat returns to the latest safe escort checkpoint. The two people who reached the interview are recorded on arrival.
- Selecting a completed chapter warns before replacing the current suffix. A successful write keeps the original cast and earlier prefix with a new run token. Replaying a finale therefore gives the same battle and a new chance to choose its tactic. The old review stays available.
- Archive review uses the winning run and never writes a new result. For the same ending, tactic and cast (or Hostess and landowner), the latest performance replaces its earlier recording. At the 256-performance limit, a new casting displaces the oldest surplus performance while preserving the last example of each earned ending and tactic. This limit affects large numbers of different BYOC casts. Takeover has 36 possible review combinations.

### What happens on failure

A write checks the current revision, validates the replacement and writes the complete envelope in one local storage operation. A stale tab reports the conflict. Reload to see the newer run. A failed write leaves the prior active entry intact. A warning on exit allows the player to stay, resolve storage trouble and retry. If the battle was written and the chapter copy ran out of space, the next successful save compares the copy with the active run. It updates a missing or stale copy even after a reload.

The small chapter record keeps the last successful prefix, cast and archive. It is updated at setup and on a change of prefix or token. If the active world is missing, empty or unreadable, **Restore chapter record** asks before replacing it with that prefix. Check the saved cast and **Chapters in backup** before confirming. The Library checks the backup revision again and refuses to replace a working record restored in another tab. This restarts the chapter and discards the damaged battle. A record from a future format is left alone. There is no automatic conversion from a skirmish or Academy save. The saga slots, preferences, wallet, profile and wardrobe remain separate.

### Library recovery

**29 December 2026.** [Library comparisons](REVIEW.md#library-recovery) use synthetic local records and the buttons in the game. A cancelled replacement keeps the old run. A failed replay, launch or restore moves focus to an explanation in the affected volume or dialogue. If another tab has made progress, reload to pick up that run. With a storage error, free space and retry. A newer format remains untouched, including a newer chapter copy. An expired campaign address returns to the Library.

When two tabs are open, the checks catch a changed revision before a save. They do not make separate browser storage operations atomic. This is local progress on one origin. It stays separate from device sync, named matches, tutorial progress and the wallet.

All eight Library cases in `tests/storyLibrary.spec.ts` passed separately in Chrome, Firefox and WebKit. Two tests used a second tab on the same origin. The mode-switch test made a named tutorial save, started Crown, made a named skirmish save and alternated between Crown and Takeover twice. The named slots, ordinary resume slot and other campaign kept their exact bytes while away. All 48 [retries](evidence/integration/retries.csv) matched the prior rows with the new chapter checks.

### Checks

See `tests/storySave.test.ts`, `tests/storyLunch.test.ts`, `tests/storyRecovery.spec.ts`, `tests/storyCuts.spec.ts` and `tools/storyRetries.ts`. Checkpoints injected in the browser fixtures are labelled separately from the home-to-archive runs in `tools/storyJourney.spec.ts`.

### The keeper and pigeon

Crown 5 uses the same version 1 fields. The fourth order fixes `entry` on the first step. The kitchen deadline stays at tick 1,800 until the bird is rescued. `cargo` keeps each escort, position and guard. A dropped charge cannot count towards a hold. On reload a claimed guard must still exist at that position, and a hold requires both the company and its charges to be at the correct destination. The unsealed lofts and on-screen status are derived from the location. There is no stored detour, extra penalty or automatic order for reaching the wrong loft. See the [measured detours, retries and earlier records](QUALIFICATION.md#detours-and-the-kitchen-deadline).

### Boarding at the locks

Crown 4 keeps the version 1 record and reads the approach from the third order. `battle.block` stores the tick when the barge stops. Riders can close the lock before the two guards board. A private signal can intercept the procession even during one of the pauses. The saved position must fit the route, pause, clock and approach. The launch, court and two passengers are checked against the world and `battle.crewIds`. A saved single sentry can still call for support.

Leaving the bank cancels the continuous hold. Reloading does not renew the time before escape. Use **March** again to send help. Old ship controls cannot sail away with the guards or disembark them. On a loss, retry the pursuit with the first three decisions intact. The fourth is made after boarding. [The lock trials](QUALIFICATION.md#missed-boarding-and-retry) include 84 earlier records and a reload one tick before the last possible success.

### Rescue at the quay

The first Crown rescue and the last boat in Pact keep the same version 1 records. `battle.flagship` is the friend's warship on the island and the hero's transport at the last landing. Both use the same berth. The roll keeps the order of the six villagers, ending with the baker in chapter 1. The next walker may reach the water between the ten-tick roll calls. The ship can therefore have exactly one extra passenger, with the right worker ID and ship assignment.

The island check accepts older positions, including several people on the same square. It also accepts the early pursuit without the second ship or a timed volley. The thief must be present until the scout takes the crown. After a drop, the position survives a save even if the carrier has died. Select **Recover · Crown**, then **March** when the company picks it up. A carrier can also be alive and just outside the bridge. Use **Rally carriers** or **March** again. The green marker on the bridge or at the last landing waits for the crown. A guard who stops the thief alone still needs the living scout to take it.

### Return to the capital

The existing version 1 record keeps its keys. In Crown 7, `control.hall` names the occupier until the hold ends. The architecture always comes from the player’s court. Only the rescue route locks the six original villagers. Loading checks their `captive` flags, each distinct ID in `saved`, the supplies and reinforcements in `assists`, and the paid site in `works.barracks`. Arrivals can occur in any order. A cancelled site can be replaced. The veterans’ route has no rescue to complete. Older records with the empty `roll` from setting up the captives still work. [All 296 resumed positions](QUALIFICATION.md#continuing-the-old-assault) kept their original ticks. The earlier overlap stays visible in the 84 saves that already placed the captives. A new playthrough uses six separate cells.

[The gate checks](QUALIFICATION.md#return-to-the-capital) cover successful restores, a lost ship and assaults that ran out of time. A loss leaves all six decisions in place. The seventh order is available only after retaking the hall.

### The rival settlement

Chapter 4 keeps the earned supply route, the single delivery tick, kitchen receipts, works and their court IDs, the nine hopefuls, the mounted attack and the two withdrawals. Destruction of the Great Hall before the first hold restores the break before the convoy crosses. The unspent resources and the convoy come from that same world. After the order the checkpoint has the completed hall, a funded commission and the committed owner. The delivery cannot pay twice. A deleted kitchen stops contributing food. A hand-built replacement cannot silently undo the loss of the hall.

### The post house

`battle.postHouse` retains either the two hulls, crew IDs, cable path, landing and volley, or the two engines, grille damage and opening tick. Reload checks the separate commands and crews against the courts selected for that run. The two cargo records have different live escorts, or a last known position and no escort. The house stores the clerk, book and landing ticks, a danger counter for a stranded charge and the two arrival IDs. Before the landing the 80-second fire clock has not started. The last pickup tick counts. After both pickups the fire clock stops.

An explicit save restores even a turn in the towline, a half-breached gate or the last tick of a rescue. After a defeat in the rescue or withdrawal, retry goes back to the successful landing or breach with the full fire window. No judgement about the letter has been made yet. That order is available only after both charges are safe and the discovery scene has played or been skipped.

## The signal tower and the palace

The Crown ending keeps the existing version 1 record. The water gate must have the right boat and four passengers from the old rival’s court. Once ashore their identities remain on the landing list, including any subsequently lost. The other route has the standard bearers and cannot inherit the boat. Reload checks the chapter 7 benefit, the tower, the breach and the reserve, and refuses progress that claims a contested or empty post.

[118 checkpoints from the previous beta](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/title-saves.csv) kept their decisions and all earned a victory. Retaining an order that was already sent gave the same finish tick. The 78 earlier positions finished 25, 43, 98 or 99 ticks sooner when given the new order. At 20 ticks a second the largest change is 4.95 seconds. A failed assault still returns to the start of that objective with the tactic already committed.

## The three masts

The record keeps the same version and keys. Check the ship and its owner before the admirals clear the firing lane. The rival’s land party comes through the other entrance. A recalled garrison, the surviving reserve, the incoming warning and the most recent broadside must agree with the battle. The ship is free to move after the first objective. Two sentries cannot start a three-post hold. A hit now updates the soldier’s existing `struck` tick before saving.

[72 positions from the previous beta](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/masts-saves.csv) kept the decision and the party. Of these, 48 finished at the same tick, 16 finished eight ticks earlier and eight finished 26 ticks earlier. The differences were on the naval route. [51 checkpoints from the previous 17 timeouts](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/masts-resume.csv) were taken 330, 630 and 1,660 ticks after the counterattack. A new order at the harbour sent three troops each time. At least three remained at the garden and four at the palace. All 51 won after a full six seconds of control. No version conversion, automatic win or bonus troops.

## The last boat

Use the existing version 1 records. Before the last order there is no transport. Reaching the prison or opening the boom creates a transport in the player’s colours. The captain and the baker face different approaches to the landing. The advancing column must correspond to the current visit. A completed recall needs both posts and the actual standard. The last hold cannot begin before the sixth passenger.

Workers are identified by their original numbers. A passenger may reach the boat just before the next count. In that case the ship can legitimately be one person ahead of the roll. A duplicate, a different order, a two-person lead or a different owner is invalid. The queen stays ashore. An earlier save retains its original orders, including any direct withdrawal of the quay guard.

[All 147 saves](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/quay-saves.csv) from six successful earlier journeys loaded and won again. A new order after reloading can leave the sentries on the quay. Soldiers already on their way to the boom will continue marching there. Verify the watch through the landing link in the objective panel.

[348 positions from the 116 earlier losses](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/quay-resume.csv) also recovered. From the boom we issued the new order, leaving a watch in place, then made the usual six-second wait before returning to the landing. From the start of the final objective or three seconds later we called for relief immediately. There were no defenders at the landing in either of those older groups. The last passenger was aboard within 8.8 or 11.4 seconds of calling for help. The landing still had to be held after that. All 348 earned victories. None received extra guards, early credit for an arrival or automatic replacement of a lost passenger.

## Miss Conquest

[198 games](Campaign%20-%20Neighbourhood%20Takeover/evidence/judges-saves.csv) saved by the live beta at `849b39e` were read in the new build and played through. The cases include both roads, the change of command, the fan, the order before and after confirmation, the counterattack and the final seconds of the hold. All 198 won at their original tick. Kept the version 1 fields. The reader checks the deeds and keys, route, guard waves, fan, key bearer, wall and score against the saved positions. A separated escort is a valid save. A running score with a missing guest is inconsistent.

[84 reference runs](Campaign%20-%20Neighbourhood%20Takeover/evidence/judges-waits.csv) passed including 1,316 reads at three timings. [Twelve timeouts](Campaign%20-%20Neighbourhood%20Takeover/evidence/judges-retries.csv) covered each step with both orders. The last two went back to the release, keeping the chosen tactic. All twelve subsequently earned their ending. To repeat, run `bun tools/storyRoutes.ts 60 '^Judges$'` with 0, 60 and 120, then `bun tools/storyRetries.ts '^Judges$' 5 AAAAAAABBBB` for steps 0 to 5.

## First out, last bow

All [204 checkpoints](Campaign%20-%20Neighbourhood%20Takeover/evidence/crowd-saves.csv) from the `849b39e` version won on the same tick after transfer. These include six dropped fans, 24 decisions before confirmation, 24 after, 24 counters and 24 holds in progress. The version 1 reader checks the parties in pickup order, the rescue, route, arrivals, diversion and counterattack. A stalled party or a dropped fan can be saved. A running hold needs all three groups and the fan at the fountain.

All [84 timing cases](Campaign%20-%20Neighbourhood%20Takeover/evidence/crowd-waits.csv) passed, including 1,668 reads. The [16 timeouts](Campaign%20-%20Neighbourhood%20Takeover/evidence/crowd-retries.csv) tested each step with both orders. The first three steps retry in place. From the cordon onwards the retry starts at the cordon. The first twelve losses still leave the choice open. The four after confirmation keep the chosen rescue, including after a reload at the cordon. All 16 went on to win.

Use `bun tools/storyRoutes.ts 60 '^Crowd$'` with 0, 60 and 120, then `bun tools/storyRetries.ts '^Crowd$' 7 AAAAAAAABBB` for steps 0 through 7. The retry tool accepts an eleven-order Takeover history. An empty selection now fails.

## There goes the neighbourhood

**29 December 2026.** Version 1 keeps the original keys. Continue loads the actual formation. The reader checks the deed, original fan detail, carrier, Yrsa’s ship, marines, two advances, order, queue, meeting at the junction, separation timer and arrivals. The gate can be clear while the procession is still approaching. A hold needs both riders and the fan. An older clock left on after the two arrivals clears on the first resumed tick. While together they can wait for the fan until the ordinary mission deadline.

[214 earlier checkpoints](Campaign%20-%20Neighbourhood%20Takeover/evidence/street-saves.csv) came from 24 runs on `849b39e`. All 208 positions from earlier wins still won, including 114 on the same tick. Of six from the unsuccessful run, five could still win from that position. The sixth needed a chapter restart. The [separate set of 21 saves](Campaign%20-%20Neighbourhood%20Takeover/evidence/street-recovery.csv) comes from each of the seven losses in the full matrix. Eighteen recovered from the saved place. Three were already too far from the carpet on the same Autumn route. These sets overlap.

For that older game, `AABBABBBBBB` with Autumn and carpet first, the first escort was already out of reach at the start of the final step. If **Retry checkpoint** repeats this loss, **Restart chapter** keeps the cast and the eleven earlier decisions. It asks for the last order again. All three restarts won with the original choice and delay. The game never silently replaces a saved position.

[84 other timings](Campaign%20-%20Neighbourhood%20Takeover/evidence/street-waits.csv) passed with 1,472 reads. All [14 forced losses](Campaign%20-%20Neighbourhood%20Takeover/evidence/street-retries.csv) reached the ending after retry. The first four steps retry in place. The six losses after the decision returned to step 4, counting from zero, before either procession sets off. All three posts and the selected tactic survived. One loss was a separated column and 13 were timeouts.

[Chrome retry and restart](evidence/integration/street-retry.webp). The two tests use separate, simulated saves. Both leave the leading rider with 90 danger ticks. The current retry kept the carpet order and all three posts. The older layout placed the retry after the second rider set off. Restarting that chapter reopened the briefing with Autumn, the same seed and all eleven previous orders. Neither test edited a player profile.

## Evening wear

[194 positions](evidence/integration/picket-earlier.csv) from an isolated copy of `849b39e` passed both readers and reached the open service gate. They used 60 starts at the ridge handover, 60 just after the first pair of orders, 53 empty flanks, seven crossings, seven landings and seven advances to the gate. No format, keys or chapter numbers changed.

The 53 timeouts each supplied three saves. Starting at the handover, send both sections. After the march or with the flank already lost, use **March** on **Flank the picket** when prompted. All 106 of those positions needed one more order. The other 88 followed ordinary orders. The guards in the world keep their earlier orders on load. The change to their formation takes effect when the player next issues an order.

One intermediate formation kept the original files even when the entire flank was gone. Forty transferred positions stalled again. In one of them the two archers arrived without a single guard and both died. At a secured carpet the surviving riders now re-form while two riders stay ready to board. On the way to the carpet the second order leaves the first file intact when it suffers a casualty. See the [timing and combat results](QUALIFICATION.md#evening-wear).

## Earned ending replays

On `becf8bfc`, [six complete journeys](QUALIFICATION.md#six-journeys-and-six-earned-replays) each produced one archive entry through normal play. Reopening the same profile at the same origin, choosing **Chapters** and confirming a replay of the last chapter kept the earlier decisions. Winning with the opposite tactic produced a second entry in each case.

On the second closing shot, stepping back and forward and then reloading preserved the shot and the complete recorded set of run, tick, setup, phase, mode, choice, command, frame and awards. The browser restored focus to **Next**. Opening an archived performance and returning to the Library left these fields unchanged. Neither the [Crown](evidence/integration/earned-crown.csv) nor [Takeover](evidence/integration/earned-takeover.csv) table includes private browser state.
