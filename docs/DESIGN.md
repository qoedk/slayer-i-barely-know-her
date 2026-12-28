# Slayer… I Barely Know Her! Design

A desktop browser real-time strategy game, the sister of *Tower… I Barely Know Her!*: gather, build, rise through four
ages and break the other queen's hold on the map. Armies mix the real (spears, bows, horse, catapults) with the
magical (wizards, mages, warlocks, witches). The original Tower cultures and three [fantasy courts](THREE_COURTS.md) each have a queen who
fights on the field. See the [civilisation template](CIVILISATION_TEMPLATE.md) for the blank queen, content slots and integration checklist.

**Playable skirmish, 18 December 2026.** All 20 courts can play or oppose any court on any of nine maps. The Viking example below uses [The Shattered Coast](../README.md) for economy, exploration and battle. Start with Yrsa Major and six workers in Ravenfjord. Deliver Grain, Timber and
Ore to fund construction and three age ceremonies. The Royal Court manages raids and
age advancement. The Reading Room handles general research. The queen's name, look, personality and Renown persist locally. The wardrobe
previews all four ages. The pause menu offers three named browser saves and a two-minute autosave.

The 224 by 124 region has a navigable map, fog of war, five supply caches and four guarded posts.
Hold each with any three villagers or troops to claim it. Villagers build and gather on clear, explored mainland tiles.
Harbours mark reachable schools of fresh tilapia and floating driftwood. Fishing boats gather
tilapia for Grain or driftwood for Timber. Each harbour remembers Fish, Wood or Balanced. A balanced pair takes one job each.
An odd boat changes jobs after it delivers, including when it is the only one. Choose a harbour
setting for all of its current and future fishing boats. Right-click a resource patch to
steer a boat and switch its partner to the other job. Cargo aboard keeps its original type.

Each court has a fixed starting village. The plans in `src/data/geography.ts` shape both
banks, place the great hall and its stairs, and turn houses to face their own waterfront.
Ravenfjord sits between high banks, Pearl Lagoon wraps around a bay, and Sun Steps
overlooks an open shore. Workers delivering to a raised hall climb the steps with their
load, unload at the door and descend for the next trip. The queen and soldiers can use
the same stairs. New recruits still muster on the waterfront.
The royal pier joins a level shore path with extra walks along selected headlands.

The plans in `src/data/waterfront.ts` set two to
four walkable piers and the actual grain, timber and ore positions. Waterfront deposits
replace buildings along the shore path. Workers can turn a spent field there into a farm.
Each court sets the position, width and length of its royal landing. Some end in a
walkable T or elbow. The queen starts on the main deck, and the ship, cargo and
dock workers follow its position. Fishing crews use their own jetty.
Yields stay the same, while hauling times depend on the layout. Building rows, crops,
trees and pier finishes are in `src/data/villages.ts`. Guided lessons retain the original three piers and eastern resources.
The building preview shows whether
the chosen footprint is clear. Only harbours show suggested berths.
Fresh skirmishes roll a seed. Both courts can start in any quadrant, with at least 100 world
units between the main halls. Extra camps start at least 48 units from each hall and one another.
The generator reserves room for each settlement, connects gates to roads and checks access to the
rival, camps and fixed objectives. Blossom Sound also requires a ferry route to Fan Cape.
Seed zero keeps the classic starts. Older saves keep their original placement rules.
The harbour preview picks a quarter turn with space for a pier and boats. The site keeps that facing
through construction and reloads. See [the map plan](MAP_GENERATION.md) for the later stages.

All nine maps support duels, three-queen free-for-all and four-queen teams. The Bronze Downs (3)
gives armies the most open ground. The Midnight Canopy (4) concentrates movement on trails between
kapok groves. The Jade Stair (5) splits the centre into mountain passes. Blossom Sound (6) adds a second
Japanese scenario. A ferry can carry workers to the timber cache on Fan Cape while the army
follows the bay road. The Monsoon Gardens (7) routes players between lotus pools and sandstone
watchposts. The Mistbound Mount (8) puts its second watchpost on an island with permanent
causeways and a southern bypass. Mist is cosmetic and the tide stays fixed. These six landscapes
keep the objectives and road junctions fixed. The seed bends long road segments and varies the
edges of water, forest and ridges. Snow and foliage add no movement penalties to passable ground.
Select a crew and press **B** for Build or **H** for the local house. Either can use idle workers.
Choosing a plan leaves the camera and crew at their current positions. Only a deliberate district button
moves the view. A blocked click keeps the preview. Hold Shift to queue and release to end the chain.
**Q** selects the queen. Press again within 350 ms to follow her or use **F** to select and follow in
one step. Manual camera travel releases follow. A queen aboard a ship stays there.
**Y** hides and restores the controls. **I** finds idle villagers, **J** opens the starting hall,
and **N** queues one villager there subject to the same grain and housing checks as the hall.
Options → Keyboard & mouse lists all current bindings. Clear a binding before giving its key to
another command. WASD, arrows, numeric groups, Space and Escape keep their original functions.
Camera speeds for scroll, drag, pinch and wheel are separate. A scroll gesture retains its role through
inertia. These preferences stay on this browser.

Press **U** to open a Reading Room or plan one. **L** shows the technology tree, starting at the selected study in an open room. Buildings can be dismantled for salvage. Orders accept Shift-click to queue jobs.
Units that are struck call nearby comrades and answer the attacker. Villagers can fall to raiders on both sides.
Gatherers can choose another accessible edge of the same resource when a wall blocks their working spot. An army leaving or entering the meadow can use an offset gate or a gap left by a destroyed section if the usual road is blocked. Gate permissions still apply.

A player siege engine on assault stops to fire when a visible structure is in range. A specific building order takes priority over retaliation while the engine approaches. Players retain control of escorts and withdrawal.

