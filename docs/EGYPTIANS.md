# House of the Horizon

The implementation plan for the Egyptian civilisation in *Slayer… I Barely Know Her!* The working faction name in
the original design is **Pharaohs**. Use **House of the Horizon** in player-facing text until naming and cultural
review are complete: it names a court rather than reducing a civilisation to its rulers.

This faction wins by turning expensive monuments into a second source of Aether, then defending a compact,
beautifully planned realm while fast chariots punish anyone who tries to contain it. It should feel deliberate,
radiant and administratively terrifying. It must not feel like a tomb level.

Everything below is a target for prototyping, not final balance.

## Concept mock-ups

![House of the Horizon as an in-game view, with the Palace, river quay, active Obelisk, open meadow and full interface](art/egyptian-game-view.png)

The game-view mock-up keeps Ravenfjord's actual camera, unit scale, interface density and open building space. It
adds Aether to the resource bar and shows NeverTitties in her Hearth look beside the Palace. This is the primary
reference for a playable implementation.

![House of the Horizon village concept, with a working river quay, courtyard settlement, chariot court and active Obelisk](art/egyptian-village-concept.png)

The denser village mock-up explores the wider asset language, not a finished map layout. The Palace, Obelisk,
chariot court, fields, quay and quarry read separately while ordinary work fills the spaces between.

![NeverTitties in the four ages, progressing from a pleated Hearth column to the Legend horizon fan](art/nevertitties-ages.png)

NeverTitties is an original fictional drag queen with a Nefertiti-inspired stage name, not a portrait or comic
likeness of the historical Queen Nefertiti. The mock-up tests her repeated collar, braid and linen-column language,
then expands the silhouette into the planned horizon fan.

## The decision in one page

| Area | Plan |
|---|---|
| Strategic identity | A territorial builder with a slow magical snowball, strong open-ground mobility and visible infrastructure to attack |
| Rule it breaks | Obelisks generate Aether away from Ley Stones at a fraction of a Shrine's rate |
| Counterplay | Monuments are costly, capped by age, widely spaced and shut down when heavily damaged |
| Unique steel | **Chariot**, a fast ranged cavalry unit that hunts archers and casters but loses hard to spears and cramped terrain |
| Unique magic | **Solar Adept**, a Wizard variant whose delayed sunfire damages packed infantry |
| Legend spectacle | **Royal Colossus**, a single animated monument that protects an advance and helps break buildings |
| Queen pattern | Construction aura, damage-reducing flash, monument travel, then a realm-wide pulse from every active monument |
| Visual shape | Low mud-brick courts become pylons, columns and one enormous horizontal fan behind the queen |
| Comedy target | Royal ego, planning committees, procurement, impossible entrances and rival architecture |
| Explicit exclusions | No mummies, curses, grave robbing, mock accents, slave economy, gods as units or sacred figures as jokes |

## Historical frame and creative licence

Use the **New Kingdom, roughly 1550–1069 BCE, as the main material anchor**. It supports the faction's chariots,
courtly wealth and decorated objects. The Metropolitan Museum notes that chariots entered Egypt around 1600 BCE
and were made lighter and faster after their adoption by the court. UCL's New Kingdom overview also gives the
right broad frame for an outward-looking, wealthy royal court.

The game is still fantasy. Monumental silhouettes from other periods can appear at later ages, but the art bible
must label them as intentional synthesis rather than pretending that all of ancient Egyptian history happened at
once. Ordinary life matters as much as the royal skyline. Courtyard and tripartite houses, workshops, gardens,
quays and storage courts should make the settlement feel inhabited.

Use research to establish materials, construction, silhouette and daily work. Do not copy surviving writing as
surface decoration. The game's existing rule against real scripts still applies: borders use invented geometric
marks, plants, stars, water lines and craft patterns rather than gibberish hieroglyphs. If the project later needs
readable ancient Egyptian text, commission it from a qualified specialist and translate it in the credits.

Before final art or dialogue, commission two reviews:

1. An Egyptologist or archaeologist with material-culture expertise, ideally one based in or from Egypt.
2. An Egyptian cultural reviewer who can assess exoticism, skin tone, accent, comedy and the relationship between
   ancient imagery and modern Egyptian identity.

Museum pages are useful starting references, not substitutes for those reviews.

## Player promise

