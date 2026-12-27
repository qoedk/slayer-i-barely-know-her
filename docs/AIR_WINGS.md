# Royal Air Wings

Choose **Build → Army → Airfield** at Crown. Each court has its own name and model. Pay 55 Timber and 25 Ore for the site, then train archers and transports there. Siege bombers need Legend. Flyers travel directly over water, walls and ridges. Archers and towers can shoot them down. Keep ground troops for occupation.

Select a transport near troops and use Load nearby. Fly to clear ground and choose Unload. A lost transport takes its passengers with it.

| Court | Arrow | Siege bomber | Transport |
|---|---|---|---|
| Vikings | Bowhalla (Valkyrie) | Puffin’ Hell (Battle Puffin) | Air Fjord One (Winged longship) |
| Egypt | Eagle Like an Egyptian (Nile eagle) | Scarab Airlines (Royal scarab) | Sphinx for the Lift (Winged sphinx) |
| Japan | Only Fans (War fan) | Taiko My Money (Taiko thunder drum) | Paper Planes & Poor Decisions (Origami crane) |
| China | Kite Me Baby One More Time (Dragon kite) | Drag Queen (Imperial dragon) | Junk in the Clouds (Cloud junk) |
| India | Peacock Blocker (Peacock archer) | The Air Mahal (Flying palace) | Trunk in the Sky (Flying elephant) |
| France | Gargoyle, Please (Gargoyle) | Hot Air & Graces (Royal balloon) | Haute Wheels (Flying carriage) |
| Greece | Icarus Less (Mechanical Icarus) | Bull in a Siege Shop (Bronze bull) | Pegasussy (Pegasus cavalry) |
| Mexicana | Hummingbird of Prey (Hummingbird) | Hiss and Run (Feathered serpent) | Petal to the Metal (Floating flower garden) |
| Atlantis | Manta Claus (Sky manta) | Jelly of Mass Destruction (Jellyfish) | Shell We Go? (Pearl shell) |
| Persia | Mane Attraction (Winged lion) | Brazier Things (Rosewater brazier) | Rug Airways (Magic carpet) |
| Morocco | Stork Market (Rooftop stork) | Marrakechoo (Brass lantern) | High Tea (Silver tea tray) |
| Rus | Frequent Fryer (Firebird) | Mortar She Wrote (Witch’s mortar) | Sleigh Me Queen (Winter sleigh) |
| Woodland | Owl Be Back (Barn owl) | Nut Job (Flying squirrel) | Acorn Express (Acorn airship) |
| Arctic | Tern Down for What (Arctic tern) | Narwhal of Duty (Winged narwhal) | Whale, Hello There (Aurora whale) |
| Amazons | Dragonfly-by (Dragonfly) | Claw and Disorder (War eagle) | Prime Air (Arena chariot) |
| Andes | Condor Believe It (Condor glider) | Llama Get Up There (Flying llama) | Reed Between the Lines (Reed ferry) |
| Mali | Booked for Murder (Enchanted manuscript) | Oh My Gourd (Golden calabash) | Gold Class (Sky barge) |
| The Dandy Lions | Bow Weevil (Jewel weevil) | Spore Loser (Spotted mushroom) | Dandy Liner (Dandelion seed ferry) |
| The Higher Jellies | Arc Flash (Comet skate) | Total Eclipse (Eclipse ring) | Space Available (Twin moon jelly) |
| The Motherboard | Point and Shoot (Camera quadrotor) | Drop Table (Gear press) | Lift Shift (Cargo crane) |

## Aircraft comparison

[Playing zoom](art/flights/playing.jpg) · [Reverse view in greyscale](art/flights/rear.jpg) · [Nine moving models in three poses](art/flights/motion.jpg)

Read the first two sheets across, with two courts per row in the order above. Each trio shows the archer, bomber and transport. All use the in-game scale. Team paint follows the owner. Watch for the bow, three charges or passenger basket when the upper body is hidden.

The pose sheet follows the last three courts. The beetle flies on hinged wings beneath two jewel cases. A mushroom cap pulses over the charges. Three swinging seed heads support a cradle. The skate flexes crescent fins, the eclipse has two crossing orbits, and two jelly bells pulse above a shared deck. On the mechanical craft, four rotors turn in opposing pairs, a piston operates inside counter-rotating gears, and the lift jets lengthen when moving. Run `node tools/air-wings.mjs` to recreate the sheets, close views and the [production icons](../public/air-wings.png).

## Find your Airfield

[Playing scale](art/airfields/playing.jpg) · [Rear view in greyscale](art/airfields/rear.jpg) · [All twenty names and buildings](art/airfields/gallery.jpg) · [Button icons](../public/airfields.png)

Follow the row for your court in the [gallery](art/airfields/gallery.jpg), starting at the top left. The two comparison sheets show an archery range, Workshop, part-built Airfield, regular Airfield, upgraded Airfield, third tier at Legend and rival Airfield. The shared signs are a striped windsock, two chevrons and a launch deck. Level II adds landing lights. Level III adds gold fins. Axiom’s rotor spins when the building is complete. A teal windsock belongs to you and a red one to the rival.

Select an Airfield twice in quick succession to select the matching sites in view. Choose a flyer to place one order at each eligible site, subject to housing and the resources you have left. A busy Airfield keeps its own queue. Give the group a rally point the same way as other training buildings. At the Royal Library, a single Airfield level applies to all of them, including future builds.

The Workshop keeps rams, catapults and siege research. Aircraft paid for there in an older save still finish there and can be cancelled for a refund. Keep a separate copy of the old save if you need to open it on a build from before Airfields existed. The Forge is under **Build → Magic & study**, leaving four choices in Army at laptop widths.

Run `node tools/airfields.mjs` to recreate the atlas and all review sheets, including enlarged views in `output/airfields/close.jpg`. The shots use the in-game construction, age and team models. Greyscale and colour views share a 28-unit camera height at 720 pixels.

### Carrying paid Workshop orders forward

Run `bun tools/save-probes.ts write ../flight-fixtures --flight` with this script in a checkout of `2364e0b`, then `bun tools/save-probes.ts read ../flight-fixtures --flight` with the Airfield game. Use a new directory each time. The 60 generated saves span each court and all three victory rules. Each contains a Workshop with an archer almost ready and a transport paid behind it, two Libraries with four jobs and a Harbour with two ships on order. The crown saves include an occupied carrier. Compare the entire restored match and the next 100 ticks, including production, with the original build.
