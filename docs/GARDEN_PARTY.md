# The Garden Party

Production proposal · 17 December 2026 · [Development roadmap](ROADMAP.md)

**Make one complete, lavish single-player RTS about three women who each believe they are hosting the same party.** Let players experience the scandal three ways. By the time they discover who owns the neighbourhood, they should have helped her buy it.

## What players get

| Edition | Contents | Purpose |
| --- | --- | --- |
| Internal playable chapter | Mission 2 from invitation to results, including checkpoint, rival AI and one finished garden district | Decide what every mission should look, sound and feel like |
| Free browser demo | Missions 1 and 2, all three leads in skirmish on two maps, saves and a clear way to continue | A satisfying evening with a mystery left to solve |
| Small premium PC game | All nine missions, three playable courts, three polished maps, skirmishes, guided first play, difficulty settings, chapter replay, saves, credits and a complete ending | A finished first release with no dependency on future episodes |
| Existing sandbox | Keep all 17 courts and nine maps intact for development, regression and existing players | Extend the premium roster only as each court meets the same standard |

This is a proposed packaging decision. Keep existing browser access and saves working. Explain the paid value through the exclusive campaign, presentation and desktop experience. Test willingness to pay before settling price or changing public availability. Start with a €14.99 price test. No new courts, online multiplayer, branching campaign tree or compulsory progression grind in this production cycle.

## The story

Shah Nuff commissions a garden party for thirteen guests. Sari Not Sorry arrives with elephants and documentary proof that Shah is her decorator. Shah has been seated at the children's table. Both invitations carry a perfectly convincing seal. While the hosts argue, Autumn Attitude is quietly taking possession of the roads, storehouses and every property overlooking the party.

**The adaptation.** Shah planned the party. Autumn sent both versions of the invitation. Her motive is a clause on the back of the seating plan. Whoever controls the neighbourhood gets to appoint the hostess. Sari wants the palace, Shah wants her name restored and Autumn wants the deed. The original guest list can be represented by place cards and background reactions. Only the three leads need full production.

Use the local 210-second film as source material. Keep the dinner interruption, corrected guest list, elephant entrance, missing crown, keys, signature and twelve-second ending. Cut a short public version that stops before the signature. Save the full reveal for mission 7. The film's staged battles are storyboards for playable events. The original 47-cue cut is still under review.

## Nine missions, one evening in three acts

Target 165–225 minutes of first-clear play, excluding retries and skirmishes. Each act opens with enough of a working settlement to avoid repeating the tutorial. Each mission has one compulsory goal visible at a time, an optional feat and a restartable checkpoint before the decisive encounter. Lose your last required hall or the stated protected objective and retry. A fallen queen recovers normally.

| Chapter | Player and place | What the player does | Optional feat and story consequence |
| --- | --- | --- | --- |
| 1 · The Children's Table | Shah · Rosewater · 10–15 min | Gather timber, repair the garden gate, then keep the kitchen standing through two announced disturbances. The second arrives only once the player has trained guards. | Save both flower beds. A scribe changes the seating plan while everyone watches the gate. |
| 2 · Plus Twenty-Two | Shah · Rosewater · 15–20 min | Scout two entrances and hold the jewel room until the last elephant escort withdraws or falls. Sari can change approach when she sees a blocked lane. | Keep the fountain running. The stolen guest list names Sari as hostess. |
| 3 · Keep the Keys | Shah · Fox Pass · 20–25 min | Establish a second settlement, then get the key bearer there from the palace. Choose the short exposed road or a sheltered detour. Dropped keys can be recovered. | Evacuate six workers. Shah can leave the palace without surrendering the keys. |
| 4 · The Other Invitation | Sari · Monsoon Gardens · 15–20 min | Rewind to that morning. Grow a grain surplus and escort two supply groups through the lotus pools. Replace losses from the working economy. | Deliver both on the first attempt. Sari's copy shows exactly why she brought a household. |
| 5 · The Hostess Entrance | Sari · Rosewater · 20–25 min | Revisit the party from outside. Secure one of two bridgeheads, escort the elephants to the terrace and occupy it. The jewel room is a distraction. | Spare the fountain. The empty key cabinet explains Shah's retreat. |
| 6 · Vacant Possession | Sari · Fox Pass · 20–30 min | Take the palace using the normal occupation rule. Hold it through a counterattack while restoring a supply route from either gate. | Reopen both roads. Every toll receipt bears the same leaf mark. |
| 7 · The Fine Print | Autumn · Fox Pass · 15–25 min | Inspect the paired signatures, then rewind. While the others clash, scout and found two outposts before either side claims both plots. A contested plot can be retaken. | Win without entering the palace grounds. The player has just built the empire visible behind the dinner table. |
| 8 · Here Comes the Neighbourhood | Autumn · Monsoon Gardens · 20–30 min | Hold any two of three districts together for 90 seconds against rivals approaching from different roads. Losing a district pauses progress until two are held again. | Finish with all three. The deed awards the party to Autumn, but Shah still has the keys. |
| 9 · Hold That Door | Shah · Rosewater · 30–35 min | Return through the service gate. Restore one supply district, break Autumn's outer hold and secure the main hall for twelve uninterrupted seconds while Sari races for it too. | Save the fountain. The final seating chart records which landmarks survived. |

