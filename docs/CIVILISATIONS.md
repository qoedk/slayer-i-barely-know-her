# The other eight courts

A planning document for the eight civilisations that are not yet built: **Amazons, Samurai, Shinobi, Jaguar Court,
Jade Throne, Rajmata's Court, Drowned Crown and Tidal Mount**. Vikings are playable and the
[House of the Horizon](EGYPTIANS.md) is integrated, so they appear here only where a shared rule touches them.

Nothing below is built. Every number is a first tuning target in the units already used by `ranks` in
`src/data/battle.ts` and `plans` in `src/data/settlement.ts`. Every name is a candidate: stage names and pun names
still need the collision search and the reviews described in [The Royal Library](DIALOGUE_BIBLE.md), section 12.

## 1. How to read a faction sheet

Each sheet fills the same slots, and each slot maps to something the game already has.

| Slot            | What it is                                                                              | Where it lands later                               |
| --------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Card            | Three words on the faction card, like `Builders · Aether · Chariots`                    | `src/i18n/dynasty.ts`                              |
| Rule it breaks  | One shared rule this court ignores, with stated counterplay                             | A flag on the faction row in `src/data/dynasty.ts` |
| Unique building | The building that makes the rule visible and attackable                                 | `plans` plus a pun name                            |
| Roster          | Shared roles in local dress, one unique steel, one unique magic, one Legend champion    | `ranks`, `recruits`, `requires`                    |
| Age techs       | One pun-named study per age after Hearth                                                | Royal Court studies                                |
| Queen           | Two presets, a silhouette, four looks, four powers, two personalities                   | Wardrobe and court                                 |
| Realm powers    | Six names for the six existing power slots                                              | `dynastyText.powers`                               |
| Names           | City, rival city, capital, building puns with clean names, ships, one animal with a job | `src/i18n/`                                        |
| Guardrails      | Comedy target, exclusions, who reviews                                                  | Release checklist                                  |

The six realm power slots are fixed by the current build: **Mend** (heal 40 nearby), **Haste** (march 25% faster),
**Guard** (35% less damage), **Hex** (weaken rivals), **Burn** (ignite foes) and **Renewal** (full heal). A faction
only renames and re-dresses them.

Building puns follow the house style of `saga.puns`: a clean name for the `Clean building names` setting and a
filthy one for everyone else. Where a sheet lists no pun for a building, it keeps the shared one (Slaybnb, Hoe &
Tell, Dock Me, Daddy and friends). Three puns are good enough to be shared by every court that has the building:
**Stable Relationship** (stable), **Siege the Day** (siege workshop) and **One Knight Stand** (heavy cavalry hall).

### The sass dial

Every name in a sheet is written to be said out loud by a queen who is winning. The targets, in order:

1. **A pun you can hear.** If it only works on paper, it is a footnote.
2. **Cheeky, not crude.** Innuendo stops at the level of Thirst Trap and One Knight Stand. No jokes about
   genitals or sex acts in any new name. Wit about ego, taste and bad decisions always beats anatomy.
3. **Slang with a job.** One marked term per name, used as the mechanic: a decoy is a **Catfish**, a fog rule is
   **Ghosted**, a forest rule is **Touch Grass**. Gen X shrugs, millennial drama, Gen Z verdicts and the odd Gen
   Alpha ambush are all welcome; a pile of five in a row is not.
4. **A read, not a slur.** Names and lines go for taste, tactics, ego and architecture, as the Royal Library
   requires. Cunty is a compliment about confidence. It is never aimed at who somebody is.

Each sheet ends with two **read seeds**. All of them have been through the Royal Library: section 17 there holds
the naming rulings, the stage-name search and 72 keyed candidate lines (`AMZ-`, `SAM-`, `SHI-`, `JAG-`, `JAD-`,
`RAJ-`, `DRO-`, `TID-`). Candidate is not approved: each still needs a performance read before it ships.

### Rules that apply to all eight

- **One broken rule each.** No new currency, no worshipper job, no day and night clock. If a mechanic needs a second
  system to be fun, cut it back until it does not.
- **Every strength is a building or a unit the rival can see and hit.** A rule with no target is a stat bonus, and
  stat bonuses are not identities.
- **Deterministic by construction.** Area effects resolve in stable id order, timers count ticks, direction comes
  from positions rather than random rolls, and nothing reads renderer state.
- **Shared tech-tree vocabulary.** Ages stay Hearth, Banner, Crown and Legend. Local words are dress, never a
  second tree to learn.
- **The four schools and Wardens stay.** A unique magic unit replaces one school; the other three keep the shared
  rules in local costume.
- **Stage names pun on English idiom and familiar loanwords.** No accent spellings, no joke that depends on how a
  language sounds to outsiders, no names of deities, saints or living people.
- **No real scripts.** Banners, charms, seals, tally boards and heraldry use invented marks. Do not copy a real
  clan crest, coat of arms, glyph or seal.

### Stealth, sight and who reveals

