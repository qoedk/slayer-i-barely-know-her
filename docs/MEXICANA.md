# Mexicana · Jaguar Court

A fantasy lake market at Marigold Reach, built on garden islands. Reina Check rules the market, reads the mirror or leads the drums. Rival Lola Lago runs the canal fleet. The Midnight Canopy is a good first match. Jaguars trade long sight lines for speed under trees. Draw them out onto roads to lose their advantage.

## Model plan

Both sides use lime plaster, cut red stone and inset jade bands. Team cloth marks allegiance. The palace has twin chambers and a long frontal stair, the lookout a narrow stacked waist and open bell deck, the outpost a single raised guardroom. Low round reed houses contrast with square open boat sheds. Garden channels divide maize beds. Grain jars, timber stacks, an open quarry, shield racks, a T pier, target lane, folding books, twin fire pits, upright mirror, lifting frame and single carved column distinguish the other build cards. The short stepped gate repeats the palace crest. Upgrade surrounds and construction scaffolds use shared gameplay cues.

Cotton shoulder wraps and job-specific headwear distinguish the six town roles. The fast scout rides a spotted jaguar with a hooked tail and round ears. Guards carry round reed discs, veterans wear cat ears, wardens carry a full rectangular screen. Compare the bow arc, seer plume, healer basket, patrol pennant, mounted sash and summoned wing crest. Magic schools use fork, square, crescent and mirror. Compare open sling to covered ram. Fishing uses traps, ferry a shaded bench and war canoe paired rowing hulls.

The four looks progress from a flower and straight wrap to a fringed cape, a tiered jade crown with flared skirt and articulated butterfly wings with trailing points. Check the wing opening from behind and the face crop from the front.

## Gameplay and compatibility

Use `?faction=mexicana&rival=mexicana&terrain=canopy&seed=981` for a mirror match. Select any other rival or map independently. The fourth numeric house ID is 3. Old house indices are unchanged. The profile uses `ravenfjord.royal.v1.mexicana`. There is no new save schema.

Foot troops, casters, mounted recruits and scouts move at 1.25 times base speed on a forest cell. The benefit ends on leaving the cell. The queen, workers, ships and siege engines keep their ordinary pace. The bonus does not reveal hidden units or allow travel across blocked terrain. It applies to the relevant owner on both sides, including frontier combat. Existing battle, training and population rules apply. The Crown summon uses the elite rank with the winged model. The Jaguar scout shares its mount with the patrol.

The AI builds housing, the Jaguar Lodge, a Floating garden, a Timber raft and the Grain court. Its initial cycle favours guards over seers and it needs a guard before dispatch. Later plans add a range, mine and lookout.

## Review and reproduction

Run `node tools/petal-icons.mjs mexicana` for the portrait atlas and `node tools/mexicana-look.mjs` for the local colour, monochrome and game sheets in `output/mx`. Compare the [four stages](art/mexicana-wardrobe.png), [ranks](art/mexicana-ranks.png) and [plans](art/mexicana-plans.png). Wardrobe rows show idle, walking from behind, flourish and partial reveal. The ranks compare both allegiances and the six residents with four specialist roles. The palace stair, open lookout and round house distinguish the lake settlement on other terrain. The longer fringe moved behind the arms after the first fitting. The mirror, fork, crescent and diamond gained different head profiles. Lola now advances with her town. Legend uses the wider wardrobe camera and separate depths for upper and lower wings.

On the Sun Delta the review gives the player's hall extra health to allow a Hard rival to found a real outpost. The capture fixture clears the remaining defenders, adds a guard and runs normal occupation ticks. The built palace retains its architecture and the standards change allegiance. These are isolated checks, not win-rate measurements.

On placement version 2, seed 981, Medium and an idle player, the Mexicana rival sent its first wave after 125 seconds in all 27 map and mode combinations. Four runs reached a new outpost within the 480-second cap. In a separate Hard exercise, eight supplied troops marched after 80 seconds. The player was Mexicana against Vikings or Mexicana, across terrains 4, 6 and 8 and modes 0 through 2, personality 2. All 18 scenarios reproduced the same final state across three runs each. They ended at a fallen main hall or 450 seconds. No starting troops or resources from these fixtures are granted in normal play.

## Recorded voices

The [Royal Library](DIALOGUE_BIBLE.md#mexicana--jaguar-court) holds the manuscript. Reina uses MX-01 through MX-37 and MX-40 through MX-52 in public/reina. Lola's contact and return use MX-38 and MX-39 in public/banter. That folder also holds Lola's MX-B01 through MX-B08, Reina's MX-B09 through MX-B14 and the other queens' VK-B14, EG-B14 and JP-B14. The 69 ElevenLabs recordings cover all seven pairings involving the Jaguar Court. The browser tests in tests/banter.spec.ts and tests/mexicana.spec.ts wait for playback to finish during contact, persona previews and wardrobe debuts.
