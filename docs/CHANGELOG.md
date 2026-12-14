# Changelog and agent handoff

Several coding agents (Claude Code and ChatGPT/Codex) work on this repository in turns. Each one adds a dated entry
here when it finishes a batch, newest first: what changed, where it lives, what was checked and what is still open.
Read the latest entries before starting, so you build on the current behaviour instead of undoing it.

## 2026-12-14 · Codex · camera, graphics and Horizon integration

- `src/cameraInput.ts`, `src/game.ts`, `src/main.tsx` and `src/data/harbour.ts` add edge panning,
  Space-drag and wheel support. Browser settings use `ravenfjord.scroll` and `ravenfjord.edgeScroll`.
- `src/data/graphics.ts` defines High (default), Medium and Low. `ravenfjord.graphics` saves the choice.
  The renderer adjusts shadows, resolution, sampling and reflections. Hover checks, fog uploads,
  map updates and troop rendering do less repeated work.
- Integrated the House of the Horizon, dynasty paths, units and outposts in `src/data/dynasty.ts`,
  `src/sim/dynasty.ts`, `src/paths-panel.tsx` and `src/render/horizon.ts` with the playtest batch.
  Wall previews allow gates over walls. New walls and gates use `workHP` plus the fort upgrade bonus.
- Combined build passed type-checking, lint, 55 simulation tests and Chrome checks for scrolling,
  quality switching, scouting and queued construction. IdeaPad frame rates and Edge remain unverified.

## 2026-12-14 · Claude Code · playtest batch (PR #1, merged to `main` at 448a1c4, live on GitHub Pages)

Commits: `1acb03f` two-click walls, retaliating troops, mortal villagers and a hall scout · `2c801c7` route chases
around obstacles and record a local play log · `448a1c4` hexagonal mage hall, cinematic falls and collapses, and unit
spacing.

### Controls and interface

- **Walls, gates, roads, bridges**: click once to set the start, release, move the mouse, click again to place the
  line. A green or red ghost previews every section. Shift keeps the end as the next start; right-click, Ctrl or
  Escape cancels the start. Logic: `aimStart` signal and `lineWork()` in `src/realm.tsx`, aiming in `src/game.ts`,
  ghosts in `src/render/realms.ts`, spot list from `workLine()` in `src/sim/realm.ts`.
- **Shift places several buildings**: holding Shift keeps the build plan after a placement; releasing Shift (or the
  window losing focus) clears it. The villager builds each queued site in turn. `place()` and `releaseShift()` in
  `src/strategy.ts`.
- **U upgrades** the selected hall or building group (`upgrade()` in `src/strategy.ts`, refusal text in
  `src/i18n/battle.ts`).
- **Hover names**: Berserker and Cavalry (and every troop) now show their own name through `troopName()` in
  `src/i18n/battle.ts`.
- **Villager counts per resource** appear as small badges on the resource bar and on the crew panel's resource
  buttons when a villager is selected (`crews()` in `src/sim/settlement.ts`, `.crew-count` in `src/style.css`,
  rendering in `src/orders.tsx`).
- **Royal Library / reading room**: finished studies sink to the bottom of the list (`src/orders.tsx`,
  `src/court.tsx`).

### Combat

- **Retaliation**: any unit that is struck turns on its attacker (`retaliate` and `provoke()` in `src/sim/battle.ts`).
- **Calling for help**: a struck troop alerts friendly troops within `melee.call` (9) and a struck building within
  `melee.buildingCall` (16); they chase up to `melee.leash` (15). Queens and scouts are not drafted.
- **Villagers are mortal on both sides**: raiders hunt our villagers and our army hunts Frostholm hands within
  `melee.hunt`. Villagers have `melee.villagerHP` 45, hit back for 4, heal slowly when calm, downed Frostholm hands return after
  `melee.handReturn`. Dead villager slots use the existing `aboard === -1` convention.
