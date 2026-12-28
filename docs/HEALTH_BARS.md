# Health bars in large groups

[Release checks](RELEASE_REHEARSAL.md) · [Measurements](release/health-bars.csv) · [Performance history](PERFORMANCE.md)

## Why the forest slowed down

On the Apple A18 Pro Mac, the forest march of 300 selected, injured guards averaged about 18 fps across three 15-second samples of the Library build. A harbour, a skirmish and a repeating zoom each ran near 60. The march is a stress case beyond the normal housing limit. A second check with 150 guards also slowed down.

The first nine measurements in the CSV used the same bd8a7d8 production files. The first unmodified trial ran at 20.1 fps. Hiding every health bar in a local test took it to 60. Removing just the blurred shadows reached 58.9. Asking the browser to keep each bar and its shadow together reached 60 with the complete interface. A final unmodified trial ran at 17.5. The interface variants were temporary styles applied to the test page.

The threshold trial stepped up through 52, 64, 72, 80, 90 and 100 troops, then stepped down in reverse order with the browser hint. The original interface ran at 60 fps with 64 bars, 53.5 at 72 and 40.2 at 100. The hint reached 60 in each of the six return samples. These short trials informed the switch points. Other devices can have different limits.

## What changes during play

- At 72 unlabelled health bars, Chrome and WebKit receive a request for a separate compositing layer for each one. Firefox keeps its default drawing behaviour. The browser decides how to draw it. Below 56 bars, it releases the hint. The gap prevents rapid switching when a group straddles the camera boundary.
- The same rule covers visible friendly and hostile bars, ships and damaged sites. Named progress markers, idle worker icons and construction jobs keep their existing drawing path. No new information appears through the fog.
- A living unit with less than full health keeps a sliver of colour and at least one pixel of empty track. A full bar still reaches the end. Previously, a guard on 109 of 110 could look fully healed and a guard on 1 of 110 could look dead. The underlying health, commands, visibility and save format stay the same.

## Repeated comparison on the updated build

The same local production build ran each formation three times with the browser hint and three times without it. Both versions included the health rounding fix. The last series in the [measurements](release/health-bars.csv) records the trial order. All 26 windows lasted about eight seconds and included two 52-unit controls with no hint requested. Frame times are in milliseconds. Each FPS and percentile value is the median of the three runs. The last column is the longest interval seen with the hint enabled.

| Troops | Control FPS | Control p95 / p99 | Updated FPS | Updated p95 / p99 | Longest updated |
| --- | --- | --- | --- | --- | --- |
| 72 | 56.9 | 33.3 / 33.4 | 60.0 | 16.7 / 16.8 | 16.8 |
| 100 | 43.6 | 33.4 / 50.0 | 60.0 | 16.7 / 16.8 | 16.8 |
| 150 | 28.6 | 50.0 / 50.1 | 60.0 | 16.8 / 16.8 | 33.3 |
| 300 | 17.3 | 66.7 / 83.4 | 60.0 | 16.8 / 16.8 | 133.3 |

The two 52-unit trials both reached 60 fps. The 150-unit runs ranged from 27.4 to 29.9 fps in the controls and 59.9 to 60 in the game. With 300 guards, 257 to 259 bars were in frame at the start. The controls ran at 16.6 to 18 fps. The three game trials ran at 60, 60 and 46.4. Another browser suite was active on the Mac during the last pair. Keep that pair in the results. Across the four larger sizes, the control had 238 frame intervals above 50 ms and the update had two. No interval reached 500 ms.

These are headless Chrome 159 measurements on the 8 GB Mac with Apple A18 Pro, using ANGLE Metal. The game presented more frames, which took additional main-thread time. For 300 guards, median browser task time rose from 1.84 to 3.23 seconds over each eight-second trial. Retained JavaScript after collection ranged from 29.2 to 32.1 MB across all 26 windows. This test measures frame pacing. It cannot establish a battery saving or predict a sustained frame rate on other systems.

## Cross-browser timing

The [Firefox and WebKit march](release/health-engines.csv) repeated the 150- and 300-unit trip in eight-second windows. Each engine alternated the game and control, three times apiece at each size. Host load changed while another browser suite ran on the same laptop. Some runs started with different numbers of soldiers on screen. The CSV keeps each individual sample and its one-minute load reading.

