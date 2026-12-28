# Slayer… I Barely Know Her! · Public release plan

**[Open the implementation checklist and release evidence](RELEASE_STATUS.md)** for completed changes, player instructions and outstanding work. The original targets below describe the starting build.

27 December 2026. Start from the published 20-court revision `1e8a294`. This is a plan for a wider public launch of the existing browser game. Targets below are proposed acceptance criteria.

## 1. Establish a build we can compare

Create a separate integration branch from main. Capture baseline saves, input recordings, screenshots and timings before bringing over the local 17-court waterfronts, rendering, Medium rival and Legend Forge changes in independently testable batches. Check the three newer courts, aircraft and passengers, stair deliveries, gathering beyond the old limits, and old saves. Run the existing verification and browser suites. Use the same build, save, settings and orders for subsequent comparisons. Keep a known-good public revision available for rollback.

### First working session

Read the root scratch RTF, CLAUDE, DESIGN, WORKFLOW and the newest changelog entry. Fetch main and record its SHA, the working branch SHA and which local files are modified or untracked. Start the integration in a separate checkout. Include required untracked source such as the geography and equipment modules. Inspect overlapping changes in combat, water rendering and setup against the newer 20-court code before porting them. Keep scratch recordings and generated comparison images outside the commit unless they are deliberate project assets.

Capture four reusable fixtures: a pre-integration save with outstanding research, an air transport with passengers, an Atlantis crew working past the old stock thresholds and a Fae army in dense forest. Record map, seed, start layout, player/rival, difficulty, graphics, zoom, orders and simulation tick. Verify each fixture loads on its source revision. After every integration batch compare stock, queues, occupants and orders after the same number of ticks. Distinguish intentional rule changes from migration losses. Run `bun run verify` and `bun run test:e2e` on the combined revision before using it as a balance baseline.

## 2. WebGL compatibility and laptop power

