# Slayer review report and owner decisions

29 December 2026 · Independent review by Claude, with the owner's decisions

Of the 70 findings from the code review and the design review, the owner marked 47 to fix, 9 to ignore and 1 to delete, and left 13 undecided. This report records each finding, the owner’s note and a recommendation, grouped by theme. It is a report only: nothing in the project was changed.

## Decisions at a glance

| Decision | Count | What it covers |
| --- | --- | --- |
| Fix it | 47 | Saving, performance, clarity, the multiplayer groundwork, code health |
| Ignore | 9 | Audio rights and AI voices, real-culture risk, most accessibility items, translation |
| Delete | 1 | Xbox as a target |
| Not decided | 13 | Mostly questions; each has an explanation and a recommendation below |

The owner’s notes set seven directions that shape everything else:

- **Autosave is the most urgent fix.** R3 is marked ‘important fix!!!!!’.
- **Multiplayer is a goal.** It needs research and a plan for the next iterations, and every multiplayer finding goes into that plan.
- **Xbox is out.** Controller support is no longer needed, and the Xbox-only code and notes can go.
- **The crude, sassy tone stays.** The clean-names switch applies only when a player turns it on, and the game is not to be marketed as anything else.
- **AI-generated voices and music are accepted** and may become part of the marketing.
- **Accessibility is parked, not dropped.** The items are tracked in one list for later.
- **Performance fixes must not lower visual quality.**

One finding was wrong and is corrected here: D4 said Aether had no source. The owner was right. Aether is earned by holding a watchpost and raising a shrine there.

## Saving and reliability

All five items are marked Fix it. R3 is the owner’s top priority.

| ID | Finding | Owner’s note | Recommendation |
| --- | --- | --- | --- |
| R3 | Skirmish has no timed autosave. It saves only at the start, when the tab is hidden and when the page closes (`src/game.ts:93-101, 973-977`). | Important fix. Find a way. | Write the existing checkpoint on a timer, for example every 60 seconds and after each age-up, and only while the match is running. The checkpoint code already exists, so this reuses it. Watch for a frame hitch on large matches when the save is written. |
| R4 | A failed save is only reported in the pause menu and Recovery (`src/menu.tsx:599`, `src/recovery.tsx:53`). | Wants a small, cute, camp spinning save icon, one for each nation. | Two parts. First, an in-game alert the moment a save fails, saying what to do. Second, the per-court save icon shown on every autosave. Twenty new icons fall under the project’s mandatory side-by-side visual review. |
| R5 | Save files load with six shallow checks, about 60 one-off patches for old saves and no version number (`src/match.ts:248-398`). The project rules name the zod validation library, but it is not installed. | None. | Add a version number to skirmish saves and validate the file on load, so a damaged save is refused with a message, not a crash. Keep the three legacy save fixtures passing. |
| U7 | No error screen when a menu or panel crashes. Global error handlers only log (`src/monitor.ts:78-83`). | Find any other similar things. | Add a catch-all error screen for the interface that offers Recovery. Similar gaps are listed below. |
| U8 | Two tabs share one ‘continue’ slot and the last save wins (`src/match.ts:58, 434-437`). | None. | Detect a second tab and warn, or lock the slot to the first tab. |

Other places where a failure is silent or unhandled, found in the same review:

- A damaged save can pass the load checks and then crash inside the match (R5).
- A skirmish in a hidden tab is not paused; it stops only because the browser stops drawing (`src/game.ts:973`).
- Starting a second match from the menu without a page reload may leak graphics memory (P10).
- Keyboard and resize handlers are assigned as single properties, so a second assignment would silently replace the first (`src/game.ts:784-812`).
- Skirmish saves do not tell ‘storage full’ apart from ‘storage unavailable’; campaign saves do (`src/storySave.ts:30`). This one is suspected, not confirmed.

Not checked: what the player sees when a music or voice file fails to download.

## Performance, graphics and loading

All eleven items are marked Fix it, with one condition from the owner: no loss of visual quality.

