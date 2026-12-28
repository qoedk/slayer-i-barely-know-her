# The Dandy Lions, Pelagia and Axiom

## In the game · 28 December 2026

See the [workers in action](FANTASY_WORKERS.md) at the same camera height. The Dandy Lions hover on lacewings, the Higher Jellies use two arms and six trailing tendrils, and Motherboard has walking machines and tracked haulers. These silhouettes follow each crew’s owner even on another court’s terrain.

All three courts have a [national Airfield and three aircraft](AIR_WINGS.md). Press **Space** during a match to see the current wardrobe. Press **4** to preview Legend and drag to turn the queen.

| Court | Four stages from the actual game | Moving Legend companion |
| --- | --- | --- |
| The Dandy Lions | [Polly’s petal cheeks, garden dress and wings](art/queens/fae.jpg) | [Bumblebee with an invitation](art/queens/fae-legend.jpg) |
| The Higher Jellies | [Stella’s bell, blinking lenses and trailing streamers](art/queens/pelagia.jpg) | [Comet jelly with a pulsing jet](art/queens/pelagia-legend.jpg) |
| The Motherboard | [Dee’s screen, power rails and hovering chassis](art/queens/axiom.jpg) | [Mechanical bat and two counter-rotating gears](art/queens/axiom-legend.jpg) |

The workshop brief below retains the original concepts, including unused costumes and animations. See [all 80 stages](art/queens/ages.jpg) for the released versions.

## Implementation status · 18 December 2026

The original workshop brief follows this section. This table describes the first playable implementation on the release branch. The workshop’s additional mechanics and animation beats remain proposals.

| Court and save ID | Queen and rival | Field rules | Ground art |
|---|---|---|---|
| The Dandy Lions · 17 · `fae` | Polly Nation / Bea Have | Farm loads +20% | Meadow rosettes, golden dandelions and white seeds |
| The Higher Jellies · 18 · `pelagia` | Stella Plasma / Anita Dimmer | Chariots +30% speed | Violet pools and suspended drops |
| The Motherboard · 19 · `axiom` | Dee Frag / Connie Struction | Siege costs reduced by 15% | Graphite plates with copper tracks |

The chariot rank carries the Bumble Battalion, Joy Ride and Wheel Estate. Court-specific mounts share the existing movement rules. The champion uses the berserker rank. The five pet keys and their two-click routines are preserved. Spell names, six path titles and three personality labels use the shared progression system.

[Living ground](GROUND_COVER.md) starts small when a building finishes. Over 20 game seconds the surface spreads to 150% of the plot width and joins nearby gardens. The flowers and fittings grow with upgrades inside that boundary. Surviving gardens keep their share of a demolished patch. A captured northern hall grows the victor’s garden. The effect leaves movement, combat, income and visibility unchanged. Wall and gate crests identify the court. Roads, walls and gates do not generate ground. Warships retain the shared hull with local sails. The sneeze, wishweevil summon, pet delivery vignettes and bespoke champion attacks remain workshop ideas.

### Model review

Run `node tools/three-courts-review.mjs` to recreate the unlabelled sheets in `output/courts`. [Playing scale](art/three-courts/play.jpg) and [greyscale](art/three-courts/play-grey.jpg) compare Arctic, Atlantis and Mali with the three new courts. [All 20](art/three-courts/all-grey.jpg) follow save order. Compare [four ages and units](art/three-courts/looks.jpg), [rear silhouettes](art/three-courts/back-grey.jpg), [trade buildings](art/three-courts/trade.jpg), [pets](art/three-courts/pets.jpg) and [boats](art/three-courts/fleet.jpg). The review raised Stella’s brim, added separate crown antennae and a Legend halo, shortened the bee wings, forked the beetle horn and gave the puffer spines.

After integrating the waterfront update, checked the actual starting harbours of [Wishwick](art/three-courts/fae-home.jpg), [Suspended Animation](art/three-courts/pelagia-home.jpg) and [Factory Settings](art/three-courts/axiom-home.jpg).

## Workshop brief

The invitation to the Queenless Throne arrives three ways. A bumblebee delivers a folded petal with a bite out of the wax. A pulse from an empty patch of sky makes every jelly in Pelagia light up at once. Axiom receives a purchase order for one chair, assembly required.