The House of the Horizon is for the player who likes to make the map look inevitable. Its army does not receive a
blanket combat bonus. It earns strength by placing vulnerable monuments, maintaining open roads and choosing where
to commit its chariots.

The match rhythm is:

1. **Survey.** Establish a compact courtyard settlement and scout an open route to the first Ley Stone.
2. **Raise.** Build the age's Obelisk. It supplies enough Aether for utility, not enough to ignore the centre.
3. **Project.** Use chariots on open ground to threaten workers, archers and exposed casters.
4. **Connect.** Advance by placing the next monument within reach of the army and roads.
5. **Pulse.** At Legend, make the monument network part of the final battle rather than a passive economic bonus.

The intended strengths are secure development, distributed Aether, vision and open-ground mobility. The intended
weaknesses are high setup cost, predictable infrastructure, poor fighting in forests or streets and a hard spear
counter.

## Monument network

### Obelisk

The Obelisk is the faction-defining building.

| Rule | Prototype value |
|---|---:|
| Cost | 50 Timber, 20 Ore |
| Build time | 18 seconds |
| Population | None |
| Limit | One completed or reserved Obelisk per reached age |
| Spacing | At least 14 world units from another friendly Obelisk |
| Aether output | 35% of the current base output of a Shrine on a Ley Stone |
| Radiance radius | 12 world units |
| Damage rule | Output stops below 50% health and resumes after repair |
| Stacking | Aether stacks; the Radiance construction bonus does not |

Friendly buildings within Radiance construct, repair and upgrade 10% faster. This bonus rewards planned districts
without changing worker gathering rates or overlapping the future farm bonus of Rajmata's Court.

An Obelisk must never replace control of Ley Stones. Four age-capped monuments at Legend should provide about the
same Aether as 1.4 unupgraded Shrines, after a much larger material investment. The exact rate should be tuned
against caster uptime rather than accepted from this first ratio.

The building communicates its state without UI reading:

- An active capstone catches a narrow white-gold highlight and sends a restrained particle stream toward the sky.
- A damaged monument loses the highlight and shows scaffold attachment points for repair.
- The selected building draws its Radiance boundary and states its output, cap and shutdown threshold.
- Team colour appears on banners and base inlays; gold alone never communicates ownership.

### Why the rule works

The bonus changes settlement geometry and creates a military target. It also gives the faction a small recovery
route after losing a Ley Stone without making central objectives optional. Because output, age cap and repair state
are simple deterministic values, the mechanic fits the lockstep simulation plan.

Do not add a separate monument currency, worshipper job or sunlight clock in the first version. Each would add a
second system before the core placement decision has proved fun.

## Ages, army and powers

| Age | Economy and structures | Army | Queen reveal |
|---|---|---|---|
| **Hearth** | Palace, Courtyard House, Granary, Farm, Carpenter's Yard, Ore Mine, River Quay and first Obelisk | Worker, Scout, Militia and one Shrine | **Royal Survey** construction and repair aura |
| **Banner** | Archery Court, walls, Stable and second Obelisk | Spear, Archer, Chariot and apprentice casters | **Brilliant Entrance** weakens enemy damage in a cone |
| **Crown** | Towers, Siege Yard, building level III and third Obelisk | Palace Guard, full caster schools, Wardens and catapult | **Horizon Gate** travels between Palace and monuments |
| **Legend** | Fourth Obelisk, final upgrades and champion limit | Royal Colossus and late siege | **High Noon** pulses from every active monument |

The shared age names stay unchanged. Local names can appear as ceremonial subtitles only if research and
localisation can support them; players should never have to learn four different tech-tree vocabularies.

### Unique steel: Chariot

The Chariot is a two-population ranged cavalry unit. It replaces the generic light horse rather than adding a
free extra role.

| Stat or rule | First tuning target |
|---|---:|
| Health | 95 |
| Damage | 15 ranged |
| Range | 6.0 |
| Attack cycle | Slightly slower than the shared Archer |
| Speed | 15–20% faster than generic infantry |
| Cost | 25 Grain, 12 Timber, 10 Ore |
| Training | 8 seconds |
| Bonus | +40% damage to archers and casters |
| Penalty | Receives +50% damage from spears |

For the first greybox, implement it as a wide cavalry footprint with ranged fire. Do not block the faction on wheel
turning, horse-pair animation or firing while moving. The finished version may use a shallow turn arc and lose some
speed in forest, marsh and dense streets if those terrain tags remain deterministic and readable.

