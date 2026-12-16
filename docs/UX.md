# Controls, research and menus

16 December 2026 · Phase A0–A4 is implemented locally. UX-01 and UX-02 cover commands and research stability. UX-03 covers the unified technology tree. UX-04 to UX-06 are implemented.

## Phase A · Polish and usability

**Proposed delivery order, 16 December 2026.** A player who leaves the pointer still should be able to predict the next click even while work finishes, resources change and alerts arrive. Treat overlap, clipping and accidental clicks as release checks for every step. Keep existing simulation rules, saves and shortcuts.

### Start with the busiest screen

Reproduce the recorded harbour case below on the current checkout. Capture the same view empty, building, cancelled and complete. Add a raid warning, a long caption and a hover hint. Repeat in a guided match with a lesson open. Record which collisions actually occur. Check both visible text and the control receiving a click.

| Area | Layout and input rule |
| --- | --- |
| Selection and actions | Reserve separate space for selection, command slots and work in progress. Only deliberate context changes may rearrange commands. Keep prices and countdowns inside their slots. |
| Queue | Reserve its footprint even when empty. Keep Cancel apart from Buy. If entries exceed the space, show a count and expand on request inside a scrollable panel. Never push the command row. |
| Map, minimap and messages | Keep the minimap and command row usable. Give warnings and captions separate space. Collapse optional lesson detail first. Preserve captions and replay. No map orders through interactive panels. |
| Hints and panels | Show one hint on hover or focus. Measure it, flip at edges and keep it clear of the target and queue. Ignore pointer events on passive hints. Hide stale hints when panels open. Escape closes the top layer and restores focus without also cancelling an underlying order. |

### Deliver in six playable steps

1. **Command stability (UX-01).** Start with Port in [orders.tsx](../src/orders.tsx). Test the Cancel insertion and cost/countdown swap independently. Apply the proven layout to training and upgrades. Hold the pointer still through the first and last job. All unchanged targets must keep their bounds and action identity.
2. **Research stability (UX-02).** Remove completion sorting in both Studies and Library. Preserve the benefit, scroll position and keyboard focus. For grouped upgrades, keep a stable building-type row and update counts within it. Test the final building leaving a level and a new level becoming available.
3. **Tooltips and queues.** Before building the tree, derive one description of each action from existing costs, prerequisites, refusal reasons and per-building jobs. Use it in command hints, queue details and the tree. Show the effect first, then price, time, shortcut if present and the exact blocker. Keep blocked actions inspectable without issuing invalid orders. Show the active job, remaining time and waiting order. Verify cancellation targets the intended job and shows the actual refund.
4. **Technology tree (UX-03).** Open the overview with **L**, from the Royal Court, from a library or from Royal paths. Use four age columns and rows by research location, with separate sections for ceremonies and Royal paths. Highlight prerequisites for the selected item and show permanent exclusions before commitment. Keep node positions fixed. At 1280×720 scroll inside the tree, keeping the detail pane visible. Link to the actual site or its build plan. When several qualify, show each queue and let the player choose. Opening the overview must not spend resources or change selection. Use the state and parallel-room checks below.
5. **Walls, gates and construction.** Exercise the existing two-click line placement and Shift chaining in [game.ts](../src/game.ts) and [realm.tsx](../src/realm.tsx). Show the anchor, proposed end, gate opening, valid sections and total payable cost before confirmation. Explain blocked terrain or missing resources at the preview. Keep the anchor for a retry after rejection. Test cancelling, joining an existing wall, placing near the HUD and sending a worker through the finished gate. Check ordinary building footprints and repair selection too.
6. **Army and workers.** Make the existing idle-worker selection, control groups and queued orders discoverable. Show selected counts by role, current task and next order. Offer finding one idle worker separately from selecting all. Test recalling a group after losses, reassigning one worker without disturbing the rest and returning to the army during a raid. Verify the resulting orders and selection, including passengers.

### Evidence for each step

