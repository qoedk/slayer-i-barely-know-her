# Roadmap and civilisation handoff

**Public beta, 28 December 2026.** Use the [release checklist](RELEASE_STATUS.md) for the live features, [test record](RELEASE_REHEARSAL.md) for build and browser coverage, and [private playtest guide](BETA_TEST.md) for the next sessions. The [changelog](CHANGELOG.md) records each release. The earlier milestones below preserve the original development sequence.

## Later play and art reviews · 28 December 2026

These five items are planned separately from the [current public beta](RELEASE_STATUS.md).

| Area | What happens in the beta | What to try next |
| --- | --- | --- |
| Villagers | Clothing and tools vary. The three fantasy workforces still use the common villager body and limbs. | Give the Dandy Lions faerie workers, the Higher Jellies floating jelly workers and the Motherboard machines. Check workers from behind, idle, building and carrying each cargo. Compare both owners at home and in occupied and newly founded towns. Keep the selection outline aligned with each body. |
| Ground cover | A finished fantasy building can reveal an individual patch. The patch grows briefly on completion and scales with improvements. | Start small, spread over time and join neighbouring patches until the original ground between them is covered. Compare 35% and 50% beyond the footprint at the same playing zoom. Check isolated and adjoining sites, demolition and capture before choosing. [Ground rules under consideration](THREE_COURTS.md) remain separate. |
| Disband | **Disband party** ends the escort arrangement and leaves the members alive. | Offer a separate action to remove a single unit or several, including spare transport ships. Show the eligible count before confirming. Protect loaded transports and passengers, and recheck eligibility when confirming. |
| Harbour collection | Each harbour can switch its fleet between fish and driftwood. Individual boats accept a manual route. Returning boats deliver the cargo already on board. | Add **Fish**, **Wood** and **Balanced** per dock. Assign both existing boats and new completions. In Balanced keep the two counts within one boat. Check odd and even fleets, losses, cargo in transit, a second harbour, changed settings and reloading. |
| Medium and Hard | [Scripted results](RELEASE_TRIALS.md) cover several openings. They do not establish how the rival feels to a person. | Replay the [operations](PLAYTEST-OPERATIONS-2026-12-16.md) and [Hard rematch](PLAYTEST-HARD-REMATCH-2026-12-16.md) scenarios. Record expansions, actual contacts, construction, unused stock and rebuilding after a defeat. Compare collection rates, Great Hall tiers and age prices together. Include real player feedback. |

## WIP campaigns