The early comparison applied the hint to every engine. The following values give median fps and median p95 / p99 intervals in ms. The unmodified browser behaviour is the control. Both versions use the improved display at the ends of the bar.

| March | Control | With the hint |
| --- | --- | --- |
| Firefox 159 · 150 | 20.8 · 66.7 / 100.0 | 28.1 · 50.1 / 66.7 |
| Firefox 159 · 300 | 16.1 · 83.3 / 231.3 | 18.8 · 83.3 / 100.0 |
| WebKit 27.2 · 150 | 18.6 · 78.0 / 93.0 | 34.4 · 51.0 / 67.0 |
| WebKit 27.2 · 300 | 11.0 · 125.0 / 142.0 | 19.1 · 77.0 / 104.0 |

The first 150-unit Firefox pair ran at 28.1 fps with the hint and 34.4 without. The second pair had nearly identical rates around 19.7. The third favoured the hint. The one-minute load reading ranged from 2.9 to 16.2. One Firefox control with 300 guards had a gap of 583 ms, and the last 300-unit pair advanced only 122 and 139 ticks. These runs show why a single timing comparison on a shared machine can be misleading. WebKit is Playwright’s test build. A native Safari check is still open.

To separate the cost of moving the camera from the cost of the march, the [panning test](release/health-pan.csv) used one peaceful scene per group size and engine. It selected all the injured guards and panned continuously around the forest road. The camera eased across the same route twice per six-second sample. Each group started with a three-second warm-up. Between samples the browser had 950 ms to settle after a change of hint. The initial setting alternated by formation size. Every comparison used the same health rounding and visible interface.

| Panning | Control | With the hint |
| --- | --- | --- |
| Firefox · 150 | 32.7 · 34.3 / 50.4 | 31.4 · 50.0 / 51.0 |
| Firefox · 300 | 23.2 · 65.7 / 84.3 | 19.4 · 83.4 / 84.3 |
| WebKit · 150 | 24.2 · 53.0 / 67.0 | 27.1 · 52.0 / 83.0 |
| WebKit · 300 | 19.8 · 64.0 / 73.0 | 30.1 · 44.0 / 62.0 |
| Chrome · 150 | 34.6 · 50.0 / 50.0 | 60.0 · 16.8 / 16.8 |
| Chrome · 300 | 21.6 · 66.7 / 66.8 | 50.4 · 33.3 / 33.4 |

None of the 36 panning samples reached a half-second stall. Firefox’s median panning rate fell at both sizes. Its earlier march results were mixed. The release therefore lets Firefox choose its own compositing behaviour. Chrome and WebKit kept the hint. WebKit’s 300-unit result improved in each of the three pan pairs, and the 150-unit result was more variable. One WebKit sample with the hint fell to 10.7 fps. The stylesheet leaves the default in engines supporting Firefox’s prefixed appearance property. It makes no request for browser or device details. The end-of-bar fix applies on all three engines.

## Same-tick comparison

[Playing, close and wide crops](art/health-bars.jpg) · [One hit point, one short and full](art/health-detail.png)

The six scenes were three moving groups of 52, 150 and 300, one group of 150 with varied injuries, and a skirmish with and without the player army selected. Both sides of the skirmish began with 40 guards and 20 archers. Each capture used the same saved Viking mirror match on Coast, Easy, seed 0, Attack-move, Medium, 1280 × 720, at ticks 25, 37 and 49. The camera settled at spans 28, 18.15 and 33.76. The test read the original and updated production builds at 1× and 2× pixel density in Chrome, Firefox and WebKit.

Across [108 frame pairs](release/health-frames.csv) the old and new builds agreed on troop positions and health, selection count, camera span, visible bar count, positions, dimensions, nominal percentages, colours, shadows and pointer behaviour. The check covered 12,732 projected bars, including 1,410 hostile ones. Of these observations 7,380 requested the browser hint in Chrome and WebKit. The file records that request as `promoted`. The browser retains control of actual compositing.

