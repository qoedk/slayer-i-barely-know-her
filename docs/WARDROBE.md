# Dress your queen · 29 December 2026

**Press Space, choose a finish under Court silks, Court lights or Enamel, then press Escape to return.** The original finish is always available. New ones cost 25 and 60 Renown once each. You can wear a purchased finish again for free. Previewing a later age leaves the real age alone. The name die skips the current name and draws from the active queen’s court. You can still type a custom name.

## Comparing the models

The old wardrobe tried to find blue-green vertices after building a model. The Amazons wear bronze and red. The buttons could work, spend Renown and save a selection while leaving the dress unchanged. Applying the selected finish when each model is built also keeps blue features outside the outfit intact.

Each row below links to five unlabelled queens from top to bottom. Start at playing zoom. Read **Hearth, Banner, Crown, Legend** three times across each sheet. The first four cells use the original recipe, then the 25 and 60 Renown options. Compare the same column within each group. The front is at rest on a light ground and the rear is mid-step on a dark ground. The two grey sheets test whether a change of finish keeps each queen and her age recognisable.

| Courts from top down | Play | Rear | Grey front | Grey rear | Fitting | Portrait | Previous | Trims |
|---|---|---|---|---|---|---|---|---|
| Fjord · Horizon · Japan · Mexicana · China | [Idle](art/wardrobe/idle-0.jpg) | [Walking](art/wardrobe/walk-0.jpg) | [Front](art/wardrobe/idle-grey-0.jpg) | [Back](art/wardrobe/walk-grey-0.jpg) | [Dress](art/wardrobe/fitting-0.jpg) | [Icon](art/wardrobe/medal-0.jpg) | [Before](art/wardrobe/before-0.jpg) | [Hair or trim](art/wardrobe/trim-0.jpg) |
| India · France · Atlantis · Greece · Persia | [Idle](art/wardrobe/idle-5.jpg) | [Walking](art/wardrobe/walk-5.jpg) | [Front](art/wardrobe/idle-grey-5.jpg) | [Back](art/wardrobe/walk-grey-5.jpg) | [Dress](art/wardrobe/fitting-5.jpg) | [Icon](art/wardrobe/medal-5.jpg) | [Before](art/wardrobe/before-5.jpg) | [Hair or trim](art/wardrobe/trim-5.jpg) |
| Woodland · Arctic · Rus · Morocco · Amazons | [Idle](art/wardrobe/idle-10.jpg) | [Walking](art/wardrobe/walk-10.jpg) | [Front](art/wardrobe/idle-grey-10.jpg) | [Back](art/wardrobe/walk-grey-10.jpg) | [Dress](art/wardrobe/fitting-10.jpg) | [Icon](art/wardrobe/medal-10.jpg) | [Before](art/wardrobe/before-10.jpg) | [Hair or trim](art/wardrobe/trim-10.jpg) |
| Andes · Mali · Fae · Pelagia · Axiom | [Idle](art/wardrobe/idle-15.jpg) | [Walking](art/wardrobe/walk-15.jpg) | [Front](art/wardrobe/idle-grey-15.jpg) | [Back](art/wardrobe/walk-grey-15.jpg) | [Dress](art/wardrobe/fitting-15.jpg) | [Icon](art/wardrobe/medal-15.jpg) | [Before](art/wardrobe/before-15.jpg) | [Hair or trim](art/wardrobe/trim-15.jpg) |

The previous idle sheets use the same poses, scale, light and camera on `16701a3`. Among the 960 earlier comparisons, 73 had no pixels above the difference threshold. The Amazons changed zero pixels in all 24 standing and rear comparisons. In a fitting only one to five pixels changed. The new materials change the main dress.

The last column shows hair, metal or filament choices with the starter outfit. The swatches on the two non-human queens now use their actual material colours. Separate shade names from the villager list. A fitted veil can hide hair at a particular angle. For example, the rear of India’s Banner veil covers all three colours. Each of the 240 hair or trim pairs changes in both the fitting and portrait. To reproduce these sheets, run `node tools/wardrobe-review.mjs output/trims --trims`.

[Compare the Amazons in the actual game at 1024 × 576](art/wardrobe/in-game-compare.jpg). Each pair of rows shows the previous game above the fix. Read Bronze, Crimson and Obsidian down the page and the four ages across. On the fixed build the price, the way to earn Renown and the save status all fitted in the panel. A returning queen with zero Renown could wear either purchased finish after a reload. A fresh queen with zero could only wear Bronze. A custom name survived the reload.

### What changed after comparison

- Hippolyta’s original Banner and the first Crimson version read as the same red dress. Crimson now has wider red panels with ivory or gold stripes. Obsidian keeps the gold. Her plumes, archery equipment, wrist wraps and raised elbows stay recognisable from behind.
- The Horizon portrait hid the new silk at Crown. The inset in the diadem now follows the chosen colour. Japan keeps the large fan but changes the pleats. The Andean poncho keeps its woven bands. Polly’s dark bee stripes now alternate with cream. These accents distinguish choices that blended together on the first pass.
- Axiom changes the casing, cradle and enamel around the display. Pelagia changes the bell lights. Neither needs a human dress. In grey the box, cooling fins and powered tools remain distinct from the bell and streamers, and from Polly’s wings. The finish is cosmetic. It does not indicate age, team or a different unit.
- Keep the original appearance for rivals. In a campaign use the acting commander for the outfit controls, die, crest, persona, caption, manuscript ID and voice. A saved personal name takes precedence over the default. Historical names and unlocks remain usable.

## Repeating the checks

1. Run `node tools/wardrobe-review.mjs output/wardrobe`. It loads the real model cache, moves each figure to the same pose and captures the real portrait. Each court supplies four ages, three pairs of finishes per age and four views. For each pair it counts pixels with a difference greater than 12 in at least one colour channel before JPEG compression.
2. Run `bun run test tests/wardrobe-colours.test.ts tests/civilisation.test.ts` to check model colours, face and beard protection, the separate name pools and registrations. No changes were made to `ravenfjord.royal.v1`, its court suffixes, the three saved IDs or their prices.
3. Run `bun run test:e2e --workers=1 tests/wardrobe-colours.spec.ts tests/royals.spec.ts`. Check the court, actual purchase and local storage, switching back on an empty wallet, a rival on the same terrain and a previously saved queen. See the [earlier character and movement studies](QUEEN_PROGRESSION.md).

The final pass found differences in all 960 comparisons. The smallest changes were 343 pixels at rest, 178 walking, 460 in the fitting view and 415 in the portrait. The play camera uses normal zoom at 720 pixels high. Counts help find missing materials. The sheets and game views show whether the result reads clearly.
