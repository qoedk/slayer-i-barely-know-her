# Slayer… I Barely Know Her! · Consolidated plan · 28 December 2026

**[Phase tracker](PROGRESS.md)** · Player fixes and Phases 1–4 are [live on GitHub Pages](RELEASE_STATUS.md#verified-deployments). Phase 5 began on `74d6ddd`. The menu fix shipped in `1e0f72a` and the Compact graphics label in `6ef608f`. Neither changed the simulation. [Phase 5 handover](NEXT_CHAT.md) covers the finished Mac runs and the remaining field checks.

Flag checks requiring a player, physical device or provider and continue with the other checks and phases. Record only what actually passed. Deployment to the existing beta leaves the wider release decision open.

**Integration status.** Merges `2d145d8` and `8305681` bring all 20 primary local branch tips into existing main. Read [the current balance results](BALANCE.md) and [the outstanding field checks](#ordered-work). The older branch counts below are retained for audit only.

## What the recent chats left before integration

Snapshot before this document. Commit counts are relative to local main at `61071ac`. The branch names below refer to the primary repository unless stated otherwise.

| Work | Evidence and status | Decision |
|---|---|---|
| Public beta | [Pages](https://qoedk.github.io/slayer-i-barely-know-her/) returned `050fa9f`, matching origin/main and [successful publish](https://github.com/qoedk/slayer-i-barely-know-her/actions/runs/52375081950). No open GitHub issues or PRs. PRs [1](https://github.com/qoedk/slayer-i-barely-know-her/pull/1) and [2](https://github.com/qoedk/slayer-i-barely-know-her/pull/2) merged. No GitHub releases listed. | Use [release status](RELEASE_STATUS.md) and [court trials](PLAYTEST-COURTS-2026-12-28.md) for what players can try. |
| Local main | Three commits ahead, none behind. `02831a0` changes the rival, costs, gathering, workers and diagnostics. `5e4f7a9` adds [Xbox notes](XBOX_EDGE_HANDOVER.md). `61071ac` records [rival verification](RIVAL_BALANCE.md). Clean at inspection. | Only the first changes gameplay. A push to main would include it and trigger publishing. |
| Public readiness | `codex/public-readiness` at `98b6839` is one unique commit, three behind. Base `050fa9f`. Read `git show 98b6839:docs/PUBLIC_HANDOFF.md` and `git show 98b6839:docs/LAPTOP_REHEARSAL.md`. | Import once. The same commit exists in a separate release repository. Its 35 files cover docs, 17 measurement tables and tools. |
| Campaigns | `codex/both-campaigns` at `f615fa0` is clean, 18 unique commits, 65 behind. Base `1c3cc4e`. Read `git show f615fa0:campaigns/HANDOVER.md` and the adjacent CHECKLIST.md and REVIEW.md. | Both campaigns have playable implementations. Earlier reports of 22 outstanding edits are obsolete. `e257903` committed Crown 6 and `f615fa0` preserved the trials. The latest changes have no final regression pass. |
| Earlier work | `afeaae9` merged the campaign briefs, `dbae2ed` and `c6038c6` brought in earlier gameplay and the naval regression. Comparison tag `comparison-2026-12-27` points to `febf67c`. | Keep 20 courts, 60 flyers, Airfields, waterfronts, Forge, continuous gathering, loading headlines, three battle types, Library, private saves, worker art, gardens, disband, harbour settings and [builder recovery](AFTER_RAIDS.md). Avoid replaying old feature batches. |

## Ordered work

### 1 · Preserve and reconcile

- [x] Reviewed the original notes, both local handovers and refs. Work on existing main under `output/rival-balance/main`. Keep private reports, local launchers, personal notes and credentials outside Git. Run one low-priority job at a time.
- [x] Preserved outstanding files, both comparison repositories, all trial branches and seven stashes. Retained the original worktrees. See [the decisions by source](INTEGRATION.md#what-was-preserved-separately).
- [x] Integrated readiness first. Kept both histories and both diagnostics sections. No runtime or asset differences in that merge. Validated 809 rows in 17 tables and checked that a mismatched report was rejected. Fresh performance measurements remain in step 5.
- [x] Reconciled the campaign conflicts and included the earlier rival, capital and graphics work. Retained the original save identifiers. See [the wardrobe review](WARDROBE.md) for colour and name coverage and [release status](RELEASE_STATUS.md) for title and download changes.
- [x] [Published and verified](RELEASE_STATUS.md#verified-deployments) `61ccb5d` after 1,397 tests. The public Hard start and the offline Medium and Hard starts used the same two courts, seed and speed.

### 2 · Verify rival pressure and recovery

- [x] Passed [the rival browser checks](RIVAL_BALANCE.md#phase-2-on-integrated-main) across the two runs. Verified direct difficulty links, named saves, older stockpiles, reload, disband, workers, gardens, harbour routes, builder recovery and actual JSON and ZIP downloads paired by match ID.
- [x] Before tuning, the merged game reproduced the earlier fortified switch. Plain and recorded summaries matched at 52,506 ticks. All decision ticks, 1,865 events, 88 samples, no omissions, ledger totals and difficulty changes reconciled. Preserve match log v2 and optional rivalActivity v1, paid queues and old harvest clocks.
- [x] Repeated the [post-raid checks](RIVAL_BALANCE.md#recovery-across-all-20-rivals) for 20 courts on Medium and Hard. Every rival rebuilt its barracks and restarted training. Compared [timings, spending, upgrades and outpost sites](RIVAL_BALANCE.md#mistbound-mount-on-the-integrated-beta) in three tower games.
- [x] [All 28 matched openings](RIVAL_BALANCE.md#matched-openings-on-the-integrated-beta) finished on the same side as the earlier rival update. Hard retained all 14 initial contact and Hall hit times. The three Medium raid cases gave more time before the first Hall damage.
- [x] [A reserve of up to twelve](RIVAL_BALANCE.md#what-happened-at-the-door) extended the scripted Medium and Hard games by 12:45.85 and 9:53.50. Mali still won after destroying the outer production sites.
- [x] [Published and verified](RELEASE_STATUS.md#verified-deployments) `563ad91`. All 1,397 tests and the three live Mistbound Mount starts passed.
- [ ] **Player on Mistbound Mount, seed 141162.** Axiom against Mali, strategic, fresh Medium and Hard, then Easy to Hard at 27:04.6. Record when pressure changes the player's plan, new sites, return after a barracks loss, scout losses, Grain, waits, age versus Hall affordability and late surplus. Compare defended homes and tower lines. Scripted games do not predict human difficulty.

### 3 · Defend every capital

- [x] Reviewed the Hard counterpart on `050fa9f`. The player won at 56:26 and welcomed the challenge. Reconciled all 132 damage records for the one breach against the published limit. Keep the assessment on the revised build separate.
- [x] [Compare the two openings and the Hall rules](BALANCE.md). The 20.45 seconds on the public beta was a player observation. The paired simulations use the same commands as their own baseline. Controlled tests cover exposed, tower-covered and siege attacks. A fresh Hard opening retained the party sizes, launch times and first hit. In Medium the opening forces now rise from five to seven to nine instead of five to eight to twelve on this map.
- [x] Give starting Halls longer protection at every tier. Keep the extra Hall’s ordinary 960 base HP. Exercise all 20 home and rival courts, change of ownership, contested and broken holds, flyers, old saves, mid-attack reload, secondary courts and crown rules. The 20-second occupation applies to capitals, with five seconds for actual outposts.
- [x] [Repeated the 84 defence cases and six duels](BALANCE.md#phase-3-on-integrated-main). A saved Hard breach kept the current troop orders until the player chose the Amazon defence command. Added a court-specific hover hint and accessible description.
- [x] [Published and verified](RELEASE_STATUS.md#verified-deployments) `849b39e`. All 1,398 tests passed. Medium and Hard opened on the right Canopy setup, and both controlled Hall alerts preserved selection and named the Amazon order.
- [x] [Medium on the revised beta](BETA_TEST.md#return-to-the-canopy) · `849b39e`, The Midnight Canopy, 2027, Amazons against Axiom, They Came to Slay. Victory with an undamaged home Hall. The returning player enjoyed the challenge and deliberately extended the game after reaching the enemy capital. Raw exports and the detailed review stay private.
- [ ] Hard on the same revision and opening. Use the private launcher for `849b39e` to match the revised Medium game. The public URL follows the latest beta. The red Hall warning still needs a player to receive a hit. Check recognition, camera controls, orders, route back, tower coverage and outcome. Keep the earlier Hard game on `050fa9f` separate.

### 4 · Finish campaign qualification on integrated main

- [x] Separated the gallery and perimeter fixtures. First discovery found 148 cases. Loaded and finished 54 generated legacy checkpoints on the original five-stop route with the saved order intact. Keep the [campaign handover](../campaigns/HANDOVER.md) for further play and visual checks.
- [x] [760 revised escapes](../campaigns/QUALIFICATION.md#escape-from-the-supper) passed with 15,751 checkpoint reads. Repeated 32 timing runs and eight deliberate losses followed by successful retries. Traced the 15 changed timing rows to the mounted movement fix. Reviewed 14 scenes and the separate Takeover gate at both sizes. [Compared the four beats, captain, plate, throne, all 20 ships and the four queen stages](../campaigns/REVIEW.md#the-escape-on-integrated-main).
- [ ] **Listener needed.** Check the four knocks and approved dialogue against the score on the Mac and report any masking or distracting changes in volume.
- [x] [Tested all eight combinations in Crown 7](../campaigns/QUALIFICATION.md#return-to-the-capital) across 760 victories. The 64 extended waits and eight retries kept their outcomes. Spacing the six villagers changed the walk to the barracks. Captives no longer answer orders or reveal guard positions. The barracks accepts one paid site.
- [x] [760 rescues and 96 old records](../campaigns/QUALIFICATION.md#rescue-at-the-quay) kept their original finish times. Retried all six withdrawals. Recovered a dropped crown, sent the scout after a stalled pursuit and brought in the delayed carrier. Reviewed the film on every hull and the Pact civilians at both landings.
- [x] [760 lock pursuits](../campaigns/QUALIFICATION.md#the-procession-through-the-locks) cleared with late relief in the correct lanes. Tested 84 saved positions, 84 split parties, 72 delays and ten retries. [Reviewed controls at both widths, bridge, 20 barges, 20 portraits and the timed dive](../campaigns/REVIEW.md#the-procession-on-the-water).
- [x] [Crown 5](../campaigns/QUALIFICATION.md#the-keeper-and-the-last-reply-bird) finished on the original tick for all 380 ordered casts and both answers. The marker now waits for the actual escorts. Tested all 320 split parties, 16 retries, 136 earlier records and 64 ordinary parties with no detour.
- [x] [The rightful ruler](../campaigns/QUALIFICATION.md#the-signal-tower-and-the-palace) passed 1,520 cast and tactic trials, 48 recaptures, 118 earlier saves, 15 recoveries of the five stalled assaults, six retries and 16 browser views. The occupied posts, troop shortage and remaining hold are visible.

- [x] [First-class postage](../campaigns/QUALIFICATION.md#the-three-masts) held all three masts after the counterattack. Cleared all 1,520 cases, 72 recaptures, four retries and 123 transfers from older records. Kept soldier recovery and the cannon on the same hit clock.

- [x] [The last boat](../campaigns/QUALIFICATION.md#the-last-boat) cleared all 1,520 cases. The new orders protected the quay in 116 former losses. Tested 320 retakes, 160 delayed carriers, eight retries, 147 earlier saves and 348 positions from the lost battles. [Compared both landings and the returning ship](../campaigns/REVIEW.md#the-last-boat) across all 20 casts.

- [x] [Miss Conquest](../campaigns/QUALIFICATION.md#miss-conquest) held the judges and fan together. Repeated all 288 normal games and 192 rescues. Verified 198 earlier saves, 84 additional timings, 12 retries, both films and both field widths.

- [x] [First out, last bow](../campaigns/QUALIFICATION.md#first-out-last-bow) cleared all 288 normal trials, 120 rescues, 204 transfers, 84 more timings and 16 retries. The fountain now waits for all three groups and the fan. Checked both films and both field widths.

- [x] [There goes the neighbourhood](../campaigns/QUALIFICATION.md#there-goes-the-neighbourhood) cleared 288 trials, 168 rescues, 84 more timings and 14 retries. [214 earlier saves](../campaigns/SAVES.md#there-goes-the-neighbourhood) opened. One required a chapter restart to win. Checked the solo and shared endings and both battlefield sizes.

- [x] [Evening wear](../campaigns/QUALIFICATION.md#evening-wear) stopped in twelve of the longer routes. The two files can now march together and can relieve the other post. Checked 362 timings, both sets of 180 staggered orders, 144 landings and 194 saves.

- [x] [Both campaign paths](../campaigns/QUALIFICATION.md#both-campaign-paths-on-main) passed with both tactics and all 36 Takeover finale combinations. Verified the full 4,352 histories for each deed, 968 immediate and delayed trials, 48 defeats with successful retries and 3,050 additional trials. Seven comparison files matched the public build exactly.
- [x] [Library and chapter records](../campaigns/SAVES.md#library-recovery) · 24 passes across Chrome, Firefox and WebKit. Protected newer records, chapter copies, separate modes and locked chapters. Repeated all 48 defeats on the new save code.
- [x] [43 film, audio and recovery checks](../campaigns/QUALIFICATION.md#films-sound-and-recovery-on-main) passed in Chrome. All 12 approved Takeover lines played with the manuscript IDs intact.
- [x] [Six routes from home and six earned replays](../campaigns/QUALIFICATION.md#six-journeys-and-six-earned-replays) passed. Reloading all six alternate endings kept the shot, focus, tick and both awards.
- [x] [241 fields and both escorts](../campaigns/QUALIFICATION.md#all-fields-on-one-build) passed on `becf8bfc`. With the 12 journeys that covers all 255 dedicated campaign cases.
- [x] Merged the campaign branch into existing main and reconciled all nine conflicts. The remaining whole-game checks, graphics fallback and release rehearsal are in Phase 5.

- [x] [Published Phase 4](RELEASE_STATUS.md#verified-deployments) at `74d6ddd` after 1,543 tests. Checked the first march, save and Continue on both public campaigns. All 16 compared files matched.

### 5 · Qualify each candidate and decide on wider release

- [x] Local and GitHub `bun run verify` on `74d6ddd` passed 1,543 tests in 82 files.
- [x] [All 1,620 openings](RELEASE_REHEARSAL.md#all-courts-maps-and-rules) repeated. Every court, map, format and victory rule passed both paid jobs and reloads.
- [x] [840 save reads and three repairs](RELEASE_REHEARSAL.md#save-and-repair-comparisons) checked. `849b39e` agreed on every field. Keep the older builds separate because their rival decisions differ.
- [x] [Full Chrome repeat](RELEASE_REHEARSAL.md#the-two-harbour-test) passed 424 cases with no skips, including tutorial, restart, resume and rematch.
- [x] [Production browser sample](RELEASE_REHEARSAL.md#production-browser-sample) · 30 cases across Chrome, Firefox and WebKit. All 30 large text cases passed in Firefox, with both screen sizes in every court.
- [x] [Opening menu fix](RELEASE_REHEARSAL.md#escape-at-the-opening-film) published at `1e0f72a`. All eight live opening checks and a returning save passed. Repeated the expanded 36-case production sample and all 30 large-type checks.
- [x] [Compact graphics and full repeat](RELEASE_REHEARSAL.md#full-repeat-on-6ef608f) · 426 in Chrome, all 39 in the production sample and all 30 in large text. The review merge `d67e4de` kept all 1,424 files the same apart from the revision text. Confirmed the live menu, all game types, six earlier saves and both campaigns.

- [x] [Mac on AC](LAPTOP_REHEARSAL.md#comparison-on-29-december-2026) · 108 worker clicks, 36 active samples, 63 formations and nine contested crossings. All survivors arrived. One loss occurred on the earlier build. Preserved the eight tables and [restart prompt](NEXT_CHAT.md).
- [x] [Peaceful crossing](LAPTOP_REHEARSAL.md#peaceful-crossing) · 2,700 arrivals, no casualties on the revised route. Compared 270 images and recorded fixed and active rendering times.
- [x] [Fae and Atlantis browser hours](LAPTOP_REHEARSAL.md#browser-hours-on-6ef608f) · 240 windows, audio progress, memory samples, movement and income, exact reload and continued play.
- [ ] Repeat unplugged trials on the Mac, including physical trackpad input, battery and thermal conditions.
- [ ] Complete [field checks](BETA_TEST.md) including eight 30–60 minute player sessions, five first Library visits, first tutorial, worker recognition, two-device provider sync with both unlock methods and divergent edits, two loops per score on the Mac, spoken names, credits and rights. The revised Medium win on `849b39e` left the Hall untouched. Use that same build for the Hard comparison and keep the earlier `050fa9f` pair separate.
- [x] [Published d7beedd](RELEASE_REHEARSAL.md#phase-5-publication), verified six launchers, production files and starts, then transferred a synthetic save from public Chrome via offline Firefox to public WebKit. Older packages retained. Beta continues.

### Independent review · 29 December

[PR #3](https://github.com/qoedk/slayer-i-barely-know-her/pull/3) added a [decision record](../independent%20review%20by%20claude/2026-12-29%20Slayer%20review%20report%20and%20owner%20decisions.md) and [context](../independent%20review%20by%20claude/Context.md) during Phase 5. The original report lists 47 items to address, nine set aside, one retired target and 13 unresolved decisions. Use the subsequent [owner priorities](../independent%20review%20by%20claude/2026-12-29%20Slayer%20prioritised%20implementation%20plan.md) and [Mother tracker](../independent%20review%20by%20claude/Mother/TRACKER.md) for current decisions and sequencing. These features remain separate from Phase 5.

1. **Saving comes first.** For R3, check a running skirmish against a hard browser exit between saves. Compare the latest available checkpoint, work paid for and time lost. Plan R4 failure feedback and U8 ownership of Continue across tabs alongside this. Protect named slots, campaigns and the existing unload and visibility checkpoints. Include [rapid pause after a wardrobe roll](RELEASE_REHEARSAL.md#phase-5-publication) in the persistence checks.
2. **Measure performance without losing detail.** Use the [Mac comparison](LAPTOP_REHEARSAL.md) for P1 and P3. Keep the 300-unit crossing separate from battles. Retain U2 as [historical evidence](XBOX_EDGE_HANDOVER.md) only. The Compact fallback still handles desktop graphics failures for both match types in [retryLegacy](../src/match.ts). Removing it is a separate P4 compatibility decision.
3. **Test clarity with players.** Use the [field guide](BETA_TEST.md) and keep the first-match Crown suggestion separate from the matched raid games. Review names and the optional clean setting together. Track deferred accessibility items and hold unresolved content decisions for the owner.
4. **Plan multiplayer separately.** Start with [the proposed steps](../independent%20review%20by%20claude/2026-12-29%20Slayer%20review%20report%20and%20owner%20decisions.md#multiplayer-plan). Shared map state, player-relative commands, replay agreement, connection choices and hosting need evidence before a cross-device match. The existing cloud save trial tests file transfer only.

### Later design work

Use [the roadmap](ROADMAP.md) and [Phase C](PHASE-C.md) for fresh-seed seat bias, idle armies and outpost coordination, fleet recovery and AI airlifts, unresolved sieges, royal paths, spell counters, research choices and terrain bonuses. Keep creator and regalia expansion, permanent solo bonuses, diplomacy, multiplayer, hosted accounts, extra taunts and the separate Garden Party proposal outside the current acceptance checks.

## Repository inventory and cleanup decisions

**Historical snapshot before the two merges.** See [the reconciliation and recovery record](INTEGRATION.md) for what reached main, how overlaps were resolved and why the remaining copies were kept.

**Primary repository.** 20 local branches, eight remote heads and 17 registered worktrees. Only readiness and campaign implementation contain commits outside local main among local branches. No staged changes observed. Four missing worktrees are marked prunable, covering Xbox, menus (detached `205c4df`), all-court art and loading headlines. All four tips are ancestors. No pruning performed.

- The other 17 local branches under `codex/` are a4-live, air-wings, all-court-art, campaigns, court-checks, court-followup, court-music, dec16-integration, gathering-playtest, loading-headlines, mexicana, pelagia-villagers, petal-release, phase11-art, royal-dynasties, three-courts and xbox-safe. Ancestry covers committed history only.
- **Outer mexicana** at `43f2b10` is three ahead of its remote and 145 behind local main. Outside output there are 41 tracked edits and 17 untracked files. Of 58 file contents, 16 match current main at the same path, 21 occur in earlier main history and 21 lack an exact blob match. Review those 21 by feature against `33d8cf6`, `febf67c` and current main. They include README, changelog, design, dialogue, roadmap, three-court notes, battle, expansion, geography, waterfront, orders, life, village, war, settlement, terrain, strategy, waterfront tests, a wall screenshot and the untracked 27 December update. Different bytes alone do not prove missing features.
- **Court checks** at `832ffca` has five edited render files and five untracked ground-cover source and test files in a temporary checkout. All ten differ from main history. Compare the prototype with [shipped gardens](GROUND_COVER.md) in `17bd985` and `610c269` before retiring it. Petal release and three-courts have untracked dependency entries, plus a preview config in three-courts. Inspect primary stash `88d8352` (15 visual files) separately before any disposal.
- **Remote heads.** Both origin/codex tips are ancestors. Five origin/claude tips are outside direct ancestry. `admiring-dijkstra-coz9sq` covers the two merged PRs. `clever-edison-sk0pet` at `0c0f158` contains a separate trailer, poster, script and spend record absent from main. Review scope and rights before reuse. `draft-skeleton` and `project-notes` are historical. `wonderful-feynman-dgnxz9` ends in an art removal. Preserve for reference and avoid bulk merges.
- **Separate release repository.** Under `output/public27/release` there are 18 branches and 20 worktrees. Nine branches have 17 commits outside `98b6839` collectively. Compare beards, force-size, hard-breach, hard-scout-budget, path-obelisk, quay-crossing, routes, strategy-trials and walled-meadow with shipped work and rejected trials. Equivalent features can have different hashes, including beards `69e271c` and meadow searches `a92d9f9`. Ten tracked tool edits remain across aviation, pressure-base, stand, villagers and wall. The release checkout itself has 14 untracked entries. Review local configs, probes and trial outputs separately.
- Retain the release repository's six stashes pending comparison, covering Pelagia `5457ae4`, worker art `724a139`, mixed autostash `94403b8`, startup `bdc6b3e`, Library resize `e3b36a3` and graphics `d8b1a2c`. Separate game and comparison repositories at `1e8a294` and `33d8cf6` hold older baselines. Game has three untracked fixture or trial files. Comparison is clean.

This is the pre-merge inventory. The initial path list is now accompanied by verified copies and the [integration record](INTEGRATION.md). Keep all originals. No cleanup is required to continue.
