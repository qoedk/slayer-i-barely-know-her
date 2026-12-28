# Queen render checks

[Character and motion comparisons](QUEEN_PROGRESSION.md)

Local headless Chrome on the A18 Pro Mac, 1280 × 720, Low, one browser worker. Each match has the same court in both seats on Japan, with Egypt for the Japanese pair, seed 9. Use the actual WebGL 2 driver, then withhold WebGL 2 to exercise the real WebGL 1 fallback. A warm-up, asset caching, other work and the browser build can all affect these short samples. Read these as regression checks. The [full performance protocol](PERFORMANCE.md) covers longer play.

Startup is navigation to the first ready check. The wardrobe sample lasts at least one second at Legend. The battlefield sample lasts at least 1.2 seconds with the queen selected and ten troops nearby. Frame times measure the interval between visible frame-count changes. The final column compares the loaded geometry and texture counts after toggling the beard off and back on. Test output includes the raw frame samples in `frames.json`. Both visits use the same age and wardrobe.

### Turning in the wardrobe

The panel occupies up to 360 pixels plus the left margin. The first fixed camera could put the scarab's outer wing about 21 pixels behind it, using the swept radius of 3.20 at 1280 × 720. The studio now centres each reviewed figure in the remaining space and zooms out where needed. Controls and movement in battle keep their own camera. See the [earlier framing](art/queens/wardrobe-before.jpg), the [new 1280 × 720 preview](art/queens/wardrobe-wide.jpg), and turns at 1024 × 768 with [Egypt](art/queens/wardrobe-narrow.jpg) and [Fjord](art/queens/wardrobe-norse.jpg).

The browser check measures the panel, camera centre and zoom at 1280 × 720, 1024 × 768 and 1280 × 640. It leaves space for the projected width budget of the whole orbit. In `tools/wardrobe-bounds.ts` check that each stage has positive spare width. The tool measures the actual costume, beard and companion in a sampled reveal and full turn. Read those margins alongside the visual checks.

### Production samples

