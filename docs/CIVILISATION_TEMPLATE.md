# A blank civilisation

## Create a draft

From the repository root, choose a lowercase ID. The example uses a disposable sample.

```sh
bun tools/civilisation.ts new sample
bun tools/civilisation.ts check sample
```

The first command writes two editable TypeScript files. It refuses to overwrite an existing ID. The second reports missing fields until the draft is complete. Drafts never appear in a match, menu or save.

- `src/data/civilisations/sample.ts` holds pure simulation rules. Set the mount, champion, age, summoning limit, excluded units, monument ability, optional trade costs and AI plan. The generated default ranks must be reviewed. Use `courtPlot(kind, dx, z)` from `src/data/dynasty.ts` for opening and expansion sites so they move with the keep on old and expanded maps. Give each age a recruitment cycle. The last cycle repeats. The first raid must be able to recruit its required unit.
- `src/i18n/civilisations/sample.ts` holds the court identity, rival, queen, palette, catalogue, town cast, building and recruitment copy, powers, voice routing and art selections. Use `src/i18n/fjord.ts` and `src/i18n/horizon.ts` for examples. The Viking pack captures existing English source strings before the HUD binds a match.
- `blankHouse()` and `blankCivilisation()` also work in code. The latter creates fresh nested values, including the animated fitting model. Keep editable content separate from deterministic rules.

## Fit the queen

For a fitting, call `makeQueen(age, draft.queen.design)` from the renderer. Ages run from 0 to 3. Check idle, walk, flourish and reveal from the gameplay camera and in the wardrobe. The plain rig has no braids, crown or culture-specific train. In `src/data/queen.ts`, head controls hair, regalia controls costume and crown, scale controls face proportions, complexion sets skin, and stance sets head tilt. Body scales the rig, stride sets step cadence, sway controls head movement, and makeup sets iris, blush, contour, lid, lip, shadow and winged liner. Wig and beard are profile defaults. All courts generate their portrait from the current outfit. Add new geometry in `render/queen` and wire it through `render/queen.ts`. Check the rival in `render/frostholm.ts` and the portrait crop in `render/medal.ts` too.

Compare the new figure with the [existing cast](QUEEN_PROGRESSION.md) before registering a court. Fit the optional national beard to its attachment and check its medal with the player’s saved colours. Verify the rival independently. Give the Legend companion its own articulated motion and a path clear of the queen while turning, walking and revealing. Measure all four wardrobe frames with `tools/wardrobe-bounds.ts` at the supported panel widths. Use a fitting creature or machine anatomy when the character calls for it.

Add the queen’s own names to `queen.rolls`. A roll also includes her default name once. Other courts’ names stay out of this list. Register the three swatches for her regalia in `src/data/wardrobe.ts`. Preserve the original material for the starter line. Apply both earned colours to garment surfaces on every age, including the rear view. Test a fresh profile and a returning owner on foreign terrain. Compare the real wardrobe, portraits, standing and moving figures with `node tools/wardrobe-review.mjs output/wardrobe`.

## Authoring checklist

| Area | Fill in the draft | Check in play |
| --- | --- | --- |
| Identity | id, name, city, palace, banner, trait | Match picker, loading, map pins, return home, accessibility labels, saves, rematch |
| Interface | theme gold, rim, deep, ink, accent and banner | Navigation, selected buttons, plaques, standard, sigil, minimap, contrast and wrapping at narrow widths |
| Court | Queen name, random rolls, three personas, gowns and four outfits | New profile, existing profile, pronouns, reroll, preview, age transitions, portrait and rival queen |
| Dialogue | Manuscript ID to exact text, each persona's ten cue pools and voice | Select, move, attack, raid, age, fallen crown, return, win, loss, ship, plus debut, preview, opponent and silent captions |
| Town | Recruit names, replies, every town key with label and two interactions | Starting workers, new hires, idle chatter, children, vendors, animals, catches, deliveries and empty states |
| Economy | Buildings, puns, completion comments and opening plans | Build cards, hints, cost errors, placement, construction, benefits, upgrades, repairs, capture, destruction and refunds |
| Army and fleet | Unit names, AI roster, champion and three ship names | Recruit queues, scouts, troop tips, research, unit selection, enemy hover, transport, sinking, landing and summon limits |
| Air wing | [National Airfield](AIR_WINGS.md), flying archer, bomber and transport | Building upgrades, group production, embarkation, landing, hover height, owner after capture and earlier queues after reload |
| Library | National thumbnails and local names | Compare each with the actual building at playing zoom, read both levels and check the queue, cost and refund |
| Progression | Chapters, three spells, six powers, trait | Research paths, unlocks, shrines, resources, cooldowns, status text, spell effects and distinctive bonus |
| Art | Worker clothing, architecture, ships, units, icons and effects | Silhouette at game zoom, construction stages, flags, colours, projectiles, terrain contrast and rival markings |
| Rival | Review the same identity from the other side | Raids, contact, defeat, retreat, return, outposts, diplomacy, secondary courts and victory |