Develop each [WIP campaign](../campaigns/README.md) in its own folder under `campaigns/`. In eight chapters of [Return to Sender](../campaigns/Campaign%20-%20Bring%20Your%20Own%20Crown/README.md), a trusted ally lures the queens away from their capitals. In twelve chapters of [Neighbourhood Takeover](../campaigns/Campaign%20-%20Neighbourhood%20Takeover/README.md), the guests judge a war as a beauty pageant. The opening orders decide whether Shah or Sari goes out first. Each campaign has three final battles and endings shaped by earlier orders. See [six routes to try](../campaigns/README.md#six-routes-to-try) and the [prompt to build both campaigns](../campaigns/BUILD_BOTH.md).

[The Garden Party](GARDEN_PARTY.md) is the earlier nine-mission production proposal. It remains separate from the two WIP stories.

## Earlier milestones and review questions

[Three new courts](THREE_COURTS.md) records the first visual terraforming pass. Test boundary effects, regeneration, repair rates and transport balance separately before adding area bonuses.

Start with [Phase A · Polish and usability](UX.md#phase-a--polish-and-usability). The cinematic, main menu, skirmish setup and shared pause options are implemented. Playtest the local A0–A4 controls and technology tree (**L**) in a guided match. Walls, gates and construction are next.

All 20 courts are playable. Review each brief for identity, signature mechanic, counterplay, economy, age unlocks, powers and an affordable AI opening. Use the [authoring workflow](CIVILISATION_TEMPLATE.md) and [side-by-side design review](DESIGN.md#side-by-side-visual-review) for every new or revised asset.

## Phase C · Gameplay depth

Follow the [implementation and playtest plan](PHASE-C.md). The local build includes workshop research, finite fields, paid AI scouting, Hard fortifications and naval operations. The latest local checks cover reserves, paid replacement queues, twelve landing trials and an intercepted crossing. Next collect the human sessions and audit full match spending. The plan includes the 16 December player export and longer match criteria.

## Phase D · Guided first match

Test the Haus of Tutorials with a first-time player. Record where they stall, skip, need the shortcuts or lose track of their army. Check that they can start a normal match afterwards without Mother. Review the gap between the tutorial grant and the ordinary economy.

## AI priority · Opponents who build civilisations

Player observation, 16 December: rivals produce troops in place, raid, then stockpile idle armies. They rarely use the full building roster. Treat this as a behaviour problem even when win rates are close.

- Give each court an economic plan that changes with terrain, scouting and losses. Send workers to useful deposits, expand near resources and protect supply routes. Give settlements recognisable districts and new rally points as the frontier moves.
- Build for a purpose. Use ranges, forges, libraries, shrines, siege workshops, harbours and court-specific buildings when useful. Budget for staffing, training, research, age advancement and repairs. Check what each building actually produces.
- Give surplus troops jobs between attacks. Scout, escort, patrol, reinforce a threatened settlement, defend an ally or muster for a specific objective. Regroup after losses. Keep a reserve appropriate to threats.
- Compare identical seeds across all 20 courts, independent villages and teams. At 5, 12 and 25 minutes log active buildings by type, unused production, upgrades, resource surplus, expansions, idle army time, raid intervals and recovery. Watch replays for repetitive layouts and behaviour before adjusting difficulty.

## Phase 1 · Playable Viking skirmish and controls

The repository has the playable RTS loop, including selection and Shift queues, rally points,
worker repair, construction on valid explored land, library and forge research, age architecture,
hall and tower defences, demolition, post rewards, hall capture, and pause, save, load, restart,
victory and defeat. It also has seeded duel, free-for-all and 2v2 skirmishes, difficulty settings,
local play logs, and prior balance and performance runs. See the [changelog](CHANGELOG.md) and
[balance notes](BALANCE.md) for what those runs covered.

| Recent update | Status and remaining verification |
|---|---|
| Camera and graphics | Edge pan, Space-drag, wheel controls and quality presets are in main. Newer changes stop camera tracking on orders, keep order controls in view and adjust the vertical edge zones. Check the physical dock and trackpad experience on the user's Mac, and frame rate on their IdeaPad. |
| Queen recovery | The fallen queen is hidden and cannot be selected until her staged return. Check the timing in play. |
| Workers and resource pacing | All six starting villagers gather at the meadow entrance idle. Wood and ore deposits start at 2,500; forests regrow and mined ore stays depleted. Late upgrades affect gathering pace on both sides. Fields hold 3,000 Grain. Automatic replanting costs 500 Grain once per plot and the standard farm price each cycle. Reassess the economy in real matches. |
| Building menu and resource HUD | Build plans are grouped by purpose. Gold opens trade and Aether shows income and shrine steps. Verify compact-screen fit. The version and revision are shown in-game. |
| Walls and gates feedback | Wall lines are implemented as click start, release, move, click end. Gates are currently single placement, including replacement over a wall. The new screenshot asks for two-click walls and gates. Confirm the wall interaction still works in play and confirm whether gates should also be drawn as lines. |
| Cavalry feedback | At Banner, select a completed Barracks and find Cavalry, or use War table → Army. It costs 15 Gold and 20 Grain and uses two population. Vikings use a mounted role that shares Berserker combat stats. Egypt gets a Chariot. The Great Hall's Scout rider is separate. Check discoverability and whether the mounted role needs further differentiation. |

## Phase 2 · Depth for Vikings and a playable Egypt prototype

| Agreed item | Local behaviour | Still open for review or playtesting |
|---|---|---|
| 1. Magic and mythology | Aether, shrines at captured Ley Stones, Wizard, Mage, Warlock, Witch, Warden and faction champions. Egypt adds the Obelisk and Solar Adept. | The prototype covers damage, slow, curse and healing. Warlock summons and the broader spell ideas are targets, and some magic and champion labels still need a faction pass. Verify role clarity, Aether pacing and counterplay. |
| 2. Queen powers | **Royal paths** offers one of two permanent choices per level of the primary hall, across three hall levels. Aether activates the chosen powers. Secondary halls do not grant extra choices. | Test choices and save/load end to end for all 20 courts. The larger creator, equipment and perk overhaul is deferred. |
| 3. Branching research | Choose one of two age technologies at a completed Reading Room, separate from the queen's hall choices. Economy, troop and magic branches are wired into the simulation. | Check that both choices stay useful on multiple seeds and that their tooltips match the actual effects. |
| 4. Naval play and expansion | Train steerable transports and fighting longships from a harbour. Archers can fire from a transport. Secondary Great Halls and cheaper outposts provide local expansion and villager training. At Legend a second Great Hall costs 80 Grain, 140 Timber and 40 Ore and requires 34 units of spacing. | Playtest whether the second hall is attainable on schedule and whether the cheaper outpost is a better deal too often. The primary opponent can build a harbour, fish, escort and attempt landings. Check recovery after losing a fleet. |
| Fortification and siege | Place walls and gates and reinforce them through Royal paths. The siege workshop trains rams and catapults and unlocks siege research. | Test gate movement, wall interception, siege damage and the cost of breaking a defended position. Treat deeper fortification behaviour as open until a playtest confirms it meets the request. |
| Smarter opponents | Hilda grows her economy and army, scouts for counter picks, musters waves, keeps a reserve, retreats and can found an outpost. Other AI villages use simpler logic. | Use Viking, Egyptian and Japanese openings and a proper 2v2 to check pressure, adaptation and difficulty. Rerun balance after the recent economy changes. Diplomacy changes and additional victory conditions are deferred. |
| Second civilisation | **Egypt · House of the Horizon** is playable from New skirmish. NeverTitties, the Palace, Obelisks, Chariots, Solar Adepts, the Colossus and a separate queen power list are in the prototype. | Choose the opponent and any of nine terrains independently. Verify the Egyptian opening, specialist labels, ElevenLabs clips and owner-specific expansion art. The [Egyptian brief](EGYPTIANS.md) includes proposed mechanics. |

## Phase 3 · Distinct civilisations

All 20 courts in the [roster](DESIGN.md#7-factions) are playable. Japan fields Samurai and Shinobi together. Campaigns and lockstep multiplayer remain future work.

Use the [regression checklist](WORKFLOW.md) across all three modes. Open work includes human balance after the shared population and research changes, seat bias, transport AI, testing [outpost coordination and unresolved matches](PLAYTEST-OPERATIONS-2026-12-16.md) on fresh seeds, in-game listening and [forest performance](PERFORMANCE.md). Check local changes against the intended release before reporting them live.

## Ideas pile

**Maybe · Let every queen throw shade.** In free-for-all and team matches, any queen
could taunt another and get a reply, even when both are AI opponents. Would it still
be clear who’s talking to whom? Try one exchange at a time with a shared cooldown
and give battle alerts priority. Leave this unscheduled until we hear how busy
the main rivalry feels in a full match.