The player should use chariots to circle a battle, not to absorb the front line. Their width and cost make a mass
awkward in narrow approaches even before an explicit terrain penalty.

### Unique magic: Solar Adept

The Solar Adept replaces the shared Wizard. She places a visible point of light that detonates after a short delay,
dealing full damage at the centre and less at the edge. The delay gives an attentive opponent time to move.

| Stat or rule | First tuning target |
|---|---:|
| Health | 60–65 |
| Range | 5.8 |
| Impact radius | 1.6 world units |
| Delay | 0.8 seconds |
| Direct damage | 18 magic |
| Splash damage | 9 magic |
| Role | Packed infantry and stationary siege |
| Counter | Chariots, light horse, archers and focused fire |

Solar magic is invented Aether expressed as heat, glare and mirage. It does not invoke or caricature a real deity.
Keep the palette white-gold at the core with a turquoise edge so attacks remain readable against sand.

### Legend unit: Royal Colossus

The Royal Colossus is a limit-one magical construct shaped as an idealised royal guardian, not a deity, mummy or
revived corpse. It is slow, resistant to spells and good at protecting siege. It does modest building damage and
poor damage to ordinary troops. Fast units can walk away from it; concentrated siege can bring it down.

This unit is a second-pass feature. If it obscures infantry or breaks the draw-call budget, replace it with a
larger ceremonial chariot and retain the same tank-and-escort role.

## The queen

The queen's consistent silhouette is a strong horizontal collar and a narrow linen column that becomes a great
**horizon fan**. Her face, build, hair, facial hair, pronouns and skin tone stay freely selectable. Offer a range of
North African and Nile Valley complexions without assigning personality or class to any complexion.

| Age | Look | Power |
|---|---|---|
| **Hearth** | Pleated linen, woven sash, small faience collar and practical sandals | **Royal Survey:** nearby construction and repair are 15% faster |
| **Banner** | Broader collar, structured overskirt and two polished shoulder panels | **Brilliant Entrance:** a short cone of glare makes affected enemies deal 30% less damage for 5 seconds |
| **Crown** | Gilded shoulder arc, layered pleats and a trailing panel that reads from army height | **Horizon Gate:** after a 2-second channel, travel to the Palace or an active Obelisk |
| **Legend** | A folding horizon fan of linen rays and mirror tiles, opened only for reveals and casting | **High Noon:** each active Obelisk emits one expanding pulse, shielding allies for 50 and damaging enemies for 35 |

High Noon needs three safeguards: pulses hit a unit only once, damaged Obelisks do not pulse and the UI previews
every origin before the cast. This keeps the spectacle legible and prevents overlapping monuments from multiplying
damage.

The first working preset is **NeverTitties**. **Mena Business** remains a possible rival. Both require collision,
translation and cultural review before recording or publication. NeverTitties must remain an original character:
do not reproduce Queen Nefertiti's face, famous bust pose or exact crown, and do not imply that the joke describes
the historical woman.

Suggested personalities:

| Personality | Match perk | Performance |
|---|---|---|
| **The Architect** | Obelisk Radiance is 15% wider; no change to Aether output | Measured, warm authority; treats every crisis as a planning meeting that should already be over |
| **The Living Landmark** | The queen gains armour while inside Radiance; no bonus outside it | Rich theatrical certainty; holds a pause until the entire court has noticed the silhouette |

Perks are independent of preset name and appearance, as they are for the Vikings.

## Buildings and settlement art

Use ordinary buildings to carry the civilisation. The Palace and Obelisks are landmarks, not the entire faction.

| Shared function | House of the Horizon treatment |
|---|---|
| Palace | Layered courts, shaded entrance and a rising pylon silhouette; never a pyramid |
| House | Flat-roofed courtyard house with awnings, storage jars and roof access |
| Farm | Basin plots, low channels and grain storage; works on any map's fertile ground |
| Storehouse | Granary courts with visible sealed bins and tally boards using invented marks |
| Lumber yard | Carpenter's yard with bent timbers, rope, pegs and chariot parts |
| Ore mine | Quarry and mine dressing appropriate to the map; retains the shared Ore rules |
| Barracks | Drill court with shade cloth, spear racks and a clear central lane |
| Archery range | Archery court with bundled reeds and target walls |
| Stable | Open horse court, water troughs and a chariot shed |
| Siege workshop | Heavy yard with rollers, lashings and shared fantasy siege machinery |
| Harbour | River quay with ramps, cargo shade and broad working boats |
| Defence tower | Battered walls and a shaded firing platform, readable before decoration |
| Obelisk | Slender stone monument on a broad, team-coloured base with repair scaffold points |

