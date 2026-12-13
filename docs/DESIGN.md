# Slayer… I Barely Know Her! Design

A desktop browser real-time strategy game, the sister of *Tower… I Barely Know Her!*: gather, build, rise through four
ages and break the other queen's hold on the map. Armies mix the real (spears, bows, horse, catapults) with the
magical (wizards, mages, warlocks, witches). Every faction comes from a culture in Tower and is led by a queen who
fights on the field.

Status: plan, 13 Dec 2026. Nothing is built yet. Decisions marked **(open)** are still Rob's to make.

## 1. Pillars

1. **Real and magical, one army.** Every faction fields soldiers and spellcasters. Magic is strong and costly, steel
   is cheap and dependable, and the best armies use both.
2. **The queen is the heart of the faction.** She is a hero on the field with her own powers, she grows with the
   ages, and protecting her (or hunting the other one) shapes every match.
3. **Strategy over speed.** Matches of 20 to 30 minutes, about 60 to 150 units a side, generous control groups and
   queued orders. A thoughtful player beats a fast one.
4. **Factions that feel like their culture.** Each faction has its own look, buildings, unique units and queen, drawn
   in Tower's style: flat colours, soft blocks, a fixed isometric camera.
5. **Fair AI.** The computer opponent does not cheat on Normal; harder levels think better before they get bonuses.

## 2. Platform and stack

- Desktop browser only: mouse and keyboard, 1280×720 up. No touch, no phone layout.
- The Tower stack and its habits: TypeScript strict, Vite, three.js, Preact and signals, zod, Vitest, Playwright, Bun,
  deployed to GitHub Pages.
- **The sim decides, the renderer watches** (as in Tower): a pure, deterministic simulation in `src/sim`, commands in
  and events out, lint-enforced. A replay is a seed and a list of commands.
- **Ready for multiplayer from the first line** (lockstep is the plan for "eventually"): a fixed tick of 20 Hz,
  every random number from the sim's seeded generator, no `Math.sin`, `Math.cos` or `Math.atan2` in the sim (lookup
  tables instead, since engines may differ in the last bit), and units, buildings and orders kept in stable id order.
- Bots that play whole matches headless for balance, as Tower's do, plus the `window.__game` debug hooks for browser
  tests.

## 3. The match

- **Skirmish first:** you and 1 to 3 AI queens on a generated or hand-made map, last queen standing.
- **Victory:** destroy every enemy Palace, or hold all the Ley Stones for 5 minutes. **Regicide** is an optional rule:
  a queen who falls is out.
- **Without Regicide** a fallen queen returns to her Palace after 60 seconds, and her killer's side gets a bounty.
- **Map:** a tile grid, 96×96 to 160×160, with forest, ore seams, fertile ground, water and **Ley Stones** (magic
  wells). Fog of war: unexplored land is dark, explored land shows its last-seen state.
- **Camera:** Tower's fixed isometric view with panning, two zoom levels, edge scroll and a minimap.

## 4. Economy

Four resources. The first three are real, the last is magic:

| Resource | Gathered from | Pays for |
|---|---|---|
| Grain | Farms, herds, fish | Workers, soldiers, the ages |
| Timber | Forest | Buildings, bows, siege |
| Ore | Ore seams | Armour, cavalry, the later ages |
| Aether | Shrines built on Ley Stones | Spellcasters, spells, the queen's powers |

Workers gather, build and repair. Aether flows only from Ley Stones, which are few and spread across the map, so magic
is something you take and hold rather than something every base gets. That makes the middle of the map worth fighting
over and lets a steel-heavy army deny an opponent their magic.

## 5. Four ages

Each age costs resources and some time at the Palace, and unlocks new buildings, units, upgrades and a queen power.

| Age | Real | Magical |
|---|---|---|
| I. Hearth | Workers, scouts, militia | One shrine, the queen's first power |
| II. Banner | Spears, archers, light horse, walls | Apprentices of the four schools |
| III. Crown | Knights or the faction's elite, catapults, towers | Full wizards, mages, warlocks and witches |
| IV. Legend | Siege engines, the faction's champion unit | A great spell, a mythic unit, the queen's last power |

## 6. Units

### Steel (every faction, in its own dress)

Melee infantry, spearmen, archers, light and heavy horse, catapults and a later siege engine. The real units counter
each other in a ring: **spear beats horse, horse beats bow, bow beats foot, foot beats spear.** Siege beats
buildings and loses to anything that reaches it.

### The four schools of magic (every faction, in its own style)

| School | Role | Strong against | Weak against |
|---|---|---|---|
| Wizard | Ranged arcane damage: bolts, chains, area blasts | Massed infantry | Horse, anything fast |
| Mage | Control: walls of frost, slows, shields, blinks | Horse and siege | Archers |
| Warlock | Curses and summons: weakens armies, raises short-lived thralls | Elite units, the queen | Wardens, focused damage |
| Witch | Healing, hexes and brews: keeps an army alive, poisons ground | Long fights | Quick assassins |