| ID | Finding | Owner’s note | Recommendation |
| --- | --- | --- | --- |
| P1 | 24 fps in a forest battle with 300 troops on a recent laptop. Up to 4.9 million triangles, and the 3072-pixel shadow map is redrawn every frame (`src/render/engine.ts:41`, `docs/PERFORMANCE.md`). | Fix without compromising quality. | Three changes that should not be visible: redraw shadows only when something moved or the camera changed; use simpler shapes for shadow casting only; reuse work between the main pass and the water reflection. Measure before and after on the same scenes in `docs/PERFORMANCE.md`. |
| P3 | Soldiers are drawn straight from the 20-times-a-second game state; only the queen is smoothed (`src/render/war.ts:706`, `src/game.ts:1135`). | No compromise on quality. | Blend each soldier’s position between the last two game ticks, as the queen already does. This raises quality and costs almost nothing. |
| P4 | The fallback for older graphics runs three.js 0.162 against the current scene through patches, and the type checker is told it is the current renderer (`src/render/legacy-renderer.ts:72-81`). | How can this be fixed? | Two routes. With Xbox removed, the cleaner one is to retire the fallback: every current desktop browser supports the newer graphics standard, and the fallback is a 468 kB download and a second copy of the library. First check how many players would lose access. The other route keeps it, with a typed adapter and an automated test on every build. |
| P5 | Several checks compare every unit with every other unit each tick, with no spatial index (`src/sim/battle.ts:1367-1402, 1606`; `src/sim/harbour.ts:78-112, 196-236`). | Get this tested to confirm the suspicion. | Time one game tick at 100, 300, 600 and 1,000 units with the existing fixed-tick harness. If the time roughly quadruples when units double, the suspicion holds and a grid index is the fix. At 20 ticks a second a tick has 50 ms at most. |
| P6 | Health bars are web-page elements repositioned every tick (`src/orders.tsx:1533`, `src/strategy.ts:860-955`). | None. | Draw them in the 3D scene or on one overlay canvas. Keep the current look. |
| P7 | Each music score is unpacked whole into memory, about 50 MB, and keeps playing in a hidden tab (`src/sound.ts:106-112`). | How is this fixed with the music still playing, all in the browser? | Yes, it stays in the browser. The browser can play a file as a stream and hold only a few seconds in memory. The risk is the loop point: the scores are checked for seamless loops, and streamed loops can leave a tiny gap. If a gap appears, keep the current method but release the previous track on change and pause when the tab is hidden. |
| P9 | Audio files have fixed names and there is no offline cache, so large scores are re-checked on GitHub Pages’ short cache. | Any other caching we should do? | GitHub Pages sets its own cache times and they cannot be changed. Options: store audio in the browser’s own cache after first play; add a service worker so the whole game works offline; preload the next score quietly. Longer cache times would need a different host. |
| P10 | Graphics memory is mostly freed by reloading the page. 36 release calls against about 160 creation sites (`src/entry.tsx:35`, `src/render/engine.ts:102`). | None. | Release scene resources when a match ends, or keep forcing a reload between matches and document it. |
| P11 | Each unit finds its own route by a simple search, and diagonal steps cost the same as straight ones. The design document names a shared ‘flow field’ method (`src/sim/terrain.ts:495`). | Fix, I suppose. | In plain terms: every soldier asks for directions separately, when one shared map of directions per destination would serve the whole army. Change it only if the P5 test shows route-finding is a real cost. Otherwise correct the design document to match the code. |
| P12 | Small throwaway allocations every frame, and the screen is rebuilt on every resize event (`src/render/craft.ts:5`, `src/game.ts:784`). | None. | Minor. Fold into the P1 work. |
| P13 | Phones and tablets load the full game on High with keyboard controls. | Wants a sassy message telling the player to use a PC. | Show a notice on touch-only devices before loading. A line in the house style: ‘Ghurrrl, put that brick down. This one needs a proper computer, a keyboard and a mouse.’ The final wording belongs in `src/i18n/`. |

## Names, clarity and controls

All six items are marked Fix it.