The Great Hall trains one horseback scout at a time. After capturing the rival capital, an exploring scout prioritises unseen clearings and avoids visible hostile settlements. When the rider runs out of reachable unexplored ground,
it returns to the home rally. The queen can board a transport with a right-click and disembark on a beach.
General studies and age technologies require a completed Reading Room. Each one queues three studies including the active
one. Multiple Reading Rooms work in parallel. The Reading Room also queues building upgrades. Each level costs one payment per type and
applies to all existing and future buildings of that type, including halls. A second room cannot
duplicate the order. Production continues during research. Older saves inherit the highest paid
level of each type. The forge handles armour and the workshop handles siege research. The Airfield trains the national air wing. Forge appears under Magic & study, keeping the four Army training sites together.
Construction runs separately. Studies, armour and building
upgrades take 30 seconds, except Great Hall upgrades, which take 60 and 90 seconds. Age ceremonies
run separately for 60, 90 and 120 seconds. All durations use simulation time. Training takes at least five
seconds even after upgrades. Cancelling an unfinished unit returns its payment.

Every match keeps a local play log for balance review. The pause menu compares first affordability with
the time all prerequisites were met. Exports include net changes in resources during command ticks.
Play log version 2 records accepted difficulty changes and combat hits at their source. Damage rows
group attempted hits by target and tick, with HP before and after the group. One ship volley counts
as one source. Occupation and dismantling are separate from combat destruction. Town events and
samples use the stable town index. Each load starts a new log with the original simulation tick.
With monitoring enabled the log keeps the whole active recording in roughly ten-second intervals,
merging adjacent intervals when 360 fill. Timings are totals and scene counts describe the interval end.
The ZIP also includes this timeline. Detailed damage retains the latest 2,000 groups. The event log
favours milestones over order balances at 4,000 entries. Both report omissions. The separate [rival timeline](DIAGNOSTICS.md#following-the-rival) preserves the first 200 and most recent 2,200 activities, full event counts, time spent on each army decision and the latest economic snapshot.
After victory or defeat, View aftermath lets the player pan and zoom without advancing the simulation.

Hilda Grudge has a separate economy at Frostholm. Her workers follow an opening build order. She replaces
lost guards as long as she has supplies and holds the hall. Fresh browser matches start at the first active raid level. Peaceful keeps her in the courtyard.
On active levels she scouts clearings, adds houses as her workforce and army grow, researches upgrades,
trains counters to troops in sight and sends waves towards Ravenfjord. She can settle a surveyed clearing. Shieldmaidens, Rune
Seers, Archers, Rune catapults and Berserkers can march on her hall. A fallen queen recovers after
one minute. Raze the other buildings and hold the door for 20 uninterrupted seconds to take Frostholm Hall.
Victory enables local training and rebuilding. A defeated Hilda can return from a watchpost she holds.
The two villages share finite ore seams and timber groves that regrow after 80 seconds.
Towers and upgraded halls defend each side automatically.
Damaged main halls fire even at level I and double their volleys at half health. The home hall has
1,920 HP with a shared incoming damage limit of 48/40/32 per simulation second by level. Additional
Great Halls have 960 base HP. Frontier outposts keep their five-second capture rule.
These delays apply to the main recruitment order. After contact, Easy waits 16 seconds between recruits. Medium normally waits 16 seconds. At Legend it waits 14 seconds if it retains 300 Grain, 200 Timber and 80 Ore after payment, or five seconds with 1,200 Grain, 750 Timber and 350 Ore. The larger reserve raises its eventual army target from 26 to 34. It favours siege engines and archers and can spend another 35 seconds gathering 18 fighters before departure. Hard waits 16 seconds after contact until the second age advance, then can order another recruit as soon as the producer is free. Every recruit still requires payment, housing and the normal training time.

On Hard, threatened gatherers take short retreats. A court short of grain gatherers can sell ordinary market lots and buy Grain for the next paid worker. After a warship loss the court postpones replacement orders, avoids the last danger area and seeks an escort after repeated losses. Large armies stay together on the way to the hall and survivors return for another muster after a timed-out invasion. See the [competitive rematch](PLAYTEST-HARD-REMATCH-2026-12-16.md).

On Medium and Hard, a court that loses its builder and the beds needed to hire another may reassign a surviving worker. The worker must be out of shelter and carrying nothing. Finishing an interrupted building keeps the existing payment. Replacing a lost plot costs the full price. An attack on the capital delays construction for 25 seconds. If the player razes a capital building the builder waits for 60 quiet seconds with no visible player fighters within the keep’s 18-unit sight. A passing scout cannot restart this clock. Paid research and age ceremonies continue. A loss at an outpost cannot start or renew that clock. After an outpost is standing, Hard can also trade a surplus timber lot for Grain between normal market reviews to reach Banner. The extra trade keeps 3,365 Timber for the three age advances, both Great Hall upgrades and the military surplus threshold. See [the matched recovery trials](AFTER_RAIDS.md).

Workers, soldiers and queued recruits share housing up to 200 population. Completed Barracks add ten shared beds. The player has no separate army cap. The HUD shows living villagers and field troops separately from population.

Drag across villagers, soldiers and ships together, including behind buildings. The box intersects each projected body. Air units use flight height. Shift adds the box to the current group, including other unit types. Control groups retain all three categories.
Disband counts the selected field troops, villagers and ships that are safe to remove. A confirmation pauses the match. Keep the queen, any crown carrier, occupied air or sea transports, passengers and parties in the process of boarding. Resolve the saved IDs again at the simulation tick. Discard carried goods, free housing and rebalance the dock, without a refund or combat loss. End escort on the regional map only separates the party.
Double-click a villager, soldier or building to select the matching type on screen.
Triple-click any ordinary unit to select its type across the map. Boats and harbours do this on double-click. Shift-click to toggle individual harbours.
Shift-double-click another unit type to add it. A production click sends one order to each selected
producer, subject to availability, housing and payment. Each harbour builds one hull at a time and accepts eight orders including the active one. Waiting fishing boats reserve berths. A blocked launch waits without a second charge. Cancelling an order or dismantling a harbour refunds each outstanding hull once.
Double-click matching towers, plain wall sections, wall turrets or gates on screen. Triple-click to extend across the map. Group orders cover compatible members in selection order while funds last. A lookout can gain another rank. A permanent volley choice never overwrites an earlier choice. Repair, strip and demolition stay individual. Shared research still costs once per court.
Completed towers, wall turrets and their archers prioritise hostile troops. If no troop is in range, they shoot the nearest exposed enemy villager, including workers based at outposts. Friendly workers, passengers and residents on their home routine are protected. Troops holding an enemy hall only attack workers within weapon range, so a passing worker cannot pull them off the capture point.
A normal click selects your own soldier in a crowd. Right-click a visible enemy fighter, raider or rival queen to follow and attack that unit. An enemy from a secondary court can be targeted in the same way, including after the main hall falls. Losing sight, boarding or defeat ends the pursuit. Your troops continue queued orders or resume their stance. A transport, a bomber or a melee unit unable to hit an aircraft moves to the clicked position.
Right-click a visible enemy villager with troops selected to focus on that worker. The order ends when they fall or leave sight. Scouts, bombers and transports take a movement order instead.
Walls and gates reveal 13 units. Wall turrets reveal 17, plus two per lookout level.
New games start in **Stand your ground** for the whole army. Direct moves and Shift queues take priority.
Ground troops take up a new post at the last destination. Flyers hover and use their weapons within range.
Scouts wait for orders or continue exploring or carrying crowns. Villagers, boats and the queen keep their own commands.
Use **G** to post selected troops immediately. Choose another stance at the War Table to change the whole army.
A loaded game keeps its saved stance. Posted soldiers engage enemies within seven units of their post and return when the area clears or their target moves beyond eight units.
Right-click a finished friendly tower with archers selected to send up to four inside. Each occupant
adds one arrow per second at tower range, using its own attack bonuses. Occupants count towards
housing and leave the field selection. Select Leave tower to release them. Destruction caps each
survivor at half maximum health. Dismantling returns them unharmed.
Mixed troop groups share a pace while marching. The default frontage grows with group size.
Open routes allow parallel files, narrowing at bends and crossings. Combat releases individual movement.

The player starts with no units selected. On Mac, two-finger scrolling pans and pinching zooms.
A two-finger click or Control-click sends the selected group to the point where the press began.
Hold Shift to queue a destination. Slight drift is ignored. A deliberate secondary drag of 14 pixels or more pans the view.

The [300-unit march tests](PERFORMANCE.md) fell short of 60 FPS. A full forest crossing on a modest laptop remains unverified. See the [Viking creative brief](VIKINGS.md)
for the proposed cast, art, dialogue and first match. Sections 2 to 9 describe the wider game.

## Side-by-side visual review

**Required for every visual addition or change, even one asset in an existing court.**
Include the comparison in the design work and review it again before calling the change finished.
This applies to buildings, scenery, characters, units, mounts, ships, queen looks, portraits and effects.
For a rendering change compare the affected scenes before and after under identical conditions.

1. **Plan the differences.** Name the gameplay role and the closest lookalikes. Choose features players can recognise from above and behind. For a new nation inventory the whole roster. For one addition compare its immediate family, its nearest visual neighbours and equivalent roles in other courts.
2. **Make a side-by-side sheet from the actual game models.** Use the same camera, scale, lighting and pose for comparable subjects. Include the old version for a redesign. Show the normal playing zoom first, then close views. Keep relative sizes intact. Concept art and isolated beauty shots cannot establish readability.
3. **Hide labels and remove colour.** Identify the role, court and relevant upgrade or age by outline, proportions, construction, equipment and motion. Restore colour and check materials, team markings and contrast on light and dark terrain. A tint, crest, sign or size change alone is insufficient.
4. **Check in play.** Inspect the player and rival versions, crowded scenes, idle and action poses, clipping, selection and UI crops. Check the icon against the finished model. For animation, compare matching key poses and watch the transition in motion.
5. **Resolve confusion.** If two designs are easily mistaken, change the silhouette or defining action and repeat the comparison. Preserve intentional deception such as Japan’s Paper tower and document the exception. Save the sheet or screenshots and link or name them in the changelog with the comparison, fixes and any review still open. Automated geometry checks alone cannot sign off the design.

| Subject | What to place side by side |
|---|---|
| Buildings and defences | Similar functions, all upgrades, placement ghost, construction and completion. Compare footprints, open space, rooflines, materials and working equipment. Check capital and expansion versions. |
| Characters and units | Residents, worker jobs, adjacent ranks, specialists, schools, summons, mounts and scouts. Compare posture, dress, tools, gait and actions in a formation. |
| Fleet | Fishing, transport and fighting ships. Compare hulls, rigging, decks and working gear from shore and at sea. |
| Queen stages of fab | Always show Hearth, Banner, Crown and Legend together in order, even when changing one stage. Preserve her face. Progress the cut, hair, headpiece, textiles, proportions and performance. Give Legend the largest silhouette and a signature moving reveal readable from behind. Compare equivalent ages across queens, the wardrobe, portrait and battlefield. |

Examples of comparison layouts include the [Ravenfjord model sheet](art/fjord-assets.png) and [wardrobe](art/fjord-wardrobe.png). Generate fresh evidence for the changed models.

### 16 December integration review

Run `node tools/dynasty-look.mjs review` for colour and greyscale sheets at the standard playing zoom.
Compare [before](art/dec16-before.png) with [after](art/dec16-courts.png) in registry order.
Each row shows Hearth, Banner, Crown and Legend, then a wall, a gate, fishing boat, transport and warship.
The last ten courts shared round gate caps. Their new profiles use a fan, pediment, dome, crossed beams,
snow arches, three spires, battlements, horns, steps and a timbered tower. The same shapes mark the bows.
The Viking gate retains its pitched frame. [Crowd detail](art/dec16-troops.png) pairs full and reduced
guards, archers and elite infantry for the player and rival on alternating rows. The comparison uses the
unmounted rigs so clothing can be inspected separately.

## 1. Pillars

1. **Real and magical, one army.** Every faction fields soldiers and spellcasters. Magic is strong and costly, steel
   is cheap and dependable, and the best armies use both.
2. **The queen is everything.** Pick her personality, dress her, lead with her and earn her next look.
   The way she fights, talks and takes the field should make her recognisable even after a change of costume.
3. **Strategy over speed.** Matches of 20 to 30 minutes, about 60 to 150 units a side, generous control groups and
   queued orders. A thoughtful player beats a fast one.
4. **Distinct civilisations.** Keep Tower's inviting isometric view. Invest more time in modelling, materials,
   lighting and character animation. Keep colours restrained, even at the height of the spectacle.
5. **Fair AI.** The computer opponent plays by the same rules on Normal. Improve its decisions before giving it bonuses.
6. **Epic stakes, outrageous comedy.** Every queen has a perfectly good reason to believe the throne is hers.
   Give her a rival who knows exactly what to say to ruin her entrance.

### Bring Your Own Crown (BYOC)

The Queenless Throne has stood empty for a thousand years. This morning it began to glow.
Every queen received the same invitation. Each believes hers is the only copy.

> To the rightful ruler of all kingdoms.
>
> Your throne awaits.
>
> Please bring your own crown.

Use the invitation to open the first skirmish. Later campaigns can tell the same events from rival courts.

## 2. Platform and stack

- Desktop browser only: mouse and keyboard, 1280×720 up. No touch, no phone layout.
- The Tower stack and its habits: TypeScript strict, Vite, three.js, Preact and signals, zod, Vitest, Playwright, Bun,
  deployed to GitHub Pages.
- **The sim decides, the renderer watches** (as in Tower): a pure, deterministic simulation in `src/sim`, commands in
  and events out, lint-enforced. Replays record the seed, starting choices including perks and regalia, and
  commands. Name rolls, voice variations and visual flourishes never consume simulation randomness.
- **Ready for multiplayer from the first line** (lockstep is the plan for "eventually"): a fixed tick of 20 Hz,
  every random number from the sim's seeded generator, no `Math.sin`, `Math.cos` or `Math.atan2` in the sim (lookup
  tables instead, since engines may differ in the last bit), and units, buildings and orders kept in stable id order.
