# Phase C · Gameplay depth

Local playtest build, 16 December 2026. The delivery plan below records the original targets and pre-change observations. The two fixed farm values are **3,000 Grain per crop** and **500 Grain once per plot to unlock automatic replanting**. Every automatic renewal also costs the full current farm price, just like manual rebuilding. Other new numbers are starting points for trials.

A player should be able to watch a rival scout a seam, interrupt the miners, see the rival switch plans and later face the army she could actually afford. Make that sequence work before tuning win rates or introducing more units.

## What to try in the local build

1. Open a workshop and queue Ram and Catapult alongside the siege upgrade. Open a forge for three levels each of armour, melee and archery. Jobs charge on enqueue and can be cancelled locally for a refund. Old Reading Room jobs may finish. The two new offensive tracks add 5% per rank to eligible attacks against units.
2. Harvest a natural field to zero. Place a farm over the old field, then use its own controls after each later harvest. Manual and automatic renewals each cost 35 Timber and take the normal farm build time. Automatic replanting can be paused. A plot short of Timber waits, with the oldest spent plot served first. Saving during construction preserves the payment and completion time.
3. Select a tower or an armed wall. Each can buy two sight increases of two units at 15 Stone each. Choose rapid or heavy fire for 25 Stone. Try removing a gate or stripping a wall tower. On Hard the primary rival can fund a gated wall and later arm a section. Capturing her hall clears those defences and her fleet.
4. Contest ore deliveries, scout routes and fishing boats. The primary rival pays for a scout, remembers deposits, buys upgrades, can build a harbour and can send troops ashore from a warship. Gold comes from delivered Ore. Independent courts pay for construction, training and scouting, and bank their own deliveries. Watch what happens to production when a worker falls or the barracks is destroyed.
5. Compare Viking recall speed with Egyptian monument play, Japanese escorts and Mexicana forest movement. Try holding guards against cavalry. Check the queen's cooldown and boarding restrictions, then watch the rival spend Aether. The existing court features remain in place. The counter and progression proposals below still need tuning.

## Economy and landing checks · 16 December

The largest single age purchase needs 1,080 Grain, 685 Timber and 340 Ore. Workers and boats pause new gathering at 1,200 Grain, 900 Timber or 500 Ore, independently per resource. These trial reserves leave room for the age purchase and a few replacements. Spend below a reserve to resume existing assignments. Incoming loads, refunds and one-off rewards can take the balance above it. Saved balances are preserved. Hover over the resource totals to see the thresholds.

Player and rival purchases now share costs, stock checks and deductions. Harvesters use common gathering times, load rules and ore delivery credits. Gold can be exchanged at the same prices. Rival hall jobs reserve beds and resources, train one worker at a time and remember the paid order on reload. A lost worker drops the load. The builder walks to a new outpost and completes the paid construction. Its hires, troops and buildings draw from the parent court’s treasury and housing. Founding creates no new deposits. Frontier courts build a barracks, two houses and a tower, with a working villager and the regular costs and build times.

### Resource audit · 16 December

In new standard games each ruling court starts with six villagers, six beds, 35 Grain, 35 Timber, 0 Ore, 15 Gold and 35 Stone. The rival builder occupies one of those beds and stops working when killed. A replacement needs the normal 25 Grain and training time. The old perimeter survives only in saves that already had it. Exiled queens can recall actual troops from surviving outposts. A village’s background routines still update the stall and basket counters. Spendable supplies come from deliveries, rewards, trades or refunds.

Both sides need three uncontested occupants to take a post. The Timber reward is paid on a change of ownership. The rival uses the default Host and gathering patron, then chooses the Stone and Favour benefits as she advances. The human can choose other benefits. Both sides use the same crop and automation prices, ore conversion, construction boosts, ship order checks and Aether production rules. Destroying a workplace loses its paid work. Cancelling an eligible job returns its payment.

Run `bun tools/economy-audit.ts 2700` to reproduce the following 45-minute cases. Each file in `output/phase-c/audit/` uses the court index and duration. The JSON contains two accounting periods separated by a save and reload at 22½ minutes. The JSONL contains individual postings. Each second the tool checks all seven balances and cargo against opening plus receipts less spending or losses. Checks include independent and allied accounts. The player places and cancels a house and assigns six gatherers. The player’s hall has extra health for observation.

