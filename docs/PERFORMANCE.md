# Slayer… I Barely Know Her! · Performance checks

## 30 December 2026 · Phase 5 results

The [peaceful control](LAPTOP_REHEARSAL.md#peaceful-crossing) finished all nine crossings without combat after moving the destinations clear of the rival workforce. The shipping configuration reached 46.73 FPS at the median, below the 60 FPS goal. Repeat under quiet conditions before comparing speed. [Camera and pass checks](LAPTOP_REHEARSAL.md#matched-views-on-6ef608f) found identical game pixels for both graphics hints on the current game. Both [browser hours](LAPTOP_REHEARSAL.md#browser-hours-on-6ef608f) passed activity and reload checks. Trackpad, battery and thermal observations remain open.

## 29 December 2026 · Phase 5 on the Mac

The [current measurements](LAPTOP_REHEARSAL.md#comparison-on-29-december-2026) use Chrome 159 on AC at 1280 × 720 with Medium graphics on the same Mac. All 108 worker selections succeeded and the game made zero animation callbacks while paused and in Options. The [36 active samples](LAPTOP_REHEARSAL.md#active-scenes-on-6ef608f) and [63 formation samples](LAPTOP_REHEARSAL.md#seven-forest-formations) had no gaps of half a second. Individual runs were slower than the medians, including 50.48 fps at 64 guards on the current game. The cold local launch took another 91 ms at the median. Compare the [whole-formation crossing](LAPTOP_REHEARSAL.md#contested-crossing-on-6ef608f) separately. These trials cannot establish unplugged endurance, a target for High graphics or a sustained frame rate in player matches.

## 28 December 2026 · Public beta on the Mac

The [laptop test record](LAPTOP_REHEARSAL.md) covers the original 1e8a294 build and 86491f2, including the revised courts and private save controls. The following test and documentation release, 6866fdd, left the runtime unchanged. See [the release checks](RELEASE_REHEARSAL.md) for supported browsers, graphics recovery and older saves.

Across the default and controlled camera comparisons, Chrome delivered all 108 worker selections. The updated pause loop requested zero animation callbacks in every measured pause and Options window. The music clock kept running. The [nine battery pause trials](LAPTOP_REHEARSAL.md#one-minute-on-pause-on-battery) confirm lower browser work while paused. Whole-machine power ranges overlap. The active harbour series stopped after four of nine measurements. Battery life remains unverified.

On 9204ae4 the [36 active samples](LAPTOP_REHEARSAL.md#active-scenes-on-9204ae4) included seven long frames during the final forest runs on a shared machine. Repeat under quiet conditions before drawing conclusions. Both [fixed-tick games](LAPTOP_REHEARSAL.md#rechecking-the-two-games-on-9204ae4) passed. Their full hour-long browser counterparts are pending.

Use the current matched-save procedure for build comparisons. Earlier march reports used a synthetic grid extending inland from the jetty, with most of the starting positions outside valid routes. The controlled comparison places all 300 guards on verified meadow cells. The separate forest start uses the original walkable regional tiles.

## 18 December 2026 · Strategic zoom

Match 1797617258289 paired build 801a1b8 with seed 558068, Fae versus Vikings on Coast. It ended on Medium. Its export lacks the orders to reproduce the 59-minute victory. The 17-court working tree is based on 43f2b10 and has new shorelines. Tested local production builds there with Atlantis and separately on an isolated copy of 801a1b8 with Fae. The isolated copy used the game code and the relevant UI atlases with audio disabled.

Chrome ran High at 2393 × 1298. The synthetic patrol added 40 guards and 12 archers. Each run sampled 150 frame intervals at span 32 after warm-up, ending at tick 279. The order was changed, original, original, changed. Workload columns average all sampled frames, including intermittent reflection draws.

| Court | Original FPS | Changed FPS | Original p95 ms | Changed p95 ms | Calls | Triangles |
| --- | --- | --- | --- | --- | --- | --- |
| Fae | 37.2 / 37.0 | 37.3 / 41.1 | 33.4 / 33.4 | 33.4 / 33.4 | 433 → 360 | 2,676,289 → 2,018,479 |
| Atlantis | 32.1 / 31.8 | 36.1 / 34.0 | 33.4 / 49.9 | 33.4 / 33.4 | 436 → 362 | 2,493,614 → 1,916,423 |

Local evidence in `output/tuning` includes `fae.json`, `repeat.json`, `comparison.json`, `fae.jpg`, `sheet.jpg` and `grey.jpg`. The latter comparison covered home, 52 troops, wide and close views. At spans 28 and 12 draw counts and triangle counts matched. After returning from wide, the close-up mean absolute channel difference was under 0.001 on a 0–255 scale. At wide zoom, finer ground texture changes and equipment silhouettes remain distinguishable. An earlier all-distance rock batch increased triangles close up and was discarded.

The shared machine was under variable load. One earlier four-scene pass recorded a drop from 35.1 to 26.4 FPS at wide zoom. Use the paired repeats as an indication of performance, with geometry counts the more consistent result. Loading includes world shader compilation and the two guard rigs. The export cannot establish the cause of the six early freezes. Measure another long session before claiming they are resolved.

The standard 1280 × 720 High smoke check used the 17-court tree, Vikings on both sides, seed 0. See `output/tuning/stress-base` and `stress-final`. Cold load rose from 2.86 to 3.94 seconds, warm load from 2.68 to 3.13 seconds. The three-second harbour sample measured 59.7 → 60.0 FPS, forest march 13.8 → 20.0 and battle 44.9 → 49.3. The 300-unit march still took 66.8 ms at p95. These live scenes sampled different final ticks. Longer runs on an idle machine are needed to separate changes from timing variation.

## 17 December 2026 · Mounted troops and depth sampling

Tested local production builds on the same Apple A18 Pro Mac with 8 GB RAM and Chrome 159 using ANGLE Metal. High settings stayed fixed. The renderer retains the source vertex indices, including separate normals at seams. Each regiment draws matching mounts in groups with independent transforms for the body and four legs. The final shading pass compiles the loop length for the selected quality level. It still uses 16, 8 or 4 samples. Shadow resolution, reflections, models, animation and antialiasing are unchanged.

The Persia test used seed 680489, France, the Monsoon Gardens and the playlog's 2393 × 1298 resolution. It started a fresh match and added 80 mounted guards and 24 archers near the queen. This is a synthetic workload. The playlog lacks the orders to reconstruct the original match. Each scene used 180 browser frame intervals after warm-up with a fixed 50 ms game clock step per frame. The order was new, original, original, new. P95 measures the browser frame interval. Workload counts are from the last frame at the same tick.

| Scene | Original FPS | New FPS | Original p95 ms | New p95 ms | Draw calls | Triangles |
| --- | --- | --- | --- | --- | --- | --- |
| Town | 36.9 / 38.2 | 41.5 / 39.6 | 33.4 / 33.4 | 33.4 / 33.4 | 488 → 488 | 2,132,289 |
| 104 troops | 32.3 / 31.8 | 36.0 / 34.2 | 33.4 / 50.0 | 33.4 / 33.4 | 1,789 → 619 | 2,945,845 |

Two runs per build give an indication of performance on this Mac. The 65% reduction in army draw calls yielded a much smaller 9.5% increase in mean FPS. Other hardware and long matches remain untested. Local evidence is in `output/render17`. Run `node output/render17/compare-lens.mjs lens base base lens` against the saved builds to reproduce `lens-match.json`.

### Other scenes and image checks

The standard 1280 × 720 High tests ran on the new build then the original, with 5.5 seconds per scene after warm-up. These live scenes can end at slightly different ticks. The recorded workload is the final frame, including any reflection update. See `release/report.json` and `repeat/report.json` under the same evidence directory.

| Scene | FPS before → after | p95 ms before → after | Calls before → after | Triangles before → after |
| --- | --- | --- | --- | --- |
| Harbour | 60.0 → 60.0 | 16.7 → 16.7 | 316 → 316 | 1,655,683 → 1,655,683 |
| 300 marching in harbour | 51.7 → 54.0 | 33.4 → 33.3 | 675 → 675 | 4,934,199 → 4,934,199 |
| 300 in forest | 23.6 → 24.1 | 50.1 → 50.1 | 532 → 527 | 4,372,009 → 4,367,169 |
| 120 in battle | 54.9 → 51.1 | 33.3 → 33.4 | 807 → 768 | 2,841,701 → 2,841,619 |

Two further battle pairs in reverse order gave 46.8 / 48.6 FPS before and 50.0 / 50.0 after, with p95 of 50.0 / 33.4 ms before and 33.4 / 33.4 ms after. See `battle.json`. Across all three runs the means were 50.1 and 50.4 FPS. No consistent battle gain. Forest performance remains well below 60 FPS.

Side-by-side captures show the previous build on the left. Reviewed `persia.png`, `coasts.png`, `wardrobe.png`, `seeded-cavalry.png` and their greyscale versions. Compared 15 fixed-clock pairs covering normal play, zoom, selected riders, falls, two maps with 300 troops, portraits and all four Persian outfits. The six coast and delta snapshots matched exactly in state with up to three pixels differing by one colour level. The Persian army differed at 103 of 3,106,114 pixels with no visible detail loss. The first fall capture had different random dust. Reseeding the effect immediately before removal in the test harness left a maximum one-level difference in that frame. Moving and wide views retained small edge differences. State and triangles matched after excluding draw counts.

## Phase B · 16 December 2026

### Run on the Mac

Use a checkout with dependencies installed, Bun, Node and local Chrome. Connect power, record the power mode and close other GPU-heavy programs. Run `bun run benchmark` in the repository root. This works from PowerShell or a Mac terminal. The command builds the game and launches a fresh Chrome context against a local preview. It writes `test-results/performance/report.json`, six PNGs and matching state snapshots. Copy the results out before another Playwright run. Never compare a live, battery-powered game with a different browser or resolution as a matched pair.

For an isolated build pair, keep both production directories and use `node tools/performance.mjs <build> <output> --full` in alternating order. The report includes CPU, RAM, OS version, GPU, browser, viewport, graphics setting, downloaded menu scripts, time to game readiness, frame distribution, simulation ticks, visibility, triangle count and JavaScript heap before and after forced collection. A cold load clears the HTTP cache. Shader caches and process startup are outside that definition.

- The ordinary views use seed 0, Vikings, coast and 1280 × 720 on High. The harbour grid uses 300 healthy guards. The original forest view tracks 300 selected, injured guards with health overlays. Their four-file column stretches across the map, so the number on screen changes. The battle fields two groups of 40 guards and 20 archers. These synthetic tests bypass population and recruitment.
- The separate full crossing sends five groups of 60 abreast from distinct walkable forest tiles. The benchmark camera follows their bounds at a height of 68, beyond the player zoom limit of 34. This is a stress test. It checks projected centres every sampled frame, including the first order, until movement stops or the time limit expires. Check that the minimum and the number beyond x = 95 both equal 300 and none are moving. Visibility does not test occlusion by trees, buildings or other units.
- `bun tools/march-profile.ts` runs the simulation alone. Compare the three digests for 1,200 ticks of orders and state sampled once per second. `bun tools/pose-profile.ts` isolates 300 animated rigs and instance matrices in Bun without submitting to a GPU.
- Optional environment variables include `QUALITY=medium`, `PROFILE=1` for V8 traces, `PASSES=1` for WebGL timer queries in the fixed-clock march, `REVIEW=1` for four courts and zoom changes, and `REPEAT=5` for repeated combat in one match. A missing or disjoint GPU timer produces null. CPU submission measures first draw through viewport change, including driver waits. The final main pass includes compositing. Do not add CPU and GPU intervals together.
- `SCENES=harbour,forest300,battle,crossing` filters timed samples. `TIMING_ONLY=1` skips the visual run and `VISUAL_ONLY=1` skips the timed scenes. The default without `--full` is a short three-second smoke check. For a full repeated pair, allow several minutes per build.

### What changed

The menu loads without Three.js. Entering a game loads the renderer, shared 3D core and game module. The loading crest remains visible during the import. The route finder reuses stamped buffers and preserves neighbour order. Selection and formation lookups use sets. The renderer batches contact shadows and removes obsolete hit timestamps. With at least 90 nearby eligible troops and view height 19 or more, the renderer samples the same costume and equipment shapes less densely. Below 65 troops or height 17 it restores full geometry. Both levels share animation, materials, effects and instance buffers. All quality presets keep their original shadow maps, water updates and antialiasing. No save keys changed.

### Mac measurements

Two pairs in opposite order on Mac17,5, Apple A18 Pro, 8 GB, mains power, macOS 26.4.1, Chrome 159.0.8154.59 with ANGLE Metal. The saved 06c0534 build and the saved Phase B build ran separately on High. Normal scenes ran for 15 seconds after warm-up. The crossing ran to completion. The table shows both observed averages, followed by the two observed 95th percentile frame times. Results vary with load.

| Scene | Previous FPS | Phase B FPS | Previous p95 ms | Phase B p95 ms |
| --- | --- | --- | --- | --- |
| Harbour | 59.3 / 59.9 | 60 / 60 | 16.8 / 16.7 | 16.8 / 16.7 |
| Battle with 120 troops | 51.9 / 50.2 | 59.8 / 51.8 | 33.4 / 33.4 | 16.8 / 33.4 |
| Forest tracking | 23.0 / 21.0 | 32.6 / 26.8 | 66.7 / 83.3 | 50.0 / 50.1 |
| Full crossing | 17.9 / 15.6 | 26.5 / 26.9 | 100 / 100.1 | 50.1 / 50.1 |

All 300 centres stayed in frame throughout the full crossing, and all 300 finished beyond x = 95. Tracking began with 197–200 centres visible and ended with 126–127. The harbour grid averaged 46.1 → 56.7 FPS in the first pair as the army moved out of frame. The overview, portrait and return held 60. The 60 FPS forest goal remains open. No IdeaPad was connected.

The menu downloaded 113,190 bytes of JavaScript, down from 400,037. Cold match readiness varied from 1.54 to 2.55 seconds with Phase B and 2.09 to 2.16 seconds previously. The menu transfer saving is reliable. A faster cold match launch needs more evidence. Five short battles in one match grew the post-collection JavaScript heap from 28.27 to 29.14 MB, compared with 28.15 to 28.89 MB previously. The second geometry level has a cost. There is no demonstrated overall heap reduction or long-session leak verdict.

For 16 fixed-clock frames with a small camera movement, median GPU times for reflection, shadows and the main view including compositing fell from 35.0 / 12.2 / 35.6 ms to 13.9 / 7.1 / 22.6 ms. CPU submission medians were 2.7 / 0.4 / 2.8 ms and 2.3 / 0.4 / 2.6 ms. These are instrumented march frames, separate from normal FPS. Posing 300 guards took about 0.4 ms in Bun at either density. The first forest simulation step fell from 40.9 to 31.7 ms. All three replay digests matched, including the existing 76 troops still moving in the village sample after 60 seconds.

Local evidence lives under `output/phaseB/`. The paired directories are `pairedbase1`, `pairedfinal0`, `pairedhigh2` and `pairedhigh3`. In `courts.png`, `zoom.png` and `battle.png` the saved release is on the left. The court rows show Viking, Egyptian, Japanese and Mexicana troops. Dense formations have more angular helmets and ornaments. The silhouettes and team colours remain distinct, and the close view restores curved surfaces. All 30 fixed-clock state snapshots matched apart from render counts.

Low reached 33.3 FPS tracking and 51.4 FPS crossing. Medium recorded 10.1 and 19.0 FPS tracking with only 216 and 282 ticks, and 22.2 and 21.9 FPS crossing. Both Medium runs were slow even during loading. Other work was active on the Mac. Repeat under controlled load before changing defaults.

## Historical handoff after Phase 4

**Benchmark baseline from 15 December 2026.** The goal is 300 units crossing a forest at 60 FPS on a modest laptop. The latest synthetic forest march averaged 3.62 FPS on the test host. A full crossing on target hardware is still unverified.

Use [paired diagnostic exports](DIAGNOSTICS.md#match-the-two-exports). Separate first-frame stalls, steady play and large battles. The 8.385-second startup capture in the [playtest review](PLAYTEST-2026-12-15.md) cannot measure the Japanese duel. Report test conditions and frame-time distributions. Treat a draw-call reduction as a workload measurement, never as proof of the FPS target.

### Shipped and verified

* **Phases 1–3 (`87c38c9`)** deferred optional scene preparation, shared ship geometry and effect textures, reused particle slots and limited buffer uploads to active effects. Lossless portrait conversion saved 977,930 bytes. Ordinary views showed little change in FPS.
* **Phase 4 (`b093ea9`)** grouped guards, archers, berserkers, chariots and selection rings into batches of 64. Each soldier keeps its own pose. Combat effects are created on demand. Terrain searches skip distant rows and routes reuse meadow connectivity until obstacles change. The same coast frame needed 71% fewer draw calls with unchanged triangle count.
* **Release checks** passed type checking, lint, production build, 93 automated tests and 15 Chrome scenarios. Army states matched over 200 ticks per layout. Six screenshots matched exactly. The separate selection comparison is detailed below. GitHub Pages served the expected revision and Chrome rendered the game without page errors.

### If work resumes, in order of risk

1. **Measure first.** Record the laptop, power mode, browser, resolution and graphics profile. Repeat the benchmark below with `SAMPLE_MS=15000` in alternating build order. Add a full forest crossing that keeps all 300 units in view. Record visible counts, simulation ticks, median and 95th percentile frame times. At 60 FPS each frame has about 16.7 ms. Include a quiet view to separate the base scene cost from the army.
2. **Find the expensive work.** Measure simulation, pose updates and draw submission on the CPU. Time the main view, shadows and reflections separately on the GPU. Check memory after repeated battles. Triangle and draw counts alone cannot identify the limiting step.
3. **Test one change at a time.** If rendering dominates, try skipping geometry proven invisible to each camera. An offscreen soldier can still cast a visible shadow or appear in water. If CPU animation dominates, test skipping pose updates only when every pass excludes the unit. Restore its current pose before the next visible frame.
4. **Treat detail changes as higher risk.** Reduced meshes, shadow resolution, reflection frequency or texture quality could alter the image. Keep the existing quality settings, lighting, music and deterministic 20 Hz simulation. Compare matched frames during zoom, panning, combat and water transitions, replay the same orders and repeat the release checks before shipping.

### Experiments set aside

The collision index prototype ran slower. Splitting static trees added 98 draw calls for roughly 0.2% fewer triangles. The forest camera still included water, so skipping reflections there could change the image. Revisit these ideas only if profiling identifies a specific opportunity.

## Reproduce the benchmark

Run from the repository root with Chrome installed. Save both builds before changing branches or rebuilding. Keep output under the ignored test-results directory and outside the build folders. Playwright's normal test run can clear test-results.

```sh
bun run build --outDir test-results/perf/base
node tools/performance.mjs test-results/perf/base test-results/perf/before
# After the renderer changes
bun run build --outDir test-results/perf/after
node tools/performance.mjs test-results/perf/after test-results/perf/after-run
diff -rq test-results/perf/before test-results/perf/after-run
```

The two report.json files should differ. Compare all six PNGs and their corresponding JSON files on the same machine and browser. Review draw counts separately from simulation state. Batching can change draw counts with identical pixels. The runner replaces the build label, seeds cosmetic randomness and advances eight 50 ms frames per view for these reference captures only. The JSON files include camera, simulation and rendering observations. Run `bun run test` for the ten-minute deterministic replays and effect buffer regression.

The timing run uses real animation frames at 1280 × 720, a fresh browser context, the default graphics profile and an ephemeral loopback port. Cold and warm times in milliseconds include the wait for the game's ready marker. The second navigation reuses the context. Browser and OS caches can vary. The asset inventory counts built bytes, including files a match may never request.

Two synthetic stress tests follow the four ordinary views. Each bypasses recruitment and population limits and issues a normal group march with 300 guards. The harbour grid marches towards (39, -6). The forest run starts a fresh coast map on distinct reachable tiles near (57, -42) from tools/forest.ts, marches towards (113, -58) and centres the camera on the army. These samples cover the start of the march. The fixed-clock screenshots cover the town, portrait and harbour march on both maps. No player saves are loaded.

Each scene settles for 1.2 seconds. Set `SAMPLE_MS=10000` for longer samples. Compare median and 95th percentile frame times in milliseconds across several quiet runs. Calls and triangles are the final frame's workload, which varies with reflection updates. Heap bytes are point samples of used JavaScript memory and may fall after collection. These counters cannot establish GPU time or a leak. Inspect a browser performance trace and retained heap over a long match before drawing those conclusions.

## Asset maintenance

The source portrait stays in docs/art. Regenerate the shipped version with `cwebp -lossless -exact -m 6 docs/art/viking-queen-ages.png -o src/viking-queen-ages.webp`. Compare both decoded RGBA arrays before shipping. The December conversion saved 977,930 bytes. The two files decoded to identical pixels.

## Asset loading and ownership

* Build the selected terrain and active court for the first frame. Keep the shared effects atlas ready for immediate events. CSS requests the portrait sheet when the profile appears. Avoid preloading artwork for hidden controls.
* For optional procedural scenes, use `deferredAsset` in src/render/prepare.ts. Schedule preparation after the first world draw. The inspection room has one synchronous construction path, including browsers without idle callbacks. A pending idle job skips the room if the player already entered it. Idle work uploads the paper texture and compiles the room materials against the same render target used during play. The queen keeps her live rig.
* Own ship templates at the scene level. Clones have their own transforms and share immutable geometry and materials. Retire a lost ship's clone, heading and ring together. Never dispose shared buffers when releasing a clone. Reuse preview meshes with the active segment geometry.
* Share the radial gradient across smoke, particles, glows and shadows. Change colour, blending and opacity on the individual materials. Reuse particle slots in their original order so transparent rendering stays stable.
* Keep audio playback and the simulation independent of asset readiness. New optional network content needs an earlier preparation trigger and a tested failure path before it can enter a visible frame. The current studio is generated locally and needs no extra network request.

## 15 December 2026 measurements

On the shared Apple A18 Pro machine, headless Chrome with Metal, High at 1280 × 720, two six-second samples per build in opposite orders gave these averages. The reference was d604f3c. The harbour and overview both had a median frame interval around 33.3 ms in both builds.

| View | Reference FPS | Phases 1–3 FPS |
| --- | ---: | ---: |
| Harbour | 24.8 | 24.5 |
| Overview | 27.1 | 27.7 |

These short samples show no clear overall FPS change. The known gains are smaller asset transfer, fewer temporary allocations and fewer bytes submitted per active effect. Each quad updates 80 bytes across two attributes after allocation, compared with the previous full 40,960-byte buffer pair. This does not measure total GPU traffic. Measure large battles, reflections and long-session memory separately before changing detail or rendering policy.

## Phase 4 measurements, 15 December 2026

Compared production builds against b744548 on the same host and High profile. Six fixed-clock PNGs matched byte for byte. At matching ticks, the 300-guard coast frame went from 2,419 to 709 draw calls and the delta frame from 2,393 to 683. Triangle counts and the other recorded fields matched. A separate coast capture with all guards selected dropped from 2,719 calls to 714. Six of 921,600 pixels changed by one level in green or blue, with identical simulation state.

| Synthetic march, 15 seconds | Baseline FPS | Phase 4 FPS | Baseline median frame | Phase 4 median frame |
| --- | ---: | ---: | ---: | ---: |
| Harbour | 2.52 | 9.79 | 400 ms | 50 ms |
| Forest | 1.31 | 3.62 | 567 ms | 250 ms |

One pair of timed runs, Phase 4 first. Load fluctuated. A three-second forest sample even went from 2.5 to 1.95 FPS with eight frames each. The 15-second forest samples captured 20 and 55 frames. The armies reach different ticks in real time, so visibility changes over the march. These numbers cannot predict sustained performance with all 300 units onscreen. The 60 FPS target remains open. Profile the main, shadow and reflection passes individually. The forest sample still submits over eight million triangles on some frames.