- Bots that play whole matches headless for balance, as Tower's do, plus the `window.__game` debug hooks for browser
  tests.

## 3. The match

- **Skirmish today.** Choose a duel, three-queen free-for-all or four-queen team game. The following alternate victory rules and tile sizes are proposals. Current capture rules and dimensions appear above.
- **Victory:** destroy every enemy Palace, or hold all the Ley Stones for 5 minutes. **Regicide** is an optional rule:
  a queen who falls is out.
- **Without Regicide** a fallen queen returns to her Palace after 60 seconds, and her killer's side gets a bounty.
- **Map:** a tile grid, 96×96 to 160×160, with forest, ore seams, fertile ground, water and **Ley Stones** (magic
  wells). Fog of war: unexplored land is dark, explored land shows its last-seen state.
- **Camera.** Start high above the harbour with a fixed viewing direction. Pan and zoom freely, and
  press **V** to switch to a closer, lower view. Use the minimap and **M** regional chart to travel.
  Move to a screen edge to pan. Controls lets you disable edge scrolling and change wheel and graphics settings.
- **Exploration.** A few optional discoveries reward scouting. Try a stranded merchant or a ruined hall with
  a cache of timber. Keep the centre of the match about rival queens and control of the Ley Stones.

## 4. Economy

All courts keep gathering until a source runs out, regardless of stock. The top bar shows
9999+ for grain, timber, ore and gold above 9,999. Hover for the exact spendable balance.