| Rival | Seed | Mode | Difficulty index | Postings | Unexplained balance | Outcome |
|---|---:|---:|---:|---:|---:|---|
| Vikings | 981 | 0 | 1 | 4,263 | 0 | Legend |
| Egypt | 982 | 1 | 2 | 6,465 | 0 | Lost capital, retained outpost |
| Japan | 983 | 2 | 3 | 7,276 | 0 | Legend, purchased crop automation |
| Mexicana | 984 | 0 | 3 | 4,451 | 0 | Legend |

These runs measure accounting. They do not measure win rates. Independent villages keep their fixed layouts and shorter production choices. AI strategy, patron choices, travel distances and scripted lessons can produce different balances. The ledger covers spendable match resources and cargo. Cosmetic Renown, map deposits, construction progress and health are outside these balances. Human endurance playtesting remains open.

### Earlier matched 45-minute supply runs

Run `bun tools/phase-c.ts 45 981 6 0 3 endurance` for the Hard duel on Blossom Sound. Both versions use a passive, protected Egyptian defender and four different main opponents. The balances are the main opponent's stocks at the end. Each pair shows the first local build and then the reserve changes before the resource audit. The comparison includes all the economy and production changes together.

| Rival | Grain | Timber | Ore | Final Gold | Final Stone |
|---|---:|---:|---:|---:|---:|
| Vikings | 14,508 → 1,205 | 9,472 → 908 | 3,227 → 533 | 898 | 1,291 |
| Egypt | 14,184 → 1,202 | 9,188 → 916 | 2,950 → 505 | 705 | 1,299 |
| Japan | 14,476 → 1,209 | 9,491 → 901 | 3,172 → 525 | 925 | 1,326 |
| Mexicana | 14,493 → 1,208 | 9,488 → 907 | 3,135 → 518 | 941 | 1,310 |

All four reached Legend, retained a fishing boat and a warship, and funded ten troops at their outposts. A blocked route behind the Egyptian library had previously left two workers carrying goods indefinitely. Routing around the capital buildings restored deliveries. Gold and Stone remain by-products of Ore and can accumulate when spending is low.

A separate player-side check used the same map and seed on Peaceful with two villagers assigned to each resource and no spending. The balances settled at 1,205 Grain, 915 Timber and 500 Ore by minute 15 and held through minute 45. The reserve regression spends 500 Grain and verifies renewed harvesting on both sides. These are scripted tests.

### Naval follow-up after the resource audit

With the revised economy, `bun tools/landing-trial.ts 981 6` and the same run for 73 and 2027 recorded 22, 20 and 15 parties respectively. The tool stops counting departures after minute 20 and allows up to two extra minutes for existing passengers to land and engage. All 57 boarded, landed and dealt damage ashore with a mid-voyage reload in each of the 12 trials. At exactly 20 minutes on seed 981, 21 had landed and 20 had engaged. The last party engaged 38.45 seconds later. These trials use a passive defender with a protected hall. The separate interception regression covers a sunk ship and paid replacement.

### Earlier naval trials before the resource audit

Run `bun tools/landing-trial.ts 981 6`, then repeat with seeds 73 and 2027. Four Hard rivals per seed, Egyptian defender, current starts, Blossom Sound, 20 simulated minutes each. The passive defender has a protected hall so repeated raids can be observed. Each run reloads during a real voyage. The observer follows troop IDs and credits only damage by those units after disembarkation. A party still marching at the cutoff can have zero recorded damage.

| Seed | Musters | Boarded | Landed | Damaged a target |
|---|---:|---:|---:|---:|
| 73 | 20 | 20 | 20 | 20 |
| 981 | 23 | 23 | 23 | 19 |
| 2027 | 19 | 16 | 16 | 15 |
| Total | 62 | 59 | 59 | 54 |

The first Egyptian run on 2027 failed to board in seven attempts. The party was walking into its own roofs. Route planning now excludes occupied grid cells and selects reachable troops near the quay. Egypt landed four parties on the rerun. Three Mexicana musters on the same seed did not board by cutoff.

