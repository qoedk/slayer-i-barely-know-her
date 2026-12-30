# Public beta test record

[Play](https://qoedk.github.io/slayer-i-barely-know-her/) · [Feature checklist](RELEASE_STATUS.md) · [Player session guide](BETA_TEST.md) · [Report a problem](DIAGNOSTICS.md)

## Phase 5 publication

On 30 December 2026 [d7beedd](https://github.com/qoedk/slayer-i-barely-know-her/actions/runs/52645478733) passed local and Pages verification, including 1,543 tests in 82 files and all 20 courts. All 1,424 build files matched the measured `6ef608f` after normalising the displayed revision. Both the plain and revision URLs served the committed HTML. All 16 sampled files matched, totalling 3,317,997 bytes.

- All eight film and Escape paths reached a clickable menu. Compact persisted through reload and switched back to High. Medium and Hard Canopy 2027 started with 1,920 Hall HP. A controlled hit exercised the warning and defence hint. Both additional battle types, six earlier saves and both campaigns through their first march, save and Continue passed.
- The first Hard start showed the default Amazon name after a Medium roll followed by a rapid pause and navigation. In a separate trace the new name reached simulation at tick 19 and local storage at tick 20 on each roll. Waiting for the stored profile passed. A fresh repeat with the original timing also passed with zero page or HTTP errors. The initial timing was uninstrumented. Keep immediate pause and navigation in the saving follow-up. No profile behaviour changed.
- The offline archive matched all web files. Six launchers passed their address and difficulty checks on port 49291. Both Canopy starts ran. Offline Chrome restored the Crown match with both campaign covers, opening film, vault and score available. A synthetic marching scout saved on public Chrome at tick 7 resumed on offline Firefox, which made a new backup at tick 18. Public WebKit restored that later save with the recovery key. All profiles were cookie-free. [Two-device sync](CLOUD_SAVES.md) still requires a provider and a second device.

## What counts as a pass

A **pass** means that one check saw the result it was looking for. A small rule check might confirm that a Hall cannot lose more than its limit in a second. A browser check can play a whole sequence, such as buying a dress colour, changing it, reloading and putting the old colour back on for free. Both count as one check.

- **Openings** count combinations. Twenty nations, nine maps, three player formats and three victory rules give 1,620 starts. Each start includes two reloads. These are short trials.
- **Browser repeats** often run the same actions on different browsers or repeat a case after a fix. Running 13 cases in three browsers gives 39 results.
- **Timing runs** are measurements. Nine runs compare three settings three times. Look at delayed frames and missed inputs as well as whether the run finished.
- **Player reports** describe what a person saw and how the match felt. Automatic checks cannot say whether the warning caught a player's eye or a win felt earned.

The totals overlap. Keep the revision and the tested action with each result. The opening menu below is an example of a missing check. The film did stop as expected, but the original music test never tried to use the next screen.

## Integrated build · 29 December 2026

**`74d6ddd`** · The GitHub build and the local Mac run each passed `bun run verify`, including 1,543 tests in 82 files, the court registry, type checking, lint and the production build. The [live record](RELEASE_STATUS.md#verified-deployments) covers both skirmish starts, the two campaigns and the 16 files checked byte for byte.

### Full repeat on `6ef608f`

Chrome 159.0.8154.113 passed all 426 cases in 59 files, with no failures or skips. This was a fresh, single-worker run on the production files for [the Compact update](https://github.com/qoedk/slayer-i-barely-know-her/actions/runs/52597659025). It includes the [two-harbour correction](#the-two-harbour-test), all 20 local name and dress cases and the new menu and Compact checks. The previous repeat on `1e0f72a` stopped after 174 passes and one interruption to switch to this version. We discarded those counts when starting the new run.

The [production sample](#production-browser-sample) grew to 13 cases per engine, adding blocked music, Escape and Compact to the ten earlier cases. All 39 passed in Chrome, Firefox and WebKit. All 30 large-text checks also passed in Firefox with the same two window sizes and all 20 courts. These checks serve the production build on a local address under the Pages path. See the [deployment table](RELEASE_STATUS.md#verified-deployments) for separate checks on the live site.

### Compact graphics in Options

The Mac is the hardware target for the current beta. The owner retired both the Xbox Edge and IdeaPad experiments on 29 December 2026. See the [archived results](XBOX_EDGE_HANDOVER.md) for what was observed on those devices. The lightweight renderer also works on desktop. Its Options button now reads **Compact**. The stored `ravenfjord.graphics` value `xbox` remains valid.

| Earlier menu on the Mac | Current menu on the Mac |
| --- | --- |
| ![Old device label in the selected graphics setting](art/compact-before.jpg) | ![Compact selected in the same position](art/compact-after.jpg) |

These are Chrome pictures at 1024 × 576 with the same stored setting. At this size and 1280 × 720, Chrome, Firefox and WebKit kept all five buttons on one row with no clipped text. Compact was 94 px wide, up from 67. The right edge stayed fixed. The [preference check](../tests/graphics-options.spec.ts) switches to Safe, chooses Compact with Enter, then starts a match and checks the actual renderer. It switches to Medium in the pause menu and resumes play. The first test expected focus on Resume after leaving Options. Focus correctly returns to the Options button. The revised check verified that control and then clicked Resume and checked that game time advanced.

### Escape at the opening film

On the public `74d6ddd` root address, Escape could leave only the harbour and the queen. Pressing the key while the score played stopped the film and mounted the title dialog in the same keyboard event. Chrome could then send the new dialog a close request. A held key or a second tap reproduced a request that could no longer be cancelled. Pressing Escape after returning from setup reproduced it too. The earlier music test only checked that the film was gone.

The fix in [`1e0f72a`](https://github.com/qoedk/slayer-i-barely-know-her/commit/1e0f72a4eca411bf45c4197ba1852753a88c4b06) uses the skip key once, keeps Escape on the home screen and restores a closed title dialog while it is still mounted. The comparison shows the same 1280 × 720 Chrome view with the key held during the opening. The artwork, film, score and save format are unchanged.

| Before · `74d6ddd` | After · `1e0f72a` |
| --- | --- |
| ![Only the harbour and queen after holding Escape](art/escape-before.jpg) | ![The home menu with New skirmish focused after holding Escape](art/escape-after.jpg) |

The [menu test](../tests/menu.spec.ts) failed on the earlier release and passed after the change. It checks a tap, hold and double Escape with music on, the focused button, entering setup, Back and another Escape on the home screen. All three of the focused tests passed in Chrome, Firefox and WebKit, including blocked autoplay and reduced motion.

The served root address passed eight Chrome checks on `1e0f72a`. These covered an immediate tap, early and late taps with the score playing, a held key, a double tap, the skip button, automatic completion and Escape after completion. Every case opened the skirmish form. In a separate 1024 × 576 profile with a synthetic `849b39e` save, Continue kept focus after the held key, the menu recovered from a forced dialog close, and the original four studies and first trained aircraft resumed. The entry page and 15 other public files matched the local production files. The expanded production sample passed 12 tests in each of Chrome, Firefox and WebKit. All 30 large-type cases passed again.

### The two harbour test

One Chrome 159 worker ran all 424 project cases in 58 files on the local production build. First run, 423 passed, one failed. A Viking harbour order expected both dock IDs and got no group. The failure screenshot showed the shoreline without either dock. The independent real harbour build and save test passed.

Running just the saved Amazon breach and the two-harbour case, in that order, reproduced it. In the test process the first case had generated the 2027 Canopy map, moving the original berths by (+60, −42). The following browser had its own fresh seed-zero coast. The fixture still placed both docks at (76.5, −40.5) and (83, −40.5), while looking at (20, 1.5). A fresh test worker explained the earlier successful checks in isolation.

[The shared coordinates](../tests/seedZeroBerths.ts) take a copy relative to the generated home origin. The Viking test now uses (16.5, 1.5) and (23, 1.5). No selection, pointer or simulation code changed. Four focused cases passed on the same build with one worker. These covered the preceding Amazon breach, Shift-click and double-click, the two orders and their cost, mixed collection after reload and actual construction with a saved queen.

**Full repeat** · With the test correction in `e3e4254`, all 424 checks across 58 files passed in one run with no skips. Chrome 159.0.8154.113 used ANGLE Metal on the same local `74d6ddd` production files. The ordered run used `GAME_URL` pointing to the production directory and `bun run test:e2e --workers=1 --timeout=150000`. The two docks were visible, selected together and offered paired orders. The next frame showed the second Reading Room and the House upgrade at 30 Timber and 10 Ore.

This included 40 royal cases, all 20 court wardrobe and local name cases, the two capital checks, four rebuilds, 27 harbour cases, the tutorial, vault, rematch and both campaigns. The seven console link, 28 graphics recovery and four Xbox renderer tests covered startup, both WebGL paths, shader failure reports, portrait changes and game continuity. The [console experiment](XBOX_EDGE_HANDOVER.md) is archived.

### Production browser sample

The [production configuration](GRAPHICS.md#production-browser-checks) served the same game at the Pages path on loopback. Chrome 159.0.8154.113, Playwright Firefox 159.0 and Playwright WebKit 27.2 passed all ten cases apiece, with one active browser and a fresh context for every case. The sample covered both harbours, targeted cancellation in two Libraries, repeated placement, a saved Crown carried through victory, wall selection, mixed selection over a roof, the tutorial, conflicting key assignments, reduced motion and an encrypted transfer to a fresh profile. Installed Safari and physical trackpads still need a separate check.

Firefox then passed another 30 cases using its native 18 px minimum for Western and Unicode text. `LIBRARY_COURTS=all` checked each of the 20 courts at 1280 × 720 and 1024 × 576 with three active jobs. The checks included focus, prices, paging, resource overflow, cancellation, refund text and the two other jobs. The remainder covered the keyboard, new buildings, shorter windows, harbour collection, Shift-drag, a tower, protected transports and mixed groups. There were no skips in either run.

### All courts, maps and rules

[Opening results](release/opening-grid-74d6ddd.csv) on `74d6ddd` cover 20 courts × 9 maps × 3 player formats × 3 battle types. The [runner](../tools/opening-grid.ts) starts from the actual home location on each generated map. It rotates seeds 73, 981 and 2027, Easy through Hard and the opposing court. Each court played 81 times as the lead and 81 times as the rival. There were 60 mirror games. The 1,620 rows are one game per combination, with 540 per battle type and 540 per format.

The crew placed a house at a legal home plot. The test reloaded after payment and compared every saved simulation field at load and after construction. A second reload checked the paid villager queue through arrival. All 3,240 reloads matched. An independent repeat produced an identical CSV. Houses finished on ticks 72–91. Each household gained one worker after paying for one house and one recruit. The checks include the number of allies, other towns and crown stands. These are opening tests. For full battles see the [rival trials](RIVAL_BALANCE.md), [capital trials](BALANCE.md) and [player guide](BETA_TEST.md).

Run `bun tools/opening-grid.ts` with standard output directed to a fresh CSV. The two comparisons use the same commands and simulation ticks. The save title and wall clock are outside the comparison.

### Save and repair comparisons

The closest earlier build with matching results was **`849b39e`**. Keep the existing `74d6ddd` build for a return from the release checks. These are skirmish results. See [campaign saves](../campaigns/SAVES.md) for story compatibility and the late Autumn position.

Each build wrote 60 new slots covering the 20 courts under all three victory rules. The reader loaded each directly and through an encrypted archive. In the second route a temporary password and recovery key opened identical contents. The local name, game ID and profile were excluded. We compared full saved state at load and after 100 ticks. In every case the four paid research jobs, two hulls and two aircraft survived the transfer. The first archer arrived and the transport remained in the queue. Crown games kept their carrier.

| Writer → reader | Reads | Exact at load and five seconds | Other results |
| --- | ---: | ---: | --- |
| `74d6ddd` → same | 120 | 120 | Direct and archive matched. |
| `849b39e` ↔ `74d6ddd` | 240 | 240 | Both directions matched. |
| `610c269` and `050fa9f` → `74d6ddd` | 240 | 0 | All received seven defaults. Each set of 60 also had 32 games with one extra discovery five seconds later. |
| `74d6ddd` → `610c269` and `050fa9f` | 240 | 112 | Exact at load. In 32 per set of 60 the older rival missed that discovery. |

The older comparisons **failed strict equality**. We retained both checkpoints and examined every difference. The seven starting values were zero for `war.largestRaid` and the town’s `reconsider`, `siege` and `supportAfter`, empty lists for `parallel` and `support`, and an empty `levels` object. The rival now learns of resources within sight of a worker or building. At five seconds the extra resource in each affected game was 6–8 units from a live rival worker, inside the nine-unit range. The only cells added were 4039, 4152 or 4955. No other saved field differed. The archive and direct results matched in all 420 pairs.

The first [interrupted barracks check](AFTER_RAIDS.md#checking-a-return-to-the-previous-release) assumed that Hard Axiom still needed a substitute builder. The game had already paid for both replacements. The revised test verifies the expense, keeps that case and also checks both Medium courts that still need a survivor. `849b39e` and `74d6ddd` agreed on all three positions at load, after five seconds and on the crew, stock, plots, builder and tick after 45 seconds. Both older builds loaded the three positions exactly and rebuilt the barracks. They failed the Medium crew deadline. In extended checks, both missing workers were back by 75.25 seconds for the Vikings and 75.55 for Axiom. Their purchases, paths and stock diverged after play resumed. Keep a separate copy before trying a historical version.

### Fallback copy

A separate Mac package retained all 1,424 files of the tested `74d6ddd` build. The game archive matched the built files byte for byte. All six commands passed their launch checks. The package has its own local address to keep it separate from earlier versions.

Chrome opened all three battle rules in the backup and resumed six synthetic slots. Four came from `1e8a294` on the original harbour. Their Library study, four passengers, three gatherers and 52 Fae guards survived. Two more from `050fa9f` and `849b39e` kept the two paid hulls, four studies and both aircraft jobs. The archer arrived and the transport stayed queued. The three console suffixes `?x`, `?x1` and `?w1S42` kept the correct seed, portrait pair, graphics API and game identity through a reload. No browser errors or failed HTTP requests were recorded.

## Browser and device coverage

The checks below used isolated test profiles on macOS 26.4.1 on an 8 GB Mac with Apple A18 Pro. The common viewport was 1280 × 720. Chrome used ANGLE Metal. The tests that require WebGL 1 explicitly denied a WebGL 2 context to the game and checked the context that actually rendered the match. The other browser checks used the default available renderer. Reviewer for the automated evidence and captured frames was Codex. Personal data, recordings and player match files are excluded.

| Browser and graphics | Build and environment | Evidence | Still to check |
| --- | --- | --- | --- |
| Chrome 159, WebGL 2 | 09cf7d2, local production path and public URL | Harbour picking, paid recruit, context loss in play and pause, failed shader and failed game chunk recovery, aircraft, ownership after capture, ships and zoom. Public smoke included all three battle types and the original research slot. | Additional graphics drivers and OS versions. |
| Chrome 159, WebGL 1 | 09cf7d2, local production path | Same harbour, recruitment, restoration and visual cases. Completed a Crown duel at 2× speed by issuing scout orders. An unsupported extension and complete graphics denial both preserve the previous save. See [graphics review](GRAPHICS.md). | A device limited to WebGL 1 and its own graphics driver. |
| Chrome, default renderer | fc86b19 to 6201024, Mac, targeted production checks | Three-browser selection below, then public tests of late vault locks, denied and accepted full screen, simulated tab hiding and a restart through a named save, Crown victory and rematch. | Real trackpad momentum, pinch and operating system dock behaviour. |
| Firefox, default renderer | fc86b19, Playwright, local build and public Library | Gameplay sample below. The public Library case queued three jobs, used two rooms and cancelled only the named study with its refund. | Physical device and browser combinations outside this sample. |
| WebKit, default renderer | fc86b19, Playwright, local build and public URL | Gameplay sample below. The public Crown case saved in transit and finished after loading. The remapping test covered keyboard focus, conflicts, reset and pause wakeup. | Installed Safari, actual keyboard layouts and browser file support. |
| Installed Safari 26.4 | Local automation unavailable | Safari declined to create a WebDriver session because remote automation was disabled. Browser settings were left as found. | Run [the manual input check](BETA_TEST.md#checks-with-the-person-holding-the-laptop) in Safari. The Playwright WebKit results above cover a separate browser. |

The ten-case gameplay sample covered mixed selection from a roof, a wall turret, multi-harbour production, the Library, House and Harbour retries, a Crown win after reload, tutorial graduation, key conflicts, reduced motion and credits, and encrypted recovery in a new browser context. The first combined run passed 28 of 30. A retry during heavy load had one success, a Chrome tutorial timeout, one interruption and nine cases left unrun. Separate reruns passed three Chrome and two Firefox checks, covering the original two failures. The full command is in [the production browser instructions](GRAPHICS.md#production-browser-checks). Each result applies to that engine and scenario only.

## Graphics startup and retry

[Compare the production screens](art/graphics-startup.jpg). Chrome on the Mac loaded the Viking coast at span 28, seed 73, with Egypt as the other court. Both builds used the same frame at tick 38 when the harbour opened. The ordinary WebGL 2 and WebGL 1 scenes and the fallback using depth packed into colour kept their appearance. Both retries drew a playable harbour after a simulated refusal of the high-performance request. In 600970c those two cases outside Xbox mode stopped at the error screen. Xbox mode keeps its separate retry without explicit attributes. A ninth case replayed the console message indicating that graphics were disabled and verified the restart advice.

The second comparison used the complete 1280 × 720 frames, including the HUD. The normal WebGL 1 view, the packed-depth view and the WebGL 2 retry matched the corresponding working reference byte for byte. The two ordinary WebGL 2 images differed at 971 of 921,600 pixels by at most one channel step out of 255. The WebGL 1 retry differed at 439 pixels by at most five steps. No missing buildings, water, fog or controls appeared in the comparison. The simulated graphics failures kept the previous Continue slot. A successful new match replaced it at the first playable frame.

The tests hid or rejected individual graphics features while leaving native drawing and shader compilation active. On separate runs they rejected the water fragment, fog vertex and scene fragment, then withheld all compiler and linker messages. Each identified the affected program on the Safe WebGL 2 attempt and on the Xbox WebGL 1 retry. The tests also checked interruption of the separate WebGL 1 download. The file retry kept the explicit WebGL 1 choice and restarted the same Crown duel.

Failure text and the build code are visible immediately. The optional details may contain the two driver messages and stay on this device. The first review showed that adding a disclosure took keyboard focus from Try again. The revised dialogue starts on Try again, and Shift+Tab reaches the details. In the first WebKit run, ordinary Tab skipped the button on the return trip. Using the default macOS WebKit Option+Tab shortcut to include buttons completed the check. Chrome, Firefox and WebKit all passed the keyboard round trip. Reviewed the controls in colour and greyscale.

In Chrome the first 27 graphics checks passed, including a complete WebGL 1 Crown duel. The first dedicated keyboard run passed eight of nine checks across the three engines. The WebKit return described above then passed on each engine. All 38 targeted Firefox and WebKit checks passed before the short-link integration. With the new short addresses from 600970c, Chrome passed all 35 console link and graphics tests. Firefox and WebKit each passed the 15 selected recovery and short-link tests. These runs used the production bundles on the Mac. The simulated driver responses do not establish console support.

[461ac6f](https://github.com/qoedk/slayer-i-barely-know-her/actions/runs/52286414175) reached Pages. The public scripts, including the optional WebGL 1 renderer, and both stylesheets matched the local release. All 15 live Chrome cases passed. They included the three short addresses through reload, graphics disabled and reinstated, automatic and manual recovery, both default GPU retries, interrupted download and water, fog and scene shader failures with blank logs.

### Xbox portraits and compact shaders

The next two console photos showed active contexts and no compiler messages. The first draw to fail on both graphics APIs was `Portrait / XboxScene`. The two separate cube tests had worked. These are observations on one Xbox running Edge 150.

[Compare the scene and wardrobe](art/xbox-scene.jpg) and [all 80 queen portraits](art/xbox-medals.jpg). In the portrait sheet read each group left to right, from Hearth to Legend. The first four images show the previous GPU pass and the next four show the CPU version, with matching models and poses. The CPU rasteriser uses the rig's vertex colours and lighting. Fine fabric detail and translucent edges can differ. The largest mean absolute channel difference in these 192 × 192 comparisons was 4.65 on a scale of 255.

Desktop Chrome at 1280 × 720, seed 73, Viking coast against Egypt. Each row counts the actual strings submitted to `shaderSource` up to the first harbour frames. The new build used the working tree on 461ac6f. The counts measure compiler input. Console frame rate remains unknown.

| Xbox mode | Programs | Shader characters | Portrait readbacks | Draw calls | Triangles |
| --- | ---: | ---: | ---: | ---: | ---: |
| 600970c, WebGL 2 | 22 | 650,589 | 2 | 352 | 945,325 |
| 600970c, WebGL 1 | 22 | 767,318 | 2 | 352 | 945,325 |
| Compact, WebGL 2 | 13 | 17,725 | 0 | 352 | 945,325 |
| Compact, WebGL 1 | 13 | 17,725 | 0 | 352 | 945,325 |

[Compare simulated shader failures](art/xbox-shader-check.jpg). The first panel shows the earlier desktop advice. The centre panel shows the updated browser advice after the fog test rejected the fragment stage and the small independent program linked. On the right, the test rejected both stages in every program and deliberately left a separate invalid viewport error on WebGL 1. Both tests withheld driver logs. That reproduces the reported status without assuming the cause. The old Continue slot survived the two failed startup attempts.

On both APIs a separate run confirmed changes to the sail and the animated ornaments for Greece, Atlantis, the Amazons and Pelagia. Also checked context loss during play and pause, the paid training order, worker selection, ship and aircraft selection, occupation and zoom.

## Input and combat

- The Mac-oriented secondary click changes in 18a8a67 passed three scenarios in each of Chrome, Firefox and WebKit, then the three scenarios on the public URL in Chrome. They exercised drift, early release of Control, changes of target, missing or duplicated browser events, minimap and full chart orders. A broader run initially passed 61 of 62. The edge-pan case now waits for the view to settle and checks for movement in the intended direction. It passed three repeats. A physical click on the trackpad still needs the [hands-on check](BETA_TEST.md#checks-with-the-person-holding-the-laptop).
- On 4186fbc all 954 automated checks passed. In each of the three browser engines direct attack orders followed a moving, visible rival and handled overlapping friendly units in a duel, teams and free-for-all. Three further public Chrome checks passed. The separate simulation checks cover losing sight of the target and returning to a queued move.

### Shift-drag and mixed units

On GitHub Pages the pointer test selected a guard, pressed Shift, dragged from a tower roof across a worker and a second guard, then released Shift just before the mouse button. Chrome, Firefox and WebKit kept the new pair but dropped the first guard. The Chrome failure frame shows 602b190. In the revised game pressing Shift at either end of the drag extends the group. A drag without Shift replaces it. The game still cancels a drag on focus loss.

The command bar also ran the soldier name into the villager count. The worker and ship panels omitted the other groups altogether. The [side-by-side comparison](art/mixed-selection.jpg) uses the Viking roster on 141a6ee, seed 0 against Egypt on the Viking coast, at span 28 with matching game ticks and selections on each side. The crops show actual game pixels. The colour and greyscale review included one guard, two guards, three ship types including a fishing boat, a mixed fleet, villager commands and a combined worker and ship selection.

The three sizes were 1024 × 576, 1280 × 720 and 1440 × 900 in Chrome, WebKit and Firefox with a minimum font of 18 pixels. Of the 72 original groups, 18 joined two labels and 54 omitted a group. All 72 revised groups showed each count separately, with the title and order inside the panel and clear of the buttons. The ordinary Firefox profile also passed the pointer checks. In total the local production preview passed 18 cases for dragging, secondary clicks, chart orders and health bars, then 11 for the roof drag and labels on four browser profiles. Physical trackpad feel remains a [separate check](BETA_TEST.md#checks-with-the-person-holding-the-laptop).

### Villagers beside a roof

[0135e38](https://github.com/qoedk/slayer-i-barely-know-her/actions/runs/52273880693) reached Pages. Its entry scripts and styles matched the release files byte for byte. An older save with research resumed, all three rulesets launched, and the live Chrome → offline Firefox → live WebKit transfer kept a moving scout from tick 8 to 19. The recovery key opened the later copy in a fresh profile. The three browsers set no game cookies.

The first live selection run passed nine of eleven tests. WebKit missed a worker on a regular and a Shift drag. The fixture had placed her at a different location just before pressing. The drawing moves smoothly between positions. Checking only the horizontal coordinate allowed the test to drag while the drawing was still below the box. Four further public trials recorded the drawn position at release. The worker was 37, 40 and 53 pixels outside on three misses and 13 pixels inside on the success. Every repeat with the worker in place selected both people. The test now waits for the actual drawing to reach the intended spot on both axes.

A separate defect remained. Dragging from the roof to seven pixels from the middle of the settled villager missed in all four trials. The crew test accepted only a five-pixel area around a single point. In a separate set of 45 opening formations, that same fixed allowance brought in extra neighbours in 15 cases at smaller scales. The three edge tests missed in all 45 views each. The new box checks the displayed torso at the current zoom. If two torsos overlap, a centre within the box takes priority over a shoulder outside it. All centres within the box count, and a nearby worker no longer blocks a separate group across the box.

[Compare the roof drag at three zooms](art/villager-selection.jpg). The tower stays in place as the box stops at the shoulder. The person under the edge receives the selection ring and the neighbour outside it stays clear. The same outlines and rings remain distinct in greyscale. No model or camera has changed.

On the revised production build, Chrome repeated nine checks in each of 180 views. These covered all 20 courts at 1024 × 576, 1280 × 720 and 1440 × 900, each at spans 14, 28 and 34. All 1,620 passed, including reverse drags, left, right and upper edges, a clear gap, a second worker and the crowded first pair. The first attempt missed five corners at the smallest strategic scale. Counting the final partial pixel fixed them. The 18 focused browser checks passed in Chrome, Firefox, Firefox with an 18-pixel minimum and WebKit. They included commands to gather, build and train using the selected group. Local verification passed 981 tests, including two laptop measurement tests for the separate performance study. The release work adds four tests of the selection rule.

On the combined b41f109 build, 66 of 67 Chrome commands, input and group checks passed in one run. During heavy concurrent work the Fae test looked for Cancel after the boat had already launched. The failure record shows one of one boats at the dock and the 20 timber spent. An unchanged single rerun passed in 7.7 seconds. Both Rus checks for commands and national selection also passed after integrating the model and atlas update in 231a654.

[f61cc56](https://github.com/qoedk/slayer-i-barely-know-her/actions/runs/52282001981) reached Pages. Both stylesheets and all three entry and renderer scripts matched the release files byte for byte. All 18 public checks passed, including both WebKit drags, the shoulder, gap and crowd in all four browser profiles, and using the selected villagers in each engine. A previous slot with research resumed, the three new scores loaded and all three types of battle started. A transfer across the next deployment resumed a moving scout from tick 9 on the public site, reached tick 20 in offline Firefox and opened the newer copy in public WebKit with the recovery key. No game cookies were set.

## Health bars in motion

The [health bar comparison](HEALTH_BARS.md) covers 108 same-tick frame pairs at two display densities in Chrome, Firefox and WebKit. All three production previews passed `tests/health-bars.spec.ts`. The test selects 71, 72, 56, 55 and 92 troops, checks markers against their projected coordinates, hides and reveals a rival, and issues a movement command through a health bar. The earlier build failed the new check in Chrome at 72 because it still reported the default drawing mode. The picture check separately detected rounding at the ends of the bar.

[Deployment 52251737133](https://github.com/qoedk/slayer-i-barely-know-her/actions/runs/52251737133) published 4d8e508. The menu showed the expected revision. The two JavaScript entry files and both stylesheets matched the tested build byte for byte. All three checks passed again on the public URL in Chrome, Firefox and WebKit. A separate public Chrome profile opened the private save controls, resumed the seed 981 research slot, loaded the building portraits and the Fae, Pelagia and Axiom scores, and started each ruleset with WebGL 2. There were no console, page or HTTP errors.

## Library keyboard and cancellation

The production preview on 86491f2 passed the new tests in Chrome, Firefox and WebKit at 1280 × 720 and 1024 × 576 CSS pixels. The smaller viewport provides the layout space of 125% browser zoom on a 1280 × 720 display. It does not simulate text-only scaling. In each trial U opened the first Reading Room. Tab and native letter search selected the second. Space added a study. Enter cancelled it with the exact refund. The test switched back and queued three studies. While the pointer was down on the middle Cancel button, the first study finished. Releasing the button after the queue moved left both surviving studies intact. A deliberate click then removed the intended job. Both sizes passed again in Chrome on the public URL.

The initial Chrome attempts at both sizes stopped at the room selector. Arrow Down alone also left a plain control unchanged in all three headless Mac browsers. Typing R while focused cycled the Room entries in that separate check and in the game. WebKit used Option+Tab for button focus. No browser settings or gameplay changes were needed.

### Larger text and narrow windows

The original 86491f2 bundle in Firefox with a minimum font of 18 pixels had overlapping supply counters, clipped job names, stacked price labels and a demolition control that could reach the catalogue. Both keyboard orders still completed. Those results are why the [new visual comparison](art/library-type.jpg) checks what the player can read at the same time as what they can click. Each pair uses Japan against Egypt, Coast, seed 0, Crown, Low graphics and span 28. The first pair shows the study list at 1280 × 720, the second shows a building at 1024 × 576. The lower pairs show the same views in greyscale. Both builds have three paid jobs, two rooms and synthetic stocks above 9,999. [The standard-text pairs](art/library-type-plain.jpg) use the same positions and jobs. No building model, court icon, research cost or simulation order changed.

The layout responds to the actual height of a one-line supply label and resets with the browser setting. In the larger layout the header holds the room selector and three job slots, the page arrows move a full set of rows, and building actions share a footer. The left margin can show a price or refund while the minimap and raid notice occupy the right. A focused study retains its hint as the keyboard brings it into view.

The first all-court pass caught long hall names in Atlantis, Greece, Persia and the Andes. Placing the icon beside the label made room for those names. The next pass included demolition confirmation and exposed two long text descriptions in the Viking and Fae footers. The confirmation now keeps the building name visible beside its salvage value and choices.

A keyboard regression also appeared in both Firefox profiles at 1280 × 720. The price was still visible when Tab focused the study. On the way back, a delayed scroll from the previous element removed the newly focused Cancel button’s refund. The event trace showed a five-millisecond gap between focus and the stale scroll. The hint now follows scrolls of its own list and ignores unrelated scrolling.

After restoring the usual text size, four-digit resources at their display limit could cover the Army and Pause buttons at 1024 × 576. A separate local layout check filled a copy of the active resource bar with `9999+` counters, long job counts, 200 / 200 housing and a multi-digit Aether rate. It measured 20 window sizes from 1024 × 576 through 1920 × 1080 across Chrome, Firefox, WebKit and the Firefox profile with larger text. All 80 windows had room between the bar and both side controls. Rounded minimum gaps were 11 pixels on the banner side and 15 on the Pause side. Every badge stayed at least three pixels from its label.

In the final local preview, all 16 cases passed across Chrome, Firefox, WebKit and the Firefox profile with 18-pixel minimum text. A separate larger-text pass covered all 20 courts, including the longer hall names. The screenshots extend study time to 600 seconds to hold the same three jobs on screen during capture. Live study times are unchanged.

The [cf7fddd deployment](https://github.com/qoedk/slayer-i-barely-know-her/actions/runs/52236651800) passed all 23 public Firefox checks on GitHub Pages with an 18-pixel minimum. These covered the 20 national layouts, both keyboard sizes and the room-specific refund.

### Changes while the Library stays open

A separate last-page check on cf7fddd caught two stale controls. The 1440 × 940 catalogue showed four rows at a time. Reducing the window to 1024 × 576 left space for one. The down arrow still appeared unavailable with 330 pixels of rows remaining. The same issue occurred in Chrome, Firefox and WebKit. Each also missed a completed house added to an already open room. The automated test for a new storehouse and a separate last-page test both failed in the Chrome production preview before the fix.

The open room now reads the same status updates as the rest of the orders panel. It recalculates both page arrows when the list changes size or gains another building type. The tests keep the same room selected through a new building, a shortage, a restock, a paid house upgrade, its completion and the next available level. They also check moving forward three times after the resize, stopping at the end and moving back.

The [colour and greyscale comparison](art/library-refresh.jpg) uses the Japanese Scroll house against Egypt at Crown, Coast, seed 0, span 28, Low graphics and an 18-pixel minimum in Firefox. The right-hand build was made locally on top of cf7fddd, so both version labels show that base. On the first pair the down arrow stays active when the window shrinks. Both examples at level II give the extra bed. Only the corrected card shows the next upgrade for 60 timber and 25 ore. The last pair shows the **Queued** label during the paid first study. The capture brings the remaining time down to one tick after taking that frame. No costs, stock deductions or level rules changed.

The two new tests passed on all four browser profiles against the corrected production preview. All 24 Library scenarios then passed in one run across the four profiles. The expanded 25-case Firefox run with the larger font minimum covered all 20 courts. All 25 also passed using the standard Chrome profile, which enlarges the supply and study text and resets it during the same match.

The [bd8a7d8 deployment](https://github.com/qoedk/slayer-i-barely-know-her/actions/runs/52239033699) passed all 25 public checks with the 18-pixel minimum in Firefox. Chrome passed six additional public checks, including the two new cases, normal text, enlarged text, restoring the original layout, the two keyboard sizes and a named refund.

### First opening of Build and the Airfield

On public build af56617, Chrome started three new games with no cached game images. At first inspection two Airfields and two Libraries were still waiting for the national picture. Their remaining waits were 243–349 and 303–320 ms respectively. The aircraft sheet was late in one game by 251 ms. All three PNG files eventually loaded.

The game now starts the two building sheets at low priority when the controls appear and the browser has idle time. It allows up to 1.5 seconds for idle time before requesting the files. A browser without idle callbacks can start after the first playable frame. The aircraft sheet waits for Crown. Data Saver leaves each download to the menu that needs it. Preparation adds no new image files or third-party requests. The two building files total about 388 KiB on a first visit, with a further 364 KiB for aircraft. A player opening a menu while a download is in progress can still see the label before the artwork.

[Compare the actual buttons](art/national-icons.jpg). Chrome on the Viking coast at 1280 × 720, seed 9. Each court used a fresh browser profile with 400 ms added to each local atlas response. The early building view used tick 34 at Crown and the recruitment view used tick 37 at Legend. The comparison covers the Vikings, Dandy Lions, Higher Jellies and Motherboard. All 20 button pictures were still pending at the first inspection on 461ac6f. All 20 were ready with the change, with one request per sheet per game. Every label, button and icon rectangle matched its earlier position. Each row keeps the full buttons at their original sizes. The last row compares the loaded images. The greyscale review used the same crops.

Changing and resetting the minimum text size during a match produced two warnings about layout changes during the resize callback. The HUD now finishes the resize and applies any necessary change to its large-text layout on the next frame. The layout check also listens for window errors without an associated exception, which the normal page error check missed.

The original Chrome check caught both warnings with the new error listener. The revised production build passed all 39 cases. Each engine passed 11 tests. Firefox also passed six with its minimum text size at 18 pixels. The three engines prepared the building pictures before the Build menu, waited until Crown for the aircraft and delayed all three sheets when Data Saver was requested. Each engine also built, grouped, upgraded and reloaded a pair of Airfields for the Vikings, Higher Jellies and Motherboard. Keyboard orders, refunds, an active job finishing during cancellation and the layout at both 1280 and 1024 pixels passed.

After [89b0776 reached GitHub Pages](https://github.com/qoedk/slayer-i-barely-know-her/actions/runs/52314161063), all 22 public cases passed. Chrome, Firefox and WebKit each passed six. Firefox with the 18-pixel minimum passed another four. The tests covered image timing, Data Saver, per-room cancellations, larger text and keyboard use. The public scripts and both stylesheets matched the local build byte for byte.

In 20 more public Chrome games at 1280 × 720, one per court, the two building sheets were ready at first inspection of Build and the aircraft sheet was ready at first inspection of the Airfield in every game. Of those 60 observations, 59 decoded within the same rounded millisecond and one took 5 ms. The network requests had started earlier. These are measurements of the delay on opening the menu. Download time depends on the connection. Each test visited all four wardrobe stages, toggled the beard, chose the court's own blueprint at Crown and queued its three aircraft at Legend. All 60 aircraft entered play in the selected order. These test games supplied resources, advanced the ages and shortened training times.

## Rebuilding and spending after a siege

The [difficulty comparison](AFTER_RAIDS.md) uses archived orders, scripted opponents with the courts reversed, controlled attacks and fresh combinations. Separate checks cover the AI’s economy and the ability to load a saved match.

The [browser scenarios](../tests/rebuilding.spec.ts) save the Viking court on Medium and Motherboard on Hard with a second left in the post-raid delay. Both have lost two workers and a barracks. From the saved game, the new builder has to take over, restore the barracks at the same plot and permit both replacement workers to train. A third check loads a 12-minute game from 17bd985, Japan on Hard against Mali on seed 887. It verifies the first age payment and the remaining resources while the ceremony is under way. An early comparison failed because the separate reference simulation had not restored its terrain. Recreating the terrain from the saved setup brought it into agreement in Chrome.

The production preview passed 18 checks, with each browser running all three saved games and all three [growth and removal scenarios](GROUND_COVER.md). Chrome also passed the nine-map garden sweep. The combined local verification on top of 610c269 passed 1,076 tests in 45 files including four local power-meter checks. Type checking, lint, court verification and production build passed.

Using [the rollback procedure](AFTER_RAIDS.md#checking-a-return-to-the-previous-release), 610c269 opened two saves taken when the new builder took over a paid repair. Both matched the full simulation state immediately and after 100 ticks. At tick 5,101, 900 ticks after each save, the older release had also finished the barracks and rehired both workers. The worker states, builder index, stock and plots matched. That build does not know when to clear the new siege flag. This check covers resuming a paid job. It cannot give an older build the new recovery rules.

In a separate transfer, 60 ordinary saves from each version opened on the other. Every court and battle type included a flying archer and a queued transport. Both the password and the recovery key opened each encrypted file. The restored simulations matched the originals at load and 100 ticks later. All 120 transfers omitted the test profile and local match identity.

On 9204ae4 GitHub Pages served the expected revision. All five JavaScript and stylesheet files matched the locally rebuilt release byte for byte. All 18 cases above passed again on the public URL in Chrome, Firefox and WebKit.

## Spreading ground cover

[Matched views and decisions](GROUND_COVER.md) use the old release 832ffca, the 35% alternative and the selected 50% spread at the same camera and ticks. The preview left the ground unchanged. Two completed houses formed a continuous strip on clear ground, and demolition restored the original surface. A rapid replacement no longer inherited the old house’s collapse.

The focused terrain, court and original-save tests passed 20 checks including a saved game halfway through growth and a previously observed plot outside sight when the player captured the capital. The production preview passed the three growing and clearing cases in each of Chrome WebGL 2, Chrome WebGL 1, Firefox and WebKit. Firefox and WebKit also passed all six checks for worker selection at an outpost that changed owners twice.

The public site on 17bd985 passed all 18 cases across Chrome, Firefox and WebKit. Each engine covered three growing and clearing cases plus three worker checks that each changed the owner of an outpost twice. In a separate Chrome production run, `GARDEN_MAPS=1` tested nine legal pairs of houses across terrain boundaries. Each strip changed during growth and returned to the original pixels after removal. Waiting for both camera axes to settle removed false differences from easing. The [plate comparison](art/gardens/plates.jpg) records the further grass fix in 610c269.

## Worker bodies and capture

[Compare the three workforces](FANTASY_WORKERS.md) against the shared outfits in 11cb415 and the Pelagia update in f87beea. The first mirror comparison gave friendly and rival sprites identical wings and machines identical bodywork. They now follow the rose colour on the opposing jelly bells. The outpost also shows the correct trade models and hammer on each team. A vertex check caught the hammer inside the face on the upward stroke. The new arc keeps the point of contact and clears the housing.

On a combined preview, 22 focused model checks passed. The moving portraits matched all 18 frames. The pointer replay exercised all 20 courts at 1024, 1280 and 1440 pixels wide and at camera spans 14, 28 and 34. All 1,620 checks passed, including reverse and edge drags, empty space and workers close to a roof. The final jelly greeting changed during integration. The 144 comparison frames for carrying and working remained byte-identical.

With f87beea integrated, local verification passed 1,031 checks including four in the power harness. On the combined production build, Chrome WebGL 2, Chrome WebGL 1, Firefox and WebKit each passed the three court cases. They selected one worker, then all six behind an outpost, changed the owner twice and checked the visible group. These are isolated visual fixtures. The simulation tests separately cover founding a settlement, occupation and restoring a saved match.

[Pages run 52348307898](https://github.com/qoedk/slayer-i-barely-know-her/actions/runs/52348307898) published 832ffca. The served entry files and all three worker portrait sheets matched the build. All nine public worker checks passed in Chrome, Firefox and WebKit.

## Disband units

Select a mixed force and choose **Disband**. The first number counts only the units that can leave. The game freezes while the second step lists villagers, army, ships, carried goods at risk and the protected count. The first keyboard action keeps all units. Confirming discards goods without a refund, clears any departing villagers from the escort and frees population. A dock in Balanced redistributes the surviving boats. **End escort** on the map only separates the group.

- [Earlier and updated controls](art/disband.jpg) compare 8cb8b9e and the candidate on the Viking coast with Egypt as the rival, seed 0, camera span 28, tick 76. The command sits apart from movement, training and the close button. The comparison includes a worker, two ships, a combined selection and the confirmation at a narrower width. Lettering and count distinguish a protected selection without relying on colour.
- The simulation looks up live members of the player’s field groups again when processing the order. The tests cover all 20 courts, a mixed group containing duplicates, freed housing for a new recruit, matching saves, a loaded fishing boat, a worker carrying two resources, a crown carrier, a boarding soldier and boats and aircraft occupied after the order was prepared. Existing passengers and the queen stayed aboard. No additional combat losses were counted.
- A local draft failed to start because a function in the shared text dictionary could not be copied on a rematch. The dictionary now holds two plain strings. The browser case selects five units in Motherboard at 1024 × 576, including an occupied aircraft and an occupied transport. It tests cancellation, focus, paused time and keyboard input, confirms removal of three, verifies both passenger lists and disbands a single empty transport. It also hires a villager through the Great Hall, shortening the training timer. Recalling the old number-key group keeps the two protected units and excludes the new hire.
- Looking at the screenshots exposed a crowded manifest at 1024 px. The mixed bar can use the space alongside the camera, with wider cells for the load and stance buttons and enough room for larger type. Repeating the narrow trial with an 18 px minimum in Firefox exposed two more overflow cases. Widening those cells and letting the bar grow vertically fixed both.
- [Disband and lethal hits](art/disband-effects.jpg) compares two renderers in a local Vite replay with the same simulation. In the top row an order dismissed a villager and a guard at tick 67. The 8cb8b9e renderers on the left played two death effects. The new renderers on the right played none. Neither run charged any losses. In the bottom row attackers killed the same pair. Both versions recorded two losses and played two effects. The colour and greyscale review used 1280 × 720, span 22, Viking coast, seed 0, tick 76.
- After integrating the Mali artwork from 11cb415, 41 Chrome production cases passed across the 20 nations. Eight additional checks covered the mixed selection, Disband and the keyboard controls in Firefox, WebKit and the applicable large-type cases.
- With the new Fae artwork from a86ddcc, the focused Chrome rerun passed the Fae selection, Disband and mixed group cases. [Pages run 52336143912](https://github.com/qoedk/slayer-i-barely-know-her/actions/runs/52336143912) deployed df14afb. The live revision and five script and stylesheet files matched the built copy. The two public group cases passed in Chrome, Firefox, Firefox with a minimum 18 px font and WebKit. All eight passed without a retry.

## Harbour collection

Selecting a completed dock shows the fishing jobs separately from shipyard orders. Fish brings grain, Wood brings timber. Balanced sends a pair to opposite resources. Only the spare boat switches on each delivery. A manual order changes the other boat’s next job. A tick marks the selection, dashes mark a mixed group. The launch price now covers the displayed quantity across all selected docks.

- [Earlier and updated controls](art/harbour-collection.jpg) compare 89b0776 with the candidate on the Viking coast, seed 0, tick 76, camera span 28. The first pair shows an empty Viking dock, the second two Higher Jellies boats and the third two Motherboard docks with three boats. The older 1024 × 720 panel clipped the ore price. The wider command bar keeps the job buttons separate from the launch buttons. With enlarged text the ship’s functional name and total price take priority over the nickname. The tick and dashes still distinguish the three states in greyscale.
- Nine checks across collection and shipyard tests cover 20 national launches, mixed groups, cancellation, delivery after a change, manual routes, sinking, losing a dock with cargo on the water, a named save and legacy trips. One first test observed a periodic income counter after it reset. The corrected test reads the actual deposits. It saw the original fish paid first, then wood.
- A two-port match used the Higher Jellies on the Viking coast. Select one dock, change the route with the keyboard, build two boats, set another policy at the second dock and launch the third boat there, save, reload, double-click and switch both. The first narrow layout failed across engines. Firefox with an 18 px minimum still clipped a price on the second pass. Showing the combined price below the quantity fixed that case. Two warships showed and cost 130 timber and 40 ore.
- The focused production preview passed ten checks across Chrome, Firefox, Firefox with an 18 px minimum and WebKit. After a spacing adjustment the first wider pass stalled with a simultaneous verification run. China timed out and neither suite finished. Running one at a time completed 1,005 unit checks, type checking, lint, court validation and the production build. All 24 browser checks then passed in one run. That included China, the other 19 courts at widths 1024, 1280, 1366, 1440 and 1920 for the harbour, three route and ordering cases in Chrome and the mixed-port case in larger Firefox type.

- The Andes art landed during integration. The combined build passed 13 checks, including the Andes command matrix on Chrome, Firefox and WebKit. [Pages run 52331010424](https://github.com/qoedk/slayer-i-barely-know-her/actions/runs/52331010424) deployed 8cb8b9e. Its five JS and CSS files matched the isolated build. The public site passed all ten harbour cases across the four browser settings. The offline archive passed its 1,408-file integrity check.

## Airfields and encrypted saves

On the public 141a6ee build, Chrome opened 20 fresh profiles at seed 9 on the Viking coast. Each court opened the wardrobe, visited all four age tabs, produced four distinct portraits and changed the Legend portrait with the beard control. The same profile then selected two workers, reached Crown, opened Build and checked its named Airfield and the national blueprint sheet. All 20 names were distinct. At Legend the test opened a completed Airfield, clicked the three national recruitment buttons and verified each resulting unit type in order. All 20 queues produced the flying archer, bomber and transport, 60 aircraft in total. The test supplied resources, advanced the age, placed the finished site and shortened the training timers. No page, console or HTTP errors appeared. The separate placement test checks construction, two-site orders and upgrades.

- On the public build b8486d3, nine Chrome scenarios passed. The Fjord, Pelagia and Axiom tests placed two Airfields, selected them by double-click, paid for group upgrades, reloaded and trained from both sites. The six aircraft scenarios included the three latest courts. The paired Airfield scenarios for Pelagia and Axiom also passed in local production Firefox and WebKit.
- All 60 previously paid Workshop queues from 2364e0b reopened and matched for another 100 ticks. Regenerate the probes from the older checkout before testing a migration.
- 860289c passed 895 automated tests, then 21 production-path checks in Chrome, Firefox and WebKit. New armies start in Stand Ground. Each engine covered mixed units, trackpad drift, a restored Attack-move slot, three worker targeting cases and nine contrast samples on each court’s palette. On the public site the three stance cases and palette check passed in Chrome. All 60 saved matches from b8486d3 with paid flight queues, mixed ships, four studies and a crown in transit where applicable restored exactly and agreed after 100 further ticks. See [the command label comparisons](art/command-labels.jpg).
- 926d39c passed 870 automated tests. Both sides of all 20 courts were tested against workers. Three pointer checks for Egypt, Axiom and Japan passed in Chrome, Firefox and WebKit at the deployment path, then again on the public site in Chrome. Each check used a visible worker in front of an enemy building.
- With b8486d3 on the public URL and in the local archive, Chrome saved a synthetic match with a moving scout at tick 13. A fresh Firefox profile unlocked that file with its password, continued to tick 24 offline and wrote a new backup. A fresh WebKit profile on the public URL opened the newer file with the recovery key. The game used no cookies. This checks file interoperability. Timing and conflict behaviour on a real cloud drive still need a two-device test.
- After the vault cancellation fix the same test passed again on 86491f2. Chrome on the public site saved the travelling scout at tick 12. Offline Firefox continued to tick 23 and saved a new file. WebKit on the public site opened the later file with the recovery key. None of the three isolated profiles contained cookies. A separate public session opened the Cloud saves controls, restored the pre-integration research queue on seed 981, opened the Library and launched all three battle types on seed 73. The scout button selected one soldier. The Library sheet and the three new score files returned HTTP 200. No console, page or HTTP errors were reported.

On bd8a7d8 the online Chrome profile saved a marching scout at tick 8. Firefox opened it from the local Python archive, continued to tick 19 and created a new file. WebKit unlocked the later save on GitHub Pages with its recovery key. All three profiles were cookie-free. The local archive passed its ZIP integrity test with 1,408 game files. A separate public Chrome profile opened the previous seed 981 research slot, loaded the Library atlas and the Fae, Pelagia and Axiom music, and started each ruleset with WebGL 2 without a console or network error. This test transfers an encrypted file directly. It does not measure a drive provider’s sync.

The 89b0776 offline archive held 1,408 files and passed the integrity check. Chrome on the public URL made a test vault at tick 10. Firefox on the offline copy unlocked it with the password, played and made a fresh backup at tick 21. WebKit on the public URL unlocked that file with its recovery key. The three browser profiles had no cookies. Chrome separately reopened the original research slot and started each of the three battle types on the public site. The Library sheet and the Fae, Pelagia and Axiom scores returned success responses. No page errors were recorded.

### Previous release and the health bar update

The four original saves from 1e8a294 matched at tick 601 on 4d8e508. I also made 60 synthetic saves each way between the earlier public release daaf18f and 4d8e508. The fixtures cover all 20 courts and three rulesets, with paid Library, aircraft and ship orders and a moving crown for Snatch Her Weave. The [transfer check](CLOUD_SAVES.md#rehearse-a-save-migration) opened each encrypted file with both credentials separately, restored it to another slot and compared the state on loading and after 100 further ticks. All 120 passed. That result applies to this pair of builds and these fixtures.

For the same release the 1,408-file [offline copy](CLOUD_SAVES.md#playing-without-the-public-host) passed its integrity check. In a separate end-to-end transfer on 4d8e508, public Chrome saved a marching scout at tick 14. Offline Firefox opened the file with the password, played and made a fresh backup at tick 27. WebKit on the public site opened the later save with the recovery key. The three profiles had zero cookies. The test did not use a drive provider.

## Stopping an automatic file update

The original vault tests checked locking the whole vault. An additional test opened two Chrome tabs with an isolated browser file. The second tab held the file lock while the first saved a game and selected **Stop automatic updates** for that slot. On public 5eaa085 the write stayed queued. A separate simulation with a staged write confirmed that the file could still change.

The fix in 86491f2 passed the eight focused tests and all 975 automated checks. The production preview passed seven Chrome cases, including removal of both kinds of waiting request before the second tab released its lock. The old bytes were unchanged. A manual update then reached revision 2. Firefox and WebKit each passed the three cases covering manual transfer and recovery, locking while hidden and separate opt-ins per slot. After [deployment 52225789704](https://github.com/qoedk/slayer-i-barely-know-her/actions/runs/52225789704), the homepage served 86491f2. All seven vault cases passed again in Chrome on the public URL, including both two-tab scenarios. See [the file guide](CLOUD_SAVES.md) for what happens once the browser commits a write.

## Queen changes and saved games

- The [court-by-court renderer log](QUEEN_RENDER_CHECKS.md) covers 20 queens, two actual graphics backends, both thrones and four ages per match. In those separate production builds Chrome loaded the corresponding named Legend save from b8486d3, including the old stance, owned outfit and pronouns. The matching-court tests used seed 9 on Japan, except for Japan on Egypt. They checked narrow and short wardrobe views, returning after defeat, selecting a queen, saving and reloading, and starting a rematch with the next court.
- Press Space or double-click the queen to open the wardrobe. Drag to turn her. Dee Frag uses Metalwork and Enamel. Stella Plasma uses Filaments and Court lights. Changing the beard should change the local portrait and leave the rival alone. See the [complete comparison](QUEEN_PROGRESSION.md).
- On 24d0dee the four fixtures from 1e8a294 matched their original state after stepping forward from tick 101 to 601. Another 180 earlier saves matched, including the next 100 ticks. They covered 60 setups from 5173e7c, 60 paid Workshop queues from 2364e0b and 60 paid Airfield queues from b8486d3. In reverse, I created 60 fresh slots on 24d0dee and checked them on the same build and two earlier ones, 4186fbc and 860289c. All three builds matched at load and after 100 ticks, including two ship orders, a paid air wing, four studies in two Libraries and a carried crown in crown games.
- I also sent each of the 240 generated slots above through the [in-memory vault transfer test](CLOUD_SAVES.md#rehearse-a-save-migration). The password and recovery key both opened the same contents. Each file restored into another slot with the custom name, title and local match ID omitted. The simulation again matched at load and after 100 ticks.
- Those fixtures cover all 20 courts and three battle types, with the player format and map varied by court. They do not establish that every older build supports later orders or structures. For example, a version from before b8486d3 does not know about Airfields. Keep a second copy, test a representative save against any proposed destination build and favour a repair on the current line.

## Spoken recordings

The production preview of bd8a7d8 passed the [recording checks](MUSIC.md#queen-voices-exchanges-and-tutorial--28-december-2026) for the courts, rival exchanges and tutorial. Each browser decoded 1,350 different MP3s. The additional tutorial case verifies all 36 files by the identifiers in the lessons. No file was missing or silent in these checks. A signal in a recording cannot tell whether a person can follow the joke during battle.

## Whole-build verification

### First-menu pictures and the Xbox renderer

The 89b0776 check included the Xbox changes in d98a97c. In two earlier passes the Mac suspended during three tests, then during eight different tests. The first run completed 994 of 997 and the second 989 of 997 inside their time limits. All eleven affected cases passed together in 8.17 seconds. An uninterrupted local run of `bun run verify` on 89b0776 passed type checking, lint, all 997 cases across 38 files, court content and the production build. Vitest reported 193.70 seconds. This count includes two local tests of the Mac meter. The existing bundle size warning remained. The public build also passed its own verification before deployment.

### First combined suites

The 20-queen build `24d0dee` passed `bun run verify` locally. All 972 tests in 35 files passed. Type checking, lint, court content checks and the production build passed. A separate copy of the resulting production assets identifies itself as `24d0dee`. The gallery, rival trial report and player guide through `80cd725` have identical game source, public assets, dependencies and browser tests.

The same revision passed all **274 Chrome cases across 43 files** in one uninterrupted run in about an hour. There were no exclusions, skipped tests, retries or failures. The tests used the Vite development server and the checked-in Playwright options with one worker. The only server changes were a free loopback port (5197) and a requirement to start a new server. The output went to a separate results directory. To reproduce at the usual port on a free machine run the following from the checkout.

```sh
bun run verify
bun run test:e2e --workers=1
```

The run included all 20 older Legend slots plus both thrones for each court, all 20 national selection and command matrices, aircraft and ships, all three rulesets, graphics recovery, music, trackpad event handling, keyboard remapping, six vault cases and the restart through victory. The three worker checks targeted a villager in front of a building in Egypt, Axiom and Japan. The secondary-click and Control-click checks used automated pointer events on this laptop. The physical trackpad and other hardware checks are separate.

The later ranged models in f403cf7, 357e547 and 5eaa085 changed the Mali, Fae and Axiom atlases, their meshes and the aiming pose. The simulation, save reader, dependencies and tests remained the same. The public homepage showed `5eaa085` after [deployment 52217475688](https://github.com/qoedk/slayer-i-barely-know-her/actions/runs/52217475688). The updated build passed all 972 checks in 35 files, type checking, lint, court content checks and the production build. A second full Chrome run on 5eaa085 passed 274 of 274 in 53.1 minutes with the same configuration. It had no retries, exclusions or skipped tests.

### Shift-drag candidate on a shared laptop

The first local verification stopped at type checking in the separate long-session tool. Explicit record types fixed that script. Type checking and lint passed on both following runs. The first of those runs on 3ac7837 completed 974 checks and hit the wall-clock time limit in three frontier ownership tests. They passed together in 6.50 seconds. The next run on 843d088 completed 972 checks and hit the limit in one frontier test and four nine-map guard dispatch tests. Both logs reported 30-second timeouts in tests/civilisation.test.ts. No game assertion failed. One combined run of the seven affected cases completed six and timed out in court 13. After the other work on the Mac subsided, the seven passed together on b7b107a in 75.29 seconds. These repeats kept the original time limit and every assertion.

The first input run on b7b107a was stopped after 11 passes and two 180-second timeouts during simultaneous laptop work. Persia, Arctic and the interrupted Morocco case all passed in the full repeat on 3aaf379. That run completed 69 out of 70 cases. The remaining Woodland check timed out closing its browser context after the selection assertions. It passed alone in 13.1 seconds. All 70 cases therefore passed across the complete run and the one repeat with no changes to the limits. The five files cover commands, groups, input, secondary clicks and health bars. Three browser warnings during large-text changes in the Library need separate investigation.

On be38708 the fourth verification ran type checking, lint and all 977 tests. The only timeout was the 30-second limit in court 18’s frontier check. The individual repeat passed in 3.09 seconds including startup. After integrating Safe graphics from 7fa10cb, the type check, lint, court content check and production build all passed. Chrome checked eight selections per court at three sizes in the new preview. All 480 layouts kept every title, group count and order in its own space. The final group of changes also includes the Atlantis art in af56617.

## Earlier failures and retests

- The opening revision 1e8a294 passed 733 simulation and unit checks. The first browser sample had 29 passes and five Workshop layout failures before interruption. The integrated layout fixed the overlap. An integration run also caught a naval party losing its target when the landing plot had been rebuilt. The correction verifies the same plot in sight before reacquiring it.
- A complete Chrome run on 2477a34 passed 181 of 185. The subsequent input, pier and lookout corrections passed all 13 focused reruns. The public WebKit, Firefox, restart, visibility, vault and graphics tests above followed those fixes.
- [Music evidence](MUSIC.md) includes two rendered cycles for all 20 masters on f0f6136, court switching, retry, pause, a muted start and three results paths. This leaves listening on the Mac with dialogue and warnings active, and owner review of distribution rights.
- [Original saves](GRAPHICS.md#original-save-fixtures) cover four synthetic snapshots at the published base revision. Each is decoded and stepped against its expected state. Keep copies of player saves before trying a rollback.
