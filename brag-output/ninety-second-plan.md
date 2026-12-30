# Postmark: the new film (real photos, quick voice, a full story)

The owner watched the 2-minute film and said: the voice is too slow, it takes too long to say anything, it does not explain the features, and grey boxes do not show what we mean. This version fixes that. It is for the **whole world**, not a university.

- **Length:** 90 seconds, wide 1920x1080, 30 fps.
- **Voice:** natural and energetic, about 150 to 170 words a minute, short pauses. Never slow it down for drama.
- **Pictures:** real photos that move, with the app on top. Something new every 3 to 5 seconds.
- **No Higgsfield, no paid services, no credits.** The owner said so.

## Step 1: the 15-second test (do this first, then stop)
Everything for it is ready in `work/`:
- `test10.html`, `test10.js`, `lib.js`: the pictures. `seek(seconds)` draws any frame. 450 frames.
- `render3.mjs wide`: draws the frames into `test10.mp4` without sound. `sheet3.mjs` with `PAGE=test10` makes contact sheets. `cdp.mjs` holds the Chrome path: change it for Linux.
- `m3.mjs`: makes the music, `m3.wav`. A beat is 0.52 s.
- `v_A_*.wav` (American, Kokoro `am_fenrir`, speed 0.98) and `v_B_*.wav` (British, Kokoro `bm_fable`, speed 1.14): the spoken lines. Start times in seconds: feed 0.12, friend 2.78, goes 6.66, brand 9.20, app 10.80.

Make two files with the same picture: `test-voice-A-american.mp4` and `test-voice-B-british.mp4`. Polish the voice lightly (cut rumble below 75 Hz, gentle compression, a little brightness), lower the music 7 to 10 dB under each line, finish at -14 LUFS with peaks under -1 dB.

Check before showing: stills from every scene and cut, 450 frames, each line understood by a speech checker, voice clearly above the music. Fix anything weak: for example, "left him a message." comes close to the cup and stamp at about 5.5 s, and "if he goes there." comes close to Leo's back at about 7.4 s, so make those two texts a little smaller or move them left.

Then send both files to the owner and ask which voice they like. **Do not make the full film until they answer.**

## Step 2: the full 90 seconds (only after the owner has chosen)
> By tomorrow, you'll forget all of this. *(reels feed)*
> Leo's best friend left him a message, at their old café. It only opens if he goes there.
> This is Postmark. The app that hides messages at real places.
> Maya left it the day before she moved abroad. It's a voice note, but it could be a photo or a few words.
> She locked it to that spot, because some things only make sense where they happened. She locked it for a year, because waiting makes it worth opening. And she chose only Leo. You can also pick all your friends, or anyone who finds it.
> A year later, his phone reminds him. He walks back. Thirty metres away... it opens.
> *(Maya, a warm female voice)* You're late. The coffee's on you.
> One tap, and he says thanks.
> Need a reason to go out today? Try a side quest. Keep your streak, collect stamps, and climb the leaderboard with your friends.
> And it's built to be safe. Your exact spot stays hidden, you can tell a friend before you go, and you can report or block anyone.
> Istanbul. Tokyo. Lahore. New York. Every city has stories waiting.
> Your feed forgets. Places don't. Postmark. Hide a moment. Find a story.

Show each feature with the real app screens in `ui/`, on a phone over the photos.

## How the photos move
`DepthPhoto` in `test10.js` gives each photo a hand-drawn depth map, so near things move more than far things. Every new photo needs its own map: far is dark, near is light, soft edges.

## Rules
- Photos must be free for commercial use, with the page address written in `work/photos/SOURCES.md`. Pexels blocks automatic downloads of its videos: do not try to get around that.
- Leo and Maya are seen only from behind, as hands or as silhouettes. Do not suggest that the people in the photos recommend Postmark.
- Do not use Instagram's or TikTok's name, logo or exact design, or anybody's real reels. The feed is our own.
- True claims only. The app is not on a store: no download button, user numbers, reviews or date. No Urdu text on screen. No smoking.
- Commits belong to the owner alone: no `Co-Authored-By`, no "Generated with" line, no AI name.
