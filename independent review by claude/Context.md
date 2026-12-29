# Context · reviews and findings of 29 December 2026

For information only. This file gathers what was found and decided on 29 December 2026 so that a person or an agent can catch up in one read. It changes nothing in the game and gives no instructions. The full item-by-item record is in [the review report](2026-12-29%20Slayer%20review%20report%20and%20owner%20decisions.md).

## 1. Where the project stands

- A public beta is live on GitHub Pages. Phases 1 to 4 of the consolidated plan are published and verified: consolidation, rival AI, Great Halls and both campaigns. Phase 5, the release checks, is about half done.
- The game has 20 courts, three battle types, harbours, aircraft, the Royal Library, encrypted private saves and two campaigns.
- About 366 source files and 139 test files. The last verified build passed 1,543 tests.
- Still open and needing a person or a device: human play sessions, laptop trackpad and battery trials, two-device save sync, listening checks, and credits and rights.
- Xbox and the IdeaPad trials were retired on main on 29 December.

## 2. Code review

Four parallel reviews read the source: game engine, security, graphics and performance, and interface. Type checking, lint and the production build passed. The full test suite was not run and no match was played.

### SWOT · code

| Strengths | Weaknesses |
|---|---|
| Strict TypeScript, no `any` in the engine, exact dependency pins, clean build | 24 fps in a forest battle with 300 troops; shadows redraw every frame |
| Save encryption uses standard browser cryptography throughout | The game starts on High quality and never steps down |
| No analytics, cookies or third-party requests; diagnostics stay on the device | Soldiers move in visible 20 Hz steps; only the queen is smoothed |
| No `innerHTML` or `eval`; URL parameters are allowlisted | Several unit-against-unit scans with no spatial index |
| Merged and instanced geometry, pooled troops, context-loss recovery | Very large files: two of about 2,000 lines, one 800-line function |
| Real buttons, labelled icons, live regions, captions | Shortcuts depend on keyboard layout |
| No hard-coded interface strings, no em dashes | Health bars are web-page elements moved every tick |

| Opportunities | Threats |
|---|---|
| Smoothing troop movement is the cheapest large visual gain | Audio rights are not cleared or credited |
| Automatic quality prompts and cheaper shadows widen hardware reach | The old-graphics fallback can break silently on a library upgrade |
| A match fingerprint and replay file give desync detection and a strong regression test | Publishing building blocks are pinned loosely |
| Loading campaign code on demand shrinks the skirmish download | Notes are far larger than the code; many agents and branches |

### Gaps against the project's own rules

| Rule or goal | Status |
|---|---|
| Engine pure and deterministic | Deterministic within one run. Not pure: shared globals, settings overwritten, interface writes state directly |
| Ready for lockstep multiplayer | Not met |
| Replays from seed and commands | Not built |
| zod validation | Not installed or used |
| Every tunable number in `src/data` | Mostly. About 25 strays in `battle.ts` |
| Every string in `src/i18n` | Met. Text is concatenated, so a second language would need a refactor |
| Determinism test | Exists but weak: one map, queen moves only |

### Main red flags

1. No timed autosave in skirmish. A crash loses the match.
2. Save failures are only reported in the pause menu.
3. Save files load almost unchecked and carry no version number.
4. The engine is not ready for multiplayer.
5. The court name 'Mexicunt Dynasty'.
6. Audio rights are not cleared. The owner accepts this risk for now.

Security found nothing critical or high.

## 3. Game design review

This is the design review written the same day by another session, reproduced from `docs/DESIGN_REVIEW-2026-12-29.md` on the branch `claude/trusting-dirac-lsyru8`. It did not play a full match.

A game designer's review of *Slayer… I Barely Know Her!* in two parts: gameplay and UX, then concept, story and content. Each part ends with a SWOT.

**In short.** The premise, the queen-reveal loop and the campaign writing are the strongest things here. The biggest risks are an unproven difficulty curve, breadth outrunning depth, and court names that break the project's own content rules.

### Basis and limits

