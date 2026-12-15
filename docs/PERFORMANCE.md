# Ravenfjord performance checks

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