| ID | Finding | Owner’s note | Recommendation |
| --- | --- | --- | --- |
| R2 | The court name ‘Mexicunt Dynasty’ (`src/i18n/civilisations/mexicana.ts:11-12`). | Fix it. Keep it crude, but not Mexico. Asks for puns on Maya or Yucatán. | Candidates are listed below. Only the displayed name needs to change; the internal court id can stay. |
| R11 | The ‘Clean building names’ switch does not cover court names or loading headlines (`src/i18n/saga.ts:27`, `src/loading.tsx`). | Only if the player toggles it. This is a game for sassy, crude people and should not be marketed otherwise. | Keep crude names as the default. Extend the switch so that, when a player turns it on, court names and loading headlines are covered too. That needs a clean alternative for each crude court name and headline. |
| D4 | The design review said Aether has no source and the screen shows ‘Aether 30 +0/s’ unexplained. | Isn’t this earned by capturing the village hut things? If not clear, make it clear. | The owner is right. Hold a watchpost with three villagers or troops for six seconds, deliver ore for stone, then raise a shrine for +1 Aether a second (`src/i18n/dynasty.ts:15`). Egypt’s obelisks also give 0.35 a second. The real gap is that the opening screen does not say so. Add a hint on the Aether counter while income is zero, and a tutorial beat. |
| D5 | Every building has a pun name and a real name; walls cost ‘Stone’, which the design review says is not on the resource bar; ‘Next operation in 108s’ is unexplained. | Fix these. Resources must be consistent, especially stone, ore and gold. Run a check across all elements for consistency. | The code has three gathered resources (grain, timber, ore) and four other currencies (gold, stone, Aether, Favour) (`src/data/settlement.ts:4`, `src/sim/accounts.ts:3`). Ore is turned into gold and stone at the mine. Show every currency a cost can ask for, and explain the raid timer. A full consistency sweep is described below. |
| U1 | Shortcuts depend on keyboard layout. WASD cannot be rebound, number-key groups fail on French-style layouts, and Ctrl plus a digit collides with browser tab switching (`src/game.ts:804-826`, `src/bindings.ts:9-11`). | None. | Read keys by physical position, and make camera and group keys rebindable. |
| D14 | Idea: lead with Snatch Her Weave (crown capture) as a ten-minute way in. | Loves this. | Make it the suggested first match and feature it in the menu. The default battle type today is Strike a Pose. |

### Name candidates for R2

These are suggestions for the owner to choose from, not decisions.

- The Mayan’t Even Dynasty
- The Yucatan’t Even Dynasty
- The Maya Culpa Dynasty
- The Mayahem Dynasty
- The Yucat-hun Dynasty

One caution: the Maya are a living people, not only an ancient one, so a pun on the name carries some of the same risk as a pun on a nationality. The candidates above joke about attitude and attach no insult to the people, which is the line the project’s own writing rules draw.

### Consistency sweep for D5

The owner asked for something to run across every element. A script can check each court and report:

- every cost names only currencies that the resource bar shows;
- every building, unit and ship has both a themed name and a plain name, and a clean alternative where the themed one is crude;
- every number on screen has a label or a tooltip;
- the same thing is called the same word everywhere, for example ore, stone and gold.

The project already has a per-court check that runs before each build (`tools/civilisation.ts`), which is the natural home for it.

## Gameplay plans

All four items are marked Fix it, and each note asks for a plan more than a code change.

### D1 · Human testing

**Finding.** Difficulty is tuned against a scripted player, which lost 66 of 72 games on Medium and all 72 on Hard. The eight human sessions are designed but not run.

**Owner’s note.** Will find a way to do more human testing. Needs a plan and to be told exactly what to do.

**What to do.** The project’s own plan is in `docs/BETA_TEST.md`. In short:

1. Find eight people: four who play strategy games and four who do not. Friends are fine.
2. Book 30 to 60 minutes each. They play on their own laptop from the public link.
3. Give every player the same court, map and seed. The fixed links are in `docs/BETA_TEST.md`.
4. Half start on Medium and then try Hard; the other half do the reverse.
5. Ask them to talk aloud while they play. Do not help unless they are stuck for two minutes.
6. Record the screen and voice, with their permission.
7. Afterwards ask five questions: what confused you, when did you feel in danger, what did you want to do but could not, was it too easy or too hard, would you play again.
8. Have them pause, open Diagnostics and download the report, then send it to you.
9. Note for each session: first click, first thing they built, when the first raid hit, win or loss, match length.

Keep the recordings and notes private, as the release notes already require.

### D2 · Match length and late-game spending

**Finding.** Matches ran 30 to 56 minutes against a goal of 20 to 30. One ended with more than 17,000 Grain unspent.

**Owner’s note.** Come up with things.

**Ideas to choose from.**

- **A finale building.** A very expensive Legend-age project that starts a visible countdown to victory unless the rival destroys it.
- **Repeatable upgrades.** Late Library studies that can be bought again and again at a rising price.
- **Guest stars.** One-off hired units paid for in Grain that leave after a few minutes.
- **A market.** Swap surplus Grain for ore or timber at a rate that worsens with each trade.
- **Faster queen recovery for a fee.**
- **Escalating raids.** After 25 minutes, raids grow each wave, so a stalemate cannot last.

The finale building and escalating raids shorten matches; the others only give surplus a use.

### D3 · Twenty courts that play alike

**Finding.** Most courts differ by one number. Motherboard and the Higher Jellies gave identical results in all 18 rival comparisons.

**Owner’s note.** Suggest a plan for a later stage. Should I be concerned right now?

**Answer.** Not for the beta. Nothing is broken, and new players will not notice in a first match. It matters later for replay value and for any claim of ‘20 different courts’.

**Plan for later.** Pick five courts and give each one rule that changes how it plays, as Japan’s stealth already does. Test those five against each other. Extend to the rest only when they feel different in play.

### D11 · Slang that dates

**Finding.** The Gen Alpha slang will age within a year.

**Owner’s note.** Needs a plan for the game to update as slang evolves.

**Plan.**

- All text already lives in `src/i18n/`, so lines can change without touching game code.
- Keep trend slang in the lines that are cheapest to replace: loading headlines and banter. Keep each queen’s core lines timeless.
- Tag every slang line with the date it was written, so a script can list lines older than a chosen age.
- Run a refresh a few times a year: review the list, rewrite, and regenerate only the affected recordings.
- Because voices are generated, re-recording is quick. The project rule still applies: only approved recordings ship, each with its manuscript ID.

## Multiplayer plan

The owner confirmed multiplayer as a goal for the next iterations (D15) and asked for research and a plan, with every multiplayer finding added to it. Eight findings belong here.

| ID | Finding | Owner’s note | Where it sits in the plan |
| --- | --- | --- | --- |
| D15 | The design review counts multiplayer as an opportunity; the code review found the engine is not ready. | Love it. Research and develop a plan. | This section. |
| R6 | Map data sits in shared global values, and building a map overwrites the game’s settings (`src/sim/terrain.ts:43-55, 106-120, 370`). | Add to the multiplayer plan. | Phase 1 |
| R9 | Menus and the tutorial change game state directly (`src/game.ts:268, 410, 529, 765`; `src/match.ts:418`; `src/stories.tsx:138-139`). | Does not understand it. Fix or add to the plan. | Phase 1. Explained below. |
| R7 | Orders do not record who gave them or when, and the state assumes ‘you against the rival’ (`src/sim/harbour.ts:25-35`). | None. | Phase 2 |
| R8 | No match fingerprint and no replay recording. | None. | Phase 3 |
| C3 | The ‘same result every time’ test covers one map and queen moves only (`tests/sim.test.ts:17-37`). | Create a testing method. | Phase 3 |
| C4 | `x ** 2` and one `Math.hypot` may round differently between browsers (`src/sim/terrain.ts:34`, `src/sim/realm.ts:722`). | Create a testing method to check the suspicion. | Phase 3 |
| C5 | About 35 of 53 ‘nearest first’ sorts have no tie-breaker (`src/sim/battle.ts:1214, 1737`; `src/sim/rival.ts:211`). | Make a note if important. | Phase 3. Not important for single-player; it matters once two machines must agree. |