The separate live regression in `tests/phase-c.test.ts` starts with normal AI production on seed 981. It forks the same mission to check dock loss before boarding, a truce during transit, a saved passage through to damage ashore and an ambush by four defending warships. The ambush uses placed defenders and simulated combat. It checks passenger loss, return fire and construction of a different replacement ship. The endurance results do not estimate success against a human fleet.

## Earlier measurements

These are development snapshots taken before the final independent scout and capture cleanup changes. Repeat before a release decision. Reproduction commands write to local, untracked output.

| Fixture | Result | Interpretation |
|---|---|---|
| `bun tools/phase-c.ts 45 981 6 0 3 endurance` | All four Hard opponents reached Legend and funded fishing and combat ships. Fishing delivered 1,358–1,386 Grain. Stocks ended at 14,184–14,508 Grain. | Protected passive player on Blossom Sound. Useful for testing long supply chains. Surplus remains high. |
| `bun tools/phase-c.ts 55 4456 3 1 switches` | The idle player fell around 38:44–38:48 after Medium started, before the scheduled switch to Hard. | Uses the exported difficulty schedule with four rival choices. No player orders were reconstructed. |
| `bun tools/operation-balance.mjs output/phase-c/operations 1 981 2700 1` | 36 Hard contests across nine maps and four named styles. Primary court won 13, independent won 20 and three timed out. 17 were still running at 12 minutes and nine at 25. | Viking fixture, single seed, inactive player excluded by the harness. Omit the nine duplicate random-style runs. Insufficient for a faction ranking. |

The first save test isolated boarding and unloading by advancing the boat to its destination. The live test above covers the intervening voyage and damage. Complete transaction reconciliation and the eight human sessions remain open.

## Evidence from the player's export

The 16 December export contains ten recordings. Eight lasted under 80 seconds. The older 70:55 recording has no result or build identifier. Keep it separate. The completed game was an Egyptian victory on build b99ccc1, seed 4456, Bronze Downs, three-queen free-for-all, placement version 2, personality 0, Mexicana rival. Its event and damage omission counts are zero. The export is diagnostic evidence, insufficient for an exact order replay.

| Match clock | Player Grain | Gold | Player army | Main rival guards | Ages, player / rival |
|---|---:|---:|---:|---:|---|
| 05:00 | 823 | 271 | 9 | 5 | Banner / Banner |
| 12:00 | 1,992 | 1,179 | 22 | 5 | Banner / Banner |
| 25:00 | 5,950 | 2,166 | 56 | 5 | Legend / Banner |
| 35:30 | 11,533 | 2,919 | 93 | 5 | Legend / Banner |
| 40:00 | 15,331 | 3,287 | 93 | 10 | Legend / Crown |
| 50:00 | 23,908 | 4,019 | 93 | 9 | Legend / Legend |

- Peaceful lasted to 35:54.7. The first logged raid came 152.1 seconds later at 38:26.8, before the move to Hard at 39:27.8. Separate dispatch, arrival and damage. Never label the entire recording Hard from its final setting.
- The player reached Legend at 17:54.1 and won at 54:57.9 with 28,149 Grain, 14,656 Timber, 7,710 Ore, 4,591 Gold and 250 Aether. No player villagers or buildings were lost. Test both low pressure and income after the army stops growing. The export cannot apportion surplus between grain plots, boats, posts and other sources. It records seven launch orders and one farm order. Cutting field yields alone could make water essential.
- Catapult and Ram studies finished at 29:54.9 and 30:28.4. The separate Engines order followed at 30:47.3. This is a real split in the research flow. Thirty arrows orders and 31 tower orders also make this a useful high-density defence scenario. Order counts do not prove simultaneous structures or which menu the player used.
- The main rival's 12 recorded completions cover houses, barracks, farm, yard, store, range, mine and tower. Check why other buildings were skipped. The export lacks the rival's financial history. The 32.2 average FPS and 51 ms p95 frame time warrant profiling large settlements before increasing AI searches.

## Delivery order

