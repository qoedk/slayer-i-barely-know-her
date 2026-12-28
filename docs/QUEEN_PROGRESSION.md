# A distinct queen for every court

**All 20 queens have a four-stage character study and a Legend motion study.** Follow the ticks for side-by-side views from the game. The [approved beards](art/queens/beards.jpg) are optional and use the same profile setting as before.

[Compare three finishes for every age](WARDROBE.md) · [See all 20 faces](art/queens/gallery.jpg) · [Compare all 80 stages](art/queens/ages.jpg) · [Check the two renderers](QUEEN_RENDER_CHECKS.md)

Press **Space** in a match or double-click your queen. Drag to turn. Press **1, 2, 3 or 4** for a preview, then **Escape** to return to the battle. Previewing a later stage leaves the actual age unchanged.

## How to recognise each queen

Pick out the queen in an unlabelled line-up, even at Hearth with the crown, wig and beard hidden. Start with her character in the court brief and [dialogue manuscript](DIALOGUE_BIBLE.md). Give her an individual facial sculpt, proportions, stance, stride and gestures. Shape the brow, lids, nose, cheeks, smile, jaw and profile in three dimensions. Work from individual personality, avoiding caricatures of a population. Explore different anatomy and motion for the three otherworldly courts. Sharing controls, skeleton interfaces and animation utilities is useful. A scaled copy of the original face with different cosmetics fails this check.

Keep the same person through **Hearth → Banner → Crown → Legend**. Each transition should change the cut and structure of her clothing, posture, hair or headpiece and her performance. Give Legend the largest silhouette. Preserve her saved wardrobe including the optional beard, pronouns and name, her face in the medal and her existing approved voice and line IDs. Keep cosmetics independent of reach, collisions and selection.

## Two reviews per queen

The first study compared Yrsa, NeverTitties and Stella. We reviewed each subsequent court at the same scale, using the Chinese dragon as the reference for a companion that stays easy to follow.

Eighteen courts use individually shaped figures and faces from `src/data/queenIdentity.ts`. Among those, Polly has a petal collar and moving wings in `src/render/queen/meadow.ts`. Stella’s bell and streamers in `plasma.ts` and Dee’s hovering machine in `motherboard.ts` have their own construction and movement. For these two queens the wardrobe changes filaments and lights or metalwork and enamel. The old `wig`, `gown` and `beard` keys still apply.

| Court and queen | Character | Legend movement | Before and after | Motion |
| --- | --- | --- | --- | --- |
| Fjord · Yrsa Major | Broad stance, wind-braced shoulders, crooked grin | Frost raven banks clear of the longship sails | [✓](art/queens/fjord.jpg) | [✓](art/queens/fjord-legend.jpg) |
| Horizon · NeverTitties | Sculptural profile, poised chin, measured turns | Solar scarab clears the coronation wings, visible against gold | [✓](art/queens/horizon.jpg) | [✓](art/queens/horizon-legend.jpg) |
| Japan · Yumi First | Precise gaze, contained footwork, expressive wrists | Two koi alternate depth and remain distinct from the fan | [✓](art/queens/japan.jpg) | [✓](art/queens/japan-legend.jpg) |
| Mexicana · Reina Check | Bright open smile, quick pivots, strong elbows | Monarch flight separates from the butterfly mantle | [✓](art/queens/mexicana.jpg) | [✓](art/queens/mexicana-legend.jpg) |
| China · Jade Expectations | Long smooth turns, arched brow, economical hand gestures | Trace the dragon from head to tail through a complete coil and reveal | [✓](art/queens/china.jpg) | [✓](art/queens/china-legend.jpg) |
| India · Sari Not Sorry | Asymmetric smile, mobile eyebrows, rhythmic weight shifts | Lotus elephant passes in front of and behind the peacock display | [✓](art/queens/india.jpg) | [✓](art/queens/india-legend.jpg) |
| France · Joan of Arse | High chin, amused glance, theatrical bows | Wingbeats of the celestial pegasus clear the skirt | [✓](art/queens/france.jpg) | [✓](art/queens/france-legend.jpg) |
| Atlantis · Aqua Net Worth | Fin-shaped profile, smooth floating gait | Pocket kraken swims with articulated arms clear of the costume | [✓](art/queens/atlantis.jpg) | [✓](art/queens/atlantis-legend.jpg) |
| Greece · Aphrodisiac | Classical profile, open shoulders, stage gestures | Solar phoenix banks and flares above the clouds | [✓](art/queens/greece.jpg) | [✓](art/queens/greece-legend.jpg) |
| Persia · Persianality Disorder | Playful side glance, relaxed sweeping turns | Winged lion strides clear of the flying carpet | [✓](art/queens/persia.jpg) | [✓](art/queens/persia-legend.jpg) |
| Woodland · Autumn Attitude | Alert expression, grounded gait, quick changes of focus | White stag bounds with readable legs and antlers | [✓](art/queens/woodland.jpg) | [✓](art/queens/woodland-legend.jpg) |
| Arctic · Aurora Borealness | Strong cheek planes, compact silhouette, balanced steps | Narwhal dives and resurfaces through the aurora | [✓](art/queens/arctic.jpg) | [✓](art/queens/arctic-legend.jpg) |
| Rus · Catherine the Extra | Precise chin tilt, dancer’s carriage, emphatic wrists | Ballroom bear dances around her and clears her train | [✓](art/queens/rus.jpg) | [✓](art/queens/rus-legend.jpg) |
| Morocco · Casablanca Blanca | Graphic profile, sidelong smile, gliding steps | Lantern fox runs with its light visible on pale ground | [✓](art/queens/morocco.jpg) | [✓](art/queens/morocco-legend.jpg) |
| Amazons · Hippolyta Hotness | Athletic build, direct gaze, planted stride | Armoured panther has a distinct pounce and gait | [✓](art/queens/amazons.jpg) | [✓](art/queens/amazons-legend.jpg) |
| Andes · Llama Del Slay | Upright stance, springy steps, open expression | Rainbow alpaca negotiates the stepped outfit | [✓](art/queens/andes.jpg) | [✓](art/queens/andes-legend.jpg) |
| Mali · Sahara Bellum | Calm gaze, long stride, expansive hand movement | Golden leopard stays distinct from the coin shower and panther | [✓](art/queens/mali.jpg) | [✓](art/queens/mali-legend.jpg) |
| Fae · Polly Nation | Petal-shaped cheeks, seed-soft volume, buoyant steps | A bumblebee carries a sealed invitation, its pollen baskets bobbing as it darts | [✓](art/queens/fae.jpg) | [✓](art/queens/fae-legend.jpg) |
| Pelagia · Stella Plasma | Translucent bell, luminous features, pulsing buoyancy | The comet jelly contracts, fires a jet and trails five arms | [✓](art/queens/pelagia.jpg) | [✓](art/queens/pelagia-legend.jpg) |
| Axiom · Dee Frag | Hovering motherboard with a pixel crown, cooling fan, power rails and optional cable beard | A mechanical bat folds its wings and banks past two counter-rotating gears | [✓](art/queens/axiom.jpg) | [✓](art/queens/axiom-legend.jpg) |