At Legend a level III forge offers two more stages of each equipment line. Each order takes 30 seconds. Tier IV lasts for the match and costs 1,200 Grain, 600 Timber, 300 Ore and 150 Gold. Tier V costs twice as much. It lasts five minutes of simulation time and can be researched again after it expires. Cancelling an unfinished order returns all four payments.

Each extra melee or archery tier adds five percentage points to the existing weapon bonus against troops. Archery also adds two damage per warship volley per extra tier. Armour IV and V each add two damage to tower volleys. Personal protection stays at 30%. Medium and Hard rivals can buy the same equipment if they retain their basic recruitment reserve.

Four resources. The first three are real, the last is magic:

| Resource | Gathered from | Pays for |
|---|---|---|
| Grain | Farms, herds, fish | Workers, soldiers, the ages |
| Timber | Forest | Buildings, bows, siege |
| Ore | Ore seams | Armour, cavalry, the later ages |
| Aether | Shrines built on Ley Stones | Spellcasters, spells, the queen's powers |

Workers gather, build and repair. Aether flows only from Ley Stones, which are few and spread across the map, so magic
is something you take and hold rather than something every base gets. That makes the middle of the map worth fighting
over and lets a steel-heavy army deny an opponent their magic.

## 5. Four ages

Each age costs resources and some time at the Palace, and unlocks new buildings, units, upgrades and a queen power.

