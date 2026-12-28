# Public beta test record

[Play](https://qoedk.github.io/slayer-i-barely-know-her/) · [Feature checklist](RELEASE_STATUS.md) · [Player session guide](BETA_TEST.md) · [Report a problem](DIAGNOSTICS.md)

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
| IdeaPad, each available renderer | No physical run | [Reproduction steps](PERFORMANCE.md) are available. | Rehearse all three rulesets, exercise recovery, record frame pacing, energy and low-battery play. |

The ten-case gameplay sample covered mixed selection from a roof, a wall turret, multi-harbour production, the Library, House and Harbour retries, a Crown win after reload, tutorial graduation, key conflicts, reduced motion and credits, and encrypted recovery in a new browser context. The first combined run passed 28 of 30. A retry during heavy load had one success, a Chrome tutorial timeout, one interruption and nine cases left unrun. Separate reruns passed three Chrome and two Firefox checks, covering the original two failures. The full command is in [the production browser instructions](GRAPHICS.md#production-browser-checks). Each result applies to that engine and scenario only.

## Input and combat

- The Mac-oriented secondary click changes in 18a8a67 passed three scenarios in each of Chrome, Firefox and WebKit, then the three scenarios on the public URL in Chrome. They exercised drift, early release of Control, changes of target, missing or duplicated browser events, minimap and full chart orders. A broader run initially passed 61 of 62. The edge-pan case now waits for the view to settle and checks for movement in the intended direction. It passed three repeats. A physical click on the trackpad still needs the [hands-on check](BETA_TEST.md#checks-with-the-person-holding-the-laptop).
- On 4186fbc all 954 automated checks passed. In each of the three browser engines direct attack orders followed a moving, visible rival and handled overlapping friendly units in a duel, teams and free-for-all. Three further public Chrome checks passed. The separate simulation checks cover losing sight of the target and returning to a queued move.

## Health bars in motion

The [health bar comparison](HEALTH_BARS.md) covers 108 same-tick frame pairs at two display densities in Chrome, Firefox and WebKit. All three production previews passed `tests/health-bars.spec.ts`. The test selects 71, 72, 56, 55 and 92 troops, checks markers against their projected coordinates, hides and reveals a rival, and issues a movement command through a health bar. The earlier build failed the new check in Chrome at 72 because it still reported the default drawing mode. The picture check separately detected rounding at the ends of the bar.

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

## Airfields and encrypted saves

- On the public build b8486d3, nine Chrome scenarios passed. The Fjord, Pelagia and Axiom tests placed two Airfields, selected them by double-click, paid for group upgrades, reloaded and trained from both sites. The six aircraft scenarios included the three latest courts. The paired Airfield scenarios for Pelagia and Axiom also passed in local production Firefox and WebKit.
- All 60 previously paid Workshop queues from 2364e0b reopened and matched for another 100 ticks. Regenerate the probes from the older checkout before testing a migration.
- 860289c passed 895 automated tests, then 21 production-path checks in Chrome, Firefox and WebKit. New armies start in Stand Ground. Each engine covered mixed units, trackpad drift, a restored Attack-move slot, three worker targeting cases and nine contrast samples on each court’s palette. On the public site the three stance cases and palette check passed in Chrome. All 60 saved matches from b8486d3 with paid flight queues, mixed ships, four studies and a crown in transit where applicable restored exactly and agreed after 100 further ticks. See [the command label comparisons](art/command-labels.jpg).
- 926d39c passed 870 automated tests. Both sides of all 20 courts were tested against workers. Three pointer checks for Egypt, Axiom and Japan passed in Chrome, Firefox and WebKit at the deployment path, then again on the public site in Chrome. Each check used a visible worker in front of an enemy building.
- With b8486d3 on the public URL and in the local archive, Chrome saved a synthetic match with a moving scout at tick 13. A fresh Firefox profile unlocked that file with its password, continued to tick 24 offline and wrote a new backup. A fresh WebKit profile on the public URL opened the newer file with the recovery key. The game used no cookies. This checks file interoperability. Timing and conflict behaviour on a real cloud drive still need a two-device test.
- After the vault cancellation fix the same test passed again on 86491f2. Chrome on the public site saved the travelling scout at tick 12. Offline Firefox continued to tick 23 and saved a new file. WebKit on the public site opened the later file with the recovery key. None of the three isolated profiles contained cookies. A separate public session opened the Cloud saves controls, restored the pre-integration research queue on seed 981, opened the Library and launched all three battle types on seed 73. The scout button selected one soldier. The Library sheet and the three new score files returned HTTP 200. No console, page or HTTP errors were reported.

On bd8a7d8 the online Chrome profile saved a marching scout at tick 8. Firefox opened it from the local Python archive, continued to tick 19 and created a new file. WebKit unlocked the later save on GitHub Pages with its recovery key. All three profiles were cookie-free. The local archive passed its ZIP integrity test with 1,408 game files. A separate public Chrome profile opened the previous seed 981 research slot, loaded the Library atlas and the Fae, Pelagia and Axiom music, and started each ruleset with WebGL 2 without a console or network error. This test transfers an encrypted file directly. It does not measure a drive provider’s sync.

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

The 20-queen build `24d0dee` passed `bun run verify` locally. All 972 tests in 35 files passed. Type checking, lint, court content checks and the production build passed. A separate copy of the resulting production assets identifies itself as `24d0dee`. The gallery, rival trial report and player guide through `80cd725` have identical game source, public assets, dependencies and browser tests.

The same revision passed all **274 Chrome cases across 43 files** in one uninterrupted run in about an hour. There were no exclusions, skipped tests, retries or failures. The tests used the Vite development server and the checked-in Playwright options with one worker. The only server changes were a free loopback port (5197) and a requirement to start a new server. The output went to a separate results directory. To reproduce at the usual port on a free machine run the following from the checkout.

```sh
bun run verify
bun run test:e2e --workers=1
```

The run included all 20 older Legend slots plus both thrones for each court, all 20 national selection and command matrices, aircraft and ships, all three rulesets, graphics recovery, music, trackpad event handling, keyboard remapping, six vault cases and the restart through victory. The three worker checks targeted a villager in front of a building in Egypt, Axiom and Japan. The secondary-click and Control-click checks used automated pointer events on this laptop. The physical trackpad and other hardware checks are separate.

The later ranged models in f403cf7, 357e547 and 5eaa085 changed the Mali, Fae and Axiom atlases, their meshes and the aiming pose. The simulation, save reader, dependencies and tests remained the same. The public homepage showed `5eaa085` after [deployment 52217475688](https://github.com/qoedk/slayer-i-barely-know-her/actions/runs/52217475688). The updated build passed all 972 checks in 35 files, type checking, lint, court content checks and the production build. A second full Chrome run on 5eaa085 passed 274 of 274 in 53.1 minutes with the same configuration. It had no retries, exclusions or skipped tests.

## Earlier failures and retests

- The opening revision 1e8a294 passed 733 simulation and unit checks. The first browser sample had 29 passes and five Workshop layout failures before interruption. The integrated layout fixed the overlap. An integration run also caught a naval party losing its target when the landing plot had been rebuilt. The correction verifies the same plot in sight before reacquiring it.
- A complete Chrome run on 2477a34 passed 181 of 185. The subsequent input, pier and lookout corrections passed all 13 focused reruns. The public WebKit, Firefox, restart, visibility, vault and graphics tests above followed those fixes.
- [Music evidence](MUSIC.md) includes two rendered cycles for all 20 masters on f0f6136, court switching, retry, pause, a muted start and three results paths. This leaves listening on each physical laptop with dialogue and warnings active, and owner review of distribution rights.
- [Original saves](GRAPHICS.md#original-save-fixtures) cover four synthetic snapshots at the published base revision. Each is decoded and stepped against its expected state. Keep copies of player saves before trying a rollback.