## The first minute

Start the camera at **Port of Pollen**. A round bumblebee lands heavily enough to bow the jetty. Its rider hops off. The jetty springs back and launches the bee a foot into the air. When the player places their first house, a dandelion seed catches in a crack beside the door. A rosette unfolds. One yellow head opens, a ladybird climbs out and the bee gets straight to work.

Pan out. The original ground is still visible between buildings. Put a second house near the first and watch the two gardens knit together. Later, the entire road to the harbour runs through a meadow. Across the river, drops of light are falling **up**. Someone else got the invitation.

## A court grows under every building

The [released ground design](GROUND_COVER.md) covers the underlying soil and the fittings on a finished plot. The extra effects and gameplay bonuses in the workshop proposal below remain ideas for testing.

Every finished structure changes the ground around its footprint, from a lone mine to an enemy outpost. Terrain shows where a settlement has taken root. Each court gets one proposed home advantage below. Prototype the landscape first, then test each advantage separately.

| Moment | Fae · Wishful Thinking | Pelagia · The Upfall | Axiom · Ground Control |
|---|---|---|---|
| Foundations | A root traces a serrated leaf | A thin violet ripple travels inwards | Survey arms stamp four brass corners |
| Completion | Moss lifts, yellow dandelions open, clover fills gaps | Indigo velvet spreads, tiny glass lenses grow and lift drops of starlight | Interlocking graphite plates rise in a zipper, copper tracks click into place |
| Neighbours meet | Butterflies follow an unbroken ribbon of flowers | Ripples synchronise and luminous beads swim between bells | A travelling light tests the joined circuit, then a little inspection bot stamps it |
| Upgrade I to II to III | Leaves, yellow blooms, white clocks with a few seeds missing | Pinlights, lens clusters, a suspended constellation | Rivets, sliding vents, inset moving flywheels |
| Harbour | Lily pads and floating seed fluff bob in the lee of the pier | Drops peel off the waves into an inverted waterfall | Hinged pontoons follow the waves and a magnetic comb collects loose screws |
| Loss of last source | A puff of seeds blows away, leaving ordinary grass or sand | The drops fall down together for the first time | Plates concertina into a final square that flips back to earth |

**Placement rules to try.** Measure from the footprint edge. Halls and outposts reach six tiles, ordinary buildings three, walls and gates one. Upgrades enrich the patch at the same radius. A preview outlines the final reach. Construction hints stay inside the plot. A finished patch animates out over three seconds. Roads retain their centre line, gates their opening, resources their silhouettes. Skirt cliffs, beaches and water. Leave ferry landings and pier approaches clear. Preserve snow, sand or stone at the margins.

Same-owner patches join. For contested ground use nearest footprint, then stable building ID on ties. Blend only the visual seam. Team pennants distinguish mirrors. A surviving neighbour fills a demolished patch where it still reaches. On completed capture, recalculate from the new owners of the actual structures. A contested door alone changes nothing. Old terrain returns wherever nobody reaches. Enemy changes under fog wait for fresh sight. No particles or moving pets may give away a hidden town.

**Playtest rules.** Only owned coverage counts. No stacking, allied borrowing or extra benefit from walls and gates. Use the same eligible sources to decide the contested bonus, ignoring decorative wall strips. Show the active benefit on selection. A seed, wing, hover or rising droplet never changes water, collision, sight, elevation or route permissions.

- **Fae · Bee & Breakfast.** Wounded living troops resting in the meadow recover slowly after ten seconds out of combat. Damage interrupts the rest. Raid the nursery while the beetles are away.
- **Pelagia · Current Affairs.** An unengaged foot soldier gains a short movement bonus while crossing lit ground. Stop on damage, attack or exit. Break the chain of outposts to slow reinforcements.
- **Axiom · Planned Maintenance.** Workers repair damaged structures faster while standing on plates supplied by a different eligible building. Keep ordinary costs. Pick off the mechanics or isolate the tower.

## The Dandy Lions · Fae of Wishwick