| Queen | API | Startup s | Wardrobe calls | Wardrobe p95 ms | Battle calls | Battle p95 ms | Geometry / textures before → after |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| Yrsa Major | WebGL 2 | 3.42 | 28 | 17.8 | 512 | 33.2 | 200 / 64 → 200 / 64 |
| Yrsa Major | WebGL 1 | 3.07 | 28 | 17.1 | 680 | 22.6 | 269 / 18 → 269 / 18 |
| NeverTitties | WebGL 2 | 3.53 | 28 | 17.4 | 426 | 21.8 | 169 / 63 → 169 / 63 |
| NeverTitties | WebGL 1 | 2.80 | 28 | 22.0 | 592 | 21.1 | 238 / 17 → 238 / 17 |
| Yumi First | WebGL 2 | 3.11 | 25 | 18.4 | 404 | 20.4 | 181 / 62 → 181 / 62 |
| Yumi First | WebGL 1 | 2.66 | 25 | 18.4 | 891 | 20.7 | 251 / 17 → 251 / 17 |
| Reina Check | WebGL 2 | 2.15 | 30 | 18.2 | 436 | 18.7 | 177 / 62 → 177 / 62 |
| Reina Check | WebGL 1 | 2.13 | 30 | 17.8 | 602 | 19.8 | 246 / 16 → 246 / 16 |
| Jade Expectations | WebGL 2 | 2.12 | 21 | 17.9 | 421 | 18.7 | 175 / 61 → 175 / 61 |
| Jade Expectations | WebGL 1 | 2.10 | 21 | 18.3 | 587 | 18.5 | 245 / 16 → 245 / 16 |
| Sari Not Sorry | WebGL 2 | 2.22 | 44 | 18.0 | 455 | 19.2 | 186 / 61 → 186 / 61 |
| Sari Not Sorry | WebGL 1 | 2.12 | 44 | 18.2 | 621 | 21.4 | 255 / 15 → 255 / 15 |
| Joan of Arse | WebGL 2 | 2.35 | 28 | 18.0 | 442 | 21.2 | 182 / 62 → 182 / 62 |
| Joan of Arse | WebGL 1 | 2.62 | 28 | 18.0 | 608 | 19.5 | 251 / 16 → 251 / 16 |
| Aqua Net Worth | WebGL 2 | 1.61 | 60 | 18.0 | 508 | 22.5 | 214 / 70 → 214 / 70 |
| Aqua Net Worth | WebGL 1 | 1.62 | 60 | 18.2 | 674 | 20.5 | 283 / 16 → 283 / 16 |
| Aphrodisiac | WebGL 2 | 1.59 | 50 | 18.1 | 474 | 20.6 | 198 / 62 → 198 / 62 |
| Aphrodisiac | WebGL 1 | 1.53 | 50 | 17.8 | 642 | 21.2 | 269 / 16 → 269 / 16 |
| Persianality Disorder | WebGL 2 | 1.67 | 40 | 18.3 | 466 | 19.9 | 192 / 62 → 192 / 62 |
| Persianality Disorder | WebGL 1 | 1.91 | 40 | 18.4 | 632 | 19.3 | 261 / 16 → 261 / 16 |
| Autumn Attitude | WebGL 2 | 1.65 | 46 | 18.4 | 470 | 19.6 | 193 / 62 → 193 / 62 |
| Autumn Attitude | WebGL 1 | 1.91 | 46 | 18.2 | 636 | 22.1 | 262 / 16 → 262 / 16 |
| Aurora Borealness | WebGL 2 | 2.19 | 70 | 18.1 | 514 | 19.3 | 217 / 62 → 217 / 62 |
| Aurora Borealness | WebGL 1 | 2.27 | 70 | 18.0 | 680 | 19.0 | 285 / 15 → 285 / 15 |
| Catherine the Extra | WebGL 2 | 2.41 | 28 | 17.8 | 450 | 19.9 | 184 / 62 → 184 / 62 |
| Catherine the Extra | WebGL 1 | 2.21 | 28 | 18.2 | 616 | 19.8 | 254 / 17 → 254 / 17 |
| Casablanca Blanca | WebGL 2 | 2.13 | 36 | 17.8 | 470 | 20.4 | 189 / 62 → 189 / 62 |
| Casablanca Blanca | WebGL 1 | 2.16 | 36 | 18.1 | 636 | 21.3 | 257 / 15 → 257 / 15 |
| Hippolyta Hotness | WebGL 2 | 1.61 | 30 | 18.6 | 445 | 20.3 | 179 / 63 → 179 / 63 |
| Hippolyta Hotness | WebGL 1 | 1.62 | 30 | 18.2 | 611 | 20.3 | 248 / 15 → 248 / 15 |
| Llama Del Slay | WebGL 2 | 1.68 | 36 | 18.2 | 458 | 21.9 | 201 / 62 → 200 / 62 |
| Llama Del Slay | WebGL 1 | 1.63 | 37 | 17.9 | 614 | 19.7 | 271 / 17 → 270 / 17 |
| Sahara Bellum | WebGL 2 | 2.75 | 57 | 18.0 | 802 | 29.0 | 216 / 63 → 216 / 63 |
| Sahara Bellum | WebGL 1 | 3.64 | 57 | 18.5 | 1054 | 34.1 | 286 / 17 → 286 / 17 |
| Polly Nation | WebGL 2 | 1.99 | 37 | 18.2 | 467 | 20.5 | 200 / 63 → 200 / 63 |
| Polly Nation | WebGL 1 | 4.51 | 37 | 18.9 | 608 | 32.6 | 255 / 17 → 255 / 17 |
| Stella Plasma | WebGL 2 | 8.59 | 28 | 18.1 | 421 | 30.8 | 181 / 65 → 181 / 65 |
| Stella Plasma | WebGL 1 | 2.37 | 28 | 18.7 | 559 | 18.8 | 233 / 16 → 233 / 16 |
| Dee Frag | WebGL 2 | 5.17 | 34 | 18.6 | 451 | 33.7 | 196 / 62 → 196 / 62 |
| Dee Frag | WebGL 1 | 7.42 | 34 | 19.2 | 589 | 29.2 | 251 / 16 → 251 / 16 |