- **Damage map ids** (`src/sim/battle.ts`): fighters positive, queens -1/-2, our home -3, Frostholm buildings
  `-1000 - id`, our sites `-2000 - id`, our villagers `-5000 - workerId`, Frostholm hands `-6000 - index`.
- **Pathfinding**: chases and approaches test a straight line with `openLine()` (`src/sim/terrain.ts`) and otherwise
  take a `journey()` detour round buildings, Frostholm's keep and nature. `spread()` eases bunched units apart onto
  standable ground. Units may walk anywhere that is not a resource, obstruction, nature or a building.
- **Scout rider**: trained one at a time from the main hall (grain 45, 8 s). Weak (50 HP), fast (7.2), wide sight
  (`battle.scoutSight` 21). Retrain it when it dies. Kept out of the army counter and research bonuses. Data in
  `ranks.scout` (`src/data/battle.ts`), sim in `riders`/`scoutError` (`src/sim/battle.ts`).

### Economy and balance

- **Posts** are captured by any three villagers or troops (`region.holders` 3); the queen is no longer required
  (`src/sim/scouting.ts`, strings in `src/i18n/coast.ts`).
- **Auto-gather stays local**: when a resource runs out, villagers move to the nearest one of the same kind within
  `economy.autoReach` (18) instead of crossing the map (`closest()` reach argument in `src/sim/resources.ts`).
- **Sturdier buildings** so a raid no longer razes them in three blows: `campaign.hitPoints` 54 → 150, `levelHP`
  28 → 75 (`src/data/expansion.ts`); frontier `structureHP` 90 → 180 and new `workHP` per wall, gate, road, bridge,
  temple (`src/data/saga.ts`). Numbers recorded in `docs/BALANCE.md`.

### Play log (telemetry)

- `src/telemetry.ts` records each match locally: war, coast, age, hall, built, razed (with hits, seconds and HP),
  trained and fallen events, plus a sample every 30 s and idle time. Kept in `localStorage` key
  `ravenfjord.playlog.1` (last 10 matches). Nothing leaves the browser.
- Main menu has a Play log panel with insights and a download button (`src/menu.tsx`, `src/i18n/telemetry.ts`).
  `window.__playlog` exposes it for tests. `bun tools/playlog.ts <file.json>` pools downloads into balance findings.

### Visuals

- **Hex Appeal (sanctum)** is now a six-sided mage hall with gold ribs, teal lancets, a plum spire, a crystal,
  obelisks and a floating sigil ring, so it no longer looks like the Shade Tower (`hexHall()` in
  `src/render/guilds.ts`).
- **Cinematic falls**: new pooled sprite particles in `src/render/effects.ts` (chips, sparks, dust, embers, soul,
  debris, flash). Troops topple and sink (`src/render/war.ts`), villagers fall (`src/render/workforce.ts`), buildings
  collapse in dust and debris (`src/render/homestead.ts`, `src/render/frostholm.ts`), trees shiver when felled, and
  chopping, mining and building throw chips and sparks.

### Checks

- `bun run verify` (typecheck, lint, 55 sim tests, build) passes. New sim tests in `tests/sim.test.ts` cover
  neighbours answering a call, raiders killing villagers, three villagers claiming a post, one scout at a time,
  grove reach, chasing round Frostholm Hall, play log hit counts and troops easing apart.
- Headless browser check: wall line with preview, villager death, play log panel, scout training, U upgrade,
  Cavalry hover label, Shift placement and collapse effects all worked with no page errors.
- Playwright e2e: 6 of 10 specs time out in this cloud container's software renderer. The same specs fail identically
  on the earlier commit `7cfff5e`, so this is the environment, not a regression. Run e2e on a real GPU before trusting
  it either way.

### Open or worth a look

- Balance of the new HP numbers and villager mortality needs real playtests; use the play log to judge it.
- Post-build retargeting for villagers still searches the whole map (only depletion and demolition use the 18 reach),
  because limiting it broke the field test.
- The screenshot referenced for the wall request and the personal notes RTF were not reachable from the cloud
  session, so check the RTF items against this list on the local PC.