Three courts hide things (Shinobi, Jaguar Court, Tidal Mount's mist), so reveal rules must be shared and boring.

| Revealer                                     | Reveals hidden units and decoys within |
| -------------------------------------------- | -------------------------------------: |
| Any unit or building                         |                                      3 |
| Defence tower                                |                                      7 |
| Scout rider, runner or other scout dress     |                                      8 |
| Sibyl (Amazons) and Lantern Warden (Shinobi) |                                      9 |
| Kite Tower (Jade Throne)                     |                                     10 |

A hidden unit that attacks is visible for 3 seconds. Hidden never means untargetable by area effects.

### Silhouettes at army height

Every queen must be recognisable as a black shape at the far zoom. No two courts share an outline.

| Court                | Shape that grows through the ages                                 |
| -------------------- | ----------------------------------------------------------------- |
| Vikings              | A triangle of sails behind her                                    |
| House of the Horizon | A wide horizontal fan                                             |
| Amazons              | A rider, with an eye-feather crest that trails like a second tail |
| Samurai              | A broad layered bell with tall vertical back banners              |
| Shinobi              | A lopsided cresting curl, like a wave about to break              |
| Jaguar Court         | A tall feather back-rack over a cape of night                     |
| Jade Throne          | Two long arcing plumes and a kite flying above her on a line      |
| Rajmata's Court      | A wide tiered skirt, a disc at ground level                       |
| Drowned Crown        | Branching coral antlers over a jellyfish bell                     |
| Tidal Mount          | One needle spire of a hat, with veils of mist                     |

## 2. The eight at a glance

| Court           | Card                              | Rule it breaks                         | Wants to fight                         | Struggles against                     |
| --------------- | --------------------------------- | -------------------------------------- | -------------------------------------- | ------------------------------------- |
| Amazons         | Riders · Camps · Horse archers    | Buildings pack up and move             | Open ground, on the move               | Foot archers, walls, towers           |
| Samurai         | Stances · Elite foot · Open field | Elite units switch between two stances | A set-piece battle                     | Kiting, attrition, being outnumbered  |
| Shinobi         | Decoys · Stealth · The wave       | The fog lies to the rival              | Anywhere the rival is not looking      | Scouts, open battle, cavalry          |
| Jaguar Court    | Forest · Ambush · Night           | Forest is a road, not a wall           | Under trees, at the edge of a clearing | Cavalry in the open, cleared land     |
| Jade Throne     | Engineers · Siege · Kites         | Workers build siege in the field       | At arm's length from a wall            | Anything that reaches the engines     |
| Rajmata's Court | Gardens · Elephants · Healing     | Fertile ground is made, not found      | Near home, in long fights              | Raids on wells, fire, fast harassment |
| Drowned Crown   | Shallows · Aether · Coral         | Builds and walks in shallow water      | On any coast                           | Dry inland maps, losing Ley Stones    |
| Tidal Mount     | Walls · Tides · Knights           | Ditches flood on command               | At its own gates                       | Siege out of reach, amphibious units  |

Milestone 3 in [the design](DESIGN.md) calls for Amazons, Samurai and Shinobi next. Section 11 gives a build order
for all eight based on how much new simulation each one needs.

## 3. Amazons

**From Tower:** Greece. **Player-facing name:** Amazons. **Card:** Riders · Camps · Horse archers.

**Anchor and licence.** The Amazons are legend, so the faction is fantasy from the first line. Use Archaic and
Classical Greek vase painting for how Greeks imagined them, and Scythian and Sarmatian horse culture of the Black
Sea steppe for how mounted women warriors actually lived: felt, leather, gold plaques, trousers, recurve bows and
crescent shields. Label the blend as intentional. No Olympians, no divine parentage, no oracle of a named god.

### Rule it breaks: Strike Camp

Amazon buildings are pavilions. A pavilion can **strike camp**: it packs into a wagon, rolls to a new site and
pitches again for free.

| Rule                    |                                       Prototype value |
| ----------------------- | ----------------------------------------------------: |
| Buildings that can move |   House, barracks, range, stable, sanctum, storehouse |
| Buildings that cannot   |         Capital, farms, mines, harbour, towers, walls |
| Pack time               |                               6 seconds, queue paused |
| Wagon                   | 40% of the building's health, speed 2.4, cannot fight |
| Pitch time              |                8 seconds on any clear explored ground |
| Price of canvas         |  Pavilions have 20% less health than timber buildings |
| Walls                   |       Picket lines only: wall level I, never upgraded |

The Stable also trains 25% faster, as the design promised.

**Why it works.** The court follows its army and its herds. A forward Stable beside a battle is a real threat; a
wagon train caught on the road is a real disaster. **Counterplay:** wagons are slow and soft, towers and foot
archers punish the approach, and a rival who razes the capital still wins, because the capital never moves.

### Roster

| Role                   | Amazon dress                           | Note                                                       |
| ---------------------- | -------------------------------------- | ---------------------------------------------------------- |
| Melee foot             | Shieldsister                           | Crescent shield, short axe                                 |
| Spear                  | Lancer on foot                         | Shared rules                                               |
| Archer                 | Recurve Archer                         | Shared rules                                               |
| Light horse            | Outrider                               | Shared rules                                               |
| **Unique steel**       | **Horse Archer**                       | Fires while moving; the cavalry that spears cannot catch   |
| Heavy horse            | Bronze Mare                            | Crown elite                                                |
| Siege                  | Bolt Wagon, Siege Ram                  | Wheeled, as the whole court is                             |
| Wizard, Warlock, Witch | Storm Singer, Bone Reader, Herb Mother | Shared schools                                             |
| **Unique magic**       | **Sibyl**                              | Replaces the Mage; sees through fog and reveals the hidden |
| Warden                 | Null-iron Lancer                       | Shared rules                                               |
| **Legend champion**    | **Poultry in Motion**                  | Limit one                                                  |

| Unit              |  HP | Damage | Range | Cooldown | Speed | Cost                |
| ----------------- | --: | -----: | ----: | -------: | ----: | ------------------- |
| Horse Archer      |  80 |     11 |   6.2 |       20 |   5.4 | 22 Grain, 10 Timber |
| Sibyl             |  62 |     18 |     7 |       34 |   3.8 | 30 Grain, 18 Ore    |
| Poultry in Motion | 340 |     34 |   1.9 |       24 |   5.0 | 60 Grain, 40 Ore    |

- **Horse Archer.** Fires at 60% rate while moving. Strong against spears and slow foot, which is the reverse of
  ordinary cavalry. Loses to foot archers, who out-range it at 7.3, and to towers and walls.
- **Sibyl.** Sight 16. **Second Sight** marks a 3-unit radius for 6 seconds: marked enemies are revealed and take
  20% more ranged damage. She is the answer to Ninjas, decoys and ambush in the trees.
- **Poultry in Motion.** The hippalectryon, the rooster-horse of Greek vase painting: half stallion, half rooster, entirely pleased with itself. Every 20 seconds it crows, slowing enemies within 5 by 30% for 3 seconds.
  It is a creature of comic art, not of worship.

### Age techs

| Age    | Study                       | Effect                                                                 |
| ------ | --------------------------- | ---------------------------------------------------------------------- |
| Banner | **Parting Shot**            | Horse Archers fire at full rate while retreating                       |
| Crown  | **Ride or Die**             | Cavalry gains 15% health; packed wagons gain 50%                       |
| Legend | **Something to Crow About** | Poultry in Motion crows twice as far, and pavilions pitch in 3 seconds |

### The queen

Presets: **Penny Lope** (Penelope, and a horse's easy gait) and her rival **Medea Culpa** (mea culpa, from a woman
who has never once meant it). Name pool: Electra Cute, Feta Accompli, Olive Branch, Mara Thon,
Anna Basis, Lissa Strata.

She rides. Her silhouette is horse and rider, and the eye-feather mantle from the design's Amazon concept trails
behind her as a second tail before it opens.

| Age    | Look                                                              | Power                                                                                  |
| ------ | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Hearth | A single eye-feather pinned to a woven sash, felt cap, soft boots | **Lead Mare:** nearby cavalry and workers move 10% faster                              |
| Banner | Bronze collar, short feather fan, crescent shield on the saddle   | **Eyes Up Here:** the fan flares; allies in reach gain a brief shield                  |
| Crown  | A sweeping train of iridescent feathers over the horse's quarters | **Royal Gallop:** a charge that leaves a trail speeding allies who follow              |
| Legend | A vast fan of gilded eyes that opens when she casts               | **Mane Character:** every cavalry unit you own gains speed and tramples for 10 seconds |

| Personality         | Perk                                                                   | Performance                                                                                                    |
| ------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| **The Horse Girl**  | Cavalry trained near her starts with a small shield                    | Brisk, sporty, relentlessly encouraging. Calls a massacre "a personal best". Has a favourite and it is not you |
| **The Tragedienne** | When one of her buildings falls, nearby units gain speed for 8 seconds | Grand suffering. Announces her own betrayal before it has happened                                             |

**Realm powers:** Olive Feast (Mend), Second Wind (Haste), Crescent Shields (Guard), Withering Glance (Hex),
Wildfire (Burn), Rest on Your Laurels (Renewal).

### Names

- **Cities:** Hippolis, and the rival's Mareathon.
- **Capital:** Queen's Pavilion / **In Tents and Purposes**. Its two upgrades are **Past Tents** and **Present
  Tents**.
- **Buildings:** house, Pavilion / **Pitch, Please** · storehouse, Amphora Store / **Amphora Good Time** ·
  barracks, Muster Tent / **Girdle Your Loins** · range, Butts / **All of a Quiver** · sanctum, Sibyl's Tent /
  **Sibyl Unrest** · farm, Olive Grove / **Olive You**.
- **Ships:** transport **Oar Inspiring**, warship **Ramming Speed**, fishing boat **Cod Complex**.
- **Animal:** Neigh Sayer • Loyal opposition. A horse who disagrees with every order and carries it out anyway.
- **First scenario:** _Hold Your Horses_. Open steppe, two river fords, almost no forest. A mirror match first.

### Read seeds

> Lovely camp. Shame about the forwarding address.
>
> She moved her entire court to avoid me. Babe. I was not even pressed.

### Guardrails

**Comedy target:** horse girls, athletic vanity, philosophy as a blood sport, votes she has already counted,
wellness routines conducted at a gallop. **Exclude:** gods and divine parents, the single-breast folk etymology and
any body joke that follows from it, man-hating as a personality, real Greek lettering. **Review:** a classicist
with steppe archaeology, and a Greek cultural reader for the dialogue.

**AI.** Keeps its Stable within one screen of its army, packs when a tower or four archers come into sight, and
never marches wagons without an escort. **Balance gates:** equal-cost foot archers beat Horse Archers; a wagon
train with no escort dies to three light horse; a court that never moves is no stronger than Vikings.

## 4. Samurai

**From Tower:** Japan. **Player-facing name:** Samurai. **Card:** Stances · Elite foot · Open field.

**Anchor and licence.** The Sengoku period, roughly 1467 to 1615, for armies, castle towns, ashigaru spear blocks,
war fans and back banners. The court diviner borrows from the much older Heian bureau of divination; mark that as
synthesis. Shinto and Buddhism are living religions: no kami, no Buddhist figures, no shrine gate as scenery for a
joke, and the Ley Stone shrine is dressed as a secular bell pavilion.

### Rule it breaks: Stances

Elite Samurai units hold one of two stances and the player chooses when to change.

| Stance        | Sass name  | Effect                                                               |
| ------------- | ---------- | -------------------------------------------------------------------- |
| **Stillness** | **Pose**   | 25% slower, 30% less ranged damage taken, cannot be slowed or pushed |
| **Storm**     | **Go Off** | 20% faster, 20% more damage dealt, 15% more damage taken             |

Switching takes 1 second and locks the stance for 6. A stance shows in pose and banner height, never colour alone.
Units trained at the Dojo have stances: Samurai, Mounted Samurai, the Sword Saint and the queen.

**Why it works.** The design asked for elite infantry who keep a stance and do not rout. This makes discipline a
decision rather than a passive number. **Counterplay:** the lock is long enough to punish a wrong read. Kite
Stillness; focus Storm. The army is small and every loss is expensive.

### Unique building: Dojo

Clean name Dojo, pun name **Kata Strophe**. 30 Grain, 60 Timber, 20 Ore, 14 seconds, Banner. It trains the stance
units and holds the stance studies. One Dojo is enough; a second only adds a queue.

### Roster

| Role                 | Samurai dress                                  | Note                                                      |
| -------------------- | ---------------------------------------------- | --------------------------------------------------------- |
| Melee foot and spear | Ashigaru                                       | Cheap, numerous, no stances until Legend                  |
| Archer               | Longbow Archer                                 | The tall asymmetric bow; shared rules                     |
| Light horse          | Courier                                        | Shared rules                                              |
| **Unique steel**     | **Samurai**, then **Mounted Samurai** at Crown | Stances                                                   |
| Siege                | Fire-arrow Rack, Turtle Wagon                  | Catapult and ram roles                                    |
| Wizard, Mage, Witch  | Storm Scholar, Frost Calligrapher, Tea Witch   | Shared schools; brushwork in invented marks               |
| **Unique magic**     | **Onmyoji**                                    | Replaces the Warlock; ward lines and folded-paper thralls |
| Warden               | Null-iron Retainer                             | Shared rules                                              |
| **Legend champions** | **Sword Saint** and **The Empty Suit**         | Limit one each                                            |

| Unit            |  HP | Damage | Range | Cooldown | Speed | Cost             |
| --------------- | --: | -----: | ----: | -------: | ----: | ---------------- |
| Samurai         | 150 |     24 |  1.65 |       20 |   3.9 | 28 Grain, 14 Ore |
| Mounted Samurai | 175 |     26 |   1.8 |       22 |   5.0 | 40 Grain, 25 Ore |
| Onmyoji         |  68 |     16 |     6 |       32 |   3.7 | 30 Grain, 18 Ore |
| The Empty Suit  | 420 |     30 |     2 |       30 |   3.0 | 50 Grain, 60 Ore |

- **Onmyoji.** Lays a **ward line** 5 units long for 12 seconds; enemies who cross it deal 25% less damage for 6
  seconds. Summons three **folded cranes** (20 health, 10 seconds) that harry casters and archers.
- **Sword Saint.** A duellist. Deals double damage to queens and champions and ordinary damage to everything else.
- **The Empty Suit.** A grand suit of armour with nobody in it, animated by Aether and protocol. Immune to curses.
  Cannot be healed, because there is no one inside to heal. It is an invented construct, not a spirit.

### Age techs

| Age    | Study                     | Effect                                                    |
| ------ | ------------------------- | --------------------------------------------------------- |
| Banner | **Folded Steel**          | Stance units deal 10% more damage                         |
| Crown  | **Saving Face**           | Stance units below 25% health take 30% less damage        |
| Legend | **Main Character Energy** | Ashigaru gain stances; the stance lock falls to 4 seconds |

### The queen

Presets: **Kat Ana** and her rival **Sensei La Vie**. Name pool: Daimyo Dearest, Ida Honour, Bon Sai, Haiku
Dreams, Wanda Katana.

Her robe gains layers at every age, after the twelve-layer court robes of the Heian period, and her back banners
grow taller. At Legend the layers lift like armour plates.

| Age    | Look                                                              | Power                                                                                        |
| ------ | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Hearth | Three plain layers, one great bow at the back, a closed fan       | **Hold That Pose:** nearby stance units switch in half the time                              |
| Banner | Six layers, lacquered shoulder plates, one back banner            | **Fan Behaviour:** nearby units change stance at once, with no lock, and gain a brief shield |
| Crown  | Nine layers, a war fan, three back banners                        | **Cut to the Chase:** a dash along a line that strikes everything it passes                  |
| Legend | Twelve layers that rise like plates; a wall of banners behind her | **Final Bow:** for 8 seconds no ally near her can fall below 1 health                        |

| Personality           | Perk                                                                               | Performance                                                        |
| --------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| **The Perfectionist** | Units that have not moved for 5 seconds deal 10% more damage on their first strike | Exact, quiet, appalled. One syllable of praise per match, rationed |
| **The Poet**          | Each age ceremony finishes 15% faster                                              | Composes a verse about your defeat during your defeat. It scans    |

**Realm powers:** Steam and Rice (Mend), Swift as Wind (Haste), Firm as Mountain (Guard), Withering Courtesy
(Hex), Fierce as Fire (Burn), First Blossom (Renewal).

### Names

- **Cities:** Ironblossom, and the rival's Cranefall.
- **Capital:** Keep / **For Keeps**.
- **Buildings:** farm, Rice Terrace / **Rice to Meet You** · storehouse, Brewery Store / **For Goodness Sake** ·
  barracks, Spear Hall / **Pole Position** · range, Archery Lane / **Bow Down** · sanctum, Bureau of Divination /
  **Paper View** · dojo, Dojo / **Kata Strophe**.
- **Ships:** transport **Ferry Formal**, warship **Stern Words**, fishing boat **Koi Polloi**.
- **Animal:** Coy • Pond management. A carp who has seen every succession and rates none of them.
- **First scenario:** _Shogun Wedding_. Two courts, one ceremony, one broad valley with a castle hill at each end.

### Read seeds

> Twelve layers, and not one of them is a personality.
>
> She held her stance. The stance did not hold her.

### Guardrails

**Comedy target:** protocol, seating plans, honour as passive aggression, poetry contests held at the worst
possible moment, performance reviews. **Exclude:** ritual suicide in any register, kami and Buddhist figures,
geisha stereotypes, mock accents, real kanji or kana, real clan crests, rayed sun flags. **Review:** a historian
of Sengoku Japan and a Japanese cultural reader.

**AI.** Holds Stillness while approaching ranged units and switches to Storm inside melee reach. Never switches
during a lock it cannot afford. **Balance gates:** an equal-cost Viking army beats Samurai who never change stance;
horse archers and repeaters beat Stillness that refuses to close; the mirror ends inside 30 minutes.

## 5. Shinobi

**From Tower:** Kanagawa. **Player-facing name:** Shinobi. **Card:** Decoys · Stealth · The wave.

**Anchor and licence.** The Iga and Koka bands of the Sengoku period for the people, and the great wave print of
1831, long in the public domain, for the sea. Historical shinobi worked disguised as farmers, merchants and
travelling performers, so the wardrobe is ordinary clothes and quick changes, not black pyjamas. The same religious
exclusions as the Samurai apply.

### Rule it breaks: the fog lies

1. **Decoys**, sass name **Catfish.** Any Shinobi building can be raised as a paper copy. It looks real to the
   rival until revealed.
2. **No memory**, sass name **Ghosted.** Explored fog does not keep a last-seen image of Shinobi buildings. Out of sight is off the map.

| Rule                      |                      Prototype value |
| ------------------------- | -----------------------------------: |
| Decoy cost and build time |             20% of the real building |
| Decoy health              |             30; any hit collapses it |
| Decoy limit               |        2 per age reached: 2, 4, 6, 8 |
| Reveal                    | The shared reveal table in section 1 |
| Decoys produce            |       Nothing, and they house nobody |

At Banner, workers can also lay a **Tripwire**: a hidden single-use ground trap, 10 Timber, that slows the first
group to cross it by 50% for 4 seconds and shows them on the Shinobi map.

Shinobi have **no stable and no cavalry**. Their scout is a Runner on foot.

**Why it works.** The rival's scouting report becomes a question rather than an answer. **Counterplay:** scout
properly. A decoy costs real resources and a population of revealers makes the whole trick worthless. In an open
field against cavalry this court simply loses. If playtests find the no-memory rule miserable, drop it and keep
decoys; the faction still stands.

### Roster

| Role                   | Shinobi dress                          | Note                                            |
| ---------------------- | -------------------------------------- | ----------------------------------------------- |
| Melee foot             | Net Hand                               | Dock workers with boat hooks and weighted nets  |
| Spear                  | Hook Spear                             | Shared rules                                    |
| Archer                 | Knife Thrower                          | Range 5.5, faster volleys                       |
| Scout                  | Runner                                 | On foot, speed 5.6                              |
| **Unique steel**       | **Ninja**                              | Hidden when still; hunts casters                |
| Siege                  | Smoke Cart, Powder Barrel              | The barrel must be carried to the wall          |
| Wizard, Warlock, Witch | Spark Juggler, Rumour Monger, Poisoner | Shared schools                                  |
| **Unique magic**       | **Tidecaller**                         | Replaces the Mage; the great wave across a line |
| Warden                 | Lantern Warden                         | Null-iron lantern; also a revealer              |
| **Legend champion**    | **The Understudy**                     | A second queen. One at a time                   |

| Unit           |  HP | Damage | Range | Cooldown | Speed | Cost             |
| -------------- | --: | -----: | ----: | -------: | ----: | ---------------- |
| Ninja          |  58 |     20 |   1.5 |       16 |   4.6 | 20 Grain, 10 Ore |
| Tidecaller     |  66 |     14 |     7 |       40 |   3.6 | 30 Grain, 18 Ore |
| The Understudy |  95 |     13 |  6.25 |       30 |   2.4 | 40 Aether        |

- **Ninja.** Hidden after standing still for 2 seconds. The first strike from hiding deals double damage. Deals 50%
  more damage to casters. One population, and it dies to anything that looks at it.
- **Tidecaller.** **Great Wave:** a line 9 long and 2 wide that pushes enemies back 3 units and slows them 40% for 4
  seconds. Half as long again when cast within 6 units of water.
- **The Understudy.** A double of the queen with half her numbers. The rival cannot tell them apart by sight or by
  selection. Defeating her pays no bounty and triggers the wrong victory line.

### Age techs

| Age    | Study                | Effect                                                                              |
| ------ | -------------------- | ----------------------------------------------------------------------------------- |
| Banner | **Soft Launch**      | Decoy limit rises by 2, and a decoy can be upgraded into the real building in place |
| Crown  | **Silent Treatment** | A Ninja's strike from hiding silences a caster for 3 seconds                        |
| Legend | **Permanent Wave**   | The Great Wave leaves shallow water behind for 6 seconds                            |

### The queen

Presets: **Miss Direction** and her rival **Nora Trace**. Name pool: Anna Nymous, Ali Bye, Ida Know, Sue Doe Nym,
Miss Taken Identity, Wanda Vanish.

Other queens add something at every age. She takes something off. Each reveal is a stage quick change, in the
tradition of kabuki, where threads are pulled and one costume falls away to show another.

| Age    | Look                                                                                     | Power                                                                                  |
| ------ | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Hearth | A fishwife's indigo work coat and straw hat. Nobody's idea of a queen                    | **Nobody Here:** units near her are hidden from enemies more than 6 away               |
| Banner | The coat falls open on patterned silk; a half mask                                       | **Smoke and Mirrors:** allies in reach vanish for 5 seconds and drop every target lock |
| Crown  | The silk falls away to lacquered scales, blue on blue                                    | **Quick Change:** swap places with any decoy or with the Understudy                    |
| Legend | Everything goes at once. A train of indigo and white rises behind her as a breaking wave | **Wave Goodbye:** one great wave along a line across the battle                        |

| Personality     | Perk                                             | Performance                                                 |
| --------------- | ------------------------------------------------ | ----------------------------------------------------------- |
| **The Gossip**  | You are told when a rival starts an age ceremony | Knows everything, says it sideways, credits "a friend"      |
| **The Phantom** | The queen is hidden when still, like a Ninja     | Arrives mid-sentence. Leaves before the reply. Sends a note |

**Realm powers:** Hot Spring Soak (Mend), Running Tide (Haste), Smoke Screen (Guard), Left on Read (Hex),
Fire Flowers (Burn), As You Were (Renewal).

### Names

- **Cities:** Hushwater, and the rival's Elsewhere. "She is from Elsewhere" is the whole joke and it never tires.
- **Capital:** Safe House / **No Fixed Abode**.
- **Buildings:** decoy, Decoy / **Catfish** · storehouse, Stash House / **Stash Appeal** · barracks, Net Loft /
  **The Cloak Room** · range, Throwing Yard / **Throwing Shade** · sanctum, Tide Hall / **Wave Pool** · tripwire,
  Tripwire / **Mind Your Step, Babe**.
- **Ships:** transport **Ferry Quiet**, warship **Silent but Deadly**, fishing boat **Nothing but Net**.
- **Animal:** Somewhere • Head of security. A cat nobody has seen since Hearth. The food keeps vanishing.
- **First scenario:** _Nothing to See Here_. A broken coast of coves and reed beds with one honest road.

### Read seeds

> I razed her palace. It was a drawing. I feel played and, honestly, a little moved.
>
> Half her city is paper and the other half is rumour. She is giving nothing, and she is giving it everywhere.

### Guardrails

**Comedy target:** alibis, anonymity, gossip, understudies, notes left on pillows, the administrative burden of
not existing. **Exclude:** the Samurai list, plus sneakiness as an ethnic trait rather than a job, and any name
that echoes a slur. **Review:** shared with the Samurai reviewers.

**AI.** Builds decoys where a scout would look first, keeps Ninjas still on Ley Stone approaches and never commits
to open ground against cavalry. It must play by the no-memory rule when it fights another Shinobi court.
**Balance gates:** a rival who trains one scout per age loses nothing to decoys; Ninjas lose to any equal-cost
steel in the open; the Understudy never yields a real victory.

## 6. Jaguar Court

**From Tower:** Aztec. **Player-facing name:** Jaguar Court. **Card:** Forest · Ambush · Night.

**Anchor and licence.** The Late Postclassic Basin of Mexico, roughly 1325 to 1521: a lake city on causeways,
floating gardens, a vast market, featherwork, quilted cotton armour, obsidian edges and the jaguar and eagle
orders. Nahua peoples are living communities. The court has **no horses and no wheels**, which is history and also
the faction's shape.

### Rule it breaks: Canopy Paths

For every other court, forest is a wall. Jaguar Court units walk through it at full speed, and a unit standing in
forest is hidden from anything more than 3 away. Sass name for the rule: **Touch Grass**.

**Why it works.** The map has different doors for this player. A grove beside a rival mine is an open gate.
**Counterplay:** groves are finite and regrow after 80 seconds, so a rival can chop a corridor and keep it open.
Wizards and towers reveal. In the open, with no cavalry and cotton armour, the court is ordinary infantry having a
bad day. Its siege has to walk up and touch the wall.

### Unique building: Chinampa

A floating garden. Clean name Floating Garden, pun name **Raised Beds**. A farm that may be placed on shallow water
touching the shore, for 10 more Timber, with 20% more Grain per load. It frees dry land for the army and puts the
food supply where ships and archers can reach it.

### Roster

| Role                  | Jaguar Court dress                      | Note                                             |
| --------------------- | --------------------------------------- | ------------------------------------------------ |
| Melee foot            | Shield Bearer                           | Quilted cotton, obsidian-edged club              |
| Spear                 | Long Spear                              | Shared rules                                     |
| Archer                | Dart Thrower                            | Spear-thrower; range 6.5, heavier hit, slower    |
| Scout                 | Eagle Runner                            | On foot, speed 5.8                               |
| **Unique steel**      | **Jaguar Warrior**                      | Ambusher; takes the light horse slot             |
| Crown elite           | Eagle Knight                            | Fast heavy foot                                  |
| Siege                 | Fire Bearers, Log Crew                  | Both must reach the building                     |
| Wizard, Mage, Warlock | Storm Caller, Mist Weaver, Smoke Reader | Shared schools                                   |
| **Unique magic**      | **Mirror Witch**                        | Replaces the Witch; heals, and turns damage back |
| Warden                | Null-iron Guard                         | Shared rules                                     |
| **Legend champion**   | **Mother of Pounce**                    | The Midnight Jaguar. Limit one                   |

| Unit             |  HP | Damage | Range | Cooldown | Speed | Cost             |
| ---------------- | --: | -----: | ----: | -------: | ----: | ---------------- |
| Jaguar Warrior   | 135 |     22 |   1.6 |       19 |   4.3 | 26 Grain, 10 Ore |
| Mirror Witch     |  65 |      8 |     6 |       36 |   3.8 | 25 Grain, 15 Ore |
| Mother of Pounce | 300 |     36 |   1.8 |       22 |   5.2 | 55 Grain, 35 Ore |

- **Jaguar Warrior.** **Pounce:** the first blow after leaving forest or hiding deals double damage. Recharges after
  5 seconds back under trees.
- **Mirror Witch.** Heals like a Witch. **Self-Reflection** hexes one enemy for 6 seconds: 30% of the damage it
  deals lands on itself. The mirror is a polished obsidian craft object and names no deity.
- **Mother of Pounce.** A jaguar made of night and Aether, an invented creature. Hidden in forest even while moving.

### Age techs

| Age    | Study               | Effect                                              |
| ------ | ------------------- | --------------------------------------------------- |
| Banner | **Cutting Remarks** | Obsidian edges: 15% more damage to unarmoured units |
| Crown  | **Ate, No Crumbs**  | A Pounce that defeats its target recharges at once  |
| Legend | **Floating Assets** | Chinampas gain a further 15% and repair themselves  |

### The queen

Presets: **Chilli Reception** and her rival **Thanks Ocelot**. Name pool: Ava Cado, Coco Nibs,
Sidian O'Bsessed. All pun on English loanwords, not on Nahua names.

A featherwork back-rack rises behind her at each age, quetzal green on gold. The cape beneath it darkens until, at
Legend, it is a night sky with obsidian mirrors for stars.

| Age    | Look                                                      | Power                                                                        |
| ------ | --------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Hearth | Quilted cotton, jade ear spools, one green plume          | **On the Prowl:** units near her are hidden in forest even while moving      |
| Banner | A jaguar-pelt mantle, a small back-rack of feathers       | **Claws Out:** nearby allies deal 25% more damage for 6 seconds              |
| Crown  | A tall sunburst rack, obsidian mosaic collar              | **Pounce:** leap to any point within reach, landing hard on whoever is there |
| Legend | The cape becomes the night; the mirrors catch every light | **Lights Out:** rivals in a wide area see only 4 units for 12 seconds        |

| Personality       | Perk                                                       | Performance                                                       |
| ----------------- | ---------------------------------------------------------- | ----------------------------------------------------------------- |
| **The Apex**      | The queen deals 20% more damage to units below half health | Low, slow, amused. Lets you finish your threat before she eats it |
| **The Night Owl** | She recovers in 45 seconds instead of 60 after a fall      | Arrives late, leaves later, has notes on your lighting            |

**Realm powers:** Cacao Feast (Mend), Feather Light (Haste), Quilted Nerve (Guard), Bad Reflection (Hex), Chilli
Smoke (Burn), After the Rains (Renewal). Burning chillies as a smoke weapon is recorded history.

### Names

- **Cities:** Featherfall, and the rival's Obsidian Heights, which sounds like a gated estate and is.
- **Capital:** Palace / **The Cat's Whiskers**.
- **Buildings:** storehouse, Cacao Store / **Bean There, Done That** · barracks, House of Orders / **The Scratching
  Post** · range, Dart Yard / **Atlatl Do** · sanctum, Mirror House / **Mirror, Mirror** · market, Market
  / **Haggle Me Sideways** · tower, Night Watch / **The Shade Tower**.
- **Ships:** transport **Canoedling**, warship **Canoe Not**, fishing boat **Oar Else**.
- **Animal:** Kitten • Definitely not a jaguar. Nobody has checked. Nobody is going to.
- **First scenario:** _Cat Among the Pigeons_. A lake, two causeways and more forest than is fair on anyone else.

### Read seeds

> She hides in the trees. So does moss, and moss has never lost a palace.
>
> I came, I saw, I ate. Left no crumbs. Left through the hedge.

### Guardrails

**Comedy target:** night people, cat behaviour, market haggling, featherwork snobbery, chocolate as a personality.
**Exclude:** sacrifice in any form, hearts, skull racks, gods and their titles (the smoking mirror included),
feathered serpents, conquest and conquistador jokes, the Day of the Dead, "savage" anything. **Review:** a
Mesoamericanist and a Nahua or Mexican cultural reader. This court needs its review before the first line is cast.

**AI.** Paths through forest by default, stages attacks one tile inside the tree line and replants its routes when
a rival clears them. **Balance gates:** on a map with under 10% forest the court is no better than Vikings without
longships; equal-cost cavalry beats Jaguar Warriors caught in the open; a rival who chops a corridor is not
ambushed through it.

## 7. Jade Throne

**From Tower:** China. **Player-facing name:** Jade Throne. **Card:** Engineers · Siege · Kites.

**Anchor and licence.** The Song dynasty, 960 to 1279: siege manuals, black powder, fire lances, kites, canals,
printing and the examination system. The repeating crossbow is older in idea and later in mass use; label it as
synthesis. Dragons here are silk, bamboo and a crew of nine, never a living spirit or a king of the waters.

### Rule it breaks: Field Assembly

Workers are engineers. They build siege engines anywhere on the map, with no workshop.

| Rule              |                                                              Prototype value |
| ----------------- | ---------------------------------------------------------------------------: |
| Field-built siege |          75% of the workshop cost, 10 seconds, built by a worker on the spot |
| Crating           | Any engine packs into a crate in 4 seconds, moves at speed 3.6, unpacks in 4 |
| Workshop          |                   Still exists; it builds faster and holds the siege studies |

### Unique building: Kite Tower

Clean name Kite Tower, pun name **Go Fly a Kite**. 40 Timber, 10 Ore, 12 seconds, one per age reached. Friendly
siege and Repeaters within 10 units gain 1.5 range and can fire at anything the kite can see. The kite also flies
above the fog: **every rival can see where each Kite Tower is, always.**

**Why it works.** The court wins by geometry: a ring of engines out of reach of a wall. The kite that makes it
possible is also a signed confession of where the engines are. **Counterplay:** siege still loses to anything
that touches it. Cavalry, Ninjas and Jaguar Warriors eat this court alive. Kill the tower and the engines go blind.

### Roster

| Role                   | Jade Throne dress                           | Note                                       |
| ---------------------- | ------------------------------------------- | ------------------------------------------ |
| Melee foot             | Sword and Shield                            | Shared rules                               |
| Spear                  | Halberdier                                  | Shared rules                               |
| **Unique steel**       | **Repeater**                                | Replaces the Archer; a hail of light bolts |
| Light and heavy horse  | Courier, Armoured Lancer                    | Shared rules                               |
| Crown elite            | Fire Lancer                                 | Short burst of flame, then a spear         |
| Siege                  | Trebuchet, Cloud Ram, Rocket Rack at Legend | 25% cheaper in the field                   |
| Wizard, Warlock, Witch | Powder Alchemist, Ink Warlock, Tea Witch    | Shared schools                             |
| **Unique magic**       | **Kite Mage**                               | Replaces the Mage; wind, lift and sight    |
| Warden                 | Null-iron Sentinel                          | Shared rules                               |
| **Legend champion**    | **The Great Drag-On**                       | Limit one                                  |

| Unit              |  HP |            Damage | Range | Cooldown | Speed | Cost                        |
| ----------------- | --: | ----------------: | ----: | -------: | ----: | --------------------------- |
| Repeater          |  70 |                 6 |   5.2 |        6 |   4.0 | 15 Grain, 12 Timber         |
| Kite Mage         |  66 |                12 |     7 |       38 |   3.6 | 30 Grain, 18 Ore            |
| The Great Drag-On | 380 | 14 per tick, cone |     3 |        8 |   3.4 | 70 Grain, 40 Timber, 30 Ore |

- **Repeater.** Three times the Archer's rate at well under half the damage. Shreds unarmoured units and casters at
  short range; bounces off Wardens, elites and armour studies.
- **Kite Mage.** Sight 14 from the kite. **Updraft** lifts up to three enemies for 2.5 seconds: they cannot act and
  cannot be hit by melee.
- **The Great Drag-On.** A parade dragon with nine pairs of legs underneath and a firework in its mouth. Its breath
  sets buildings alight. Yes, that is the name. No, we are not changing it.

### Age techs

| Age    | Study                    | Effect                                          |
| ------ | ------------------------ | ----------------------------------------------- |
| Banner | **Many Unhappy Returns** | Repeaters fire 15% faster                       |
| Crown  | **The Powder Room**      | Siege shots splash and leave fire for 4 seconds |
| Legend | **String Theory**        | Kite Tower reach rises from 10 to 14            |

### The queen

Presets: **Oolong Farewell** and her rival **Lacquer Nerve**. Name pool: Paige R. Tiger, Sue Preme.

Two pheasant plumes arc from her headdress and long water sleeves fall past her hands, after the stage generals
and the celebrated men who played heroines in Chinese opera. From Crown, a kite flies above her on a line.

| Age    | Look                                                    | Power                                                                                                         |
| ------ | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Hearth | Layered silk, sleeves to the knee, one jade pin         | **Quality Control:** workers near her build and assemble 15% faster                                           |
| Banner | Lacquered scales, plumes as long as she is tall         | **Light Entertainment:** a firework reveals an area and makes rivals in it deal 25% less damage for 5 seconds |
| Crown  | Sleeves to the ground, a kite rising behind her         | **Carried Away:** the kite lifts her over walls, water and trees to any point in reach                        |
| Legend | Her train leaves the ground and becomes the dragon kite | **Grand Finale:** every siege engine and Kite Tower you own fires one free volley at a chosen area            |

Grand Finale needs the same safeguards as High Noon: a unit is hit once per cast, crated engines do not fire, and
the interface previews every origin.

| Personality         | Perk                                             | Performance                                                        |
| ------------------- | ------------------------------------------------ | ------------------------------------------------------------------ |
| **The Examiner**    | Studies cost 15% less                            | Marks everything out of ten. You got a four. She is being generous |
| **The Showstopper** | Siege shots within reach of her splash 20% wider | Lives for the reveal, the encore and the invoice                   |

**Realm powers:** Twelve-Course Banquet (Mend), Fair Kite Wind (Haste), Lacquer Finish (Guard), Bang Average
(Hex), Black Powder (Burn), Second Flush (Renewal).

### Names

- **Cities:** Nine Bridges, and the rival's Lanternreach. Each court calls the other one **the Porcelain Throne**.
- **Capital:** Jade Hall / **The Throne Room**.
- **Buildings:** farm, Tea Terrace / **Steep Learning Curve** · storehouse, Porcelain Store / **The China Cabinet**
  · barracks, Drill Yard / **Terracotta Warm-Up** · range, Crossbow Gallery / **Bolt from the Blue** · sanctum, Kite Loft /
  **High as a Kite** · workshop, Engine Yard / **Siege the Day** · kite tower, Kite Tower / **Go Fly a Kite**.
- **Ships:** transport **Junk in the Trunk**, warship **Hunk of Junk**, fishing boat **Carp Diem**.
- **Animal:** Scales • Quality control. A pangolin who rolls into a ball when asked for a deadline.
- **First scenario:** _Silk Road Rage_. A long trade road between two walled towns, with one hill that sees both.

### Read seeds

> Nine engineers, four engines and a kite. That is not an army. That is a picnic with ambitions.
>
> I gave her siege a six. Out of a hundred. The kite did most of the work.

### Guardrails

**Comedy target:** examinations, rankings, memoranda, engineering hubris, tea snobbery, fireworks as an answer to
every question. **Exclude:** the scheming Dragon Lady and the delicate Lotus Blossom, in writing and in casting;
real characters and seals; Buddhist and Taoist figures; immortals; opium; foot binding; mock accents; modern
politics. **Review:** a historian of Song China and a Chinese cultural reader, with the dragon dance checked
specifically.

**AI.** Raises a Kite Tower before its first engine, keeps two spear groups beside the siege line and crates the
engines when cavalry is seen. **Balance gates:** equal-cost cavalry that reaches the engines wins outright; a court
with no Kite Tower has ordinary siege at a discount and nothing more; Grand Finale cannot hit one unit twice.

## 8. Rajmata's Court

**From Tower:** India. **Player-facing name:** Rajmata's Court. Rajmata means queen mother. **Card:** Gardens ·
Elephants · Healing.

**Anchor and licence.** The Rajput courts and stepwells of western India, about the eleventh to the sixteenth
century. The great stepwell at Patan was commissioned by a queen, which is the faction in one fact. Later
four-part pleasure gardens join as labelled synthesis. Several living religions share this ground: no gods, no
temples as magic buildings, no sacred animals as jokes, no cattle economy. The Ley Stone shrine is a water
pavilion.

### Rule it breaks: Irrigation

Other courts farm where the map is fertile. Rajmata's Court makes fertile ground wherever it digs a Stepwell.

| Rule             |                                                                          Prototype value |
| ---------------- | ---------------------------------------------------------------------------------------: |
| Stepwell cost    |                                                  20 Grain, 60 Timber, 30 Ore, 20 seconds |
| Limit            |                                                                      One per age reached |
| Irrigated radius |                                                                            9 world units |
| Farms inside     |                                    May stand on any clear ground and give 30% more Grain |
| Gardens inside   | A cheap plot (15 Timber). Allies within 3 of it and out of combat heal 2 health a second |
| Damage rule      |                 Below 50% health the well runs dry: no bonus, no healing, until repaired |

Clean name Stepwell, pun name **Well, Well, Well**.

**Why it works.** A fat economy and an army that walks home, heals and comes back. It answers "Farms produce more"
with a place on the map. **Counterplay:** the well is one expensive building. A raid that cracks it turns the
gardens off. The army is slow and its best unit can be made to run the wrong way.

### Roster

| Role                  | Rajmata's Court dress                    | Note                                                    |
| --------------------- | ---------------------------------------- | ------------------------------------------------------- |
| Melee foot            | Shield Guard                             | Round shield, curved sword                              |
| Spear                 | Lancer                                   | Shared rules                                            |
| Archer                | Bamboo Longbow                           | Shared rules                                            |
| Light horse           | Marwari Rider                            | The horses have inward-curling ears. Art, please notice |
| **Unique steel**      | **War Elephant**                         | Crown. Four population                                  |
| Siege                 | Catapult, Tusked Ram                     | Shared rules                                            |
| Wizard, Mage, Warlock | Storm Scholar, Frost Poet, Shadow Vizier | Shared schools; no religious titles on any unit         |
| **Unique magic**      | **Stepwell Witch**                       | Replaces the Witch; stronger near water                 |
| Warden                | Null-iron Guard                          | Shared rules                                            |
| **Legend champion**   | **The Elephant in the Room**             | Limit one. Six population                               |

| Unit                     |  HP |         Damage | Range | Cooldown | Speed | Cost              |
| ------------------------ | --: | -------------: | ----: | -------: | ----: | ----------------- |
| War Elephant             | 420 | 30, splash 1.4 |   1.9 |       34 |   3.0 | 90 Grain, 25 Ore  |
| Stepwell Witch           |  65 |              8 |     6 |       36 |   3.8 | 25 Grain, 15 Ore  |
| The Elephant in the Room | 700 | 36, splash 1.8 |     2 |       34 |   2.8 | 150 Grain, 60 Ore |

- **War Elephant.** Tramples packed infantry. Enemy cavalry within 4 deals 20% less damage. **Rampage:** below 20%
  health it bolts for 4 seconds directly away from whatever last hit it, damaging everyone in its path, friend or
  rival. Direction comes from positions, so replays agree. Counter with casters, fire and siege, and by hitting it
  from the side its own army is on.
- **Stepwell Witch.** Heals 12 rather than 9 within 6 units of water or an active Stepwell. **Monsoon** soaks a
  3-unit radius for 8 seconds: allies heal 3 a second, rivals move 25% slower.
- **The Elephant in the Room.** The queen's own tusker with a pavilion on its back. Carries four archers or
  casters who fire from the howdah. Nobody mentions it. Everybody has seen it.

### Age techs

| Age    | Study              | Effect                                                               |
| ------ | ------------------ | -------------------------------------------------------------------- |
| Banner | **Garden Variety** | Gardens heal 3 a second and count as one bed each                    |
| Crown  | **Howdah You Do**  | War Elephants carry two archers                                      |
| Legend | **Tusk Tusk**      | Elephants deal triple damage to buildings and Rampage only below 10% |

### The queen

Presets: **Rani Mascara** and her rival **Begum Again**. Name pool: Howdah Dare You, Pukka Up, Naan of Your Business, Curry Favour.

Her skirt is the widest thing on the field: a full flared circle with mirror-work that grows a tier at every age,
until it steps down like the well she built.

| Age    | Look                                                              | Power                                                                                                                 |
| ------ | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Hearth | Block-printed cotton, a single-tier skirt, silver anklets         | **Second Helpings:** farms and workers near her yield 10% more; allies near her heal slowly                           |
| Banner | Two tiers, mirror-work catching the light, a long veil            | **Skirt the Issue:** she twirls; adjacent rivals are thrown back and nearby allies take 30% less damage for 5 seconds |
| Crown  | Three tiers, a jewelled belt, a parasol bearer who cannot keep up | **Make an Entrance:** she mounts her elephant for 20 seconds and walks through anything in the way                    |
| Legend | Five tiers, a garden in bloom from hem to waist                   | **Monsoon Season:** rain over a wide area heals every ally for 10 seconds and slows every rival in the mud            |

| Personality       | Perk                                                                                    | Performance                                                          |
| ----------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| **The Matriarch** | Units trained while she stands at the capital arrive at full health with a small shield | Not angry. Disappointed. Has already told your aunt                  |
| **The Favourite** | The first Stepwell is 30% cheaper                                                       | Has never once been told no and treats the war as a scheduling error |

**Realm powers:** Mother Is Mothering (Mend), Trade Winds (Haste), Mirror Work (Guard), Disappointed, Not Angry
(Hex), Pepper Storm (Burn), First Rains (Renewal).

### Names

- **Cities:** Rosewater, and the rival's Tamarind Row.
- **Capital:** Palace / **The Mother-in-Law Suite**.
- **Buildings:** house, Courtyard House / **Haveli Good Time** · garden, Garden / **Bed of Roses** · storehouse,
  Spice Store / **The Spice Rack** · barracks, Elephant Lines / **The Trunk Show** · range, Bow Court / **Bow
  Before Mother** · sanctum, Well House / **Deep Thoughts, Shallow End** · stepwell, Stepwell / **Well, Well,
  Well**.
- **Ships:** transport **The Mothership**, warship **Loot Cruise**, fishing boat **Net Worth**.
- **Animal:** Mynah Offence • Court gossip. A bird who repeats exactly what you said, in your voice, to her.
- **First scenario:** _Two Mothers, One Garden_. A dry plateau with one river, where every field must be earned.

### Read seeds

> I am not angry about the raid. I am disappointed. The elephant is angry.
>
> She calls it a garden. I have seen window boxes with more ambition.

### Guardrails

**Comedy target:** the mother-in-law, the favourite child, family politics at the scale of an empire, hospitality
as a weapon, the group that has all heard about it before you have. **Exclude:** gods and sacred figures, cattle
jokes, caste, widow burning, snake charmers, the "mystic East", religious titles on units, the lotus as a logo.
**Review:** a historian of medieval western India and at least two Indian cultural readers from different
communities.

**AI.** Digs its first Stepwell inside its walls, the second toward its nearest Ley Stone, and pulls wounded
elephants back to a garden at 40% health rather than 20%. **Balance gates:** a cracked well cuts income within one
gather cycle; equal-cost casters beat elephants; Rampage harms its owner at least as often as its target when the
rival attacks from the front.

## 9. Drowned Crown

**From Tower:** Atlantis. **Player-facing name:** Drowned Crown. **Card:** Shallows · Aether · Coral.

**Anchor and licence.** Atlantis is a story a philosopher told to make a point, so there is no one to consult and
no excuse for laziness. Build an original Bronze Age sea culture from bronze, verdigris, coral, pearl and salvage.
Do not borrow sacred imagery from real island peoples and call it Atlantean, and do not credit real monuments to
a lost super-race.

### Rule it breaks: Wading

The shoreline is not the edge of this court's map.

| Rule                   |                                                                             Prototype value |
| ---------------------- | ------------------------------------------------------------------------------------------: |
| Units in shallow water |                       All Drowned Crown land units wade at 85% speed. Nobody else can enter |
| Reef plots             | Buildings may stand on shallow water if they touch the shore, so melee can still reach them |
| Soaked                 |      Within 5 of water a unit heals 1.5 a second and moves 10% faster. Sass name: **Moist** |
| Coastal Ley Stones     |                                             A Shrine within 6 of water yields double Aether |
| Price                  |                     Reef buildings have 25% less health and take 25% more damage from siege |

**Why it works.** It changes where the court settles and where it runs to. A beaten army walks into the sea and
nobody follows. **Counterplay:** inland, none of this exists. Deny the coastal Ley Stones and the court loses the
Aether its whole roster leans on. Ships, archers and siege reach everything on a reef.

### Unique building: Pearl Bed

Clean name Pearl Bed, pun name **The Oyster Bar**. A reef-only storehouse that takes every delivery and extends
Soaked 5 units inland. It is how the court creeps up a beach, and the first thing to burn when you push it back.

### Roster

| Role                | Drowned Crown dress                 | Note                                          |
| ------------------- | ----------------------------------- | --------------------------------------------- |
| Melee foot          | Salvager                            | Verdigris bronze, barnacled shield            |
| **Unique steel**    | **Tide Guard**                      | Replaces the Spear; amphibious trident line   |
| Archer              | Harpooner                           | Range 6.5, slower, pins light units briefly   |
| Cavalry             | **Seahorse Guards**                 | Shallows only. Fast, proud, useless on a hill |
| Siege               | Conch Cannon, Anchor Ram            | Shared rules                                  |
| Wizard, Mage, Witch | Storm Diver, Brine Mage, Kelp Witch | Shared schools                                |
| **Unique magic**    | **Coral Warlock**                   | Replaces the Warlock; reef walls and rust     |
| Warden              | Null-iron Diver                     | Shared rules                                  |
| **Legend champion** | **Mother of Pearl**                 | Limit one                                     |

| Unit            |  HP | Damage | Range | Cooldown |              Speed | Cost             |
| --------------- | --: | -----: | ----: | -------: | -----------------: | ---------------- |
| Tide Guard      | 125 |     17 |   2.0 |       22 | 3.6, or 4.2 Soaked | 20 Grain, 8 Ore  |
| Coral Warlock   |  70 |     16 |     6 |       32 |                3.7 | 30 Grain, 18 Ore |
| Mother of Pearl | 520 |     45 |     9 |       70 |                2.2 | 60 Grain, 50 Ore |

- **Tide Guard.** Deals 50% more damage to cavalry. The line that holds the beach.
- **Coral Warlock.** **Reef Wall** grows four coral segments (60 health each, 12 seconds) that block a path.
  **Brine** rusts one enemy: 20% more damage taken for 8 seconds. Best against Wardens, elites and champions.
- **Mother of Pearl.** A colossal clam. Closed, she takes 80% less damage and cannot move or attack. Open, she
  fires a pearl that deals triple damage to buildings. Amphibious. Opens and closes in 2 seconds, so timing is
  the whole fight.

### Age techs

| Age    | Study            | Effect                                                                                               |
| ------ | ---------------- | ---------------------------------------------------------------------------------------------------- |
| Banner | **Fishnets**     | Tide Guards throw a net at the start of a fight: the first cavalry unit hit is stopped for 2 seconds |
| Crown  | **The Wet Look** | Soaked lasts 20 seconds after leaving the water                                                      |
| Legend | **Sunken Costs** | A destroyed reef building refunds 50% and can be regrown on its ruin at half price                   |

### The queen

Presets: **Marina Trench** and her rival **Anne Emone** (an anemone, and an enemy). Name pool: Eb N. Flow, Dee
Luge, Shellfish Motives, Sandy Bottom, Anne Chovy, Barb Nacle.

Coral grows from her crown like antlers, a branch at every age. Everything she wears came off a wreck and looks
better on her.

| Age    | Look                                                        | Power                                                                                                |
| ------ | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Hearth | Wet-look linen, one pearl, a crown gone green               | **Stay Moist:** allies near her are Soaked wherever they stand                                       |
| Banner | Fishnets, shell shoulders, the first coral branch           | **Thirst Trap:** a cone of undertow drags rivals toward her and slows them                           |
| Crown  | A full rack of coral, a train of kelp and anchor chain      | **Slipstream:** dive into any water and surface from any other water within reach                    |
| Legend | A jellyfish-bell skirt, lit from inside, over a living reef | **Sink or Swim:** a wide area floods for 12 seconds. Rivals wade at half speed; your court is Soaked |

| Personality         | Perk                                                 | Performance                                                             |
| ------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------- |
| **The Has-Been**    | Each building you lose gives a small burst of Aether | "We were a continent." Will not be taking questions about what happened |
| **The Thirst Trap** | Rivals within 4 of the queen move 10% slower         | Every line is an invitation and the venue is underwater                 |

**Realm powers:** Raw Bar (Mend), Rip Current (Haste), Pearl Clutch (Guard), Salt in the Wound (Hex), Boiling
Point (Burn), Spring Tide (Renewal).

### Names

- **Cities:** Pearlwater, and the rival's Undertow.
- **Capital:** Drowned Palace / **Rock Bottom**.
- **Buildings:** house, Shell House / **Shell Company** · farm, Kelp Bed / **Kelp Yourself** · storehouse,
  Treasure Vault / **Booty Call** · barracks, Tide Hall / **School of Hard Knocks** · range, Harpoon Deck /
  **Spear Pressure** · sanctum, Coral Garden / **Good Coral Fibre** · tower, Lighthouse / **Lighthouse Keeping**.
- **Ships:** transport **Sub Standard**, warship **Clam Down**, fishing boat **Net Gains**.
- **Animal:** Octavia • Eight departments. An octopus who runs all of them and has complaints about seven.
- **First scenario:** _That Sinking Feeling_. An archipelago at low water, with three of four Ley Stones on a beach.

### Read seeds

> Darling, the city sank. That is not a soft launch.
>
> We were a continent. Now we are a vibe. The vibe is damp.

### Guardrails

**Comedy target:** sunk costs, faded glory, damp, moisturiser, being terribly deep, insisting the sinking was a
lifestyle choice. **Exclude:** the biblical flood and its sea monster, sacred imagery from real island cultures,
pseudo-archaeology. **Review:** a general sensitivity read; no cultural reviewer is owed, which is a reason to
build this court's art from scratch rather than from a mood board.

**AI.** Settles on a coast, takes coastal Ley Stones first and retreats into shallows below 40% army strength.
**Balance gates:** on a map with no shallows the court has no unique rule and must still win about as often as it
loses; holding inland Ley Stones only must feel poor; Mother of Pearl dies to patience.

## 10. Tidal Mount

**From Tower:** Saint-Michel. **Player-facing name:** Tidal Mount. **Card:** Walls · Tides · Knights.

**Anchor and licence.** The Normandy and Brittany coast in the fourteenth and fifteenth centuries: a walled mount
in a bay with the fastest tides in Europe, a garrison of knights that held it through a long siege, great
bombards, salt meadows, cider and butter. The mount in this game is a **secular sea fortress with a beacon**.
Christianity is a living religion: no saints, no angels, no clergy, no crosses, no relics, no crusading.

### Rule it breaks: Ditches flood on command

Walls cost half and rise twice as fast. More importantly, this court digs **ditches** and decides when they are
full of sea.

| Rule             |                                                                       Prototype value |
| ---------------- | ------------------------------------------------------------------------------------: |
| Ditch            |                   Laid like a wall, 1 stone a section. Dry, anyone may walk across it |
| Connection       |                              A ditch must join water, or lie within 12 of a Tide Bell |
| Tide Bell        |                                    45 Timber, 25 Ore, 14 seconds, one per age reached |
| Ringing the bell | After a 4-second toll that every player hears, connected ditches flood for 30 seconds |
| Flooded ditch    |         Counts as water. Units standing in it are pushed to the nearer bank, unharmed |
| Recharge         |                                                                            90 seconds |

Clean name Tide Bell, pun name **For Whom the Belle Tolls**.

**Why it works.** A wall that is also a road until you say otherwise. The court can sally out across dry ditches
and shut the door behind the charge. **Counterplay:** the toll is a warning, the flood is short and the recharge is
long. Bait the bell, then attack. Siege out-ranges the whole arrangement. Drowned Crown units simply wade across,
which is the funniest matchup in the game.

### Roster

| Role                   | Tidal Mount dress                       | Note                                               |
| ---------------------- | --------------------------------------- | -------------------------------------------------- |
| Melee foot             | Man-at-arms                             | Shared rules                                       |
| Spear                  | Billman                                 | Shared rules                                       |
| Archer                 | Crossbowman                             | Range 7.5, slower volleys, fires from behind walls |
| Light horse            | Hobelar                                 | Shared rules                                       |
| **Unique steel**       | **Knight of the Causeway**              | Crown heavy horse with a sally                     |
| Siege                  | Trebuchet, Ram, and the Legend bombard  | Shared rules                                       |
| Wizard, Warlock, Witch | Storm Scholar, Tide Reader, Cider Witch | Shared schools                                     |
| **Unique magic**       | **Mist Mage**                           | Replaces the Mage; fog that stops arrows           |
| Warden                 | Null-iron Sergeant                      | Shared rules                                       |
| **Legend champion**    | **La Grande Dame**                      | A great bombard. Limit two                         |

| Unit                   |  HP | Damage | Range | Cooldown | Speed | Cost                        |
| ---------------------- | --: | -----: | ----: | -------: | ----: | --------------------------- |
| Knight of the Causeway | 170 |     26 |   1.8 |       22 |   5.0 | 40 Grain, 30 Ore            |
| Mist Mage              |  66 |     12 |     7 |       38 |   3.6 | 30 Grain, 18 Ore            |
| La Grande Dame         | 200 |     80 |    10 |       90 |   2.2 | 30 Grain, 60 Timber, 60 Ore |

- **Knight of the Causeway.** **Sortie:** for 5 seconds after passing a friendly gate, 30% faster and the first
  blow deals 50% more. 10% faster on roads.
- **Mist Mage.** **Pea Souper** rolls in a fog bank 3.5 units across for 8 seconds. Units inside cannot be targeted by
  ranged attacks from more than 3 away, and see only 3 themselves. It answers archers and siege and does nothing
  whatsoever about a cavalry charge.
- **La Grande Dame.** Must deploy for 3 seconds before firing. One shot ends most buildings. She does not rush,
  she does not repeat herself and she has never been wrong about a wall.

### Age techs

| Age    | Study                   | Effect                                                                    |
| ------ | ----------------------- | ------------------------------------------------------------------------- |
| Banner | **Moat Point**          | Ditches cost nothing and flood for 40 seconds                             |
| Crown  | **Curtain Twitchers**   | Towers see 4 further and reveal the hidden at 10                          |
| Legend | **Chivalry Isn't Dead** | A fallen Knight returns at the capital after 30 seconds for half his cost |

### The queen

Presets: **Belle Tower** and her rival **Portia Cullis**. Name pool: Fleur de Lies, Bailey Motte,
Sue Flay, Madame Ovary, Brie Encounter, Eau Naturel.

Her hat is the Mount. The tall pointed headdress of the fifteenth-century court grows at every age until it has
battlements, a beacon and its own weather.

| Age    | Look                                                                  | Power                                                                                                       |
| ------ | --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Hearth | Wool gown, linen veil, a modest cone of a hat                         | **The Gatekeep:** walls, gates and towers near her build and repair 20% faster                              |
| Banner | A taller cone, a long veil, a heraldic surcoat in invented arms       | **Emotional Drawbridge:** drop a wall section anywhere in reach for 8 seconds                               |
| Crown  | A steeple with trailing veils, a train two pages cannot manage        | **Sally Forth:** she and nearby cavalry surge along a line, unstoppable for 4 seconds                       |
| Legend | A spire with battlements and a lit beacon; the veils have become mist | **Time and Tide:** every ditch you own floods for 20 seconds, bells or no bells, and mist covers your walls |

| Personality        | Perk                                                                    | Performance                                                             |
| ------------------ | ----------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| **The Gatekeeper** | Gates have 30% more health and close instantly                          | Gaslight, gatekeep, garrison. You are not on the list. There is no list |
| **The Damsel**     | When the queen is below half health, nearby allies deal 15% more damage | In no distress whatsoever. Faints on cue, invoices for it               |

**Realm powers:** Cider and Sympathy (Mend), Ebb Tide (Haste), Curtain Wall (Guard), Sea Fret (Hex), Beacon Fire
(Burn), Turn of the Tide (Renewal).

### Names

- **Cities:** Belltide, and the rival's Saltmarch.
- **Capital:** The Mount / **Mount Pleasant**.
- **Buildings:** farm, Salt Meadow / **Ewe Wish** · storehouse, Cheese Cellar / **Brie Encounter** · barracks,
  Garrison / **Knight Shift** · stable, Stable / **One Knight Stand** · sanctum, Fog House / **Mist
  Opportunity** · workshop, Engine Yard / **Trebuchet Bien** · gate, Gate / **Gate Expectations** ·
  tide bell, Tide Bell / **For Whom the Belle Tolls**.
- **Ships:** transport **Channel Hopping**, warship **Cog in the Machine**, fishing boat **Mussel Memory**.
- **Animal:** Gulliver • Toll collector. A gull who takes one chip, one fish or one hat per crossing.
- **First scenario:** _Causeway and Effect_. A bay, a mount, one causeway and a tide table nobody else was sent.

### Read seeds

> A wall, a moat and a second moat. Somebody hurt her, and I would like to send them a hamper.
>
> Cute causeway. Twice a day.

### Guardrails

**Comedy target:** courtly love, heraldry snobbery, chivalry as a subscription service, cheese, the neighbours
across the water, people who say "we do not do that here". **Exclude:** saints, angels, monks and nuns, crosses,
relics, dragons slain by anyone holy, crusade imagery, comedy accents. **Review:** a medievalist for Normandy and a
French cultural reader, so the teasing stays affectionate.

**AI.** Walls first, bell second, and it rings only when at least five rivals are within two tiles of a ditch.
Sallies when a rival's siege is unescorted. **Balance gates:** a baited bell leaves a real 90-second opening; an
army with two trebuchets breaks the Mount without ever touching a ditch; the mirror match ends before 30 minutes.

> **Build status, 14 December 2026.** Amazons, Samurai and the Jaguar Court are playable. What was built, what was
> simplified and what is still open is in the top entry of `docs/CHANGELOG.md`. Shinobi and the other four courts
> are plans only.

## 11. What the engine needs, and the order to build in

The current build has `Faction = 0 | 1` and a five-field row per house in `src/data/dynasty.ts`. Eight more courts
will not fit through that. Build the faction data seam described in [the Horizon plan](EGYPTIANS.md#technical-plan)
first, migrate Vikings and the Horizon into it against a pinned replay, and only then start on a new court.

Two shared pieces are owed before any of these: **dedicated cavalry with a Stable**, which the changelog lists as
open, and a **hidden flag with the shared reveal table** from section 1.

| Order | Court           | New simulation it needs                                                     | Reuses                                       | Size |
| ----: | --------------- | --------------------------------------------------------------------------- | -------------------------------------------- | ---- |
|     1 | Amazons         | Building to wagon and back; fire while moving                               | Cavalry, Stable                              | L    |
|     2 | Samurai         | A stance field per unit with a lock timer; a line ward                      | Nothing unusual                              | M    |
|     3 | Shinobi         | Decoy sites, per-faction fog memory, hidden units, a push along a line      | Reveal table                                 | XL   |
|     4 | Rajmata's Court | Radius farms and healing; splash melee; flee along a vector                 | Obelisk radius and shutdown code             | M    |
|     5 | Tidal Mount     | Ditch as a line work; timed tile flips between land and water               | Wall line tool, bridges                      | L    |
|     6 | Jade Throne     | Siege built by workers; crate state; range aura; always-visible building    | Workshop, ram, catapult                      | M    |
|     7 | Jaguar Court    | Per-faction passability through forest; hidden in forest; farms on shallows | Hidden flag, reveal table                    | L    |
|     8 | Drowned Crown   | Per-faction passability through shallows; building on water; Soaked status  | Jaguar's passability work, harbour placement | XL   |

Sizes are relative, as in the Horizon plan. Orders 1 to 3 are milestone 3. After that the order follows cost:
Rajmata's Court is nearly free once Obelisks exist, and Drowned Crown is last because it leans on everything
before it.

Three determinism notes for whoever builds these:

- **Passability is per faction, so paths are too.** Flow fields and `journey()` need a faction key. Cache them by
  faction and tile version, never by unit.
- **Timed terrain** (ditches, Sink or Swim, Permanent Wave) must change the tile grid on an exact tick and bump the
  tile version, so both lockstep peers re-path on the same tick.
- **Nothing random.** Rampage runs from the attacker's position. Decoy reveals, wave pushes and reef walls resolve
  in stable id order.

### Matchups worth building tests around

| Matchup                               | Why it is the interesting one                                                                                 |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Amazons into Tidal Mount              | The most mobile court against the least. Horse archers cannot break a wall and the Mount cannot catch a wagon |
| Samurai into Shinobi                  | The design's own pair: open battle against hidden war, with the same reviewers and half the same art          |
| Shinobi into Jade Throne              | Ninjas among the engines. Kite Towers reveal at 10, so placement decides it                                   |
| Jaguar Court into Rajmata's Court     | Ambushers against an army that heals at home. Whoever picks the ground wins                                   |
| Drowned Crown into Tidal Mount        | The flood that does not work. The Mount must win with knights alone                                           |
| Jade Throne into House of the Horizon | A siege ring against a monument network. Both sides are attacking buildings                                   |
| Sibyl against anyone hidden           | One Amazon unit keeps three stealth courts honest; check she is not mandatory                                 |

## 12. Open decisions

- **Per-faction pun sets.** `saga.puns` is one global table today. These sheets assume a faction can override any
  key and inherit the rest.
- **Shinobi's no-memory fog.** The boldest rule here and the likeliest to be cut. Greybox it before any art.
- **Courts with no cavalry.** Shinobi and Jaguar Court have none; Drowned Crown has it only in shallows. The scout
  rider needs a foot dress, and the counter ring needs checking with a slot missing.
- **Tone ruling, 14 December 2026.** Cheeky, not crude: no genital or sex-act puns in new names. The older shared
  set in `saga.puns` (Dock Me, Daddy, Morning Wood, Bunk Me Harder and others) is filthier than that. Whether to
  bring it into line is the owner's call and nothing here changes it.
- **Stage-name clearance.** A quick web search of the sixteen presets is recorded in the Royal Library, section 17. It retired three names that sat too close to living performers. A quick search is not clearance: every
  name still needs the full directory and trademark check before it ships.
- **Reviews before recording.** Jaguar Court, Rajmata's Court and Jade Throne should not have a line cast until
  their cultural readers have seen the sheet. Budget for it the way the Horizon plan does: credited and paid.
- **The Great Drag-On.** Keep the name. Check the dragon dance treatment with the reviewer. If it has to go, the
  fallback is a fireworks barge with the same role.
