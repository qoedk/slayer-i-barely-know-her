# Gameplay performance reports

Recording starts with the match. The overlay starts hidden. Open **Performance & diagnostics** in the guide or **Pause → Diagnostics** to change either setting. Turning recording off keeps existing measurements until reset or page exit. Only the on/off preference persists across matches.

* Press **F3** to toggle FPS. The detailed overlay also shows draw calls, triangles, simulation time per tick, draw submission time per frame and player soldiers. These values update about once a second.
* Press **Shift + F3** when something feels slow. If possible, play for ten more seconds to capture the recovery. The pause menu can also mark the last recorded moment.
* Press **P**, choose **Diagnostics**, expand **Performance & diagnostics** and choose **Download performance report**. This also works at the end of the match. Download before loading a save, restarting, or closing the page.
* Unzip the file and open **summary.html** locally. To share the underlying data with a developer, send the ZIP yourself. The game never uploads these reports.

## What is shared

The ZIP includes browser and hardware information visible to the game, including GPU model when available, map seed, numeric match options, graphics settings, game build, camera and gameplay counters. These can identify a device or match. Review the files before sharing. Names, saves, URL, keystrokes, error messages, screenshots and audio are excluded. The balance play log is separate.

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
