# Slayer… I Barely Know Her! · Tester plan

29 December 2026. This plan says who should test the game next, where to find them, and what must change in the
game before each wider round. It sits above the [private playtest guide](BETA_TEST.md), which is the script for
one session, and beside the [release checklist](RELEASE_STATUS.md), which records what is live.

Prices and community details come from a web search on 29 December 2026. They are from vendor pages and
listing sites and have not been confirmed with the vendors. Check them before spending money.

## Where the game stands

- The beta is public on [GitHub Pages](https://qoedk.github.io/slayer-i-barely-know-her/). Anyone with the link
  can play as a guest. There is nothing to install.
- Automated cover is broad: 1,543 tests, 424 Chrome checks and samples in Firefox and WebKit.
- A tester can already send a report through **Pause → Diagnostics → Report a problem**, and can download a play
  log and a performance report. Nothing leaves the browser unless the tester sends it.
- Almost every open item in the [phase tracker](PROGRESS.md) needs a person or a device: eight first sessions,
  five Library visits, the tutorial with a newcomer, trackpads, a listener, two-device saves and Xbox Edge.

So the next step is people, in small numbers, before any wider push.

## The levels at a glance

| Level | Who | How many | Cost | Main question |
| --- | --- | --- | --- | --- |
| 1 | People you know, watched | 8 to 10 | Free | Can a newcomer play without help? |
| 2 | Invited strategy players, unwatched | 10 to 30 | Free | Is a full match fun and fair? |
| 3 | Paid first-time players, recorded | 5 to 10 | About 50 to 1,200 US dollars | Where do strangers stall in the first ten minutes? |
| 4 | Open public beta | Hundreds | Free | Does it hold up on unknown hardware and at volume? |
| 5 | Steam Playtest | Hundreds to thousands | 100 US dollars plus the wrapper work | Does the installed version work, and is there an audience? |
| 6 | Multiplayer test | Pairs | Free | Do two machines stay in step? |

Level 3 is optional and can run at any point after level 1. Levels 5 and 6 only matter if a Steam release or
multiplayer is going ahead.

## Level 1 · Watched sessions with people you know

**Who and where.** Friends, family and colleagues, in the room or on a video call with their screen shared. Four
new players and four returning ones, as [the guide](BETA_TEST.md#set-up-the-pairs) sets out. Stay silent and take
notes. Ten people is enough for a first round.

**Changes needed first.** Very little. The game is ready for this level today.

- Freeze the build for the round. The public links always serve the latest beta, so a fix published mid-round
  makes sessions hard to compare. Either hold publication until the round ends or note the revision shown on the
  main menu for every session.
- Finish the paused Phase 5 items that a session would trip over: the same-save check and the offline copy.
- Run the tutorial session from [Phase D](ROADMAP.md#phase-d--guided-first-match) as part of this round.

**Done when.** The eight sessions and five Library visits are recorded, at least four of five newcomers complete
each Library task unaided, and no release blocker from [the guide](BETA_TEST.md#release-blockers) is open.

## Level 2 · Invited strategy players, unwatched

**Who and where.** Ten to thirty people who already play real-time strategy games. Recruit on the itch.io
playtesting board, r/RealTimeStrategy, r/indiegames and the playtesting subreddit, then move them into your own
Discord server with a channel for testers only. Small, focused communities give better feedback than large
general ones. Check each community's rules on self-promotion before posting.

**Changes needed first.** This is the first level where nobody is beside the player, so the game has to explain
the test and collect the answers itself.

1. **A feedback route with no GitHub account.** The current report is copied by hand into a public GitHub issue.
   Add a second route: a link from the report panel to a short form, with the report text ready to paste. A form
   service is a new outside dependency and is the owner's decision.
2. **A tester welcome.** A short panel on the main menu: what to try in this round, how long it takes, how to
   report, and what is known to be broken. The wording goes in `src/i18n/`.
3. **Play logs back from testers.** The log already downloads from the main menu. Ask for it in the welcome
   panel and the form, and pool the files with `bun tools/playlog.ts`.
4. **A plain privacy note.** One paragraph for testers: the game collects nothing, reports and logs are
   voluntary, and GitHub issues are public.
5. **An unsupported-device message.** Check what a phone, a tablet or a machine without WebGL sees, and make
   sure it is a clear sentence rather than a blank page.
6. **Level 1 fixes shipped.** Above all anything that stopped a newcomer in the tutorial or the first match.

**Done when.** Twenty or more full matches have come back with play logs, the same three complaints stop
appearing in new reports, and Medium and Hard have human difficulty ratings to set beside the
[scripted trials](RELEASE_TRIALS.md).

## Level 3 · Paid first-time players, recorded (optional)

**Who and where.** Strangers paid to play for 15 to 60 minutes while recording their screen and voice.

| Service | Rough price | Notes |
| --- | --- | --- |
| Fiverr playtesters | About 50 US dollars a report | Quality varies. Ask for a sample report and pick people who play strategy games. |
| Game Tester | About 5 to 8.50 US dollars a tester | Two sources disagree on the price. Survey answers, not video. |
| Viewport.gg | Tester pay plus 15% | You set the rate. |
| We Playtest Games | 15 US dollars base a session, or 79 a month | Occasional recorded sessions. |
| PlaytestCloud | 120 US dollars a recorded player | Professional video with thinking aloud. An indie plan exists. |

**Changes needed first.** Nothing beyond level 2. Give each tester one fixed link built from the existing launch
options (battle, seed, terrain, court, rival and difficulty) and a written task list taken from
[the guide](BETA_TEST.md#observe-before-giving-hints).

**Limits.** Paid testers are good at showing where a newcomer gets lost. They are poor judges of balance,
because few of them play strategy games for long.

**Done when.** Five recordings show a stranger reaching their first army without outside help.

## Level 4 · Open public beta

**Who and where.** Anyone. An itch.io page that links to or embeds the game, posts in the same communities as
level 2, and a short trailer. itch.io brings modest traffic on its own, so the posts matter more than the page.

**Changes needed first.**

1. **Rights and credits settled.** The [owner items](RELEASE_STATUS.md#wider-launch-decision) are still open:
   credits, music and voice permissions, and the wider launch decision. The repository also has no licence file.
   These come before any promotion.
2. **A performance floor.** The [300-unit march](PERFORMANCE.md) fell short of 60 frames a second and the forest
   crossing on a modest laptop is unverified. Decide the minimum machine, state it on the page and make the game
   choose a safe graphics setting on weaker hardware.
3. **Reports at volume.** Hand-copied reports stop working at hundreds of players. Agree labels, a triage
   routine and a public known-issues list. Decide whether to add opt-in anonymous reporting. That would send
   data off the device, which the game does not do today, so it needs a host, a consent prompt and a change to
   the privacy wording in the README. It is the owner's decision.
4. **A store page.** Screenshots, a trailer of 30 to 60 seconds, a description, system requirements and a
   content note.
5. **Saves that survive updates.** Every public update must keep reading older saves, as the
   [save comparisons](RELEASE_REHEARSAL.md#save-and-repair-comparisons) already check. Keep a rollback build.
6. **The physical checks closed.** Trackpads on the Mac and the IdeaPad, the listener's pass and the two-device
   save transfer.

**Done when.** A fortnight passes with no new release blocker, the crash and freeze reports are flat or falling,
and newcomers finish the tutorial at a rate you are content with.

## Level 5 · Steam Playtest

**What it is.** Steam's own free beta tool. You choose how many people get in, players ask for access from the
store page, and the test does not affect wishlists or reviews. It is for games on Steam, so it needs a Steamworks
account, the 100 US dollar app fee and a version of the game that Steam can install.

**What a desktop-wrapped build means.** Steam installs and launches programs. It cannot launch a web address. A
wrapper is a small desktop program that opens a window and runs the same web game inside it, with all the files
on the player's disk. Electron and Tauri are the usual tools. The game code, the simulation and the art stay as
they are. The existing offline copy and its launchers are a head start.

**Changes needed first.**

1. **The wrapper itself.** A window, full screen, a Quit entry on the main menu, and no browser chrome or
   browser shortcuts leaking through. Electron or Tauri is a new dependency and needs a reason on record.
2. **Everything offline.** No file fetched from the web at run time.
3. **Saves in a real folder.** Browser storage inside a wrapper is easy to lose. Write saves to the user's
   documents or application data folder, and offer to import an existing `.slayer` file from the browser version.
4. **Builds for each system.** Windows first. macOS needs signing and notarisation. Linux covers Steam Deck.
5. **Steam plumbing.** Upload through Steamworks, updates through Steam, and a check that the Steam overlay does
   not swallow game keys.
6. **Graphics on a fixed engine.** The wrapper ships its own browser engine, so test the WebGL 2 path and the
   fallback on that engine and not only in Chrome, Firefox and WebKit.
7. **Store presence.** A capsule image, a trailer, an age rating questionnaire and a privacy statement.

**Done when.** The installed build passes the same release checks as the browser build, and a playtest round on
Steam shows saves, updates and input working on machines you have never seen.

## Level 6 · Multiplayer test

Lockstep multiplayer is a [long-term item](DESIGN.md) and nothing can be tested until it exists. When it does,
the test is different in kind: pairs of players, a desync detector that compares simulation state between the two
machines, replays saved on both sides, and tests across slow and uneven connections. The fixed 20 Hz tick and
seeded randomness are already in place for it.

## Suggested order

1. Now: level 1, with the build frozen.
2. Next: the six level 2 changes, then invite players.
3. Optional: five paid recordings if newcomers are still getting lost.
4. Later: settle rights and the performance floor, then open the beta.
5. Only with a Steam release in mind: the wrapper and Steam Playtest.

## Sources

- [FirstLook: finding playtesters](https://firstlook.gg/blog/how-to-find-more-playtesters)
- [itch.io playtesting board](https://itch.io/board/385447/playtesting-)
- [itch.io: closed betas](https://itch.io/t/54982/how-can-i-host-a-closed-beta-for-my-game) and
  [restricted access for web games](https://itch.io/t/212168/html5-game-using-restricted-access-possible)
- [Steamworks: Steam Playtest](https://partner.steamgames.com/doc/features/playtest)
- [PlaytestCloud pricing](https://playtestcloud.com/pricing)
- [Game Tester for developers](https://gametester.gg/developer)
- [We Playtest Games](https://freedom251.com/apps/we-playtest-games/) and
  [Viewport.gg](https://freedom251.com/apps/viewport-gg/) listings
- [Fiverr game testers](https://block.fiverr.com/hire/game-testing)
- [Wayline: a first alpha with ten players](https://www.wayline.io/blog/playtest-alpha-core-loop-ten-players)