**R9 in plain terms.** In multiplayer, each player’s computer runs the same match and must reach the same result. That only works if every change to the match arrives as an order that both computers receive. Today some screens reach in and change the match directly. On one computer nobody notices. With two, they would drift apart.

### Phases

1. **Make the engine self-contained.** Move map data into the match state (R6). Send every interface change through an order (R9). The single-player game should behave exactly as before.
2. **Make orders and state player-neutral.** Stamp each order with a player and a tick (R7). Replace ‘you’ and ‘the rival’ with a list of players, each with their own view of the map. This is the largest piece.
3. **Prove both machines agree.** Add a fingerprint of the match state and a replay file of seed plus orders (R8). Build the tests below (C3, C4). Add tie-breakers to sorts (C5).
4. **Prototype the connection.** Two browsers, one duel. Orders are exchanged with a short delay, and fingerprints are compared every few seconds.
5. **Make it playable.** Lobby, invitations, pause, reconnect, and what happens when a player leaves.

Phases 1 to 3 also benefit single-player: they give replays, better bug reports and a far stronger regression test.

### Test methods the owner asked for

- **C3, same result every time.** Record full matches with combat and an active rival, on at least three maps and several courts, as seed plus orders. Play each twice in separate processes and compare a fingerprint of the state every 100 ticks. Add a third run that saves and reloads halfway.
- **C4, same result in every browser.** Play the same recorded matches in Chrome, Firefox and Safari’s engine with the browser test tool the project already uses, and compare the fingerprints. Any difference confirms the suspicion and points to the tick where it starts.

### Research still needed

This report did not research connection options. Open questions:

- **Hosting.** The game is a static site with no server. Connecting two players needs at least a small matchmaking service.
- **Security policy.** The game currently allows connections only to its own address (`vite.config.ts:11`). Multiplayer would need that widened.
- **Scope.** A two-player duel first, or teams and free-for-all from the start.
- **Accounts.** Whether players need identities. See `docs/HOSTED_ACCOUNT_PROPOSAL.md`.

## Code health, process and security

All ten items are marked Fix it. The owner’s note on C1 applies to the whole section: one AI will do the work, so this report gives the detail and leaves the method to it.

| ID | Finding | Owner’s note | Recommendation |
| --- | --- | --- | --- |
| C1 | A few very large files and functions. Detail below. | Report only; give all the details so the AI handling it can decide. | Split along the seams listed below, one file at a time, with tests passing after each. |
| C2 | 23 campaign scripts (`src/sim/story*.ts`) sit in the game-engine folder beside the core rules. | None. | Move them to their own folder and pull shared chapter logic into one place. |
| C10 | The campaign control panel (`src/storyOrders.tsx`) reuses nothing from the skirmish one (`src/orders.tsx`). | If need be, or if it makes things better. | Worth doing with C1: both files are being split anyway, and shared pieces mean a fix lands in both. |
| C11 | Vikings and Egypt are defined in `src/data/dynasty.ts:82-123`, not with the other 18 courts in `src/data/civilisations/`. | Consolidate. Likely because they were the first nations. | Move both into the standard court files, following `docs/CIVILISATION_TEMPLATE.md`. Old saves use the ids ‘fjord’ and ‘horizon’, so the ids must not change. |
| O1 | The notes are 135 MB against 6 MB of code, and campaign evidence is another 104 MB. Before the merge there were 20 branches and 17 working copies. | Find a way to optimise and clean up. | Detail below. |
| S1 | The publishing workflow pins its building blocks by version tag, not exact fingerprint, and nothing watches for library updates (`.github/workflows/pages.yml:19, 22, 27, 41`). | If you need to. | Small and safe: pin each by fingerprint and switch on automatic update alerts. |
| S3 | Ordinary saves, profiles and up to ten play logs sit unencrypted in the browser (`src/telemetry.ts:21, 123`). | Needs a better way to handle player data later, at the next level. | No change for the beta. Design it together with accounts; see `docs/HOSTED_ACCOUNT_PROPOSAL.md`. |
| S4 | The publishing workflow is still named ‘Publish Ravenfjord’ (`.github/workflows/pages.yml:1`). | Come up with a cute name in the house style. | Candidates: ‘Publish… I Barely Know Her!’, ‘Ship It, Henny’, ‘Serve It Live’, ‘Slay and Deploy’. |
| S5 | A sync service could put back an older copy of an encrypted save, and the game would accept it (`src/vault/drive.ts`). | None. | Remember the last revision number seen on each device and warn when a file is older. |
| S7 | The offline launcher always uses port 49287 (`tools/offline.py`). | None. | Try the fixed port first, then fall back to a free one. |

