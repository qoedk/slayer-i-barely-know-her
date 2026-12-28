# Gameplay performance reports

Recording starts with the match. The overlay starts hidden. Open **Performance & diagnostics** in the guide or **Pause → Diagnostics** to change either setting. Turning recording off keeps existing measurements until reset or page exit. The overlay resets between matches. The recording preference persists and the local play log retains summaries of recorded matches.

* Press **F3** to toggle FPS. The detailed overlay also shows draw calls, triangles, simulation time per tick, draw submission time per frame and player soldiers. These values update about once a second.
* Press **Shift + F3** when something feels slow. If possible, play for ten more seconds to capture the recovery. The pause menu can also mark the last recorded moment.
* Press **P**, choose **Diagnostics**, expand **Performance & diagnostics** and choose **Download performance report**. This also works at the end of the match. Download before loading a save, restarting, or closing the page.
* Unzip the file and open **summary.html** locally. To share the underlying data with a developer, send the ZIP yourself. The game never uploads these reports.

## Report a problem

In Pause or the results screen, open **Diagnostics → Report a problem**. Choose **Copy report**. If the browser blocks copying, use the device's Copy command on the selected text. The game fills in the build, random match ID, elapsed game time, courts, battle, format, difficulty, terrain and seed. Each new session gets a new ID, independent of the time and device.

