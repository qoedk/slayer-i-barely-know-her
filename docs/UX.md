# Controls, research and menus

16 December 2026 · UX-01 to UX-03 are research and planning only. UX-04 to UX-06 are implemented. Record a narrated playthrough after the first command panel fixes.

## What good controls do

| Principle | Application to this game |
| --- | --- |
| [Microsoft Xbox Accessibility Guideline 112](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112) recommends consistent navigation and predictable focus order. | Keep repeated orders in the same position. Give each menu a clear way back and return keyboard focus to the control that opened it. |
| [Nielsen Norman Group’s usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) emphasise visibility, recognition and error prevention. | Display the benefit and status of each study together. Explain unmet requirements before the player spends time looking for a hidden command. |
| [web.dev on layout shifts](https://web.dev/articles/cls) explains how moving targets lead to wrong clicks. | Test individual buttons across a state change. A page-wide score alone cannot identify which order would have received the next click. |
| [WCAG 2.2 target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) sets a 24 by 24 CSS pixel minimum with exceptions including spacing. | Aim for at least 24 by 24 for each direct target, especially cancellation. Inspect spacing and actual hit areas before judging conformance. |
| [WAI modal dialog guidance](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) covers focus containment, Escape and focus restoration. | Keep keyboard input inside the open menu. Focus Cancel before a destructive confirmation. Test returning to gameplay without sending the last keystroke as an order. |

## Fix order and evidence

1. **High priority, reproduced.** At 1280×720 on cfafb9e, seed 0, Chrome, Viking player, a completed harbour inserted at the first berth and 500 Timber, clicking Build boat shifted four controls right. Rounded left edges in CSS pixels were Build boat 604 → 614, Trade timber 687 → 697, transport 788 → 798 and warship 984 → 994. The fleet label also overlaps nearby text. Capture both edges of each button in a regression test, reserve a separate status and queue area, then retest cancellation and completion. Repeat with a normally constructed harbour.
2. **High priority, confirmed in code.** Remove automatic completion sorting in both Studies and the Library catalogue. Keep stable study IDs and preserve scroll and focus. Catalogue rows are grouped by kind and level, so also check removal of the final item in a group. Keep completed effects readable.
3. **Next, verify in play.** [LocalOrders and Action](../src/orders.tsx) add queue content conditionally and use aria-disabled while still dispatching clicks. Test first and last recruits, unavailable actions, rising prices and resource exhaustion. Preserve helpful rejection feedback, prevent impossible orders, and ensure the accessible state matches behaviour. [Cancel controls](../src/style.css) specify 20px width. Check spacing and increase their hit area without covering adjacent commands.
4. **Then build the overview.** Active and waiting research both use the same pending label on cards. ProjectProgress already knows the active job at the selected site. Use it and the simulation’s refusal rules to distinguish states across sites. Trial the discovery tasks below with a player before changing shortcuts. Keep production and save rules unchanged.

## 1. Keep commands under the pointer

**UX-01 · Harbour.** Neighbouring buttons move during shipbuilding. In [Port](../src/orders.tsx), Cancel appears in the fleet label and a countdown replaces a cost. The [command bar](../src/style.css) centres controls with minimum widths. Isolate these two changes separately to identify their contributions.

- Select a harbour and record each command's rectangle. Start a ship, park the pointer over a neighbouring command and watch through the last ten seconds and completion. Repeat with cancellation and each hull type. Check route changes too.
- Reserve space for status, progress and cancellation. Keep each action in its slot when unavailable. Keep Cancel away from the original build target.
- Pass when unchanged commands retain their position and hit area with the same selection and viewport. A repeat click must never trigger a different order. Check both axes at 1280×720 and a larger desktop size with all three courts. Repeat for training, upgrades and research. Add a Playwright regression using bounding boxes and the actual target beneath the pointer.

**UX-02 · Research.** [Studies](../src/court.tsx) sorts completed studies to the end and replaces the benefit with a completion label. Finish an early item while hovering over the next one. Keep the order stable by default and retain the benefit after completion.

## 2. Make research easy to find

**UX-03 · Research overview.** Give the player one place to answer “What have I researched?”, “Where do I do this?” and “What is stopping me?”. Show the effect, cost, duration and responsible building. Offer a shortcut to that building or its build plan. Keep the distinction between these systems visible.

| Where | What the player should find |
| --- | --- |
| Reading Room | General studies and age technology choices. Show the active study and waiting jobs for each room, up to three including active work. |
| Forge and siege workshop | Armour at the forge and siege research at the workshop, with each building's own queue. |
| Individual building | Local upgrades and training. Identify the specific building when several exist. |
| Royal Court and Royal paths | Age ceremonies and queen powers in separate sections. Explain permanent choices and excluded alternatives. |

Use text for available, locked with reason, queued with position, in progress with time left, completed and excluded by choice. Check two Reading Rooms working simultaneously, a full room alongside a free workshop, cancellation, completion and save/load. A player should be able to locate a completed benefit without remembering which room researched it.

## 3. Startup and skirmish

**UX-04 · Implemented.** Cold launch plays a five-second harbour fly-in with an original score, crown and title. Play music enables audio when autoplay is blocked. Click outside that button or press Escape to skip. Reduced motion uses a still. The film uses 120 frames captured from the game at 24 fps with the classic Viking start, sailing ship, pier, queen and animated water. The final view supplies the menu background. No simulation, autosave or play log starts on the title screen.

- Continue prioritises the unfinished match checkpoint, then the latest readable local save. Load game lists the autosave and three named slots. Credits identifies voice and type sources. Campaign remains future work.
- New skirmish keeps both court choices, map, players, difficulty and style on one screen. Expand Advanced settings for seed and patron. Back retains the draft while the menu stays open. Press Start new match to play.
- The plain URL always starts the intro, including on reload with old session keys. The explicit `?menu` address skips the intro. Direct faction, map and seed links keep their shortcut behaviour.
- Starting or loading a game changes the URL to `?game=<id>`. The ID refers only to this browser. Reload restores the matching checkpoint. Missing or expired IDs open the menu. The checkpoint updates at first render, on hiding the tab and on leaving. Browser storage must be available. A crash or forced process termination can miss the final write. Loading and restarting bypass the intro. Returning to the main menu skips the film.

## 4. Pause and options

**UX-05 and UX-06 · Implemented.** Press P for Resume, Save game, Load game, Options, Diagnostics, Restart match, New skirmish and Main menu. The skirmish shortcut preserves the existing in-game workflow. Switch sides is inside that screen. Diagnostics contains the performance report and play log. The result screen retains the verdict and aftermath actions.

Options shares game sound, queen volume, clean names, scroll action, edge pan, graphics and keyboard help between both menus. Escape cancels a confirmation, backs out of a page or resumes at the pause root. Verify that controls remain reachable at 1280×720, returning from Options restores focus, pause freezes the tick, saved choices survive launching Japan on the Sun Delta, and returning home and continuing restores the match. See [browser checks](../tests/menu.spec.ts) and [regressions](../tests/harbour.spec.ts).

## Record a walkthrough

Capture the game window with the pointer and microphone visible and audible respectively. An unedited MP4 or WebM is enough. Say what you want to do, show where you looked and explain what surprised you. Leave the pointer still for a moment when a button moves. If convenient, show the build and match setup once. Avoid recording unrelated windows and notifications.

Start with the harbour, then find a completed study and an upgrade you want next. Press P, change a setting and return to play. Describe what you expect on launch. No script or transcription needed. For a slowdown, the [diagnostic exports](DIAGNOSTICS.md) are optional.

For each finding, record the clip and elapsed time range, task ID, steps, expected and observed behaviour, impact, and a repeatable check. Use video time because pausing stops the game clock. Separate player reports from reproduced defects. Attach matching before and after evidence before closing a task. Keep raw recordings outside Git.

## Haus of Tutorials

Mother teaches a seed-zero Viking duel against Hilda. No time limit or automatic dismissal. A setting on the launch ticket distinguishes the guided match. The existing save envelope retains goals and raid progress. The War table, Royal Court and pause screens take priority over the lesson. Existing sound and queen volume settings control all 36 recordings. Captions and replay remain available if the browser blocks the first line.

The original tour uses tutorial 1. The introduction (2), military class (3) and empire class (4) offer 12, 11 and 8 goals. A named slot must actually be loaded for the save exercise. The military exercise adds a small repair task if the tower survived unscathed. Capturing the last hall opens the victory screen. The empire class starts with a Storehouse and Archery range for the Legend ceremony.

Mother can flag twelve idle villagers, full housing or a stalled objective, and celebrate completed tasks. She waits between reactions. Test the timing with a first-time player, especially during longer marches. Watch whether they can find construction space, build a second settlement, use the War table and start a normal skirmish without shortcuts.

## AI priority · Opponents who build civilisations

Player observation, 16 December: rivals produce troops in place, raid, then stockpile idle armies. They rarely use the full building roster. Treat this as a behaviour problem even when win rates are close.

- Give each court an economic plan that changes with terrain, scouting and losses. Send workers to useful deposits, expand near resources and protect supply routes. Give settlements recognisable districts and new rally points as the frontier moves.
- Build for a purpose. Use ranges, forges, libraries, shrines, siege workshops, harbours and court-specific buildings when useful. Budget for staffing, training, research, age advancement and repairs. Check what each building actually produces.
- Give surplus troops jobs between attacks. Scout, escort, patrol, reinforce a threatened settlement, defend an ally or muster for a specific objective. Regroup after losses. Keep a reserve appropriate to threats.
- Compare identical seeds across all four courts, independent villages and teams. At 5, 12 and 25 minutes log active buildings by type, unused production, upgrades, resource surplus, expansions, idle army time, raid intervals and recovery. Watch replays for repetitive layouts and behaviour before adjusting difficulty.
