# Ravenfjord public beta checklist

[Play on GitHub Pages](https://qoedk.github.io/slayer-i-barely-know-her/) · [Original release plan](PUBLIC_READINESS.md) · [Changelog](CHANGELOG.md)

**Current release · public beta.** The version number appears on the main menu. Open the URL to play immediately as a guest. The release plan has eight sections. The table below separates the specific requests players can try. The following two lists explain which checks are still running and which need independent players or equipment.

## Live features

| Area | How to try it | Release evidence |
| --- | --- | --- |
| All 20 courts | Start a new match on a different court’s terrain. Keep a second copy of any earlier game. | Waterfronts, Forge, expansion and rendering integrated over 1e8a294 in 33d8cf6 and febf67c. [Four original saves](GRAPHICS.md#original-save-fixtures) still use their original pier layout. |
| Drag and selection | Drag over the visible bodies of a mixed group, even from a roof. Hold Shift to extend. Save a group with Ctrl or Command and a digit, then press the digit to recall it. | f0f79be. National fixtures exercise eligible troops, unique roles, flying units, matching sites and all hulls. Separate real-pointer checks include a roof, a villager and a soldier. |
| Multiple buildings | Double-click a completed building for matching buildings in view. Triple-click for the whole realm. Pick a recruit or eligible upgrade. | f0f79be. Each eligible producer pays for its own order. Busy or full queues and permanent tower choices remain intact. Towers and wall turrets use the selected specialty. |
| Harbours | Double-click a port to select ports across the realm. Mix ships in each queue. Cancel an individual order and verify the refund. | 7a563e3 and f0f79be. Eight places per port, including the active ship. Fishing capacity is reserved when ordering. |
| Royal Library | Select a room, compare the local model, name, current level, next level, cost and benefit, then queue a study. | d8cbf78. Three places per Library. Independent rooms, named cancellation, refunds and ongoing studies after reload. Building-type research benefits current and future sites. |
| Camera and shortcuts | Pan away from home, press H, then cancel. Q selects the queen, a second Q centres her, F centres immediately and Y toggles the HUD. Remap in Options. | 2477a34. Placement preserves the view through failed attempts, Shift and direct clicks. The active keyboard control keeps focus in WebKit with fc86b19. |
| [Private saves](CLOUD_SAVES.md) | Open Cloud saves and create an encrypted file in a synced folder. Keep the recovery key separate. On another computer choose Unlock a vault and restore to an empty slot. | bd3b7d8, b7f2616, d768588 and 1aecd4c. You can lock during a delayed write. No account or game cookies. The game uses local browser storage for ordinary saves. GitHub Pages [logs visitor IPs](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection). A [local launcher](CLOUD_SAVES.md#playing-without-the-public-host) avoids requests to that host. |
| Continue after quitting | Make a named save, close the browser, reopen the game and use Continue. | When a browser exits before updating its private checkpoint, the menu can now resume a later save of the same match. A restart check completed a lesson step, saved a marching scout, closed and reopened Chrome, won with that scout and started a rematch. |
| Battle types | Pick They Came to Slay for raids, Strike a Pose for sight-led attacks or Snatch Her Weave for a crown contest. Choose Duel, free-for-all or teams independently. | b34fd14, 6bf69df and 5173e7c. The new setup defaults to Strike a Pose. Older setups and lessons retain the raid rules. Crowns travel with their riders on ships and aircraft. |
| [Music](MUSIC.md) and [animals](CREATURES.md) | Change court and terrain, mute, resume, and click the same harbour creature twice. Try clean names. | 3781309 and da9a577. 20 registered scores, 180 court and terrain lookups, 100 distinct dock names and 294 rows in the wider content register. |
| Rival difficulty | Compare the same seed and opening on Medium and Hard. Save the outcome separately from how difficult it felt. | The original and integrated builds have finished 240 scripted trials combined. Rival experiments are separate from the public game. Human players have yet to rate the difficulty. |
| [Graphics](GRAPHICS.md) and [performance](PERFORMANCE.md) | Use WebGL 2 where available. If a browser loses its context, let it restore, then check the selected group and original tick. | 09cf7d2. WebGL 1 fallback, recovery, failed-load retry and paused rendering. a92d9f9 reuses paths across gate layouts. |
| Full screen and tab recovery | Enter full screen, select the queen and exit. On a browser that refuses the request, use the on-screen feedback and keep playing. | ec63663. Entry, exit, denied permission and a simulated hide, return and reload passed against the public URL in Chrome. |
| [Reports](DIAGNOSTICS.md) | Pause or finish a match. Open Diagnostics → Report a problem, review the details and choose whether to share them. | d7ee8c6. No automatic submission. The optional ZIP omits hardware by default. Keep credentials, personal names, recovery keys and saves out of public reports. |

## Remaining engineering checks

| In progress | Next decision |
| --- | --- |
| Rival difficulty | Compare decisions on the same starts and on new seeds. Record unresolved games, the two additional player formats and crown recoveries separately. Keep the existing rules unless the change addresses a repeatable problem. |
| Laptop performance | Repeat matched idle, active and GPU measurements and run the Fae forest and Atlantis economy through hour-long sessions. Verify a save reload at the end of each run. |
| Release rehearsal | Finish the complete combined browser run, repeated save checks, clean browser restart and final public smoke test. Keep the release sheet tied to exact tested revisions. |

## Wider launch decision

Keep the public build available as a beta. A green build establishes that its automated checks passed. Independent player feedback, hardware coverage and rights clearance remain separate decisions.

| Evidence still required | Acceptance |
| --- | --- |
| Physical laptops | Test actual trackpad momentum, pinch, edge pan, system dock and low-battery play on both target laptops. Repeat the same scenes three times on battery. Record brightness, refresh, thermal state, power mode and energy units. |
| Two devices on a synced drive | Confirm full provider sync, open on the second device with both recovery methods, transfer back and retain both divergent copies after offline edits. Browser file tests cannot observe a provider’s remote completion. |
| Human usability | [Eight 30–60 minute new and returning player sessions](BETA_TEST.md). Counterbalance difficulty order. Record the first Library click, instructional clarity, readable attacks, recovery and second attempts. Separate voluntary feedback from game diagnostics. |
| Listening and credits | Review two full loops per score with voices and alerts on both laptops, then review animal names aloud. Check release rights for all masters and voice takes before wider promotion. |
| Feedback before further investment | Use repeatable evidence from the beta to decide further Hard tuning, rival airlifts and the [separate proposed campaigns](../campaigns/README.md). |
