# What reached local main · 28 December 2026

Work from the existing main checkout. In the original project folder, run `git worktree list` and use the path labelled `[main]`. On the development Mac this is `output/rival-balance/main`. The top-level folder still contains an older checkout with local edits. **Keep the output folders.** They include live repositories, player material, offline releases and the preservation copies.

## How to verify the integration

- `git merge-base --is-ancestor 98b6839 main` checks the laptop and reporting work. Merge `2d145d8` also retains the [rival changes](RIVAL_BALANCE.md), [Xbox handover](XBOX_EDGE_HANDOVER.md) and [consolidated plan](CONSOLIDATED_PLAN.md). Its game and public assets match `d57dfd4`. Both sides of the diagnostics guide and both changelog histories survive.
- Merge `8305681` retained the campaign history. `git merge-base --is-ancestor f615fa0 main` checks both stories, their implementation, approved recordings and escape trial records. See the [campaign notes](../campaigns/HANDOVER.md). Keep the original story branch as a historical checkpoint.
- `git branch --no-merged main` checks the remaining local branch tips in the primary repository. Use `git status -sb` in each worktree for its separate working state. These checks do not cover the separate trial repositories.
- The public revision at the start of this work was `050fa9f`. Local integration does not publish a release. Pushing main starts the Pages workflow.

## Review merged during testing

The [independent review](CONSOLIDATED_PLAN.md#independent-review--29-december) reached main through [PR #3](https://github.com/qoedk/slayer-i-barely-know-her/pull/3) at `d67e4de`. The diff from `6ef608f` contains two review documents and a changelog entry. A fast-forward retained the four local tracking edits. The production files match after replacing just the displayed revision. See the [live checks](RELEASE_STATUS.md#verified-deployments).

## What was preserved separately

Before merging, all four local repositories were inventoried. Across 39 registered worktrees, 155 outstanding project files were copied from disk with SHA-256 checksums. These comprise 69 primary, 83 release and three earlier game files. Seven stashes added 54 file snapshots. The local archive includes 21 working, stash and index patches. Both incremental history bundles passed Git verification. They require their base history. Keep the original repositories and refs as well.

The private inventory, manifests and bundles are in the original project's `output/consolidation-20261228` and `backup/` beneath it. The original path list is in `output/rival-balance/GIT-INVENTORY-2026-12-28.md`. These are recovery material for outstanding project files. Ignored dependencies, live output directories, credentials, personal scratch notes and private playtest exports stay in place outside the project history.

| Source | Decision on local main |
|---|---|
| Outer `codex/mexicana` at `43f2b10` | Keep all 41 tracked edits and 17 untracked files in their original checkout. Of 58 files, 16 matched pre-merge main exactly and 21 matched an earlier revision. Reviewed the other 21 against the later game and design work. The old 17-court tuning and geography are covered by `33d8cf6`, subsequent fixes and 20-court layouts. Retain the current equipment, continuous gathering, Royal Air Wings, court designs, stairs, landings and campaign briefs. The 27 December update describes older performance and verification runs. See [performance](PERFORMANCE.md), [air wings](AIR_WINGS.md) and [three courts](THREE_COURTS.md). Keep the old screenshot, draft manuscript and local notes private. |
| Temporary court checks at `832ffca` | Preserve ten render and ground-cover prototype files. Use the reviewed [garden implementation](GROUND_COVER.md) from `17bd985` and `610c269`, including plate clearing and demolition. Keep the separate preview configuration local. |
| Primary stash `88d8352` | Earlier Ravenfjord visual pass. Preserve the trial. `ff20a49` and later court passes expand the trades, troops, royal clothing and fleet. Reapplying this stash would replace newer art. |
| Separate release repository | Readiness `98b6839` is the same commit. Its nine other lines of development contain 17 trial commits. Use `69e271c` for beards, `a92d9f9` for meadow searches, `76171e0` for escort attacks, `59c3705` for strategic follow-up, `41b7834` for the first chariot opening, `c40465b` for blocked marches and `0ad96fa` for remembered sentries. Keep rejected muster and breach variants, controls and diagnostic probes as comparison evidence. [Release trials](RELEASE_TRIALS.md) records the decisions and measurements. |
| Release stashes | Retain the Pelagia and Axiom worker pilots (`5457ae4`, `724a139`), earlier startup and graphics work (`bdc6b3e`, `d8b1a2c`), mixed performance and UI work (`94403b8`) and resize regression (`e3b36a3`). Current worker art, compact Xbox fallback, measured tools and the ResizeObserver assertion in `tests/commands.spec.ts` take precedence. |
| Separate game and comparison checkouts | `1e8a294` and `33d8cf6` are experimental controls. Retain the game fixtures for old match comparisons. Leave the clean comparison tree intact. |
| Remote-only history | The two Codex branches are ancestors. Two old PRs were merged. Keep the five Claude tips listed in the [original inventory](CONSOLIDATED_PLAN.md#repository-inventory-and-cleanup-decisions) for reference. The separate trailer materials and historical art removal are outside the game integration. |

No worktree, branch, stash, tag, player save, offline launcher or remote history needs removal for this consolidation.

## Campaign compatibility on main

The merge combines the newer renderer, gardens, group controls, worker protection, difficulty and recovery logic with chapter-specific commands, ownership, movement and visibility. A graphics retry reopens the story. Captives stay out of skirmish target lists. Story missions hide and reject the normal disband command. The story stage uses the current queen models, including Hippolyta's hands, Stella's streamers and Dee Frag’s tools. Ordinary games keep the existing models. No extra voice or score was generated.

The original Crown 6 field had five stops. A current game has an extra gun or gate objective. A valid older checkpoint finishes the original route, with the original cavalry coordinates, escort order, garrisons and reinforcements. Fresh entries and replays use the revised prison. Both paths keep the existing version 1 records. A missing prison object on a field with prison ownership, a service gate or inconsistent rescues remains invalid. A retry must match its parent route. Avoid invoking chapter recovery on a valid older field.

The [campaign handover](../campaigns/HANDOVER.md) distinguishes the original branch from the [integrated results](../campaigns/QUALIFICATION.md). Both campaigns reached the public beta in [Phase 4](RELEASE_STATUS.md#verified-deployments). Use the [phase tracker](PROGRESS.md) for whole-game results and the remaining physical checks.
