# Graphics support and recovery

## Playing

Choose **Options → Graphics → Xbox** for simpler shaders. Xbox keeps the Safe pixel budget and frame target. It replaces physically based lighting with vertex lighting, uses still water and shades explored territory from the same depth and visibility map. Starting in Xbox mode also skips crowd batching and shader precompilation. Turn it on before a match to get all these changes.

Type one of these addresses in Xbox Edge. Save any current game in a named slot first. A fresh launch replaces Continue once the match renders.

```text
https://qoedk.github.io/slayer-i-barely-know-her/?x
https://qoedk.github.io/slayer-i-barely-know-her/?w1
```

Both start Xbox graphics on seed 73. `?x` tries WebGL 2 first. Add one character to make `?x1`, or type `?w1`, to force WebGL 1. Append S and one to six digits to choose another seed, for example `?xS981` or `?w1S981`. The short codes ignore case. `?S981` on its own uses your normal graphics settings. The original long addresses still work.

The short address stays in the bar. Reloading the tab uses its matching checkpoint. A fresh visit to that address starts the test again. Use a named save to keep a particular match. If WebGL 2 fails at startup and the game reloads with `?w1`, it has switched to WebGL 1.

If Edge reports `GL_RENDERER = Disabled` and `getContext returned null`, the game could not get a graphics context. Close the other WebGL tabs, fully quit Edge and reopen it. Try `?x` in a fresh tab. Xbox mode lets the browser choose the graphics processor and tries default context attributes if the first request fails. It cannot turn WebGL on if the browser keeps it disabled.

The Xbox Edge 150 test of 7fa10cb reported failed shader links with empty logs on both APIs. The new screen includes the drawing pass and shader name or material type, the vertex and fragment compile results, link failure, context status and GL error. Photograph both entries if present. A zero GL error can accompany a failed shader link.

Choose **Options → Graphics → Safe** for a 1280 × 720 pixel budget and a 30 FPS target. Safe uses 8-bit colour and skips shadow maps, multisampling, harbour reflections, contact shading and lens blur. It retains fog of war. On a WebGL 1 driver without a working depth texture, the game selects Safe and draws depth into colour in a separate pass. This costs additional draw calls.