| Age | Real | Magical |
|---|---|---|
| I. Hearth | Workers, scouts, militia | One shrine, the queen's first power |
| II. Banner | Spears, archers, light horse, walls | Apprentices of the four schools |
| III. Crown | Knights or the faction's elite, catapults, towers | Full wizards, mages, warlocks and witches |
| IV. Legend | Siege engines, the faction's champion unit | A great spell, a mythic unit, the queen's last power |

## 6. Units

[Royal Air Wings](AIR_WINGS.md) lists the 60 national Airfield flyers, age gates, counters and boarding rules.

### Steel (every faction, in its own dress)

Melee infantry, spearmen, archers, light and heavy horse, catapults and a later siege engine. The real units counter
each other in a ring: **spear beats horse, horse beats bow, bow beats foot, foot beats spear.** Siege beats
buildings and loses to anything that reaches it.

### The four schools of magic (every faction, in its own style)

| School | Role | Strong against | Weak against |
|---|---|---|---|
| Wizard | Ranged arcane damage: bolts, chains, area blasts | Massed infantry | Horse, anything fast |
| Mage | Control: walls of frost, slows, shields, blinks | Horse and siege | Archers |
| Warlock | Curses and summons: weakens armies, raises short-lived thralls | Elite units, the queen | Wardens, focused damage |
| Witch | Healing, hexes and brews: keeps an army alive, poisons ground | Long fights | Quick assassins |

Casters are fragile and spend Aether. Every faction also gets **Wardens**: real soldiers in null-iron who shrug off
spells and are the steel answer to magic.

### Queens

**Wardrobe.** Space opens the wardrobe. Beard toggles one optional 3D sculpt for the selected queen’s court, regardless of map, rival, age or player name. The existing profile flag is sufficient. Show the style beside Hair, Filaments or Metalwork as appropriate. Hair plaits use the selected wig colour. Metalwork, stone, fins, cables and tendrils keep their own materials when a gown changes. The fitted medal leaves room for the tip below the chin. Use `node tools/beard-review.mjs output/beards [earlier-sheets]` to compare all four ages. `node tools/beard-gallery.mjs output/beards` renders the labelled collection.

**Colour and names.** Pick the acting queen, including after a change of command. Her name die uses her own name and unique entries from her court’s rolls. Skip the displayed name, including a blank that displays the default. Keep typed and older saved names. The wardrobe saves the existing IDs. `fjord` restores the original art at each age. `wine` and `aurora` select the court’s two earned finishes in `src/data/wardrobe.ts`. Use those same colours in the swatches and on the model’s own fabric, bell lights or enamel. Keep the face, beard, companion and rival independent. The prices remain 25 and 60 Renown. Use `node tools/wardrobe-review.mjs output/wardrobe` for the [four-stage comparisons](WARDROBE.md).

**Current figures.** The [character and Legend studies](QUEEN_PROGRESSION.md) show all twenty courts from Hearth onwards. Use an individual sculpt, stance and movement for each queen. Polly’s wings move from the first stage. Stella is a jelly with a translucent bell and mobile streamers. Dee is a hovering motherboard at every age, with a working display, fan and tool joints. Keep her wholly mechanical. Preserve the player's wardrobe and the rival’s independent appearance. In the current game the player chooses cosmetics, name, pronouns and persona. The underlying body and facial structure belong to the court.

Start with a named, dressed queen ready to play. Keep her name, roll a new one or type your own. Save her
per faction and let the player rename her later. Anyone can be queen, including a man performing in drag.

- **Longer-term appearance options.** Explore choices of build, face, facial hair, pronouns, hair and make-up within each character’s design. These carry no bonuses.
  Use the materials and craft of each civilisation. Move from period elegance at Hearth to extravagant fantasy
  drag at Legend. Keep modern clothes and accessories out of the wardrobe.
