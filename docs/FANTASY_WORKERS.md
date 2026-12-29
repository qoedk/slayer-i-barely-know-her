# Workers of the three fantasy courts

Try a route to timber and then place a house. All three groups can use a hammer, reach for a fishing line and carry a full load. Each has a different way of moving. Their tools, work speed, storage and housing still follow the court’s usual rules. No worker name, trait, command or save field changed.

| Court | What to look for | How to tell it from a soldier |
| --- | --- | --- |
| [Dandy Lions](https://qoedk.github.io/slayer-i-barely-know-her/?faction=fae&rival=pelagia&seed=981) | A floating seed pod with two trailing leaves. The petal cap, pollen feelers and four veined wings belong to the same worker. The wings lift away from the hammer as it swings down. | The work sprite stays close to the earth. The flying archer has a mounted bow and flies higher. |
| [Higher Jellies](https://qoedk.github.io/slayer-i-barely-know-her/?faction=pelagia&rival=axiom&seed=981) | A pulsing scalloped bell, two working arms and four trailing tentacles. A different crest marks each trade. Look for a fishing lure, the porter’s horns and the carpenter’s three raised ridges. | The worker’s cap has radial ribs and coloured pearls. The military bells carry a bow or a magical focus. |
| [Motherboard](https://qoedk.github.io/slayer-i-barely-know-her/?faction=axiom&rival=fae&seed=981) | A porter or carpenter uses a tracked machine with a camera eye, lifting loop, rear power pack and hinged clamps. The other jobs use walking machines. The weaver has two bobbins and the fisher has a round hatch. | The armoured ranks have a single visor. The worker on tracks has a round lens and two smaller drive wheels. |

The role describes the figure’s usual trade. A porter can still pick grain and a weaver can still build. Giving a different order changes the load, implement and movement. A worker keeps the same body through the whole trip.

## Model review

[Playing scale](art/workers/playing.png) · [Unlabelled greyscale](art/workers/playing-plain.png) · [Closer view](art/workers/detail.png) · [Lifts, strikes, residents and the two nearest ranks](art/workers/jobs.png) · [Unlabelled actions](art/workers/jobs-plain.png) · [Great Hall icons](art/workers/icons.png)

The playing view preserves the 28-unit span at 720 px, camera pitch 0.96, the production lights and the relative size of every worker. Read each pair from the earlier renderer to the new one. Ravenfjord is an unchanged control. The trade sheet holds the camera and job time steady through the two models. The [most recent pair](art/workers/previous.png) starts with the published Pelagia worker update on f87beea. [See the same pairs without labels](art/workers/previous-plain.png). The occupation sheet compares the lift and strike for the same hammer and shows the fishing and running residents at their own scale. The icon strip pairs each old and new six-frame row.

The first Fae update introduced [the petal caps and lacewings](art/roster/fae-jobs.jpg). With the old back attachment the wings nearly disappeared edge-on while mining. Both pairs now pivot from the shoulders and keep the wide outline as the worker bends forward. The two handheld loads sit in front of the [Higher Jellies’ bells](art/roster/pelagia-villagers.jpg). The bell and mantle move independently of the grip. The walker and soldier bodies in [the Axiom review](art/roster/axiom-jobs.jpg) remain in service. The new porter and carpenter trade the walking gait for rotating drive wheels. A fixed hub and a common axle keep the tracks within the same idle draw count.

The first slow swing put the hammer inside the sprite’s head and the tracked machine’s camera. The two workforces now extend the elbow on the way up and draw the wrist back in at contact. A regression test compares visible tool vertices with the head envelope in local coordinates for 580 frames at 60 Hz per tool and body. It covers the sprite, the walking machine and the tracked machine. The jelly’s separate rim and hammer check runs beside it. The tests also compare tool timing, fishing line movement and cargo anchors.

## Ownership in a match

[Friendly and rival markings](art/workers/teams.png) · [Playing zoom and selection](art/workers/outposts.jpg) · [Greyscale](art/workers/outposts-plain.jpg) · [Close views](art/workers/frontier.jpg)

The same Viking coast hosts three pairs of courts. From top to bottom the player leads the Dandy Lions, Higher Jellies and Motherboard. A row shows the same outpost as rival, allied, then rival again. Five workers occupy the near side of the hall. The six villagers on the far side belong to the player. The test clicks a single body and double-clicks to select all six.

In mirror matches the rival has rose wing membranes, a rose bell rim or rose machine plates. The same worker keeps the same equipment and timing on either team. At a frontier town, grain, timber and ore workers wear a baker’s, porter’s or weaver’s outfit. The builder switches to a hammer. The mirror test changes the same outpost twice and checks the visible crew’s colours against the first occupation.

The browser fixture changes the outpost’s owner flag directly to exercise cached models and the placement of loads. It is separate from the simulation’s capture rules. A model test also hides one fallen worker and counts the visible bodies after each change. Ordinary town, newly founded outpost, local resident and additional hire paths use the owner’s architecture and workforce. A soldier sharing the same fabric keeps the military rig.

## Geometry at playing zoom

These counts come from drawing each of the nine poses once at the same scale on an isolated stage. The first column uses the shared outfits from 11cb415. The updated column includes the new designs from the three roster releases and the subsequent work on wings and tracks.

| Court | Earlier triangles, nine poses | Updated triangles, nine poses | Draws per pose in both |
| --- | ---: | ---: | ---: |
| Dandy Lions | 51,266 | 48,738 | 8–9 |
| Higher Jellies | 44,516 | 39,798 | 8–9 |
| Motherboard | 38,738 | 23,350 | 8–9 |

The game batches groups of workers on WebGL 2. A full battle also draws the settlement, opponents and the rest of the map. The geometry comparison alone cannot establish a frame rate or energy saving.

## Motherboard in a match · 28 December 2026

[Six starting robots on the Viking coast](art/workers/axiom-home.jpg) · [Ground cover](GROUND_COVER.md) · [Rival recovery](PLAYTEST-COURTS-2026-12-28.md)

On public 610c269, a click selected one worker and a right-click sent it to the ore seam. The first delivery raised the stock from zero to five. Reloading preserved the match and its ore. This passed in Chrome on Low with WebGL 2 and in Xbox graphics mode on WebGL 2 and 1. Both portraits appeared. The console experiment is [archived](XBOX_EDGE_HANDOVER.md).

The short samples below used an Axiom mirror match, seed 0, on the 8 GB Apple A18 Pro Mac. Chrome 159 used Metal and WebGL 2 at 1280 × 720, Low graphics, sound off and macOS Low Power Mode on battery. Each build ran in its own session. The earlier build already had the robots. The comparison covers the gardens and the plate fix together.

| Scene | Build | FPS | p95 frame interval | Last-frame draws | Last-frame triangles |
| --- | --- | ---: | ---: | ---: | ---: |
| 60 versus 60 | 832ffca | 60.0 | 16.8 ms | 438 | 1,674,090 |
| 60 versus 60 | 610c269 | 60.0 | 16.7 ms | 443 | 1,674,100 |
| 300-guard forest march | 832ffca | 59.3 | 16.8 ms | 370 | 1,984,221 |
| 300-guard forest march | 610c269 | 60.0 | 16.7 ms | 370 | 1,984,221 |

The [performance scenes](../tools/performance.mjs) used Motherboard on both sides in place of Vikings. Each sample ran for 15 seconds after the camera settled. The earlier battle ran first, then the newer battle, the newer march and the earlier march. Both fights lost 53 friendly troops and 52 opponents over 301 ticks. All 300 guards were still moving at the end of the marches. The tracking camera showed 255 to 277 friendly centres at the two sample endpoints. Machine load varied, including another unit test starting during the last run. One sample per build cannot establish a speed gain or sustained battery performance.

## Reproduce the comparison

The earlier view starts before the latest Fae and Axiom roster work. The initial comparison on 11cb415 shows the complete change from three shared outfits. Repeat against 512e136 to inspect the subsequent motion, haulers and jellies alone. The following commands run in the repository root with the usual Bun dependencies and a local Chrome installation.

```sh
mkdir -p output/workers/before
git archive 11cb415 src tsconfig.json public/fae-atlas.png public/axiom-atlas.png public/pelagia-atlas.png | tar -x -C output/workers/before
node tools/court-workers.mjs --check
bun run test tests/court-workers.test.ts tests/presswork.test.ts tests/pelagia-workers.test.ts
bun run build
bun run test:e2e --config playwright.release.config.ts --workers=1 tests/court-workers.spec.ts
WORKER_GL=1 bun run test:e2e --config playwright.release.config.ts --workers=1 --project=chrome tests/court-workers.spec.ts
```

The first tool writes to `output/workers`. Pass `--portraits` to replace only the worker row in each of the three national atlases after changing a model. The generator checks the margins of all six frames and compares untouched pixels in the other rows. Use `--film` to export 144 successive frames of the working motion for a six-second inspection at 24 fps. The test runs use disposable profiles. They do not open a player's local slots.
