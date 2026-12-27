# Graphics support and recovery

## Playing

Use a desktop browser with WebGL 2 and hardware acceleration. Ravenfjord first asks for WebGL 2. If it is unavailable, the browser can try the WebGL 1 compatibility renderer automatically. WebGL 1 requires fragment high precision, depth textures, instancing, derivatives, 32-bit element indices and a working colour and depth framebuffer. Older graphics drivers vary. The tests below cover a real WebGL 1 context in current Chrome on one Mac.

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
