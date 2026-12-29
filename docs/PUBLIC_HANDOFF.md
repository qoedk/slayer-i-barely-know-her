# Slayer… I Barely Know Her! · Public beta handoff

## Current beta

Use the [phase tracker](PROGRESS.md) and [deployment record](RELEASE_STATUS.md#verified-deployments) for current status. The [game](https://qoedk.github.io/slayer-i-barely-know-her/) runs from existing main. The release work and both campaigns have been merged. Read [the integration record](INTEGRATION.md) before returning to an older checkout. Leave the other copies, trial branches, stashes, personal notes and recordings in place.

- **New players** can press Escape during the opening film or [go straight to the menu](https://qoedk.github.io/slayer-i-barely-know-her/?menu). See the [opening fix](RELEASE_REHEARSAL.md#escape-at-the-opening-film) if the title disappears. Note the version in the bottom corner.
- **Returning players** should use the same address and browser profile for Continue. Use a named slot before a direct match link. See [returning to older builds](RELEASE_REHEARSAL.md#save-and-repair-comparisons) and [the campaign exception](../campaigns/SAVES.md#there-goes-the-neighbourhood).
- **Balance trials** use the [revised Hall limits](BALANCE.md), [rival trials](RIVAL_BALANCE.md) and [Canopy comparison](BETA_TEST.md#return-to-the-canopy). The Hard game on `050fa9f` felt challenging. The Medium win on `849b39e` left all 1,920 Hall HP. Keep those experiences separate when judging the warning.
- **Field testing** covers the Mac, player sessions, listening and a synced drive across two devices. The [retired hardware experiments](XBOX_EDGE_HANDOVER.md) remain in the record. Record observations using [the field guide](BETA_TEST.md). Keep reports private and leave [wider release](RELEASE_STATUS.md#wider-launch-decision) to the owner.

## Phase 5 checkpoint · 29 December 2026

The current release checks stopped after [nine contested crossings](LAPTOP_REHEARSAL.md#contested-crossing-on-6ef608f). The [tracker](PROGRESS.md#phase-5--release-checks) records the finished Chrome, Firefox and WebKit checks. The [independent review](CONSOLIDATED_PLAN.md#independent-review--29-december) arrived through PR #3 during the full browser repeat.

**Resume with the peaceful crossing.** Keep the same `1e8a294` saves and the tested `6ef608f` production game. Compare the remaining fixed-camera images and rendering times. Run the Fae and Atlantis browser games separately for an hour each. Verify 120 windows per court, audio progress, memory, movement or income and restoration. Rebuild the offline copy from the committed candidate and finish the [public save transfers](CONSOLIDATED_PLAN.md#5--qualify-each-candidate-and-decide-on-wider-release) after deployment. Preserve older candidates. Leave the wider release decision with the owner.

## Historical pause on 28 December 2026

The branch instructions, release numbers, initial performance results and proposed balance work below describe the position before integration. Read them as history.

**Paused for one person to reconcile two changesets.** The [public beta](https://qoedk.github.io/slayer-i-barely-know-her/) served **050fa9f** at the pause. The player’s latest priority is **more protection for every main Hall, including opponents’**. The rising pressure near the final Medium attack and the visibility of warnings need review with the new rival behaviour. No new Hall rule or further difficulty change was applied here.

[Live feature checklist](RELEASE_STATUS.md) · [Plan](PUBLIC_READINESS.md) · [Build and browser evidence](RELEASE_REHEARSAL.md) · [Playtest guide](BETA_TEST.md) · [Changelog](CHANGELOG.md)

## Which work belongs together

| Reference at the pause | What it contains |
| --- | --- |
| `comparison-2026-12-27` → `febf67c` | Historical integration reference. The older 17-court work was reconciled with the 20-court game. Keep existing uncommitted changes in other checkouts separate. |
| `9204ae4` | Latest deployed gameplay change in this line. Medium and Hard can reassign a surviving worker and recover after losing the builder and barracks together. |
| `050fa9f` | Common base and public revision. Adds the Axiom Medium reload case, worker evidence and [court trials](PLAYTEST-COURTS-2026-12-28.md). No runtime change from 9204ae4. |
| Local `main` at `02831a0` | Separate rival checkpoint descended from 050fa9f. Includes scouting, expansion, barracks and upgrades, age and Great Hall prices, harvesting, repairs, worker tools and optional `rivalActivity` in the play log. Read `docs/RIVAL_BALANCE.md` there and any follow-up verification entry. This checkpoint was local at the handoff. |
| Local `codex/public-readiness` from `050fa9f` | This handoff, diagnostic comparison, performance tools and 17 tables. No changes to the game, storage, recordings, save schema or site. |

**Start from the current local main worktree.** Read the original root scratch RTF, AGENTS, CLAUDE, DESIGN, WORKFLOW and both newest changelog entries. Check the current branches, local edits, remote and served revision before integrating. The outer `codex/mexicana` worktree contains earlier work. Preserve it. Do not copy its files over the 20-court game or replay the gameplay commits already in both histories.

Use `git log --left-right --oneline main...codex/public-readiness` and compare the two diffs from 050fa9f. Retain the rival report and the section on comparing a single attempt in `docs/DIAGNOSTICS.md`. Preserve both dated entries at the top of `docs/CHANGELOG.md`. Recheck tool assumptions against the new costs and saves. No combined build was made during this handoff.

## Main Halls and raid warnings

The player found Medium mostly reasonable. The escalation towards the final wave felt quick, the Hall fell too fast, and several simultaneous events made details hard to see. Review the response window before assuming that every raid needs to be weaker. Hall upgrade **prices** and Hall **survival time** are separate decisions.

One returning-player attempt on 050fa9f lasted 10:32. The home Hall lost all 1,920 HP in **409 ticks (20.45 seconds)** from the first recorded hit. The damage cap was reached in 18 consecutive one-second buckets. The recorded sources were guards, archers and seers. The final warning preceded the first Hall damage by 36.25 game seconds. A building finished 2.1 seconds after the warning. The closest surviving tower was about 39 map units from the Hall, beyond its 10–12 unit range. The tower line could not cover the Hall itself. These observations cannot establish which warnings the player saw or which routes the attackers took. Keep the underlying exports private.

| Position on the common base | Mechanic and code to inspect |
| --- | --- |
| Player’s starting Hall | `rules.homeHP` and `hallDamagePerSecond` in [expansion.ts](../src/data/expansion.ts) give 1,920 HP and caps of 96, 80 and 64 by level. [battle.ts](../src/sim/battle.ts) aggregates incoming damage per simulation second. Inspect `homeMax`, the legacy 480 HP conversion and `war.hallDamage` in [match.ts](../src/match.ts) before altering durability. |
| Main rival’s Hall | Clear the other targets and hold the door for 12 uninterrupted seconds. `campaign.hold` determines time. `w.town.hall` is derived from occupation and the 325 value in [battle data](../src/data/battle.ts). Raising that display maximum alone does not extend capture time. Both main Halls can fire when damaged and again at half health. |
| Other courts | [realm.ts](../src/sim/realm.ts) and [saga.ts](../src/data/saga.ts) use a separate five-second hold for frontier towns. Distinguish an independent or allied capital from a founded outpost. Check ownership after capture. Additional player-built Great Halls have their own 960 base HP. Keep incidental changes to secondary sites out of a capital comparison. |
| Warnings | [strategy.ts](../src/strategy.ts) sends raid, arrival and completion messages through the same `say` function in [game.ts](../src/game.ts). [court.tsx](../src/court.tsx) also displays a raid clock and last-stand status. Reproduce competing messages with sound on and muted. Check whether a player can locate the threat and respond while building. No missed-message bug was established. |

1. Keep the original result as an observation on the old build. Compare a matched opening on the rival checkpoint before changing survival rules. Use the same defending orders, attack group, difficulty, Hall tier and map. Include an exposed Hall, local tower coverage and a siege-engine control. A seed or browser game link cannot recreate the player’s orders.
2. Measure first warning, first contact, first Hall hit, half health, last chance to reinforce and defeat or interrupted capture. Separate the arrival rate from damage once the army reaches the Hall. Try one change at a time. No armour formula or target duration has been approved.
3. Exercise every court on both sides, levels I–III, team and independent capitals, occupied territory, the half-health volley, a broken hold, competing occupiers, save and reload mid-attack, older saves and crown mode. Start with `tests/sim.test.ts`, `tests/operations.test.ts`, `tests/after-raid.test.ts` and `tests/rebuilding.spec.ts`. Preserve the 20 Hz simulation, payments and legacy fixtures. Review any visual or alert change with the project’s side-by-side procedure.

## What already shipped

| Area | Evidence and limits |
| --- | --- |
| Input, groups and economy | The [release record](RELEASE_REHEARSAL.md) covers camera and remapping, two-finger and Control-click handling, roof drags, Shift retention, mixed control groups, building and turret upgrades, production, queue refunds, Royal Library icons, prices and levels. New armies start on Stand Ground. Existing games retain their stance. Workers, boats and the queen keep their own commands. The physical trackpad check remains open. |
| Courts and art | [20 queens and moving Legend companions](QUEEN_PROGRESSION.md), approved national beards, mechanical Dee Frag, [60 aircraft and 20 Airfields](AIR_WINGS.md), [workers](FANTASY_WORKERS.md) and [ground cover](GROUND_COVER.md). Check [the renderer evidence](QUEEN_RENDER_CHECKS.md) before changing any rig. |
| Later requests | `8cb8b9e` Fish, Wood or Balanced by harbour. `df14afb` safe disband with passenger and crown protections. `832ffca` fantasy workers. `17bd985` spreading gardens plus `610c269` grass clearing. `9204ae4` recovery after a siege. All five shipped. |
| Saving and privacy | [Encrypted files on the player’s own synced drive](CLOUD_SAVES.md), password, independent recovery key, lock and cancellation of queued writes. Guest play stays local. No hosted account, Railway, email or game tracking cookie. Hosting and drive providers have their own policies. Retest real provider sync on two devices. |
| Battle types and balance | They Came to Slay, Strike a Pose and Snatch Her Weave are live. [336 matched starts and stance controls](RELEASE_TRIALS.md) and [recovery trials](AFTER_RAIDS.md) predate 02831a0. In the staged loss, 40 of 40 Medium and Hard openings recovered, up from 17. These runs cannot predict a human win rate. |
| Presentation and compatibility | [Audio checks](MUSIC.md), 20 scores, 1,350 spoken recordings decoded, [graphics fallback](GRAPHICS.md), [health bars](HEALTH_BARS.md), public and offline save travel. Listening and rights still need people. |

## Work to resume after reconciliation

1. **Rival and player feedback.** Follow the separate rival checkpoint’s browser checks and compare downloaded reports using [the local pairing tool](DIAGNOSTICS.md#review-a-single-attempt-locally). It uses the common version 2 fields. Use the rival checkpoint’s `tools/playlog.ts` for the extra decisions. Keep returning-player session E on seed 2027 separate from the Axiom versus Mali seed 141162 investigation. One Medium attempt cannot complete a pair. Repeat both levels on one build if balance changes.
2. **Laptop measurements.** Follow the [stopping point and exact commands](LAPTOP_REHEARSAL.md#where-testing-stopped-on-28-december). Use a new result directory for changed builds. The Fae and Atlantis simulations ran 72,000 ticks each with matching reloads and 100 subsequent ticks. Full hour-long browser games remain open. No energy saving has been established. Use one low-priority worker at a time and keep player sessions free of other workloads.
3. **Candidate verification.** The full browser suites each passed 274 cases on 24d0dee and 5eaa085. The 9204ae4 local verification ran 1,076 tests including four meter checks. All 18 targeted public cases passed on that release across Chrome, Firefox and WebKit. Its 120 encrypted transfers with the previous build passed both unlock methods. Repeat `bun run verify`, `bun run test:e2e --workers=1`, [production checks](GRAPHICS.md#production-browser-checks) and [save compatibility](AFTER_RAIDS.md#checking-a-return-to-the-previous-release) on the combined candidate. Recheck old payments and in-progress jobs after the cost changes.
4. **Release when resumed.** Update the changelog and checklist. Rebuild the [offline package](CLOUD_SAVES.md#playing-without-the-public-host) from the committed candidate. After an authorised Pages deployment, verify the served revision and assets, all three starts, an old save, tutorial, restart, resume and rematch. Repeat public Chrome → offline Firefox → public WebKit vault travel. No release was triggered by this handoff.
5. **Independent checks.** Keep the beta label while Mac trackpad and battery checks, actual synced-drive transfer, eight player sessions, five first Library visits, audio listening, credits and release rights remain open. See [the field checklist](BETA_TEST.md). Keep reports, match identifiers and recovery material out of Git.