### Palette and materials

- Sun-warmed mud brick, pale plaster and buff stone form the settlement mass.
- Faience turquoise, deep blue, copper, gold and red-brown are accents, not a saturated wash over everything.
- Farms and river edges stay green enough to reject the “all desert” cliché.
- Team colour sits on cloth, shields, chariot rails and monument bases. Every team identifier also has a distinct
  value or pattern for colour-blind readability.
- Avoid a permanent sepia filter. Shade is cool, water is slate-blue and night or fog maps retain their own light.

At army height, prioritise flat rooflines, pylons, column spacing, chariot width and the queen's horizontal fan.
Close-up props can include baskets, bread ovens, linen work, carpentry, fishing gear, geese, cattle and donkeys.
Cats are allowed as ordinary animals, not as the faction's one repeated joke.

## Map and first scenario

### Two Banks, One Crown

The first faction map is a fictional river valley, not a named historical city. A navigable river divides two
fertile banks. Dry ridges make defensible flanks, while two crossings and a central island create the main conflict.

- Each player starts on a green bank with one open chariot route and one cramped garden route.
- The nearest Ley Stone is contestable but defensible. Two more sit at a river crossing and desert oasis.
- Sparse timber makes river trade and expansion meaningful without turning trees into a historical argument.
- Open floodplain rewards chariots; settlement alleys, reeds and ridge paths favour infantry.
- Monument sites are not fixed. The spacing rule should create recognisable skylines from player decisions.

The rival court begins with the same faction in the first mirror match. This isolates faction learning and lets the
queens insult each other's planning. A later campaign opponent should be a mobile Viking or Amazon faction that
pressures monuments from a different angle.

### First playable slice

Build the smallest match that proves the faction:

1. Choose one of two queens, a personality and a Hearth look.
2. Gather the shared resources and complete one Obelisk.
3. Contest one Ley Stone rather than turtling entirely at home.
4. Reach Banner and choose a shoulder treatment during the reveal.
5. Recruit two Chariots and one Solar Adept.
6. Win by destroying the rival Palace or lose to a strike on the monument economy.
7. Earn a horizon-fan colourway for the wardrobe and use it in a rematch.

The slice needs Hearth and Banner only. Model the Legend fan as an art and selection test early, but do not build
the Colossus or High Noon until Obelisks and Chariots are fun.

## Dialogue and audio

The court speaks with the game's heightened drag confidence, not an “ancient” accent. Cast actors for character,
not an ethnic caricature. The humour targets power, administration and taste.

Write and approve the actual lines in the Royal Library before they appear here or in the game. Each shipped line
keeps its manuscript id. The first writing pass needs briefs for rival monument alignment, an overcrowded building
queue, a survey with too many routes, the first Chariot flank, a damaged Obelisk and the Legend horizon reveal.
Adapt existing shared lines only when their catalogue lineage and persona tags fit this court.

Do not joke about graves, curses, mummification, enslaved labour, modern Egyptians, sacred names or a supposedly
unchanging civilisation. Villagers should sound like workers with trades and opinions, not miniature versions of
the queen.

For music, begin with a composer and historical consultant, not a stock “desert” loop. The score can combine voice,
percussion, clappers, strings and breath instruments in a deliberately modern game arrangement, but the credits
should not call it a reconstruction unless it genuinely is one. Avoid snake-charmer clichés and pseudo-Arabian
melodies used as shorthand for all of Egypt.

Gameplay audio needs distinct cues for Obelisk completion, output shutdown, power travel, Chariot approach, Solar
Adept targeting and the pre-cast origins of High Noon. Important warnings remain literal and subtitled.

## User interface and accessibility

- The faction card states **Builder / Aether / Chariots** before the lore paragraph.
- The Obelisk tooltip compares its current output with a Shrine and shows the age cap as `1 / 2`, not as flavour.
- Placement mode shows spacing conflicts, Radiance and whether an existing foundation consumes the age slot.
- Chariot selection states **strong against Archer and Caster; countered by Spear**.
- Solar Adept targeting shows the delay and falloff circle before committing Aether.
- High Noon previews active, damaged and out-of-range monuments with different shapes as well as colours.
- Offer reduced flash intensity. Never use a full-screen white flash for solar powers.
- Preserve subtitles, chatter controls and separate voice volume from the Viking build.