**Queen Polly Nation** judges flower shows with terrifying impartiality. Her rival **Bea Have** runs the neighbourhood association in Upper Crust. The banner is a single airborne dandelion seed. Butter yellow, fresh leaf, warm ivory and dewdrop highlights. Give the Fae soft, low petal roofs and visible stems to separate them from Woodland’s bark buildings. Keep the white hair, cheeky chin, fern crook and translucent leaf-veined wings from the concept.

### A whole little ecosystem

- **Bumblebee cavalry** are the stars. Huge velvet bottoms, tiny saddles, pollen baskets and striped socks. They lean into turns. A sleeping bee hugs the nearest flower with all six feet. One occasionally reverses out wearing a dandelion as a wig.
- **Ladybirds** carry round spotted wing cases like shields. When posted, they close ranks into a neat red dotted line. The harbour ladybird is much smaller and carries a clipboard.
- **Dragonflies** scout with a rider tucked between four long, flat wings. Hover, dart, brake, tilt the head. **Butterflies** are healers whose two upright wings close like a prayer book between casts.
- **Horned beetles** push siege gear with a forked horn under the axle. The champion is a great shaggy rhinoceros beetle with a velvet saddle and a tiny bell that goes *ting* on impact.
- **Wishweevils** have curled trumpet noses that suck in seeds and sneeze them out as parachutes. **Lantern moths** carry glowing caterpillars in slings. **Bumblelions** are round six-legged bees with a yellow dandelion mane. The queen’s favourite tries to roar and produces a slightly embarrassed buzz.
- **Dandelions tell time.** Keep yellow blooms and mature white clocks together. At each age ceremony one giant clock sheds a ring of seeds across the town. At Legend a single seed lands on the queen’s nose. She fights the sneeze. The entire meadow goes up.

## The Higher Jellies · Pelagia of the Upper Atmosphere

**Queen Stella Plasma** belongs to a species that broadcasts its feelings in coloured light. Her rival **Anita Dimmer** has learnt to lie by flashing only on the inside. Their city is **Suspended Animation**. A divided comet marks the banner. Give Stella three gold eyes, a broad transparent bell and ribbon limbs that curl around an empty centre. The whole court floats a handspan above the ground.

Keep the sky-jellies distinct from Atlantis. No shell roofs, tridents or coral. Use hanging teardrops, black glass, electric periwinkle, lemon pinlights and upside-down spires. A house is a drop suspended between two tuning forks. Workers pull cargo underneath themselves like little moons. Babies practise hovering by holding onto the pavement. An embarrassed adult goes transparent, revealing everything it has swallowed.

## The Motherboard · Axiom of the Assembly

**Queen Dee Frag** built her own body and kept the receipt. Rival **Connie Struction** disputes the warranty. The capital is **Factory Settings**. Three stepped brass teeth mark the banner. Preserve the concept’s heavy fists, ivory ceramic shoulders, dark iron joints and narrow furnace slit. Give Dee a high segmented fan collar, a split train of folding plates and an absurdly delicate little finger for taking tea.

Buildings assemble from underneath. Houses slide out like drawers. A forge opens like a pair of jaws. The library stores memories on spinning drums. Labourers have interchangeable tool hands and wind-up tails. Machines show affection by polishing each other’s blind spots. The smallest ones have a wobbling gait and decidedly poor magnetic judgement.

## The harbour is worth a second click

Retain the five interaction keys. Give each court its own creatures, movement, hover label and two alternating replies. Keep each family together as one target. Pets cannot fight, scout or block a berth. Let them get on with their jobs when nobody clicks.

### Port of Pollen

| Key · creature and business | Hover | First click | Second click |
|---|---|---|---|
| cat · fluffy bee asleep in a thimble | Honey Comb Over • Pollen inspector | I have to sample every flower. | I’m on my third field trip. |
| goose · ladybird counting spots under her wing | Dot Comma • Berth clerk | I’ve got six spots free at the pier. | Oh, hang on. Those are mine. |
| hen · tiny horned beetle pushing a pea up the gangplank | Beetle Heave • Heavy freight | I can lift fifty times my weight. | Could you get the door? |
| raven · dragonfly holding a letter upside down | Fly By Post • Air mail | Special delivery. Into her hands, please. | She’s a caterpillar. Which ones? |
| ducks · caterpillars following a proud butterfly along a floating leaf | The Inchingtons • Walking school | Everybody hold hands. | Right. That’s taken all morning. |