Casters are fragile and spend Aether. Every faction also gets **Wardens**: real soldiers in null-iron who shrug off
spells and are the steel answer to magic.

### Queens

Each queen is one unit with lots of health, a strong attack and four powers that unlock one per age (an aura, an
active ability, a mobility power and a great power). She levels up in a match as her side wins fights. Queens are
invented characters, not historical or living people.

## 7. Factions

All of these come from Tower's worlds. **Four at first release** (the ones you named), the rest later. Each has a
queen, one unique steel unit, one unique magical unit, one unique building and one bonus.

| Faction | From Tower | Feel | Unique steel | Unique magic | Bonus |
|---|---|---|---|---|---|
| **Amazons** | Greece | Fast, proud, mounted archery | Horse archer | Oracle (a mage who sees through fog) | Cavalry trains faster |
| **Vikings** | Norse | Raiders by land and sea | Berserker | Rune-witch (burning runes on the ground) | Longships carry troops along rivers and coasts |
| **Samurai** | Japan | Discipline and honour, strong in the open | Samurai, cavalry or foot | Onmyōji (a warlock of paper charms and spirit wards) | Elite infantry keep a stance and do not rout |
| **Shinobi** | Kanagawa | Stealth, traps and the sea | Ninja (invisible when still, strong against casters) | Wave-mage (summons the great wave across a line) | Buildings start hidden in fog to enemies |
| Pharaohs | Egypt | Monuments and the sun | Chariot | Sun-priestess (a wizard of sunfire) | Monuments raise Aether |
| Jaguar Court | Aztec | Jungle and the night | Jaguar warrior | Obsidian-mirror witch | Faster in forest |
| Jade Throne | China | Engineering and dragons | Repeating crossbow | Dragon-kite mage | Cheaper siege |
| Rajmata's Court | India | Elephants and gardens | War elephant | Stepwell witch | Farms produce more |
| Drowned Crown | Atlantis | The sea and old magic | Tide guard | Coral warlock | Ley Stones on the coast count double |
| Tidal Mount | Saint-Michel | Tides, abbey walls, sea mist | Knight of the causeway | Mist mage | Walls are cheap and fast |

The Samurai and Shinobi share Japan's culture but play opposite ways: open battle against hidden war.

**Content rules**, the same as Tower's: no gods or figures sacred to a living religion as units, enemies or jokes; no
real living people; no real scripts as decoration (invented marks instead); fighting without gore. The names above are
working titles.

## 8. The AI

- Each faction has scripted build orders for its opening.
- Past the opening, a utility AI weighs economy, army, ages, expansion and Ley Stones against what its scouts saw.
- Four levels: Easy (slow, forgiving), Normal (no cheats), Hard (better scouting and timing), Slayer (Hard plus a
  modest gather bonus).
- The balance bots are the same AI at fixed levels, playing each other headless on every faction pair overnight.

## 9. The big technical risks (prototyped first)

1. **Moving many units:** grid pathfinding with flow fields for a group's goal, local steering so units do not stack,
   and simple formations. Prototype target: 300 units crossing a forest map at 60 fps on a modest laptop.
2. **Drawing many units:** instanced figures, as Tower does, in a budget of about 200 draw calls.
3. **Selection and orders that feel right:** box select, double-click for all of a type, control groups, queued
   orders, rally points, attack-move.
4. **Determinism:** a test that plays 10 minutes twice and compares a fingerprint, as Tower's pins do.

## 10. Milestones

| # | Milestone | Done when |
|---|---|---|
| 0 | Repo and skeleton | The Tower toolchain runs: build, lint, test, verify, deploy of a blank page |
| 1 | Grey box | One map, workers gather Grain and Timber, a Palace and a barracks, two unit types fight, fog of war, 300 units hold 60 fps |
| 2 | Core loop | All four resources and ages, Ley Stones, walls, one faction's full roster, a Normal AI that can beat a beginner |
| 3 | Magic | The four schools, Wardens, spells and the queen's powers, with balance bots |
| 4 | Four factions | Amazons, Vikings, Samurai and Shinobi with art, queens and AI build orders |
| 5 | Polish and release | Sound and music, menus, settings, saves, skirmish setup, a tutorial, live on GitHub Pages |
| 6 | Later | The other six factions, a campaign per queen, multiplayer by lockstep |

## 11. Open questions

- **(open)** Each queen's name and character, one per faction.
- **(open)** Whether the factions get a story campaign, and which first.
- **(open)** How much Tower humour to carry over (its names and puns) against a straighter fantasy tone.
- **(open)** GitHub repository name and visibility, and whether it deploys to Pages from the start.