Use the [public issue template](https://github.com/qoedk/slayer-i-barely-know-her/issues/new?template=gameplay.md). Paste the report, add the steps and what you saw and expected. For a startup issue, fill in whatever details you have. GitHub handles posting and may require a sign-in. A tester can also give the text directly to the person running their playtest. No GitHub account is needed to play, save, copy or download.

The game sends nothing automatically. Do not share personal details, game saves, vaults, private URLs, passwords or recovery keys. A diagnostic ZIP is optional. Only share material you are comfortable making public.

## Resource ledger

New local play logs include an optional `economy` section. Each court has separate `stock` and `cargo` totals. A loaded boat or worker counts as cargo until delivery. Income and spending are gross amounts, so a sale and purchase in the same tick remain visible. For each resource, `difference` equals closing minus opening minus income plus spending. Any nonzero value warrants investigation. `byReason` gives signed totals for each source or use.

Rival outposts use the capital ledger. Look for `sharedWithRival` in town samples. An independent or allied court has its own ledger. Loading a save starts a new accounting period with existing balances and cargo. Existing play logs have no historical transaction stream. For individual postings use `bun tools/economy-audit.ts 2700` and see [Phase C](PHASE-C.md).

## What is shared

The ZIP includes map seed, numeric match options, graphics settings, game build, frame statistics, camera and gameplay counters. Browser and hardware details are off by default. Selecting **Include device and browser details in the ZIP** adds browser version, platform, available hardware details and GPU model when available. With the box unchecked, `hardware.json` contains only an `included` flag set to false. These can identify a device or match. Review the files before sharing. Names, saves, URL, keystrokes, error messages, screenshots and audio are excluded. The balance play log is separate.

## Match the two exports

Download **Pause → Diagnostics → Play log → Download play log** as well as the performance ZIP. Match `session.json`’s `matchId` to the play log entry’s `id`. Reloading starts another entry, even at the same seed. For older files without IDs check build, settings, start time, tick and duration. Leave the attribution open if they do not establish a match.

The ZIP’s `match-performance.json` holds the active match history. Version 2 of the play log keeps roughly ten-second intervals, merging adjacent rows at 360. Check reported omissions, difficulty changes, lethal groups, occupation and individual towns. A capital site count omits outposts. A final sample may precede the export. See the [playtest review](PLAYTEST-2026-12-15.md) for the separate startup and battle captures.

### Review a single attempt locally

The play log covers several recent attempts. The separate ZIP describes the current one. Before restarting, changing court or loading a save, download both files in the same pause. Mark a slowdown with **Shift + F3** during play. In a separate note, record the rough game time and what felt confusing, slow or unfair. Keep hardware details off unless they are relevant and you choose to include them.

With Python 3, run the [local comparison](../tools/review-session.py) from a checkout. Substitute the two file paths. It reads the three required JSON files directly from the ZIP and writes a summary to the terminal. It leaves out the other matches, wall-clock dates, browser details and match ID. Review the output before sharing it.

```sh
python3 tools/review-session.py play-log.json performance.zip
```

The two version 2 reports must agree on their match ID, build, seed, mode, battle, terrain and courts. A shared seed alone cannot identify a play session. Use `--all-samples` for every recorded snapshot. By default the summary keeps the first and last sample, plus the first available sample at or after minutes 5, 12, 15, 25 and 40. An early export may precede the first sample. Look at the actual sample times and the omitted counters.

Each snapshot covers the main armies, the two Hall indicators, ages and the rival’s resources, crew, buildings, ships and living outposts. The home figure tracks health. The main rival’s figure tracks remaining occupation progress. The play log takes these samples every 30 game seconds and at the end of the match. The ledger contains actual spending and deliveries over the recorded period. In older builds such as 050fa9f, `fallen` counts units leaving the observed roster and can include disbanding. The comparison reads the common fields available in those reports. It cannot reconstruct missing rival decisions.

A raid event records a warning. Check building damage and losses for the consequences. The slowest performance windows include simulation ticks. Use 20 ticks per game second to align those windows with the snapshots, including when a match has been resumed.

## Reading the evidence

Use endMs to align the CSV files by active recording time. Pauses, hidden tabs and disabled recording break the frame clock. A short interval can appear at the end of a recording segment.

* session.json gives totals and limits. Frame percentiles and low FPS estimates use 1 ms bins capped at 5 seconds. Low FPS is 1,000 divided by the mean duration of the slowest 1% or 0.1% of intervals. worstMs preserves the actual longest measured interval.
* timeline.csv records frame counts, average FPS, worst frame, time inside the game callback and elapsed time beyond the simulation delta cap. clampedMs measures discarded wall time. It does not imply pending ticks.
* simulation.csv gives total update time including command processing and match checks. Divide by ticks for an estimate per tick. Soldiers and moving refer to the player's army. Guards and other town troops are counted separately.
* rendering.csv gives the last frame's aggregate renderer counters, camera and buffer size. drawMs totals time spent inside the draw function, including possible waits. CPU, simulation and draw intervals overlap. GPU pass timing requires separate profiling.
* memory.csv records renderer resource counts and optional JavaScript heap samples. Missing heap support leaves a blank column. A single high sample cannot establish a leak.
* frames.csv retains up to 60 seconds or 24,000 intervals. The timeline keeps 3,600 intervals. Session totals continue beyond the rolling window.
* incidents.json keeps the last 100 events with up to ten seconds on either side from the retained timeline. Two consecutive intervals below 45 FPS trigger a warning, with escalation below 30 and 15. A single frame at least 500 ms or a fall of more than 40% from the previous interval can trigger separate events with ten-second cooldowns. Low refresh rates or browser limits can also trigger events.
* errors.json keeps the latest 32 error categories and active times. No exception text or stack traces are collected.

For comparable runs, keep the same map, seed, camera, graphics and resolution. Benchmark both settings with the overlay hidden and reverse the order on a repeat run. See [performance checks](PERFORMANCE.md).

## Release checks on 15 December 2026

Compared with 0323992, all six fixed-clock PNGs and their game snapshots matched exactly. In Chrome at 1280 × 720, with the overlay hidden and five seconds per scene, the four ordinary views averaged 60 FPS with recording on and off. The two forest pairs measured 22.38 vs 22.33 and 22.92 vs 22.85 FPS (on vs off). The harbour march varied widely at 33.29 vs 33.89 and 36.76 vs 13.36 FPS. The runs used on/off/off/on order. These short samples do not establish zero overhead or an improvement. The optional overlay and ZIP export were tested separately from playback timing.