When a fishing boat docks, Honey Comb Over wakes, rolls down the awning and lands in the pollen basket. A passing wishweevil carefully puts him back.

### The Departure Lounge · Pelagia

| Key · creature and business | Hover | First click | Second click |
|---|---|---|---|
| cat · transparent jelly kitten with a visible fish | Isaac Mewton • Gravity tester | I pushed a cup off the pier. | It’s nearly at the moon. |
| goose · inflatable star puff with a squeaky valve | Buoy George • Emergency buoy | In an emergency, squeeze me. | This is a cuddle. Carry on. |
| hen · six-legged moon dumpling sitting on bright beads | Moon Over Easy • Night watch | I keep the little lights warm. | One’s just called me Mum. |
| raven · ink-black ribbon ray folding itself into arrows | Ray of Right • Traffic control | Follow the arrow at the end of my tail. | Sorry. I sneezed. Other way. |
| ducks · round jellylets orbiting a sleepy parent | The Moonlighters • Lost property | Has anybody lost a moon? | It’s followed us home again. |

On arrival the jellylets line up as landing lights. The last one faces the wrong way until its parent gently rotates it.

### Port Authority Issues · Axiom

| Key · creature and business | Hover | First click | Second click |
|---|---|---|---|
| cat · magnetic tin kitten with a tail of spoons | Magnetta Pawlarity • Scrap collector | I attract precious metals. | And apparently the entire cutlery drawer. |
| goose · concertina brass gosling with a trumpet bill | Toot Suite • Fog signal | One toot for fog. Two for danger. | Seventeen because I like it. |
| hen · clockwork kiwi laying nuts into a tray | Kiwi Fixit • Parts supplier | That’s the last spare nut. | Why’s my leg come off? |
| raven · folding caliper bat measuring passing hulls | Vernier Batty • Standards officer | Your boat’s a fraction too wide. | I’ve filed a complaint. And the boat. |
| ducks · toy tug pups magnetically coupled nose to tail | The Tow Beans • Tug service | We pull together. | Could somebody face forwards? |

At departure the pups pull with tremendous effort. The boat sails off. They have been towing their own basket.

## Four looks from the back row

| Age | Polly Nation | Stella Plasma | Dee Frag |
|---|---|---|---|
| Hearth | **Fresh Pick** · short leaf wrap, cropped white curls, one bud, skips | **Light Snack** · small dome, three blunt tassels, bobs | **Starter Kit** · bare hinge shoulders, single key, marches |
| Banner | **Bee Formal** · pollen puff sleeves, striped bustle, twin plaits, banks on four wings | **Flare for Drama** · fluted brim, swept side fins, snaps open | **Power Suit** · square pads, piston heels, twin chimneys, locks elbows |
| Crown | **Petal to the Metal** · layered yellow trumpet skirt, high braided stem, raises crook | **High Visibility** · split bell, orbital fringe, long spiralling train, spins | **Hard Wear** · articulated hip panels, three crown prongs, unfolds fan collar |
| Legend | **Blown Away** · white seed halo, enormous gauze cape, sneeze and reseed | **Super Diva** · eclipse disk, luminous veil, six sweeping ribbons, briefly eclipses herself | **Full Assembly** · cathedral shoulders, pleated steel train, crown lifts off for a tiny polishing arm |

## Building signs and build-card puns

Each cell pairs a local building name with its short joke. Keep the functional role in the tooltip. Use the joke on the card and the practical completion cue in the event log.