| Batch | First playable result | Required before moving on |
|---|---|---|
| C0 | Explain each queen's spending and decisions | Reconcile a match and freeze the comparison fixtures |
| C1 | Select a workshop or forge and find the relevant upgrades | Old research and queues survive. All sides get the same effects |
| C2 | Harvest, exhaust and renew one plot | Two complete cycles with competing workers and a reload |
| C3 | A rival pays for a scout, discovers ore and earns Gold | All four openings function with bonus income disabled |
| C4 | Both sides can erect, improve, remove and breach defences | A gate or breach changes the route in a live assault |
| C5 | Each court has a distinct plan, counters and queen choices | Demonstrate a response to each strategy on both sides |
| C6 | An AI port earns income, defends a route and lands a party | Complete a contested crossing and recover from a lost ship |
| C7 | Tune progression on long games and human trials | Publish matched results, remaining failures and release recommendation |

C1 can proceed alongside the baseline work. Keep costs and damage unchanged for the siege move. Introduce forge bonuses separately. Run short matches after every batch. Repeat the long baseline before and after each economy change so several changes cannot hide one another.

### C0 · Establish a trustworthy comparison

Extend the existing [diagnostics](DIAGNOSTICS.md), sim trace and tools/operation-match.mjs. Its current fixture fixes both faction choices to Vikings and starts on Hard. Parameterise every seat, placement version, style, difficulty timeline and time limit. Save setup, initial state and accepted commands alongside the match ID. Keep the user's raw export outside Git.

For every court, record opening stock, income by source, purchases, cancellations, refunds, losses, transfers, closing stock and cargo in transit. Reconcile opening + credits − debits = closing for each currency. Record harvest separately from deposit. Record the first unmet requirement and how long it blocks a goal. Sample workers by job, explored resources, working and idle buildings, queued beds, idle troops, Aether at cap, scout losses, raids and port traffic at 5, 12, 25, 40 and 60 minutes where applicable. Keep outpost and capital figures distinct without double counting transfers.

Recreate the 4456 setup with a repeatable player script, switching at ticks 43094 and 47356, then compare fixed Peaceful, Medium and Hard starts. Label these reconstructions. Record revision and resolved style. Compare identical ticks on two runs with diagnostics on and off.

### C1 · Research belongs where the player uses it

| Select | Actions there | Scope |
|---|---|---|
| Siege workshop | Train Ram and Catapult, improve each, research Siege engines I–III | Per-unit studies plus the existing structure damage track |
| Forge / armour house | Armour, Melee weapons, Archery | Independent army-wide tracks, three ranks each |
| Reading Room | General studies and age branches | Catalogue links focus the right building and explain missing prerequisites |
| Individual tower or armed wall | Sight and firing upgrades | Only the selected position changes |

In src/data/expansion.ts the study list spreads all troops. src/court.tsx sends those to a library while src/orders.tsx already issues engines at a workshop. Define one workplace per study and use it in the catalogue, selected building, AI and src/sim/{court,production}.ts validation. Keep ram, catapult, court.studied and realm.path.siege. Let paid legacy library jobs finish once at their original place. Block duplicate purchases across workshops. Show cost, effect, next prerequisite, time and queue position. Test a full library with a free workshop, two workshops, destroyed workplace, cancellation and reload in src/match.ts.

Keep court.armour and existing mitigation. Trial +5% per rank to direct physical melee or bow attacks on units. Use attack tags so a mounted archer gains only Archery, a sword rider only Melee. Exclude spells, healing, siege, buildings and ships. Gate each rank by forge level and age as today. Start with existing armour costs and 30-second local jobs. Compare against unit studies and age bonuses at maximum stacking. If repeated flat bonuses dominate, change overlapping unit studies to role benefits before raising base HP. Show effective values and affected ranks before purchase.

### C2 · A finite crop with a permanent plot option