### C1 in detail

| File | Size | Natural split |
| --- | --- | --- |
| `src/sim/battle.ts` | 2,092 lines; `combat()` alone runs from about line 1634 to 2028 | Targeting, movement and spacing, damage, sieges |
| `src/sim/realm.ts` | 2,037 lines | Towns, capture and ownership, income |
| `src/sim/storyRecords.ts` | 1,794 lines | One file per campaign, plus shared save checks |
| `src/storyOrders.tsx` | 1,253 lines; `extra()` runs from line 155 to 951 | One component per chapter panel |
| `src/orders.tsx` | 1,563 lines; `Orders()` runs from line 1187 to 1512 | Build panel, selection panel, health bars |
| `src/game.ts` | 1,404 lines | Input, main loop, camera |
| `src/render/fittings.ts`, `storyPageant.ts`, `flight.ts` | 1,734, 1,729 and 1,391 lines | By court or by scene |

The risk is not size itself. With several AI agents editing, two changes to the same 2,000-line file collide, and a reviewer cannot hold an 800-line function in view.

### O1 in detail

- **Move evidence out of the main repository.** Screenshots, trial tables and campaign evidence make up most of the 240 MB. A separate repository or release attachments would keep clones small.
- **One status page.** `PROGRESS.md`, `RELEASE_STATUS.md`, `CONSOLIDATED_PLAN.md`, `PUBLIC_HANDOFF.md` and `INTEGRATION.md` overlap. Keep one live tracker and archive the rest by date.
- **Archive dated playtest notes** into one folder.
- **Retire merged branches** after tagging them, and remove working copies that no longer exist on disk.
- **A limit to note.** Files already committed stay in the history. The project forbids rewriting history, so this stops growth; it does not shrink what is there.

## Undecided items

Thirteen items have no decision. Most notes ask what the finding means or whether it needs fixing. Each row answers that and gives a recommendation; the decision stays with the owner.

