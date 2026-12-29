# Campaigns

29 December 2026 · *Slayer… I Barely Know Her!* · Full spoilers

**Start here for campaign work.** These are two independent stories. Each folder holds the full treatment, the decisions and a brief for building that campaign. Both stories are on existing main and in the [public beta](../docs/RELEASE_STATUS.md#verified-deployments). Use the [current test results](QUALIFICATION.md) and [handover](HANDOVER.md). The earlier branch at `f615fa0` preserves the implementation before integration. [Build both campaigns](BUILD_BOTH.md) is the original commission. See the [Crown trials](Campaign%20-%20Bring%20Your%20Own%20Crown/PROGRESS.md), [Takeover trials](Campaign%20-%20Neighbourhood%20Takeover/PROGRESS.md), [visual comparisons](REVIEW.md) and [save guide](SAVES.md) for current evidence. The owner has approved all 12 Takeover lines. See [dialogue checks](Campaign%20-%20Neighbourhood%20Takeover/PROGRESS.md#28-december--approved-dialogue) for levels, cue conditions and playback tests.

| Campaign | Read the story | Work on the choices | Build just this one |
| --- | --- | --- | --- |
| Bring Your Own Crown · Return to Sender | [8 chapters](Campaign%20-%20Bring%20Your%20Own%20Crown/README.md) · You give your best friend the spare keys. She has already invited every queen away from home. | [Decisions, callbacks and tests](Campaign%20-%20Bring%20Your%20Own%20Crown/DECISIONS.md) | [Build brief](Campaign%20-%20Bring%20Your%20Own%20Crown/BUILD.md) |
| Neighbourhood Takeover | [12 chapters](Campaign%20-%20Neighbourhood%20Takeover/README.md) · Shah and Sari go to war over a chair. The guests start scoring the war. | [Decisions, roles and tests](Campaign%20-%20Neighbourhood%20Takeover/DECISIONS.md) | [Build brief](Campaign%20-%20Neighbourhood%20Takeover/BUILD.md) |

## Start or continue

Choose **Campaigns** from the home screen and select **New campaign** under the story you want. Pick your queen and a different ally for Crown. For Takeover choose Yrsa, Autumn or both as the landowner. Select **Begin**. Each book keeps its own progress.

To return, open the same game address in the same browser profile. Choose **Continue** or **Finish the scene**. **Ending archive** lets you watch a previous ending without changing the saved run. **Chapters** lets you replay a battle. Confirming a replay replaces later decisions and checkpoints. To try the other final tactic, replay just the last chapter. See [save recovery](SAVES.md) before replacing a run.

## Original handoff

This was the original [implementation prompt](BUILD_BOTH.md) in brief. Both campaigns have since been integrated on main. The [handover](HANDOVER.md) and [release record](../docs/RELEASE_STATUS.md) track subsequent work.

```text
Implement both WIP campaigns in this Slayer… I Barely Know Her! workspace. Treat campaigns/BUILD_BOTH.md as my full implementation prompt. Read it and the README.md, DECISIONS.md and BUILD.md in each Campaign - … folder before changing code. Follow the project instructions and preserve the existing work.

Build all 20 chapters as playable RTS missions, including the cast choices, every A/B consequence, both first eliminations, six distinct final battles and all six endings. Earlier orders earn the battle. The final tactic changes how it plays. Keep the two saves independent and make replay recalculate the consequences.

Carry the work through implementation, in-game playtests, exhaustive branch checks, regression tests and an evidence-backed handoff. Keep each campaign’s notes in its own folder. Leave publishing to me.
```

## Where campaign work lives

- Use one folder here per story, named `Campaign - <campaign name>`. Put new scenes, writing decisions, mission notes and playtest findings with the story they belong to. Keep this page for the index, shared rules and cross-campaign handoff.
- Each folder’s `README.md` is the narrative source, including the full endings. Its `DECISIONS.md` describes what the orders do and gives expected results. Its `BUILD.md` directs the implementation and calls out proposed staging, failure and retry details. Update affected files together when a decision changes. Keep the story and its history in one place.
- Game mechanics, shipping text, dialogue, art, evidence and tests still follow the [project workflow](../docs/WORKFLOW.md), [design](../docs/DESIGN.md) and [dialogue bible](../docs/DIALOGUE_BIBLE.md). Link evidence here once it exists. Keep scratch builds and media exports outside the authoring folders. [The Garden Party](../docs/GARDEN_PARTY.md) remains a separate production proposal.

## Following the branches

Early orders decide who helps, who resists and which approaches are open in later battles. Play the common story scenes on either route. When a chapter mentions two possible advantages from an earlier decision, use the one the player earned. A lost battle restarts from that chapter’s last checkpoint. Replaying a chapter to change an order recalculates the later consequences on that run.

| Campaign | Count | What it decides |
| --- | --- | --- |
| Return to Sender, 1 to 7 | Crown, Courts or Pact | Who will fight beside you in chapter 8 and what it costs to win |
| Neighbourhood Takeover, 1 to 3 | Shah or Sari | The majority earns the hostess’s sash and gets eliminated. The other queen competes. |
| Neighbourhood Takeover, 4 to 11 | Judges, Crowd or Street | Whether chapter 12 follows the Contender, the Hostess or the chosen neighbour |

A tie goes to the first order supporting one of the tied leaders. For example, with three for Crown, three for Courts and one for Pact, pass over any opening Pact order and use the first Crown or Courts order. A victory in the final chapter completes that ending. The last tactical order changes the scene you get to see within it.

### Six routes to try

Use **A** for the upper order and **B** for the lower. The pageant routes start with the same three orders so you can see what changes for the same two women. Swap the opening to **AAB** to eliminate Sari instead. Either opening works with all three landowners and all three finales.

| Campaign | Orders before the finale | Final battle | Ending |
| --- | --- | --- | --- |
| Return to Sender | BAAAABB | Occupy the palace and hold the signal tower | The rightful ruler |
| Return to Sender | AAAAABB | Defend three signal masts with the other courts | First-class postage |
| Return to Sender | AABAABB | Steal the standards and evacuate the quay | The last boat |
| Neighbourhood Takeover | AAA · AAAABBBB | Escort the judges through the counterattack | Miss Conquest |
| Neighbourhood Takeover | AAA · AAAAABBB | Reunite the audience in the square | First out, last bow |
| Neighbourhood Takeover | AAA · BAAAABBB | Hold the street and bring two parades through one arch | There goes the neighbourhood |

### Read the endings directly

| Return to Sender | Neighbourhood Takeover |
| --- | --- |
| [Crown · The rightful ruler](Campaign%20-%20Bring%20Your%20Own%20Crown/README.md#crown--the-rightful-ruler) | [Judges · Miss Conquest](Campaign%20-%20Neighbourhood%20Takeover/README.md#judges--miss-conquest) |
| [Courts · First-class postage](Campaign%20-%20Bring%20Your%20Own%20Crown/README.md#courts--first-class-postage) | [Crowd · First out, last bow](Campaign%20-%20Neighbourhood%20Takeover/README.md#crowd--first-out-last-bow) |
| [Pact · The last boat](Campaign%20-%20Bring%20Your%20Own%20Crown/README.md#pact--the-last-boat) | [Street · There goes the neighbourhood](Campaign%20-%20Neighbourhood%20Takeover/README.md#street--there-goes-the-neighbourhood) |

## Handoff for the next chat

**Agreed direction.** Keep both campaigns independent. In BYOC the player picks a favourite allied queen, fights beside her, saves her crown and personally hands her the keys. That same ally sent the invitations to draw the armies away and seize the capitals. In Takeover, pure vanity over a chair starts a war. The guests judge it as a pageant. Rotate perspectives, let the opening decisions eliminate either Shah or Sari, and let the player cast the neighbour. Earlier decisions determine the last battle and its ending.

**Working design.** The individual scenes, chapter counts, three outcomes per campaign, equal weight for each order and earliest-support tiebreak determine the route. Keep the two campaigns’ histories separate. Derive the Hostess, Contender and finale from the ordered choices. Casting the neighbour decides who owns the neighbourhood independently of who wins the pageant. The last tactical choice plays inside the earned battle.

| Orders | First option in each chapter, in order | Second option in each chapter, in order |
| --- | --- | --- |
| BYOC 1 to 7 | Pact, Pact, Courts, Crown, Courts, Courts, Pact | Crown, Crown, Pact, Courts, Crown, Crown, Courts |
| Takeover 1 to 3 | Shah, Sari, Shah | Sari, Shah, Sari |
| Takeover 4 to 11 | Crowd, Judges, Judges, Judges, Crowd, Judges, Judges, Crowd | Street, Crowd, Street, Crowd, Street, Street, Crowd, Street |

**What the story preview covered.** Pick the campaign and cast, choose between two orders per chapter, see who each order supports, undo an order and replay an ending. Switching campaigns keeps each run’s place. The six examples above each allow either final tactic. Two possible eliminations, three deeds, three battles and two tactics give [36 Takeover combinations](QUALIFICATION.md#both-campaign-paths-on-main).

**Original design and regression checks.** Read [the combined build prompt](BUILD_BOTH.md) for the shared campaign screen, cast selection, mission scripting, objectives, AI, checkpoint and replay behaviour, presentation, approved audio and playtests. The two build briefs specify each battle. Verify reloads either side of the first elimination and final battle selection, then change one earlier order and confirm that the correct characters, routes and help reach the new battle.
