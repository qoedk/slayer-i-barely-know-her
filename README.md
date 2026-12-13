# Slayer… I Barely Know Her!

A desktop browser real-time strategy game where every faction is led by a queen. The sister game of
*Tower… I Barely Know Her!*

[Play in your browser](https://qoedk.github.io/slayer-i-barely-know-her/) · Desktop with WebGL 2

## The Shattered Coast

Build an army in Ravenfjord, face Hilda Grudge at Frostholm and capture four watchposts with Yrsa Major. The region covers 224 by
124 world units. The chart shows the roads and reported positions of the rival banners. Scout to reveal
the actual terrain, moving patrols and supply caches.

![The regional chart with Ravenfjord in the south-west](docs/art/shattered-coast.png)

Run `bun install` and `bun run dev`, then open the local address Vite prints in a WebGL 2 browser.

### The battle for Frostholm

![Hilda Grudge and the completed village at Frostholm](docs/art/frostholm.png)

Press **R** or use the crown above the minimap to look in on Hilda Grudge. Press it again to return.
She starts with a hall, a market, cottages and two watchtowers. Three workers haul supplies while a
builder adds two houses, a barracks, a farm and a storehouse. Hilda pays for recruits and keeps up
to five defenders. She stays home. You decide when to challenge her.

1. Choose **Barracks** and click a clear site in the eastern meadow. The two idle villagers can
   build it with your starting timber. After construction, put them on Grain and assign a third
   villager to Ore.
2. Select the finished Barracks and click a troop type to pay for training. A Shieldmaiden costs
   15 Grain and takes four seconds. A Rune Seer casts from a distance, costs 12 Grain and 5 Ore,
   and takes five seconds. **Undo last** refunds the newest order. A barracks queues up to eight.
3. Press **T** to select and follow the army, or select a smaller group by clicking, Shift-clicking
   or dragging a box. Right-click land to move. **Hold** stops the group where it stands.
   **Recall** sends it back to the meadow.
4. Choose **March on Frostholm** to fight through the defenders and take the Great Hall. You can
   also right-click the crown on the map or a specific rival or the hall in the village. Try six
   Shieldmaidens and two Rune Seers against a fully garrisoned Frostholm.
5. Yrsa fights automatically if you move her into the courtyard. A fallen queen recovers for a minute.
   Capture the hall to end recruitment and raise Ravenfjord's colours. You can still explore the coast.

[The barracks and training yard](docs/art/barracks.png) · [Battle at the gates](docs/art/battle.png)

### First expedition

1. Press **M** or click the map button, then choose **Form party**. Yrsa takes the two idle villagers.
   If they have jobs, select at least two workers first.
2. Right-click the red flag at Fox Pass. The camera follows Yrsa. Hold the post with her and two villagers
   for six seconds to turn its banners teal, gain 35 Timber and keep sight of the surrounding land.
3. Travel on to The Narrows, Saltwick and Grudge Hall. A patrol can send an unsupported group back
   towards the meadow. Supply caches can be collected once each.
4. Click the minimap or regional chart to look around. **Home** returns the camera to the settlement.
   **F** finds Yrsa without changing the selection. **K** frames all of Ravenfjord. **V** switches to the harbour close-up.

### Grow the village

![Ravenfjord and the eastern meadow](docs/art/settlement.png)

- Click a worker, Shift-click to add or remove one, drag a box around a group or double-click to select all.
  Gold diamonds mark idle workers. The harbour starts with four workers on duty and two idle.
- Right-click open ground to move, or right-click the barley field, spruce grove or ore seam to work.
  The command bar offers the same jobs. Workers bank each load at the Great Hall or a nearer storehouse.
  Yrsa gives nearby harvesters four extra Grain per trip.
- Hold **Shift** and click another job to queue it. While selected villagers build a house,
  Shift-click the spruce grove. The builders finish the house before gathering Timber. Add Ore
  and they deliver one load of Timber each before switching to mining. The last gathering job repeats.
  The **Up next** bar shows queued jobs. A normal order replaces the queue, and **Stop** clears it.
- Shift-click ground to queue waypoints for workers, Yrsa or troops. You can also Shift-click an
  unfinished building to queue construction, or hold Shift while placing a foundation to pay and
  reserve it now. Shift-clicking another friendly worker or soldier still changes the selection.
- Press **B** or choose **Build**. Select a building, move the preview over the eastern meadow and click
  a clear site. Press **Esc** to back out. Several builders finish faster. Select a site to cancel and
  recover its materials, or send workers back with a right-click to finish a paused build.
- Click the **Great Hall** to train a villager for 25 Grain. Housing starts at six and tops out at twelve.

| Building | Cost | Effect |
|---|---|---|
| Barracks | 30 Timber | Supports ten troops, up to sixteen across all barracks |
| House | 25 Timber | Adds three spaces for villagers |
| Farm | 35 Timber | Doubles the base Grain per load. Builders start harvesting when it opens |
| Storehouse | 45 Timber and 10 Ore | Accepts nearby deliveries of all three resources |

### Harbour life

- On a Mac, scroll with two fingers to pan. Pinch or hold **Option** while scrolling to zoom around
  the pointer. The **?** controls let you switch scrolling between pan and zoom. This choice is saved
  in this browser when local storage is available. You can also right-drag or use **WASD** to pan.
- Nothing starts selected. Click Yrsa to select her, then right-click a destination. Click empty
  ground or press **Esc** to clear the selection. **Form party** explicitly includes Yrsa.
- Click animals and harbour folk to greet them. Click the red float for an extra herring per trip.
  The stalls and timber pile show lifetime harbour deliveries for this session. The top bar shows available stock.
- Double-click Yrsa, click her selected portrait or press **Space** to inspect the wardrobe. Drag to turn her. Press **1** to **4** to
  preview her outfits. These previews are independent of the economy.
- **H** hides the interface. **?** opens the controls. Sound starts muted.

Progress resets when you reload. Earned age upgrades and saving are still planned.

[Harbour close-up](docs/art/market-day.png) · [The Legend outfit](docs/art/legend.png) ·
[The four 3D models](docs/art/yrsa-models.png) · [Game design](docs/DESIGN.md) · [Viking creative brief](docs/VIKINGS.md)

## Development

Pushes to `main` run the checks in [Publish Ravenfjord](.github/workflows/pages.yml).
GitHub Pages serves the production build from `dist` after verification.

- `bun run verify` runs strict type checking, lint, simulation tests and a production build.
- `bun run test:e2e` exercises the harbour, economy, expedition and army controls at 1280×720. Playwright starts or
  reuses the local server on port 5187. It uses Chrome by default. Set `PW_BROWSER=chromium` for Playwright's installed Chromium.
- With the server running on port 5187, `node tools/look.mjs m` captures the settlement and regional map
  in the system temporary directory. Set `GAME_URL` to test another local address.
  `node tools/strategy-look.mjs farm` captures construction. Omit `farm` for the expedition to Fox Pass.
  Run `node tools/battle-look.mjs` to fast-forward both economies and capture the march on Frostholm.
