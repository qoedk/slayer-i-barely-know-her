# Design review · 29 December 2026

A game designer's review of *Slayer… I Barely Know Her!* in two parts: gameplay and UX, then concept, story and content. Each part ends with a SWOT.

**In short.** The premise, the queen-reveal loop and the campaign writing are the strongest things here. The biggest risks are an unproven difficulty curve, breadth outrunning depth, and court names that break the project's own content rules.

## Basis and limits

- Read: [the design](DESIGN.md), [controls and menus](UX.md), [difficulty research](DIFFICULTY_RESEARCH.md), [balance notes](BALANCE.md), the [15 December](PLAYTEST-2026-12-15.md) and [28 December](PLAYTEST-COURTS-2026-12-28.md) playtest records, [the private playtest plan](BETA_TEST.md), [performance](PERFORMANCE.md), [release status](RELEASE_STATUS.md), both [campaign treatments](../campaigns/README.md) and [the Royal Library](DIALOGUE_BIBLE.md).
- Looked at: the menu, skirmish setup, opening HUD, Build panel and technology tree in a local build at 1280 × 720 (Amazons against Axiom, The Midnight Canopy, seed 2027, Medium).
- Not done: no full match was played for this review. Judgements on feel and pacing rest on the recorded playtests. The root scratch notes file is kept out of Git and was not available in this checkout.

## 1. Gameplay and UX

### What works

- **The age-up is a reward, not a tax.** Tying each age to a queen reveal, a line and a new power gives the standard four-age structure an emotional beat most RTS games lack.
- **"Strategy over speed" is actually built.** Stand Ground by default, Shift queues, the idle-worker finder, multi-building orders and a 60-second queen recovery all forgive slow hands.
- **The Hall damage cap.** Limiting incoming damage to 48, 40 or 32 per second turns "lost in 20 seconds" into a window to respond. That is the right anti-snowball rule.
- **Information design.** The technology tree states the cost, the blocker and where to go. Command slots hold their position, so a parked pointer never hits the wrong button.
- **Three battle types.** Snatch Her Weave (crown capture) is a properly different, shorter mode.
- **The tutorial voice.** Mother "ribs the aristocracy, never the beginner", which is the right rule for onboarding.

### What I think won't work

- **Difficulty is tuned against a script, not people.** The scripted player lost 66 of 72 games on Medium and 72 of 72 on Hard. The human records are one Medium loss with the Hall gone in about 20 seconds and one Hard win in 56 minutes. The eight-session human test is designed but not yet run.
- **Matches run long and the economy has no sink.** The pillar says 20 to 30 minutes. Logged games ran 30 to 56, and one ended its sample with more than 17,000 Grain unspent. The late game is slack rather than tense.
- **Twenty courts, mostly one stat each.** The brief says each court should "break a familiar rule". Japan does, with stealth and the Paper tower. Most others are a percentage: 20% larger farm loads, 30% faster mounted troops. In the rival trials, Motherboard and the Higher Jellies produced identical results in all 18 comparisons.
- **The design's best idea is not in the match.** Ley Stones as the only source of magic, so that the centre of the map matters, is still described as a proposal. The HUD opens with "Aether 30 +0/s" and nothing explains it.
- **Naming load.** Every building has a pun name and a real name ("Apple of my eye" above "Orchard"). Walls cost "Stone", which does not appear in the resource bar. "Next operation in 108s · 1920/1920" means nothing to a new player.
- **Court selection undersells the hook.** If the queen is everything, choosing her from a 20-row dropdown with one line of bonus text is the wrong first screen.
- **Performance.** Forest marches and large fights sit well under 60 FPS. A quiet scene measured about 30 FPS on High.

### SWOT · gameplay

| Strengths | Weaknesses |
|---|---|
| Queen reveal as the reward for each age | No human difficulty data |
| Forgiving controls and a readable technology tree | Long matches and runaway stockpiles |
| Hall damage cap and queen recovery | Shallow differences between courts |
| Three battle types on a deterministic simulation | Jargon and unexplained HUD numbers |

| Opportunities | Threats |
|---|---|
| An underserved casual and queer RTS audience | Veterans find it shallow while newcomers find it hard |
| Crown mode as a ten-minute way in | Scope (60 flyers, fleets, vaults) keeps outrunning tuning |
| Lockstep groundwork for multiplayer | Browser performance on ordinary laptops |

## 2. Concept, story and content

### What works

- **The title and the invitation.** "Please bring your own crown", with every queen believing hers is the only copy, is a complete premise in three lines.
- **The comic contract.** "Old world noun, modern attitude" and "alerts lead with the fact, the joke follows" are real craft rules. The cadence recipes produce good lines.
- **Return to Sender.** The betrayal lands because it is built from kindness: the shoe under the baker's chair, the pigeon walking six inches into her sleeve. Letting the player pick the friend who betrays them is the smartest choice in the project.
- **Neighbourhood Takeover's hook.** "The first war in recorded history to have a swimwear round", and a hostess who is ineligible for her own prize.
- **The guardrails.** Reads attack choices and taste, never identity. That is the correct line.

### What I think won't work

- **Some names break the project's own rules.**
  - "Joan of Arse" plays on a canonised saint, against "no figures sacred to a living religion".
  - "Persianality Disorder" uses a mental-health term as a joke, which the Royal Library retires.
  - "The Mingin' Dynasty" and "Mexicunt Dynasty" attach an insult to a real culture, so the read lands on the culture rather than the queen.
- **Two registers.** The campaigns are dry, warm British camp. The court names are blunt and crude. The campaigns are the better game.
- **Seventeen real cultures in drag is the highest-risk content.** The three invented courts (the Dandy Lions, the Higher Jellies and the Motherboard) are the most original and carry none of that risk.
- **Synthetic voices for drag queens.** The audience this game courts cares about performers. 1,350 generated recordings are a reputational risk, and they are costly to refresh when slang dates.
- **Slang shelf life.** The Gen Alpha material will age within a year.
- **Takeover dilutes the queen.** Rotating between Shah, Sari and a neighbour works against "the queen is everything". The player owns nobody.
- **Storefronts and streaming.** The clean-names option helps, but the default names limit where the game can be sold, advertised or streamed.

### SWOT · concept and content

| Strengths | Weaknesses |
|---|---|
| An instantly memorable premise | Names that break the content rules |
| Campaign writing with real feeling | Crude and literary registers clash |
| Clear, principled guardrails | Exposure to real-culture caricature |
| Mother as the tutorial host | Slang dates fast |

| Opportunities | Threats |
|---|---|
| Cast real drag performers | Backlash over generated voices |
| Lead the marketing with the campaign tone | Platform and age-rating limits |
| Make the fantasy courts the flagship | Humour read as punching at cultures |

## What I would do first

1. Run the eight human sessions in [the private playtest plan](BETA_TEST.md) before changing anything else.
2. Give five courts a real rule-break and stop at five until they play differently.
3. Fix the four names above and audit the rest against the Royal Library's guardrails.
4. Add a late-game resource sink and aim matches back at 25 minutes.
5. Replace the court dropdown with a queen-select screen.