Try [Safe with automatic driver selection](https://qoedk.github.io/slayer-i-barely-know-her/?safe&seed=73) or [Safe with WebGL 1](https://qoedk.github.io/slayer-i-barely-know-her/?webgl1&seed=73). Both start a fresh test skirmish. Save any existing match in a named slot before testing. These links leave the saved graphics preference alone.

If WebGL 2 cannot create a context, the game requests WebGL 1 directly. A WebGL 2 renderer construction or shader link failure before the first successful frame triggers one fresh page with the same setup or slot in WebGL 1 Xbox mode. The retry needs session storage. If both attempts fail, photograph the error details including the driver messages. WebGL 1 still needs fragment high precision, instancing, derivatives and 32-bit element indices. The new mode still needs a console retest.

If the renderer stops during play, let the browser restore it. The game freezes, clears held keys and saves a local checkpoint if browser storage is available. If restoration succeeds, a paused game remains paused. If it fails, choose **Reload match**. An unsaved input waiting for its first simulation tick survives automatic restoration but cannot be part of a checkpoint yet. A storage warning means reloading could lose progress. Keep a named backup before long sessions.

If a game file fails to load, **Try again** requests the same setup or slot. **Retry music** reopens the current score without replacing the match or starting a second track. A message naming a missing voice recording identifies the line for the project owner. Please report the name together with the build number.

## Implementation and test record · 27 December 2026

| Area | Preferred | Compatibility |
| --- | --- | --- |
| Driver | Three.js 0.187.0, WebGL 2 | Separate Three.js 0.162.0 renderer loaded on demand, WebGL 1 |
| Colour and depth | Half-float scene colour, depth 24, optional multisampling | RGBA8 scene colour, unsigned short depth, no multisampling |
| Fog and lighting | Single red channel map, derivatives in core | Expanded red channel in an RGBA map, derivative extension in both passes |
| Landscape | Instanced trees, rocks, terrain, animated water and shadows | Same transforms, water and shadows. Repeated non-power-of-two textures can be resampled by the driver |
| Characters | Batched articulated parts | Draw the individual parts when integer draw textures are unavailable |
| Controls and audio | Shared camera, picking, simulation, saves, music and voice | Same |

See the [current renderer](https://threejs.org/docs/pages/WebGLRenderer.html), [depth texture support](https://developer.mozilla.org/en-US/docs/Web/API/WEBGL_depth_texture), [context loss](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/webglcontextlost_event) and [restoration](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/webglcontextrestored_event). The compatibility module probes ANGLE_instanced_arrays, OES_element_index_uint, OES_standard_derivatives and WEBGL_depth_texture, then attaches a colour and depth target and checks completeness. It supplies the older renderer’s unused material callback and deprecated single-range sentinel. The new scene, materials, game data and asset loaders remain shared.

The production bundle under the Pages base path loaded the approximately 120 kB gzipped compatibility module only for WebGL 1. Playwright withholds the WebGL 2 context on the game canvas and checks the native GL version. It also checks a driver without depth textures and a browser with neither context. A forced shader link failure also offers recovery. A thrown reflection pass restores its render target, clipping, shadows and orientation. Restoration redraws even a frozen reflection. An unavailable renderer leaves the previous Continue file intact.

- Chrome on a Mac with 8 GB RAM, 1280×720, Low, Viking coast seed 73. Both contexts drew the harbour, picked worker 4, kept one recruit for 25 grain, saved progress on forced loss and restored in play and in Pause. Checked no doubled order or lost tick. Tested the game's main JS chunk offline through initial preload and import, then retry with the original seed, countries and rules.
- Coast seed 0. Picked a real ship and bomber in a constructed fixture. Compared aircraft, ripples, reflections, selection outlines, fog, smoke, shadows and the Library at spans 16, 28 and 34. Compared Egypt’s hall and the Viking replacement after occupation in colour and greyscale. Kept the same zoom and visible land. Animation and healing advance during screenshots, so exact frames differ. Both renderers repaint after switching to Medium and resizing while paused, then stop drawing again. The local evidence sheets are in output/public27/review/graphics.
- Sound seed 73. A WebGL 1 Viking versus Egypt Medium Duel played from the opening tick through a crown victory and aftermath at the built-in 2× speed. Used a normal march order to the public stand, then X for theft and X to return. No positions, resources or objectives were injected into this duel. Varying the timing revealed that a queued march could cancel a later X in the same tick. The two now follow input order. Tested both orders and Halt.
- The production music tests exercised failure, one retry, mute and resume. A separate transition test kept one loop through play, pause, save/load, forced results and aftermath, then switched between Fae and Japan.

Reproduce with `bun run test:e2e tests/graphics-recovery.spec.ts tests/music.spec.ts --workers=1`. Record other browsers, older physical GPUs and laptop battery measurements separately. A short GL test cannot establish battery savings or performance on another computer.

## Production browser checks

Run these checks in a desktop checkout with Chrome installed. The production configuration starts a separate local preview at the public path on port 5199. It uses a fresh browser context for each case. WebKit here is the Playwright engine. Run installed Safari separately.

```sh
bunx playwright install firefox webkit
bun run build
bun run test:e2e --config playwright.release.config.ts \
  tests/{vault,input,crown-ui,commands,haus,menu,groups}.spec.ts \
  -g 'reduced motion|key conflicts|select a Snatcher|encrypted transfer|Mother teaches timber|group orders use every free harbour|a real drag from a building|wall double-click|Build stays on|Royal Library shows local'
```

Include the browser and OS versions when reporting a problem. Rerun a single project by appending `--project=chrome`, `--project=firefox` or `--project=webkit`. Use `--project=firefox-large` for the Library with native minimum text set to 18 pixels. The profile only includes the Library layout, keyboard and cancellation cases. Keep the separate Chrome file-picker and context tests. Some browser fixtures require a Chromium API even when the game has a fallback.

Use the ordinary test case to check a mid-game change and reset. For a fresh 18-pixel minimum in every nation, run the following against the production preview. It checks both 1280 × 720 and 1024 × 576 with three jobs, room controls, page arrows, prices, refunds and the Keep action of the demolition prompt. A separate resize test starts at 1440 × 940 on the last page. The full command below includes a building completing while a room stays open.

```sh
LIBRARY_COURTS=all bun run test:e2e --config playwright.release.config.ts --project=firefox-large -g 'Library large text|Library keyboard orders|Royal Library shows'
```

## Checking a rollback

On the proposed release, run `bun tools/save-probes.ts write ../candidate-probes` with a new directory. In a separate checkout of the proposed rollback, run the same script against that checkout's game modules with `bun tools/save-probes.ts read ../candidate-probes`. If the older version lacks the script, first copy just the script into its tools directory.

The probes write synthetic slots in a new directory and refuse to overwrite existing files. They cover all courts and battle types with rotating terrain and format. Two Libraries have four jobs between them. A harbour has two hulls in order. A scout is carrying an enemy crown where applicable. The second run checks both the decoded simulation and 100 subsequent ticks. A rules change can legitimately alter subsequent ticks. Investigate such a mismatch separately from any loss of save data. Never use a player's actual data for these probes.

## Original save fixtures

`tests/fixtures/1e8a294.json.gz` contains four synthetic named slots created before integration, with the expected simulation 500 ticks later on that same original revision. The archive is for tests only. It never enters the browser build. Run `bun run test tests/legacy-saves.test.ts` to check every field. The recorded starting tick is 101 and the final tick is 601. No extra orders are issued during replay. They use seed 981, starting layout 2, Medium Duel, normal speed, Egyptian rival, the original central pier and no explicit battle type. The original slot timestamps and synthetic match labels stay outside the state comparison.

| Slot | Player | Map index | Starting order or condition |
| --- | --- | --- | --- |
| research | Vikings | 0 | Queue worker research in Reading Room 1 at the third age |
| air | Vikings | 0 | Board four guards on one air transport |
| atlantis | Atlantis | 0 | Gather grain, timber and ore from stocks of 1,400, 1,000 and 600 |
| fae | Fae | 4 | March 52 guards towards (80, −40) |

These are simulation fixtures. They carry no display settings. For a browser check, use 1280×720 and record the actual preset and camera span. Use the original save on a new browser profile. Leave player slots alone.