The comparison uses actual game frames, including a greyscale review without captions. The close detail is a fourfold enlargement of playing pixels. A shallow shadow can rasterise differently when the browser composites it. In Chrome the end of the coloured strip can round by one pixel inside the same track. Captions, the revision label and animated overlays can also differ between screenshots. The comparison checks the positions, health and projected bar outlines separately.

The pixel check used only unobstructed guards in the central area of the wound test. It read the longest band of friendly colour across the centre rows of each track. Each browser and pixel density contributed 25 examples at 1 hit point, 32 at 109 and 34 at 110 across the three camera spans. The same soldiers can appear in more than one view.

| Browser | Pixel density | Empty at 1 before | Full at 109 before | Either error after | Correctly full at 110 after |
| --- | --- | --- | --- | --- | --- |
| Chrome | 1× | 0 | 21 | 0 | 34 |
| Chrome | 2× | 0 | 21 | 0 | 34 |
| Firefox | 1× | 25 | 32 | 0 | 34 |
| Firefox | 2× | 0 | 0 | 0 | 34 |
| WebKit | 1× | 18 | 21 | 0 | 34 |
| WebKit | 2× | 15 | 17 | 0 | 34 |

On the earlier build, 58 of 150 observations at one hit point looked empty. Another 112 of 192 at 109 hit points looked full. In the revised build all 546 observations had the intended distinction.

## Repeated selections

The [90 changes of selection](release/health-selection.csv) used one game on the same Mac, a peaceful Coast opening and 150 full-health guards. Each round selected the entire army, selected the first 52, then cleared the selection while the camera moved slightly. For this test the camera centred on (57, −42) at span 28. After each change, Chrome had just under a second to settle. The test read the DOM, graphics object counts and resident process sizes. It collected garbage and measured retained JavaScript after each clear.

All 30 rounds showed the same sequence. Selecting 150 produced 149 bars in view, all with the browser hint. Selecting 52 retained all 52 bars with the hint off. Clearing the selection removed all bars. The page returned to 155 elements each time. The texture count remained at 63. Geometries settled at 224. Median retained JavaScript rose from 29.58 MB in the first five clears to 30.21 MB in the last five. The renderer and GPU process used 331.6 and 255.2 MiB at the final clear. These processes can share memory. Chrome can also keep allocations for later use. The measurements establish that the game releases the interface elements and requests, with a small increase in retained heap over this sample.

In a [second ten-cycle run](release/health-layers.csv), the Chrome layer inspector attached after the game loaded. Its first reading was 14 layers. Each full selection showed 165 layers, including 149 with the 58 × 30 footprint of a bar and its shadow. Every small selection and every clear returned to 14. The initial 30-cycle run attached the inspector before navigation and received no layer-tree events, so the layer counts come only from the second run.

## Test procedure

1. Build the production game with `bun run build`. Run `bun run test:e2e --config playwright.release.config.ts tests/health-bars.spec.ts`. A controlled move through the middle of a bar must reach the map. A hidden hostile must have no marker. One quarter of the rival’s health must fill one quarter of the track in the hostile colour.
2. On the Mac use Chrome with ANGLE Metal. Start with the same Viking save above. Generate the 300 walkable forest positions with `bun tools/forest.ts` in order of distance from (57, −42). Use the first N positions for each group, 70 health out of 110. Issue a normal march towards (113, −58), select and follow the army, wait 1.2 seconds, then sample the animation clock. Use unmodified production code in a fresh page for each trial.
3. For the control in the last series add only `.work-pin.health { will-change: auto !important }` to the page before warm-up. Leave the improved wound display in both versions. Alternate the order and compare the frame intervals, number of visible bars and memory measurements. Report the Chrome renderer and GPU processes separately in MiB alongside the retained JavaScript heap in MB.

The measurement file preserves the order of the four series. `one` isolates the bottleneck, `threshold` locates the first missed frames and `sizes` checks more group sizes. The diagnostic modes are the original page (`base`), hidden bars (`hidden`), the transform hint (`layer`), no shadow (`shadow`), layout and style containment (`paint`), a 3D translation (`bar`), a single composited HUD (`tray`), no shadow or rounding (`flat`) and a left/top hint (`left`). The final `game` series compares the updated game with its control. A blank column means the value was unavailable in that trial.
