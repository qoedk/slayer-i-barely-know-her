# Frostholm balance notes

Run `bun tools/balance.ts` to compare three openings against the three active rival settings over six minutes of game time. The opening orders, map, resource quantities and simulation clock are fixed. Every troop, technology and structure has a resource cost. Difficulty changes the timing, composition and priorities of Hilda's orders. Unbothered is the default for players who want to explore without raids.

| Rival | First raid when ready | Maximum party | Post expedition interval |
|---|---:|---:|---:|
| Miss Congeniality, Easy | 180 s | 2 | 160 s |
| Petty LaBelle, Medium | 125 s | 3 | 100 s |
| Mother of All Bitches, Hard | 85 s | 4 | 60 s |

The original Medium and Hard timers both expired before the garrison filled. Both launched at 79 seconds. The revised clocks separate the first waves. A full garrison and the return or defeat of the previous wave still govern departures.

| Opening | Easy | Medium | Hard |
|---|---|---|---|
| Gather only, Yrsa at home | Held, 390 HP | Lost at 161 s | Lost at 115 s |
| Train and rally at the gate | Held, 480 HP | Held, 480 HP | Lost at 201 s |
| Train and attack at 140 s | Won at 177 s | Won at 176 s | Won at 174 s |

The garrison scenario reached Banner in Frostholm at 181, 155 and 153 seconds respectively. The tool also logs deliveries, watchposts held, waves, hall damage and troop counts. Compare deliveries at equal elapsed times, since runs end immediately on victory or defeat.

**Open balance issue** A concentrated early assault beats all three levels. Hard commits more defenders to the field, leaving the hall exposed. Track how often human players exploit this opening before changing the garrison reserve. Also check late-game ore scarcity and first-time players' survival to Banner. These deterministic cases measure pressure and identify exploits. Estimating human win rates requires real matches.

The use of automated RTS scenarios draws on [Toward Automated Game Balance](https://ieeexplore.ieee.org/document/9619032/). This small suite uses scripted openings and direct outcomes.