1. Give each natural field and built farm a stable plot ID and one remaining balance. Today src/sim/resources.ts uses 1 as a renewable grain marker, src/sim/realm.ts also creates fields and src/sim/settlement.ts can harvest a farm without a node. Replace all three paths with one withdrawal. Initialise old renewable fields and standing farms once at 3,000. Never refill a saved zero.
2. Deduct the final load after gathering bonuses, capped by remaining Grain in stable worker order. Carry and deposit the partial last load normally. Account for any store bonus separately. Show remaining Grain, a low-crop warning and a clickable exhausted plot. Queued gathering moves on at depletion. Otherwise seek nearby known food or report idle. Fish and post income stay separate.
3. At zero allow a farm to snap to that exact footprint, overriding only the spent-field overlap check. Reuse today's 35 Timber and 10 seconds of construction. Reserve the plot once. On completion give it 3,000, with no second underlying source. Keep normal farm placement elsewhere. Prevent early demolition and rebuilding from duplicating a standing crop.
4. Offer **Automatic replanting** for 500 banked Grain once per plot. This buys automation only. At every depletion, including purchase on an already spent plot, use the same price and payment function as a manual farm (currently 35 Timber). Deduct exactly once when construction starts. Run the normal 10-second construction interval, then refill to 3,000. Assigned workers resume unless redirected. Show both prices before purchase and the countdown afterwards.
5. If short of Timber, keep the unlock and the empty plot. Show the shortfall, retry when stock changes and never borrow or refill for free. Resolve competing plots by depletion tick then plot ID. Keep one pending job across reloads. Apply the same rules to AI and human farms. Allow pausing automation per plot to protect construction budgets.
6. Proposed ownership rule: the paid entitlement stays with the plot through harvests and saves. Destruction or dismantling suspends it until manually rebuilt. Transfer it with a captured plot. Never resurrect a destroyed farm. Test capture mid-cycle, the last seven Grain split between workers, simultaneous rebuilds, a full Shift queue and failed unlock at 499 Grain.

**Payment test.** Start with 500 Grain and 70 Timber. Unlock one standing plot, leaving 0 Grain and 70 Timber. Two automatic renewals spend 35 Timber each and no further unlock fee. A third waits at zero Timber, still waits at 34 and starts exactly once at 35. Reload while waiting and mid-construction. Verify that a second plot still needs its own unlock. Read prices from the farm plan so later changes apply equally to manual and automatic orders.

Compare downtime and missed harvests with manual renewal. Measure how often fields empty before 25 minutes and whether the first replacement remains affordable after losing a wood route.

### C3 · Make rival wealth observable and contestable

The main rival already walks harvest routes in src/sim/rival.ts. Secondary towns run another loop in realm.ts. Both can call closest with the rival discovery bypass. In battle.ts, treasury also grants Hard 180 Grain, 180 Timber and 40 Ore per minute. The human receives Gold and Stone on ore delivery in settlement.ts. Gold is currently a by-product, not a separate mine.

- Share the payment, housing, training, construction, repair, harvest, cargo, deposit, trade and refund rules across player, main rival, independent and allied queens. Apply the same starting package by court. Charge for replacement workers through an actual hall queue. Audit free builder labour, delayed worker returns, instant trades, outpost founding stock and discounted recruits. Keep earned court traits symmetric. Disable bonus and oreBonus in parity fixtures immediately and remove them from all difficulties when switching over.
- Give each queen her own explored map and last-seen resource records. Train one real scout through the hall under the player's cost, time, housing and replacement limits. Survey reachable frontier edges, then check passes, seams, coast and enemy approaches. Prioritise information gained per travel time and avoid recent losses. Refresh stale reports only on return. Do not send a worker to an unseen node. Peaceful scouts and trades without launching attacks.
- Use the existing ore rule first. Delivering 12 Ore should yield 4 Gold and 6 Stone for either side. Require a safe outbound and return route, a worker, time and actual delivery. Protect a valuable route, retreat after losses, revisit a last-seen seam or fund a market exchange from real surplus at the player's rate. No knowledge of hidden depletion, instant Gold top-ups or guaranteed rich seam. Defer separate gold deposits until measured scarcity justifies changing the maps.
- Budget food and housing for workforce recovery, then choose among age, army, research, expansion and repair by observed threat and affordability. Give idle troops escort, patrol, reserve or muster tasks. Easy revisits decisions slowly, Medium escorts miners and adapts production, Hard compares alternate routes and coordinates attacks. Difficulty changes decisions only. Prove that hiding a seam changes no orders until discovery, intercepting a miner denies the delivery, and cutting supplies delays a purchase for both sides.