- Read: [the design](../docs/DESIGN.md), [controls and menus](../docs/UX.md), [difficulty research](../docs/DIFFICULTY_RESEARCH.md), [balance notes](../docs/BALANCE.md), the [15 December](../docs/PLAYTEST-2026-12-15.md) and [28 December](../docs/PLAYTEST-COURTS-2026-12-28.md) playtest records, [the private playtest plan](../docs/BETA_TEST.md), [performance](../docs/PERFORMANCE.md), [release status](../docs/RELEASE_STATUS.md), both [campaign treatments](../campaigns/README.md) and [the Royal Library](../docs/DIALOGUE_BIBLE.md).
- Looked at: the menu, skirmish setup, opening HUD, Build panel and technology tree in a local build at 1280 × 720 (Amazons against Axiom, The Midnight Canopy, seed 2027, Medium).
- Not done: no full match was played for this review. Judgements on feel and pacing rest on the recorded playtests. The root scratch notes file is kept out of Git and was not available in this checkout.

### 1. Gameplay and UX

#### What works

- **The age-up is a reward, not a tax.** Tying each age to a queen reveal, a line and a new power gives the standard four-age structure an emotional beat most RTS games lack.
- **"Strategy over speed" is actually built.** Stand Ground by default, Shift queues, the idle-worker finder, multi-building orders and a 60-second queen recovery all forgive slow hands.
- **The Hall damage cap.** Limiting incoming damage to 48, 40 or 32 per second turns "lost in 20 seconds" into a window to respond. That is the right anti-snowball rule.
- **Information design.** The technology tree states the cost, the blocker and where to go. Command slots hold their position, so a parked pointer never hits the wrong button.
- **Three battle types.** Snatch Her Weave (crown capture) is a properly different, shorter mode.
- **The tutorial voice.** Mother "ribs the aristocracy, never the beginner", which is the right rule for onboarding.

#### What I think won't work

- **Difficulty is tuned against a script, not people.** The scripted player lost 66 of 72 games on Medium and 72 of 72 on Hard. The human records are one Medium loss with the Hall gone in about 20 seconds and one Hard win in 56 minutes. The eight-session human test is designed but not yet run.
- **Matches run long and the economy has no sink.** The pillar says 20 to 30 minutes. Logged games ran 30 to 56, and one ended its sample with more than 17,000 Grain unspent. The late game is slack rather than tense.
- **Twenty courts, mostly one stat each.** The brief says each court should "break a familiar rule". Japan does, with stealth and the Paper tower. Most others are a percentage: 20% larger farm loads, 30% faster mounted troops. In the rival trials, Motherboard and the Higher Jellies produced identical results in all 18 comparisons.
- **The design's best idea is not in the match.** Ley Stones as the only source of magic, so that the centre of the map matters, is still described as a proposal. The HUD opens with "Aether 30 +0/s" and nothing explains it.
- **Naming load.** Every building has a pun name and a real name ("Apple of my eye" above "Orchard"). Walls cost "Stone", which does not appear in the resource bar. "Next operation in 108s · 1920/1920" means nothing to a new player.
- **Court selection undersells the hook.** If the queen is everything, choosing her from a 20-row dropdown with one line of bonus text is the wrong first screen.
- **Performance.** Forest marches and large fights sit well under 60 FPS. A quiet scene measured about 30 FPS on High.

#### SWOT · gameplay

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

### 2. Concept, story and content

#### What works

- **The title and the invitation.** "Please bring your own crown", with every queen believing hers is the only copy, is a complete premise in three lines.
- **The comic contract.** "Old world noun, modern attitude" and "alerts lead with the fact, the joke follows" are real craft rules. The cadence recipes produce good lines.
- **Return to Sender.** The betrayal lands because it is built from kindness: the shoe under the baker's chair, the pigeon walking six inches into her sleeve. Letting the player pick the friend who betrays them is the smartest choice in the project.
- **Neighbourhood Takeover's hook.** "The first war in recorded history to have a swimwear round", and a hostess who is ineligible for her own prize.
- **The guardrails.** Reads attack choices and taste, never identity. That is the correct line.