| Role | Fae | Pelagia | Axiom |
|---|---|---|---|
| hall | Wishminster · Blow me | High Society · Above it all | Seat of Power · Batteries included |
| outpost | Far Flung · Gone to seed | Satellite Office · Need some space? | Branch Office · Remote control |
| house | Bud & Breakfast · Room to bloom | Drop Inn · No gravity, no deposit | Flat Pack · Some assembly required |
| farm | Salad Days · Lettuce grow | Light Lunch · Empty calories | Crop Rotation · Mind the blades |
| store | The Honey Pot · Sticky assets | Hold Please · In suspense | Cache & Carry · Stock response |
| yard | Twig Business · Branch manager | The Floating Log · Drift work | Board Meeting · Cut it short |
| mine | Grub Street · Dirt cheap | Dark Matter · Heavy stuff | Extract Decisions · Ore else |
| barracks | The Hive Mind · Swarm welcome | Bootless Camp · Get a grip | Drill Hall · Boring by design |
| harbour | Port of Pollen · Berth control | Departure Lounge · Catch a flight | Port Authority Issues · Docking pay |
| range | Thistle Do · Prick practice | Shooting Stars · Aim higher | Point & Click · Target market |
| library | The Leaflet · Turn over a new leaf | Reading Light · Light reading | The Manual · Nobody opens it |
| forge | Hot Cross Bugs · Temper, temper | Solar Flare · Working on a tan | Smelt It · Dealt it |
| sanctum | Wish You Were Here · Seedy rituals | Higher Calling · Bad reception | Ctrl Altar · Save often |
| workshop | The Bellows Fellows · Puff piece | Mass Production · Weight for it | The Screw Loose · Tight schedule |
| obelisk | Grandfather Clock · Thyme flies | The Great Attractor · Pull yourself together | The Upright Citizen · Outstanding in its field |
| tower | The Lookout Bud · Peeping stem | Eye in the Sky · Pier pressure | Surveillance Stack · Big Mother |
| wall / gate / turret | Thorn hedge / Snapdragons / Teasel head · Keep off the grass | Glass fins / Parting veil / Prism eye · Mind the gap | Pressed ribs / Vice jaws / Ratchet nest · Pinch point |

Give each trade a working silhouette. At the three yards a sawfly straddles a twig, suspended logs turn through a light wire, and a toothed belt feeds boards sideways. At the ranges use a split seed target, hovering concentric lenses and a mechanical pop-up dummy. Keep ramps, cargo and doors facing the working side.

## Army and fleet casting

| Role | Fae | Pelagia | Axiom |
|---|---|---|---|
| scout | Pollen Position · long four-winged dragonfly | Skip Trace · skipping comet hare | Recon Ferret · periscope ferret on treads |
| guard | Lady in Red · spotted shield | Bell Guard · weighted fringe | Body Shop · slab arms |
| seer | Fortune Tellerpillar · crystal ball of dew | Foreglow · scanning fan | Predictive Text · punch cards |
| archer | Bow Peep · thorn bow | High Beam · forked lens | Nail Technician · bolt gun |
| catapult | Peashooter · bent fern | Slingshot · orbital cradle | Throwing Arm · counterweight claw |
| elite / champion | Sir Cumference · round horned beetle | Her Tremendousness · storm bell | Major Malfunction · walking press |
| mage | Frosted Tips · lacewing fan | Cold Front · inverted icicles | Chill Pill · coolant tanks |
| wizard | Lightning Bug · flashing abdomen | Flash Mob · chain of sparks | Live Wire · arcing coils |
| witch | Social Butterfly · folded wing book | Glow Up · light transfusion | Patch Notes · tool carousel |
| warlock | Bad Moth · cocoon sling | Negative Space · hollow hood | Hex Code · punched stencil |
| summon | Wishweevil · trumpet snout | Blip · blinking jellylet | Spare Part · hopping spring |
| warden | Stick Insect · staff twice its height | Umbrella Policy · ribbed canopy | Firewall · hinged barricade |
| ram | Head Banger · forked beetle | Momentum · pendulum bulb | Knock Knock · piston face |
| mounted slot | Bumble Battalion · plush bee lancer | Joy Ride · crescent glider | Wheel Estate · single-wheel knight |
| fishing | Reel Busy · curled leaf and silk dip net | Catch Light · narrow scoop hull | Trawl & Error · paddle winch |
| transport | Lily Pad Thai · broad lily pad and petal ramp | Carry On · open gondola hanging from twin lights | Cargo Cult · low tracked barge with ramp |
| warship | Sting Operation · hornet prow and crossed thorns | Warning Shot · split hull with lens between | Hull Metal Jacket · armoured wedges and recoil rails |

