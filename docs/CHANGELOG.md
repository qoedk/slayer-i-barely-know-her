# Changelog and agent handoff

Several coding agents (Claude Code and ChatGPT/Codex) work on this repository in turns. Each one adds a dated entry
here when it finishes a batch, newest first: what changed, where it lives, what was checked and what is still open.
Read the latest entries before starting, so you build on the current behaviour instead of undoing it.

## 2026-12-14 · Claude Code · Amazons, Samurai and the Jaguar Court are playable

Three of the planned courts are in the game. Pick one under Match setup, Civilisation. Shinobi is deliberately not
built. The rival is still Hilda's Vikings whichever court you play.

- **Data seam.** `Faction` is now `0 | 1 | 2 | 3 | 4`. `houses` in `src/data/dynasty.ts` is a typed row per court
  (mount, the caster it gives up, champion and its age, its one building, and the flags `camps`, `stances`,
  `canopy`). `courtly` says which troops belong to one court; `allowed(s, kind)` in `src/sim/dynasty.ts` is the one
  question the sim and UI ask. Every tunable for the three rules is in `courts` in the same data file. The old
  `sun` flag is gone; Horizon behaves as before.
- **Amazons, Strike Camp.** Houses, barracks, ranges, mage halls and storehouses fold into a wagon (`{ type: 'camp',
site, target }`, `Site.camp`, `campError`, `wagons` in `src/sim/settlement.ts`): 6 s to pack, rolls at 2.4, 8 s to
  pitch, 40% health on the road. It keeps its id, level and queue, houses nobody while packed and cannot be
  cancelled for a refund. Units: Horse Archer (range, or the coin slot; looses at 60% power while riding), Sibyl for
  the Fjord Mage (Second Sight: ranged hits +20% for 6 s, sight 16), champion Poultry in Motion (crows every 20 s
  to slow foes within 5).
- **Samurai, Stances.** New building Dojo trains Samurai and Mounted Samurai. `{ type: 'stance', ids, stance }`:
  Stillness (slower, 30% less ranged damage, cannot be slowed) or Storm (faster, +20% dealt, +15% taken), locked
  for 6 s. Onmyoji for the Warlock (allies in her reach take 25% less). Champion The Empty Suit (no curses, no
  healing).
