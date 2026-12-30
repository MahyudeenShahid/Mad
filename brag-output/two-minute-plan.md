# Postmark: the 2-minute film

Wide only (1920x1080, 30 fps), **120.0 s = 3600 frames = 50 bars at 100 BPM** (1 beat 0.6 s, 1 bar 2.4 s). English, one **deep, cinematic male narrator**. Ending: tagline only.

The finished 25-second film (`work/film.js`) is the look to match. This is the longer, narrated version of the same story, not a new style. Read `brag-plan.md` for the psychology and the honesty rules; they all apply here.

## Narration and storyboard

Read slowly, about 110 words a minute, with real pauses. Every line is one separate take, placed on the timeline, so that timing never drifts. Times are targets: move a picture to fit the voice, keep cuts on a beat, keep the total at 120.0 s.

| Time | Bars | Narrator | Picture | On-screen words |
|---|---|---|---|---|
| 0:00.0-0:12.0 | 1-5 | You scroll past hundreds of moments a day. / By tomorrow, you won't remember one. | The dark feed racing, then slowing, posts dissolving one by one. The stamp thud lands in the first 2 seconds as the sound logo | hundreds of moments a day |
| 0:12.0-0:28.8 | 6-12 | But places remember. / The bench outside your first exam. / The chai stall where nobody wanted to leave. / The corner where you said goodbye... and didn't know it was the last time. | Night map (`plateA-night`, `plateB-night`), slow drift. Three points of light wake up, one for each memory, each with a small hand-drawn style line icon (bench, cup, street corner) on a stamp | short captions: first exam / chai / goodbye |
| 0:28.8-0:36.0 | 13-15 | What if they could tell you? | Lights go out, near silence. The sealed stamp falls and lands on the last word | none, then the logo stamp |
| 0:36.0-0:40.8 | 16-17 | This is Postmark. | Logo stamp, waves pulse outwards | Postmark |
| 0:40.8-0:50.4 | 18-21 | Someone left you a message. In their own voice. / But you can't open it here. | The stamp refuses two taps. 340 m away | You can't open it here. |
| 0:50.4-1:07.2 | 22-28 | It's locked to a place. / And it's locked to a date. / So it waits. A week. A month. Fourteen months. | Day map opens from the stamp and dives from the region (`plateC`) to the city (`plateB`) to the lanes (`plateA`). Then the date stamp rolls 14 months | It's locked to a place. / And to a date. |
| 1:07.2-1:21.6 | 29-34 | There's only one way to open it. / You walk. | The walk through the lanes with footsteps, 340 m counting down. No voice for the last 8 seconds: music and steps build | So you walk. / the metres |
| 1:21.6-1:38.4 | 35-41 | (silent for the unlock and while people read) then, softly: Fourteen months. Nine metres. And there they are. | Unlock burst, the real unlock screen, voice waveform playing, the chai message arrives line by line | An echo found you. / the message |
| 1:38.4-1:48.0 | 42-45 | No feed. No followers. / Now it's your turn. / Leave your voice. A photo. A few words. Then walk away. | The real "Drop an echo" screen (`ui/07-drop-echo.png`) in a phone: record, pick 1 year, press Drop echo; the stamp flies to the map | Leave your voice. / A photo. / A few words. |
| 1:48.0-1:52.8 | 46-47 | Your feed forgets. / Places don't. | Dark feed empties, hard cut, the whole city fills with pins | Your feed forgets. / Places don't. |
| 1:52.8-2:00.0 | 48-50 | Postmark. / Hide a moment. Find a story. | Logo stamp, tagline, postmark thud as the last sound, music rings out | Postmark / Hide a moment. / Find a story. |

The narrator never reads out Ayesha's message: people read it themselves over music.
Keep important scenes alive: something meaningful changes at least every 2-3 seconds, and no two scenes use the same camera move.

## Voice
1. First choice, free: **Kokoro** (`kokoro-onnx` from PyPI, model and voices files from its GitHub releases). Deep male voices to compare: `am_onyx`, `am_fenrir`, `bm_george`, `bm_lewis`. Speed about 0.85-0.92. Lower pitch by at most 1 semitone, and only if it stays natural.
2. If the model files cannot be reached, look for another natural open voice (for example Piper `en_US-ryan-high` or `en_GB-alan-medium`). Do not ship a robotic voice such as espeak.
3. If no natural voice is reachable, or if a paid service such as a Higgsfield connector is the only way: **stop and ask the owner**. They have not approved spending credits. Finish the picture, music and timing first, with gaps left for the voice.

Process: high-pass at 70 Hz, gentle compression, a touch of warmth around 120-180 Hz, soften harsh "s" sounds, a small short room. Duck the music 6-9 dB under each line with smooth 150-300 ms ramps. Whole mix -14 LUFS, true peak at or below -1 dB.
Check it by transcribing every take (faster-whisper or similar) and comparing with the script. "chai", "Postmark" and "echo" are the words likely to go wrong.

## What the first film taught us (please keep)
- **Pure function of time:** `seek(t)` draws any frame. Do not use CSS animations or timers.
- **Colour:** send PNG frames to ffmpeg and convert `format=gbrp,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=...bt709` (see `render.mjs`). JPEG frames came out dark. Paper must measure close to `#F6F2EA` and red close to `#D63D20`.
- **Map size:** every plate is its own `will-change: transform` layer at its real pixel size. Letting Chrome rasterise the scaled map made other layers vanish.
- **Headlines:** the old line must be fully gone before the next one enters. Look at stills taken in the middle of every transition.
- **SVG ids:** two copies of the logo need different mask ids, or the keyhole disappears.
- Keep pins away from headlines. Keep the "(c) MapTiler (c) OpenStreetMap contributors" credit visible in every map scene.
- `cdp.mjs` has a Windows Chrome path: change it to the Linux Chrome or Chromium that is there (Playwright's works).
- `stills.mjs` and `map.html` need a map key that is not here. Use the ready plates: A, B, C and the two night ones. Plate A and B share a centre; B is 2^1.6 wider. C is centred near 33.640, 73.040 at zoom 12.7, while A and B are centred at 33.6172, 73.0590 (zoom 16.6 and 15).
- Render in parts at the same time if the machine allows it, then join them without re-encoding.

## Rules
- True claims only: no download button, no user numbers, no reviews, no release date. The app is not on a store.
- Invented people only (Ayesha K. is the app's sample content). No Urdu text. One accent colour. No real shops, mosques or brands.
- Music and sounds are written in code (`music.mjs`), so no licences are needed. Extend that score; do not download songs.
- **Git: the commits belong to the owner alone.** No `Co-Authored-By`, no "Generated with" line, no AI name in commits or pull requests.

## Done means
- `brag-output/brag-2min.mp4` (1920x1080, 30 fps, exactly 3600 frames, 120.0 s, H.264 + AAC, under 95 MB so that GitHub accepts it), `brag-output/brag-2min.jpg` (cover) and `brag-output/share-copy-2min.txt`.
- Checked on the finished file: frame count, loudness, colours, no frozen or black stretches, stills from every scene and every transition, every spoken line transcribed and matching, voice clearly above the music.
- Committed and pushed to the branch `film/two-minute`. Do not open a pull request and do not touch any other branch.
