# Music for the courts

Every playable court has a separate score. The first four combine three recordings each. Thirteen more use continuous suites written in three movements. The three fantasy courts use continuous 144-second loops. Keep the centre of the mix clear for orders, warnings and queen dialogue. Aim for 90 seconds per piece, with eight seconds of overlap on all three joins. The music follows the player's court on every map and continues through the pause menu. The opening film keeps its own soundtrack.

## Listening guide

The first four rows list the Suno sources in playback order. Times mark the start of each eight-second blend. The end of the last piece overlaps the opening. The local listening copies in `output/music/*-night.mp3` continue ten seconds past that join.

| Court and loop | Opening | Middle | Return |
| --- | --- | --- | --- |
| Vikings · 4:21 | [First Light](https://suno.com/song/7bbf71aa-bd97-44b4-9a37-f5d685037de7) | 1:25 [Call Above the Fjord](https://suno.com/song/b3a31414-5ba6-48d7-90fb-bc335a4aee35) | 2:46 [Returning Tide](https://suno.com/song/65ca86a6-1aa8-4d15-a530-727bf2e70ba8) |
| Egypt · 3:58 | [Reed Beds](https://suno.com/song/0aaf6d63-c1fc-4ff9-92ff-7d16eb4fb372) | 1:16 [The Floodplain](https://suno.com/song/07405337-8ec6-4f1a-b5ad-5b5f92353aae) | 2:38 [Last Barge](https://suno.com/song/222394e9-5044-4657-a03f-6b6a81b44c43) |
| Japan · 4:02 | [Petal Wharf](https://suno.com/song/97934e3c-8091-44e8-89b6-fdf82f0f29c6) | 1:21 [Fan Cape](https://suno.com/song/35a66e97-3cd1-4a5d-9a01-ae092df1c57f) | 2:43 [Snow Bridge](https://suno.com/song/3525430c-ae22-4fab-9e03-d7003e578197) |
| Mexicana · 4:03 | [The Sleeping Lake](https://suno.com/song/473b6b9c-2cb7-4228-8777-3c5f7ffe8e64) | 1:21 [Under the Canopy](https://suno.com/song/aefbf9fb-4745-4a33-a051-6f7a3d79f3c7) | 2:41 [Reed Boats](https://suno.com/song/b68b5a57-c383-45cb-9fd2-52dccbbc7ece) |

## Sound direction

These are fantasy arrangements. The briefs describe the intended colours. Review the generated timbres by ear before release. The revised Viking middle piece and all sixteen other courts’ Suno v6.1 briefs exclude guitar, strumming, snares and drum kits. Leave room for bass drum strokes to decay.

- **Vikings.** The new middle piece replaces Across the Fells. Norwegian [lokk](https://snl.no/lokk) includes repeated melodic patterns for calling livestock. [Susanne Rosenberg's research on Scandinavian herding calls](https://www.tandfonline.com/doi/full/10.1080/23268263.2013.829712) describes long ornamented lines interspersed with shorter calls. Use two groups of open vowels with a distant echo and a bowed drone between them. The syllables are original.
- **Egypt.** A ney phrase in Hijaz on D passes to single oud notes and bowed rababa. A guest duduk darkens the return.
- **Japan.** Bent koto notes over shō, breathy shakuhachi, then kokyū over widely spaced low ōdaiko strokes.
- **Mexicana.** Paired clay flutes over a low vessel flute, hollow teponaztli answers with deep huehuetl, then a conch drone dissolves into the opening.

Music volume starts at 40% and persists under `ravenfjord.musicVolume`. The gain follows the slider independently of the three-second entrance fade. Zero leaves the music clock running. Game sound suspends the whole mix.

## Continuous suites

Each Suno brief requests three linked movements of about 90 seconds. These masters keep the internal transitions from one performance. An eight-second equal-power mix joins the tail to the opening. The table gives the in-game loop length and the intended instrument sequence.

| Court | Source | Loop | Musical direction |
| --- | --- | --- | --- |
| China | [Kites in Fog](https://suno.com/song/888ee2d5-bf79-41eb-a19b-546c5a756827) | 4:03 | Guqin harmonics, xiao, sheng |
| India | [Stepwell at Midnight](https://suno.com/song/b050736f-c39d-4d32-85c0-c465ef343313) | 4:15 | Bansuri over tanpura, sarangi and pakhawaj, veena |
| France | [Mist on the Causeway](https://suno.com/song/c4241e22-7e0e-4fc0-a6cd-be108d0a9114) | 3:58 | Vielle, recorder over hurdy-gurdy, wire harp |
| Atlantis | [Glass Below](https://suno.com/song/a2c521cf-a818-47fe-9299-0bd82d351969) | 3:45 | Bowed glass, waterphone, glass armonica |
| Greece | [Cypress Shadow](https://suno.com/song/40004cac-47fb-4c0f-95cd-dfb09a778776) | 4:21 | Lyre, double reed, low panpipes |
| Persia | [Rosewater at Dusk](https://suno.com/song/077b870e-4982-4d68-bc35-30e3f4fb9551) | 4:06 | Duduk and santur, kamancheh, ney |
| Woodland | [Between the Cedars](https://suno.com/song/2c7350b4-329e-4f63-af6a-3444105ddc9e) | 4:08 | Cedar flute, water drum, low flute echoes |
| Arctic | [Blue Ice](https://suno.com/song/67deb34c-293a-40e0-bb2d-61452ff85326) | 4:07 | Ice harmonics, frame drum and flute, bowed drone |
| Rus | [Birch at Dusk](https://suno.com/song/2d468702-f32d-4dbe-bc49-fb1f004468f4) | 4:14 | Gusli, gudok, svirel |
| Morocco | [Lanterns in the Pass](https://suno.com/song/f3d79ec1-1a8c-4d0f-8620-0075401e737e) | 3:49 | Guembri and gasba, bendir and rebab, single oud notes |
| Amazons | [Blackwater Bend](https://suno.com/song/3ec29b71-a160-4e12-8e98-b6f3448fd7ac) | 4:19 | Bamboo flutes, hollow log drum, reed pipes |
| Andes | [Above the Clouds](https://suno.com/song/0e099536-ecb0-458c-8022-19ebe1fdef09) | 3:49 | Quena, siku and bombo, low panpipes |
| Mali | [Indigo River](https://suno.com/song/74c2c7b3-a1e1-4402-bb53-7459c46efc78) | 4:09 | Kora, balafon and dundun, tambin |

## Preparing another court

1. Generate paired takes for each brief. Keep a common tonal centre and an open ending. Check for stray lyrics, dramatic peaks and sounds easily mistaken for alerts. Retain the source links and check release rights before distribution.
2. Balance the three edits. For Ravenfjord use the first 93, 89 and 103 seconds at 24 kHz stereo. Match RMS levels to 0.135, overlap with sine and cosine gain curves, then reduce any combined peak above 0.89. Keep a second of circular audio on each side before MP3 encoding. This lets Web Audio loop inside the file away from codec padding.
3. Put the master in public/music, add its path and unpadded seconds in src/data/music.ts and set the court's audio.music key. Only the active score loads. Unscored courts keep their existing ambience.
4. Audition two complete cycles in a busy match and on headphones. Check all joins, speech clarity, mute, resume, saved games, foreign terrain and rematches. Adjust the mix before adding the next court.


## Fantasy courts and coverage · 27 December 2026

Original instrumental suites generated with OpenAI Sound for this game. Each 152-second performance has an eight-second equal-power circular blend, one-second handles and a 24 kHz stereo MP3 master. Playback starts at 1s and loops at 145s.

| Court and key | Master | Listening notes |
| --- | --- | --- |
| Wishwick · fae | music/fae.mp3 | First Pollen · plucked harp and light flute phrases |
| Suspended Animation · pelagia | music/pelagia.mp3 | Tidal Glass · slow floating chords and ringing notes |
| Factory Settings · axiom | music/axiom.mp3 | The Clockmaker’s Walk · pulsing mallets and muted keys |

All nine terrains use the same player key for each row in this guide. The opening video owns its soundtrack. The main menu and setup have no court loop. Lessons use the lesson court. Active play, battle, pause, victory, defeat and aftermath retain the same Web Audio source. Loading or starting a rematch creates a new page and resolves the incoming player’s key. Muting suspends the context. Zero music gain keeps its clock running.

See tests/scores.test.ts for the registry and file check and tests/music.spec.ts for browser selection, loop bounds, sound suspension and volume persistence on Petal Bay. Initial listening and level checks are separate from the outstanding two-cycle dialogue review on headphones and the distributor’s rights review for wider promotion. The source credits above identify the existing recordings, without asserting a licence.

## Reproducible coverage and signal checks · 27 December 2026

[180 court and terrain assignments](SCORE_COVERAGE.csv) give the expected transition by game state. [Measured master levels](SCORE_LEVELS.csv) contain offline signal measurements. Generate the assignments with `bun tools/content-audit.ts` and the measurements with `python3 tools/check-loops.py` (FFmpeg and NumPy). The analyser reads only the local masters. It decodes two channels at 24 kHz, measures each whole playable second and compares the sample step at the loop point with nearby sample steps. It checks the unplayed handles against the opposite ends of each master. The first and last half-seconds can differ naturally with phrasing. Levels are unweighted digital measurements before the in-game gain.

All 20 files decoded through the loop end with a one-second tail and a signal in every second. The three newest joins were also sampled by ear. The coverage sheet marks the automated scenario available for each court and keeps human listening separate. A complete two-loop listening review with dialogue and warnings, on both physical laptops, remains open. See the release sheet for browser runs. Retain the source licences and distribution clearance with the owner before any wider promotion.

## Recovery and transitions · 27 December 2026

The court loop has its own **Retry music** control in play and Options. A failed download, timeout or short decode keeps the rest of the game active. Once the source starts, pause and results share it. A muted game waits to start until sound is enabled.

A production Chrome run blocked the Fae master once, then retried in place. Two requests led to one running loop even after a mute cycle. The transition test checked silent setup, a save and reload, a court change from Fae to Japan, all three result states and aftermath. Scripted result states check the music lifecycle separately from actual win conditions. Credits now identify Suno and OpenAI Sound. Human mix approval and the soundtrack rights review remain separate.

## Two-cycle browser measurements · 27 December 2026

[Playback measurements](SCORE_PLAYBACK.csv) cover 20 shipped stereo masters. Chrome decoded them locally at the game's 24 kHz. A separate Web Audio graph rendered each twice plus one second, using the shipped start offset, loop start and loop end. This covers both return points, with 9,198 seconds across the two complete cycles. The test stores numeric readings only. It never writes a recording or changes the system volume.

The quietest one-second channel was −39.35 dBFS RMS. Every corresponding sample in the second cycle and the extra second matched the first cycle. `maxCycleError` measures that absolute sample difference and `joinStep` measures the largest single sample change at a return, both in full-scale units. A matching repeat still needs a listener to judge a musical transition. This test excludes the one-time fade, dialogue and alerts.

The production transition case now also checks hall victories in Pelagia raids and Axiom strategic play, alongside the Fae crown win, Japanese defeat and draw, all aftermath screens and the save and reload. The test sets the terminal board condition to exercise those screens. The separate browser restart test plays an actual crown duel through to a win.

```sh
bun run build
bun run test:e2e --config playwright.release.config.ts --project chrome \
  tests/score-loops.spec.ts tests/music.spec.ts -g 'two complete loops|one court loop'
```

## Queen voices, exchanges and tutorial · 28 December 2026

The [local playback record](release/voice-decoding.csv) groups the results by browser and recording folder. The production preview of bd8a7d8 contained 988 court clips, 326 exchanges and 36 tutorial clips. The 20 music masters are measured separately above.

```sh
bun tools/civilisation.ts check
bun run build
bun run test:e2e --config playwright.release.config.ts --workers=1 \
  tests/recordings.spec.ts tests/haus.spec.ts -g 'recordings decode'
```

The first command checks the registered court names, dialogue IDs, manuscript entries and required files. The browser cases enumerate the shipped voice folders, load the MP3s from a loopback production preview and decode each at 44.1 kHz in an offline context. Each clip must have a positive duration and a peak above 0.01 of full scale. A different case checks the 36 IDs referenced by the tutorial. The test only reads the audio samples. It never uses the speakers, microphone or a speech generator.

All 1,350 distinct files passed in each of Chrome, Firefox and WebKit. All 326 exchange files were shorter than the 11-second guard against stalled playback. The longest exchange file was JP-38 at just under 5.49 seconds in WebKit. JEL-01 was the longest court recording at just under 9.20 seconds. The table reports the duration each decoder returned, including differences of a few frames at file boundaries. The lowest peak in each folder describes its quietest peak measurement. It does not rate intelligibility, acting, synchronisation with captions or audibility under battle alerts. Leave the [listening and rights checks](BETA_TEST.md#listen-on-the-target-laptops) open until a person has done them.
