# A blank civilisation

Start with `blankCivilisation()` in `src/i18n/civilisation.ts`. Each call creates an independent draft, including a clothed, animated fitting model. Drafts have no match ID, save entry, menu option or AI. See `src/i18n/horizon.ts` for the worked Egyptian example.

```ts
import { blankCivilisation } from './civilisation'

export const draft = blankCivilisation()
// Fill identity, appearance and copy here. Leave the draft out of match setup.
draft.queen.design.scale = [1, 1, 1]
```

For a fitting, call `makeQueen(age, draft.queen.design)` from the renderer. Ages run from 0 to 3. Check idle, walk, flourish and reveal from the gameplay camera and in the wardrobe. The plain rig has no braids, crown or culture-specific train. In `src/data/queen.ts`, head controls hair, regalia controls costume and crown, scale controls face proportions, complexion sets skin, and stance sets head tilt. Wig and beard are profile defaults. Add new geometry in `render/queen` and wire it through `render/queen.ts`. Check the rival in `render/frostholm.ts` and the portrait crop in `render/medal.ts` too.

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

## Wiring a playable court

- Keep display strings in `src/i18n`. Use the exact IDs and lines from `docs/DIALOGUE_BIBLE.md` for the culture and persona. Check `sound.ts` with speech on, muted and without an installed voice. Egypt uses local English speech when available and captions otherwise.
- The draft is an authoring model. `skirmish.ts` applies common labels once per document before the HUD mounts. Review the court-specific overrides there, including tutorial, research, spell descriptions and victory messages. Keep enemy labels separate. Internal keys such as `goose`, `fjord` and `frost` identify slots and can have different display names.
- Theme tokens and the player queen design are read by `game.ts`. Extend the selectors in `style.css`, icons and art dispatch for new designs. The art names are a checklist. They do not load assets.
- Opening plans, roster, powers and traits document gameplay choices. Reconcile them with `data/battle.ts`, `data/settlement.ts`, `i18n/dynasty.ts` and the simulation. Check prices, tech prerequisites, counters and AI affordability. Keep save keys stable.
- Today the match picker, simulation and rendering have two faction branches. A third playable court needs explicit routing in setup, save restoration, AI, visuals and sound. Keep terrain selection independent. Route the owner's units by ownership even on foreign ground.
- Extend `tests/civilisation.test.ts` and `tests/horizon.spec.ts`. Play both sides on both maps, then save, reload, switch sides and check the enemy town. Search visible labels for the previous court's names. A foreign name is correct when it belongs to a foreign rival.
