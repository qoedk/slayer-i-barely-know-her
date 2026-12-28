# Gardens that spread between buildings

Choose the [Dandy Lions](https://qoedk.github.io/slayer-i-barely-know-her/?seed=0&terrain=vikings&faction=fae&rival=pelagia), [Higher Jellies](https://qoedk.github.io/slayer-i-barely-know-her/?seed=0&terrain=vikings&faction=pelagia&rival=axiom) or [Motherboard](https://qoedk.github.io/slayer-i-barely-know-her/?seed=0&terrain=vikings&faction=axiom&rival=fae). Finish two houses on a clear row, six world units apart. A little ground appears underneath each one. The two patches meet over 20 game seconds. Take away one house and watch the original terrain reappear around the surviving plot.

## Choosing the reach

![Three courts in play before the change, at 35 percent and at 50 percent](art/gardens/reach.jpg)

The distance is measured from the centre to the edge of a plot. An ordinary four-unit plot has a half-width of two. At 35% extra, two houses spaced six units apart leave a 0.6-unit strip of ordinary terrain at the centre. At **50% extra** each reaches three units from its centre. At playing zoom the strip closes, with enough space to see the doors and a separate outline beside each house. On a diagonal or across a road some of the original ground can still show through.

[Unlabelled greyscale](art/gardens/reach-plain.jpg) · [Close views](art/gardens/detail.jpg) · [Harbour and starting hall](art/gardens/shore.jpg)

- The Fae garden has broad soft shoulders and patches of dark leaves between the yellow flecks. Its edges are subtler than the other two on pale grass.
- The Higher Jellies grow round pools with a violet wave running across them. The first version had square shoulders resembling the machine plots when the colour was removed. The round edge now narrows where two pools meet.
- Motherboard uses squared graphite plates and straight copper tracks. The track pattern lines up across neighbouring plots and between elevations. The plates cover wild grass and flowers where the metal is dense enough. The ground keeps its original plants at the verge and along paths. Removing the plates reveals exactly the same plants again. See [the clearing and restoration comparison](art/gardens/plates.jpg).

## What changes during play

[Preview and scaffolding](art/gardens/placement.jpg) · [Growth](art/gardens/growth.jpg) · [Three building levels](art/gardens/upgrades.jpg) · [Demolition](art/gardens/loss.jpg)

Placement and unfinished work leave the ground alone. The visible patch begins at 59% of the original width on completion, grows quickly through the middle of the interval and settles at 150%. Existing flowers and fittings fill out with each improvement. The boundary stays fixed after maturity. A surviving neighbour keeps any part of the old plot within its reach.

The effect follows the building's owner on foreign terrain. Contested ground takes the closest original footprint, with a stable plot key breaking ties. Roads, gates and bridges remain legible. The first comparison left a sharp hole by a path. Both terrain meshes now remember how much path paint each vertex received when the map was made. The shoulders blend into that exact track. Underwater and high ground keep their existing colours.

The [frontier comparison](art/gardens/frontier.jpg) switches ownership in a controlled scene so the same hall, annexes and camera stay in frame. In a real match taking the northern hall starts the victor's garden on the occupation tick. The loss of the capital clears previously seen plots belonging to it. An independent settlement under fog keeps its last observed ground until seen again. No new sight, movement, resource, defence or recovery bonus is granted.

The [rapid rebuild comparison](art/gardens/rebuild.jpg) also caught a rendering defect. When a rival rebuilt on the same identifier within two seconds, the replacement could inherit the fallen model and stay invisible. The renderer now retires that model immediately and builds a fresh upright one. The centre column shows the earlier game. Dust from the lost house can still hang in front of the new one.

## Save and rendering details

- [Garden data](../src/data/gardens.ts) sets the radius, timing, corners and palette. [The plot calculation](../src/render/garden-plan.ts) uses game ticks. A completed fantasy site saves its optional `rooted` tick. A frontier town's optional `garden` array starts with the hall and continues in annex order. A captured northern hall uses the existing `war.defeatedAt`. Starting buildings use tick zero. Completed sites without dates in older saves start mature.
- [The renderer](../src/render/gardens.ts) reuses the terrain's colour buffer. It checks changes five times per game second, stores original colours only for touched sectors and restores them on removal. An unchanged patch needs no new colour upload. There is no second surface or extra terrain draw call. Matches without these three courts skip the garden buffers. Fog observations stay local to the current view and are rebuilt when the player next sees those plots.
- Keep the [workshop proposals](THREE_COURTS.md#a-court-grows-under-every-building) separate from the released visual effect. Other courts retain their existing landscapes.

## Reproduce the review

Build 832ffca in a separate checkout. From this checkout run `node tools/garden-review.mjs /path/to/earlier/dist`. This opens a local preview of the earlier build and a local development server that varies the reach only for the comparison. The production game has no override. The sheets and timing data go to `output/gardens`. Use `--sheets-only` to lay out existing captures again.

The fixtures use Chrome WebGL 2 at 1280 × 720, low graphics, seed zero, the Viking coast, camera spans 28 and 14, and houses at (19, −5.5) and (25, −5.5). Both sites passed the placement check. The local harness controls the frame clock and places completed sites so all nine games compare the same camera and ticks 82, 182, 282, 382 and 482. The stages correspond to approximately zero, five, ten, fifteen and twenty seconds. Buildings, the view and terrain come from the game.

[Simulation and terrain tests](../tests/gardens.test.ts) exercise real worker completion, the rival builder, frontier annexes, a mid-growth save, terrain restoration, roads, occupation and fog. [Browser checks](../tests/gardens.spec.ts) compare a strip of actual screen pixels before construction, just after completion, at maturity and after removal. The fixture advances the planting clock to sample maturity without waiting for a full match. [Worker selection](../tests/court-workers.spec.ts) covers the crowded frontier.