Propose the chariot slot for all three mounts and berserker for the champions. Reserve solar and colossus for other courts. Keep the Fae’s bee recruit early enough to matter, with the beetle as the later siege escort. Test a short charge that stops on contact, a storm bell that slows a tightly packed front rank, and a walking press that must plant both feet before striking a building. Spears, loose spacing and hitting a stationary target give the respective counters. Hovering boats still need water.

### Workers at the water’s edge

| Town key | Fae | Pelagia | Axiom |
|---|---|---|---|
| magda | Honey • Apiarist | Halo • Lens grinder | Cam • Fitter |
| rune | Basil • Seed sorter | Flick • Signal reader | Allen • Key cutter |
| freydis | Poppy • Baker | Nova • Light cook | Patty • Press operator |
| liv | Sylvie • Silk spinner | Loop • Ribbon dresser | Belle • Cable braider |
| tor | Reed • Leaf folder | Arc • Hull blower | Weldon • Shipwright |
| pip | Pipkin • Bud racer | Dot • Hover pupil | Bit • Trainee magnet |
| haldis | Fern • Trail guide | Lux • Sky chartist | Peg • Surveyor |
| fish / bread / timber / float | Minnow / Seed cake / Twigs / Bobbing acorn | Star fry / Air bun / Suspended log / Lens float | Tinfin / Hex biscuit / Cut boards / Spring reel |

Worker acknowledgements to test include “Just pollen my weight”, “I’ll float the idea” and “On it. Literally. Reverse please.” Keep resource names and quantities explicit on delivery.

## Powers and production

| Content slot | Fae | Pelagia | Axiom |
|---|---|---|---|
| Rally / return / frost | Poll Call / Home Sweet Comb / First Frost | Group Glow / Re-entry / Absolute Zero | Roll Call / Factory Recall / System Freeze |
| Six Royal Path titles in existing order | Petal Power / The Bees’ Knees / Root Access / Wing It / Lawn Order / Make a Wish | Mood Lighting / Air Apparent / Critical Mass / Personal Space / Star Power / Big Bangs | Fine Print / Bolt Action / Heavy Industry / Overdrive / Quality Control / Hostile Takeover |

1. **First playable sketch.** Put Wishminster, a house, a harbour, a bee rider and Honey Comb Over on one shore. Show joined grass, loss of a source, seed dispersal and the two click replies. Repeat the same placement with a floating bell and a walking forge. Compare against Woodland and Atlantis. Test if players can identify each court from the ground alone.
2. **Before registration.** Follow the [court template](CIVILISATION_TEMPLATE.md). Suggested IDs and architecture pairs are `fae/dandelion`, `pelagia/upfall` and `axiom/presswork`. Complete profession and prop sheets, all building levels, ship rigs, resident replies, ceremonies, AI openings and recruitment cycles, champion costs, power tuning and rival packs. Confirm mounted availability and summon routing. Preserve old orders, profiles and role keys.
3. **Simulation and art.** Derive coverage from completed plots on load and update dirty patches after changes. Keep benefit decisions in seeded 20 Hz simulation data. Batch ground details, cap animated visitors, provide a quiet static version and profile a 300-unit march. Test same-tick demolition and replacement, disputed seams, save/load, fog, ferry access and capture on all nine maps. Verify AI affordability, first raids, inland matches and recovery after losing the network.
4. **Review.** Follow [side-by-side review](DESIGN.md#side-by-side-visual-review) with actual models in greyscale at playing zoom, all four queen looks, rear poses, rival and allied expansions, mirror matches, captured harbours, ghosts and portraits. Compare all existing courts. Record evidence before sign-off. Check reduced motion and legibility during the sneeze.
5. **Voices.** The [Royal Library](DIALOGUE_BIBLE.md#three-new-courts--audition-pages) holds the first nine audition lines. Complete all persona pools, ten selections per queen, previews, rival exchanges and victories before shipping. Keep IDs and captions with approved ElevenLabs takes. Run the court validator, verification and browser suite per [workflow](WORKFLOW.md).
