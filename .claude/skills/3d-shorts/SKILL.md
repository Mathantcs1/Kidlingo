---
name: 3d-shorts
description: Turn ANY script (or a topic) into a finished ~57 s vertical 3D-cartoon narrated Short in the Ricks-Clips look: flat white-head puppet characters in lit three.js sets, always-moving camera that rests on the key nouns, plain white outlined word captions, script-driven voice-over (pitch, pace and pauses follow the script's beats; the VOICE is a per-channel setting), music + SFX mixed at -14 LUFS, 1080x1920 30 fps mp4 plus voice-over mp3. Use when the user says "3d shorts", "make a 3D short/Ricks Clips video from this script", or wants the Lustig/Eiffel-style film for a new script. Same process and same output spec every time.
---

# 3d shorts: script in, finished 1080x1920 3D Short out

`S3` = folder of this SKILL.md. Output spec (always): **1080x1920, 30 fps, 55-67 s, mp4 (h264+aac) with voice, music, SFX at -14 LUFS (+-1), true peak <= -1 dBFS, plain white bold captions with black stroke (word-synced, 1-3 words), voice-over mp3, QA pass list, contact sheet.** Worked example: `$S3/examples/lustig/` (script, tagged script, make_film.py, contact sheet). Read `reference/LESSONS.md` BEFORE authoring (it lists every trap that cost hours) and `reference/CAST_AND_FACES.md` for names.

Engine: the open three.js film kit (CC BY 4.0, github.com/NurMohammadDuari/ricksclips-animation-skill: film.json plan -> `tools/film_plan.py` gates -> `templates/threejs_film/render.mjs`). It is cloned by setup, never vendored. Credit it in `CREDITS`. Voice: offline Kokoro (Apache-2.0) via the Lemo-Opuscar library (MIT).

## 0. Once per machine
```sh
sh $S3/scripts/setup.sh            # clones the kit, patches the night light, makes $WORK (default ~/shorts3d), checks node/ffmpeg/python/playwright/Kokoro
export WORK=~/shorts3d KIT_DIR=~/ricksclips-animation-skill LIB=~/lemo-opuscar
```
In a Claude Code web session: attach the kit repo first (`add_repo NurMohammadDuari/ricksclips-animation-skill`); Playwright Chromium is preinstalled (never `playwright install`); Kokoro comes from the rick-clips skill's `doctor.sh --install`. No GPU: the render is software (SwiftShader).

## 1. Brief (ask once, only what is missing)
Script (or topic), **channel** (voice id + energy; copy `examples/channel.json`; never invent a channel's tone), music mood (tense|warm|wonder|dark). If only a topic: write the story (6-10 lines, ~150-170 words, hook in the first 3 s, one subject with one want, one turn, ending that echoes the opening, one-line moral, 100 % original, no one else's characters/channel) and **wait for approval**.

## 2. Script -> voice (the voice follows the SCRIPT)
Write `$WORK/episodes/<slug>/voice/script.txt` (one narration line per row; optional `[role=hook|build|twist|moral|calm|excited|dread speed= pitch= gain= pause=]`, `*stress*`, `|` pause). Roles are inferred when absent (first=hook bright/fast, "but/then/again/gone"=twist slower/lower with a beat, last=moral slowest/lowest, `?` rises, statements fall). Channel changes only the voice/base pace/energy.
```sh
sh $S3/scripts/new_film.sh <slug>
$LIB/.venv/bin/python $S3/scripts/voice.py $WORK/episodes/<slug>/voice/script.txt $WORK/episodes/<slug>/voice --channel channel.json
```
Outputs `voice.wav`, `words.json` (flat, seconds), `prosody_report.md` (read it: pace 2.8-3.7 w/s, pauses <= 0.45 s), per-line wavs. The speech check must pass word for word (reword numerals/years; it retries with less pitch shift itself). Own voice instead (ElevenLabs/other): supply `voice.wav` + a flat `words.json` `[{w,s,e}]`.
`python3 -c "import film_lib,sys; print('\n'.join(film_lib.anchors('voice/words.json')))"` (from the episode folder) prints `index:word#n@frame`: the table every time anchor comes from.

## 3. Direct the film (the creative step: write `make_film.py`)
Start from `make_film.py` (skeleton) and `examples/lustig/make_film.py`. Rules (Ricks-Clips, enforced by the planner gates):
- **Places >= 4** (set modules in `sets/`: copy/adapt `sets_library/` or kit `sets/place_kit.js`/`platform.js`; each exports `build(THREE, scene, film, ctx)` returning `{anchors, update(f,t)}`; metres, Z up, +Y away from the camera; use `makeKit` in `_kit.js`). Lights golden|morning|day|night|interior; **change the light at the twist**; at least one diegetic sign/object the turn hangs on (news board, SOLD sign, clock).
- **Takes** = one place each; a new take = hard cut at its first station. Stations (`st(...)`) rest on EVERY key noun (`lead` 3-8 frames before the word); show the noun (`shows=['tower']`) within 0.5 s of its word; vary W/M/C/P/O; end on the wide/payoff; **POV thrill shot in the last third**.
- **Cast** `cast:<name>` (height 1.7-1.9), faces + poses on content words (`acts.act`), hide non-opening characters at frame 0 (LESSONS #1), props always with a hand, lip-sync `say=[i0,i1]` on the hero's key line.
- `fx` 1-2 per 10 s on key nouns, `moods` >= 12/min, `kicks` on impacts, `sound` events (coin_drop train_leave sting_low whoosh hit).
- Captions are automatic (film.js). First face/caption <= 1.5 s. End on the last spoken word (`end` = last word + ~0.3 s). No CTA.
```sh
sh $S3/scripts/build.sh <slug> plan         # film.json + planner gates: iterate to 0 FAIL (LESSONS.md has the fix for each FAIL)
python3 $S3/scripts/framing.py episodes/<slug> diag      # then `wide` / `close` print better camera positions
sh $S3/scripts/build.sh <slug> storyboard   # look at out/storyboard.png: no wall/tree inside, nobody cut, Lustig-style readable captions
```
Also check 3-5 stills on key-noun frames (`render.mjs film.json --frames A,B --scale 0.4`).

## 4. Render, mix, QA, deliver
```sh
SCALE=1 MOOD=tense BPM=84 sh $S3/scripts/build.sh <slug> final     # BACKGROUND it, ~0.8 s/frame; do not poll
```
It renders frames, synthesises music (ducked by the voice) + SFX + whooshes on cuts, loudnorms to -14 LUFS, muxes, runs `qa.py` (size, fps, duration 55-67, audio, LUFS, peak, no black frames) and makes `final/contact_sheet.png`. LOOK at the contact sheet, then send `final/<slug>_1080x1920.mp4` and `voice/voice.wav` as mp3 (`ffmpeg -i voice.wav -b:a 192k voiceover.mp3`), plus `metadata.md` (title <= 70 chars hook first, description, 10-15 tags, 3 hashtags, thumbnail idea) and `CREDITS` (kit CC BY 4.0, Kokoro, Lemo-Opuscar, three.js).

## Honest report (always include)
Planner result (N FAIL / N WARN and which), what was checked (stills, contact sheet, ffprobe/ebur128/blackdetect), what was NOT (phone, YouTube, real listening), that music/SFX are synthesised, the voice is offline Kokoro, nothing committed/pushed/uploaded. Time budget: voice ~1 min, authoring is the long part, render ~50 min at 1080x1920 (draft: `SCALE=0.4`, ~10 min).