## Give each court its own buildings

Before checking the draft, assign its stable court ID a **unique** style in
`architectureByCourt` in `src/data/architecture.ts`. Set the draft’s `art.architecture`
to that exact value. The existing assignments are `fjord → timber`, `horizon → courtyard`
and `japan → keep`. Blank, unknown, copied and duplicate styles fail validation.
A court may share construction techniques, but must have its own model selection.

- Implement the new style in `src/render/town.ts` for the home village, rival capital,
  allied towns and fresh outposts. Include the hall, house, tower and boathouse.
- Cover every construction plan and placement ghost in `src/render/homestead.ts`,
  walls, gates and public works in `src/render/realms.ts`, and the portrait atlas in
  `src/voxel-icon.tsx` and `tools/petal-icons.mjs`. Keep the exhaustive
  `missingArchitecture` checks. Never route an unhandled style to another court.
- Extend the renderer expectations in `tests/civilisation.test.ts`. Check the owning
  court on foreign terrain, in mirror matches and after save/load and capture. Compare
  the capital and a newly founded settlement together at playing zoom. Follow the
  [visual review](DESIGN.md#side-by-side-visual-review) before approving new models.

## Register a finished draft

1. Run `bun tools/civilisation.ts check sample` and resolve each gap. Use manuscript IDs and exact dialogue from `docs/DIALOGUE_BIBLE.md`. A recordings folder means clips live at `public/<folder>/<ID>.mp3`. Complete the [queen recording workflow](#queen-recordings) before registration. A blank recordings folder fails validation. Use `victoryAgainst` for lines that mention a particular opposing court.
2. In `src/data/dynasty.ts`, import the rules from `./civilisations/sample` and append them to `houses`. Keep the order permanent. Vikings use save ID 0 and the original wardrobe key. Egypt uses ID 1 and the suffix `.horizon`. Japan uses ID 2, the slug `japan` and the suffix `.japan`. Mexicana uses ID 3, the slug `mexicana` and the suffix `.mexicana`. A new ID needs its own URL slug and profile suffix.
3. In `src/i18n/registry.ts`, import the content from `./civilisations/sample` and add it to `packs` under its ID. The picker, pause shortcuts, URL routes, rival selector, wardrobe, unit availability, AI and captions read these registrations. The URL accepts independent `faction`, `rival` and `terrain` parameters. Omitted sides on old saves keep their original defaults.
4. Run `bun tools/civilisation.ts check`, `bun run verify` and the browser tests. Cover all nine terrains across the three modes and test both sides, including mirror matches and enemy expansions. See the [regression checklist](WORKFLOW.md). Test profile changes, save/load, age changes, allied and enemy tooltips, recruitment, raids and victory. Check the rival can afford its opening, reach its sites and launch a raid.
5. Check every faction-specific detail as a player and an opponent. Numeric role and save keys such as `goose`, `fjord` and `frost` stay stable across cultures. The visible names belong to the selected pack.

## Queen recordings

1. Write each line in the [Royal Library](DIALOGUE_BIBLE.md) first. Match culture, persona and trigger. Keep the exact text and ID through catalogue, caption and MP3. Separate persona previews, selection replies, event cues, exchanges and opponent-specific victories.
2. Reuse the approved ElevenLabs voice for an existing queen. For a new queen audition contrasting ElevenLabs voices on the same short script across personas. Choose the voice before rendering the full set. Keep auditions, casting metadata and credentials local.
3. Render the approved performance with ElevenLabs. Set `audio.recordings` to the folder name. Run `bun tools/civilisation.ts check`. The build checks for missing or empty player and banter files, including wardrobe and persona previews. Rival contact and return use `public/banter`. Flag missing recordings to the user with the queen and exact IDs immediately. Supply the approved recordings before release. Playback failures show a dismissible warning naming the file. Captions remain available. No device speech is used.
4. Give each queen ten original selection replies shared across her styles. Shuffle without replacement and avoid a repeat across the boundary. Keep `voicePreview` separate. Enabling audio and holding the selection key must not spend extra replies.
5. Verify file coverage, distinct takes, decoding, levels and pronunciation. Listen in the browser with rapid clicks, each persona, rematches, rival cues, victory variants, mute and captions. Check urgent warnings remain readable during banter.

For main-rival banter, check both speakers separately. Current player voices are Lily (Yrsa), E (NeverTitties) and B (Yumi First). Hilda uses Alice. The Egyptian and Japanese rivals each use their own audition A. Check the exchange IDs in `src/i18n/banter.ts` against the Library and `public/banter`. Test same-court pairs as well as mixed courts. A reply should finish before selection chatter resumes.

## Art and writing acceptance checks for every court and individual addition

Apply the [mandatory side-by-side review](DESIGN.md#side-by-side-visual-review) for one new or revised model as well as a full nation. Include all four stages when changing any queen look.

Reuse the rig and the economic rules. Design the content from a blank sheet. Before generating a court, inventory every build menu entry, starting prop, upgrade, fortification, captured settlement, worker profession, resident, pet, combat rank, specialist, summon, scout, ship and outfit. For each, specify its gameplay role, local name, dominant silhouette from above, construction or cut, material, surface pattern and identifying movement or prop. Include player and rival versions. Check the finished inventory against the game.

- Make each building identifiable by its footprint, open or enclosed spaces, roof construction, height and trade equipment. Model the material at play scale, for example bundles of thatch, paper lattice, interlocking tiles and timber joints. A roof tint, sign, crest or resized copy alone fails. Keep upgrades in the same family. Check the placement ghost and finished model. A deceptive copy deliberately matches the real thing.
- Distinguish every fighter and worker by outline, equipment, stance and dress even when two jobs share a combat rank. Give each court an exclusive scout animal in art.scout with recognisable anatomy, tack, gait and rider. Match the training label, patrol and tooltip. Contrast fishing, transport and combat craft by hull or superstructure, working equipment and rigging.
- Design four unmistakable queen reveals. Change the cut, proportions, hair, headpiece, textiles and performance. Preserve the queen’s face. Give Legend the largest silhouette and a signature theatrical reveal visible from the back and in the field. Check the wardrobe frame and action poses.
- Write an original local cast, stage names, ship names, building puns, worker replies and a distinct voice per persona. Write queen lines in the Royal Library first and preserve each ID in the catalogue. Give each read a recognisable cue, a cultural detail and a status reversal. Avoid accent jokes and generic lines with swapped place names.
- Give each harbour animal (`cat`, `goose`, `hen`, `raven` and the `ducks` family) a “Name • Job” hover label. Pick a different little job for each, drawn from local life. Use the two alternating replies to set up a joke and land it on the second click.
- Render a contact sheet from the real models before release. Hide labels, compare silhouettes in greyscale at playing zoom and inspect close views for repeated textures and clipping. Compare to every existing court. Check both sides in a real match. Reject lookalikes and record the results in the changelog. Automated validation catches omissions and duplicate scout species. It cannot judge the art or the joke.

For a new hairstyle, headdress, prop, building style, spell behaviour or unit, implement the geometry or simulation behaviour and extend the corresponding supported choices. Japan uses `escort` for the Samurai and Shinobi bonus. Its `keep`, `indigo`, `coaster`, `blossom` and `samurai` choices route buildings, residents, ships, crests and armour. Siege models and the spell schools still share base geometry. Music, ambience and sound effect entries document production choices. Voice routing is active, and the current courts share ambient audio. Royal Path names are editable, while their six effects and the three persona bonuses use shared mechanics. A new court does not require a new terrain.

For the command bar, render the actual models for buildings, ships, mounts and troops. Regenerate Japan’s six-frame strip with `node tools/petal-icons.mjs` after changing those models. For Ravenfjord run `node tools/petal-icons.mjs vikings` to rebuild `public/fjord-atlas.png`. For Egypt run `node tools/petal-icons.mjs egypt` to rebuild `public/delta-atlas.png`. Keep the row order in `src/data/portraits.ts` in sync. Check recruitment, cancellations and placement previews on a rematch.