- **Personality.** Each selectable personality has its own perks, gestures, entrance, voice and signature
  sayings. Preview the perks before choosing. Use the [approved ElevenLabs workflow](CIVILISATION_TEMPLATE.md#queen-recordings). Independent voice selection is a proposal.
- **Regalia.** Outfits unlock different ways to develop a queen's powers. The Royal Wardrobe displays
  collected sets, missing pieces, unlock conditions and previews for all four ages.
- **On the field.** Each age brings a reveal, a line and a new power. Start with an aura, then an active
  ability, mobility and a great power. Equipment upgrades offer choices within those roles.
  Let the player keep commanding the army throughout the transformation.

#### Proposed progression for playtesting

- Between matches, spend Renown earned from battles and objectives to unlock outfit lines in the royal wardrobe.
  Make the first reward affordable after one completed skirmish, even in defeat.
- In a match, each age automatically improves the queen's strength and reveals the next version of her outfit.
  At the Palace, spend points earned by winning fights or securing Ley Stones to enhance a piece of regalia.
  These enhancements last for the match. A fallen queen keeps them when she returns.
- Every starter outfit has a full upgrade path. Earned lines offer different specialities at equivalent strength
  for competitive play. Whether permanent power carries into solo games remains open.

The [Viking wardrobe](VIKINGS.md#four-ages-of-yrsa-major) is the first test. Keep this Amazon concept for the expansion.

| Age | Appearance | Effect of enhancing the mantle |
|---|---|---|
| Hearth | A single eye-feather pinned to a woven sash | The queen's rallying aura reaches further |
| Banner | A bronze collar with a short feather fan | Her rally grants nearby allies a brief shield |
| Crown | A sweeping train of iridescent feathers | Her charge leaves a trail that speeds allies |
| Legend | A vast fan of gilded eyes that opens when she casts | Her great power rallies every ally in its wake |

## 7. Factions

All 20 courts below are playable. Japan fields Samurai and Shinobi together.
Share basic commands, resources and ages. Let each faction break a familiar rule in ways that
change where players settle, what they build or how they win fights. Unique units and buildings support that
choice. For example, Viking players might move a whole workforce by longship to start a second settlement.

| Faction | From Tower | Feel | Unique steel | Unique magic | Bonus |
|---|---|---|---|---|---|
| **The Dandy Lions** · Wishwick | Fae | Polly Nation | Bumble Battalion | Social Butterfly | Pollination · Farm loads carry 20% more grain. |
| **The Higher Jellies** · Suspended Animation | Pelagia | Stella Plasma | Joy Ride | Glow Up | Slipstream · The mounted rank travels 30% faster. |
| **The Motherboard** · Factory Settings | Axiom | Dee Frag | Wheel Estate | Patch Notes | Assembly line · Siege costs 15% less. |
| **The Shah-Stoppers** · Rosewater Court | Persia | Persianality Disorder | Immortitty | Pool Reader | Silk exchange · Sell goods for 12 gold. Mounted guards move 25% faster. |
| **The Longhousewives** · Maple Bend | Woodland | Autumn Attitude | Trail Guard | Leaf Reader | Forest paths · Infantry move 35% faster through forest. Farms yield 10% more grain. |
| **The Northern Highnesses** · Ribbon Bay | Arctic | Aurora Borealness | Shore Guard | Sky Reader | Open channels · Fishing takes 40% less time. Harbours earn gold every 20 seconds. Guards cross shallows. |
| **The Tsarlets** · Ruby Square | Rus | Catherine the Extra | Snow Guard | Mirror Reader | Winter watch · Paired guards and wardens within three tiles take 15% less damage. Towers near a sanctum hit 30% harder. |
| **Marrakech Me If You Can** · Jade Riad | Morocco | Casablanca Blanca | Riad Rider | Tile Reader | Caravan routes · Guards ride 32% faster. Trading goods brings 14 gold. |
| **The Amazon Primes** · Eagle Ring | Amazons | Hippolyta Hotness | Ring Guard | Eagle Reader | Flying circuit · Mounted archers travel 40% faster. |
| **The Incanveniences** · Sun Steps | Andes | Llama Del Slay | Pass Guard | Sun Reader | Terrace builders · Workers make 25% more construction progress over time. |
| **Timbuktoo Much** · Gold Bend | Mali | Sahara Bellum | River Guard | Scribe | Golden library · Library projects take 24 seconds. Sales earn 15 gold. Gilded Girls ride 25% faster. |
| **The Olympussies** · Cloud Nine | Greece | Phalanxes and theatre | Hoplit Hottie | Oracle | Two other living shield bearers within four units reduce damage taken by 25% |
| **The Fjordashians** · Vikings | Norse | Raiders by land and sea | Berserker | Rune-witch (burning runes on the ground) | Longships carry troops along rivers and coasts |
| **Kimon-oh No She Didn't** · Court of Falling Petals | Japan and Kanagawa | Open battle and misdirection | Samurai, Shinobi | Onmyōji, Wave Mage | Shinobi gain 25% power against units within five units of a friendly Samurai |
| **The Nile Queens** · [House of the Horizon](EGYPTIANS.md) | Egypt | Monuments and the sun | Chariot | Solar Adept (a wizard of sunfire) | Monuments raise Aether |
| **Mexicunt Dynasty** · [Jaguar Court](MEXICANA.md) | Mexicana | Lake markets and forest paths | Jaguar Guard | Lake Seer | Troops and scouts move 25% faster in forests, excluding siege engines |
| **The Mingin' Dynasty** · Jade Throne | China | Engineering and dragons | Repeating crossbow | Dragon-kite mage | 20% cheaper siege |
| **The Maharajesties** · Rajmata's Court | India | Elephants and gardens | War elephant | Stepwell witch | 25% larger farm loads and armoured elephants |
| **The Atlantics Anonymous** · Pearl Exchange | Atlantis | Tides and trade | Trident Twink | Siren | Coastal infantry, faster fishing and passive harbour gold |
| **The Haute Crusaders** · Court of Lace | France | Gothic castles and cavalry | Paladiva | Bell Reader | Faster mounted knights and stronger tower fire near sanctuaries |

**Japan · Petal Bay.** The Castle of Falling Petals overlooks a fishing wharf. Yumi First
leads one army from the Dojo. Keep a Samurai in front of a ranged Shinobi. The distance
check is from the Shinobi to a living Samurai or Veteran Samurai, including mounted and
summoned variants. Extra escorts do not stack and buildings take no bonus damage.
Both sides use the same rule. After two seconds still and out of combat, Shinobi disappear
from enemy targeting, selection, the chart and the rival count. Moving, attacking, burning, taking
damage or carrying a stolen crown breaks cover. Troops detect at three units, towers at six and
scouts at nine. Paper tower leaves a false lookout at a Shinobi’s feet, even on the march.
The first three attacks against it consume real cooldowns. It expires after twelve seconds or
when a scout spots it. Queens, scouts and siege ignore it. The shared cooldown is 35 seconds.

Petal Bay (terrain 2, URL `terrain=japan`) is available to every court. Five bridges cross the
waterways between Silk Landing, Heron Pass, Lantern Bend and Cloudspire. The ridge road skirts
a snowy volcanic peak. The seed varies inland cover and shore edges.
See the [Royal Library](DIALOGUE_BIBLE.md#17-japan--court-of-falling-petals) for the three voices.

**Content rules**, the same as Tower's: no gods or figures sacred to a living religion as units, enemies or jokes; no
real living people; no real scripts as decoration (invented marks instead); fighting without gore. The names above are
working titles.

## 8. The AI

- Each faction has scripted build orders for its opening.
- Past the opening, a utility AI weighs economy, army, ages, expansion and Ley Stones against what its scouts saw.
- Current raid settings are Peaceful, Easy, Medium and Hard. Normal and Slayer elsewhere in the brief are proposed design targets.
- The [difficulty trials](RIVAL_BALANCE.md) run actual matches against a scripted player. The player script and the rival have different decision rules. Compare both court assignments and track unfinished games separately.

### Military operations

The main rival musters real troops outside her gate and keeps two guards back.
On Medium and Hard, two visible attackers near the keep can recall watchpost parties and surveyors as well as raiders. Troops boarding ships stay with their fleet.
Easy, Medium and Hard can maintain one, three or four surveyed outposts respectively. Medium can order training at a second completed producer from Legend. Hard can use up to three producers from Banner. The capital workforce targets are six, thirteen and seventeen, including a builder. See the [matched balance trials](RIVAL_BALANCE.md).
In scheduled raids, Medium and Hard can commit a field army once 14 fighters are available against the player.
They leave six minutes between successful naval landings to allow overland operations.
Hard can add a sanctum and, for a court with monuments, an obelisk where the opening left room. Difficulty sets
recruitment, army limits and the time between decisions. The Warmonger and Hoarder change that
interval. The Opportunist gives contested watchposts extra priority. Peaceful and truces recall parties.

Troops report visible targets every simulation second. In scheduled raids reports keep the last location for up to
200 seconds and expire sooner when scouts revisit an empty spot. Reports of isolated soldiers
expire after three seconds. The main queen checks for a fresh sighting after muster. Skirmishers
follow nearby visible opponents and leave when contact is lost. Each court keeps separate reports
for every opponent. A fresh sighting takes priority.
In scheduled raids, queens can also rotate through surviving opponents.
The Court warns the player only about operations directed at their settlement.

In Strike a Pose, mobile reports last six seconds and fixed reports last 65. Troops decide from the report, including the number of visible guards and covering towers. On Medium and Hard, scouts withdraw from danger and try a detour. The main court and its own outposts can share reports. Independent courts cannot. A small party can breach a bare wall or gate. Covering fire or visible defenders still call for a siege force. Outposts that survive a lost capital can send their own guards to scout. They must sight a target before attacking it.

The court sets aside resources for the next eligible age when deciding on replacement scouts, extra training and reinforcements beyond the first defence. A shortage can trigger market trades and new assignments for returning workers. A research order keeps its own producer and completion clock. Construction can wait for danger to pass without freezing paid work or an age ceremony.

All four operations work between AI courts. In a free-for-all the independent town and the
main rival can attack each other. An outpost belongs to the main rival. In teams, the allied
queen supports the player's assault or targets an opposing town. Each queen keeps a reserve
and recalls her party if her settlement comes under attack.

On Easy, Medium and Hard the independent queen can train up to 11, 14 and 19 fighters.
She waits for 6, 9 or 12 available fighters respectively before invading, leaving three at home.
Founded outposts wait for at least three available fighters. An army of nine or more already
marching on another AI hall stays committed when it spots a smaller opportunity. If the
90-second deadline arrives during occupation, troops at the hall may finish that hold.
Damage to a main court structure delays new building starts for 25 seconds. This keeps
the destroyed plot empty until the siege party can confirm the result.

AI raids interrupt the targeted court's workers for 40 seconds when they fall. Skirmishes
engage isolated troops. Sieges attack a specific building. Invasions clear remaining
structures and occupy the door for 20 uninterrupted seconds at the main court and at both
independent and allied capitals. A founded outpost takes five seconds. Competing sides cannot share occupation time. An independent victory over
the main rival leaves the captured hall neutral. The player must defeat all remaining enemies
and gains no captured settlement, tribute or royal verdict from that conquest.

| Operation | Decision and conduct | Withdrawal |
| --- | --- | --- |
| Raid | Send up to four fast troops towards exposed gatherers, preferring clusters. | After 12 seconds of contact, when gatherers leave, or when defenders match the party. |
| Skirmish | Send up to five troops to confront isolated soldiers or contest a player-held watchpost. | When the target leaves, the post falls, defenders outnumber the party or 25 seconds of contact pass. |
| Siege | Concentrate on a gate, wall, tower, secondary hall or military production site. Engines prioritise the structure while escorts can answer defenders. | When the target falls or the expedition runs out of time. |
| Invasion | Commit a growing force to the capital. Favour a visible weakened hall or an overwhelming advantage on open ground. Without a specific report, march towards the capital and reassess on approach. | Surviving troops press on unless recalled or broken while the wave is tracked. |

A raid breaks below 60% of its starting numbers, a skirmish below 50%, a siege below 40% and
an invasion below 35%. Limited operations have a 90-second travel and combat budget. On Medium and
Hard, an invasion can continue for up to 20 extra seconds while a surviving member keeps striking
the home Hall. An ongoing occupation at another court can finish. Losses, direct threats and
interruptions still matter. The main rival can recall forces on Medium and Hard when two visible
soldiers approach her keep.

In They Came to Slay, Medium starts with a ceiling of five when marching overland against the
player. The next ceiling is two more than the largest party actually sent, with a minimum of five.
A lost muster, a naval landing or an operation against a third court cannot inflate this record.
Smaller raids, skirmishes, normal payment, housing, recruitment and home sentries still apply.
The warning remains below the court button independently of speech. Clicking it centres a currently
visible objective or the home Hall. For six seconds after a hit, the Hall takes priority.
See `operations` and `warlord` in `src/data/battle.ts` and the planner in `src/sim/operations.ts`.

In Strike a Pose, after a confirmed breach the main Medium or Hard force can try one more visible siege or hall objective with the time it has left. It needs three quarters of its original members, no home alarm and the usual route and defence checks. The optional `operation.pressed` flag prevents a second follow-up, including across reload. The original size and deadline still apply.

## 9. The big technical risks (prototyped first)

1. **Moving many units:** grid pathfinding with flow fields for a group's goal, local steering so units do not stack,
   and simple formations. Prototype target: 300 units crossing a forest map at 60 fps on a modest laptop.
2. **Drawing many units:** instanced figures, as Tower does, in a budget of about 200 draw calls.
3. **Selection and orders that feel right:** box select, double-click for all of a type, control groups, queued
   orders, rally points, attack-move.
4. **Determinism:** a test that plays 10 minutes twice and compares a fingerprint, as Tower's pins do.

## 10. Milestones

See the [current roadmap and civilisation handoff](ROADMAP.md) for the agreed phase scope, implementation status and ownership.

| # | Milestone | Done when |
|---|---|---|
| 0 | Viking art and engine test | Build, lint and tests run. A queen moves through a lit harbour at both zooms. Test crowds and replay stability separately. |
| 1 | Small playable game | Finish the [first Viking skirmish](VIKINGS.md#first-playable-match), see an age reveal, earn a wardrobe unlock and use it in a rematch. |
| 2 | Full Viking game | All four ages, resources, powers and schools, full creator, longships, Wardens, walls, Ley Stones, Normal AI and balance tests. |
| 3 | Four factions | Each faction has distinct mechanics, art, rival dialogue, voices and AI openings. |
| 4 | Wider release | Music, menus, settings, saves, skirmish setup, tutorial, performance checks and deployment. |
| 5 | Long term | BYOC campaigns, six more factions and lockstep multiplayer. |

## 11. Open questions

- **(open)** Which names, perk sets and power branches survive the first Viking playtest.
- **(open)** Whether solo players keep permanent stat bonuses alongside their wardrobe collection.
- **(open)** Whether to mix individual pieces across outfit lines or start with complete sets.
- GitHub Pages deployment is configured. See [development](../README.md#development).

## Opening and match headlines

The opening film (or reduced-motion still) draws one general headline. Visiting the menu, pausing and opening setup do not draw. Match launch, restart and Continue use the requested or restored setup. The entry and engine stages share one draw. Keep the error state separate and never delay play to extend a headline.

Choose among general (40), player (30) and primary opponent (30) by weight, then uniformly within the chosen pool. Exclude every headline displayed on the previous eight screens across sessions and matchups before drawing. Omit unavailable or exhausted pools and redistribute proportionately. Mirror matches keep both roles. General messages carry the crown, player messages the court crest and label, and taunts the opponent's crest and explicit attribution. Ravenfjord remains the Viking settlement.

Keep ten general lines and three per role for every registered court in src/i18n/loading.ts. These are unvoiced interface headlines. The browser stores only the most recent eight strings in ravenfjord.loading.v1, falling back to session storage then memory if necessary. No changes to saves, replays or simulation randomness.

## Battle types · 27 December 2026

Setup stores the format (duel, three independent courts or two teams), terrain, court, opponent, difficulty and battle type independently. Strike a Pose starts selected on a fresh browser. Remember the last deliberate choice in `ravenfjord.saga.2.battle`. A saved match or URL without the field still plays They Came to Slay. Lessons retain the original raid rules. Protect unknown types from launch, local overwrite and restore.

**They Came to Slay** keeps the timed campaign and hall victory. **Strike a Pose** uses the same prices, combat, victory and staging. Scouts take snapshots of what their side can see. A court evaluates value, age, defence, reserve and travel on decision ticks, paying for its army as usual. Stale reports expire, changed circumstances can break off an approach, and a credible home threat recalls the field army. **Snatch Her Weave** begins with a scout and a permanent scoring stand at each court. Peaceful opponents defend and recover. On other difficulties rivals ride out after the opening grace period.

Select the mounted scout via **Find my scout**, scout a rival stand and click its visible crown or use **X**. Use **X** again to ride home. While a rider carries a crown, Explore stays off. A ship or airlift carries that same rider and cannot score until unloading. The stand has a plinth. The scout has a horse silhouette, a carrier has a pointed pennant and a loose crown has a diamond. Hollow markers retain the last observation through fog. The expanded objective shows all courts and lets players visit their last reported positions. Alerts leave placement and the camera alone.

Each court may own one scout, counting transport passengers and paid replacements. The replacement uses the ordinary hall queue, costs 45 grain and takes eight seconds. A surviving hall can take over. When the last base falls the court's own crown retires and any loot returns. After movement and transport loss, choose the nearest reachable legal ground in stable tile order. Return the crown if there is none. Friendly ground recovery precedes opposing claims, then the lowest eligible scout ID breaks a tie. A returning carrier needs its own crown home and scores on the same tick it is recovered. Allied recovery counts, the scoring stand belongs to the rider's court, and any opposing crown qualifies. Last side standing wins. Distinct sides qualifying together draw. A completed contest records one result and freezes.

An AI escort can break the hostile wall or gate that blocks the next step of a nearby rider. Ground troops approach and strike at their usual range, damage and cooldown. A scout waits for the opening. The escort checks the rider and the obstruction before every strike. Friendly barriers, Peaceful play and truces do not authorise a breach.

In a contest with a choice of targets a rider can report one opposing home stand with more visible defenders nearby than its escort allowance. Count opponents within 12 units except scouts, passengers and hidden troops. Keep the current approach. A fresh search can prefer another crown for 45 seconds. The optional report in `contest.crowns[].guarded` contains only the opposing owner and observation tick. It supplies no continuing sight and never disqualifies the last target.

Reproduce the scripted rehearsal with `bun tools/release-trials.ts <new-directory> pilot 3600`. Use a separate directory for each revision. Raw files retain per-second orders, economies at 5, 12, 25 and 40 minutes, wave and event evidence and a final outcome. A time limit is unresolved. The scripts use ordinary orders. They do not measure live human ability.
