# Campaign art and performance review

## Current campaign rigs on integrated main

[All courts at playing zoom](evidence/integration/all-front.jpg) · [Unlabelled walking view from behind](evidence/integration/all-rear-grey.jpg)

Read across each quartet from Hearth to Legend. The left group runs from courts 0 to 9, the right from 10 to 19. These use the actual stage models, the game’s normal 720p camera scale and pitch, matched light and the same animation time. The ordinary and story renderers share the court designs. The stage also needs two moving points to carry and transfer props.

| Check | What to compare |
| --- | --- |
| [Standing](evidence/integration/field-still.jpg) and [walking away in grey](evidence/integration/field-walk-grey.jpg) | The first quartet is the pre-merge skirmish model from `2d145d8`. The second is the integrated story rig. Compare the Vikings, Amazons, Fae, Pelagia and Axiom down the page. The two unchanged controls show the earlier wrist system. |
| [Gesture detail](evidence/integration/gesture.jpg) | Each pair of rows shows two moments in the same flourish. The left four use ordinary play and the right four use story mode. Hippolyta’s plumed helm and two standards, Stella’s trailing arms and orbit, and Dee Frag’s display, drive and gear retain different outlines. The streamers on the story jelly are intentional. |
| [Prop exchange](evidence/integration/exchange.jpg) | Before, during and after a reach. Compare a hand against a mechanical tool, a streamer against a hand, a tool against a streamer, then the original Viking and Fae pair. Each pair was animated through the scene before sampling. The centre poses brought the two grips within 0.16–0.28 world units in these four pairings. |
| [Vessels](evidence/integration/fleet.jpg) and [grey view](evidence/integration/fleet-grey.jpg) | Read the paired skiff, longship and fishing boat before and after the merge. The last column is the moored version. The sail is down by the quay. The owner’s bow, fittings and oars remain. The tall masts and the outer Legend effects have extra space in the comparison cells. |

The render checks used real models with no new textures, portraits, costume designs or audio. Do not infer completion of every story shot or every owner’s field playthrough from these comparisons. In particular, check moving crews, the prison and the last two fields in their live scenes. `tools/storyLook.mjs` now requests the same stage rig as the campaign director.

## The escape on integrated main