The release uses Three.js 0.187.0, requests a high-performance context, and currently requires WebGL 2. Three.js removed WebGL 1 support in r163. Treat WebGL 1 as a renderer engineering project with an early feasibility decision. [Renderer documentation](https://threejs.org/docs/pages/WebGLRenderer.html)

- Optimise WebGL 2 first. On the Mac laptop and IdeaPad, profile launch, pause, open menus, a zooming camera, a forest march, a battle and an hour-long match. Record frame-time percentiles, input latency, peak memory, freezes, CPU/GPU time and energy per minute.
- Start the WebGL 1 prototype alongside that work. Inventory shader syntax, instancing, index sizes, textures, depth buffers and post-processing requirements. Isolate a rendering entry point that can use the same scene data, simulation, picking and audio. Load the compatibility backend only when needed. Prove a representative harbour, water, fog, shadows, flyers, transparent effects, selection and capture on a real WebGL 1 context. Test unsupported extensions and context loss and restoration. Estimate the full port after that slice. Advertise the configurations that pass a complete match and visual review.
- For battery, first investigate work that produces no output. The paused loop still requests animation frames. Test waking it on resume or a setting change. Profile repeated HUD updates, allocations, matrix updates and redundant draw preparation. Test the browser's default GPU preference against the current hint. Preserve existing hidden-tab save, timing, audio and resume behaviour.
- Alternate baseline and candidate runs on battery, after warm-up, at fixed brightness, refresh rate, graphics preset and volume. Repeat at least three pairs per device and workload. Accept power changes when energy falls beyond run-to-run variation, matched frames and audio cues agree, save/replay states agree at equal ticks, and frame pacing, input latency and resume behaviour stay within baseline variation. Leave a candidate out if its saving depends on reducing fidelity or responsiveness. Report the measured device-specific saving.

### Renderer experiment and evidence to retain

| Experiment | Procedure | Decision evidence |
| --- | --- | --- |
| WebGL 2 active play | Replay the same harbour turn, forest march and crowded battle from a fixed camera, then repeat with recorded camera movement. Collect median, 95th and 99th percentile frame times, draw calls, triangles and long frames. | Matched frames at close, playing and strategic zoom. Check water, fog boundaries, queen detail, animated flyers and selection hit areas. Record both warmed play and first-use shader stalls. |
| WebGL 1 capability probe | Select a genuine WebGL 1 context before renderer construction. Log supported extensions, shader compilation, texture limits and framebuffer completeness. Render the same harbour slice, including picking at the water's edge. | A list of each missing capability, its proposed equivalent, visual evidence, runtime cost and remaining port work. If a necessary effect has no acceptable equivalent, record the affected devices and the launch decision explicitly. |
| Battery during play | Alternate baseline/candidate order on each laptop. Fix display brightness, audio, refresh rate, preset, camera and source save. Use equal-duration warm runs. Record power mode, battery range, thermal conditions and background load. | For each pair, report elapsed minutes, mean watts or measured watt-hours per minute, frame pacing and dropped inputs. Keep each device's results separate. Label OS energy estimates with their units. |
| Pause and return | Pause in a busy port with music active. Open Options, adjust a setting, close it, hide and restore the tab, then resume. Repeat with sound muted and with the results screen open. | Count wakeups during idle. Compare music position, persisted settings, simulation tick, first visible frame and first accepted order. Verify a paused menu repaints immediately when it changes. |

If the WebGL 1 slice passes, implement the remaining materials and passes in small groups. Share asset loading and game rules. Exercise startup with only WebGL 1 available, WebGL 2 preferred, context creation failure, and context restoration in a match. Keep the compatibility renderer out of the normal WebGL 2 startup download. Report actual laptop results before promising battery savings or publishing support.

## 3. Camera and assignable hotkeys

The game already supports two-axis pan, pointer-anchored zoom, scroll preferences, edge pan, Space-drag, WASD, minimap travel and Home. Start by observing where a player overshoots or loses the target.

- Use the same tasks on a Mac trackpad, Windows precision touchpad and notched mouse. Zoom from army to unit and back, cross the map, select a moving unit, place a wall near the HUD and scroll the research panel. Record pointer-anchor drift, overshoot, accidental orders and task time. Cover Safari and Chromium gesture paths, Firefox wheel units and OS momentum. Compare before and after with real devices.
- Tune wheel, pinch and drag independently. Keep the ground point under the cursor during zoom and preserve the chosen pan/zoom mode throughout a gesture. Make speed adjustable. Stop edge pan over panels, at the system dock and after focus loss. Test panel scrolling and transitions into placement with momentum still active.
- Inventory existing bindings and build one action map for dispatch, Options, tooltips and tutorial hints. Preserve defaults including U for the Reading Room, L for the tree and existing control groups. Add remappable actions for idle worker, home hall, army, build, train and research where coverage is missing. Support clear, reset, duplicate detection and persistence. Check non-US layouts, browser shortcuts, text entry, dialogs, held keys and selection scope. A single keypress must issue the same order as its button once.

### First camera fix · keep the building site on screen

1. Reproduce on the integrated revision. Select a builder at home, pan to an explored buildable plot, let the camera settle, open Build and click House. Repeat with Harbour, with the old meadow just inside and just outside the viewport margin, and by clicking an existing building in the world. Record selection, camera target, zoom and the ground point under the pointer before and after each action. These two meanings of “click a building” use different input paths.
2. Start in `src/strategy.ts`. On the release revision, `choose(kind)` checks the **worker’s** home territory and the projected meadow against a 200-pixel margin. It can call `district('meadow' | 'berths')`, which explicitly pans and changes the view. This is a concrete route back towards home after manual navigation. Check the world-picking path separately. Also trace `manualCamera`, minimap navigation, queen follow and formation tracking in `src/game.ts`.
3. Make opening Build, selecting a blueprint, selecting an existing building, confirming, cancelling and receiving a failure camera-neutral. Keep the selected builders when arming a plan. Place at the chosen world point using ordinary validation. Preserve explicit travel such as Home, minimap clicks and a deliberate district jump. Keep the preview and error at the attempted site if the player needs to retry.
4. Add a regression to `tests/commands.spec.ts`. With input and camera settled, the same landmark should stay within one screen pixel at the same zoom after each action and through the next camera easing interval. Confirm one paid order to the intended plot, correct crew IDs, Shift-chain, blocked placement with zero spend, mouse and trackpad. Repeat for an off-screen crew, an extra settlement and a site near the HUD.

### Default hotkeys · one letter, one intention

| Key | In an active match | Acceptance case |
| --- | --- | --- |
| **H** | Arm placement of the owning court’s house equivalent via the existing `house` plan. Use selected eligible builders or the normal idle-builder fallback. Show the ordinary blocker if no builder or resources are available. | H works directly from the map, a unit selection or the Build panel in all 20 courts. The map stays put. One confirming click places one house. Holding H cannot spend resources. |
| **Q** | Select the player’s queen from any normal match selection. A second deliberate Q centres her. Manual pan releases any tracking. | One press preserves the view. A fallen queen gives recovery feedback. An embarked queen stays aboard. Key repeat never counts as a second press. |
| **B / U / L / Home** | Open Build, access the Reading Room, open the technology tree, and go home respectively. | Mouse buttons, tooltips, tutorial hints and the bindings screen all describe the same action. |

On the release revision H toggles the HUD and F selects and centres the queen. Move HUD visibility to a labelled remappable action in Options, retain F as the explicit centre-on-queen shortcut, and update old help text. Use H and Q as defaults across every court and gameplay selection. Text fields, binding capture and modal dialogs own their input. Test keyboard focus on buttons, Escape, remaps, reset and saved preferences. Start with `src/game.ts`, `src/strategy.ts`, `src/orders.tsx` and the help strings in `src/i18n`.

### Input test script for someone holding the laptop

Load a coast map with a visible worker and an off-screen hall. Zoom onto the worker through three small pinches and back out with one continuous gesture. Pan diagonally, lift both fingers while inertia is active, then open a scrollable panel. Confirm the panel receives subsequent scrolling and the world stays put. Repeat near each edge, with the pointer over the system dock, after Alt-Tab, and with edge pan disabled. Repeat placement with Space-drag, WASD and minimap travel. Record the gesture, OS, browser, device and exact first wrong movement.

For key rebinding, start with the live command inventory in `src/game.ts`. Track each action's default, active contexts, repeat behaviour, remap and current visible label. Exercise H with a selected builder, no selection, a full build queue, insufficient funds, a blocked plot and an active wall chain. Replacing an unconfirmed plan must release its preview without placing or spending. Press Q once while panned away, once again to centre, then pan away and let the queen move. Switching selection or issuing another action clears the pending second press. Use a short configurable-in-data double-press window, initially 350 ms. Retain the single-action F shortcut for anyone who finds double presses difficult. A conflicting rebind must identify the action that would lose its key before saving. Restore defaults and reload to verify the displayed and effective bindings agree.

## 4. Make the Reading Room recognisable and its next action clear

- At playing zoom, ask players to find their Reading Room beside a Forge and Workshop. Prototype a court-appropriate building silhouette and an icon that also reads at command-bar size. Compare real buildings side by side in colour and greyscale, on foreign terrain and after capture. Follow the [visual review](DESIGN.md#side-by-side-visual-review) for every affected model.
- On selection, show the benefit of each study, cost, duration and exact missing prerequisite. Keep available studies and the three queue slots in stable locations. Show which room owns each job, its progress, and what cancellation refunds. Link the selected study to its location in the existing L tree. Preserve independent queues and keyboard focus as research completes.
- Ask five first-time players to find the building, explain a locked upgrade, queue a study in a second room and cancel the intended job at 1280×720. Aim for four of five to complete each task unaided, with zero accidental purchases or cancellations. Check keyboard-only use and larger text.

### Reading Room interaction specification

Open the building to its studies and queue. Keep the study list in a fixed order as resources arrive and jobs finish. The selected row shows its effect in plain language, the price by resource, time, prerequisite and current state. Example blocker: “Requires Forge II”. Generate that text from the same condition that accepts the order. The queue names its room, counts the active job among three places, marks the active job and gives each waiting job its own cancel target. When full, offer a route to another completed room and show that room's occupancy before the player chooses it. Opening the tree, inspecting a study and switching rooms are free actions.

Use the live research flow in `src/technology.ts`, `src/technology-tree.tsx`, `src/orders.tsx` and the court simulation. Test starting the third job, refusing a fourth, completing while the pointer is over Cancel, cancelling from the second room, demolishing a room with work pending, reloading two occupied rooms, and inspecting a mutually exclusive choice. Compare actual deductions and refunds with the description. At playing zoom compare the unlabelled Reading Room against the same court's house, Forge and Workshop. Repeat after founding an outpost and capturing another court's site. Save before/after screenshots at matching scale and a short record of where testers clicked first.

## 5. Music and animal names

- The release registers 17 scores and ships 17 court MP3s. Fae, Pelagia and Axiom request their own music keys, all absent from the score registry. Correct the music guide's coverage claim, source and approve an original score for each gap, and verify it loads and loops in play.
- Build a coverage sheet for all 20 courts and nine terrains. Music currently follows the player's court across terrain. Record the intended and actual audio for the opening film, menu, setup, tutorial, play, pause, battle, victory/defeat, aftermath, load and rematch. Mark intentional ambience or silence explicitly. Automate key/file and transition checks, then listen through two loops per score, including under dialogue and warnings. Check mute, volume persistence, overlap, credits and distribution permissions. [Music guide](MUSIC.md)
- A release-source scan found 100 distinct names in the five harbour animal slots across 20 courts. Extend the inventory to every creature mentioned in the design, court briefs, flyer roster, tutorial and campaigns. Mark shipped, proposed and decorative appearances. Link recurring appearances of the same creature. Compare normalised names and flag near-duplicates across pets, mounts, scouts, catches, champions and animal flyers.
- Give each named character a distinct, speakable drag pun that suits its species, court and job. Let the two harbour replies set up and land a second joke. Preserve a clear species or role in the tooltip and clean-name mode where applicable. Review names aloud, inspect them at laptop width, and reconcile approved names across docs, catalogue, captions and tooltips. Track gaps and intentional group names explicitly. Keep manuscript IDs stable when dialogue is affected.

### Two content ledgers for the handoff

For music, record court ID, terrain, game state, expected score or intentional silence, registry key, file, loop boundaries, transition, observed result and listening reviewer. Resolve every court/terrain pair automatically and cycle through the actual state changes in a browser. Listen to the full loop on the three new scores and the existing masters as described above. Cover rival selection, foreign terrain, clean names, a restart with a different court, a resumed save and all three victory screens. Check that the cinematic hands off cleanly and that mode-event cues leave the queen audible. List any proposed new music separately from verified shipped recordings.

For animals, record document and line, court, species, role, shipped ID or proposed status, ordinary and clean display names, two replies where applicable, and every in-game appearance. Start with the five harbour roles per court. Cross-check court briefs, unit and flight rosters, ships, mounts, scenery, tutorial, campaign proposals, i18n and renderer selections. Group spelling variants by character before looking for duplicates. Normalise case, punctuation, accents and spacing to flag collisions for human review. Review phonetic pairs by ear. A deliberate recurring character keeps its name across contexts. Anonymous flocks can have one memorable collective name. Check a joke still works after truncation or in clean mode, and that someone hearing the name can tell the pet from an order, warning or recruit. Queen lines require an existing manuscript ID and approved recording; record any missing queen/ID before release.

## 6. Build Your Battle · three battle types

Add one **Battle type** choice beside the existing setup controls. Keep the nation, map, difficulty and participant format (Duel, free-for-all or 2 vs 2) independently selectable. Use exactly three choices. Show the win condition below the selected choice and in the in-match objective panel.

| Battle type | Setup copy | How it plays |
| --- | --- | --- |
| **They Came to Slay** | “Weather the raids, strike back and take the rival halls.” | Preserve the existing skirmish rules, raid behaviour and hall victory. Use this for old setups, replays and URLs with no battle-type field. |
| **Strike a Pose** | “Build your court and take the rival halls. Rivals attack when they see an opening.” | Recommended default for a fresh setup. A rival that sees an exposed expansion can muster early. A rival that sees a stronger defence can invest, escort reinforcements, or withdraw and try another approach. |
| **Snatch Her Weave** | “Send your scout to steal an enemy crown. Bring it home while yours is safe to win.” | Give each court its own crown and each trained scout the Snatcher role. The field army can escort and intercept. Scout orders and counterplay decide the objective. |

### Setup, migration and the first minute

Use the same display names in the setup selector, pause summary, match result, diagnostics and rematch. The working ruleset IDs below are proposed persistence values. Keep them independent of translated names and of the existing numeric participant-format field.

| Input | Resolution |
| --- | --- |
| A genuinely fresh visit to Build Your Battle | Preselect **Strike a Pose**. Give each option one sentence about the opponent and one explicit win condition. Keyboard users can move through the three choices and hear which one is selected. |
| A legacy save, historical order log or bookmarked setup with no battle type | Resolve to `raids` / **They Came to Slay**. With the same orders, the new selector must introduce no extra AI decisions or simulation RNG calls in this ruleset. |
| A new setup, stored preset or shared URL with a recognised type | Round-trip `raids`, `strategic` or `crown`. Changing nation or terrain retains the explicit choice. Restart repeats it. Rematch presents it selected and allows a deliberate change. |
| An unknown future value | Explain that the requested battle type is unavailable before starting. Keep the original save available. A new match can choose a supported type. |
| Tutorial | Pin the tutorial’s existing rules. Returning to setup restores the player’s previous choice. |

On load, show a compact objective visible beside the normal HUD. The two hall modes can share the same objective text. The crown mode must make the scout and home stand discoverable from the first minute. The objective panel can offer explicit “Find my scout” and “Find my crown” actions. A theft alert must never pull the camera away from a building placement. Keep the selected battle type with diagnostics so playtesters can report a problem without guessing which rules they played.

**Implementation order.** Trace setup and its saved defaults through `src/menu.tsx`, `src/realm.tsx`, `src/match.ts` and the realm setup data. Add a stable named battle-type field separate from the participant mode. Apply the default for fresh setups in the menu and the legacy fallback in the reader. Carry the choice through start, restart, rematch, save/load, diagnostic export and replay. Keep the tutorial’s existing scripted rules explicit. Add setup-copy and keyboard-selection checks to `tests/menu.spec.ts`.

**Strike a Pose AI.** In `src/sim/operations.ts`, `battle.ts` and `scouting.ts`, reuse existing scouting, staging, routes, reserves and paid recruitment. At a deterministic decision interval compare known target value, observed defence, available force, travel cost and danger to the home hall. Commit to one reachable objective when the force is ready. Stage → advance → engage → regroup. Reassess on new sight, heavy loss or a credible home threat. If no target qualifies, scout stale intelligence, repair or prepare a counter. Test an exposed outpost, a fortified choke, a hidden undefended hall, a threatened home and a naval approach. Each should produce an explainable choice using only the rival’s known information.

### They Came to Slay and Strike a Pose acceptance fixtures

For **They Came to Slay**, save just before an existing muster. Run the historic save with no type field, then a copy with the explicit legacy ID. Compare recruit spending, dispatch tick, troop IDs, target, contact, hall result and final state at equal ticks. Repeat after a mid-crossing reload and with a secondary court in 2 vs 2. Victory and defeat should trigger once and the result screen should show the new name.

For **Strike a Pose**, begin with the existing `surveyCourts`, `choose`, `plan`, `send`, `review` and `recall` paths in `src/sim/operations.ts`. Keep decisions at fixed simulation ticks and use stable IDs to break ties. Retain the report tick for each observed target. Reject stale or unreachable objectives, preserve the current mission while its conditions hold, and allow a fresh home-defence emergency to interrupt it. Put intervals and thresholds in the data tables. For a seeded playtest, record the observed target, age of report, chosen units, home reserve, route, reason for commitment and reason for abort or completion.

| Arrange | Expected behaviour |
| --- | --- |
| Two visible outposts with equal reward, one with an unrepaired approach and weak defenders | Choose the reachable weak outpost when the army can win and still defend home. Commit enough units to achieve the stated objective. |
| Identical observed state, with a large enemy force hidden in only one copy | Make the same decision until sight or a permitted report diverges. |
| A strong choke, idle treasury and no suitable siege support | Fund an appropriate counter or scout another route. Avoid repeated unsupported losses at the choke. |
| A raid on the home hall during muster | Retain or recall the defence needed at home. Reconsider the expedition after the threat passes. |
| A previously valuable target is captured by an ally while the army marches | Stop issuing attacks on that site. Reassess known hostile targets or return to a useful staging point. |
| A coastal target whose transport is sunk | Record the lost party and resources, rebuild through the normal economy if justified, and reconsider escort or route. |

**Snatch Her Weave · proposed first playable rules**

- Put one identifiable crown stand beside each starting hall on reachable ground. Show home, carried and dropped states on the HUD and minimap with shape as well as colour. Use a short caption for theft, drop, return and victory. Reveal the event and last known position under fog. Update the moving position only with ordinary sight.
- A player selects their existing scout rider or its court equivalent and clicks a visible enemy crown to Snatch. Use an explicit contextual order with a matching keyboard action. Suspend auto-explore while carrying. Return to the original friendly stand to score. Require the home crown to be present. Show “Recover your crown” if both are away. One successful return wins the prototype.
- Ground escorts defend the carrier. If the scout falls, drop the crown at the last reachable position. A friendly unit can return its own dropped crown by contact. Only a hostile scout can pick it up. Give every surviving court a repeatable, affordable scout replacement. Validate water maps with ordinary transports carrying a scout on the way out and back. Persist the passenger and crown together, and resolve a sunk transport to a reachable shore. Test aircraft too. Prevent transfers through garrison, dismissal or save/load from duplicating or stranding the crown.
- In teams, teammates can defend or return allied crowns. A snatcher scores at its own stand for its team. In free-for-all, any hostile crown is eligible. Keep the starting stand usable if its hall falls, with a surviving base able to produce the replacement scout. Specify the last-base case as elimination, return any crowns the eliminated court held, and retire its own crown. Last surviving side wins if elimination leaves no rival. Route all terminal events through a single deterministic result check. Resolve same-tick competing captures by a documented draw rule.
- Store crown owner, state, carrier ID or drop position and terminal result in deterministic match state. A carrier can hold one crown. Resolve movement, deaths and drops before returns and scoring. Give every AI side a scout, escort, interception and crown-recovery plan. Test theft, interception, double theft, replacement, simultaneous returns, elimination, transport loss and reload at each state. Validate routes on all nine maps and the role across all 20 courts. Compare real crown, stand and carrier markers at playing zoom through the project visual review.
- Deliver a playable duel first, then AI opponents, then teams and free-for-all. Check a human can identify the Snatcher, steal, intercept and score from the setup text and ordinary UI. Run each supported format to an actual result before publishing the selector.

### Snatch Her Weave adjudication and counterplay

Use `home`, `carried`, `dropped` and `retired` as mutually exclusive crown states. Give each crown a stable owner court and stand position. A carrier reference must resolve to one living scout, including nested transport passengers. A dropped crown has exactly one legal ground position. The owning stand remains a permanent scoring location while its side survives. Put interaction radius, stand clearance and any replacement timings in data. Use ordinary movement and range checks before resolving an interaction.

| Situation | First playable ruling and regression |
| --- | --- |
| Two enemies order the same theft | Validate at arrival. Resolve simultaneous eligible claimants by stable unit ID. Exactly one scout carries the crown and the other keeps its ordinary selection. |
| Home defender and hostile scout touch a dropped crown on the same tick | Give the owning side's recovery priority. A recovered crown can be stolen again from the stand on a later tick. |
| Scout carrying a crown receives another Snatch or Explore order | Show that it is already carrying. Keep move, stop, return and ordinary transport orders available. Suspend automatic exploration until the carrier is free and the player re-enables it. |
| Carrier enters a ship or air transport, is killed in transit, or unloads | Keep the scout as carrier throughout boarding. Update its position from the transport. Scoring requires a living, disembarked scout at its own stand. On loss, choose the nearest reachable legal drop from the loss point, with stable tile order for ties. If no side can reach a legal drop, return the crown home and announce it. |
| Players exchange crowns and wait at their stands | Neither can score while their own crown is missing. Once a side recovers its crown, evaluate any living carrier already at its own stand that tick. Test this without requiring the player to walk out and back in. |
| Two distinct sides satisfy victory on the same simulation tick | Award a draw and one result event. Multiple scoring units from one team produce one team victory. Resolve elimination and retire crowns of eliminated sides before checking viable scores. |
| A base is lost, a scout is aboard, or a replacement is already queued | The interface shows the available producer, price and blocker. Extend the existing scout-cap check through air and sea passenger lists and secondary settlements. Verify ordinary recruitment still works in the other modes. |
| A save is made after pickup, drop, boarding or return | Reload into the same owner, position or carrier, score eligibility, minimap state and outstanding orders. Compare final result and tick against uninterrupted play. Replay events once. |
| A theft happens outside the player’s vision | Tell the owner which crown is missing. Only plot a carrier position actually observed by the receiving side. Clear stale live markers. Verify neutral spectators, allies and rival AIs each get their permitted view. |

For the AI, exercise four separate situations with the same rules a player uses: scout a reachable stand, attempt a theft when an approach opens, protect a returning carrier, and intercept a visible hostile carrier or recover a dropped home crown. When both crowns are away, the escort can defend its carrier while another unit recovers the home crown. After a wipe, fund a legal replacement scout at a surviving producer. Exercise the primary rival, secondary opponents and allies; they have separate simulation paths. Start the first duel with ordinary economy and production, play both roles, and record a win, a loss and a recovery after theft before moving to teams.

For visuals, distinguish stand, dropped crown and carried crown by silhouette in greyscale at playing zoom. Check the carrier behind a tower, above a transport, at the edge of fog and under selection outlines. Use the same state wording in the HUD, minimap legend, tooltip, accessible name and caption. Use captions for events even when audio is muted. Test the ordinary name and clean-names setting together with the existing court naming rules.

## 7. Make Medium a satisfying opponent and verify Hard

- Baseline unchanged Medium and Hard on matched seeds and orders before tuning. Test They Came to Slay and Strike a Pose separately across inland and coastal games, then add teams and free-for-all. Give Snatch its own measures: crown returns, interceptions, scout replacement and stalemates.
- Use approximately 20% relative improvement in Medium’s **completed-game win rate against fixed returning-player strategies** as a provisional calibration. For example, 40% becomes 48%. Report wins, losses and unresolved games against all starts too, extend timeouts, and compare held-out seeds. If the baseline is near zero or saturation, choose a more representative opponent set first. Raid count is diagnostic only.
- Trial one behaviour at a time: spend idle reserves when housing and training capacity exist, concentrate troops on a scouted opportunity, or preserve enough defenders to recover from a counterattack. Compare equal costs, training times, sight and combat stats. Observe whether a human can read the threat, answer it and recover after an early error. Use eight 30–60 minute new/returning-player sessions for qualitative review and a larger beta for win-rate estimates.
- Hard won 242 of 288 historical scripted contests at the 25-minute cutoff, with 44 unresolved. That sample covered four courts on one map before the current roster and air units. Reassess unchanged Hard on current seeds and human games. Check predictable early defeats, indefinite stalemates, failure to recover and whether Hard is consistently a step above revised Medium. Adjust it only where a repeatable problem appears. [Historical Hard rotation](PLAYTEST-HARD-ROTATION-2026-12-16.md)

### Balance trial protocol

1. Freeze the candidate revision, bot scripts and playtest seeds before tuning. Retain the earlier fixed-ruleset build for legacy mode and an untuned strategic/crown implementation as each new mode’s baseline. Change only one AI parameter or decision per comparison.
2. Start with representative inland, choke and crossing fixtures. Rotate seats and mirror courts to expose geography bias. Include seeds 73, 981 and 2027 for comparison with the historical trials. Reserve additional seeds as holdouts and exercise the full court roster before the release decision.
3. At 5, 12, 25 and 40 minutes record affordability, idle production, spending, observed objectives, army at home, attacks, losses and time to recover. In crown mode add scout availability, time carrying, drops, successful returns, blocked scores and outcome. Keep timeout, draw and elimination distinct. Extend unfinished samples to 60 minutes and keep their original cutoff result too.
4. Calculate the paired Medium result by mode, seed, seat and script; show trial counts and uncertainty. A move from 40% wins to 48% is a 20% relative change. A faster loss to an unreadable rush, long staring contests or extra hopeless raids calls for a different behaviour even if the headline percentage improves. Verify Easy, unchanged Hard, legacy saves and scripted lessons on the same candidate.
5. Give a returning player the same opening on Medium and Hard in counterbalanced order. Ask what signalled danger, what response was available, and whether a second attempt felt winnable. Collect reported difficulty and outcome separately. Use the larger beta to decide the final tuning parameters.

## 8. Public beta and release decision

Run the full automated and browser suites on the candidate. Exercise first launch through tutorial, first skirmish, save, browser restart, resume, finish and rematch. Check laptop HUD fit, keyboard navigation, captions, audio levels, graphics-context recovery and supported browsers. Test a long Fae forest game and an Atlantis economy game on the physical laptops. Publish tested system requirements, asset credits and a short feedback route that accepts match ID, revision and an optional diagnostic export.

Release a small beta first. Fix progression blockers, lost saves, repeatable freezes, silent required scores and accidental orders before wider promotion. Verify the served revision and asset loads after deployment and smoke-test one old save on the public URL. Use beta evidence to decide further Hard tuning, AI airlifts and campaign investment.


### Release rehearsal

Run `bun run verify` and `bun run test:e2e`. Record the exact revision and every exclusion, failure and rerun. Run the integrated release build from its production base path on the Mac and IdeaPad. Confirm menu navigation, keyboard remapping, builder placement, all three rulesets, scout recovery, a two-room research queue, a court change with music, and at least one match saved in the previous public release. Check launch, tab restore, fullscreen exit, low-battery play and a graphics-context interruption. Confirm a failed asset load has a recoverable player-facing state.

Use a release sheet with one row per browser/device/backend, listing the scenarios actually run, visual and audio evidence, outstanding defects and reviewer. Identify the last known-good deployment and check whether it can read a save from the candidate before advertising rollback safety. Keep an original legacy fixture for re-testing. After deployment verify the served revision, open a fresh session, start each battle type and load a previous slot. Give the beta player a short issue-report template with build, court, opponent, battle type, map, match ID, game time, observed behaviour and optional export.

## Optional cross-device saves

Use [encrypted save files](CLOUD_SAVES.md) with a password and a separate recovery key in a player’s own synced folder. Guest play is independent of file sync.

## Art phase after aviation · individual queens and Legend companions

[Track the two reviews for every court](QUEEN_PROGRESSION.md). Give each queen her own facial sculpt, proportions, silhouette and performance across Hearth, Banner, Crown and Legend. Separately verify that a fitting animated companion moves around every Legend queen as clearly as the Chinese dragon. Use the actual game at playing zoom, including rear views and motion in a crowd. Complete this phase after the wardrobe and aviation releases. Keep Dee Frag fully mechanical.

## Handoff sequence

1. Integrate and tag the comparison build from section 1. Start the WebGL 1 proof and physical-device baselines on this revision.
2. Deliver the builder-camera regression and H/Q migration together. Verify the camera fix independently through clicks and shortcuts. Then run the wider input and Reading Room trials.
3. In parallel workstreams, complete the score and animal inventories and prototype the three-way selector with legacy-save fixtures. Finish Strike a Pose and the crown duel before balancing them.
4. Complete crown team and free-for-all rules, AI and saves. Run matched difficulty trials, then physical laptop, accessibility and first-player checks on one combined candidate.
5. For each completed slice, record revision, relevant files and data keys, scenario/seed, results, evidence and remaining issues in the project changelog. Ship through the beta decision in section 8.