**Ending.** Shah unlocks the palace. Autumn presents the deed to the entire street. Sari produces the catering contract. All three are liable for dinner. Cut back to the children's table where the only unclaimed envelope begins to glow. It is the invitation to the Queenless Throne from [Bring Your Own Crown](DESIGN.md#bring-your-own-crown-byoc). Resolve the party and roll credits before offering chapter replay.

The rewinds are authored perspectives. A win never becomes a scripted loss. Let Shah protect the jewels and Sari reach the terrace in the same version of events. Keep feats as souvenir place cards on the final seating plan. No stat bonuses or required perfect runs.

## Build mission 2 first

Start with a fixed, versioned Rosewater layout derived from the Monsoon Gardens terrain. Use the Shattered Coast around Fox Pass (film seed 981) and a separate Monsoon Gardens layout for the other acts. The demo uses Rosewater and the Coast. Record terrain and spawn settings explicitly before freezing fixtures. Mission layouts need stable named landmarks independent of skirmish seeds.

1. **Arrival, minutes 0–3.** Start at Banner with workers and a small guard. Show the seating insult in a skippable close shot, then hand over control. A scout can see the terrace and service lane from the fountain. The player chooses where to spend the first timber.
2. **The warning, minutes 3–7.** A visible advance party tests the nearer opening. Introduce the jewel room, show its health and mark the threatened route. Let the player repair, garrison or intercept. Save after the warning and before committing the escort.
3. **The entrance, minutes 7–15.** Sari musters a paid escort from her own camp. Split the procession across arrivals, with the full count of 22 in the entrance shot if needed. No requirement to balance 22 simultaneous elite units. Give both sides time to react to a route change. Fit one achievable Crown reveal into the defence.
4. **The receipt, minutes 15–20.** Win when the final escort falls or withdraws with the jewel room intact. Destroying the camp cancels any future arrivals. A stalled attack must replan or withdraw. Never wait for an unreachable straggler. Show the altered guest list and the fountain's actual condition. Offer retry, continue or skirmish.

Run the same situation with an open gate, blocked lane, both entrances sealed, early attack on Sari's camp and a mid-approach reload. Check that the player understands why each result happened. If the escort is defeated early, advance immediately. Timing is a pacing target, never a hidden wait.

## Production order

These are dependency gates. Estimate calendar dates after measuring the first finished chapter. Write and prototype the whole story now, then spend final art and recording time in batches.

| Phase | Deliverable | Move on when |
| --- | --- | --- |
| 0 · Lock the story and measure | Mark the film cuts, map each cue to its source, sketch the three layouts, capture the current game and select reference machines. Recruit new players and RTS regulars. | All nine endings, dependencies and retry states are agreed. Record the current performance, route failures and opponent behaviour on repeatable matches. |
| 1 · Play the whole campaign in rough form | Implement mission loading, objectives, results, checkpoints and chapter select. Build 2 first, then 1 and 3. Use simple landmarks and text cards to run 4–9, prioritising the rival race in 9. | All nine can be won, lost, restarted and resumed. A fresh player can follow the two rewinds and explain the twist. No final dialogue bookings yet. |
| 2 · Finish one chapter to release quality | Take 2 through the visual, movement, AI, sound and performance checks below. Finish its menu, settings, loading, failure and results screens too. | Five new players try it unaided. At least four can identify the threat and finish on Story. Review every stall. Time the work and re-estimate the rest. |
| 3 · Complete Act I and test the demo | Finish 1 and 3, the three lead courts at all four ages, two skirmish maps and the two-mission demo. Run an internal desktop packaging and offline save test. | A tester can move from demo completion to chapter 3 in the full build. Measure voluntary rematches and second sessions before committing further production spend. |
| 4 · Finish Acts II and III | Finish 4–6, then 7–9. Complete the third map, cinematics, music, performances, captions, optional feats and epilogue. | Fresh playthroughs on Story and Standard reach credits. Experienced players clear Hard. Verify all checkpoint boundaries and reward persistence. |
| 5 · Release candidate | Desktop installer, offline play, settings, accessibility, clean install and update tests, credits, rights review, store assets and spoiler-free demo. | External testers complete the packaged game without developer help. No known progression blockers, corrupt saves or unresolved recording rights. Confirm the price and release decision from evidence. |

