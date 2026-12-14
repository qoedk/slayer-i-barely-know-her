# Trailer spend log

Everything below went through the ElevenLabs connector on one flow, "Slayer trailer". Each paid call was priced
first with a free `estimate_only` call, made once and never retried. The connector's account usage tool refused
("requires additional permissions"), so the figures are the calls' own cost reports, not the usage statistics.
Images and video carried the connector's 50% launch discount; speech, music and sound prices were already
discounted when reported. Suno was not used: it is not connected to this session.

| Date | Model | What | Amount | Outcome |
|---|---|---|---|---|
| 2026-12-14 | eleven_v4 | speech: narrator, "David - Movie Trailer Narrator", two takes | 37.4 s + 37.6 s | take A used; 1,548 credits |
| 2026-12-14 | eleven_v4 | speech: Hilda, "Kristen - Cold Evil Queen Villain", two takes | 15.5 s + 16.0 s | take A used; 278 credits |
| 2026-12-14 | eleven_v4 | speech: court page, "Villager News - Comedic Reporter", two takes | 17.8 s + 18.6 s | take B used, bleeped locally; 382 credits |
| 2026-12-14 | eleven_music_v2_5 | music: trailer score with custom lyrics, two takes | 95 s + 95 s | take A used; 1,424 credits reported. The sister project measured music at about 1,800 credits a minute in the usage statistics, so the real charge may be nearer 5,700 |
| 2026-12-14 | gemini-3-pro-image | keyframes: Hilda, Legend Yrsa | 2 images | both used; 1,218 credits |
| 2026-12-14 | gemini-3.1-flash-image | keyframes: throne, raven, fleet, page, scout | 5 images | all used; 760 credits |
| 2026-12-14 | kling-3-pro | image to video, 5 s each, one take each | 7 clips | all used (fleet and scout trimmed); 17,815 credits |
| 2026-12-14 | eleven_scribe_v1 | word timings for Yrsa's raid and crown clips, to place the bleeps | 10 s | 53 credits |
| 2026-12-14 | eleven_text_to_sound_v3 | sound: record scratch, goose, stamp, whoosh, boom, wind | 6 sounds | all used; 50 credits |

**Total:** about 23,500 credits as reported (up to about 27,800 if music is charged at the sister project's rate).
No failed calls and no retries.

Not paid for: gameplay was captured from the running build, the cards were rendered from HTML in the game's
own Jost typeface and palette, and the bleeps are a 1 kHz tone added with ffmpeg. Yrsa speaks only her ten
original in-game clips, because the connector cannot clone a voice.