- At 1280×720 and 1920×1080, cover all four courts, long labels and empty/full queues. Sweep intermediate widths for wrapping. In Playwright compare all four edges of unchanged controls and the action under a parked pointer. Check keyboard focus, clipped text, unintended intersections and clicks leaking to the map. A screenshot alone cannot catch a swapped action.
- Keep matched before/after game views at playing zoom per the [visual review](DESIGN.md#side-by-side-visual-review). Record revision, court, rival, seed and save or orders. Repeat research and queue checks after reload. Follow [workflow checks](WORKFLOW.md) for implementation.
- After steps 1–2, run the narrated walkthrough below. Repeat after step 4 with a player finding a completed effect, explaining a lock and using a free workshop while a Reading Room is full. Finish with the gate and raid tasks. Record wrong clicks, help needed and time to success. Revisit any task requiring coaching.

## What good controls do

| Principle | Application to this game |
| --- | --- |
| [Microsoft Xbox Accessibility Guideline 112](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112) recommends consistent navigation and predictable focus order. | Keep repeated orders in the same position. Give each menu a clear way back and return keyboard focus to the control that opened it. |
| [Nielsen Norman Group’s usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) emphasise visibility, recognition and error prevention. | Display the benefit and status of each study together. Explain unmet requirements before the player spends time looking for a hidden command. |
| [web.dev on layout shifts](https://web.dev/articles/cls) explains how moving targets lead to wrong clicks. | Test individual buttons across a state change. A page-wide score alone cannot identify which order would have received the next click. |
| [WCAG 2.2 target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) sets a 24 by 24 CSS pixel minimum with exceptions including spacing. | Aim for at least 24 by 24 for each direct target, especially cancellation. Inspect spacing and actual hit areas before judging conformance. |
| [WAI modal dialog guidance](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) covers focus containment, Escape and focus restoration. | Keep keyboard input inside the open menu. Focus Cancel before a destructive confirmation. Test returning to gameplay without sending the last keystroke as an order. |

## 1. Command panel and research checks

**A0 · Layout.** Keep the command bar clear of the minimap, camera buttons and tutorial. Allow long court names to wrap. At 1280×720, check the crowded harbour, hall, workshop and Reading Room with raid warnings and captions. Repeat at 1440×900 and 1920×1080. The [Chrome tests](../tests/commands.spec.ts) check bounding boxes, overflow, the control under the pointer and keyboard focus. Use actual play to judge the amount of visible map and the readability of wrapped labels.

**A1 · Commands (UX-01).** On cfafb9e the Viking harbour shifted four targets 10 CSS pixels when a fishing boat started. The command bar now reserves slots for actions and leaves prices visible. Fleet progress and cancellation live in the production queue. Test all three hulls, switching routes, upgrading, cancelling and finishing the final job. A click at the previous coordinates must still reach the same action.

**A2 · Research (UX-02).** The Reading Room keeps the queue above a separately scrolling list. Studies keep their order and benefits. Building types have stable rows with level I, II and III columns. When the last building advances, the old cell reports zero and keeps focus. Check both scroll and focus while waiting work becomes active, including concurrent jobs in other buildings.

**A3 · Hints and queues.** Hover over a command or focus it with the keyboard to read its hint. Blocked commands stay inspectable. Check time left for active work, position for waiting jobs and the refund on each cancel button. Select the job count to expand a long queue. Test a mixed queue and cancel the middle item. Recheck after a named save and load.

## 2. Make research easy to find

**UX-03 · Technology tree implemented locally.** Press **L** in a match, or open Technology tree from the Royal Court, a library or Royal paths. The match continues while you browse. Use the section menu or type part of a name and press Enter to jump to a card. Select a requirement to see how to unlock it. The four age columns stay in place as work finishes.

The detail pane shows effects, prices, time, blockers and permanent alternatives. Pick a numbered building to inspect its queue and continue there. View plan opens construction and can arm placement when a worker and resources are available. Browsing spends nothing. Escape returns to the previous view.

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