#### What I think won't work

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

#### SWOT · concept and content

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

### What I would do first

1. Run the eight human sessions in [the private playtest plan](../docs/BETA_TEST.md) before changing anything else.
2. Give five courts a real rule-break and stop at five until they play differently.
3. Fix the four names above and audit the rest against the Royal Library's guardrails.
4. Add a late-game resource sink and aim matches back at 25 minutes.
5. Replace the court dropdown with a queen-select screen.

## 4. Where the two reviews meet

- **Same finding.** 'Mexicunt Dynasty'; 'Persianality Disorder'; frame rate.
- **Same thing, different risk.** Generated audio is a rights risk in the code review and a reputation risk in the design review.
- **Conflict.** The design review lists multiplayer groundwork as an opportunity. The code review found the engine is not ready. The owner confirmed multiplayer as a goal that needs a plan.
- **Correction.** The design review said Aether has no source. It does: hold a watchpost with three villagers or troops for six seconds, deliver ore for stone, then raise a shrine for +1 Aether a second. The gap is that the opening screen does not explain it.

## 5. Owner decisions

Of 70 findings: 47 Fix it, 9 Ignore, 1 Delete, 13 undecided.

- **Autosave is the most urgent fix.**
- **Multiplayer is a goal** for the next iterations and needs research and a plan.
- **Xbox is out.**
- **The crude, sassy tone stays.** The clean-names switch applies only when a player turns it on.
- **AI-generated voices and music are accepted** and may be part of the marketing.
- **Accessibility is parked and tracked**, not dropped.
- **Performance fixes must not lower visual quality.**
- **Names.** 'Mexicunt Dynasty' changes to a Maya or Yucatán pun. 'Joan of Arse' and 'The Mingin' Dynasty' stay, which needs a written exception to the content rule on sacred figures. 'Persianality Disorder' is undecided.

## 6. Beta testing

The owner will run more human testing and asked for exact steps. The project's plan is `docs/BETA_TEST.md`.

1. Find eight people: four who play strategy games and four who do not.
2. Book 30 to 60 minutes each, on their own laptop, from the public link.
3. Give every player the same court, map and seed.
4. Half start on Medium and then try Hard. The other half do the reverse.
5. Ask them to talk aloud. Do not help unless they are stuck for two minutes.
6. Record screen and voice with permission.
7. Ask afterwards: what confused you, when did you feel in danger, what did you want to do but could not, was it too easy or too hard, would you play again.
8. Have them pause, open Diagnostics and download the report.
9. Note first click, first building, time of first raid, win or loss, and match length.

Where to run it: the beta is already playable from the public GitHub Pages link with no account, which is enough for eight invited testers. No outside testing service was researched or chosen today.

Supporting ideas from the reviews: lead newcomers with Snatch Her Weave as a ten-minute first match, and treat scripted trial results as no guide to how difficulty feels to a person.

## 7. Plans recorded for later

- **Multiplayer.** Five phases: make the engine self-contained; make orders and state player-neutral; prove two machines agree with a fingerprint and replays; prototype a two-browser duel; make it playable. Connection and hosting options were not researched.
- **Match length.** Ideas: a finale building with a victory countdown, repeatable late upgrades, hired guest stars, a market, paid queen recovery, raids that escalate after 25 minutes.
- **Courts.** Later: give five courts a real rule change before touching the rest.
- **Slang.** Keep trend slang in loading headlines and banter, date-tag those lines, and refresh a few times a year.
- **Tests to build.** Replay matches twice and across three browser engines and compare fingerprints. Time one game tick at 100, 300, 600 and 1,000 units.

## 8. Limits

- No full match was played by either review.
- Suspected and not measured: slowdown past 300 units, rounding differences between browsers, motion that ignores the reduce-motion setting.
- Name candidates, file splits, late-game ideas, platform notes and the multiplayer phases are suggestions, not researched designs.
- The design review's claim that Stone is missing from the resource bar was not checked against the running game.