## AI plan

The faction AI needs rules that expose its identity without receiving hidden bonuses.

1. Place the first Obelisk after basic housing and military production, within repair distance of the Palace.
2. Treat the second Obelisk as an expansion decision; do not build it while under immediate siege.
3. Keep at least one spear group near active monuments after enemy cavalry is seen.
4. Use Chariots on open approach nodes and retreat from a spear-heavy threat rather than feeding them into it.
5. Target exposed archers, casters and workers before armoured infantry.
6. Cast Solar Adept attacks on clusters of three or more units or on stationary siege.
7. Use Horizon Gate defensively if a monument falls below 70% health and offensively only with nearby troops.
8. Cast High Noon when two origins can affect a battle or when one pulse prevents a Palace loss.

Easy delays its second monument and reacts late to spears. Normal uses the rules above without cheats. Hard scouts
routes and raids repair workers. Slayer may receive the same modest gathering bonus planned for every faction; it
does not receive free Aether.

## Balance gates

Do not balance from lore. Track these match-level outcomes in deterministic headless games:

| Question | Pass condition for the first tuning round |
|---|---|
| Can the faction ignore Ley Stones? | A no-Ley opening loses most even games against a one-Ley opponent |
| Does an early Obelisk kill military tempo? | One-Obelisk openings survive ordinary Banner pressure without becoming the only viable opening |
| Are Chariots a universal answer? | Equal-cost Spears win clearly; Archers lose clearly; mixed armies depend on control |
| Can monuments be raided? | A committed flank can disable output before a full defensive army crosses the map |
| Does High Noon multiply unfairly? | A unit can receive at most one allied shield and one enemy hit per cast |
| Is the faction too map-dependent? | Win rate stays within five percentage points across open, mixed and narrow test maps |
| Is the mirror a stalemate? | Median Normal mirror ends within the game's 20–30 minute target |

The balance harness should compare at least three openings: fast Ley Stone, early Obelisk and early Chariot pressure.
Run them against spear rush, ranged mass and economy expansion. Record first military contact, Banner time, Aether
spent, monument uptime, worker losses and match result.

## Technical plan

The current prototype hard-codes Viking names, units, buildings and rendering in several modules. Do not add a web
of `if (egypt)` branches. Introduce a faction data seam first.

### Data seam

Add a serialisable `FactionId` to match setup and saves. A faction definition owns display keys, unit roster,
building treatments, queen wardrobe, AI opening and rule modifiers. Simulation data contains only stable ids and
numeric rules; render modules choose geometry and materials from the faction id.

Suggested structure:

```text
src/factions/types.ts
src/factions/vikings.ts
src/factions/horizon.ts
src/factions/index.ts
src/render/factions/horizon/architecture.ts
src/render/factions/horizon/queen.ts
src/i18n/horizon.ts
```

Migrate Vikings into this seam without changing their behaviour. Pin a deterministic replay or state fingerprint
before and after the migration.

### Simulation work

- Add `faction` to setup, world state, save validation and replay headers.
- Generalise troop definitions so Chariot and Solar Adept can replace shared roles.
- Add Obelisk cap, spacing, output, damage shutdown and non-stacking Radiance.
- Add origin-tagged High Noon hits so overlap cannot double-apply.
- Keep all area queries in stable entity-id order.
- Make terrain penalties discrete tags if they survive playtesting; do not base them on renderer meshes.
- Version the save schema. Old saves load as Vikings; new saves reject unknown faction ids cleanly.

### Rendering work

- Build one low-detail settlement kit before unique meshes for every building.
- Instance shared columns, awnings, jars, target walls and banners.
- Test paired horses and a wide Chariot footprint at the 300-unit target before final detail.
- Give Obelisk active, damaged and selected states without adding a light per building.
- Build the queen's Horizon fan as a foldable silhouette with a small army-scale proxy.
- Keep the scene near the design target of about 200 draw calls.

### UI and content work

- Add faction choice to New Skirmish, invitation, loading summary and save cards.
- Replace direct English labels with faction-aware translation keys.
- Add civilisation and role filters to unit help.
- Store wardrobe unlocks per faction while keeping Renown rules shared.
- Add the faction card, counter tooltips, monument cap and power-origin preview.

