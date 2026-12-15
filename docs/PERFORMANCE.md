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

The two report.json files should differ. Compare the four other JSON files and PNGs on the same machine and browser. The runner replaces the build label, seeds cosmetic randomness and advances eight 50 ms frames per view for these reference captures only. The JSON files include camera, simulation and rendering observations. Run `bun run test` for the ten-minute deterministic replays and effect buffer regression.

The timing run uses real animation frames at 1280 × 720, a fresh browser context, the default graphics profile and an ephemeral loopback port. Cold and warm times in milliseconds include the wait for the game's ready marker. The second navigation reuses the context. Browser and OS caches can vary. The asset inventory counts built bytes, including files a match may never request.

The four ordinary views are followed by a synthetic stress test. It adds 300 guards in a grid near the harbour and issues a normal group march towards (39, -6). This bypasses recruitment and population limits. It does not certify the full forest crossing target. No player saves are loaded.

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
