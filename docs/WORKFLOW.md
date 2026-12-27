# Ravenfjord development and regression checklist

Use the sections affected by the change. These checks come from the 15 December 2026 sessions.
The [design](DESIGN.md) describes the game, the [changelog](CHANGELOG.md) records individual builds
and the [roadmap](ROADMAP.md) separates unfinished work from the playable game.

## Reproduce the match first

- Record revision, court, rival, terrain, mode, seed, placement version, difficulty changes and resolved AI style. A seed alone cannot reproduce a battle. Retain the save or orders and starting choices too.
- Set both sides explicitly in browser fixtures. Try `?faction=japan&rival=egypt&terrain=japan&seed=9` for the upper-right Petal Bay start. For Hilda select a Viking rival. A default opponent can change when a court is added. Shortcuts are consumed once.
- Compare a fresh start, restart, old save, current save and a rematch after changing court. Look for leaked labels, clothing, profiles, voices, geometry and routes. Verify what the browser actually loaded.
- Keep gameplay deterministic at 20 Hz. Use stable IDs and iteration order. Roll a new seed at setup. Keep cosmetic randomness, audio, diagnostics and wall time out of simulation decisions. Compare state at equal ticks.

## Test input changes

- Run tests/commands.spec.ts, tests/input.spec.ts and tests/groups.spec.ts. Use a settled camera and measure the same landmark before placement, during a retry and after the easing interval. Keep the fixture where a home crew is off screen. Headless wheel events cover modifier and delta paths. Record trackpad or mouse trials separately with their OS and browser.
- Change bindings in Options and check the title, command hint and tutorial against the new key. Check held keys, conflicting actions, clearing, Escape, resets, focus, forms and pause. Browser keys live under `ravenfjord.keys.1` and camera speeds under `ravenfjord.speeds.1`. No match migration is involved.
- Exercise the mixed-selection fixture and complete national matrix after changing projection, picking, flight height or crew selection. Try real pointer drags from a roof, across the centre of a group and along one unit’s edge. Check control group recall and repeated orders at partially busy buildings.

## Review every visual change

Follow the [mandatory side-by-side review](DESIGN.md#side-by-side-visual-review) even for a single asset in an existing nation. Include actual game views and record the results. Compare all four queen stages together when any one changes.

## Add a civilisation through the white-label registry

Follow the [draft and registration steps](CIVILISATION_TEMPLATE.md). Reuse systems and start each court with blank content. Keep simulation rules in data, visible content in i18n and model selection in the renderer. Append stable IDs. Preserve old profile suffixes, URL slugs, save keys and historic orders. Reset shared text before applying another pack.

- Choose identity from the owning court. Terrain supplies the landscape. Team colours communicate allegiance. Neither determines architecture, names, clothing or voice. Avoid two-way tests that turn every unfamiliar enemy into a Viking.
- Check every court as player, rival and ally, including mirror matches and foreign terrain. Inspect the capital, extra halls, newly founded enemy outposts and captured settlements. Compare the hall, houses, towers, workers, flags, tooltips and chart before and after reload. Test a real expansion as well as a renderer fixture.
- Verify that the AI can afford its opening, reach each plot, train its required recruits and launch a raid. Exercise unique abilities and counters from both sides. Check exclusions, queues, passengers, champion limits, death and recovery.
- Compare unlabelled silhouettes at playing zoom, including workers, ranks, scout animals, ships, trade buildings and all four queen reveals. Inspect the rear view, wardrobe, action poses and placement ghosts. Regenerate portraits from the real models. Review the build menu and accessibility labels.
- Follow the [ElevenLabs recording workflow](CIVILISATION_TEMPLATE.md#queen-recordings). Keep manuscript IDs, captions and the approved voice together. Never substitute computer speech.

## Change maps or movement

Use the [map checks](MAP_GENERATION.md#current-generation-and-regression-checks). Exercise all nine maps across duels, free-for-all and teams. Check classic, regional and current placement. Verify both axes, all quadrants, routes and supply access. Reachability alone cannot establish equal travel times or fair openings.

## Change economy, combat or AI

- Keep general research and age technologies at completed Reading Rooms. Each has three places including active work. Check parallel rooms and independent buildings. Type upgrades share Reading Room slots and cover future construction. Units and specialist research follow order at their building. Test a full library with a free workshop, cancellation, demolition, refunds and old saves. Keep age ceremonies and queen powers separate.
- Count living villagers including passengers, weighted troops and reserved recruits against shared housing up to 200. Barracks add ten beds. Test the last bed, cancellation and boarding. Field troop count differs from population. AI recruitment targets are separate.
- Check paid training through completion at secondary courts too. Test hall defence at half health, interrupted occupation, separate occupiers and post-capture ownership. In teams and free-for-all, check sight reports per opponent, truces, recalls, withdrawals and warnings addressed to the player.
- Compare matched seeds with one variable changed. Measure first contact, affordability, prerequisites, spending, losses, recovery and victory. Separate dispatch from final objective. Count unfinished games separately and remove duplicate seeded styles. Check outposts separately from capital totals.
- [Baseline AI findings](PLAYTEST-OPERATIONS-2026-12-15.md) include lone attackers, weak independent invasions, distant recalls and repeated rebuilding under siege. Compare future changes to the [rematch](PLAYTEST-OPERATIONS-2026-12-16.md) after the muster and rebuilding changes in [military operations](DESIGN.md#military-operations). Check the original siege case on Blossom Sound, seed 981, Hoarder. A reused plot ID can refer to a replacement building.

## Measure and release

- Pair [diagnostic exports](DIAGNOSTICS.md) by match ID. Profile startup, quiet play, real battles and the [300-unit march](PERFORMANCE.md) separately. Compare production builds with the same camera, hardware, settings and visible units. Check matched frames and simulation state. Report frame times alongside draw calls and triangles.
- Run `bun tools/civilisation.ts check` for court changes, `bun run verify` for code and `bun run test:e2e` for browser flows. On a loaded machine investigate timeouts with `bun run test --maxWorkers=1 --testTimeout=90000`. Record failures and reruns. A targeted pass covers only the cases run.
- Review the diff for unrelated concurrent work. Keep scratch notes, auditions and credentials out of Git. Record files, changed keys, checks and open questions in the changelog. Distinguish local, committed and deployed changes. For a Pages release verify the deployment and served revision against the tested build.