For comparison, [World's Edge update 111772](https://www.ageofempires.com/news/age-of-empires-ii-definitive-edition-update-111772/) extends automatic scouting to trained scouts and adds farm placement assistance. Keep those conveniences separate from paying for scouts and crops here.

### C4 · Defences that work from either side

Today an armed wall is a wall with arrows enabled at Legend. Some attackers already hit nearby walls or gates in battle.ts and realm.ts, using raw damage. Normal towers scale with level and burn at level III. scouting.ts uses ordinary site sight and does not stamp wall towers. barriers.ts interprets sides relative to the player. Preserve existing armed walls when loading.

1. Give each wall segment, gate and armed wall a stable ID, owner, HP, maximum HP and upgrade state. Resolve allegiance per owner, including allies and free-for-all rivals. Share placement, payment, gate permissions, repair and targeting. Keep bridges and roads outside this change.
2. Select your segment and choose **Dismantle**. Preview the gap and salvage. Start with no salvage on damaged works to prevent refund abuse. Remove a wall tower together with its segment, with a separate option to strip only the tower. Reject orders on foreign property. Allow any hostile side to target a specific segment, gate or tower directly, or pick a breach when blocked. Compare detour time with time to break through. Use the same siege modifiers as other structures. Invalidate paths and targets immediately on removal, including for villagers and allies. Log demolition separately from combat.
3. Give both tower kinds a local **Lookout** track, initially +2 sight per rank for two ranks. Show sight and firing circles separately. Sight reveals terrain without extending weapon range or Shinobi detection. Let players choose **Rapid volleys** against groups or **Heavy bolts** against armour, one per tower. Trial three lighter shots every two seconds versus one armour-piercing shot every two seconds, with equal baseline damage over time. Preserve ordinary tower level benefits. Limit burning refresh so extra shots cannot multiply it. Use simulation ticks for cooldowns. Test fog, target loss, hidden units, level III fire, overlapping towers and a catapult outranging the defence.
4. Start AI wall building on Hard. Protect a surveyed approach or mine with a short line and working gate, paid from real Stone. Reject layouts blocking workers, rally routes, friendly passage, dock access or expansion. Simulate paths before placing. Repair or rebuild after danger passes. Trial one threatened entrance on Medium only after Hard can avoid trapping itself. Keep Easy open. Every difficulty can attack walls.

### C5 · Four openings, readable counters and royal choices

Keep a common affordable opening and change the first discretionary investment. Use the owning court's data in src/data/dynasty.ts and src/data/civilisations. Test each on foreign terrain and in a mirror.

| Court | First investment and proposed advantage | Opponent's response |
|---|---|---|
| Vikings | Fund a raiding party, then a transport where useful. Trial quicker regrouping at a friendly hall or harbour after withdrawing. Inland raids still benefit. | Guard return routes and pressure the lightly defended expansion. |
| Egypt | Invest in an Obelisk near workers and choose between a Chariot flank and a Solar Adept escort. Build on existing local support. | Draw the army away from the monument or cut ore deliveries. |
| Japan | Field a Samurai escort and ranged Shinobi, then scout a decoy flank. Use existing concealment and escort rules. | Scout the flank, separate the escort and save attacks for the real force. |
| Mexicana | Use existing forest speed to survey a second seam and escort miners through cover. Keep siege on roads. | Watch exits, contest the delivery point and force an open-ground fight. |

**Military.** Audit src/sim/battle.ts strength first. Several bonuses, including mounted attacks on seers and archers against guards, sit in the player branch. Resolve damage by source owner and attack type for every seat. Trial braced guards against cavalry, cavalry against exposed ranged units, archers against unbraced infantry, Wardens against magic, rams against gates and catapults against fixed defences. Give slow engines a clear weakness to flanking. Compare equal-cost and equal-population groups, with and without upgrades, on open ground and in a pass. Reverse seats. Preserve mixed-army answers and show counter descriptions in training panels.

**Magic and queens.** Keep four age reveals, three primary hall choices and Reading Room branches distinct. At hall I offer an economy or rally decision, II protection or disruption, III a sustained support or decisive attack option, expressed through each court's existing powers where possible. Show next unlock, Aether cost, duration, cooldown and counter. Trial a Viking withdrawal rally, Egyptian protective zone, Japanese misdirection and Mexicana forest ambush as variations. Avoid permanent bonus stacking. Make the AI choose using visible threats and spend Aether under the same cooldowns. Check whether a contested shrine changes cast frequency before adding new income. Track unused choices, time at cap and outcomes of each cast. Test death, recovery, boarding, second halls, interrupted casting and save/load. Keep persistent bonuses and new voice lines out of this batch.

### C6 · Naval AI in three playable steps

Use src/sim/{ports,harbour,realm,scouting,operations}.ts. Give ports, boats, cargo, passengers and vision explicit owners. Use the same legal shoreline, facing, queue, price, crew and population checks as the player.

1. **Earn.** Scout the coast. Compare construction, launch cost, travel time and expected safe deliveries against a land worker. Fund a reachable dock and a fishing or timber route only with a viable return. Verify real deliveries and reroute after a loss. A landlocked queen must abandon this goal.
2. **Contest.** On sighting hostile traffic, assign a fighting ship to escort or intercept. Withdraw from superior fire, replace a lost boat only if the route still pays, and retain a home reserve. Track protected deliveries and denied cargo. [World's Edge update 169123](https://www.ageofempires.com/news/age-of-empires-ii-definitive-edition-update-169123/) gives a ship a defined counter role. First test whether the current fighting fleet can protect transports before expanding the roster.
3. **Land.** Prove a worker round trip to Fan Cape on Blossom Sound. Then scout a beach, reserve capacity, muster escorts and passengers, board, cross, unload, pursue a real objective and return or reinforce. Abort on blocked landings or lost control of the route. Exercise sinking, dock destruction, cancelled orders and reload mid-crossing. Assert no duplicate passengers, housing, cargo or stranded orders. Count missions by successful delivery or objective, not launches.

### C7 · Balance and release decisions

- **Economy first.** Compare current rules, finite crops alone, then identical economies, then aggression and upgrades. At each age separate first affordability, prerequisites, start and finish. Measure income by source, stock in minutes of recent expenditure, idle production, worker travel, housing blocks, first replacement farm and recovery after losing a mine. If boats dominate, test route length or capacity before cutting all gathering. If excess begins at the army cap, examine replacement demand and useful late purchases before raising early prices.
- **Automated baseline.** The [16 December rematch](PLAYTEST-OPERATIONS-2026-12-16.md) left 63 of 108 undecided at 12 minutes and six of 27 Balanced games unfinished at 25. Extend all 108 distinct fixtures to a 45-minute ceiling and unresolved games to 60. Keep the 12- and 25-minute snapshots. Recheck Blossom Sound 981 Hoarder and Petal Bay 9. Separate independent, ally, capital and outpost behaviour.
- **Fresh comparisons.** Run 16 ordered court pairings including mirrors × nine maps × three fresh seeds × three active difficulties = 1,296 duel fixtures per candidate. Start with a small smoke set before the full run. Use the same controller on both sides, repeat with starting positions swapped and report these repeats separately. Add Peaceful non-aggression checks and rotate each court through independent and allied seats in free-for-all and teams. Deduplicate identical styles. Report timeouts, losses and map or seat bias alongside wins. Investigate sustained one-sided results before changing stats.
- **Human trials.** Schedule eight 30–60 minute sessions, two per court, split between new and returning players. Cover inland, coastal, free-for-all and team play. First observe unaided workshop discovery, farm renewal, tower choice and dismantling. Then ask players to deny Gold, counter a signature army, explain a queen choice and complete or stop a landing. Record time to act, wrong menus, stalls and whether they could explain the rival's recovery. Retain orders and exports with consent. Compare natural finishes with the design's 20–30 minute target separately from deliberately extended sessions.
- **Release checks.** No unexplained income, illegal sight, double orders, permanent route deadlocks or duplicated harvests. Require a demonstrated breach, worker recovery and naval objective in suitable fixtures. Compare frame times and simulation cost against the same large settlement and 300-unit march. Follow [WORKFLOW.md](WORKFLOW.md), including save migrations, deterministic replays, browser checks, bun run verify and the [mandatory visual review](DESIGN.md#side-by-side-visual-review) for any changed art. Update the tutorial, tooltips, balance notes and changelog with measured results before release.