| ID | Finding | Owner’s note | Explanation | Recommendation |
| --- | --- | --- | --- | --- |
| D7 | Four names break the project’s content rules. | Keep ‘Joan of Arse’ and ‘The Mingin’ Dynasty’. Unsure about ‘Persianality Disorder’. Fix ‘Mexicunt’. | ‘Mexicunt’ is handled under R2. ‘Joan of Arse’: Joan of Arc is a saint, and the project rules say no figures sacred to a living religion, so keeping her means writing an exception into the rules. ‘Mingin’’ joins British slang for foul to a Chinese dynasty; the owner reads it as not a culture insult. ‘Persianality Disorder’ jokes on a mental-health term and a nationality together. | Keep the two the owner chose and record the exception in the rules, so later agents do not ‘fix’ them. ‘Persianality Disorder’ stays open. |
| P2 | The game starts on High quality and never lowers it. | Does this need a fix? Surely the user can decide. | The player can decide, in Options. The concern is the first minute: someone on a modest laptop sees a slow game and may leave before finding the setting. | A light fix that keeps the choice with the player: when the game runs slowly for several seconds, offer ‘Running slow? Switch to Medium’. Never change it silently. |
| P8 | Campaign code is bundled with the main game. | Does this really need fixing? | No. It costs skirmish players some extra download once. The film and one campaign bundle already load separately. | Ignore for now. |
| D6 | You choose your court from a 20-row dropdown. | Don’t know what you mean. | When starting a match, the court is picked from a plain drop-down list with one line of text each. The design review suggests a gallery where you see each queen and click her portrait, as a fighting game does. | Later. A good fit for the idea that the queen is everything, but new art and screen work. |
| D8 | The campaigns and the court names have different tones. | Hasn’t played the campaigns. Keep as a note and explain. | Campaign writing is dry and warm, for example ‘the first war in recorded history to have a swimwear round’. Court names are blunt, for example ‘Mexicunt Dynasty’. The reviewer found the campaign voice stronger. | Note only. Revisit after the owner has played both campaigns. |
| D12 | Neighbourhood Takeover switches between three leads. | Hasn’t played it. | The player controls Shah, then Sari, then a neighbour, so no single queen is ‘yours’ as in skirmish. | Note only. Judge it after playing. |
| D13 | Default names limit where the game can be sold, advertised or streamed. | Cool. What platforms? | Detail below. | Note for the marketing plan. No change to the game. |
| S2 | The game page can be embedded inside another website. | Keep note; later changes will affect this. | Today it is harmless. It matters in two opposite ways later: some game portals show games inside their own page, which needs embedding allowed; a login or payment screen would need it blocked. | Note. Decide when the host or accounts change. |
| C6 | About 25 balance numbers sit in the engine, not the settings folder (`src/sim/battle.ts:993, 1603, 1618-1620`). | Fix if needed or ignore. | The project rule is that every tunable number lives in one folder, so balance changes never touch engine code. These slipped through. | Fix, low priority. Easy to do while splitting `battle.ts` (C1). |
| C7 | About 270 places tell the type checker ‘trust me, this exists’. | Fix if needed or ignore. | Each is a small skipped safety check. They are common in game code and none is a known bug. | Ignore. Do not add more. |
| C8 | 15 engine files have no test of their own. | Fix if needed or ignore. | They are exercised indirectly when whole matches are tested. The largest is `storyEncounters.ts` at 1,010 lines. | Fix alongside the stronger replay test (C3), which will cover most of them. |
| C9 | The code formatter is installed but not enforced. | Fix if needed or ignore. | Different agents format code differently, so changes look bigger than they are. | Fix once, at a quiet moment with no other branches open, because it touches almost every file. |
| S6 | A personal Gmail address is the author on all 77 visible commits. | Can we fix this? It is my address. | Future commits: yes. GitHub offers a private ‘noreply’ address and a setting to block pushes that expose the real one. Past commits: only by rewriting the history, which the project rules forbid, and copies would remain in any existing clone. | Switch to the private address for new commits. Leave the history. This matters only if the repository is public; that was not checked. |

### D13 in detail

These are general expectations, not checked against each platform’s current policy. Confirm before relying on them.

- **Game stores for PC**, such as Steam and itch.io, generally accept strong language when the game is labelled as mature.
- **Console and mobile app stores** are stricter about profanity in the title, store text and screenshots, and require an age rating.
- **Advertising platforms**, such as Google and Meta, commonly reject profanity in ad text and images.
- **Streaming and video sites** let creators show mature games, but profanity in a stream title or video thumbnail can limit reach or advertising income.

The practical result: the game can keep its names. Store pages, adverts and trailer thumbnails may need the clean alternatives, which is another reason to extend the clean-names switch (R11).

## Ignored, removed and kept for later

### Removed: Xbox

| ID | Finding | Owner’s note | What follows |
| --- | --- | --- | --- |
| U2 | No controller or touch support, yet Xbox is a named target. | We are taking Xbox out. | Controller support is not needed. Xbox-specific pieces that can now be retired: the Xbox graphics mode in Options, the `?x`, `?x1` and `?w1` test links, `tests/xbox-render.spec.ts`, `docs/XBOX_EDGE_HANDOVER.md`, and the open Xbox items in `docs/BETA_TEST.md`, `docs/PROGRESS.md` and `docs/RELEASE_STATUS.md`. It also strengthens the case for retiring the old-graphics fallback (P4). |

