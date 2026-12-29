# Campaign checks on main · 29 December 2026

**Contains spoilers for both campaigns.** See the [phase tracker](../docs/PROGRESS.md) for what players can try and [deployment history](../docs/RELEASE_STATUS.md#verified-deployments) for the corresponding public beta. Tests below use isolated profiles or a process-local save store. No player saves are included.

## Escape from the supper

On `849b39e`, `bun tools/storyCasting.ts 6` tested each ordered pair of 20 distinct leads and 19 possible friends twice. The rival was the first remaining court. Orders A and B in each pair shared the same five prior decisions, seed and command delay. Seeds were 9, 79468 or 298784. Delays varied between 0, 30, 60 and 120 ticks. The simulation runs at 20 ticks per second.

| First rescue | Wins | Ticks from rescue to opening, min / median / max | Longest wait for the other rescue | Queen HP at quay | Shots |
|---|---:|---|---:|---:|---:|
| Admirals | 380 | 117 / 156 / 242 | 699 | 155–185 | 2–3 |
| Riders | 380 | 119 / 209 / 309 | 759 | 80–185 | 0 |

[All 760 results](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/prison-cast-849b39e.csv) include 15,751 checkpoint reads. Every party brought two distinct escorts and a living queen to the quay. In the first layout 146 riders could open the grille in exactly the 80 ticks needed to turn the winch. With the new approach every party travelled first. Even the fastest needed 119 ticks. The second release always beat the 1,600-tick deadline.

### Why some times changed

The [32 timing trials](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/prison-32-849b39e.csv) repeat [the earlier run](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/prison-handover.csv) at 0, 60, 120 and 240 ticks of delay across both entrances, both passages and both orders. All 32 won with 512 checkpoint reads. All 16 admiral runs matched exactly. In 15 rider runs at least one timing changed. The 240-tick gallery route after `BAAAA` finished with 95 HP instead of 170. The second rescue took at most 947 ticks across both orders.

[Eight deliberate withdrawals](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/retry-eight-849b39e.csv) reproduced all four royal and four hostage losses at the [original ticks](Campaign%20-%20Bring%20Your%20Own%20Crown/evidence/prison-retry.csv). Each retry kept the order, returned to the split at phase 2 and won without earning an ending. Only the four rider victory times changed.

In an isolated copy of `849b39e`, restoring only `e257903`’s `src/sim/march.ts` and corresponding riding multiplier in `src/sim/battle.ts` reproduced every field in both earlier tables, including the 170 HP. Integrated main applies the mounted speed once, including during pursuit. We retained that shared rule. These runs exercise scripted orders. A player may split or withdraw differently.

### Save compatibility and sound

- Reopened and completed 54 generated saves made with the earlier five-stop route, without asking for an order twice. The reconstructed tick 469 save returned to phase 3 with A committed and finished at tick 936. The archived ending stayed `BAAAABBA`. See [how to recognise old saves](HANDOVER.md#older-crown-6-saves).
- The [browser check](../tests/storyOrchestra.spec.ts) opened the orchestra from a real phase transition, issued the march and observed the live audio calls, objective text and next order. Chrome registered four click transients at offsets 0, 16, 32 and 48 ticks. The old counter rounded down, so the first knock showed zero and the last count never appeared. The corrected display showed 1/4 through 4/4. The gallery path remains silent for that cue.
- The [render checks](REVIEW.md#the-escape-on-integrated-main) use the actual actors. No new speech, recordings, save keys, movement rules or balance changes were needed for the escape. Timing tests establish that the sounds play in sequence. A human listener should judge volume and intelligibility against the score.

### Keyboard and camera checks

The [cinematic test](../tests/storyCuts.spec.ts) opened two genuine chapter records with seed 9. On 1280 × 720, Hippolyta Hotness and Dee Frag took the tables and the orchestra before the admirals. On 1024 × 640 with reduced motion, Casablanca Blanca and Stella Plasma took the signet and gallery before the riders. Both casts had Yrsa Major as rival. The committed choice comes from a completed simulation of that operation.

Left and right arrows moved between the signed plate and the close-up. Reloading kept the correct signature, cast, caption and keyboard focus. At each checked frame the centres of all active buttons were reachable. The matching gun or rider shot was followed by the loaded throne and the stagehands. The cinematic sound observer recorded four knocks during the turn and one clash at the paired gun flash. The reduced-motion frames preserved the passing column and the riders behind the guns. Both records retained the correct rescue order, with no premature ending in history. The tests ran in Chrome on a production build of the changes to `849b39e`.

### Orders on the field

The [field checks](../tools/storyFields.spec.ts) in Chrome used both 1280 × 720 and 1024 × 640 with reduced motion at the smaller size. All 30 scenarios passed on the revised field. The first 14 per width used Japan, Egypt and the Vikings at seed 9. Each loaded an actual march, sought a live post or objective, checked the command strip against the map, stocks and other buttons, then gave a March order. The pictures include the selected units. The last case used joint ownership and the Takeover perimeter to keep the two formerly duplicated fixtures independent.

| What the player sees | Fixture names |
|---|---|
| Cordon, defence at the tables and the signet | `cordon`, `firstTable`, `ring` |
| Captain turning, gallery closed and partway up | `musicbox`, `sideGate`, `galleryOpen` |
| Prisoners, the cutter and the paired guns | `admiralty`, `saddle`, `cutter`, `discharge` |
| Wheel in motion, grille raised and both companies out | `handle`, `lifted`, `release`, `rearguard` |
| Takeover chapter 11, Shah at the perimeter | `opened` |

Use the held count or the moment the guns fire to prepare this checkpoint. The screenshot follows a real pan and the simulation keeps moving while Chrome draws, so the exact frame can vary.

### Following the movement

The [comparisons](REVIEW.md#the-escape-on-integrated-main) follow the same models through the scenes. The local inspection used three separate checks.

- Drove `prisoners` with the simulation through 7,424 ticks across four wins. With an Amazon lead, seed 9 and a 30-tick order delay, Axiom and Pelagia took the orchestra. Egypt and Morocco took the gallery. The horn pivots stayed fixed while the bells turned. The two gun runs fired six paired volleys in total. Restoring after 2, 8 and 14 ticks of each flight reproduced both positions in all 18 cases. The other two runs operated the winch and never fired. A separate in-game capture followed the Japanese lead’s second salvo from tick 560.
- Drew eight shots for each ordered pair 14/19, 13/18, 19/17, 17/13 and 18/1. Inspected 654 frames, sampling every tenth of a second for the first pair and adding the firing and reduced-motion poses. Followed the cuff, ring, lettering, gun flashes, mounted escort, chair sling, deck and crank. The largest measured separation between paired points was under 0.0004 world units, at the crank. The first inspection script looked for the veterans in the prop inventory. Reading their actual troop models fixed that test.
- Compared 20 signatures, all 20 moored ships and the clearance required on each. The first pass exposed collisions with stern roofs and raised decks. A removable wooden platform now sits over the benches. The queen has the forecastle on the junk and cog. The [deck test](../tests/storyDeck.test.ts) checks real hull triangles for obstructions over the platform and the queen’s place. Rechecked the hoist, approach and landing from both sides. None of these adjustments change skirmish boats or the cast selected by the player.