29 December 2026 · Compare the [gameplay checks](QUALIFICATION.md#escape-from-the-supper) and [earlier campaign pictures](#earlier-campaign-worktree). The first two comparisons use the same camera pitch and scale as a normal 720p match. The actors come from the game. The queen designs are unchanged.

| Comparison | Reading the pictures |
|---|---|
| [Officer, escort and court](evidence/integration/escape-officers.webp) · [detail](evidence/integration/escape-rank.webp) | Look for a fisher, the captain reaching for the keys, the same captain on watch, a guard and all four queen stages. Each pair of rows shows the front and an unlabelled grey rear view. Morocco, Fae, Pelagia and Axiom use their own bodies and equipment. The closer view also includes the Vikings and Amazons. The raised shoulder boards, three cuff stripes and ribbon belong to the officer. The short sleeve is clear of the hand. |
| [Weapons, gallery and stable](evidence/integration/escape-gun-kit.webp) · [before and after in play](evidence/integration/escape-field.webp) | First compare a catapult, gun and handcart. The catapult has a high arm, the low wheeled gun an open muzzle and the cart two long handles. Find the gallery, horseshoe and capstan in the next row. Repeat in grey from behind and then close up. In the actual scene the four horns now stand on the river side, clear of the bandstand roof. The captain can turn without walking through it. |
| [Both screen sizes](evidence/integration/escape-panels.webp) · [crowded orders in grey](evidence/integration/escape-crowd.webp) | Compare 1280 × 720 with 1024 × 640. The last row is the separate Takeover gate. In the grey pairs read across and then down, before and after March. Troops can briefly obscure a wheel spoke. The turning handle, rising bars and timed hold remain independent cues. |
| [Firing sequence](evidence/integration/escape-salvo.webp) | One shot per barrel. The first frame catches the tips at the mouths of the guns. The balls follow separate arcs to one target. The ship is the former ally’s cutter. A checkpoint in mid-flight uses the firing positions before recoil. |
| [The same officer at three meetings](evidence/integration/escape-turn.webp) · [another cast](evidence/integration/escape-handover.webp) | Earlier scene above the replacement in each pair. Axiom’s service unit replaces a human officer. The Pelagian has a mantle and tentacles. The officer’s insignia follows the moving arm and chest. On the fourth beat the escort clears the passage and he can turn back. |
| [The picture and the plate](evidence/integration/escape-plate.webp) · [all 20 signatures](evidence/integration/escape-signatures.webp) | The sketch shows the handover. The sealed invitation drops to reveal the mirror. The dedication now rotates with the reverse of the plate before the close-up. The signature comes from the chosen lead. The signature sheet starts with court 7, continues to 19 and wraps to 0 through 6. |
| [Before and after](evidence/integration/escape-stage.webp) · [front and rear without colour](evidence/integration/escape-reel.webp) · [motion](evidence/integration/escape-cast.webp) | The field guns now pivot and recoil in the film as two riders escape. The empty chair rises from the pier. The furnace is behind a grille. Five stagehands raise their shields to catch the light while the sixth turns a crank. The grey view removes the backdrop from the rear rows. Read the five motion columns at 0, 0.6, 1.3, 2.4 and 4.7 seconds. |
| [Where the chair lands](evidence/integration/escape-load.webp) · [all loaded vessels](evidence/integration/escape-on-board.webp) | Compare the first hoist, the corrected landing and a second angle in grey. The old path went through the Japanese pavilion and the Egyptian awning. The chair clears both. On the junk and cog, the queen stands above the bow while the chair rests between the two structures. The full sheet follows court order 0 to 19. |

Use `tools/storyScreen.mjs` with `HERO=14 FRIEND=19 WIDTH=390 HEIGHT=175` and times `0.06,1.08,1.53,4.7` for the Amazon and Axiom pairs. Use `HERO=17 FRIEND=18` and times `0.3,1.3,4.7` for the other cast. The earlier renders used `849b39e`. The two sides of each comparison use the same actors, pose times and lighting. Some framing changed to fit the props and give the escort a clear passage. No new recordings or costume designs were used. A person still needs to judge the sound mix.

## The occupied capital

29 December 2026 · [Normal playing zoom](evidence/integration/gate-playing.webp) · [Unlabelled grey views](evidence/integration/gate-grey.webp) · [Small screen](evidence/integration/gate-small.webp) · [All twenty capitals](evidence/integration/gate-courts.webp)

Read the playing views down the page. The build at `f41bce4` is on the left. The right uses the same cast, seed 9, starting decisions, command delay and 720p scale. The moment of a moving attack can vary. The bottom pair deliberately changes the focus of the camera to reveal the occupied roof, keeping the ring in its original place. The grey sheet shows the earlier survey, revised survey and revised March command in separate rows.

- Both relief routes once had an intact wooden barrier. The naval approach now has the short wheeled shore gun from the escape. The riders pass between two angled sections of broken stakes. The first comparison hid the right section behind a tree. The gap, wheels and muzzle are distinct from above after moving both sections back. The occupier’s archers still deal the damage. There is no extra attack from the prop.
- [Count the six](evidence/integration/gate-six.webp) from top left. The earlier guard shared a tile with four villagers, and the other two shared a second tile. In the first revision the front row was behind the crossbar. The final grille leaves two distinct ranks visible before and after sending the guard. All six start on separate walkable cells in a new game. An existing position in a saved battle stays intact. The [guard, builders and ovens](evidence/integration/gate-motion.webp) use the ordinary worker and soldier rigs. Compare survey above and March below. The ovens are a permanent landmark. An unused cage no longer appears on the veterans’ approach.
- The [old and revised panel](evidence/integration/gate-hud.webp) and [worker selection](evidence/integration/gate-idle.webp) show why the new text matters. The first two rows of the panel predate the change. The wrong family manifest hid hull damage and continued through the final hold. The six villagers were counted as idle, even though they could not work. The current controls report the ship’s hull during the battery, show the six captives at the rescue, count arrivals before construction and name the occupier during the assault. Select all becomes available on release. The building message waits for an actual site or a shortage.
- The Amazon arena remains visible while Dee Frag holds it. The standard clears the arch and the troops. Read the separate court sheet from the Vikings to Axiom in registry order. The circular arena, tiled keep, tent and tiered roofs keep their different outlines without colour. In the [simulation trials](QUALIFICATION.md#return-to-the-capital) only control changes. In a separate field check of all twenty homes, the geometry and vertex colours matched the intended owner’s hall and differed from the occupier’s. The one live banner matched the occupier’s colours, then changed to the home colours at the reveal. The hall stayed in place across 2,332 sampled frames. No skirmish designs, queen stages or new models were required.

The six field cases in `tools/storyFields.spec.ts` are `shoreGuns`, `breach`, `captives`, `workers`, `ovens` and `occupied`. Both 1280 × 720 and reduced-motion 1024 × 640 passed the objective, button overlap and command checks. Physical pointer feel still needs a player.

## Earlier campaign worktree

Local Chrome on macOS, 28 December 2026. The shared base is 1c3cc4e. See the [Crown trials](Campaign%20-%20Bring%20Your%20Own%20Crown/PROGRESS.md) and [Takeover trials](Campaign%20-%20Neighbourhood%20Takeover/PROGRESS.md) for field and save results. The contact sheets here contain spoilers.

## Survey at normal zoom

Started with the in-game army, selection rings, officers in formation, command panel, map and objective pins. Checked the survey sheets using the same zoom and pitch at 720p. Look at the unlabelled pairs first. The review script renders the actual Three models. All smaller in-play props use the field versions.

| Subjects | First pass | Current front in sunlight | Back in shade without colour | Enlarged comparison |
| --- | --- | --- | --- | --- |
| Gates, crossings, banquet, stands, signals, river cargo and destinations | [Front](evidence/first-places-field-front.jpg) | [Front](evidence/places-field-front.jpg) | [Rear](evidence/places-field-rear-grey.jpg) | [Front](evidence/places-studio-front.jpg) · [Rear](evidence/places-studio-rear-grey.jpg) |
| Portrait, mail, luggage, jewellery, tools, orders, thrones and standards | [Front](evidence/first-props-field-front.jpg) | [Front](evidence/props-field-front.jpg) | [Rear](evidence/props-field-rear-grey.jpg) | [Front](evidence/props-studio-front.jpg) · [Rear](evidence/props-studio-rear-grey.jpg) |

- The children's table needed seats and a lower top. The other table still takes the grown-ups. The high stand has steps and an open gallery. The bells have a pitched roof. The wine cup has two handles. The public fountain has a fluted lower basin and two tiers.
- The seal was getting lost beside the plate. The bird needed a white body and the score of three needed a readable numeral. Gave the standards distinct trailing edges, including the swallowtail and hanging pennon. The portrait uses a frame, the stamp has a perforated edge and the plate is round. The actual prints are made for the current cast.
- Pulled shoreline rocks away from the crossings, adjusted the pin over the thief and repeated the split-army test with the contested position in view. A moving procession follows its leader's travelled path around the bank. Gold is never the only indication of progress.

## Performers

All four ages together in each row, from Hearth on the left through Legend on the right. The rig exposes wrist positions, lids and eyebrows to the director. No change to a queen's underlying costume, face, normal walk, portrait or wardrobe selection.

| Court indices | Standing | Walking away, unlabelled greyscale | Gesture |
| --- | --- | --- | --- |
| 0–9 | [Front](evidence/cast-0-still.jpg) | [Rear](evidence/cast-0-march-grey.jpg) | [Salute](evidence/cast-0-salute.jpg) |
| 10–19 | [Front](evidence/cast-1-still.jpg) | [Rear](evidence/cast-1-march-grey.jpg) | [Salute](evidence/cast-1-salute.jpg) |

The Fae wings, Pelagian tendrils, Egyptian crown and Japanese sleeves make useful tests of contact, gaze and occlusion. Checked the stills, action frames and close-ups. The wrist solve keeps an offered object in a hand until the other woman can take it. A moving crown now stays in shot. The wearer's bow makes room for the giver. The echo in the boat reverses the action.

- [The island](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/island.jpg) and [the last boat](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/return.jpg) use the same turn, holes and patched sail. First the boat returns for six. After a year there is one woman waiting. The boarding approach used to disappear behind the canvas. Repeated the shot from the other side.
- [The cuff at tea and handover](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/contact.jpg), [the reply](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/pigeon.jpg) and [the signet and stamp](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/signet.jpg). The fruit obstructed the bird. Moved the place setting, gave the cuff a pocket, held the reaction and let the audience see the beak before the caption. The folded linen now hangs from one corner. The old flat square resembled an envelope.
- [The return of the crown and the last dance](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/dance.jpg). Both women fit under the torn cloak with the original monogram. The bandage stays on the injured hand through the dance.
- [The crowning and the unnecessary bow](Campaign%20-%20Neighbourhood%20Takeover/evidence/bow.jpg). Check the clearance above each woman. The carpenter has raised the crossbar before the second bow. The fan, elephant and carpet stay in shot.

## Reproduce the review

Run from the root with Chrome, the pinned dependencies and Playwright installed. Both scripts start and close their own loopback server. The first generates the full light, dark, colour, grey, pose and scale matrix. The second takes a shot name filter, then elapsed seconds within each shot. Look at the review images without the name index first.

```sh
node tools/storyLook.mjs playwright-report/campaigns/zoom
node tools/storyScreen.mjs playwright-report/campaigns/whole
FRIEND=17 HERO=2 WIDTH=334 HEIGHT=146 node tools/storyScreen.mjs playwright-report/campaigns/motion '^(returnShip|volley|rescue|shoeBack|stranded|turnAgain|samePatch|giveKeys)$' '0.36,1.56,2.4,6.6'
```

The director's sheets use the real cast and scenery without HUD or captions. They are separate from Playwright's browser screenshots. The optional `--posters` output is for regenerating the two public, spoiler-safe cover images only.

## Field tuning · 28 December

- [First laundry silhouette](evidence/first-drawers.jpg) and the revised places sheets above. The first version resembled a box. Two puffed legs, an open gap, waist and ruffles read from both sides in grey. [Motion comparison](Campaign%20-%20Neighbourhood%20Takeover/evidence/processions.jpg) includes the turn, laundry and both heights at the arch.
- [Captain comparison](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/captain.jpg) with the Japanese and Fae cast. Repeated with the Pelagian ally. Corrected the detached gold cuff and a key ring above his wrist. The guest now clears the officer when boarding.
- The main camera and health bars disagreed about unseen troops, particularly at the far signal mast. Shared one visibility test between the models, bars, hit testing and chart. Story pins stay visible as destinations. Repeat on the final browser build.

## Trays, boats and the order panel · 28 December

- [First boat](Campaign%20-%20Neighbourhood%20Takeover/evidence/first-boat.jpg) and [the new river delivery](Campaign%20-%20Neighbourhood%20Takeover/evidence/boat.jpg). The dish used to sit outside the boat on a turn. Props use the rendered hull's real frame. Checked the cloche, the patched sail and the coffin on different vessels. At the [orchard](Campaign%20-%20Neighbourhood%20Takeover/evidence/carriers.jpg) the two carriers are distinct from the woodcutters and other troops. At the [terrace](Campaign%20-%20Neighbourhood%20Takeover/evidence/terrace.jpg) the selection, status and delivery count show a straggler.
- The [prop sheets](evidence/props-field-front.jpg) include the oval roast, round lid and tall domed tray beside a plate and the same bird alive. Checked the rear and enlarged views in the table above. The white rim still catches light on the sheltered side. Compared the lid in motion with the cook's face and the bird on the perch.
- Compare [stacked orders](evidence/tall-orders.jpg) with the [new formation](evidence/orders.jpg) and [the masts](evidence/masts.jpg). A third target pushed the status over the fight. The row now wraps the place names separately, keeps the hold clock visible and reserves the centre for the action. The 1024 × 640 review also caught the army tally underneath Pause and the court button brushing the panel. Reduced the campaign-only margins and resource spacing.
- Reproduce with `SMALL=1 bun run test:e2e --config story.playwright.config.ts -g 'live field'` after a production build. These are **seeded** normal-speed simulations restored at 0.5× for viewing. Each test checks the objective panel's bounds and button hit targets in the live game, pans to an actor or a destination, then issues an in-game order. The larger 1280 × 720 check omits SMALL. It retains motion.

### The lotus pools

The last two rows of the places sheets above put the river crossings, pond, defensive timber, silk pavilion and ice bucket beside the road bridge, palisade, canvas stand and barrel. The roofed stand has parallel stripes, the floating box has a splayed fan and two pontoons. A wine stain, drain and handles distinguish the dry fountain from the tiered public fountain. The empty basin has its own low camera. Kept the grating, shoal stones and timber boom distinct in silhouette and checked the rear in greyscale. Moved adjacent fan panels slightly apart to stop flicker.

| First field, 1280 × 720 | Revised field at the same stage, 1280 × 720 | Two different contacts at 1024 × 640 |
| --- | --- | --- |
| [Bridge crossing the judges](Campaign%20-%20Neighbourhood%20Takeover/evidence/first-tow.jpg) | [Shallow ford](Campaign%20-%20Neighbourhood%20Takeover/evidence/tow.jpg) | [Absorbing the volley](Campaign%20-%20Neighbourhood%20Takeover/evidence/timber.jpg) · [Landing below the stand](Campaign%20-%20Neighbourhood%20Takeover/evidence/landing.jpg) |

The bridge cut across the judges' heads and the trees covered Shah's company. Cut back the grove, put the stepping stones below the water and lowered the units and selection rings in the channel. The ordinary bridge stays in the other chapters. Checked the mounted companies, hand chain, both rescues, both crossings, target rings, warship orders and hit status in ten smaller desktop fixtures. The 4A rescuers and the troops they retrieve now fit the listed beds. A neutral post no longer interrupts the operation.

Checked [the dropped sides and fans](Campaign%20-%20Neighbourhood%20Takeover/evidence/emergence.jpg) and [both parties coming ashore](Campaign%20-%20Neighbourhood%20Takeover/evidence/swimmers.jpg) at four key poses. Put the gun mouths below the coral, raised the frame for Sari's crown and the ice bucket, moved the tickets clear of the seller and lowered the bucket past the porter's face. The cheap seats bring the Contender in on a shield. When left afloat, their striped canopy is still recognisable. No new queen wardrobe.

## 28 December · two crossings, the box office and an interview

With e850e8f and the wharf changes, started in the actual game at playing zoom. Used the same camera and saved approaches in Chrome at 1024 × 640 with reduced motion, then compared the last three rows of the survey sheets at the top. The ore tipper has two tall wheels, open shafts and a flared metal hopper. The striped roof survives in three states. Flat wreckage and loose tickets give way to a high watch with a working deck. The stage uses a tall open fan of silver blades in place of a canopy. Front and rear views in shade and sunlight separate the two carts, grandstand, wreck, dock watch, silver stage, fords, low cinematic crossing and raised playing deck. The queen models and their four stages are unchanged.

| Observed problem | Revised view | Check |
| --- | --- | --- |
| [Mast through the old deck](Campaign%20-%20Neighbourhood%20Takeover/evidence/first-wharf.jpg) | [Wharf run](Campaign%20-%20Neighbourhood%20Takeover/evidence/wharf.jpg) | Compare [troops on the upper surface](Campaign%20-%20Neighbourhood%20Takeover/evidence/ramp.jpg) with the open water below. The deck, capture ring and pointer use the same ramps. |
| [Bag in shade](Campaign%20-%20Neighbourhood%20Takeover/evidence/first-bag.jpg) | [Recovery signal](Campaign%20-%20Neighbourhood%20Takeover/evidence/bag.jpg) | The dashed ring and item name survive the fog without drawing unseen troops. The marker clears after relief. The saw and bag ride higher over the ranks. |
| [Carpenter’s hand blocking his face, red bundles on red paving](Campaign%20-%20Neighbourhood%20Takeover/evidence/first-proof.jpg) | [Unobstructed reaction and overhead reveal](Campaign%20-%20Neighbourhood%20Takeover/evidence/proof.jpg) | He turns to the producer before “Twice.” Two loose pieces remain separate at the top of the new green table. Six bundles and seven more fit below them. |

The first wharf review also caught the pennant leaving frame. Check [the wider framing](Campaign%20-%20Neighbourhood%20Takeover/evidence/watch.jpg). Matched both jobs for Sari with the appropriate platform behind the guests, with a separate shot before GP-41. For reproduction use `tools/storyLook.mjs`, `tools/storyScreen.mjs` with ORDERS=AABAAABABBB and AAAAABAAABB at 0.17, 0.93, 2.1 and 3.8 seconds and the live field and escort tests in `tools/storyFields.spec.ts`. The two live escort tests start at genuine dropped loads produced by the simulation. Only the subsequent commands are through the browser.

### The receiving line and the toast

Reviewed the actual 1024 × 640 survey and march views first. In the [first band view](Campaign%20-%20Neighbourhood%20Takeover/evidence/first-brass.jpg), musicians merged into the herd and the last guests stepped into the laid table. In the [second pass](Campaign%20-%20Neighbourhood%20Takeover/evidence/brass.jpg), the west lane runs through the bower and the eastern lane keeps the elephants clear. Check the [two abreast crossing](Campaign%20-%20Neighbourhood%20Takeover/evidence/twelve.jpg) and the [tail on the ramp](Campaign%20-%20Neighbourhood%20Takeover/evidence/rear.jpg). Matched the key, waxed letter, three pale stones on a purple tray, receipt book and crown in the last row of the prop sheets. The normal and low tables without the bunch in row three are the same furniture cleared for a single grape.

| Review | Colour and motion | Rear quarter in greyscale |
| --- | --- | --- |
| [First framing](Campaign%20-%20Neighbourhood%20Takeover/evidence/first-chair.jpg) clipped Sari and lost the initials. Raised the camera, sewed the lettering to the moving cushion and separated the two walks to the door. | [Sari, cushion, saw and twenty-two raised cups](Campaign%20-%20Neighbourhood%20Takeover/evidence/chair.jpg) | [Same models](Campaign%20-%20Neighbourhood%20Takeover/evidence/turn-views.jpg) |
| The closed box originally showed the stone and floated away from the hands. The case now tracks both palms. Compared the drummer at the wedding proposal and the pools. | [Glasses, ring, folded napkin and drum](Campaign%20-%20Neighbourhood%20Takeover/evidence/ring.jpg) | [Reverse shots](Campaign%20-%20Neighbourhood%20Takeover/evidence/ring-views.jpg) |

The [grape and the rewind](Campaign%20-%20Neighbourhood%20Takeover/evidence/return.jpg) are separate beats. The correction stays legible at the final still. The existing four stages of each queen are unchanged. The broad salute uses the same Indian elephant body and separate moving legs and trunk. Only this performance omits the fixed trunk. Each cup stays level while the animal bends. For inspection behind the actors, pass `ANGLE=2.44 GREY=1 CUTAWAY=1` to `tools/storyScreen.mjs` to hide the garden wall and palace scenery in the comparison. The camera and backdrop in play are untouched.

### The rival settlement

Compared the three carts in the bottom row of the actual [playing view](evidence/places-field-front.jpg) and [reverse greyscale](evidence/places-field-rear-grey.jpg), then the [studio](evidence/places-studio-front.jpg) and [rear](evidence/places-studio-rear-grey.jpg). The kitchen's low four-wheel dray has a high stack of split timber, a yoke and two ropes. The lunch cart has open rails and baskets. The ore tipper has two wheels, shafts and a flared lip. On the [upper bridge](Campaign%20-%20Neighbourhood%20Takeover/evidence/kitchen-cart.jpg) the axles follow the slope. On the [lower bridge](Campaign%20-%20Neighbourhood%20Takeover/evidence/hauling.jpg) it follows the actual track of the animals.

| Comparable views | What changed |
| --- | --- |
| [First yard](Campaign%20-%20Neighbourhood%20Takeover/evidence/first-yard.jpg) and [same opposing engine](Campaign%20-%20Neighbourhood%20Takeover/evidence/shipyard.jpg) | The first tooltip called Jade's equipment a Persian Mosaic Slinger. The second reads Firework cart, matching the engine. Check the names and the actual working structures during [Autumn's build](Campaign%20-%20Neighbourhood%20Takeover/evidence/woodland.jpg) and after [joint construction](Campaign%20-%20Neighbourhood%20Takeover/evidence/joint-yard.jpg). |
| [Hall under siege](Campaign%20-%20Neighbourhood%20Takeover/evidence/siege.jpg) and [grandstand](Campaign%20-%20Neighbourhood%20Takeover/evidence/grandstand.jpg) | The completed hall, stove, store, ticket office and reviewing stand use the ordinary building footprints plus public seats. The striped roof rises with real progress and the front row fills once work is complete. Removed the old stage gate and unattended carpet that overlapped the work. |
| [First lift](Campaign%20-%20Neighbourhood%20Takeover/evidence/first-hoist.jpg), [loaded carts](Campaign%20-%20Neighbourhood%20Takeover/evidence/woodwork.jpg), [same palace and one extra step](Campaign%20-%20Neighbourhood%20Takeover/evidence/hoist.jpg), [the builders](Campaign%20-%20Neighbourhood%20Takeover/evidence/brickwork.jpg) | The first two elephants met in the middle and hid Shah. Moved them to opposite ends of a carrying pole, articulated the trunk tips, raised the camera with the stand and put Sari on the left elephant. Replaced the two empty platforms with balconies, balustrades, ladders and a staggered climb. Each builder grips his own brick. The queen wardrobes and ordinary elephants are unchanged. |

[Reverse comparison](Campaign%20-%20Neighbourhood%20Takeover/evidence/lift-reverse.jpg) with the backdrop removed, the actual groves, balconies and roofs still in place. Use `tools/storyScreen.mjs` with ORDERS=AABAAAAABBB, ANGLE=2.44, GREY=1, CUTAWAY=1 at 0.17, 1.42, 2.52 and 4.1 seconds. The performance camera stays on the clear side of the palace. The shots with the lit steps use ORDERS=AAAAAAAABBB.

## The palace · 28 December

The row beginning with the red stairs in the [playing view](evidence/places-field-front.jpg) and [reverse greyscale](evidence/places-field-rear-grey.jpg) compares the stairs with a split-roof shelter, gate posts, open throne hall, dais and a stand. Checked [front detail](evidence/places-studio-front.jpg) and [rear detail](evidence/places-studio-rear-grey.jpg). The shelter has three long open sides, a low double pitch, timber at ground level and no steps. The hall has an open front for the capture ring, six spires and a paved central aisle that stays visible between mounted troops. The pillared side and spires read from the rear in grey. See the [palace log](Campaign%20-%20Neighbourhood%20Takeover/PROGRESS.md#28-december--hold-that-door) for selection, both entrances, fighting, both sides of the raised wall and the actual moving models in the projector. Widened the balcony view to leave room for the Hostess's headdress. Replaced an empty queue on the stair with the alternating porters handing up supplies. Queen designs and their four stages are unchanged.

## Both sides of the river · 28 December

The two barrel roofs read as the same building on the first survey. The mine gets a spoked winding wheel with a bucket of silver. The outpost has a high square beacon, an open frame and a ladder. Both attach to the existing completed building, and leave the colour and silhouette of its owner visible.

- [At playing zoom](evidence/works-field-front.jpg) and [reverse, greyscale](evidence/works-field-rear-grey.jpg). Top row Autumn and bottom row Yrsa. Read each row as original mine, original outpost, fitted mine, fitted outpost. Compare the [close view](evidence/works-studio-front.jpg) and [other side](evidence/works-studio-rear-grey.jpg). The first fittings ran into the Woodland doors. Moving the wheel back and the basket out kept the doorways and rooflines clear.
- The two rows starting with a tree and a round tower near the foot of the [matched scenery sheet](evidence/places-field-front.jpg) and [unlabelled rear view](evidence/places-field-rear-grey.jpg) compare the privet, standing mirror and toll board to trees, doors and masts. They compare the two fittings with the watchpost, tower and mill. Inspect the [front](evidence/places-studio-front.jpg) and [reverse](evidence/places-studio-rear-grey.jpg) at studio zoom. No queen art changed.
- [First grouping](Campaign%20-%20Neighbourhood%20Takeover/evidence/first-mirror.jpg) and [clearer ground](Campaign%20-%20Neighbourhood%20Takeover/evidence/mirror.jpg) on seed 9, with Sari out. Jade now stands clear of the grove. The glass is free to pivot when the cavalry move. In the [closing shots](Campaign%20-%20Neighbourhood%20Takeover/evidence/river-film.jpg) all three judges sit facing away from Autumn. Moving the hedge out of her dress and taking two foreground standards out of the last shot keeps the speakers and the toll legible.

## The handover · 28 December

The first hill fort formation hid Polly behind an engine. Compare the [first blocking](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/first-gate.jpg) with the wider gap. The scene uses the same queen meshes and costumes as the four-stage comparison. The captain wears the chosen court's fabric with a badge and three stripes on the receiving arm. He turns that arm away when the veterans pass him. The officer aboard the prison boat is the same man.

| Business in the scene | Playing frame | Reverse without colour or backdrop |
| --- | --- | --- |
| Veterans, marines, engines and the spare keys | [Front](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/handover.jpg) | [Rear](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/handover-back.jpg) |
| The captain, boarding plank, three packets and the coronation flotilla | [Front](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/dispatches.jpg) | [Rear](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/dispatches-back.jpg) |
| Printed sketch, orchestra, silk and the last boat | [Front](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/officer.jpg) | [Rear](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/officer-back.jpg) |

The oars move together and each train falls over the rail into the water. In the first framing the leftmost sketch disappeared over the edge. Moved all three to keep the picture visible through the last beat. Captures via `tools/storyScreen.mjs`, 364 × 156 per cell at 0.12, 1.3, 2.1 and 3.8 seconds. Catherine and Polly, rival Jade. For the reverse use `ANGLE=2.44 GREY=1 CUTAWAY=1`. The [live encounter and arrival](Campaign%20-%20Bring%20Your%20Own%20Crown/PROGRESS.md#28-december--strictly-personal) also check the playable Viking rival seen when Catherine and Polly are picked from the menu.

## One of a kind · 28 December

- Survey of the live field in Chrome, Yumi First and NeverTitties, rival Yrsa Major. [Letter and answer](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/post-duplicates.jpg), [desk](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/post-post.jpg), [book](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/post-book.jpg), [bridge](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/post-safe.jpg) and [the reduced-motion overview](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/post-route.jpg). Returning to the projector after a reload still leaves its simulation at tick zero. The first shot was too high to make out her hand. Brought the camera closer to her desk, then pulled back for the route. Two Playwright checks using `tests/storyCuts.spec.ts`.
- At playing zoom the [first clerk](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/first-desk.jpg) was lost among three guards and the fire was inside the roof. Compare [the new clerk](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/clerk.jpg) against the living escort at the [ledger](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/post-guard.jpg). Lifted the fire onto the eaves, gave the flame its own glow and set the clerk to one side with the letter. Gave the stone slab three tall quills at the right corner so the rear silhouette differs from a dining table. Last row on the [playing surface](evidence/places-field-front.jpg), [rear on dark ground](evidence/places-field-rear-grey.jpg), [front crop](evidence/places-studio-front.jpg) and [reverse crop](evidence/places-studio-rear-grey.jpg) compares shelter, post office and watchpost, then table, counter and low table. The winged wax seal is double-sided. The roof has two slopes, with open brass pigeonholes beneath the front eave.
- [First staging](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/first-routes.jpg) used place settings for the clerk and printed the same words on all three pages. Compare the new itineraries by their shapes, the printed names and three matching nights. The water lands on the same stone as in the field. The first wax seals obscured two words in the invitations. Lowered the seals and kept the players’ faces above the text. The rival looks away from the signal, then directly at the hand that returned it. The aunt wears a black hat at breakfast.

| Staging, Yumi and NeverTitties, rival Jade | Action and still | Reverse in greyscale |
| --- | --- | --- |
| Heralds, invitation, arrows, tow | [Front](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/marble.jpg) | [Rear](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/marble-back.jpg) |
| Engines, post house, book and itineraries | [Front](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/itinerary.jpg) | [Rear](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/itinerary-back.jpg) |
| The seal, riders, private signal and aunt | [Front](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/private.jpg) | [Rear](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/private-back.jpg) |

The atlas is a physical insert. Its unprinted back is hidden from the audience. The second row on the middle sheet is the director’s stand-in for the live-field survey seen above. Reproduced using `tools/storyScreen.mjs`, `HERO=2 FRIEND=1 ORDERS=AA WIDTH=356 HEIGHT=152` at 0.14, 0.73, 1.96 and 4.7 seconds. For reverse add `ANGLE=2.44 GREY=1 CUTAWAY=1`. Rechecked the letter in [another hand](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/second-signal.jpg) with HERO=9, FRIEND=19. No change to a queen model or outfit.