### Reading the evidence

On each **character** sheet, start with the four pairs at playing zoom. Across each pair the earlier model is on the left. The four rows show the front, the unlabelled rear in greyscale, a moving pose and the optional beard. Next come the four stages before and after the change, face and profile, then a greyscale check of the underlying figure at Hearth. Nonhuman monarchs keep the parts of their heads that form their bodies.

On the **Legend** sheet, the first two rows show all four rival stages front and rear. The next four sample the reveal and a complete circuit from opposite directions. The bottom rows show the companion and outfit against light and dark backgrounds during a turn. A [renderer log](QUEEN_RENDER_CHECKS.md) records the low-detail battle and wardrobe passes.

The complete study uses the same scale across all ages. The wider final column leaves room for the Legend companion. The generator checks the projected vertices of the full pose and records the space remaining at the nearest edge under `margin` in `models.json`. Omitting the court ID renders the whole cast in roster order.

Run `node tools/queen-studies.mjs path/to/b8486d3 output/queens fjord` for the sheets. For a silent 11-second film, insert `--film` before the court ID and use an empty output folder. Film rendering uses FFmpeg with H.264. Run `bun tools/queen-clearance.ts fjord frost-raven` to flag close vertices during idle turns, walks and flourishes for visual inspection. Run `bun tools/wardrobe-bounds.ts fjord` for projected margins at every wardrobe rotation and `bun run test:e2e --config playwright.release.config.ts --workers=1 --project=chrome tests/royals.spec.ts -g 'fjord '` after the production build. Set `ROYAL_GL=1` for WebGL 1. Repeat with the next court ID. All character work keeps the existing wardrobe keys, role names, spoken lines and manuscript IDs.

## Repeating the review

1. Save comparable old and proposed meshes, starting at playing zoom. Follow the [side-by-side review](DESIGN.md#side-by-side-visual-review) with every stage in order. Include neutral front, profile and rear, greyscale, light and dark terrain, portrait, wardrobe, selection and a crowded battle. Compare the nearest lookalikes in other courts.
2. Watch an actual full circuit around the queen during idle and movement, plus the transition from Crown and the flourish. The companion must be relevant to her court, animate its own body, stay legible in front and behind, and avoid hiding her face, troops, orders and selection ring. Redesign a generic orbit or static ornament that fails. Check the near and far sides of each pass, even when the queen is moving.
3. Exercise both player and rival roles, an old save, age preview, reload at Legend, rematch with another court, and capture or revival where applicable. Check the lowest supported graphics path, startup cost, draw calls, frame times and disposal after outfit changes. Keep earlier stages clear of the Legend companion.
4. Record the revision, screenshots and motion evidence, the closest pair, problems fixed and remaining issues in the [changelog](CHANGELOG.md). Mark each column separately once it passes. Retain the dragon as a reference throughout.
