# Nine realms for random skirmishes

Design and implementation notes · 15 December 2026

**Playable locally** · Coast, Delta, Petal Bay, Bronze Downs, Midnight Canopy, Jade Stair,
Blossom Sound, Monsoon Gardens and Mistbound Mount. The last six use terrain IDs 3–8 in [landscapes.ts](../src/data/landscapes.ts). Every current court
can play them. Both courts can start in any quadrant. Watchposts and caches retain their coordinates.
Fresh nonzero seeds use setup.starts version 2. A seeded draw places the harbour, keep and extra camps on
the navigation grid. The two main halls must be at least 100 units apart. Extra camps have a
48-unit exclusion radius. Each candidate must pass the route checks before player bridges are
applied. After 32 unsuccessful layouts the generator uses the regional starts as a fallback.
The remaining map families and further fairness limits below are proposals.

**Blossom Sound, Gardens and Mount** · Tested all three modes with seeds 0–39 on each map.
All 360 layouts passed checks for reachable objectives, extra camp supplies and home berths.
Rival guards reached the home gate in 182–234 seconds in twelve Medium duels on seeds 0, 1, 42
and 983. Blossom Sound had a water route from the first berth to Fan Cape on seeds 0–119,
cycling through the modes. A ferry landed two workers on seeds 0, 42 and 981 in duels.
The Mount has permanent causeways. Its mist leaves scouting and visibility rules unchanged.

**Downs, Canopy and Stair** · Tested seeds 0–39 in each of the three player modes on each new map.
All 360 layouts had access to the rival court, neutral objectives and extra camps. Both starting
berths were legal. In twelve Medium duels on seeds 0, 1, 42 and 981, a rival guard reached the home
gate area in 182–234 seconds. These runs verified navigation. They do not establish win rates.
Next compare expansion timing, resource deliveries and defence across the three regions.

**Give each map a recognisable strategic shape. Let the seed decide where the courts, routes and opportunities lie within it.** A player choosing the Sun Delta should expect a fight over crossings and still need a scout to find them. Any court can play any map. Changing queen, rival or difficulty should leave the geography alone.

## Original map concepts