### Test coverage

Unit and simulation tests must cover:

- Obelisk age caps, reservations, cancellation, spacing and salvage.
- Output at full health, shutdown below half health and deterministic recovery after repair.
- Radiance non-stacking and destruction cleanup.
- Chariot bonuses, spear counter and population cost.
- Solar Adept delay, falloff and target death before impact.
- Horizon Gate valid destinations, interrupted channel and queen death.
- High Noon origin preview, one-hit rule and simultaneous monument destruction.
- Save/load, replay fingerprint and old-save migration.
- AI build order when an Obelisk site becomes invalid.

Browser tests must select the faction, complete an Obelisk, reach Banner, recruit both unique units, use the queen's
power, save, reload and finish a match. Visual captures need both camera heights at 1280×720 plus one colour-vision
simulation. Performance testing needs a mixed 300-unit battle with at least eight Obelisks on screen.

## Delivery order

| Order | Work package | Size | Exit condition |
|---:|---|---|---|
| 0 | Historical frame, naming and cultural brief | M | New Kingdom anchor and exclusions approved by both reviewers |
| 1 | Faction data seam and Viking migration | L | Existing Viking tests and pinned replay remain unchanged |
| 2 | Greybox Obelisk, Chariot and Banner slice | L | A complete mirror match is playable with placeholder art |
| 3 | Balance bots and counter pass | M | Three openings and three counters produce explainable results |
| 4 | Settlement kit and Two Banks map | XL | Both zoom levels are readable and ordinary life is represented |
| 5 | Queen Hearth/Banner model, reveal and two voices | XL | Reveal preserves control, selection and frame-rate targets |
| 6 | Crown/Legend mechanics and wardrobe | XL | Horizon Gate, High Noon and unlock loop pass simulation and browser tests |
| 7 | Final units, audio, dialogue and accessibility | L | Content review is closed and all critical cues have non-audio equivalents |
| 8 | Cross-faction balance and release QA | L | Matchup matrix, saves, replay determinism and performance gates pass |

`M`, `L` and `XL` are relative work packages, not calendar estimates. The critical path is the faction data seam,
then the Hearth/Banner greybox, then art. The Colossus, full scenario and final voice set can be cut without losing
the faction's core promise.

## Release checklist

- [ ] Player-facing faction name approved; stage names cleared in every supported language.
- [ ] Egyptian and archaeological reviews completed, credited and paid.
- [ ] No placeholder pseudo-hieroglyphs or copied inscriptions remain.
- [ ] No mummy, curse, grave-robbing, slave-labour or mock-accent jokes remain.
- [ ] Worker, domestic and craft life receive as much art attention as the monumental skyline.
- [ ] Obelisk output cannot replace a contested Ley economy.
- [ ] Chariot and Solar Adept counters are stated in the UI and true in the sim.
- [ ] All solar effects pass reduced-flash and contrast review.
- [ ] Viking replays and old saves still work after the faction refactor.
- [ ] Two Banks, One Crown meets the 20–30 minute target on Normal.
- [ ] A 300-unit mixed battle meets the frame and draw-call budgets on the target laptop.
- [ ] Every recorded line is subtitled; urgent warnings remain literal.

## Preliminary research shelf

- [The Metropolitan Museum of Art, New Kingdom chariot tablet](https://www.metmuseum.org/art/collection/search/548483)
  for chariot adoption, speed and faience.
- [UCL Digital Egypt, New Kingdom overview](https://www.ucl.ac.uk/museums-static/digitalegypt/main/guidenk.html)
  for the broad historical frame.
- [UCL Digital Egypt, house types](https://www.ucl.ac.uk/museums-static/digitalegypt/house/index.html) and
  [settlements, towns and cities](https://www.ucl.ac.uk/museums-static/digitalegypt/house/towns.html) for domestic
  architecture and the variety of settlement planning.
- [UCL Digital Egypt, House of Life](https://www.ucl.ac.uk/museums-static/digitalegypt/museum/museum2.html) for the
  relationship between court, knowledge and craft. It is background research, not a licence to turn a real
  institution into a joke or generic magic school.

These are a starting shelf only. The production bibliography should include current Egyptian scholarship and the
sources recommended by the project's paid reviewers.
