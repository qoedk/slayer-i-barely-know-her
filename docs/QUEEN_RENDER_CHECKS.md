# Queen render checks

[Character and motion comparisons](QUEEN_PROGRESSION.md)

Local headless Chrome on the A18 Pro Mac, 1280 × 720, Low, one browser worker. Each match has the same court in both seats on Japan, with Egypt for the Japanese pair, seed 9. Use the actual WebGL 2 driver, then withhold WebGL 2 to exercise the real WebGL 1 fallback. A warm-up, asset caching, other work and the browser build can all affect these short samples. Read these as regression checks. The [full performance protocol](PERFORMANCE.md) covers longer play.

Startup is navigation to the first ready check. The wardrobe sample lasts at least one second at Legend. The battlefield sample lasts at least 1.2 seconds with the queen selected and ten troops nearby. Frame times measure the interval between visible frame-count changes. The final column compares the loaded geometry and texture counts after toggling the beard off and back on. Test output includes the raw frame samples in `frames.json`. Both visits use the same age and wardrobe.

| Queen | API | Startup s | Wardrobe calls | Wardrobe p95 ms | Battle calls | Battle p95 ms | Geometry / textures before → after |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| Yrsa Major | WebGL 2 | 3.83 | 28 | 18.3 | 823 | 32.8 | 200 / 64 → 200 / 64 |
| Yrsa Major | WebGL 1 | 5.82 | 28 | 19.8 | 680 | 37.4 | 271 / 18 → 271 / 18 |