The first three draw on playable courts. The remaining six use the proposed roster in [Design](DESIGN.md#7-factions). These are family concepts. Japan has two playable layouts, the original five bridges of Petal Bay and the open water of Blossom Sound. The Pearl Chain still needs transport AI.

| Map and inspiration | What you see | What changes with the seed and what you fight over |
|---|---|---|
| **The Shattered Coast** · Vikings | Snow on spruce, blue shadows, slate headlands and black water | Cut one or two deep fjords into a continuous mainland. Start in separate sheltered coves. Take the short exposed headland road or the longer inland timber route. |
| **The Sun Delta** · Egypt | Ochre bluffs, bright green banks, reed beds and silty turquoise channels | Move the fork and stagger the fords. Start on dry terraces. The central island offers ore, while an upstream crossing lets an army bypass it. |
| **Blossom Sound** · Japan | Blossom drifting over dark pines, volcanic stone and pale beaches | Vary the arc of a horseshoe bay and the position of its wooded spurs. The long ridge road hides a flank. The short sea crossing lands near the timber cache on Fan Cape. |
| **The Bronze Downs** · Amazons | Amber grass, chalk shelves, wind-bent olives and a distant blue gulf | Rotate broad valleys around a low plateau. Open approaches favour movement. The best timber lies in side valleys where riders have less space. |
| **The Midnight Canopy** · Jaguar Court | Dark forest, bright fern clearings, wet black rock and luminous pools | Carve connected glades through heavy canopy. One broad clearing leads to the centre, two winding trails reach the sides. Ore marks the few good sites for a second hall. |
| **The Jade Stair** · Jade Throne | Misty mountain layers, bamboo, green terraces and white cascades | Split mountain ridges with two or three offset passes. The easiest ore route runs through a saddle. A longer valley lets an army turn a defended pass. |
| **The Monsoon Gardens** · Rajmata’s Court | Red earth, flowering groves, stepped pools and rain-bright fields | Chain lakes around raised garden courts. Shift the dry strips between them. Choose between a spacious expansion inland and a smaller one with fishing access. |
| **The Pearl Chain** · Drowned Crown | White sand, coral shelves, teal lagoons and half-submerged stonework | Start on substantial islands with two beaches each. Vary the neutral island chain and the channels between reefs. A fleet can contest the rich middle or sail around it. |
| **The Mistbound Mount** · Tidal Mount | Silver mudflats, salt grass, grey ramparts and a rocky mount in sea mist | Place a central stronghold between two tidal flats. Offset the permanent causeways and keep an outer land bypass. The mount offers a post, the bypass offers supplies. |

Snow, mist, rain and tides are visual in the first release. No seasonal route changes or new terrain bonuses. Keep unit silhouettes readable against snow and forest. Fade obstructing trees and cliffs near selected units. Show walkable causeways, blocked reefs and harvestable groves distinctly at both zooms and on the chart. The landscape belongs to the map, buildings and uniforms to the court.

## Current generation and regression checks

- [Setup](../src/realm.tsx) accepts 0–999999. Check six-digit width, focus and replacement by keyboard, clearing, blank until blur, zero and reroll. Check the resolved value after starting. Keep checkbox styling scoped to checkboxes.
- [Loading](../src/match.ts) preserves `realm.setup.terrain`, mode, seed and `realm.setup.starts`. Seed 0 is Classic. Missing placement version means 0 even for older nonzero seeds. Version 1 uses regional positions. Version 2 draws across both axes. Repeat with the same version and setup. Never upgrade saved positions on load.
- [Terrain](../src/sim/terrain.ts) uses 113 × 63 grid points over 224 × 124 world units. Move gates, roads, build plots, workers, deposits, spawn points, camera, fog, chart, AI targets and recovery together. Resolve `courtPlot` relative to the live keep. Switch layouts in one session to expose stale offsets.
- Test seeds 1–60 across nine maps, cycling modes. The December sweep covered 540 layouts with both halls reaching every quadrant on each map and no fallback. Check distances, legal building space, access to fixed objectives, camp supplies, berths and Fan Cape by water. Also check Classic, a regional save, player bridges and resource depletion after reload.
- In Chrome try `?seed=9&terrain=japan&faction=japan`. Select workers at the upper-right harbour, place a wharf and reload. [Ports](../src/sim/ports.ts) choose a legal water-facing quarter turn. Test all four directions through preview, builder approach, launch, blocked launch retry, fishing and return. Preserve `sites[].facing` and the south-facing legacy mooring search.
- For balance compare travel, deliveries, pressure and recovery across seats. Keep the resolved AI personality fixed when varying seed. A valid layout may still favour one side.

## Proposed controls and generation extensions

The following design ideas include unimplemented controls, scoring and island requirements. The [player guide](../README.md#nine-skirmish-maps) lists the available maps.

Offer **Classic**, **Random map** and **Choose map**. Random draws uniformly from families supported by the selected mode. Choose map rolls a fresh layout within that family. Show a landscape illustration and a short description of crossings and naval importance. Keep actual starts, caches and unexplored paths hidden.

- **New layout** rolls once outside the simulation. Display the resolved family and seed. Accept a typed seed. Keep zero for Classic and use 1–999999 for new rolls.
- **Rematch** repeats the layout and seats. **Swap starts** exchanges duel seats on the same geography. **Shuffle starts** changes only seat assignment for larger matches. A new layout should vary the actual base locations as well as who occupies them.
- **Copy map** includes generator version, family, mode, size, seed and seat assignment. A full replay also needs the resolved gameplay choices and commands. An illustrative map reference is “Petal Bay · Duel · v1 · 482731 · B/A”.
- Keep the existing Coast and Delta generator for all unversioned saves, including nonzero seeds. Preserve old map IDs and old setup links. For new saves store the resolved starting map, stable object IDs and a fingerprint alongside the changing match state. Never silently reroll a saved game.

## Generation order

1. **Choose the large features.** Give each family a small set of authored arrangements of land masses, start regions, routes and objectives. Change their positions, scale within bounds and orientation to suit the rectangular board. Keep separate deterministic random streams for layout, starts, water, resources, objectives and decoration. Resolve random AI personality separately.
2. **Reserve complete settlements.** Sample several candidate sites in each region. Fit the union of home and rival space requirements at every interchangeable seat. Reserve the hall, door, queen, six workers, work routes, rally, camera, starter deposits, scripted building plots, future defence and at least one expansion approach. Allow different local arrangements facing the useful exits. Reject overlaps and clipped footprints.
3. **Shape land and water together.** Draw coastlines around the large land masses, trace rivers from uplands to outlets, then roughen edges with seeded noise. Flood from sea boundaries to distinguish ocean from lakes. Label every connected land and water area separately. Preserve reserved plots. Lay roads through intended passes. Only declared crossings may override water.
4. **Create choices.** Add ridges and forest in clusters outside protected corridors. Place buildable expansions and targets by travel time. Seed resource groups within those areas. Place posts, caches and guards with clear room to approach, gather and capture. Keep IDs stable when scenery changes.
5. **Validate the finished map.** Use actual movement, construction, vision, ship and resource rules. Test both seat assignments. Reject invalid candidates before scoring variety. Fix a narrow pass, move a deposit or carve a cove locally, then rerun all checks. After a fixed budget, for example eight deterministic attempts, use a verified layout for that family and mode. Record the attempt and fallback reason.
6. **Decorate last.** Drive terrain, chart, camera bookmarks, faction scenery, AI targets and place names from the same resolved map. Changing graphics quality must leave the simulation fingerprint unchanged.

## Fair starts and resource rules

Use **equal opportunity with different scenery** as the default. Start with mirrored economic budgets and comparable journeys. Hand-tune visual asymmetry away from the core. The following numbers are proposed playtest limits, pending measurements of the current openings.

| Check | First acceptance target for a land duel |
|---|---|
| Base safety | No initial enemy vision, guard aggro or hostile fire on work routes. Each seat supports both opening build orders and has two usable exits. Verify again after opening buildings go up. |
| First deliveries | Give each seat one persistent grain source, one timber grove and one ore seam. With identical workers, compare time to collect and return each resource. Longer time at most 10% above shorter, allowing one second for rounding. |
| Opening economy | Keep starting stock and prices unchanged. Verify a house, yard and first age payment can be funded locally without caches, sea trade or capturing a post. Measure actual deliveries at minutes 2 and 5. |
| Contact | Measure gate-to-gate travel with the same unit on both Classic maps first. Target 85–115% of their median for standard duels. Check the fastest beach landing too. |
| Routes | Require two genuinely separate approaches beyond the bases. Blocking one crossing must leave a route on standard mainland maps. Test formations through the tightest pass in both directions. |
| Expansion | Guarantee one buildable second-hall site per side with timber and ore. Aim for travel times within 15% between seats. Compare usable plot area and exposure as well as distance. |
| Shared ground | Start with one near post per side and two contested posts. Aim for arrival times within 10% at each contested post. Leave room for three holders and defenders. No free shrine inside a start. |
| Caches | Keep five in duels. Give each side one equivalent nearby reward and one equivalent riskier reward. Place the fifth on neutral ground. Compare contents and guard cost, not just count. |

For a time comparison, use the same test unit, task and load at every seat. Measure elapsed simulation ticks along legal paths including the return leg. A seam behind a cliff can look close and still cost twice as much to work. A point on blocked ground only counts if the unit can actually interact with it.

**Resource placement.** Reserve the opening set first, the expansion set second and contested extras last. Give each side the same total accessible quantities in each safe area. Vary clustering and exposure in neutral territory. Put timber on accessible forest edges, ore at ridge feet and grain on clear ground. Check depletion and the current 18-world-unit automatic retarget range against real paths. Keep visible forest obstacles separate from usable timber nodes.

**Why ore needs a playtest.** One current seam holds 2,500 ore. All three age payments together cost 540 ore before other spending. Adding a central seam alone may give players little reason to leave home. Measure actual depletion and mining throughput before tuning quantities. Give the centre useful posts and alternate routes from day one.

**Other modes.** For three queens, compare all three pairwise journeys, each seat’s two nearest threats and its share of reachable resources. Try three local posts and one central prize. For two versus two, place allies on the same side, match reinforcement times between teams and check both opponents can reach each front. Existing extra camps have different mechanics from the two main courts. Validate those roles separately before enabling a family in either mode.

## Harbours automatically face water

**Move the pointer along the shore and the harbour turns itself. Click once to build.** Show the landside entrance, projecting pier and a subtle launch arrow on the ghost. No rotation key required. Use this rule at home, at expansions and for AI builders.

1. Snap to a legal explored shore plot. At the same anchor test north, east, south and west. Start with quarter turns. On a diagonal shore choose the best legal quarter turn. Consider eight angles later if the footprint and art support them.
2. Require a dry footprint for the building, a reachable worker entrance behind it, a clear pier over water, a mooring and spare launch space. Reject overlap with neighbouring quays. Check continuous water along the pier so it cannot jump a spit of land.
3. Check water connectivity using the same four-way steps as ships. A diagonal touch is insufficient. Prefer access to the open route, then more clear water in front, then the shorter safe trip to fishing grounds. Use a fixed compass order for ties. Never use transient ship positions to choose the angle. Use explored information for the preview so it cannot reveal hidden channels.
4. Save the chosen facing when placed. Apply it to the model, pier, construction preview, worker approach, mooring, launch offsets, fishing trips, trade and rally departure. Recheck the previewed placement on click. If blocked, explain why. A busy slipway queues the launch without rotating the building.
5. For a useful inland lake, allow a clearly labelled **Lake harbour** only where local fishing and return trips work. Exclude puddles. A lake never counts as required sea access. If the outlet is unexplored, show “Waters uncharted” until scouted. The generator can validate full connectivity privately.
6. On legacy saves preserve the existing positive-Z facing. Test straight shores in every direction, corners, narrow channels, opposing shores, two adjacent ports, a blocked launch, reload and a bridge changing navigation.

**Water rules by family.** Guarantee a legal ocean berth per seat on Coast, Bay, Pearl Chain and Mount. Require a common navigable channel for any advertised river trade. On inland maps guarantee equivalent fishing access or omit the benefit for both seats. Compare delivered fish per minute with identical boats. For every ford, bridge and causeway explicitly specify whether land and ships can pass, draw that distinction and invalidate affected routes after construction or destruction.

**Island release gate.** Each home island must fund its first harbour and transport from local supplies alone, currently 80 timber and 10 ore combined before supporting buildings. Reserve a second usable berth for recovery. Verify a continuous route to two distinct landing beaches per enemy home island and a path from each beach to the hall. Test scouting, boarding, unloading, reinforcement, loss of a transport, rebuilding a port and completing victory with the AI on either island. Until then keep true islands out of the random pool. Blossom Sound can test sea shortcuts while keeping a land route.

## Original delivery plan and proposed further tests

1. **Measure Classic.** Record base footprints, delivery times, legal building space, contact time, transport time and shrine access on both maps. Keep seeds 0, 42 and 981 as regression cases. [Earlier match research](LONG_MATCH_RESEARCH.md) varied strategy alongside seed in some runs. Change one factor at a time here.
2. **Prove movable courts.** Give each match its own map data. Move whole settlements, including village paths, camera, fog, spawn points, gates, defenders, AI build and attack targets, hall capture, respawn and scenery. Swap ends on a fixed mainland. Verify old saves, both camera views, minimap and regional chart. Prove automatic harbour facing on all four shores.
3. **First playable set.** Generate Coast duels first, then Delta for crossings and Petal Bay for naval shortcuts. Review several miniature maps per family with starts, route times, legal plots, water areas and resource groups overlaid. Keep the diagnostic view out of normal fogged play.
4. **Expand coverage.** Add Downs, Canopy, Stair, Gardens and Mount. Validate three-queen and team modes per family. Add Pearl Chain after naval victory and recovery work reliably.
5. **Test before release.** Proposed offline sweep of 1,000 seeds per supported family and mode. Log failures, repairs, fallback frequency, position distribution, duplicate layouts and generation time. Require zero invalid delivered maps. Investigate fallback above 1%. Rebuild identical seeds across browsers and after loading other matches. Compare fingerprints, then verify save and reload after bridge changes and resource depletion.
6. **Measure seat bias.** Start with 30 seeds per family, each played twice with the same factions, strategies and difficulty occupying opposite seats. Include mirror matches and all three playable courts. Log first delivery, first age, first raid arrival, expansion, shrine income, casualties, idle boats, game length and winner. Compare paired outcomes by geographical seat. Treat small samples as diagnostics. Inspect outliers with human players before adjusting thresholds.

### Research behind the choices

- [OpenRA’s map generator announcement](https://www.openra.net/news/playtest-20260222/) separates biome, player count, symmetry and resources. Keep these independent internally while exposing a short list of recognisable families.
- [Multiobjective Exploration of the StarCraft Map Space](https://www.um.edu.mt/library/oar/bitstream/123456789/29280/1/Multiobjective_exploration_of_the_starcraft_map_space_2010.pdf) measures traversable base distance, resource access and safety, and chokepoints. Adapt those measures to worker round trips, building space, posts and shipping. The numerical limits above are local proposals.
- [Red Blob Games’ Mapgen2](https://www.redblobgames.com/maps/mapgen2/) demonstrates shaping islands for gameplay and relating elevation, drainage and vegetation. Use those relationships to make river valleys and coasts legible on the existing grid.