If production runs long, cut bespoke camera shots, extra crowd variants and optional feats first. Protect the nine playable chapters, legible controls, reliable movement, fair opponents, performance and ending.

## What release quality means

### Surfaces, lighting and animation

Keep the miniature silhouettes. Start with the Rosewater fountain, a strip of road, one palace wall and Shah's robe in the same live scene. Compare three passes at playing zoom and close range.

- **Materials.** Break up grass and dirt with worn paths, planted edges and contact detail. Give glazed tiles crisp highlights, limestone soft variation, timber a readable grain and silk broad directional sheen. Use shared texture sheets, mipmaps and restrained surface detail. Reject visible repetition, shimmer or lost team colours.
- **Depth.** Add contact shadows under feet and parapets, shallow water colour at the rim, fountain ripples and a clear separation between units and foliage. Give India carved sandstone and lotus water, Woodland layered bark and autumn canopy. Keep all routes legible on Low.
- **Motion.** Match feet to speed and turns. Give elephants weight on stops, let cloth settle after a reveal and show a believable transition from march to action. Keep selection rings, commands and objective markers visible through the spectacle.
- **Review.** Follow the [mandatory comparison](DESIGN.md#side-by-side-visual-review) on every change. Record matched live before/after, unlabelled greyscale, player and rival, capture and expansion, all four queen stages together and crowded action. Keep images and performance deltas with the decision.

### Movement for both sides

Use the same movement rules for players and rivals. Reproduce the 95-unit seed 680489 march, the 300-unit forest crossing, both Rosewater lanes and the five Petal Bay bridges. Test mixed speeds, opposing traffic, cancelled orders, wall changes, retreat and re-forming after a choke point.

Record first and last arrival, middle 80% spread, time without progress, route changes and losses before contact. In unobstructed tests every reachable survivor must arrive. Flag any unexplained five-second stall and compare arrival time as well as cohesion against baseline. A sealed route should yield a clear blocked order or a deliberate new plan. Check all nine existing maps across duel, free-for-all and team play.

### Opponents with a plan

Separate authored events from economic decisions. A mission can announce the party or assign a goal. The rival must scout, pay, recruit, travel and respond to what she can see. Declare starting advantages in the briefing. After the opening, give each lead a recognisable preference and a credible fallback.

| Rival | First choice | How the player can change her mind |
| --- | --- | --- |
| Shah | Defend the working district, repair and counterattack | Threaten a second entrance and watch her reassign a reserve |
| Sari | Secure grain and move a supported elephant column | Cut supplies or fortify a scouted approach and watch her rebuild or reroute |
| Autumn | Claim overlooked plots and connect outposts | Contest a road and watch her escort workers or choose another plot |

Run paired seeds 680489 and 981 with passive, fortified and aggressive players. At 5, 12 and 25 minutes, where applicable, inspect spending, idle forces, scouting evidence, outposts, dispatched groups, actual arrivals and recovery. Trace each failed operation to its decision. Require a demonstrated response to a blocked route, lost income and failed assault for every lead. Check that a rival can win against inaction on Standard. Story gives warnings and recovery time. Hard coordinates pressure and adapts sooner. Preserve fog and resource rules.

### Frame rate and responsiveness

The [17 December report](CHANGELOG.md) measured 23.58 FPS average and 6.74 FPS 1% low at 2393 × 1298 High on an earlier build. Hardware was unknown. Reproduce before attributing cost to AI, textures or rendering.

Proposed targets at 1080p on named reference hardware are 60 FPS average with 1% low at least 40 on recommended Medium, and 30 FPS average with 1% low at least 24 on minimum Low. Keep the existing 300-unit 60 FPS stretch test. Capture quiet town, battle, forest march and reveal separately over three matched runs. Record frame times, simulation tick cost, draw calls, triangles and memory. Hold further visual additions if they break the budget. See [performance tests](PERFORMANCE.md).

### Campaign systems, voice and validation

- Put versioned mission definitions in game data, deterministic objective and rival decisions in the 20 Hz simulation, and player-facing copy in i18n. Save the active objective, timers, map version, ownership, cue history and optional results. Keep campaign progress separate from named skirmish saves. Test reload one tick before capture, interrupted occupation and skipped scenes.
- Use the existing [Royal Library](DIALOGUE_BIBLE.md) and manuscript IDs for queen lines. Check the film cue list against approved ElevenLabs takes before reuse. Clear trailer-only narration and guest rights separately. Keep captions, skip and replay. Duck music under speech and suppress overlapping barks. No new queen dialogue is approved by this outline.
- Follow the [workflow](WORKFLOW.md) for implementation. Compare identical orders and final state across reload. Run the existing 17-court economy and skirmish checks alongside the three campaign leads.
- After the first five observed sessions, recruit 50–100 outside testers across strategy and comedy audiences. With consent, record first unaided command, chapter completion, repeat play within a week, price response and wishlist interest. Separate actual returns from stated intent. If players enjoy the film but abandon the first defence, fix that experience before adding more content.

## Skirmish strategy options for review

Players choose their own strategy. The court supplies strengths, the computer opponent has a preferred style, and the match rules define how anyone can win. For example, an aggressive Persian opponent could spend trade income on early cavalry while a defensive one funds towers. Both could compete for the same territorial victory.

Keep the campaign objectives and the three queens’ scripted motivations in 5B. In Phase 1, prototype these choices in a separate skirmish preset. In Phase 2, compare the same court under two personalities and two courts under the same personality on matched seeds. In Phase 3, test whether players can identify the opponent’s plan and interrupt a rival victory. Keep conquest as the default. Decide which additional options ship after review and playtesting.

### 5C · Civilisation strengths

Which advantages would make you pick a court? Keep every strategy and victory available to every court. These are proposed identities. Test the first three for The Garden Party. The remaining four are examples for the wider sandbox.

- **Persia · Commerce and wealth** — Earn more from surplus goods. Spend the proceeds on mounted pressure, research or a well-defended capital.
- **India · Agriculture and heavy armies** — Productive farms help sustain a large army. Slow, durable elephants can lead a siege or anchor a defence.
- **Woodland · Forestry and mobility** — Move quickly through forests to escort settlers, ambush a convoy or reinforce an exposed outpost.
- **Vikings · Raiding and naval warfare** — Launch fast coastal raids or use the same transport advantage to settle distant shores. Preserve an overland raiding option on inland maps.
- **Egypt · Construction and monuments** — Build landmarks efficiently or put those construction skills to work restoring frontier defences.
- **China · Technology and siege** — Field siege equipment economically and invest the savings in research or a larger field force.
- **France · Cavalry and fortifications** — Use mounted patrols to protect fortified positions or strike beyond the frontier.

### 5D · AI personalities

Which styles should be selectable in skirmish setup? Choose a personality independently of court and difficulty. It guides spending and target choices. Every style must still scout, protect its economy and respond to an imminent enemy victory. Keep the existing opponent styles available while testing.

- **Aggressive** — Attack exposed workers early. If a raid meets a strong defence, withdraw and prepare siege support.
- **Economic** — Invest in workers, trade and upgrades. Spend the surplus on the active victory objective before a rival can close the gap.
- **Defensive** — Fortify important approaches and keep a reserve. Counterattack when an enemy overextends.
- **Expansionist** — Survey resources, escort settlers and establish outposts. Consolidate when supply routes come under attack.
- **Opportunistic** — Watch for undefended districts, exhausted armies and rivals fighting elsewhere. Strike while the opening lasts.
- **Balanced** — Start with a mixed economy and army. Shift spending towards the most urgent threat or promising route to victory.

### 5E · Victory conditions

Which ways to win should ship? For the first test, keep conquest available and let the host enable one additional objective. Show progress, warnings and how to interrupt a countdown to every side. Tune amounts and timers after testing. Campaign missions retain their own win conditions.

- **Military · Conquest** — Capture every opposing capital. Preserve the existing main hall occupation rules and show which capitals remain.
- **Economic · Prosperity** — Reach a treasury target and maintain a minimum income for a sustained period. Opponents can disrupt production or trade to break the streak.
- **Territorial · Dominion** — Hold a majority of marked strategic locations continuously. Recapturing enough posts to deny the majority resets the clock.
- **Cultural · Royal landmark** — Finance, build and defend a ceremonial landmark through its unveiling. Rivals can destroy it before the ceremony ends.
- **Royal · Queenless Throne** — Occupy a single contested throne and keep control through a coronation. An enemy entering the circle pauses progress. Losing control resets it.
