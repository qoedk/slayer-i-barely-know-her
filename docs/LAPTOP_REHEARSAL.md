# Laptop release rehearsal

[Performance history](PERFORMANCE.md) · [Graphics requirements](GRAPHICS.md) · [Public beta checklist](RELEASE_STATUS.md)

## Integrated beta on the Mac

The game is `74d6ddd` from [Phase 4](RELEASE_STATUS.md#verified-deployments). The test and documentation updates do not change the simulation. The [opening grid](RELEASE_REHEARSAL.md#all-courts-maps-and-rules) checks short games separately.

### Fixed-tick controls

A single low-priority worker ran [each control](../tools/soak.ts) on seed 981 with the rival peaceful. At tick 72,000 the Fae had moved all 52 guards across the midpoint 120 times. Atlantis had 4,400 Grain, 6,000 Timber and 1,625 Ore, up from 1,400, 1,000 and 600. Timber rose from 3,500 at the half-hour mark. Both runs matched every saved simulation field on reload and again after 100 more ticks. These runs exercise movement, gathering and persistence without browser rendering or audio.

## Where testing stopped on 28 December

The last gameplay build measured was 9204ae4. The following 050fa9f changed documentation, evidence and a browser test. The rival changes on local main came later. None of these samples measures that new balance.

| Workload | Evidence at pause | Repeat on the combined build |
| --- | --- | --- |
| Idle and resume | Nine default and nine matched runs. All 108 worker selections passed. | Run `idle` with the same original slots. |
| Active scenes | All nine matched runs on 9204ae4. A separate player session overlapped the last part. Retain the slow runs. | Run `scenes` in a fresh directory when nobody is playing or running a suite. Keep the same graphics settings. |
| Formations, crossing, images | Earlier trials include 270 images and nine full crossings. Eight crossings finished with 300 soldiers, one with 299 survivors. | Run `formations`, `crossing`, the separate `--peaceful` crossing and `visual` including active pass timings. Check rendered output alongside saved state. |
| Power | Nine unplugged pause windows and four active harbour windows. Reconnecting AC stopped the latter. | Start a new series for a new build. Keep AC, battery, pauses and active play separate. |
| Long games | Both fixed-tick simulations passed. Short browser trials passed. An earlier forest browser attempt stopped under heavy load. | Run each full 3,600-second browser trial separately. Check all 120 windows, audio, memory, movement or income, save and reload. |

Use one low-priority worker on the shared Mac. Leave it free during player sessions. Keep results from different builds, graphics modes or power conditions separate. No trial here establishes an energy saving or a 60 fps guarantee.

## Test device

The December 28 checks used an Apple A18 Pro Mac with 8 GB of memory and macOS 26.4.1. The built-in screen reported 2408 × 1506. Automatic brightness stayed on. At the first reading the system output was muted at level 75. Chrome ran headless at 1280 × 720 with ANGLE Metal. The audio checks observed the Web Audio source and clock. A person still needs to listen on the hardware.

At the initial check the Mac was on AC, fully charged, with Low Power Mode off on AC and on for battery. The system reported no recorded thermal or performance warning. The test did not change those settings. A two-interval meter check observed 57 samples per update, about 60 seconds apart. The measured adapter power differed from the voltage and current calculation by at most 0.007% at those boundaries. The validation trials also rejected a missing reading, simulated charging, counters going backwards and mismatched input power.

When the release checks resumed with 9204ae4 at 19:54 UTC the Mac was at 57% on battery. Both power modes reported Low Power Mode off. The output level was 38 with mute off. Automatic brightness was still enabled. No thermal or performance warning was recorded. The operator’s settings differed from the initial measurements. The comparison below keeps sessions with different power conditions separate.

## Repeat the comparison

Use one laptop, one browser version and one graphics setting at a time. Make two production builds in separate directories. Confirm the revision on the main menu of each one. The local harness uses Chrome at 1280 × 720, a fresh context for each run, Medium graphics, and the same loopback preview of the production files for both builds.

| Label | Build | WebGL 2 power preference |
| --- | --- | --- |
| A | 1e8a294, before integration | As shipped, high-performance |
| B | 86491f2 initially, bd8a7d8 with the Library fixes and 9204ae4 with the recovery changes | As shipped, high-performance |
| C | Same files and settings as B | Request the browser default when opening the context |

The initial results use 86491f2. Files whose names start with `current-` use 9204ae4 for B and C. Files whose names start with `quiet-` use bd8a7d8 and the same six saved openings. The name distinguishes a run without other browser suites launched by the tester. The machine was shared and the operating system still had background work. The separate 20-battle check identifies its own revision in the table.

A to B includes all gameplay and visual changes. B to C isolates the power hint. The hint is a request to the browser. The context column records the value the driver reports when present. It cannot establish that the operating system chose another GPU or reduced energy use.

Substitute the absolute paths to the two build directories, the old checkout and a new results directory. Start in the checkout containing the tools. The runner checks build IDs and the digest of the opening file, and resumes at the first missing or incomplete result. Keep browsers and CPU-heavy tests separate.

To measure each build’s normal first view, run the idle group in a separate empty directory. For the controlled camera comparison, use the commands below. The helper creates only throwaway games. Run it in the old checkout so that both builds read exactly the same six saves through the normal launch path. Use a clean copy of that checkout with dependencies installed.

```sh
cp -n tools/laptop-openings.ts "$OLD_CHECKOUT/tools/laptop-openings.ts"
(cd "$OLD_CHECKOUT" && bun tools/laptop-openings.ts "$RESULTS")
for group in idle scenes formations visual crossing
do
  node tools/paired-laptops.mjs "$EARLIER" "$CANDIDATE" "$RESULTS" "$group"
  python3 tools/laptop-summary.py "$RESULTS" "$group"
done
mkdir "$RESULTS/peaceful"
cp "$RESULTS/openings.json" "$RESULTS/peaceful/"
node tools/paired-laptops.mjs "$EARLIER" "$CANDIDATE" "$RESULTS/peaceful" crossing --peaceful
python3 tools/laptop-summary.py "$RESULTS/peaceful" crossing
for court in fae atlantis
do
  bun tools/soak.ts "$court" --simulate
  node tools/laptop-profile.mjs "$CANDIDATE" "$RESULTS/$court" "$court" 3600
  python3 tools/laptop-summary.py "$RESULTS/$court" soak
done
```

- **Matched setup.** All six slots begin at tick zero with seed 0, Duel, They Came to Slay, the original waterfront and the original Attack-move setting. The idle test uses Vikings against Egypt on peaceful Coast. The scene tests use mirror matches on Easy. The Viking views use Coast and Delta, and the Egyptian, Japanese and Mexicana views use Coast. For the controlled views the camera centres on world coordinates (7, −4) at span 28. The town crowd centres on (19, −7), the skirmish on (18, −6) and the two forest tests follow the army. The wardrobe uses each build’s own camera.
- **Starting play.** Clear the browser cache once before loading Coast twice. In this test, cold means the first load after that operation. GPU and operating system caches can persist. The ready marker follows the first draw and checkpoint. The next second of animation callbacks measures any early gaps. The short WebGL probe times existing shader compilation, linking and status calls, then restores the originals. It adds no queries. It measures the time the browser blocks during the calls. GPU execution can continue after a call returns.
- **Idle and return.** The nine runs alternate A B C, C B A, A B C. Each samples the menu, a harbour with a live score, the paused game, paused Options, then resumed play for eight seconds each. Six real pointer presses alternate between two workers. Latency runs from the browser input event to observing a rendered frame with that worker selected. Display scanout and physical trackpad response are outside this measurement. Resume includes the button action and first advancing simulation tick. The wake column counts page animation callbacks. It does not count all operating-system wakeups.
- **Moving camera and actors.** Repeat the same nine runs for the harbour, a forest group of 300, a 60 against 60 skirmish and a repeating zoom. Each follows a 1.2 second warm-up with a 15 second sample. The formation test repeats the forest march with groups of 52, 64, 72, 100, 150, 200 and 300. It counts displayed and promoted health bars at the start and end of the sample. The nine separate crossing runs each follow five 60-unit groups for up to 1,200 simulation ticks and record the minimum number in frame. The extra peaceful control repeats the crossing from the idle save and checks that every soldier reaches the destination without a casualty. The synthetic armies use Attack-move in all three versions to match the older starting order. Match setup outside this harness is unchanged. The scene tests mute audio.
- **Matched images.** Use a fixed clock, matching initial random sequence and camera, and compare six views in five court and map pairings over three rounds, including a mixed group, wide view and wardrobe. For each frame compare the tick, camera, stance-independent unit and worker positions, health, jobs and stock. Read the WebGL canvas before the browser draws the interface. Check its pixels and the full PNG separately, both across builds in each round and against the first run on the same build. A change between two runs of the same version can reveal variation unrelated to the selected graphics hint. Time the 16 graphics-pass samples separately from the live frame rate. A missing GPU timer is left blank.
- **Long games.** Use seed 981, a peaceful duel and normal speed. The Fae save adds 52 guards in the forest on The Midnight Canopy (map 4). Every 30 seconds issue a march to the alternate destination, then use the regular army command to follow the formation. Sample projected troop centres every 30 animation callbacks. Record the leftmost and rightmost positions to check that the whole formation crossed the halfway line. On The Shattered Coast (map 0), Atlantis assigns four workers to gather with a starting stock of 1,400 grain, 1,000 timber and 600 ore. After 30 minutes order both timber workers back to the regrown grove. Each hour includes 120 measured windows of 30 seconds. At the end pause, resume and reload the page. Compare the latest checkpoint with the restored game before its first simulation update. Compare the entire saved state, including both fog maps, every troop order, all the rival’s plans and the remaining resources. The check converts the maps back to arrays and excludes the short-lived notices and events that the game clears when saving. Each run also checks a single continuous score source, active audio context and absence of browser errors.

The separate simulation control uses exactly 72,000 ticks with orders at 600-tick intervals. It compares every saved field on reload and five seconds later. The browser measurements use elapsed time and issue the next command between samples. Compare their restored state at the actual checkpoint, since two runs can finish on different ticks.

Frame percentiles use browser animation intervals. Counts above 50 ms and at least 500 ms are separate. A 500 ms gap calls for investigation, including other work on the device. It does not establish a simulation freeze. Task time comes from the browser performance counters. It covers the page, excluding GPU work and other applications. Sampled JavaScript heap is one component of process memory. Host load is the one-minute operating-system load average. It is not a percentage or an energy measurement.

## Default views and pause behaviour

The [fresh starts](release/laptop/shipping-idle.csv) use the default village camera for each build. Its vertical span changed from 21.5 to 28. The starting centre and the new waterfront also differ. In the last runs other jobs were active on this shared machine. Load readings across the series ranged from 2.33 to 29.00. Two resumed samples lasted over nine seconds while the control process waited. Use this set to check that commands were delivered and pausing worked. The independent camera-controlled trials below use the same saves.

| Build | Successful presses | Median and slowest of 18, ms | Pause callbacks in 3 samples | Options callbacks in 3 samples | Resume median, ms |
| --- | --- | --- | --- | --- | --- |
| A | 18/18 | 11.6, 78.4 | 480, 481, 482 | 481, 481, 480 | 98.3 |
| B | 18/18 | 12.4, 169.3 | 0, 0, 0 | 0, 0, 0 | 69.4 |
| C | 18/18 | 10.9, 55.3 | 0, 0, 0 | 0, 0, 0 | 83.5 |

All [54 presses](release/laptop/shipping-idle-clicks.csv) selected the intended worker. Each pause and Options sample had zero simulation steps while the Web Audio clock advanced. On both current variants the game requested no animation callbacks during those idle periods. It resumed on all six attempts. This finding measures one source of idle work. Other page tasks continued.

## Matched saved game, input and resume

The first old-build pass stopped before taking a sample because the camera was still easing at 27.9987 after 1.2 seconds. The helper now waits until the span is within 0.0005 of the target before warming up. Worker centres in the first pair were within 0.03 CSS pixels of one another. The nine [complete runs](release/laptop/idle.csv) ranged from 3.13 to 11.67 on the one-minute load measure. All [54 selections](release/laptop/idle-clicks.csv) reached the expected worker.

| Build | Median and slowest of 18 presses, ms | Time to resume in each run, ms | Median game tab task time for harbour / pause / Options / resumed, ms |
| --- | --- | --- | --- |
| A | 10.85, 27.4 | 47.0, 402.0, 84.3 | 1690 / 94 / 67 / 1796 |
| B | 12.30, 59.4 | 95.0, 85.8, 53.2 | 1845 / 24 / 1 / 2259 |
| C | 10.70, 21.7 | 68.4, 78.3, 83.6 | 1806 / 1 / 21 / 1740 |

The table pools individual presses. The summary tool prints the median of the three run medians separately. The median harbour and resumed session both advanced 160 ticks in each variant. The median 99th percentile interval in each active window was 16.8 ms. No interval exceeded 33.3 ms after rounding. All nine pauses and Options windows advanced zero ticks and kept an active audio clock. A requested between 480 and 482 animation callbacks per idle interval. B and C requested none. Active task time varied and the current build spent longer on the resumed sample than A. The pause improvement alone cannot establish an energy saving in play.

## Active scenes on a shared machine

All [36 warmed samples](release/laptop/scenes.csv) finished. Each cell below shows the median frame rate across three trials, then the median of those trials’ 95th / 99th percentile intervals in ms. The longest interval was 233.3 ms during the B forest march. No interval reached 500 ms. The forest stress test places 300 fighters above the ordinary housing limit. About 256 were in frame at the start and 277 at the end. The separate full crossing keeps every fighter in view. Battle counts fell as casualties accumulated. Draw and triangle counts in the CSV come from the last frame. Zoom position, shadow and reflection updates at that instant can change them.

| Scene | A | B | C |
| --- | --- | --- | --- |
| Harbour | 60.0 · 16.7 / 16.8 | 60.0 · 16.8 / 16.8 | 56.6 · 33.3 / 33.4 |
| Forest | 19.7 · 66.7 / 83.4 | 18.3 · 83.2 / 83.4 | 14.3 · 100.1 / 116.7 |
| Skirmish | 54.0 · 33.3 / 50.0 | 49.5 · 33.4 / 50.0 | 48.8 · 33.4 / 50.0 |
| Repeated zoom | 59.9 · 16.8 / 16.8 | 59.5 · 16.8 / 16.8 | 54.2 · 33.3 / 33.4 |

The [launch measurements](release/laptop/launch.csv) recorded median first / repeat readiness of 3.03 / 2.74 seconds for A, 3.12 / 2.63 for B and 4.39 / 4.73 for C. The slowest observed WebGL call during initial loading was a 423 ms program log read. The slowest gap in the first second after readiness was 184 ms. More work was running on the shared machine during B and C. One-minute load ranged from 4.79 to 40.93 across these tests. The results describe playback under those conditions. They cannot isolate the effect of the power request.

## Matched images and GPU timing

The original stress grid put 254 of 300 guards outside the legal landing area. On the old build a traveller starting at (−7, −9) went directly to the gate. The updated quay path first turns at (−7, −1.55). This made the original grid unsuitable for comparing equivalent frames. The controlled comparison now takes 300 distinct reachable meadow cells from `bun tools/forest.ts --meadow`. It avoids the initial workers and supply deposits. On Coast, the guards’ positions, health, orders and routes and the workers’ positions and jobs matched at ticks 25, 33, 41 and 49 in an independent simulation on both builds. The separate forest test retains its original forest tiles.

The [270 recorded frames](release/laptop/visual.csv) cover 90 views per variant. A and B agreed on tick, actors, health, worker jobs, stock and age in every pair. The camera matched on all 75 battlefield views. The 15 wardrobe comparisons used each release’s own framing of the updated queens. Art and interface changes were visible between versions.

B and C matched on all 90 sets of actor positions, cameras and WebGL canvas pixel values. Across repeated runs, every canvas matched the first capture under its own setting too. The full screenshots include browser-rendered panels. In 61 of 90 comparisons their PNGs were identical. Decoding the other 29 to 8-bit RGB showed a maximum difference of one level on any channel and at most 1,132 of 921,600 pixels in any frame. Differences clustered around the edges of the resource strip and command bar. Even B compared with B had only 65 full PNGs identical to the first run, counting the first 30 themselves.

| Build | Reflection CPU / GPU ms | Shadow CPU / GPU ms | Main view CPU / GPU ms |
| --- | --- | --- | --- |
| A | 1.75 / 6.33 | 0.50 / 5.18 | 2.00 / 11.42 |
| B | 2.60 / 6.84 | 0.85 / 5.33 | 2.20 / 14.03 |
| C | 2.20 / 6.39 | 0.60 / 5.18 | 1.85 / 12.23 |

In each detailed run, the same pass timer also profiles three extra fixed-clock scenes after all image captures. These start separately at the harbour, with the 300-guard forest march and with 60 troops on each side. Each advances 24 callbacks before the 16 measured callbacks. Record initial tick, camera, span and troop counts for each scene. The timer query instrumentation is absent during the frame-rate trials.

The [per-run samples](release/laptop/passes.csv) give the viewport, sample count, draw calls, triangles and timings. Each displayed time is the median of three run medians. Each build had 24 timed reflection passes and 48 each for shadows and the main view. The camera moved slightly on every frame of this separate crowd test. Submission on the CPU and execution on the GPU overlap. The original build used different artwork. Only B and C isolate the context preference.

## Repeated battles and CPU samples on the Library update

This memory comparison uses 1e8a294 for A and cf7fddd for B. The latter includes the larger-text Library and resource bar fixes. The browser comparison uses its usual font sizes.

The [20 repeated battles per build](release/laptop/rounds.csv) start from the same saved Coast game at span 28. Each skirmish creates 40 guards and 20 archers per side. Advance the fixed clock for 28 callbacks, record the survivors, clear both forces, advance another 42 callbacks, then request a garbage collection in the isolated test tab. Each round adds 70 simulation ticks. Survivor counts vary with combat changes. The runs measure resource use across repeated encounters.

| Build | Retained JS after rounds 1 / 5 / 10 / 15 / 20, decimal MB | Change from round 1 | Renderer counts after clearing |
| --- | --- | --- | --- |
| 1e8a294 | 29.32 / 30.27 / 30.65 / 30.81 / 31.03 | +1.71 MB | The earlier build does not report texture or geometry counts. |
| cf7fddd | 34.53 / 35.46 / 35.84 / 36.04 / 36.27 | +1.73 MB | 64 textures throughout. 250 geometries after round one, 251 after round two, 252 from round seven onwards. |

Both runs ended on tick 1,401. The newer game held about 5.2 MB more after the first and last rounds. Most of the growth happened in the first five rounds. A steady count of renderer objects alone cannot establish that the game's memory use stays bounded.

Two additional 12-second CPU profiles on cf7fddd used the same saved opening and the original Attack-move setting. In the harbour the page used 3.18 seconds of task time over 721 frames at 60 fps. In the forest with 300 fighters it used 2.63 seconds over 233 frames at 19.4 fps. The V8 sampler classified 74% and 77% of elapsed time respectively as idle. Updating world matrices accounted for about 380 ms and 209 ms of direct samples. The forest spacing check in `src/sim/battle.ts` accounted for 129 ms. The latter changes positions in a stable order and the collision index tried in the earlier release was slower. These profiles give no reason to change formation or combat rules. Idle time in the JavaScript profile does not measure work in the GPU process.

To repeat the memory test, run the first command once per build. Use separate output paths. The optional profile step creates a local build with source maps and records V8 samples in the selected directory. Keep maps and profiles local.

```sh
MATCH_OPENINGS="$RESULTS/openings.json" MATCH_STANCE=1 QUALITY=medium REPEAT=20 \
  TIMING_ONLY=1 VISUAL_ONLY=1 node tools/performance.mjs "$CANDIDATE" "$RESULTS/rounds-current"
bunx vite build --sourcemap hidden --outDir "$RESULTS/symbols"
MATCH_OPENINGS="$RESULTS/openings.json" MATCH_STANCE=1 QUALITY=medium PROFILE=1 \
  TIMING_ONLY=1 SCENES=harbour,forest300 SAMPLE_MS=12000 \
  node tools/performance.mjs "$RESULTS/symbols" "$RESULTS/profiles"
```

## Repeated scenes on the Library release

The second series used 1e8a294 for A and bd8a7d8 for B and C. The Mac stayed on AC with a full battery. No thermal or performance warning had been recorded when the series started. Each sample lasted 15 seconds after warm-up. The other browser suites on this project were stopped. Load ranged from 1.69 to 6.61. Differences from the earlier table reflect both the system load and the later build.

All [36 active samples](release/laptop/quiet-scenes.csv) completed, each advancing 299 to 302 simulation ticks. The table gives the median FPS and median 95th / 99th percentile intervals in ms over three trials. The last column shows the longest interval measured across all three B trials.

| Scene | A | B | C | Longest in B, ms |
| --- | --- | --- | --- | --- |
| Harbour | 60.0 · 16.8 / 16.8 | 60.0 · 16.8 / 16.8 | 60.0 · 16.7 / 16.8 | 16.8 |
| Forest | 18.1 · 66.7 / 83.3 | 18.1 · 66.7 / 83.4 | 17.4 · 66.8 / 83.4 | 183.3 |
| Skirmish | 59.5 · 16.8 / 16.8 | 60.0 · 16.7 / 16.8 | 59.9 · 16.7 / 16.8 | 33.3 |
| Repeated zoom | 60.0 · 16.7 / 16.8 | 60.0 · 16.7 / 16.8 | 59.9 · 16.7 / 16.8 | 16.8 |

No animation interval reached half a second. Only the B forest scene exceeded 50 ms among the four B scenes. The counts above 50 ms across the three forest trials were 356 for A, 360 for B and 363 for C. The B forest rate ranged from 17.7 to 19.2 fps and C from 16.8 to 21.2 fps. This is a visible limit on very large armies. Using the browser default for the graphics power preference did not reliably remove it. The separate skirmish starts with 60 troops on each side, within the normal housing limits.

Median task time over 15 seconds in the B harbour, forest, skirmish and zoom samples was 3.58, 3.31, 5.00 and 4.53 seconds respectively. The corresponding retained JavaScript heap after an explicit collection was 28.5, 31.5, 34.2 and 28.2 MB. These measurements exclude the separate graphics process.

The [18 startup records](release/laptop/quiet-launch.csv) give first / repeat readiness medians of 2.57 / 2.47 seconds for A, 2.67 / 2.34 for B and 1.81 / 1.71 for C. The first-launch ranges overlap. B submitted 130 shaders and linked 65 programs, with the longest observed call to `getProgramInfoLog` taking 101 ms. Its longest animation interval during the first second after readiness was 73.9 ms. These measurements used a local server, so public asset download times can differ.

## Crossing the whole forest

The [nine full marches](release/laptop/quiet-crossing.csv) used the same six saved openings. The harness gave five groups of sixty full-health guards a crossing order. It tracked the moving group at a span of 68, beyond the player camera limit of 34, so every survivor stayed in frame. A selected group at the usual playing zoom of 28 shows many more health bars. These workloads measure different costs.

| Crossing | Median FPS | Range | Median 99th percentile, ms | Longest frame, ms |
| --- | --- | --- | --- | --- |
| A | 51.7 | 49.0–53.9 | 33.4 | 100.1 |
| B | 53.3 | 44.3–58.2 | 33.4 | 116.7 |
| C | 55.8 | 48.4–56.5 | 33.4 | 150.0 |

All 300 arrived in eight runs. Trial B3 recorded one kill and one loss at the far side. All 299 survivors finished the crossing. No interval reached 500 ms. Keep losses in the record so that a casualty cannot pass as a completed route or a rendering omission.

## Where a reflection can still matter

An inland camera target can still have sea at the edge of the frame. A local geometry check sampled the ground on the same half-unit grid as the landscape meshes. It compared 100 points along a forest crossing, at spans 14, 21.5, 28 and 34, on all nine maps for seeds 0 and 981. It excluded the cutout around the home harbour. Requiring coverage of the full view and room for height differences ruled out the shortcut at spans 28 and 34. Even a looser check against just the flat sea plane on the Canopy left no qualifying positions at span 34 on the seed 981 route. A different map or a closer camera can have more dry frames. Keep the existing reflection cadence. A centre-point check risks a visible change near the bank, and no energy saving has been measured for a safe replacement.

## Fixed-tick checks on 5eaa085 and 4d8e508

All 52 Fae guards crossed the midpoint on every one of the 120 marches. Atlantis held 4,020 grain, 3,500 timber and 1,125 ore by tick 36,000. Grain reached 4,400 after the workers used the first 3,000 units. The second harvest brought timber to 6,000. Ore reached 1,655 by tick 72,000. In both tests the saved stock, remaining deposits, workers and army matched on reload and again after 100 ticks. The comparison uses JSON values so that fields with no value are omitted on both sides.

Repeating on 4d8e508 returned the same stock and troop totals at each of the six reporting points in both tests. The 120 Fae marches again brought every guard across. The repeat compared the entire serialised simulation at tick 72,000 and again at 72,100. Both uninterrupted games and their restored copies matched in every saved field. The initial runs compared the four resource and unit groups listed above.

### Rechecking the two games on 9204ae4

The 72,000-tick simulation checks completed again and matched all six recorded checkpoints per game. The Fae had 52 troops throughout. Atlantis finished with 4,400 grain, 6,000 timber and 1,655 ore. Both games survived a save and the next 100 ticks. In a separate Chrome rehearsal the 35-second forest sample kept all 52 troops visible and restored the exact state at tick 744. The 124-second economy sample restored at tick 2,505. No interval reached 500 ms. The AC meter was unavailable on battery in this short Atlantis rehearsal and supplied no power figure.

## Optional AC measurements on the test Mac

```sh
node tools/paired-laptops.mjs "$EARLIER" "$CANDIDATE" "$RESULTS" power
python3 tools/laptop-summary.py "$RESULTS" power
```

This separate developer test uses the same nine runs as idle. It warms each scene through the next system meter update and samples through at least 50 readings, ending at the next complete update. On a compatible Mac with a full battery, you can also add `as-shipped --mac-ac` after the duration of a long game. Long games keep their 30-second windows. At each boundary the Mac test also samples the resident size in MiB of the largest renderer and the GPU process in the isolated Chrome instance. The two processes can share memory. Leave the measurements separate. Each is a sampled peak and can miss brief allocations between windows. The meter uses changes between the first and last observed counter updates inside the match.

The command reads the power dictionary via `ioreg` and `plutil`. The shipped game has no access to the meter. The Mac reports whole-system load in milliwatts. The [IOKit measurement notes](https://deallocatedobjects.com/posts/reading-mac-battery-health-from-iokit) describe how to check the scale against the adapter. The test compares voltage times current with input power at each boundary, then divides the change in accumulated load by the change in sample count and by 1,000. It checks the resulting watts against the input-power counter. Watt-hours per minute equal watts divided by 60. The two counters describe the same computer, so their agreement cannot calibrate the sensor.

The AC helper rejects a charging or discharging battery, an absent reading, a reset counter or a difference over 5%. An invalid reading ends the power comparison. It leaves a long game running with the power estimate omitted. The samples include background work and the measurement process. Compare the ranges across repeated runs. A lower headless AC reading on this machine cannot establish a saving on battery or on another laptop.

## Unplugged power checks

Create a separate results directory with a copy of the same six saved openings. Choose the stage to measure. Omit the final word to measure all five stages. Keep the same choice for every run in the directory.

```sh
mkdir "$RESULTS/battery"
cp "$RESULTS/openings.json" "$RESULTS/battery/"
node tools/paired-laptops.mjs "$EARLIER" "$CANDIDATE" "$RESULTS/battery" power --battery pause
python3 tools/laptop-summary.py "$RESULTS/battery" power
```

This developer option reads whole-Mac counters only on request. The game has no power meter. Use `menu`, `harbour`, `pause`, `options` or `resumed` to hold just that stage long enough for energy readings. Other stages keep their eight-second samples. The program waits for the next update, starts a measurement and waits through at least 50 readings. On this Mac an ordinary update spanned 57 readings in about a minute. Shorter updates occurred too. For a long game the optional flag is `as-shipped --mac-battery` after the duration. Like the AC flag, this also measures resident memory.

The battery estimate compares two quantities over the same interval. Divide the increase in accumulated system load by its sample count and by 1,000. Do the same for the magnitude of the discharge, recorded with a minus sign. Compare the resulting watts. The helper requires matching counts, no external input, a continuous clock and a difference below 5%. An unplugged power comparison stops below 30% charge. The CSV records charge at both ends and estimates whole-computer watt-hours per minute. Neither counter isolates the game.

I rejected an early method that compared the reported load with a separate voltage and current reading. One check agreed, then the next failed the 5% limit. The current can refresh at a different instant. Short changes in estimated remaining capacity were inconsistent too. Neither method contributes to these results. The two accumulated counters agreed in a 57-reading interval and a shorter nine-reading interval. The latter is too short for a comparison. These checks test consistency on this Mac and do not establish meter calibration.

### One minute on pause on battery

The [nine runs](release/laptop/battery-power.csv) used the same harbour save on 1e8a294 (A), df14afb as shipped (B) and df14afb with the default graphics preference (C). Medium quality, Low Power Mode on battery, Chrome 159 and automatic brightness stayed in place. The Mac reported 66–59% charge across pause samples. Each pause covered 57–60 meter samples over 59.76–64.17 seconds. The accumulated system and discharge means agreed to the recorded precision. The other four stages each lasted about eight seconds and have no power readings. The [54 clicks](release/laptop/battery-power-clicks.csv) all selected the requested workers.

| Build | Median animation callbacks while paused | Median browser task time, ms | Whole-Mac watts, three runs | Median W |
| --- | ---: | ---: | --- | ---: |
| A | 3,596 | 770.9 | 4.699, 3.452, 3.342 | 3.452 |
| B | 0 | 12.1 | 4.859, 3.253, 4.064 | 4.064 |
| C | 0 | 16.9 | 5.485, 3.246, 5.013 | 5.013 |

A3 and B3 each lost their first browser session. Only complete reruns count. B3 and C3 ran after a restart. The one-minute system load ranged from 1.96 to 3.69 during the nine pauses. Resume took 64–117 ms. The page almost stopped doing work. The ranges of whole-computer power overlap, and the direction changed between pairs. These samples do not establish longer battery life. The machine was available for normal use throughout.

### Interrupted active sessions

An earlier unplugged trial of 89b0776 completed four of nine runs. The first 300-unit forest samples gave 19.5 fps on 1e8a294, then 56.1 fps on the shipped 89b0776 and 59.7 fps with the default graphics preference. In the next default-preference sample, the one-minute system load rose to 61.87. That forest run gave 27.2 fps and a 466.6 ms gap. The next navigation exceeded its 30-second limit. I kept the partial series separate and switched to a single low-priority test process. No conclusions about power or repeatability rely on those four samples.

### Active harbour on battery

The Mac was at 57% when the 9204ae4 session started. The meter warms up through its first update. In the [four completed samples](release/laptop/harbour-battery.csv), each game ran from the same saved opening on Medium at span 28 with its music active. The 99th percentile interval was 16.8 ms in each case. All 24 worker clicks registered. The four measured windows covered charge levels from 56% to 52%.

| Run | Seconds | Counter readings | Whole-Mac W | One-minute system load |
| --- | ---: | ---: | ---: | ---: |
| A1 | 60.63 | 57 | 9.344 | 2.56 |
| B1 | 105.41 | 100 | 10.145 | 8.53 |
| C1 | 60.15 | 57 | 8.369 | 5.73 |
| C2 | 55.05 | 53 | 11.342 | 4.23 |

The battery runner rejected B2 when the charger reconnected. These four of nine runs have different durations and different loads. They do not establish an energy saving or a battery-life estimate. The next comparison ran on AC with charging in progress. Both power modes had Low Power Mode off at the start. Automatic brightness was enabled. The output level was 38.

## Active scenes on 9204ae4

The [36 timed samples](release/laptop/current-scenes.csv) started on AC with charging in progress. This is the first run on the gameplay release. The table gives median FPS, then median p95 and p99 frame intervals in milliseconds across the three trials of each variant. The complete results include the slower third trial.

| Scene | A | B | C |
| --- | ---: | ---: | ---: |
| Harbour | 60.0 · 16.7 / 16.8 | 59.9 · 16.7 / 16.8 | 60.0 · 16.8 / 16.8 |
| Forest, 300 troops | 18.3 · 66.8 / 116.6 | 41.6 · 33.4 / 66.6 | 43.6 · 33.4 / 50.0 |
| Skirmish | 53.5 · 33.3 / 50.0 | 50.4 · 33.4 / 50.1 | 52.7 · 33.4 / 50.0 |
| Zoom | 54.0 · 33.3 / 33.4 | 59.7 · 16.8 / 16.8 | 60.0 · 16.7 / 16.8 |

System load varied from 3.25 to 19.05. All seven intervals of 500 ms or longer came during the third forest trial of each variant. A3 took 206 ticks in 15 seconds, with five such gaps and a worst interval of 866.7 ms. B3 took 284 ticks with a 500 ms gap. C3 took 281 ticks with a 600 ms gap. The skirmish also fell to 15.1–15.6 FPS across the builds. The Mac reported elevated memory pressure during these runs. Load, memory pressure and possible competing work limit what this measurement can establish about the renderer.

The [18 startup records](release/laptop/current-launch.csv) give first and repeat readiness medians of 3.46 / 2.78 s for A, 3.24 / 2.66 s for B and 2.71 / 2.34 s for C. The slowest initial launch took 6.53 s. The longest single shader call was a program log query at 287 ms. None of the three variants had a 500 ms gap in the first two passes through the four active scenes.

## Physical device record

For each laptop and unplugged pair, record the browser build, OS, graphics mode, brightness, refresh rate, volume, initial and final charge, power mode, elapsed minutes, background load and thermal warnings. Use an energy reading with units from the same measuring tool for both runs. Record average watts or watt-hours divided by elapsed minutes. Repeat at least three pairs per workload. Keep Mac and IdeaPad numbers separate. Only accept a change with a repeatable saving outside the range of normal variation and comparable images, sound, orders and responsiveness. Use the [input checks](BETA_TEST.md#checks-with-the-person-holding-the-laptop) with the actual trackpad.
