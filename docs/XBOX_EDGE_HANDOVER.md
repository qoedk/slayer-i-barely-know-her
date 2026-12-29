# Archived Xbox Edge graphics experiment

28 December 2026 · Slayer… I Barely Know Her!

**Retired on 29 December 2026.** The owner closed this experiment and the old IdeaPad trial. Neither device is a release target or a pending task. The [Mac checks](BETA_TEST.md#checks-with-the-person-holding-the-laptop) continue. The IdeaPad trial produced no formal measurements. Keep the following evidence and original test steps for reference.

The last console photos show both WebGL versions getting as far as the queen portrait. The published game then moved portraits to the CPU and used shorter shaders for the harbour. Desktop Chrome played both paths. The later renderer was never confirmed on the console. In Options the setting is now called Compact. The old graphics key and test links are retained for compatibility.

## Where the work stands

| Checkpoint | Evidence |
| --- | --- |
| Last console evidence | The short-link build showed `Portrait / XboxScene`. The photos predate the CPU portrait change. |
| Xbox fix tested and published | [`d98a97c` passed Pages verification](https://github.com/qoedk/slayer-i-barely-know-her/actions/runs/52290279579). The public gameplay checks below were on this revision. |
| Public site checked for this handover | [`050fa9f` published successfully](https://github.com/qoedk/slayer-i-barely-know-her/actions/runs/52375081950). It contains `d98a97c`. The HTML for `?x`, `?x1` and `?w1` each showed `v0.1.0 · 050fa9f`. This check covered the version served, without replaying the game. |
| 29 December desktop repeat | The [integrated release checks](RELEASE_REHEARSAL.md#fallback-copy) used Chrome on macOS and the `74d6ddd` backup. The `?x`, `?x1` and `?w1S42` starts kept their game, seed and graphics mode through reload. Both portraits appeared. |

Use the existing `main` checkout. Check `git status -sb`, `git log -3 --oneline` and the newest [changelog](CHANGELOG.md) entries before continuing. Check the revision actually displayed on the console. Check [the release record](RELEASE_STATUS.md#verified-deployments) for the latest public revision. Keep any console report separate from the desktop results.

## Console test card

**Save any match you want to keep in a named slot first.** A fresh test replaces Continue when the first playable frame renders. An unsuccessful startup leaves the previous Continue intact.

Type the first address in Xbox Edge. If you have it open already, only the part after `?` needs changing.

```text
https://qoedk.github.io/slayer-i-barely-know-her/?x
https://qoedk.github.io/slayer-i-barely-know-her/?x1
https://qoedk.github.io/slayer-i-barely-know-her/?w1
```

- **`?x`** starts Xbox graphics with WebGL 2 preferred and WebGL 1 available automatically. If it changes to `?w1`, the game already retried in WebGL 1. A context refusal can also fall back within the page, leaving `?x` in the bar.
- **`?x1` and `?w1`** both force Xbox graphics with WebGL 1. Choose either one for a direct comparison. The `?w1` photo with two errors includes the earlier WebGL 2 attempt.
- **Seed 73** is the default for those three codes. Append `S` and one to six digits, for example `?xS42` or `?w1S42`. Case is ignored. `?S73` alone uses normal graphics preferences. There is no need to type a match ID. Reloading the same tab can resume its matching checkpoint. A fresh visit starts a new test.
- For a separate comparison with the original Safe preset, use `?safe&seed=73`. The long `?webgl1&seed=73` forces WebGL 1 in Safe unless Xbox is selected. Long `?xbox` and `?xbox&webgl1` options remain valid. Keep future Xbox addresses in plain text for manual entry.

**If it opens**, check both portraits, buildings, water and fog of war. With a mouse, select a villager, order a move or gather from a visible deposit and confirm movement. Pause, resume, save to a spare named slot and load it. Record the last successful step for each path. Gamepad support was outside this test.

**If it stops**, record the short public summary before choosing **Try again** once. Leave **Technical details on this device** closed for photos. Keep driver messages, device identifiers, gamertags and save IDs private. A useful report fits in these fields.

```text
Xbox model family and Edge version
Game build and typed suffix → final suffix
Last working step or short error code
Pass / program and WebGL version
Vertex, fragment, link, context and GL number
Basic shader line if present
Result of Try again and Main menu
```

## What the console established

The user's WebGL Report pages on Xbox Edge 150 showed WebGL 1 and 2 through ANGLE on Direct3D 11. Both independent spinning cubes rendered. The WebGL 2 cube looked softer. That observation alone cannot explain a failed link. The user agent resembled desktop Edge on Windows, so use the explicit graphics setting or short code to reproduce the Xbox path.

The reports listed high precision fragment floats, 16 vertex attributes, 30 varying vectors, a 16,384 texture and renderbuffer limit and all 88 WebGL 2 functions in the report. WebGL 1 exposed `ANGLE_instanced_arrays`, `OES_element_index_uint`, `OES_standard_derivatives` and `WEBGL_depth_texture`. The reports establish available features in those sessions. A full game can still fail while creating a context or compiling a particular program.

| Stage | Observation and response |
| --- | --- |
| Existing support | `09cf7d2` added a real WebGL 1 renderer and context restoration. The initial public build `843d088` already contained it. The generic harbour error hid the failure stage. |
| Safe · `7fa10cb` | Added Safe, a single startup retry with the original launch and driver diagnostics. Both APIs reported **Shader link failed** in the automatic run. Direct WebGL 1 gave the same result. |
| Xbox · `b41f109` | Simplified scene lighting, water and fog, labelled drawing passes and made the startup retry use Xbox graphics. In a separate session `?xbox` and `?xbox&webgl1` returned `getContext` null with a disabled renderer and `BindToCurrentSequence failed`. Those attempts stopped before compilation. |
| Compact links · `600970c` | Added the short codes, seed handling and browser-default context retry. The next photos showed active contexts at **Portrait / XboxScene**. Vertex compilation, fragment compilation and linking all failed without compiler logs. WebGL 2 showed `0x0000` and WebGL 1 showed `0x0501`. Direct `?x1` repeated the WebGL 1 result. |
| Integrated recovery · `461ac6f` | Preserved the separate recovery work that explains missing features, retries rejected GPU preferences, keeps the launch or slot, shows build and error codes and puts driver text behind a local disclosure. |
| Portrait and scene fix · `d98a97c` | Removed the Xbox GPU portrait pass, shortened the remaining shaders on both APIs and added an independent basic shader check when an active context gives no logs. This is the change awaiting a console result. |

`0x0000` means there was no pending GL error when checked. `0x0501` means `INVALID_VALUE` was pending. Neither identifies the offending call. The photos identify the first observed failing pass. They do not prove that the portrait itself, shader length, a browser restart or any particular driver behaviour caused the failures.

## How to interpret the next result

- **`GL-CONTEXT` or `GL1-CONTEXT`** means the browser refused the requested context. Save any work, close other WebGL tabs, fully quit Edge, reopen it and try `?x` in a fresh tab. The game cannot enable a disabled renderer.
- **`GL1-INDEX`, `GL1-INSTANCES`, `GL1-SLOPE` or `GL1-PRECISION`** identifies a failed capability check. Compare the affected session with the [startup code table](GRAPHICS.md#graphics-startup-codes). Missing usable depth textures have a separate fallback.
- **`GL1-SHADER` or `GL2-SHADER`** with **Basic shader linked** means a tiny independent program linked on that context. Isolate the named pass and program on that API. If **Portrait / XboxScene** returns in Xbox mode, check the displayed build and active preset first. The new Xbox path should bypass that draw.
- **Basic shader also failed** or **Could not allocate a basic shader** means the independent check failed too. Retry in a fresh Edge session and compare with the simple cube in the same session. Avoid attributing it to a particular scene shader on this evidence alone.
- **No Basic shader line** can mean there was a log, the context was lost or the diagnostic itself could not run. For **`GL1-RENDER` or `GL2-RENDER`**, record the stage and whether a frame appeared. A loss after play begins follows the separate [restoration flow](GRAPHICS.md#playing).

## Code and data map

| Area | Where to look and what to preserve |
| --- | --- |
| Presets | [Graphics data](../src/data/graphics.ts) and [preferences](../src/graphics.ts) add `safe` and `xbox` to `ravenfjord.graphics`. URL overrides leave the stored preference alone. Both target 30 FPS with a 1280 × 720 pixel budget, 8-bit colour, no shadow maps, multisampling, reflections, contact shading or lens blur. Xbox uses still water and simpler vertex lighting. |
| Launch and retry | [Query parser](../src/launchQuery.ts), [match](../src/match.ts) and [startup](../src/main.tsx) use `graphicsTestSeed`, `history.state.short` and `gameId`. A session storage ticket carries the setup or slot and first failure to the WebGL 1 retry. It is consumed once to avoid a loop. A denied session store can prevent that reload. No save schema migration was needed. |
| Context and recovery | [Backend](../src/render/backend.ts) requests neutral power preference on Xbox, then browser defaults on refusal. A WebGL 2 startup renderer or shader failure can trigger the fresh page. [Legacy renderer](../src/render/legacy-renderer.ts) loads Three.js 0.162 on demand for WebGL 1. WebGL 2 uses 0.187. Both use the same simulation, controls and saves. [Recovery UI](../src/recovery.tsx) and [English strings](../src/i18n/en.ts) show the short result and keep the raw detail local. |
| Portraits | [Medal](../src/render/medal.ts) and [CPU rasteriser](../src/render/paintMedal.ts) project both queen rigs into 192 × 192 images with a depth buffer, vertex colours and lighting. `medalSize` and `xboxLight` live in graphics data. Age and wardrobe changes refresh the portrait. Other presets keep GPU portraits. |
| Harbour | [Xbox materials](../src/render/xbox.ts), [studio](../src/render/studio.ts), [lens](../src/render/lens.ts) and [water](../src/render/water.ts) keep instances, sprites, clipping, animated cloth, ornaments and fog. A failed depth texture probe uses depth packed into colour. [Engine](../src/render/engine.ts) and [batching](../src/render/folk/batching.ts) handle mode changes. Xbox startup skips crowd batching and shader precompilation. |
| Diagnostics | [Shader check](../src/render/shaderCheck.ts) captures the pending GL error before diagnostics, checks both compile stages and the link, then conditionally tries a tiny program on the same context. It cleans up the temporary shaders and program. Successful startup skips the probe. |

## Verification record

For `d98a97c`, GitHub Actions passed all **995 tests in 37 files** and built and deployed the game. The earlier local run had 987 passes and eight timeouts following interruptions. All eight passed separately. The existing bundle-size warning remained.

- **Desktop browser checks.** The 35 Chrome launch and recovery checks passed, followed by all four new Xbox rendering cases. The wardrobe test initially pressed Space and reactivated the focused Beard button. Escape closed the wardrobe correctly. Eight overlapping shader and portrait cases were repeated. Twelve additional local probes covered animation, restoration in play and pause, paid training, selection, zoom and capture. The [earlier recovery checks](RELEASE_REHEARSAL.md#graphics-startup-and-retry) cover other browsers and injected failures.
- **Visual comparisons.** Review [Low and Safe](art/safe-graphics.jpg), [the first Xbox version](art/xbox.jpg), [context refusal](art/console-recovery.jpg), [recovery screens](art/graphics-startup.jpg), [harbour and wardrobe](art/xbox-scene.jpg), [all 80 portraits](art/xbox-medals.jpg) and [simulated shader failures](art/xbox-shader-check.jpg). The 20 courts each had Hearth, Banner, Crown and Legend compared in colour and greyscale. The largest mean absolute channel difference was 4.65/255. Fine fabrics and transparent edges can vary. The sail and ornaments for Greece, Atlantis, the Amazons and Pelagia still moved.
- **Compiler input.** At 1280 × 720, Viking coast against Egypt, seed 73, desktop Chrome went from 22 programs to 13. Submitted shader source went from 650,589 characters on WebGL 2 and 767,318 on WebGL 1 to 17,725 on either API. Portrait readbacks fell from two to zero. Draw calls and triangles held at 352 and 945,325. [Full measurements and conditions](RELEASE_REHEARSAL.md#xbox-portraits-and-compact-shaders) describe one scene. Xbox frame rate is still unknown.
- **Public Chrome checks on `d98a97c`.** On `?x` and `?x1`, selected worker 4, ordered ore gathering, confirmed movement, paused, resumed and reloaded the checkpoint. The order used a visible deposit after correcting a test coordinate from another seed. Checked `?w1`, `?xS42`, `?W1S42` and `?S73` too. An injected WebGL 2 failure changed `?xS981` to `?w1s981` and kept seed 981. These are desktop observations.

## Repeating targeted checks after a code change

Use the [project workflow](WORKFLOW.md) and [production preview](GRAPHICS.md#production-browser-checks). With dependencies and desktop Chrome installed, run from the checkout being tested. The browser command uses the built game at the Pages path on local port 5199.

```sh
bun run test tests/launch-query.test.ts
bun run build
bun run test:e2e --config playwright.release.config.ts --project=chrome --workers=1 \
  tests/console-links.spec.ts tests/graphics-recovery.spec.ts tests/xbox-render.spec.ts
```

The [link tests](../tests/console-links.spec.ts) cover matching and stale reloads and seed-preserving retry. The [recovery tests](../tests/graphics-recovery.spec.ts) use [driver fixtures](../tests/graphics-driver.ts). The [Xbox rendering tests](../tests/xbox-render.spec.ts) reject the previous scene shader and oversized sources and prohibit portrait readback. The 2,048-character guard is a project regression check. WebGL itself does not impose that limit.
