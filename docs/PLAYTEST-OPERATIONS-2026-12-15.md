# AI military operations · 15 December 2026

**The independent court could disrupt the main queen but never won a match.**
The main court won 41 of 108 distinct fixtures by 12 minutes. The other 67 were still
running. Of the 27 Balanced fixtures, 10 ended by 12 minutes and only two more by
25 minutes. All 12 wins went to the main court.

## What to test first

1. **Give the independent court a way to finish.** Its five-unit invasions took
   no halls in 101 ended attempts. Of those, 60 targeted the main court and 41 targeted
   its outposts. The main court sent 7–21 troops and captured a hall in 41 of 68 attempts.
   All 33 main invasions with at least 12 troops succeeded, compared with 8 of 35
   smaller ones. Larger parties also tend to arrive later. This does not establish a
   universal threshold. Test a larger frontier reserve of recruits and a coordinated
   follow-up after a breach. Keep the existing combat stats for that comparison.
2. **Stop sending one soldier to occupy defended towns.** The main queen's outposts
   sent 84 solo invasions. Of those, 68 were wiped out and none helped capture a hall.
   Try holding recruits until a viable party is ready or the main army is already occupying.
3. **Stop rebuilding under an active siege.** In 26 sieges against the main court
   the same party destroyed more than one version of its assigned structure. On Blossom
   Sound, seed 981, Hoarder, dispatch 4, five troops destroyed 34 versions of house 50.
   A replay traced 35 separate house objects at (155, −70) between 264.6 and 344 seconds.
   The builder reused the plot ID before the party's next objective check. Pause construction
   on a threatened plot or mark the assignment complete on demolition. Check
   `src/sim/rival.ts`, `src/sim/operations.ts` and `src/sim/courtCombat.ts`.
4. **Recheck travel and recalls on distant starts.** Of 678 ended skirmishes, 183
   recorded no strike by the assigned party. Log why each recall happened before changing
   pursuit speed or damage. Starting distance and seed moved together in this sample.

## Operation results

Each dispatch counts once by its final objective. Of 1,703 dispatches, 1,251 started as
invasions. Troops changed course on 890 of those, switching to 175 raids, 485 skirmishes
and 230 sieges. The table excludes 77 unfinished dispatches from success and loss rates.

| Final objective | Sent | Ended | Achieved | Success | Troops lost |
| --- | ---: | ---: | ---: | ---: | ---: |
| Raid | 290 | 282 | 132 | 46.8% | 13.6% |
| Skirmish | 691 | 678 | 350 | 51.6% | 11.2% |
| Siege | 361 | 347 | 289 | 83.3% | 13.9% |
| Invasion | 361 | 319 | 44 | 13.8% | 37.7% |

A raid succeeds when at least one worker goes down, a skirmish when at least one
opposing fighter falls and a siege when the assigned structure falls. The party must
have struck the target on that tick. A shared hit can count for both parties. A successful
invasion participated in occupying a hall that fell during that assignment. Three outpost
parties shared captures with the main army, hence 44 credits for 41 victories. Losses
count deaths among the troops assigned to the final objective until it ends, excluding
their journey home. These goals differ in value and difficulty. Equal success rates
would be a poor tuning target.

| Attacker | Raids | Skirmishes | Sieges | Invasions |
| --- | ---: | ---: | ---: | ---: |
| Main court | 25/88 | 175/300 | 76/81 | 41/68 |
| Independent court | 86/112 | 125/295 | 162/197 | 0/101 |
| Main court's outposts | 21/82 | 50/83 | 51/69 | 3/150 |

The independent court's raids and sieges regularly achieved their immediate goals.
The main court could recruit a larger force, found outposts and take a cleared
frontier hall in five seconds. The independent town had to hold the main door for
twelve seconds. These mechanics are plausible contributors to the win gap.
The matches did not isolate their individual effects.

## Maps and personalities