### Ignored, with a watch note

| ID | Finding | Owner’s note | Kept on record |
| --- | --- | --- | --- |
| R1 | Music and voices have no cleared rights or credits. | Not a big concern. Note it for checking later. Generated audio can be replaced if needed. | Check the licence terms of each audio tool before any paid release or wider promotion. The release notes already list rights as outstanding. |
| D10 | 1,350 generated voice recordings for drag queens. | Add the AI-ness of it all to the marketing plan. | Marketing angle, not a defect. |
| D9 | Seventeen real cultures in drag is the riskiest content. | The humour is light and more camp than insulting. | No change. Linked to the name decisions in D7 and R10. |
| R10 | Other names: ‘Persianality Disorder’, ‘The Haute Crusaders’, ‘Anita Igloo’, ‘The Longhousewives’, ‘Whore-Oh-Whore’, the ‘Bitch’ headlines. | Ignore the ones we haven’t discussed. | All stay, except ‘Persianality Disorder’, which is still open under D7. |
| U9 | Text is stitched together in code, with no translation layer. | May want to translate, but the audio and puns would all need redoing; it doesn’t feel workable. | No change. The puns and recordings, not the code, are the real barrier to translation. |

### Accessibility list for later

The owner parked accessibility for now and asked for it to be tracked. Seven items, three marked Fix it for later and four marked Ignore for now.

| ID | Finding | Owner’s note | How it could be fixed |
| --- | --- | --- | --- |
| U3 | Units can only be selected and ordered with a mouse or trackpad (`src/game.ts:465-499`). | How would that be fixed? | A keyboard cursor on the map: arrow keys move it, one key selects, another gives the order. Idle-worker and select-all-army keys cover the common cases. |
| U4 | Options lack colour-blind choices, separate effects volume, a captions switch, screen scale and skirmish game speed (`src/menu.tsx:90-160`). | See what you can do. | Each is an independent setting. Game speed already exists in the campaign and could be reused; it also helps match length (D2). |
| U5 | Panels shrink on narrow windows, which fights browser zoom; many labels are 10 to 13 px (`src/style.css:469-520`). | See what you can do. | A screen-scale setting (U4) would solve most of it. |
| U6 | The Royal Court panel does not take keyboard focus (`src/court.tsx:414-420`). | Track it. | Use the same dialog pattern as the other eight dialogs, which already handle focus. |
| U10 | Health is shown by colour only (`src/orders.tsx:1533-1543`). | Add to accessibility fixes for later. | Add a shape or pattern. Best done with the health-bar rework (P6). |
| U11 | Dark look only, no high-contrast version (`src/menu.css:134`). | Add to accessibility fixes for later. | A high-contrast theme that follows the system setting. |
| U12 | Camera swoops and hit flashes may ignore the reduce-motion setting. Suspected, not confirmed. | Add to accessibility fixes for later. | Confirm first, then apply the same check the intro and films already use. |

## Basis and limits

- **Sources.** The code review read the game’s source on 29 December 2026 through four parallel reviews: game engine, security, graphics and performance, and interface. The design review is `docs/DESIGN_REVIEW-2026-12-29.md` on the branch `claude/trusting-dirac-lsyru8`. The decisions and notes are the owner’s, as entered on the decision page.
- **Checked by running.** Type check, lint and production build all pass. The full test suite was not run for the review.
- **Not played.** Neither review played a full match. Points about feel and pacing rest on the recorded playtests.
- **Suspected, not measured.** P5 (slowdown past 300 units), C4 (rounding between browsers) and U12 (reduce motion). Each has a test described above.
- **Corrected.** D4 was wrong about Aether having no source. The design review’s claim that Stone is missing from the resource bar was not checked against the running game.
- **Suggestions, not designs.** File splits, name candidates, late-game ideas and the multiplayer phases are starting points. The platform notes in D13 are general knowledge and were not checked against current policies.
- **Private details.** One of the owner’s notes on D7 included a personal remark; it is left out of this report.
- **No changes made.** This report changed nothing in the project.
