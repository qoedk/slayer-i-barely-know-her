# Campaign handover · 29 December 2026

**Continue in existing local main.** The [integration record](../docs/INTEGRATION.md) updates the earlier branch instructions below. Both campaigns and the revised Crown 6 escape from `e257903` came across with the trial records in `f615fa0`.

See the [integration model comparisons](REVIEW.md#current-campaign-rigs-on-integrated-main). The offline packer recognises both WebP covers. The gallery and perimeter fixtures now have distinct titles. Both old and new Crown 6 saves are supported. The [checks on integrated main](QUALIFICATION.md) supersede earlier results as each item is verified. See the [remaining work](#remaining-work-when-the-owner-resumes) and [release checklist](../docs/RELEASE_STATUS.md#verified-deployments).

[Checklist](CHECKLIST.md) · [Crown log](Campaign%20-%20Bring%20Your%20Own%20Crown/PROGRESS.md) · [Takeover log](Campaign%20-%20Neighbourhood%20Takeover/PROGRESS.md) · [Visual evidence](REVIEW.md) · [Saves](SAVES.md) · [Changelog](../docs/CHANGELOG.md)

## Start the next chat

Use the existing main worktree for new work. The separate campaign worktree at `f615fa0` preserves the old test baseline. The instructions below refer to main unless explicitly labelled historical.

1. Run `pwd`, `git status --short --branch`, `git diff --cached --stat`, `git log -3 --oneline` and `git worktree list`. The campaign code is on this branch. Leave the other worktrees intact.
2. Read [AGENTS.md](../AGENTS.md), the ignored root RTF, the latest [changelog](../docs/CHANGELOG.md), [CLAUDE.md](../CLAUDE.md), [design](../docs/DESIGN.md), [workflow](../docs/WORKFLOW.md) and [dialogue bible](../docs/DIALOGUE_BIBLE.md). If the RTF is absent here, its copy is in the original shared checkout. Its public beta and rival playtest items belong to separate work. The local `output/rival-balance/START_HERE.md` there explains the other checkout and overlap. Keep those notes and the private play reports outside Git.
3. Before any further implementation read the [complete commission](BUILD_BOTH.md), the [campaign index](README.md) and each story's three source documents. Use the treatments for the scenes and the decision trees for the precise consequences. The old Garden Party proposal is separate.

| Story | Treatment | Orders and tests | Mission brief |
| --- | --- | --- | --- |
| Bring Your Own Crown · Return to Sender | [Eight chapters](Campaign%20-%20Bring%20Your%20Own%20Crown/README.md) | [Decisions](Campaign%20-%20Bring%20Your%20Own%20Crown/DECISIONS.md) | [Build](Campaign%20-%20Bring%20Your%20Own%20Crown/BUILD.md) |
| Neighbourhood Takeover | [Twelve chapters](Campaign%20-%20Neighbourhood%20Takeover/README.md) | [Decisions](Campaign%20-%20Neighbourhood%20Takeover/DECISIONS.md) | [Build](Campaign%20-%20Neighbourhood%20Takeover/BUILD.md) |

## Historical snapshot before the local merge

The original brief was in `afeaae9`. Work began from `5b44e0b`, moved through `a7e0fd2` and was replayed onto `1c3cc4e`. The first handover in `68a8021` described pending work. Commit **`e257903`** records that entire implementation, unchanged since the initial handover.

| Local reference | Revision | State at this update |
| --- | --- | --- |
| `codex/both-campaigns` | `e257903` | Latest implementation commit. The updated handover and evidence follow it. |
| `origin/main` | `050fa9f` | Local tracking ref at handover. |
| `main` | `61071ac` | Separate local main worktree. The older overlap comparison below used `02831a0`. |

No fetch, merge, rebase or change to the other worktrees was made for this handover. Recheck the refs before any integration. The owner's separate main checkout and the older shared folder are different worktrees.

### Crown 6 files committed in e257903

The commit contains 22 modified files and four new files. Use `git show e257903` for the complete implementation diff. The earlier local recovery patch duplicates this commit and should be left unused.

| Area | Modified files | New files |
| --- | --- | --- |
| Layout and rules | `src/data/stories.ts`, `src/data/storyMaps.ts` | |
| Simulation | `src/sim/harbour.ts`, `storyBattle.ts`, `storyEncounters.ts`, `storyEvents.ts`, `storyPlan.ts`, `storyRecords.ts` in the same folder | `src/sim/storyBreakout.ts` |
| Field and film | `src/render/storyCrown.ts`, `storyField.ts`, `storyLandmarks.ts`, `storyNaval.ts` in the same folder | `src/render/storyCaptain.ts`, `src/render/storyPrison.ts` and `src/render/storyThrone.ts` |
| Text | `src/i18n/stories.ts`, `src/i18n/storyField.ts`, `src/i18n/storyScript.ts` | |
| Game, interface, sound and saves | `src/game.ts`, `src/storyOrders.tsx`, `src/storyPercussion.ts`, `src/storySave.ts` | |
| Trials and comparisons | `tools/storyCasting.ts`, `tools/storyFields.spec.ts`, `tools/storyLook.mjs` | `tests/storyBreakout.test.ts` |

### Overlap with main before integration

The earlier read-only three-way comparison used `1c3cc4e`, the campaign files that became `e257903` and local main at `02831a0`. It found 20 common paths. These counts describe text conflicts in temporary copies. No integration was attempted.

| Conflicting regions per file | Paths |
| --- | --- |
| 2 | `src/match.ts`, `src/orders.tsx`, `src/strategy.ts` |
| 1 | `docs/CHANGELOG.md`, `src/game.ts`, `src/render/homestead.ts`, `src/render/realms.ts`, `src/sim/battle.ts`, `src/sim/march.ts` |
| 0 | `docs/ROADMAP.md`, `src/court.tsx`, `src/main.tsx`, `src/render/queen.ts`, `src/render/queen/face.ts`, `src/render/war.ts`, `src/render/wilds.ts`, `src/sim/harbour.ts`, `src/sim/realm.ts`, `src/sim/scouting.ts`, `src/sim/settlement.ts` |

The Crown 6 commit touches two of those shared files, `src/game.ts` and `src/sim/harbour.ts`. Preserve the campaign launch and restore path, the first frozen frame, command ownership, the queen's guard signal and mission-specific suppression of ordinary raids and victory. Also protect main's worker assignments, harvesting, disband and passenger rules, recovery, prices, garden art, performance work and activity logs. Check each merged behaviour in a campaign and in an ordinary match. The owner controls when integration happens.

## What was built

Home → **Campaigns** → select a story → **New campaign** → choose the queens or neighbourhood → **Begin**. Use **Continue** in the same browser profile and origin. **Finish the scene** resumes an already recorded victory. Replaying a completed chapter warns before replacing later decisions. Ending review retains the winning cast and history.

- **20 numbered chapters, 24 playable scenarios.** Seven Crown and eleven Takeover lead-ins feed six earned final battles. Each final battle has two operations and its own directed ending. The last order changes the operation and closing beat. Only earlier wins determine the earned battle. A tie goes to the first vote for one of the tied leaders.
- **Crown.** The chosen friend rescues six villagers, receives the keys and later commands the occupation. The third court stays the old rival. The ship, patched sail, shoe, cuff, signature, reply pigeon, missed dance and keys return in the story. The [Crown log](Campaign%20-%20Bring%20Your%20Own%20Crown/PROGRESS.md) records the earlier passes.
- **Takeover.** Shah and Sari's chair dispute becomes a pageant. The majority in chapters 1–3 earns the sash and goes out first. The other woman becomes Contender. Votes 4–11 decide the last battle. Yrsa, Autumn or both retain their land independently of the title. The joint option changes command during play. See the [Takeover log](Campaign%20-%20Neighbourhood%20Takeover/PROGRESS.md) for all eleven lead-ins, the two offcuts, thirteen bundles, march, palace keys and final bow.
- **Presentation.** Campaign library, casting, chapter list, role and objective panel, camera links, field orders, cinematic shots, live battlefield surveys, scene navigation, captions, pause, skip, reduced motion and archived endings. [The visual review](REVIEW.md) includes actual play, greyscale silhouettes and all four ages across 20 courts. See [the latest comparison](REVIEW.md#the-escape-on-integrated-main) for the officer, plate, gun crews and throne.
- **Storage.** Version 1 uses `ravenfjord.campaign.1.byoc` and `ravenfjord.campaign.1.takeover`, each with a separate `.chapters` recovery record. An order remains pending until victory. A retry preserves an already committed order, a replay retains the earlier prefix and a review adds no award. The history limit is 256 performances per book. Ordinary `ravenfjord.saga.2.` slots remain separate. See [save rules and recovery](SAVES.md) and the [older Crown 6 checkpoint caveat](#older-crown-6-saves).

### Where to look in the code

| Concern | Starting points |
| --- | --- |
| Menu, launch and casting | `src/menu.tsx`, `src/stories.tsx`, `src/storyLibrary.tsx`, `src/match.ts`, `src/game.ts` |
| Roles, votes, world and objectives | `src/data/stories.ts`, `src/data/storyMaps.ts`, `src/sim/stories.ts`, `src/sim/storyPlan.ts` |
| Commands, pressure and outcomes | `src/storyOrders.tsx`, `src/sim/storyBattle.ts`, `storyEvents.ts`, `storyEncounters.ts` and the individual mission modules in `src/sim` |
| Records and validation | `src/storySave.ts`, `src/sim/storyRecords.ts`, `tests/storySave.test.ts`, `tests/storyRecovery.spec.ts` |
| Staging, dialogue and sound | `src/storyFilm.tsx`, `src/storySurvey.tsx`, `src/storyPercussion.ts`, `src/i18n/storyScript.ts`, `src/i18n/storyVoices.ts`, `src/render/story*.ts` |
| Repeatable trials | `tests/storyPlay.ts`, `tests/storyRetry.ts`, `tools/story*.ts`, `story.playwright.config.ts`, `tools/storyEvidence.mjs` |

### Implementation history

| Commits in order | Work recorded |
| --- | --- |
| `e1c2849`, `23082f4` | Connected the resolver, campaign books, chapters, command changes, live operations and checkpoint recovery. |
| `a9b938f`, `cd7d7c9` | Directed the cast and six endings. Added scenery, lock pursuit, ceasefire fixes, earlier-order interventions and defeat trials. |
| `5466277`, `e850e8f` | Carried two dishes across commands, hardened saves and controls, fought Aqua and rescued judges or spectators. |
| `4aee6dd`, `a757717` | Reworked bridges, wharf, mine and witness. Added the receiving line, full elephant train and both toasts. |
| `28ee707`, `2653f05` | Built the rival hall under siege and flew Shah's guard across the wall to open the service gate. |
| `67e0789`, `aa5e1f0` | Fought the palace counterattack and held both banks with the owners' actual holdings. |
| `37afcdb`, `e9a9187` | Staged the keys on the flagship, protected the frozen first frame, and built the tow, siege and post-house rescues. |
| `5e62998` | Added the eleven approved gameplay exports and checked playback of all twelve cues in Chrome. |
| `68a8021` | Recorded the first campaign handover. |
| `e257903` | Committed the revised prison escape, both rescue orders, guard signal, field and cinematic work, checkpoint validation and trial tools. |

## Bring Your Own Crown · chapter status

| Chapter | Playable work and consequences | Current evidence and remaining work |
| --- | --- | --- |
| 1 · The woman who came back | Recover the crown and protect the crossing. The chosen ally turns back under fire for the six, with the baker last. The veterans go with her or stay at home, changing 6 and 7. | [Island](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/island.jpg) and [return](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/return.jpg). [760 rescues](QUALIFICATION.md#rescue-at-the-quay) and [the sail, officer and passengers](REVIEW.md#six-at-the-quay). If the guard stops ahead of the scout, send March again. At the bridge recover a dropped crown or rally its carrier. |
| 2 · Strictly personal | Defend both batteries and bring the queen and guard to the flagship. Entrust the river gate or hill fort, then cover the departure. That changes the landing and the road home. | [760 cast runs](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/departure.csv), 9,880 reads. Two handover reloads in Chrome kept the tick fixed. |
| 3 · One of a kind | Tow the royal party or breach the yard. Save the postmistress and ledger from the fire. Copies or the private handwriting lead to different ways of catching the barge. | [760 cast runs](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/landings.csv), 13,596 reads and [eight retries](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/landingretry.csv). |
| 4 · Six men to carry an aunt | Intercept the moving barge via riders at the lock or the printer's signal. Take the press or circulate the plates to open the next entrance. | [Lock](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/lock.jpg) and [signal](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/signal.jpg). [760 cast trials](QUALIFICATION.md#the-procession-through-the-locks) covered both interceptions. A late rider can miss the lock. See [boarding and retry](QUALIFICATION.md#missed-boarding-and-retry). |
| 5 · Return to Sender | Take the front door or back stair, bring the keeper and bird to the postmistress and see the reply enter the ally's sleeve. Expose the runner or take the seal. | [760 wins, 384 timings and 16 successful retries](QUALIFICATION.md#the-keeper-and-the-last-reply-bird). [Twenty allies and the reveal](REVIEW.md#the-keeper-and-the-sender). |
| 6 · All rise | The signed plate, supper and captain lead to four approaches and two rescue orders. Both groups must reach the quay. The first rescue determines support at home. | [760 wins, 32 timing checks and eight retries](QUALIFICATION.md#escape-from-the-supper) on main. See the [updated visual review](REVIEW.md). |
| 7 · The wrong side of your own gate | Approach by mill race or quarry. Use the battery or breach. Free the six workers and rebuild, or mobilise at the ovens. Retake the hall and spare the captain or free the bearers. | [All eight combinations](QUALIFICATION.md#return-to-the-capital) passed across 760 victories. The slower rescue now has a specific warning when the ship is under fire. Five deliberate 12-second waits still lost the ship. |
| 8 · The second sitting | The captain clears a landing or the bearers recall one company. The earned operation is the tower and palace, three masts, or recall and evacuation. | Both benefits and both tactics cleared all 380 ordered casts at the [tower](QUALIFICATION.md#the-signal-tower-and-the-palace), [masts](QUALIFICATION.md#the-three-masts) and [quay](QUALIFICATION.md#the-last-boat). See the [films and field comparisons](REVIEW.md). |

### Crown 6 escape in e257903

The former ally now commands the guards at supper. Chapter 5A gives cover and the old rival's archers. 5B takes the seal past the cordon. Independently, 1A gets the captain to turn away for four uninterrupted beats of 16 ticks each. 1B fights through a working gallery grille. The order panel sends guards ahead before the queen joins them. A manual move or halt supersedes that instruction. Earlier versions sent her too far ahead and lost her before the rescue.

- **A · Admirals first.** Escort the first group to the shore guns and clear the hostile cutter. A shot in flight survives withdrawal and reload. The next shot needs both queen and escort. Rescue the riders and head for the quay.
- **B · Riders first.** Escort the first group to the stable court and hold the winch for 80 continuous ticks. The service gate changes hands and the party can reach the admirals. Withdrawing the queen resets the hold.
- **Both orders.** Free the second group within 1,600 ticks of freeing the first. The final tick counts. An abandoned group under enemy guard can be recaptured after 240 ticks. A free guard can take over from a fallen escort. The queen and two distinct escorts must make the quay. Defeat after commitment restores the split with the same order. See [save compatibility](#older-crown-6-saves).

### Earlier Crown 6 trials

The first wider simulation covered 380 ordered lead and ally pairs with both orders. All 760 won with 15,751 checkpoint reads, but 146 rider runs could open the grille in exactly 80 ticks. The riders were already too close to the winch. Their position moved to (65, −8) and the queen's guard post to (67, −10). The earlier temporary log is gone. [All 760 passed again](QUALIFICATION.md#escape-from-the-supper) with `bun tools/storyCasting.ts 6` on `849b39e`. The quickest rider party took 119 ticks on the new approach.

- **[32 revised escape runs](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/prison-handover.csv).** Seed 9, Japanese lead, Egyptian ally, Viking rival, banquet terrain 5, placement 0, Normal, mode 0, personality 0, speed 1. In `tests/storyPlay.ts`, call `play({ ...fixed, orders }, choice, true, delay)` for prefixes `AAAAA`, `AAAAB`, `BAAAA`, `BAAAB`, each choice A and B and delays 0, 60, 120 and 240 per phase. All 32 won through normal movement with 512 restored checkpoints. Time to open after the first rescue was 134–363 ticks for the guns and 127–400 for the grille. The second release took at most 950 of 1,600 ticks. Every row ended with two escorts and a living queen.
- **[Eight defeats and retries](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/prison-retry.csv).** Run `bun tools/storyRetries.ts byoc6 3 AAAAB`, changing the prefix for the other three approaches. Withdrawing during phase 3 lost the queen four times and the hostages four times. Each retry restored phase 2 with the same pending order. Each second attempt won. No ending award belongs to this chapter.
- **Ten focused tests passed** in `tests/storyBreakout.test.ts`. They cover the four beat cues, all eight paths, manual halt, the last rescue tick, an airborne shot, the interrupted winch and orchestra, replacement or recapture, an escort left behind and malformed records. The [browser test](../tests/storyOrchestra.spec.ts) subsequently confirmed the four knocks and counts together. A listener should still check the mix.
- **Earlier discovery failure resolved.** The Crown gallery and Takeover perimeter fixtures both used `opened`. The gallery now uses `galleryOpen` in `tools/storyFields.spec.ts`. The collection now discovers both.

### Older Crown 6 saves

**Main now supports the original five-stop route.** All 54 generated legacy checkpoints loaded and completed, covering both orders and all four openings. A separate reconstruction at tick 469 resumed at phase 3 with prefix `AAAAB`, pending A and archived win `BAAAABBA`. The escort reached the quay on tick 936. Keep the stored escort, field and retry together. A fresh chapter uses the new prison. Existing records stay at version 1.

Earlier result at `e257903` follows for diagnosis. The revised validator requires `battle.breakout` in a chapter 6 checkpoint. The save version and keys are unchanged. A local fixture from `5e62998` at tick 469, phase 3, with prefix `AAAAB` and order A was accepted by that revision. The revised code reported it as corrupt and left it untouched until explicit recovery. In a memory-only store, restoring the small chapter record retained the prefix, Japan, Egypt and Viking cast and the archived `BAAAABBA` victory. It discarded the active battle and pending order. The player starts the chapter again. No browser profile was used. Main can now continue that same mid-chapter save, as described above.

### Crown 6 visual check on main

[Scene and field comparisons](REVIEW.md#the-escape-on-integrated-main) cover both widths, the handover, four beats, signature, captain, victory shots, throne, ships and working furnace. The paired guns now use the same prop on the field and on stage. [Motion and restore results](QUALIFICATION.md#following-the-movement) include the gate, winch, crew and hoist. A listener should still judge the cues over the score.

## Neighbourhood Takeover · chapter status

| Chapter and command | Playable work and consequence | Recorded check |
| --- | --- | --- |
| 1 · Shah | Collect the invitations or key and hold the chosen entrance. Sari takes the other entrance. The choice also sets the palace counterattack lane. | [90 trials across 1 and 2](Campaign%20-%20Neighbourhood%20Takeover/evidence/reception.csv) with 837 restores |
| 2 · Sari | Protect the last of 22 elephants, return the diamonds or bring the band, then cue the bells or take the terrace. The drummer or drained fountain helps in 5. | [Rear ranks](Campaign%20-%20Neighbourhood%20Takeover/evidence/rear.jpg), [diamonds](Campaign%20-%20Neighbourhood%20Takeover/evidence/arrival.jpg) and [brass](Campaign%20-%20Neighbourhood%20Takeover/evidence/brass.jpg) |
| 3 · Neighbour | Deliver two dishes, switching carriers in joint play. The destination supplies the next hall. The majority earns the sash and is eliminated. | [Boat](Campaign%20-%20Neighbourhood%20Takeover/evidence/boat.jpg), [handover](Campaign%20-%20Neighbourhood%20Takeover/evidence/carriers.jpg) and [terrace](Campaign%20-%20Neighbourhood%20Takeover/evidence/terrace.jpg). Both Hostesses tested. |
| 4 · Hostess | Build and defend the rival hall against nine hopefuls. The grandstand or building yard supplies a rescue chain or timber barricade. | [576 trials](Campaign%20-%20Neighbourhood%20Takeover/evidence/fair.csv) and 6,696 reads |
| 5 · Contender | Fight Aqua, tow the judges or beach the rescuers for the cheap seats. The carts get an outer lane or a screen. | [64 trials](Campaign%20-%20Neighbourhood%20Takeover/evidence/lotus.csv) and 704 reads |
| 6 · Neighbour | Bring the ore carts through, hold the wharf and build the mine. The silver stage or dockworkers change the carpenter's passage. | [48 trials](Campaign%20-%20Neighbourhood%20Takeover/evidence/silver.csv) and 542 reads |
| 7 · Sari | Recover the carpenter and his bag. Show the two offcuts and thirteen bundles. The panel or front row opens the route in 10. | [96 trials](Campaign%20-%20Neighbourhood%20Takeover/evidence/witness.csv) and 1,056 reads |
| 8 · Shah | Fly the carpet with a real guard, land and open the service gate. Audience or builders provide supplies or cover in 11. | [362 combined marches](QUALIFICATION.md#evening-wear), 194 saves and 144 landings. At the double picket send both files together or the flank first. |
| 9 · Neighbour | Feint by ferry, bring settlers through the hedge or combine both. Build the outpost, keep both flags and set the bridge for an official procession or a market. | [144 trials](Campaign%20-%20Neighbourhood%20Takeover/evidence/banks.csv) and 2,256 reads |
| 10 · Contender | Silence two armies within 600 ticks of getting ready. Choose who carries the fan. The judges are shut in the jewel room. | [432 timing trials](Campaign%20-%20Neighbourhood%20Takeover/evidence/peace.csv). Latest standard success at tick 293. |
| 11 · Shah | Use the open gate and keep Shah and a guard in the hall for 240 uninterrupted ticks. Sari keeps the keys. Assign the balcony or outer gate. | [576 trials](Campaign%20-%20Neighbourhood%20Takeover/evidence/palace.csv), 6,948 reads and [two retries](Campaign%20-%20Neighbourhood%20Takeover/evidence/hold.csv) |
| 12 · Contender, Hostess or neighbour | The bridge, fan and gate or balcony follow 9–11. The judges' escort, public reunion and paired parades have two tactics each. The land stays with the chosen neighbour. | [Judges](QUALIFICATION.md#miss-conquest), [Crowd](QUALIFICATION.md#first-out-last-bow) and [Street](QUALIFICATION.md#there-goes-the-neighbourhood) each passed 288 trials plus recoveries. |

The linked chapter checks span several builds. [Integrated results](QUALIFICATION.md#both-campaign-paths-on-main) include both Hostesses, all three deeds and both tactics across the three battles. Each finale also has its own trials with the eight [last three order combinations](Campaign%20-%20Neighbourhood%20Takeover/DECISIONS.md#change-the-battlefield-without-changing-the-ending). Keep the fan with its assigned carrier, the second bar for the Crowd ceremony and the unnecessary bow for Street.

## What the evidence establishes

### Six earned browser routes

See [the repeat on integrated main](QUALIFICATION.md#six-journeys-and-six-earned-replays) for the current six routes, both tactics, all 66 wins and six reloads on `becf8bfc`. [The comparison sheets](REVIEW.md#both-tactics-from-the-same-save) show the two fields and closing shot for each replay. [Start and resume](README.md#start-or-continue) explains the two books.

#### Earlier pilots

These are **automated Chrome pilots on earlier production builds**. A used the visible controls from home through every chapter to the archive. B used the same saved profile, replay warning and earned final battle. Both tactics won. The timings are final chapter ticks, with A first and B second. The last column gives the narrative check and final shot ID. The [Crown CSV](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/pilots.csv) has 24 home chapters and three replays. The [Takeover CSV](Campaign%20-%20Neighbourhood%20Takeover/evidence/pilots.csv) has 36 home chapters and three replays.

| Ending and earlier orders | What A and B changed in battle | Seed · ticks A / B | Closing check |
| --- | --- | --- | --- |
| Crown · The rightful ruler · `BAAAABB` | A brought the coffin through the water gate. B carried standards up the stair. Hold tower and palace for 240 consecutive ticks. | 249354 · 827 / 1003 | The plate and the original keys · `originals` |
| Courts · First-class postage · `AAAAABB` | A placed the admirals' guns at the exposed mast. B brought the old rival. Defend all three masts together. | 414393 · 720 / 870 | The stamp and the aunt's order for two hundred · `twoHundred` |
| Pact · The last boat · `AABAABB` | A sent the captain for the prisoners. B put the baker in charge and opened the boom. Recall the occupiers and evacuate the quay. | 163189 · 1291 / 1199 | The ship turns back, trial tomorrow, one dance tonight · `dance` |
| Judges · Miss Conquest · `AAA AAAABBBB` | A took the ballroom stairs. B used the laundry chute. Escort all three judges to the silver carpet. | 638675 · 1194 / 1220 | Next year's Hostess and the measuring of the chair · `nextChair` |
| Crowd · First out, last bow · `AAA AAAAABBB` | A saved the band. B saved the children's table. Bring both stands to the fountain. | 741697 · 1756 / 1723 | The little chair on shields · `keepCool` |
| Street · There goes the neighbourhood · `AAA BAAAABBB` | A led with elephants. B led with the carpet. Keep the three sites and pass both columns through the arch. | 998950 · 1814 / 1718 | The beam goes up and both women still bow · `voluntary` |

The Crown pilots used a Japanese lead, Egyptian friend and Viking rival. Takeover used joint ownership and `AAA`, eliminating Shah. `AAB` eliminates Sari. The other eliminations and owners have simulation and targeted browser coverage. The complete journeys predate much of the mission work and the approved GP audio. Use the current tables above for the repeat with the approved clips.

### Simulation, saves and playback

- **Before the first handover.** `bun run test tests/stories.test.ts tests/storyBreakout.test.ts` passed 15 tests across two files. The five resolver tests include all **4,352** complete histories before cast repetition, every prefix, a tie with an opening vote for a loser and all 18 changed-order pairs. Crown gives 110 Crown, 80 Courts and 66 Pact results. Each of the three Takeover ownership choices gives 896 Judges, 1,920 Crowd and 1,280 Street, split evenly by first elimination. This measures branching. The pilot table measures browser play.
- **Earlier focused checks.** `bun run typecheck` and focused ESLint on nine changed source and test files passed. The [Crown 6 trials](#earlier-crown-6-trials) recorded 32 wins with 512 restored checkpoints, plus eight deliberate losses followed by eight wins. An earlier 225-test campaign run across 22 files was after Crown 3. No full-project result is claimed for this snapshot.
- **Earlier movement and recovery evidence.** The two progress logs link the original 404 simulation wins at each delay, with 4,709 reads at zero ticks and 4,860 at 60 ticks. The 48 withdrawal cases cover both orders in all 24 scenarios. Later chapter-specific trials have their own revisions and conditions. See [the repeat on main](QUALIFICATION.md#both-campaign-paths-on-main) for the expanded set.
- **All 12 Takeover recordings approved.** The owner cleared the outstanding takes. Sari has GP-04, GP-07, GP-26, GP-32, GP-40 and IN-10. Producer has GP-41, Carpenter GP-42 and GP-43, Yrsa GP-44, Shah GP-45 and GP-46. [Take sheet](Campaign%20-%20Neighbourhood%20Takeover/evidence/takes.csv) and [playback checks](Campaign%20-%20Neighbourhood%20Takeover/PROGRESS.md#28-december--approved-dialogue). Fourteen targeted Chrome tests passed. GP-40 belongs only to Sari's elimination, GP-44 to solo Yrsa and IN-10 to the palace loss under either sash. Earlier holds in the dated logs are superseded.
- **Privacy.** Only game exports are in `public/takeover` and the existing IN-10 in `public/sari`. Keep private sources, production metadata, browser profiles and raw reports local. Preserve manuscript IDs and captions. Any additional missing take must be flagged by speaker and ID. Never substitute browser or operating-system speech.

## Remaining work when the owner resumes

1. **Campaign suite complete.** The Crown gallery uses `galleryOpen` and the Takeover perimeter uses `opened`. Discovery grew from 148 cases to 255. [All 255](QUALIFICATION.md#all-fields-on-one-build) passed on `becf8bfc` in one production build. Use fresh folders for any repeats.
2. **Crown 6 checked.** [The revised escape](QUALIFICATION.md#escape-from-the-supper) passed all 760 cast trials, 32 timings, eight retries, 54 old checkpoints and both screen sizes. Keep the listener check open. Retain the earlier comparisons for reproduction.
3. **Checked the five earlier Crown battles.** [The capital](QUALIFICATION.md#return-to-the-capital) passed all eight combinations and 11,140 checkpoint reads. The controlled ship losses are intentional. Keep their hull warning. The [island](QUALIFICATION.md#when-the-scout-falls-behind) passed the delayed pursuit, carrier and passenger checks. The [locks](QUALIFICATION.md#the-procession-through-the-locks) passed the signal, riders, missed boarding and late reinforcement checks on both layouts. The [aviary](QUALIFICATION.md#the-keeper-and-the-last-reply-bird) kept its timing for all casts. Keep both escorts, the sealed loft, the pause before the answer and the separate order after the scene.
4. **All six finales passed.** Repeated 1,520 cases for each Crown battle and 288 for each Takeover battle. The [full matrix](QUALIFICATION.md#both-campaign-paths-on-main) includes both eliminations, all three deeds and both tactics. [The 12 browser journeys](QUALIFICATION.md#six-journeys-and-six-earned-replays) include a fresh win and replay for each ending.
5. **Presentation and recovery.** See the [cast, motion and field comparisons](REVIEW.md), [43 film, dialogue and recovery passes](QUALIFICATION.md#films-sound-and-recovery-on-main) and [Library checks](SAVES.md#library-recovery). Check legibility and manual commands on the Mac and listen to all takes against the score. [One earlier Autumn position](SAVES.md#there-goes-the-neighbourhood) needs a chapter restart after an unsuccessful split.
6. **Phase 5 paused.** Both campaigns passed the latest live start, save and Continue checks. Resume whole-game checks with the [peaceful forest crossing](../docs/NEXT_CHAT.md), then images, long games and the final offline and online transfers. Keep player evidence separate from automation.

### Commands for the next implementation pass

Run one job at a time on the shared Mac. Check free ports first. The project configuration can reuse a listener on 5187. Confirm its worktree or use `GAME_URL` with a separate server for this checkout. The campaign configuration starts a strict preview on 54993 by default and accepts `CAMPAIGN_PORT` and `CAMPAIGN_BUILD`. Keep the same origin and profile directory for A and B. Use fresh output directories for each repeat.

```sh
git status --short --branch
git merge-base HEAD main
git rev-list --left-right --count HEAD...origin/main
bun run test tests/stories.test.ts tests/storyBreakout.test.ts
bun run test:e2e --config story.playwright.config.ts --list
bun tools/storyCasting.ts 6
bun tools/storyRetries.ts byoc6 3 AAAAB
bun tools/storyRoutes.ts 0
bun tools/storyRoutes.ts 60
bun tools/storyRetries.ts
bun tools/storyTiming.ts
bun tools/storyBlockade.ts
bun run verify
```

Build once for these checks and keep the preview port and profile directory unchanged between A and B. Use a unique output folder per run. The dedicated campaign configuration covers tools in `tools/`. The final command runs the separate project tests in `tests/`.

```sh
CAMPAIGN_OUTPUT=playwright-report/campaigns/next-fields bun run test:e2e --config story.playwright.config.ts -g 'live field|escort relief'
export CAMPAIGN_PROFILES=playwright-report/campaigns/next-profiles
CAMPAIGN_OUTPUT=playwright-report/campaigns/next-a bun run test:e2e --config story.playwright.config.ts -g 'from home'
CAMPAIGN_OUTPUT=playwright-report/campaigns/next-b bun run test:e2e --config story.playwright.config.ts -g 'replay earned battle'
node tools/storyEvidence.mjs byoc playwright-report/campaigns/next-a playwright-report/campaigns/next-b
node tools/storyEvidence.mjs takeover playwright-report/campaigns/next-a playwright-report/campaigns/next-b
bun run test:e2e --workers=1
```

Keep the original pilot CSVs as historical evidence. Record the new revision, cast, seed, placement, timing, browser and outcome beside each new set. A prior green run cannot establish current compatibility.
