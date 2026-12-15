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
| Progression | Chapters, three spells, six powers, trait | Research paths, unlocks, shrines, resources, cooldowns, status text, spell effects and distinctive bonus |
| Art | Worker clothing, architecture, ships, units, icons and effects | Silhouette at game zoom, construction stages, flags, colours, projectiles, terrain contrast and rival markings |
| Rival | Review the same identity from the other side | Raids, contact, defeat, retreat, return, outposts, diplomacy, secondary courts and victory |

## Register a finished draft

1. Run `bun tools/civilisation.ts check sample` and resolve each gap. Use manuscript IDs and exact dialogue from `docs/DIALOGUE_BIBLE.md`. A recordings folder means clips live at `public/<folder>/<ID>.mp3`. Leave it blank for local speech synthesis where available. Use `victoryAgainst` for lines that mention a particular opposing court.
2. In `src/data/dynasty.ts`, import the rules from `./civilisations/sample` and append them to `houses`. Keep the order permanent. Vikings use save ID 0 and the original wardrobe key. Egypt uses ID 1 and the suffix `.horizon`. Japan uses ID 2, the slug `japan` and the suffix `.japan`. A new ID needs its own URL slug and profile suffix.
3. In `src/i18n/registry.ts`, import the content from `./civilisations/sample` and add it to `packs` under its ID. The picker, pause shortcuts, URL routes, rival selector, wardrobe, unit availability, AI and captions read these registrations. The URL accepts independent `faction`, `rival` and `terrain` parameters. Omitted sides on old saves keep their original defaults.
4. Run `bun tools/civilisation.ts check`, `bun run verify` and the browser tests. Play both sides on both terrains. Test profile changes, save/load, age changes, allied and enemy tooltips, recruitment, raids and victory. Check the rival can afford its opening, reach its sites and launch a raid.
5. Check every faction-specific detail as a player and an opponent. Numeric role and save keys such as `goose`, `fjord` and `frost` stay stable across cultures. The visible names belong to the selected pack.

## Where new work is needed

The template reuses existing mechanics and models. For a new hairstyle, headdress, prop, building style, spell behaviour or unit, implement the geometry or simulation behaviour and extend the corresponding supported choices. Japan uses `escort` for the Samurai and Shinobi bonus. Its `keep`, `indigo`, `coaster`, `blossom` and `samurai` choices route buildings, residents, ships, crests and armour. Siege models and the spell schools still share base geometry. Music, ambience and sound effect entries document production choices. Voice routing is active, and the current courts share ambient audio. Royal Path names are editable, while their six effects and the three persona bonuses use shared mechanics. A new court does not require a new terrain.