All wins below went to the main court. Each map has twelve fixtures and each named
personality has 27. Operation columns show successes over ended assignments for both
sides combined.

| Map | Wins | Unresolved | Raid | Skirmish | Siege | Invasion |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Shattered Coast | 3 | 9 | 14/36 | 43/90 | 33/40 | 3/34 |
| Sun Delta | 5 | 7 | 15/25 | 45/80 | 25/34 | 5/41 |
| Petal Bay | 8 | 4 | 14/32 | 35/59 | 30/36 | 8/39 |
| Bronze Downs | 4 | 8 | 17/32 | 13/54 | 43/49 | 5/43 |
| Midnight Canopy | 5 | 7 | 15/38 | 48/72 | 32/40 | 6/27 |
| Jade Stair | 2 | 10 | 17/38 | 42/80 | 43/52 | 2/36 |
| Blossom Sound | 6 | 6 | 13/24 | 30/73 | 37/44 | 6/39 |
| Monsoon Gardens | 3 | 9 | 14/30 | 51/93 | 25/28 | 4/29 |
| Mistbound Mount | 5 | 7 | 13/27 | 43/77 | 21/24 | 5/31 |

| Main queen | Wins | Unresolved | Raid | Skirmish | Siege | Invasion |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Balanced | 10 | 17 | 34/66 | 94/179 | 77/91 | 10/93 |
| Warmonger | 11 | 16 | 36/77 | 90/186 | 75/88 | 14/83 |
| Hoarder | 7 | 20 | 30/75 | 89/171 | 70/83 | 7/73 |
| Opportunist | 13 | 14 | 32/64 | 77/142 | 67/85 | 13/70 |

Starting layout had a larger observed spread than personality. Main wins were 25/36
on seed 73, 13/36 on 981 and 3/36 on 2027. Median straight-line door-to-town distances
were 68, 126 and 175 map units respectively. Roads and resource positions also varied.
Three seeds per map and personality are enough to flag patterns, not to rank them reliably.

## Method and reproduction

Ran 135 headless free-for-all fixtures on Hard, with a Viking main court, standard
independent frontier economy, version 2 starts and a 12-minute limit. Only the main
queen has a personality setting. The idle human settlement remained on the map but
was excluded from the planner's choices in the test bundle. Combat, gathering, building,
timing, health and recruitment rules stayed unchanged. The main side can add outposts.
A win requires the other side to have no surviving AI hall. A timeout is unresolved.

Seeded surprise mapped to Warmonger on 981, Hoarder on 73 and Opportunist on 2027.
All 27 runs matched their corresponding named style exactly in the recorded events,
result and end time. They were excluded from pooled figures. The 17 unresolved
Balanced runs were separately replayed to 25 minutes. Their completed events through
12 minutes matched. The extended runs do not enter the main totals.

All primary runs used the same Bun 1.4.5 bundle with SHA-256
`93c503aa13f301e608acd2cd62fa320605821dd0ca16caca6ffb2e39895d522a`.
The longer replay exposed a recorder error where queen ID −1 was mistaken for a worker.
The recorder was corrected and the affected run restarted. No primary fixture hit that error.
The tools below include the correction. Use fresh directories for each new batch.

```sh
bun tools/operation-balance.mjs output/retest-981 1 981 720 3
SLAYER_BUNDLE=output/retest-981/match.mjs bun tools/operation-balance.mjs output/retest-73 1 73 720 3
SLAYER_BUNDLE=output/retest-981/match.mjs bun tools/operation-balance.mjs output/retest-2027 1 2027 720 3
bun tools/operation-overtime.mjs output/retest-{981,73,2027}
bun tools/operation-summary.mjs output/retest-summary output/retest-{981,73,2027}
```

The CSVs retain all five settings. Exclude Seeded surprise for pooled comparisons.
The match file uses `rival` for the main side. Dispatch IDs restart for each fixture.