- **Jaguar Court, Canopy Paths.** Its troops (not siege engines, not the queen) path through forest:
  `underCanopy` in `src/sim/terrain.ts` switches `journey`, `nearest` and `openLine` to a second lattice around one
  unit's own path work, then off again. Rivals do not target a unit in the trees from more than 3 away. Jaguar
  Warrior and Mother of Pounce double the first blow and recharge after 5 s under trees. Mirror Witch for the
  Witch (heals; Self-Reflection returns 30% of a foe's damage). New building Floating Garden: a farm that must
  stand at the water's edge and yields a fifth more.
- **Names.** Court names, taglines, cities, preset queens, capital names, six realm power names, building puns and
  ship puns are in `src/i18n/dynasty.ts` (`punFor(court, kind)`); troop names and tips in `src/i18n/battle.ts`.
  Clean mode still shows the plain names. Each court keeps its own saved queen (`src/profile.ts`).
- **Look.** None of their own, at the owner's request: a first set of court models was removed the next day. The
  three courts wear the northern buildings, trees and queen; their troops wear the shared uniform (casters the
  robe, Horse Archers and Mounted Samurai the cavalry horse); the Dojo borrows the barracks model and the Floating
  Garden the farm. A struck camp shows as the building itself moving. Art for all of this is open and the owner's
  to direct.
- **Checked.** `bun run verify` passes with 69 sim tests (six new: rosters, Strike Camp, stances and the ward,
  canopy paths and pounce, the garden, and a replay of each court). Loaded all three in headless Chromium with no
  console errors; drove Strike Camp, stances and the training lists by mouse.
  Playwright e2e was not run.
- **Simplified against `docs/CIVILISATIONS.md`, on purpose.** There is no Stable (Horse Archers train at the
  range), no 20% tent health cut and no walls rule; the age techs (Parting Shot, Folded Steel, Cutting Remarks and
  the rest) are not in; the queen's four powers and two personalities per court are not in, only the six realm
  power names; stances do not reach the queen; the Jaguar queen does not walk the forest; the garden stands on the
  shore, not on the water; the Sibyl's mark does not lift fog; the stance switch is a one second pause before the
  next blow rather than a visible wind-up. The new casters apply their marks on every hit; the older schools still
  curse only in sieges, as before.
- **Open.** No balance pass yet: numbers are the plan's first guesses. Hilda does not know how to answer the new
  units. No voice lines are wired (the `AMZ-`, `SAM-` and `JAG-` candidates in the dialogue bible are unapproved).
  Stage names are still uncleared and the Jaguar Court still needs its cultural review before release. The button
  art reuses existing icons. The location banner still shows the longship crest.

## 2026-12-14 · Claude Code · Royal Library pass on the eight courts (docs only)

- `docs/DIALOGUE_BIBLE.md` gains section 17: a tone ruling from the owner (cheeky, not crude: no genital or sex-act
  puns in new names), a naming ledger with tiers and lineage, a quick living-performer search of the sixteen preset
  stage names, voice briefs and 72 keyed candidate lines (`AMZ-`, `SAM-`, `SHI-`, `JAG-`, `JAD-`, `RAJ-`, `DRO-`,
  `TID-`).
- `docs/CIVILISATIONS.md` updated to match: fifteen crude names replaced, four stage names retired (three sat too
  close to living performers, one used a quarantined accent pun).
- Open: lines are candidates, not approved. The search is a first sieve, not clearance.

## 2026-12-14 · Claude Code · plan for the other eight civilisations (docs only)

- New `docs/CIVILISATIONS.md`: faction sheets for Amazons, Samurai, Shinobi, Jaguar Court, Jade Throne, Rajmata's
  Court, Drowned Crown and Tidal Mount. Each has one broken rule with counterplay, a unique building, a roster with
  first tuning numbers, age techs, a queen (presets, four looks, four powers, two personalities), names for the six
  realm power slots, cities, building puns with clean names, ships, read seeds, exclusions and reviewers.
- Section 11 lists the simulation each court needs and a build order. Nothing in `src/` changed.
- `docs/DESIGN.md` section 7 links to the new file.
- Open: the faction data seam and dedicated cavalry come first; no stage name is cleared; read seeds still need
  Royal Library ids; Jaguar Court, Rajmata's Court and Jade Throne need cultural review before any casting. The
  personal notes RTF is not in the cloud checkout, so it was not read this session.

## 2026-12-14 · Codex · show the running version and revision

index.html, vite.config.ts and style.css show the Pages commit. Ignored personal notes. Dedicated cavalry remains open. Checked with bun run verify.

## 2026-12-14 · Codex · camera, graphics and Horizon integration

- `src/cameraInput.ts`, `src/game.ts`, `src/main.tsx` and `src/data/harbour.ts` add edge panning,
  Space-drag and wheel support. Browser settings use `ravenfjord.scroll` and `ravenfjord.edgeScroll`.
- `src/data/graphics.ts` defines High (default), Medium and Low. `ravenfjord.graphics` saves the choice.
  The renderer adjusts shadows, resolution, sampling and reflections. Hover checks, fog uploads,
  map updates and troop rendering do less repeated work.
- Integrated the House of the Horizon, dynasty paths, units and outposts in `src/data/dynasty.ts`,
  `src/sim/dynasty.ts`, `src/paths-panel.tsx` and `src/render/horizon.ts` with the playtest batch.
  Wall previews allow gates over walls. New walls and gates use `workHP` plus the fort upgrade bonus.
- Merged the ships batch below. Both outposts and secondary halls can train workers. Hilda's
  age-based roster supports the dynasty counter picks in `src/sim/battle.ts`.
- Final build passed type-checking, lint, 63 simulation tests and Chrome checks for scrolling,
  quality switching, queued construction, rally points and team setup. IdeaPad frame rates and Edge remain unverified.

## 2026-12-14 · Claude Code · ships, expansion and a stronger Hilda (second batch)

Branch `claude/admiring-dijkstra-coz9sq`. Commits, oldest first: troops engage on sight · auto-scout · second Great
Hall · steerable ships · Hilda's war council, then docs.

### Combat reflexes

- **Attack-move is the default stance** (`realm.stance` starts at 1 in `src/sim/realm.ts`). Idle troops, and troops on
  an ordinary move under Attack-move, Patrol or Defend, engage any enemy within `melee.acquire` (7) and call comrades
  within `melee.call`. `acquire()` and `engages()` in `src/sim/battle.ts`. A recall or the plain March stance walks
  through. Assaults keep their siege logic.
- **Villagers fight back.** A struck villager and others within `melee.villagerCall` (4.5) answer the raider with
  `melee.villagerDamage` until it leaves `melee.villagerLeash`. Each blow calls nearby troops. `militia()` in
  `src/sim/battle.ts`; workers carry `foe`, `alert`, `swing`, and `economyTick` skips them while fighting.
- **Formation on arrival.** `muster()` gives troops sent to a rally flag (barracks, hall scout, war-table recruits)
  their own slot, front row first. March orders skip formation slots that snap onto the same ground cell.

### Scout

- **Auto-scout**: button on the army panel and key **E** (`desk.explore`). Order `{ type: 'explore', ids }` toggles
  `Fighter.explore`; `explore()` in `src/sim/battle.ts` rides to the nearest never-seen reachable cell found by
  `seek()` in `src/sim/terrain.ts`, keeping `melee.scoutBerth` (16) from hostile halls. Any other order clears it.

### Second Great Hall

- New plan kind `hall` in `src/data/settlement.ts` (80 Grain, 140 Timber, 40 Ore, 30 s, Viking age). Placement
  refuses `crowded` within `rules.hallSpacing` (34) of another hall. It gives `rules.hallBeds` (6), takes all
  deliveries (`deliver()`), shoots like a tower, and trains villagers at its door: `{ type: 'train', site }`, with
  `births` now `(boolean | number)[]`. Rally flag per hall. Panel in `src/orders.tsx`.

### Ships

- `Ship` in `src/sim/realm.ts` gains `port`, `grounds`, `catch`, `timer`, `drop`. Kinds: `transport` 0, `warship` 1,
  `fisher` 2 (`campaignRules.ships` in `src/data/saga.ts`).
- **Fishing boats are real ships.** The harbour's Build boat (court `launch`) now calls `launch(s, site, fisher)`.
  `fish()` sails to the grounds, fills for `boat.haul` (18 s), returns and banks the catch. Old saves keep their
  abstract `fleet.trips`; `boats()` in `src/sim/court.ts` counts both.
- **Steering**: click or box-select ships (`desk.fleet`, `selectFleet`), right-click sea to `sail`, shore to `beach`
  (transport lands passengers on arrival), enemy to close on it. Right-click a ship with troops or villagers selected
  to `board` (they walk to the shore, `embark()` loads them). Fleet panel with Land passengers and Drop anchor.
  Harbour panel also builds transports and warships. Selection rings and kept headings in `src/render/realms.ts`.
- **Warships** fire `warshipArrows` (3) plus embarked archers, and bombard Frostholm buildings when no unit is in reach.
- **Fog**: every ship reveals `shipSight` (16).

### Hilda's AI

- `warlord` in `src/data/battle.ts` holds every number. `armyCap()` grows per minute; `quarters()` finds courtyard
  spots past the five sentry posts; `treasury()` adds bonus income and hires harvesters (hands beyond three reuse the
  three harvest rounds, `i % 3`); `raids()` and `advance()` stage, launch, hand over after `waveLife` and retreat
  waves (`war.wave`, `war.waveCount`); recruits follow `warlord.roster` by her age.
- `settle()` in `src/sim/realm.ts` founds an outpost town (`outpost: true`) on the most open clearing near Frostholm,
  reusing the existing realm town logic. Named "Hilda's outpost" in the war table; hidden on the map until seen.
- Research behind it, in short: AoE-style AI scripts set unit caps by difficulty, wait until a group has piled up
  before attacking, retreat a failed attack, and stage forces so they do not arrive one by one.

### Checks

- `bun run verify` passes: typecheck, lint, 63 sim tests, build. New tests cover engaging on sight, villagers fighting
  back, rally formation, auto-scout, the second hall, fishing boats, boarding and beaching, warship fire, ship fog and
  a ten-minute Hard Hilda.
- Browser checks: ship selection, sailing, boarding and landing by mouse; harbour and Great Hall panels; Auto-scout
  button and E; Frostholm's massed army and the outpost after a fast-forward.
- `bun tools/balance.ts` results are in `docs/BALANCE.md`. Hilda is now clearly harder: a six-minute rush no longer wins
  on Easy or Medium.

### Open or worth a look

- Hilda builds no ships, so warships only fight units and buildings near the shore.
- Waves may feel strong on Easy for new players; tune `warlord.waveBase` and `armyGrowth` from real play logs.
- Fishing boats have no crew and are not counted in population.
- Playwright e2e was not rerun this batch (it times out in the cloud's software renderer, see the entry below).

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
