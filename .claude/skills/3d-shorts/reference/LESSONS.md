# LESSONS (every item cost real time on the first film: the Lustig / Eiffel Tower short)

## Look at stills before any long render
Render `--storyboard` (START/END panel per station) and `--frames a,b,c --scale 0.4` at the word frames of key nouns. A pure grey/black/green frame = the camera is INSIDE a tree, wall, sign or bench. Full 1080x1920 render = ~0.8 s/frame (~49 min for 57 s): run it ONCE, in the background, after the plan has 0 FAIL and the stills look right.

## Authoring bugs that look like "the engine is broken"
1. **A character is visible from frame 0 until its first act** (the baker back-fills the first state). A cop whose first act was at second 43 stood in every scene (hotel, scrapyard...). Give every non-opening character `acts.act(X, 0, pos=..., exit=True)` first. Check: `python3 -c` over out/plan/performance_baked.json runs, or `framing.py diag` listing a character in takes where he should not be.
2. **Stations are sorted by TIME, not by list order.** A station anchored to the 11th "the" that sits after the next station's word breaks the take (take began at the wrong word, 1-frame jump of 350 px/f). Print `film_lib.anchors('voice/words.json')` and anchor each station to the word's real ordinal; read the plan's station list for any `f a-a` zero-length station.
3. **Every `W('word', n)` ordinal counts occurrences in words.json.** After rewording the script, all ordinals shift: re-print the anchor table.
4. **Teleports**: `**TELE` (move_s=0.03) to place a character at a take start; a character that must be out of the next take needs `exit=True` at that word.
5. **Held props need a hand**: every `prop=` act also needs `hand='R'|'L'` (planner FAIL otherwise).
6. **Sign/text planes**: the kit helper must shrink text to fit (fixed in sets_library/_kit.js: it measures the text). Put signs where nothing stands in front: trees every 6.5 m at x=+-5.2 (crown radius 1.5), awnings and lamp posts hide a sign seen from the street. Look at the still.
7. **Night is unreadable at the kit default**: setup.sh patches `night` light (sun 1.9, ambient 2.0).

## Camera / planner gates (target 0 FAIL; WARNs are tolerable)
- **Not at rest on the word** (FAIL): speed must be <2 px/f for frames arrive-1..arrive+3. The default creep gives 2.1-2.3 px/f on far "P" stations. Fix per station: `drift=[0.15,0,0], creep=0.0005`. Do NOT set creep/drift on every station: an explicit creep removes the default slide, and a big drift makes the median speed pass but the at-rest gate fail (they trade off).
- **A long last station** (hold 3 s+) lets the default slide carry the camera 15 m sideways into buildings: give it an explicit slow drift (`drift=[0.12,0,0.03]`).
- **Peak speed > 60 px/f**: a travel is limited by the time between words, not by `travel=`. Remove a redundant station, or SPLIT the take (new take id, same place = a hard cut) at a big pan (e.g. chair -> wall sign). Each split raises cuts/10 s (FAIL above 1.66, keep <= ~1.6).
- **Framing numbers that pass**: whole body W at ~2.7-3.2 m, group <= 2 m wide (compress dealers to x=+-1), feet y 0.80-0.95 of the frame, head centre above y=0.52 (the caption band is 58-76 %), medium head width ~0.30, close ~0.46. `framing.py diag|wide|close` finds and suggests these. Aim point HIGHER = objects lower in frame; to get feet down and heads up, move the camera CLOSER.
- Effects 1-2 per 10 s on key nouns (`fx` on a `props` key); mood changes >= 12 per minute; first face <= 1.5 s; >= 4 places; a light change on the twist.
- Rests per 10 s, longest travel, median speed, shot mix stay WARN on a dialogue-heavy short: fine.

## Voice
- Voice id belongs to the channel (`channel.json`); pace/pitch/loudness/pauses come from the script (voice.py roles). Kokoro mangles 1-2 word clauses ("His pitch," -> "His pantry"): voice.py folds them into the next clause. Years/numerals fail the speech check: write words ("long ago"). ASR retries with less pitch shift automatically.
- ~2.8 words/s overall with natural pauses (<= 0.45 s) gives ~57 s for 150-160 words.

## Audio / delivery
- `loudnorm` single pass lands about 1.7 dB low on this mix: build.sh adds the gain and re-measures (target -14 LUFS +-1, true peak <= -1).
- Music/SFX are synthesised (basic). Say so. A licensed track or ElevenLabs voice (proxy-connected host) is an upgrade, never claim it.
- Never claim phone/YouTube verification: only stills + contact sheet + ffprobe/ebur128/blackdetect were checked.
