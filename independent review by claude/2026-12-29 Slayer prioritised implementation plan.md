# Slayer… I Barely Know Her!
## Consolidated development and improvement plan

> **New chat handover** · Read the [original findings and decisions](2026-12-29%20Slayer%20review%20report%20and%20owner%20decisions.md) and [review context](Context.md) alongside this plan. See the [final decisions](#15-final-owner-decision-register), [implementation batches](#16-recommended-implementation-batches) and [separate multiplayer research prompt](#17-standalone-multiplayer-research-prompt). Wait for the owner's instruction before starting work.
>
> The phase numbers below belong to this review. The earlier [release programme](../docs/PROGRESS.md) has its own [Phase 5 checkpoint](../docs/NEXT_CHAT.md).

**29 December 2026 · Owner-approved planning edition**

This consolidates Claude's independent review, all 70 findings, your original decisions, my independent assessment, your interactive review responses and our subsequent discussions.

It supersedes the earlier proposed priorities wherever we've reached a new decision.

**Status — Planning complete. Implementation has not been authorised or started.**

---

# 1. Executive direction

The next stage of development is about making Slayer a reliable, polished, entertaining and approachable strategy game while preserving everything that makes it distinctive.

The existing game has substantial content. Our immediate focus is improving the experience of playing it.

### The non-negotiables

These principles apply across every future development phase.

- Preserve the crude, camp, sassy personality of the game.
- Preserve the existing visual quality.
- Preserve the ability to enjoy long, leisurely empire-building games.
- Maintain the emphasis on strategy over speed.
- Protect existing saves, progression, purchases and unlocked content.
- Keep the existing civilisations, campaigns and battle modes accessible.
- Maintain the game's distinctive queen personalities.
- Retain AI-generated voices and music.
- Keep performance improvements visually and functionally unobtrusive.
- Keep the desktop browser as the primary playing environment.
- Keep Xbox and dedicated controller support outside the development roadmap.
- Avoid introducing additional complexity unless it meaningfully improves gameplay.

### Development priorities

| Phase | Workstream | Priority | Status |
|---|---|---|---|
| 0 | Preparation and baseline verification | Essential | Approved |
| 1 | Saving, recovery and reliability | Critical | Approved |
| 2 | Resources, controls and player understanding | High | Approved |
| 3 | Performance, graphics and audio | High | Approved |
| 4 | Personality, naming and presentation | High | Approved |
| 5 | Accessibility and remaining release checks | High | Approved |
| 6 | Code health, security and project organisation | Medium | Approved |
| 7 | Maintenance and ongoing support | Ongoing | Approved |
| 8 | Human playtesting and balance validation | Later | Deferred |
| 9 | A Monumental Erection | Future feature | Concept approved |
| 10 | Gameplay expansion and replayability | Future | Ideas approved |
| 11 | Multiplayer and replays | Separate workstream | Research only |
| 12 | Commercialisation, marketing and expansion | Future | Deferred |

Phase 11 can be researched independently without waiting for the other phases.

---

# 2. Phase 0 — Preparation and baseline verification

**Objective:** Establish exactly what we're starting with and ensure that subsequent improvements can be measured accurately.

This is particularly important because several AI agents have contributed to the project, different working copies exist and some of Claude's findings relate to earlier revisions.

### 0.1 Establish the correct development baseline

- Identify the latest authoritative version of `main`.
- Compare the local development copy with the published GitHub version.
- Read the latest project notes, changelog, progress tracker and release records.
- Review Claude's original report and Context.md alongside this plan.
- Identify any findings already resolved by subsequent development.
- Preserve existing worktrees, uncommitted changes, stashes and historical evidence.
- Establish which remaining Phase 5 release checks are outstanding.

### 0.2 Establish functional baselines

Record the current behaviour of:

- All 20 civilisations.
- All three battle modes.
- All four queen ages.
- Both campaigns.
- Current AI difficulties and personalities.
- Land, naval and aerial combat.
- Resource collection and spending.
- Settlement progression.
- Queen abilities and recovery.
- Royal Court and Royal Library.
- Local saves, encrypted backups and recovery.
- Existing keyboard and mouse controls.

### 0.3 Establish performance baselines

Record representative measurements using consistent hardware, settings, maps, seeds and camera positions.

Include:

- Quiet settlements.
- Forest environments.
- Large army movements.
- Large battles.
- Naval engagements.
- Aircraft.
- Fully developed settlements.
- Late-game matches.
- Campaign scenes.
- Menu loading and match startup.

### Completion criteria

We have a trustworthy starting point, reproducible tests and sufficient evidence to identify unintended changes.

---

# 3. Phase 1 — Saving, recovery and reliability

**Priority: Critical**

**Claude references:** R3, R4, R5, U7, U8, S5, S7.

This is the first major implementation batch.

## 1.1 Automatic saving

### Approved behaviour

- Automatically save active skirmishes every 60 seconds.
- Save after significant progression, including successful age advancement.
- Continue saving when the player leaves or hides the game where supported.
- Preserve existing manual save facilities.
- Maintain the most recent successful automatic save.
- Maintain a previous successful recovery copy.
- Protect named manual saves from automatic overwriting.
- Avoid saving incomplete or invalid match states.
- Avoid unnecessary saving while paused.
- Preserve the intended rules for completed matches and campaign progression.

The implementation should reuse existing checkpoint functionality wherever practical.

### Performance requirements

Automatic saving must not introduce noticeable freezing, delayed commands, interrupted music or visible gameplay disruption.

Large late-game matches must be specifically tested.

## 1.2 Civilisation-specific save indicators

One of your approved creative additions.

Each of the 20 civilisations should eventually have a small, distinctive animated saving indicator.

Examples of possible directions:

| Civilisation | Possible saving indicator |
|---|---|
| Vikings | Spinning miniature shield |
| Egypt | Rotating golden scarab |
| Japan | Turning paper fan |
| Higher Jellies | Pulsing miniature jellyfish |
| Motherboard | Rotating illuminated processor |
| Dandy Lions | Spinning flower head |
| Mayahem Dynasty | Turning ceremonial sun disc |

These are suggestions for the future art pass.

The final indicators should:

- Be small and unobtrusive.
- Match their civilisation's aesthetic.
- Appear only when appropriate.
- Distinguish saving from a confirmed successful save.
- Respect reduced-motion preferences.
- Follow the mandatory side-by-side visual review.

The essential saving and failure notification functionality should be allowed to ship before all 20 bespoke indicators are complete.

## 1.3 Save failure handling

Detect and distinguish, wherever possible:

- Storage capacity exhausted.
- Storage unavailable.
- Browser storage restrictions.
- Corrupted saves.
- Unsupported save formats.
- Failed automatic saves.
- Interrupted writes.
- Failed backup or synchronisation operations.

The player should receive a visible message explaining what happened and what they can do.

Example proposed interface wording:

> **We couldn't save your empire.**
> Check your available storage before leaving, darling.

Successful saving should remain discreet. Failures must be unmistakable.

## 1.4 Save validation and compatibility

- Introduce explicit save-format versioning.
- Validate the structure and contents of incoming saves.
- Maintain compatibility with supported existing saves.
- Consolidate legacy save handling into a deliberate migration process.
- Prevent malformed data from crashing the game.
- Preserve the original save when recovery fails.
- Offer recovery from the previous valid copy.
- Test partial, damaged, older and unsupported future saves.

The three existing legacy save fixtures should remain part of the regression checks.

## 1.5 Multiple browser tabs

Prevent two instances of Slayer from inadvertently overwriting the same Continue slot.

Preferred behaviour:

- Detect when another active instance owns the current match.
- Warn the player.
- Allow deliberate transfer of control.
- Protect the most recent valid progress.
- Recover safely if the original tab closes unexpectedly.

## 1.6 General crash recovery

Investigate and improve failure handling across:

- Main menus.
- Skirmish panels.
- Campaign interfaces.
- Royal Court.
- Graphics initialisation.
- Graphics context loss.
- Missing audio files.
- Missing or damaged assets.
- Interrupted loading.
- Hidden and restored browser tabs.

Where possible, provide access to Recovery or a safe return to the menu.

## 1.7 Cloud and offline reliability

- Detect when a synchronised save appears older than the most recently known version.
- Warn before overwriting newer progress.
- Allow intentional restoration of an older backup.
- Complete two-device testing.
- Improve offline launcher handling when its usual port is occupied.
- Preserve the normal offline address wherever possible, because changing the address can affect access to browser-stored saves.

### Phase 1 completion criteria

- A simulated unexpected interruption loses no more than approximately one autosave interval under normal conditions.
- Failed saves never silently replace the last known good copy.
- Older supported saves remain playable.
- Two tabs cannot silently destroy each other's progress.
- Recovery is understandable without technical knowledge.
- Campaign saves and existing progression remain intact.

---

# 4. Phase 2 — Resources, controls and player understanding

**Priority: High**

**Claude references:** D4, D5, U1, P13, D14.

## 2.1 Resource consistency

Your direction is clear. Keep the economy simple and avoid unnecessary additional resources.

The existing economy should be documented and communicated consistently.

| Resource | Current role | Proposed presentation |
|---|---|---|
| Grain | Gathered resource | Main resource display |
| Timber | Gathered resource | Main resource display |
| Ore | Gathered resource | Main display with conversion explanation |
| Gold | Derived currency | Main display and relevant purchases |
| Stone | Derived resource | Clearly visible when needed for construction |
| Aether | Magical resource | Current balance and income explanation |
| Favour | Special currency | Relevant purchasing and progression screens |

Ore and Stone perform different functions, so they will retain their technical distinction.

We should investigate the cleanest way to communicate their relationship without overcrowding the interface.

### Resource audit

Run a consistency review across every civilisation, building, unit, ship, aircraft, research item, ability and campaign.

Check that:

- Every cost uses a consistent resource name.
- Every required resource can be located.
- Players can see how much they possess.
- Players can identify how much they still need.
- Players understand where the resource comes from.
- Tooltips match actual calculations.
- Cancellation and refunds display consistently.
- Resource icons remain recognisable at playing size.
- Resource explanations remain accurate across all courts.

## 2.2 Aether discovery

The existing Aether system remains.

Players obtain Aether through watchposts, shrines and applicable civilisation-specific mechanics.

Improve its discoverability through:

- A contextual explanation when Aether income is zero.
- A suitable tutorial moment.
- Clear watchpost capture instructions.
- Clear shrine requirements.
- An explanation of what happens when ownership is lost.
- Accurate information about civilisation bonuses.

Proposed interface tone:

> **Aether**
> Capture a watchpost and build a shrine to generate Aether. Magic isn't going to pay for itself.

Any new spoken queen lines must follow the approved dialogue manuscript and recording process.

## 2.3 Building and unit clarity

Retain the themed building names.

Make their function immediately understandable.

For example:

**Apple of My Eye**
*Orchard*
Produces Grain through assigned workers.

Apply the same approach consistently to:

- Buildings.
- Military units.
- Naval units.
- Aircraft.
- Research.
- Queen abilities.
- Defensive structures.
- Campaign-specific equipment.

## 2.4 Explain timers and objectives

Review unexplained numbers and labels, including:

- Upcoming operations.
- Raid countdowns.
- Great Hall health.
- Territory occupation.
- Capital capture.
- Crown possession.
- Ability cooldowns.
- Construction progress.
- Training queues.
- Research progression.

Players should understand what a timer represents and what they can do about it.

## 2.5 Keyboard controls

- Support different physical keyboard layouts.
- Make camera movement rebindable.
- Review number-group shortcuts.
- Avoid browser shortcut conflicts.
- Preserve existing player preferences.
- Provide sensible defaults and a restore-defaults option.
- Check keyboard navigation throughout menus and dialogs.

## 2.6 Mobile and tablet notice

Slayer remains a desktop-first experience.

On unsuitable touch-only devices, display an early message before unnecessarily loading the full game.

Suggested wording:

> **Ghurrrl, put that brick down.**
> This empire needs a proper computer, a keyboard and a mouse.

Allow an appropriate continuation option for capable devices with connected peripherals.

## 2.7 Battle mode positioning

### Confirmed decision

Retain the existing main-game emphasis on settlement building, raiding, defence and empire progression.

| Battle mode | Positioning |
|---|---|
| They Came to Slay | Building, defending and surviving enemy operations |
| Strike a Pose | Strategic warfare and conquest |
| Snatch Her Weave | Alternative crown-capture entertainment |

Keep the existing default battle mode unchanged.

Snatch Her Weave may eventually receive stronger promotional treatment as an alternative experience.

### Phase 2 completion criteria

A first-time player should be able to understand their immediate objective, obtain essential resources, construct buildings and identify why a particular purchase or action is unavailable.

---

# 5. Phase 3 — Performance, graphics and audio

**Priority: High**

**Claude references:** P1–P12.

## Fundamental requirement

**No reduction in visual quality, gameplay accuracy or audio quality as a consequence of optimisation.**

Every proposed optimisation must have a measurable benefit and be compared against the existing experience.

## 3.1 Large army performance

Test simulation performance with approximately:

- 100 units.
- 300 units.
- 600 units.
- 1,000 units.

The larger scenarios may be synthetic stress tests where normal match limits prevent those populations.

Investigate:

- Enemy targeting.
- Unit proximity checks.
- Collision avoidance.
- Formation movement.
- Naval targeting.
- Projectile calculations.
- Route finding.
- Rival AI decision-making.

Introduce more efficient searches where measurements justify them.

Unit targeting, movement, damage and battle outcomes must remain consistent.

## 3.2 Graphics performance

Investigate the cost of:

- Shadows.
- Forest geometry.
- Water reflections.
- Repeated object rendering.
- Buildings outside the visible camera area.
- Large concentrations of troops.
- Aircraft and naval scenes.
- Temporary effects.
- Camera movement.
- Late-game settlement density.

Potential improvements include avoiding unnecessary redraws, sharing repeated rendering work and improving visibility calculations.

Simplified shadow geometry should only be accepted if the resulting shadows remain visually equivalent at relevant playing distances.

## 3.3 Smoother soldier movement

The simulation currently advances at a lower frequency than the rendering system can potentially display.

Investigate smoothing visual movement between simulation updates.

Cover:

- Infantry.
- Cavalry.
- Villagers.
- Siege equipment.
- Ships.
- Aircraft where relevant.

Validate that smoothing does not introduce:

- Incorrect positioning.
- Delayed selection.
- Sliding after stopping.
- Incorrect combat range.
- Visual disagreement with projectiles.
- Incorrect boarding or disembarking.

## 3.4 Intelligent graphics suggestions

Players retain control of their graphics settings.

When sustained performance issues are detected, offer a contextual suggestion.

> **Your computer is giving exhausted.**
> Shall we try Medium graphics?

Possible responses:

- Yes, help her out.
- Leave her alone.
- Don't ask me again.

Do not display this routinely on startup. Do not silently downgrade settings.

## 3.5 Compact graphics and older hardware

- Retain the Compact graphics setting.
- Retain the existing compatibility renderer while it provides value.
- Improve the separation between current and legacy rendering code.
- Test compatibility during future graphics upgrades.
- Review actual usage and maintenance cost before considering retirement.

Xbox remains outside the supported testing programme.

## 3.6 Health bars

Investigate the performance cost of repositioning individual health indicators.

If justified, consolidate their rendering while preserving:

- Current appearance.
- Accurate health representation.
- Proper screen positioning.
- Visibility.
- Selection feedback.

Include non-colour health indicators as part of this work.

## 3.7 Music and sound performance

Your requirement is seamless, unnoticeable playback.

Investigate:

- Memory consumption of complete decoded music tracks.
- Releasing unused tracks.
- Unnecessary repeated loading.
- Browser audio caching.
- Streaming options.
- Background-tab behaviour.
- Audio transitions between menus, gameplay and campaigns.

The following must be preserved:

- Seamless loops.
- Existing musical arrangements.
- Audio quality.
- Correct civilisation-specific music.
- Voice and music balance.
- Existing sound preferences.
- Reliable playback after pause and resume.

Any solution introducing audible gaps, clipping, unreliable starts or noticeable quality changes should be rejected.

## 3.8 Memory and rendering cleanup

Investigate repeated transitions between:

- Menu and game.
- Different matches.
- Campaign chapters.
- Graphics settings.
- Civilisations.
- Completed and newly started games.

Measure whether memory is correctly released.

## 3.9 Army route finding

Profile existing calculations before changing the routing approach.

Any future improvement must be checked against:

- Walls and gates.
- Bridges.
- Harbours.
- Narrow passages.
- Forests.
- Buildings under construction.
- Crowded settlements.
- Mixed military formations.
- Land and water restrictions.

## 3.10 Deferred performance work

Campaign download separation is deferred unless measurements demonstrate a meaningful startup problem.

### Phase 3 completion criteria

- Representative scenes have been measured before and after.
- Significant performance bottlenecks have been addressed.
- No unintended gameplay changes are detected.
- Visual comparisons pass the project's mandatory review.
- Music remains seamless.
- Older supported graphics configurations continue working.

---

# 6. Phase 4 — Personality, naming and presentation

**Priority: High for approved changes. Larger redesigns deferred.**

**Claude references:** R2, R10, R11, D6–D11, S4.

## 4.1 Civilisation naming decisions

| Existing name | Final decision |
|---|---|
| Mexicunt Dynasty | **The Mayahem Dynasty** |
| Persianality Disorder | Retain |
| Joan of Arse | Retain |
| The Mingin' Dynasty | Retain |
| Other existing flagged names | Retain |

### Names reserved for future creative use

- Maya Culpa
- Yucan't Even

These would work particularly well as headlines, achievements, research names or campaign jokes.

The Mayahem Dynasty change should cover all player-facing references, including:

- Civilisation selection.
- Loading screens.
- Technology descriptions.
- Menus.
- Results.
- Campaign references.
- Tutorials.
- Interface text.
- Approved dialogue references where applicable.
- Promotional material.

Preserve internal identifiers and save compatibility.

Where existing recordings contain an outdated name, identify the affected queen and manuscript IDs and obtain approved replacement recordings before release.

## 4.2 Content rules

Update future writing guidance to reflect the owner's explicit naming decisions.

The existing tone should remain:

- Crude.
- Sassy.
- Camp.
- Irreverent.
- Absurd.
- Deliberately ridiculous.

Retain the ability to deliver warmer and more sophisticated humour within campaigns.

## 4.3 Optional clean names

Expand the existing optional setting to cover:

- Building names.
- Relevant unit names.
- Civilisation names.
- Loading headlines.
- Other appropriate interface names.

The default experience remains unchanged.

Suggested setting description:

> **Clean names**
> Tidy up the names for polite company. The queens themselves remain entirely unsupervised.

The setting should clearly communicate its scope so players understand that mature campaign content and spoken dialogue may remain.

## 4.4 AI-generated content

Retain the existing generated voices and music.

Develop fun, honest acknowledgement of AI-assisted production for future marketing and credits.

Possible promotional direction:

> Artificial intelligence. Genuine attitude.

Maintain all existing queen-specific recording and manuscript approval requirements.

## 4.5 Publishing workflow name

Rename the publishing workflow to:

**Serve Her**

The approved server pun.

Preserve the actual publishing functionality and deployment controls.

## 4.6 Deferred presentation changes

The following remain in the future ideas list:

- Queen selection gallery.
- Animated queen previews.
- Court-specific selection animations.
- Expanded character information.
- Voice previews.
- Additional civilisation personality comparisons.

The current selection experience remains operational and unchanged for now.

---

# 7. Phase 5 — Accessibility and release readiness

**Claude references:** U2–U6, U10–U12.

Accessibility is an ongoing improvement programme. Several straightforward improvements are approved for integration into existing work.

## 5.1 Approved near-term improvements

| Feature | Direction |
|---|---|
| Separate sound effects volume | Add independent control |
| Caption preferences | Improve player control while preserving accessible captions |
| Colour-blind support | Investigate useful visual alternatives |
| Interface scale | Introduce suitable adjustment options |
| Skirmish game speed | Evaluate using established campaign functionality |
| Royal Court keyboard focus | Correct focus management |
| Health indicators | Include information beyond colour |
| Reduced motion | Audit current behaviour and address confirmed gaps |

These changes should preserve default gameplay behaviour.

## 5.2 Deferred accessibility improvements

- Full keyboard-only battlefield interaction.
- Comprehensive small-screen interface redesign.
- Dedicated high-contrast theme.
- Extensive accessibility customisation.
- Translation and localisation expansion.

## 5.3 Remaining release checks

Complete applicable outstanding checks from the current release programme.

### Browser coverage

- Google Chrome.
- Firefox.
- Microsoft Edge.
- WebKit.
- Actual Safari.

### Physical device checks

- Mac trackpad behaviour.
- Laptop battery consumption.
- Performance during sustained gameplay.
- Music and voice listening sessions.
- Fullscreen and window resizing.
- Two-device save synchronisation.

### Gameplay checks

- Matched Medium and Hard comparisons.
- Great Hall damage and warning behaviour.
- Long-running matches.
- Late-game performance.
- Difficulty switching.
- All battle modes.
- Campaign progression.
- Save and recovery situations.
- Offline packages and launchers.

### Explicitly retired

- Xbox Edge testing.
- Xbox-specific development targets.
- Dedicated Xbox controls.
- IdeaPad-specific testing programme.

Existing compatible functionality should be preserved where it benefits supported devices.

---

# 8. Phase 6 — Code health, security and project organisation

**Claude references:** C1, C2, C6–C11, O1, S1–S7.

## 6.1 Protect the owner's personal email

Approved for future implementation.

- Use the appropriate GitHub-provided private author address for future project commits.
- Preserve contribution attribution.
- Preserve existing commit history.
- Avoid changing unrelated repositories or personal settings unnecessarily.

No history rewriting.

## 6.2 Publishing security

- Review GitHub publishing dependencies.
- Pin dependencies appropriately.
- Introduce controlled dependency update monitoring.
- Verify changes before deployment.
- Preserve the existing working deployment process.
- Maintain recovery options for failed releases.

## 6.3 Large source files

Adopt gradual improvements as relevant features are developed.

| Area | Future approach |
|---|---|
| Battle simulation | Separate movement, targeting, damage and siege responsibilities |
| Realm simulation | Separate ownership, settlement and economy responsibilities |
| Campaign records | Organise common validation and campaign-specific records |
| Campaign controls | Divide complex chapter panels |
| Main controls | Separate relevant selection, construction and status functionality |
| Game entry | Separate input, camera and game-loop responsibilities where beneficial |

Avoid a wholesale rewrite.

## 6.4 Shared campaign and skirmish controls

Share genuinely equivalent functionality.

Examples:

- Construction cancellation.
- Resource cost displays.
- Training queue operations.
- Standard buttons.
- Common selection functionality.

Maintain individual components for rules or interfaces unique to a campaign.

## 6.5 Campaign organisation

- Group related campaign scripts together.
- Separate common chapter functionality from individual scenarios.
- Preserve campaign progress and chapter identifiers.
- Preserve all current routes, narrative outcomes and existing saves.

## 6.6 Vikings and Egypt

Bring the original civilisations into alignment with the standard court structure used by the remaining civilisations.

Preserve:

- `fjord`
- `horizon`

Retain all existing gameplay values, models, outfits, abilities, dialogue and saved progression.

## 6.7 Balance configuration

Gradually consolidate adjustable gameplay settings into the appropriate configuration areas.

Do not alter their values during organisational work.

Separate future balance changes into independently measurable development batches.

## 6.8 Additional engineering improvements

- Review risky unchecked assumptions where they occur.
- Expand tests around save validation and campaign encounters.
- Introduce stronger regression testing.
- Apply consistent formatting gradually.
- Avoid unnecessary modifications to unrelated files.
- Keep documentation aligned with actual behaviour.

## 6.9 Project organisation

The historical project evidence is valuable, but the amount of material makes handovers increasingly difficult.

Proposed organisation:

| Document | Responsibility |
|---|---|
| `PROGRESS.md` | Single current development status |
| `CHANGELOG.md` | Dated history and agent handover |
| `DESIGN.md` | Authoritative gameplay and design principles |
| `WORKFLOW.md` | Development and testing procedures |
| Master implementation plan | Approved priorities and owner decisions |
| Maintenance plan | Recurring review procedures |
| Archived development records | Historical evidence and completed work |
| Future ideas register | Deferred concepts and feature proposals |

Additional housekeeping:

- Reduce duplication between live status documents.
- Archive superseded records carefully.
- Keep historical playtest evidence accessible.
- Establish a sustainable approach for large screenshots and trial results.
- Review merged branches and old working copies.
- Preserve personal notes outside Git.
- Avoid deleting historical work or rewriting history without an explicit, separately verified cleanup decision.

### Phase 6 completion criteria

The project should be easier for future AI agents to understand, maintain and extend without introducing behavioural changes.

---

# 9. Phase 7 — Ongoing maintenance and support

**Approved as a documented process.**

No automatic jobs or schedules are being activated at this stage.

## 7.1 Every development batch

- Review project notes.
- Review recent agent handovers.
- Establish the correct working version.
- Run relevant regression tests.
- Check save compatibility.
- Review visuals where applicable.
- Update the changelog.
- Record outstanding work.
- Preserve owner decisions.

## 7.2 Before every release

- Cross-browser testing.
- Existing save compatibility.
- Graphics comparisons.
- Performance comparisons.
- Audio playback and looping.
- Error recovery.
- Menu and settings behaviour.
- Campaign continuity.
- Offline launcher verification where applicable.
- Published build verification.

## 7.3 Monthly technical review

- Outstanding issues.
- Performance trends.
- Dependency updates.
- Publishing reliability.
- Save compatibility.
- Project size.
- Obsolete development records.
- Player feedback.
- Repeated technical failures.

## 7.4 Quarterly creative review

This incorporates your specific request about keeping the game's slang current.

Review:

- Dated slang.
- Loading headlines.
- Outdated jokes.
- Repetitive dialogue.
- Queen personality consistency.
- Current cultural references.
- New creative opportunities.
- Accessibility feedback.
- Civilisation balance.
- Player engagement and preferences.

Keep a record of lines identified for possible refresh.

Changes to spoken material must maintain the manuscript catalogue, approved recordings and character-specific voice requirements.

Avoid unnecessarily replacing jokes simply because they are old. Some jokes deserve to become increasingly ridiculous with age.

## 7.5 Future commercial review

Before significant commercial expansion:

- Review audio permissions and credits.
- Review promotional platform requirements.
- Review AI disclosure and marketing.
- Review privacy and player data.
- Review hosting requirements.
- Review distribution and commercial support.

---

# 10. Phase 8 — Human playtesting and balance

**Status: Deferred until the owner is ready.**

**Claude references:** D1, D2.

No automatic difficulty adjustment or substantial balance change should be made solely because of Claude's original scripted trial results.

Later project trials produced materially different results, and your own extended Medium session demonstrated that longer play can be an intentional choice.

## 8.1 Initial programme

When ready:

- Eight players.
- Four new players.
- Four returning players.
- Approximately 30–60 minutes per session.
- Matched scenarios and controlled comparisons.
- Alternating Medium and Hard openings.
- Existing private testing protocol.
- Anonymous observations.
- No screen recording under the current protocol.

## 8.2 First ten minutes

Observe without unnecessary intervention.

Determine whether players:

- Understand the objective.
- Discover resource collection.
- Know how to construct buildings.
- Understand the first enemy warning.
- Discover age advancement.
- Notice their queen's personality.
- Understand why particular actions are unavailable.
- Feel interested in continuing.

## 8.3 Longer sessions

Distinguish between:

- A player unable to finish a match.
- A player unaware that victory is available.
- A player enjoying an extended building session.
- A genuinely frustrating stalemate.
- A player overwhelmed by enemy pressure.
- A player deliberately experimenting with the game.

## 8.4 Approved balance philosophy

- Keep long games possible.
- Keep leisurely empire building viable.
- Avoid compulsory late-game spending.
- Avoid automatic escalating raids merely to shorten games.
- Preserve the current difficulty settings until better evidence is available.
- Allow future optional objectives and spending opportunities.

---

# 11. Phase 9 — A Monumental Erection

## Official working feature name

**A Monumental Erection**

**Status: Owner-approved future feature.**

This is the largest new single-player gameplay concept approved during the review.

## 9.1 Concept

Every civilisation receives a spectacular, unique, final-age monument.

Construction provides ambitious players with an enormous late-game project and a way to demonstrate the scale and prosperity of their empire.

Monuments also introduce an optional alternative victory condition.

## 9.2 Approved design decisions

| Feature | Decision |
|---|---|
| Available to all 20 civilisations | Yes |
| Unique civilisation-specific appearance | Yes |
| Final-age construction | Yes |
| Significant resource investment | Yes |
| Available without monument victory enabled | Yes |
| Optional countdown victory | Yes |
| Countdown victory enabled by default | No |
| Configurable countdown | Yes |
| AI can construct monuments | Yes |
| AI can achieve monument victory | Yes |
| Enemy can destroy the monument | Yes |
| Destroying the monument cancels its countdown | Yes |

## 9.3 Scenario setup

Proposed settings for the existing match setup screen:

| Setting | Options |
|---|---|
| Monument victory | Off / On |
| Victory countdown | 5 / 10 / 15 / 20 minutes |
| Default countdown | 10 minutes |

Suggested presentation:

> **A Monumental Erection**
> Build your civilisation's ultimate monument and defend it until the countdown ends.
> Size matters. Apparently.

Initially intended for the main empire-building modes.

Snatch Her Weave retains its dedicated victory objective.

## 9.4 Construction mode without victory

When the victory condition is disabled:

- Players can still build their monument.
- The match continues normally.
- Existing victory conditions remain unchanged.
- The monument serves as a prestigious architectural achievement.
- Players can continue expanding their settlements afterwards.

## 9.5 Countdown victory mode

When enabled:

1. A player reaches the final age.
2. The player acquires sufficient resources.
3. Construction begins.
4. The completed monument triggers a countdown.
5. Opponents receive a visible warning.
6. Opponents can organise an attack.
7. The owner must defend the monument.
8. Destruction cancels the countdown.
9. Successful defence results in victory.

## 9.6 AI behaviour

The AI must eventually be capable of:

- Understanding the enabled victory conditions.
- Evaluating whether monument construction is appropriate.
- Saving resources.
- Choosing a suitable location.
- Protecting construction.
- Defending a completed monument.
- Recognising a rival countdown.
- Launching a coordinated response.
- Continuing normal strategy when monument victory is disabled.

## 9.7 Art and personality

Every monument should feel like an architectural culmination of its civilisation.

Potential artistic directions:

- An extravagant Egyptian ceremonial complex.
- A colossal Viking carved monument.
- A fantastical underwater-inspired jellyfish cathedral.
- A monumental illuminated Motherboard structure.
- A Mayahem ceremonial pyramid.

Final designs require individual creative development and the mandatory visual comparison process.

## 9.8 Decisions reserved for the future design session

The concept is approved. These details will need resolving when the feature reaches development.

- Exact resource costs.
- Construction duration.
- Maximum monuments per player.
- Monument footprint.
- Hit points and defensive properties.
- Capture versus destruction.
- Simultaneous countdowns.
- Team victory rules.
- Ties with existing victory conditions.
- Monument-specific rewards.
- Monument-specific queen dialogue and approved recordings.

There is no need to settle these now.

---

# 12. Phase 10 — Future gameplay and creative ideas

These remain available for future development consideration.

## 10.1 Resource market

**Approved for the future ideas list.**

Allow players to exchange surplus resources for resources they need.

Potential design:

- Grain for Timber.
- Timber for Ore.
- Surplus materials for Gold.
- Controlled exchange rates.
- Trading limits or diminishing returns.
- Civilisation-specific market artwork.

Investigate whether it trivialises resource management before implementation.

## 10.2 Additional late-game spending opportunities

| Idea | Status |
|---|---|
| Temporary celebrity guest units | Future idea |
| Expensive royal parades | Future idea |
| Settlement celebrations | Future idea |
| Elaborate queen statues | Future idea |
| Palace improvements | Future idea |
| Temporary elite bodyguards | Future idea |
| Faster paid queen recovery | Future consideration |
| Repeatable military upgrades | Hold pending balance research |
| Compulsory escalating raids | Excluded from current direction |

## 10.3 Civilisation differentiation

**Deferred.**

The longer-term ambition is to make the individual civilisations increasingly distinctive in how they play.

Potential initial experimental group:

| Civilisation | Possible mechanic |
|---|---|
| Higher Jellies | Regeneration near water |
| Motherboard | Connected production networks |
| Dandy Lions | Expanding forests and defensive benefits |
| Vikings | Additional rewards from successful raids |
| Egypt | Overlapping magical influence from obelisks |

These remain exploratory concepts.

Pilot five civilisations before considering significant changes to all 20.

## 10.4 Queen selection gallery

**Deferred to future ideas.**

Potential features:

- Individual queen portraits.
- Animated character preview.
- Civilisation speciality.
- Difficulty guidance.
- Queen personality introduction.
- Approved voice sample.
- Visual indication of future transformations.
- Specialisation comparisons.

Preserve the current selection system until this receives dedicated approval.

## 10.5 Campaign review

Complete personal playthroughs of:

- Bring Your Own Crown / Return to Sender.
- Neighbourhood Takeover.

Then review:

- Narrative pacing.
- Mission variety.
- Queen attachment.
- Campaign humour.
- Switching between protagonists.
- Replay value.
- Branching outcomes.
- Whether individual chapters feel sufficiently distinctive.

No campaign rewriting is currently approved.

---

# 13. Phase 11 — Multiplayer and replays

**Status: Research and planning only. Separate conversation.**

**Claude references:** D15, R6, R7, R8, R9, C3, C4, C5.

Multiplayer is an approved strategic ambition.

No multiplayer architecture has been selected.

## Initial preferred direction

- Private invitation.
- Two players.
- One versus one.
- No mandatory accounts initially.
- Snatch Her Weave as the first technical gameplay candidate.
- Support for ordinary desktop browsers.
- Reconnection after an accidental disconnect.
- Preserve existing single-player functionality.

Using Snatch Her Weave here is a scoped multiplayer experiment. Its status as an alternative single-player mode remains unchanged.

## Research areas

- Multiplayer architecture.
- Hosting.
- Operating costs.
- Browser compatibility.
- Match synchronisation.
- Replays.
- Shared simulation state.
- Player ownership.
- Match recovery.
- Security and privacy.
- Player data.
- Technical feasibility.
- Long-term scalability.
- Impact on the current game.

The full standalone research prompt is included at the end of this response.

---

# 14. Phase 12 — Commercialisation and future expansion

**Status: Later.**

## 12.1 Marketing

Future opportunities include:

- Queen-focused promotional material.
- Campaign trailers.
- Humorous AI production messaging.
- Civilisation introductions.
- Gameplay clips.
- Queen transformation reveals.
- Alternative marketing-friendly naming where required.
- Monument victory promotions.

Retain the game's intended mature identity.

## 12.2 Distribution

Research future suitability for:

- Existing browser distribution.
- Dedicated website hosting.
- Downloadable desktop editions.
- Steam.
- itch.io.
- Other appropriate PC distribution platforms.

Assess actual platform requirements at that time.

## 12.3 Audio

Retain generated voices and music.

Before wider commercial distribution:

- Confirm applicable generation permissions.
- Complete relevant credits.
- Maintain an inventory of generated material.
- Retain approved queen recordings.
- Identify replacements if future distribution requirements necessitate them.

## 12.4 Accounts and player information

Research before any hosted account implementation.

Potential future requirements:

- Player profiles.
- Cloud progression.
- Private save synchronisation.
- Multiplayer identity.
- Account recovery.
- Data deletion.
- Cross-device progression.

Preserve the current ability to play without mandatory registration.

## 12.5 Translation

Deferred indefinitely pending sufficient demand.

The scale of adaptation required for puns, personalities, voice recordings and campaign writing makes this a substantial creative undertaking.

---

# 15. Final owner decision register

The outstanding decisions from our previous discussion are now resolved.

| Decision | Owner-approved outcome |
|---|---|
| Personal email privacy | Use a private address for future commits |
| Snatch Her Weave | Retain as an alternative |
| Main game direction | Building, defence, raiding and conquest |
| Long matches | Preserve |
| Compulsory game shortening | Avoid |
| Monument feature | Approved |
| Monument name | A Monumental Erection |
| Monument construction without victory | Allowed |
| Monument victory | Optional, disabled by default |
| Countdown duration | 5, 10, 15 or 20 minutes |
| Default countdown | 10 minutes |
| AI monument victory | Allowed |
| Maintenance programme | Approved |
| Queen gallery | Future ideas |
| Market trading | Future ideas |
| Civilisation redesign | Later |
| Human testing | Later |
| Multiplayer | Separate research and planning |
| Player data expansion | Research and planning only |
| Generated audio | Retain |
| Xbox | Retired |
| Publishing name | Serve Her |
| Mexican-inspired court | The Mayahem Dynasty |
| Persianality Disorder | Retain |
| Optional clean names | Expand |
| Slang maintenance | Quarterly creative review |

**There are no outstanding owner decisions preventing the preparation of the first implementation batch.**

Detailed future feature design decisions can be resolved when those features reach their respective development phases.

---

# 16. Recommended implementation batches

When you eventually authorise development, I would avoid asking an AI to implement this entire document in one session.

I'd divide it into the following manageable batches.

| Batch | Work |
|---|---|
| 01 | Verify current main, establish baseline and safeguard existing work |
| 02 | Timed automatic saving and recovery copies |
| 03 | Save indicators, failure handling and multiple tabs |
| 04 | Save validation, compatibility and corruption recovery |
| 05 | Cloud synchronisation and offline reliability |
| 06 | Resource consistency audit and interface improvements |
| 07 | Aether, objectives, controls and device notices |
| 08 | Performance measurements and simulation profiling |
| 09 | Graphics optimisation and smoother movement |
| 10 | Audio memory, caching and seamless playback |
| 11 | Mayahem Dynasty, clean names and personality changes |
| 12 | Accessibility improvements |
| 13 | Release regression checks and browser verification |
| 14 | Publishing security, private commit address and Serve Her |
| 15 | Code organisation and targeted engineering improvements |
| 16 | Documentation consolidation and maintenance procedures |
| 17 | Human playtesting, when authorised |
| 18 | A Monumental Erection design and implementation |
| 19+ | Approved future expansion |

Each batch should finish with:

- What was implemented.
- What was deliberately left unchanged.
- What was tested.
- What failed.
- What remains uncertain.
- Evidence of relevant visual comparisons.
- Any decisions required from you.
- An updated handover for the next development session.

---

# 17. Standalone multiplayer research prompt

You can copy everything inside the following box into a new Claude or Codex conversation.

```text
PROJECT: Slayer… I Barely Know Her!
TASK: Independent multiplayer feasibility research, architecture assessment
and prioritised implementation roadmap.

IMPORTANT: RESEARCH AND PLANNING ONLY.

Do not change any game code, configuration, documentation, Git settings,
dependencies, branches, deployed builds, hosting services or project files.

Do not create a prototype, install anything, sign up for services,
create accounts, provision infrastructure or make purchases.

Return your complete findings and recommendations in this conversation.

PROJECT CONTEXT

Slayer… I Barely Know Her! is an existing browser-based real-time strategy
game with a deliberately camp, irreverent, mature drag-queen identity.

The repository is:

https://github.com/qoedk/slayer-i-barely-know-her

The local project may also be available at:

~/Claude/slayer-i-barely-know-her

The current active main working copy may be located under:

output/rival-balance/main

Verify the authoritative current version before drawing conclusions.

Read the applicable project instructions, CLAUDE.md, AGENTS.md,
docs/DESIGN.md, docs/WORKFLOW.md, recent docs/CHANGELOG.md entries,
docs/PROGRESS.md, docs/RELEASE_STATUS.md and relevant architecture,
performance, testing, hosting and account documentation.

Read the following independent review documents available on GitHub:

independent review by claude/2026-12-29 Slayer review report and owner decisions.md

independent review by claude/Context.md

Read the existing hosted account proposal and any other relevant planning
documents before recommending new systems.

This is a read-only research session. Do not update the project's normal
scratch notes, changelog or handover documents during this task.

CURRENT GAME

The game currently includes:

- 20 playable civilisations, each with a distinctive queen.
- Four ages and queen transformations.
- Land, naval and aerial warfare.
- Settlement construction and resource management.
- Research, abilities, magic and defensive structures.
- AI opponents with different difficulty settings and personalities.
- Three battle modes.
- They Came to Slay.
- Strike a Pose.
- Snatch Her Weave.
- Two campaigns.
- Local player progression.
- Local saves and encrypted private save functionality.
- Browser-based desktop gameplay.
- GitHub Pages distribution.
- Existing automated testing and performance measurement systems.

Verify these details against the current source.

The game must continue working as a standalone single-player experience.

Preserving existing saves, progression, purchases, gameplay, visual quality,
music, performance, campaign functionality and player privacy is essential.

The owner wants multiplayer as a future addition.

This research must determine whether multiplayer is technically,
commercially and operationally sensible for this particular game and how
we could introduce it without damaging the existing project.

OWNER'S INITIAL MULTIPLAYER PREFERENCES

The preferred initial scope is:

- Two human players.
- One versus one.
- Private invitation link or private room code.
- Friends playing against each other.
- No mandatory account registration initially.
- Desktop browsers.
- A simple, entertaining setup.
- Reconnection following an accidental disconnect.
- Snatch Her Weave as a possible first technical multiplayer candidate.
- Expansion to the main empire-building battle modes afterwards.

Snatch Her Weave remains an alternative mode in the wider game.

The long-term identity of Slayer is settlement building, strategy, defence,
raiding, progression and conquest.

The owner is interested in eventually supporting larger and more elaborate
multiplayer scenarios if technically and financially sensible.

No multiplayer architecture has been approved.

Do not assume the previous independent review chose the correct approach.

RESEARCH REQUIREMENTS

1. AUDIT THE CURRENT GAME ENGINE

Inspect the actual implementation and explain:

- How the current simulation works.
- How game ticks are handled.
- How maps and terrain are generated.
- How player commands are issued.
- How AI commands are issued.
- How ownership is represented.
- How movement, targeting, combat and projectiles are calculated.
- How randomness is handled.
- How saves are structured.
- How game state is restored.
- How pause, time and speed work.
- How fog of war and player visibility work.
- Which parts assume a single human player.
- Which parts currently assume a human versus an AI rival.
- Which parts rely on shared global state.
- Which menus or interface components directly change gameplay state.
- Which parts could be reused for multiplayer.
- Which parts would require significant changes.

Provide specific file references and explain findings in language a
non-technical game owner can understand.

Distinguish confirmed problems from theoretical concerns.

2. INVESTIGATE THE ORIGINAL REVIEW FINDINGS

Address all eight multiplayer-related findings from Claude's independent
review:

D15 - Multiplayer opportunity and feasibility.

R6 - Shared global map data and configuration.

R7 - Commands lacking player identity and simulation tick information.

R8 - Missing replay recording and match-state comparison.

R9 - Interface components directly changing simulation state.

C3 - Insufficient determinism testing.

C4 - Potential differences in numerical calculations between browsers.

C5 - Inconsistent resolution of equally valid targets and decisions.

Explain each finding using simple gameplay examples.

Determine which findings are relevant to each possible multiplayer
architecture.

Do not assume that every proposed engine refactor is necessary until
the architecture has been selected.

Include any additional significant findings discovered during your review.

3. COMPARE MULTIPLAYER ARCHITECTURES

Research at least the following approaches:

A. Deterministic lockstep.

Each connected player runs the same simulation and exchanges commands.

B. Authoritative dedicated server.

A central server runs the simulation and clients receive appropriate
game-state updates.

C. Player-hosted authoritative simulation.

One player hosts the match and the other connects to that player.

D. Hybrid approaches.

Consider combinations of these systems where appropriate, including
relay services, managed multiplayer infrastructure and server-assisted
peer-to-peer connections.

E. Any other approach you genuinely believe is more suitable.

For each approach, explain:

- How it works using simple language.
- Suitability for an RTS of this scale.
- Compatibility with the existing codebase.
- Initial engineering effort.
- Continuing maintenance effort.
- Hosting and service requirements.
- Latency and responsiveness.
- Bandwidth and network requirements.
- Handling large armies and developed settlements.
- Browser compatibility.
- Reconnection and match recovery.
- What happens if a player closes their browser.
- What happens if the host disconnects.
- Fairness and cheating considerations.
- Player privacy.
- Fog-of-war implications.
- Cost.
- Scalability.
- Long-term technical risks.
- Impact on performance and visual quality.
- Impact on the existing single-player game.

Provide a clear comparison table and give an independent recommendation.

Do not simply recommend the most technically sophisticated option.

Identify the simplest robust solution that meets the owner's actual needs.

4. RESEARCH CURRENT HOSTING AND SERVICE OPTIONS

Use current external research and official provider documentation.

Evaluate appropriate options such as:

- Existing GitHub Pages combined with a separate multiplayer service.
- WebSocket-based game servers.
- WebRTC-based connections.
- Signalling, STUN and TURN requirements where applicable.
- Managed real-time multiplayer services.
- Cloudflare Workers and Durable Objects where suitable.
- Fly.io.
- Railway.
- Render.
- DigitalOcean.
- Colyseus.
- PartyKit or its current supported equivalents.
- Nakama.
- Firebase or Supabase where relevant.
- Other current providers you consider suitable.
- Self-hosted or inexpensive virtual private servers.

Do not assume every listed provider is appropriate.

Determine which options remain actively supported, commercially
available and technically compatible with this project.

Research whether the existing GitHub Pages distribution can remain in
place while multiplayer services operate separately.

Explain any required hosting-policy, browser connection, HTTPS,
cross-origin or deployment changes at a planning level.

Provide direct links to current official documentation and pricing.

Clearly identify the date on which pricing and product availability
were checked.

5. PROVIDE REALISTIC COST ESTIMATES

Estimate indicative costs for:

- Development and private testing.
- Two friends playing occasionally.
- 10 simultaneous matches.
- 50 simultaneous matches.
- 100 simultaneous matches.
- 500 simultaneous matches.
- 1,000 simultaneous matches.

Assume two players per match initially.

Provide:

- Monthly infrastructure estimates.
- Estimated bandwidth assumptions.
- Relevant server CPU and memory assumptions.
- Storage assumptions.
- Relay costs where relevant.
- Free-tier restrictions.
- Potential unexpected charges.
- Regional hosting considerations.
- Cost-control recommendations.

Use an appropriate range when exact measurements are unavailable.

Present costs primarily in EUR and include USD where service pricing
is quoted in USD.

Separate verified provider prices from estimated game resource usage.

Do not invent precision.

Explain whether a private multiplayer beta could realistically be
operated at little or no monthly cost.

6. REPLAY SYSTEM

Investigate whether a standalone replay and match-recording system would
benefit the existing game before multiplayer is implemented.

Consider:

- Recording match setup and initial seed.
- Recording gameplay commands.
- Game version information.
- Player identity and command timing.
- Reconstructing matches.
- Comparing game state at defined intervals.
- Loading a save during a replay.
- Compatibility with future game updates.
- Replay file size.
- Local storage.
- Replay sharing.
- Privacy.
- Spectator mode.
- Post-match analysis.
- Bug reporting.
- AI balance testing.
- Automated regression testing.

Explain which replay systems suit each multiplayer architecture.

Recommend whether replay functionality should be developed before,
alongside or after multiplayer.

7. DETERMINISM AND CROSS-BROWSER TESTING

Design a proposed testing methodology covering:

- Google Chrome.
- Mozilla Firefox.
- Microsoft Edge.
- WebKit.
- Actual Apple Safari on macOS.

The owner specifically wants real Safari included.

Propose how to establish whether two separate game instances produce
the same outcomes given identical starting conditions and commands.

Include:

- Multiple maps.
- Multiple civilisations.
- Different seeds.
- Movement.
- Construction.
- Resource collection.
- Research.
- Land battles.
- Naval combat.
- Aircraft.
- Queen abilities.
- AI-controlled opponents.
- Save and reload during a match.
- Long-running games.
- Large army situations.
- Equally distant targets.
- Different frame rates.
- Different computer performance.
- Background browser tabs.
- Network delays and interruptions.

Explain how discrepancies would be identified, recorded and diagnosed.

Provide a clear approach to testing the existing concerns about numerical
rounding and inconsistent target selection.

This is test planning only.

Do not write or execute new tests during this research task.

8. MULTIPLAYER PLAYER EXPERIENCE

Design a simple player journey.

Include:

- Main menu entry.
- Creating a private game.
- Inviting a friend.
- Joining by link or room code.
- Choosing a queen and civilisation.
- Choosing a map.
- Choosing a battle mode.
- Selecting starting conditions.
- Ready-up process.
- Starting the match.
- Pausing.
- Reconnecting.
- Leaving a match.
- Surrender.
- Victory and defeat.
- Rematch.
- Returning to single-player.

Consider whether anonymous display names or temporary guest identities
would be sufficient.

Explain how to handle two players selecting the same civilisation.

Recommend whether multiplayer should allow existing progression, cosmetics,
purchases and gameplay perks, or whether competitive matches should use
equalised conditions.

Preserve the game's existing sassy and humorous personality.

Do not generate new artwork or implement interface changes.

9. SECURITY, PRIVACY AND ACCOUNTS

Research appropriate defensive design and player-data protections.

Include:

- Whether accounts are genuinely required.
- Private invitations.
- Room access controls.
- Guest identities.
- Secure handling of player commands.
- Preventing inappropriate access to private matches.
- Connection abuse and rate limiting.
- Protecting player information.
- Minimising personal data collection.
- Data retention.
- Player deletion requests.
- Safe handling of existing local saves.
- Existing encrypted save functionality.
- Separation between local single-player data and multiplayer data.
- Future hosted profiles.
- Fairness and cheating mitigation.
- Appropriate service monitoring.

Review the existing hosted account proposal.

Explain privacy and security implications for the recommended approach.

Do not conduct offensive security testing or attempt to bypass any
existing protections.

10. PERFORMANCE AND SCALE

The game includes complex 3D environments and potentially large armies.

Multiplayer must not introduce unnecessary visual degradation.

Assess:

- Additional CPU load.
- Additional memory usage.
- Network update frequency.
- Expected bandwidth.
- Match simulation cost.
- Large battles.
- Slow player devices.
- Players with different graphics settings.
- Players with different connection quality.
- Long matches.
- Worldwide players.
- Whether a slower computer would affect everyone else.

Recommend performance and capacity tests required before public release.

Identify the limitations that cannot be established without a future
authorised prototype.

11. FUTURE MULTIPLAYER POSSIBILITIES

Evaluate, without adding them to the initial scope:

- Two players versus AI.
- Cooperative skirmishes.
- Free-for-all matches.
- Teams.
- Three or four human players.
- Larger multiplayer games.
- Spectator mode.
- Shared replays.
- Friends lists.
- Public matchmaking.
- Ranked matches.
- Tournaments.
- Private leagues.
- Asynchronous matches where appropriate.
- Multiplayer campaigns.
- Saved multiplayer matches.
- Cross-device continuation.

The owner has also approved a future optional monument victory condition
called A Monumental Erection.

Each civilisation will eventually have a distinctive monument.
Construction will be possible without activating the victory condition.

When monument victory is enabled, completing a monument starts a
configurable countdown of 5, 10, 15 or 20 minutes, with a default of 10.

Opponents can destroy the monument to cancel its countdown.

Consider future multiplayer compatibility with this system.

Do not expand the initial multiplayer project unnecessarily.

12. IMPLEMENTATION ROADMAP

Produce a proposed phased development plan after evaluating the research.

Potential stages may include:

- Baseline verification.
- Architecture decision.
- Engine preparation.
- Improved command recording.
- Replay support.
- Simulation testing.
- Network prototype.
- Private two-player game.
- Lobby and invitation experience.
- Reconnection and reliability.
- Additional battle modes.
- Private multiplayer beta.
- Public multiplayer readiness.

Adjust these stages according to your findings.

For every phase include:

- Objective.
- Work required.
- Dependencies.
- Existing files or systems affected.
- What remains unchanged.
- Relative engineering complexity.
- Indicative development effort range.
- Technical risks.
- Required regression tests.
- Completion criteria.
- Rollback or isolation approach.
- Decisions required from the owner.

Separate essential work from optional improvements.

Identify work that benefits the existing single-player game regardless
of whether multiplayer is eventually approved.

13. HONEST FEASIBILITY ASSESSMENT

Answer these questions directly:

- Is multiplayer realistically achievable for this game?
- Is it sensible for a project maintained primarily through AI-assisted
  development by an owner who is not a full-time game engineer?
- Would it require rewriting the entire engine?
- Which parts are already useful?
- Which parts represent the largest risks?
- Can the game remain hosted on GitHub Pages?
- Can a basic private multiplayer experience be affordable?
- Could it operate without accounts?
- Would you start with Snatch Her Weave?
- What would you recommend as the absolute smallest worthwhile prototype?
- What might make you recommend abandoning or postponing multiplayer?
- What should we definitely avoid doing?
- How can we protect the existing game throughout this work?

14. REQUIRED OUTPUT

Return the research in the following structure:

A. Executive summary in plain English.

B. Your independent recommendation.

C. Current engine readiness assessment.

D. Architecture comparison table.

E. Hosting and service comparison.

F. Cost estimates.

G. Replay recommendations.

H. Cross-browser and simulation testing plan.

I. Proposed player experience.

J. Player data, privacy and security recommendations.

K. Prioritised phased implementation roadmap.

L. Risks and important unknowns.

M. Decisions requiring owner approval.

N. Deferred multiplayer ideas.

O. Sources and official documentation.

Write for an owner who understands the game intimately but does not
necessarily understand multiplayer engineering terminology.

Explain technical concepts using relatable examples from Slayer.

Use simple language, clear tables and concrete recommendations.

Challenge assumptions where warranted.

Distinguish confirmed facts, estimates, hypotheses and recommendations.

I want to understand the options and make informed decisions before
authorising any development.

FINAL REMINDER

This is research and planning only.

Do not implement anything.

Do not change the game.

Do not modify documentation.

Do not create project files.

Do not create accounts or infrastructure.

Do not deploy anything.

Return all research and recommendations directly in the conversation.
```

---

## Where we stand

I think this gives us a very sensible roadmap for the next stage of Slayer.

We have addressed Claude's findings, preserved your creative decisions, separated genuine reliability problems from speculative improvements and established a future direction that doesn't unnecessarily disrupt the existing game.

We also have two particularly exciting longer-term projects:

- **Multiplayer**, subject to its independent research.
- **A Monumental Erection**, which I think could become one of the most entertaining additions to the entire game.

For now, the first development priority remains protecting players' progress.

**Planning only.** Saving this handover does not authorise implementation, research, deployment or scheduled work.
