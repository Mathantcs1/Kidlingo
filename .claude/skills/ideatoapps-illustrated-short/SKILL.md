---
name: ideatoapps-illustrated-short
description: Use when making an Idea to Apps (ideatoapps) YouTube Short (or short explainer) as a polished illustrated animation with a voice-over - illustrated 9:16 scene plates, cut-out stickman characters that are rigged and animated in Remotion, ivory paper captions, word-timed captions, carried joins, procedural sound, -14 LUFS master. The art source is NOT fixed: image model of the owner's choice, or scenes developed in code. Built from the "AI grandma wastes scammers' time" Short (Dec 2026). Use together with ideatoapps-channel-growth, youtube-script-writer and ideatoapps-reference-video.
---
# ideatoapps illustrated Short

A repeatable way to make a Short that looks like a designed storybook animation, not a slideshow or flat vector art. Proven on "Scammers Called Grandma. She Was an AI." (1:48, 15 shots, 11 characters/props, 3 plates). Read `references/lessons.md` once: it records what looked amateur and what fixed it.

## Hard rules (owner, never skip)
- Honest, real demos only; every number on screen comes from the script, the facts table or a real run; label reenactments and schematic graphics on screen.
- **Owner approval before any final render. Never push, deploy or publish without an explicit go-ahead** (a hook that says "push" is not a yes).
- **Ask before spending any credits** (ElevenLabs, vidIQ, Higgsfield, Kling, any paid image/video model). State the count and total, generate a small test set first, wait for the yes. Report credits used and left.
- Text must not overlap, be readable on a phone, crisp, no glowing text, no default fonts; all text and captions inside the safe area (x 40-950, y 260-1500 of 1080x1920; keep the bottom 15% and right 12% clear). No real brands or logos in drawings (brand names only as small source text).
- The video, description and pinned comment must NOT reveal how it was made (no "made with Claude Code / AI voice / tool" lines). The YouTube synthetic-content toggle is the owner's call: remind the owner to answer it truthfully, do not write it into the description.
- Voice: the voice the owner names for that video (channel default Rudra `EitqXD7jgIy0K5Z1zGGp`; the grandma Short used the owner's own cloned voice). Write AI as "ay-eye" in voice text. Generate each line once; fit the picture to the voice, never re-record to fit the picture.
- Mix -14 LUFS, true peak <= -1 dB. Shorts: hook in the first 3 s; standing rule is 45-60 s unless the owner approves longer (the grandma Short ran 1:48 with approval).
- **Every Short ends with a short voiced ask to subscribe/support** (like, subscribe, comment, share; no invented memberships or links) as the LAST voiced line, plus a plain "Subscribe" chip on screen, plus "Subscribe for more" in the description and pinned comment (`docs/video/VIDEO_END_CTA_RULE.md` in the gtm-engineer repo).
- Script craft: curiosity gap in the first 2 s, viewer pain early, an engagement mini-hook at every chapter boundary, every setup paid off, no angle brackets in YouTube descriptions.
- The owner's house ground colour (navy #0B1F44 for the grandma Short) applies when the script states it; ask if unsure.

## Pipeline (in order)
1. **Brief + script**: approved script with a facts table (claim, source, date read). Apply ideatoapps-channel-growth rules and the five-job gate before any voice credit.
2. **Voice**: ask before spending; check balance (`GET /v1/user/subscription`); `template/scripts/elevenlabs_lines.py` shows one-file-per-line generation with Eleven v4 audio tags (edit its LINES dict). Fit pace to the script's timing with ffmpeg only (pitch-kept atempo about 1.2-1.3x, compress mid-line pauses to about 0.2 s, trim edges); no extra credits. Let the owner listen and approve.
3. **Timing**: place lines on a timeline (`data/timeline.json`: id, t0, t1) and run speech-to-text word timestamps (Lemo-Opuscar `core/tts/asr_check.py` with faster-whisper; install `setup.sh deps voice`) -> `words.json`. Captions use these; never proportional timing.
4. **Art plan** (`references/asset-providers.md`): list every plate, character pose, prop with name, size, transparent or not, prompt. Decide the art source WITH the owner (below). Test set first.
5. **Assets**: generate/draw, then `template/scripts/clean_assets.py` (alpha clean, crop to subject, split a prop sheet into sprites).
6. **Build** in a Remotion project: `template/scripts/new_short.sh` (scaffolds with the Cinetic kit, overlays `template/src`). Scenes are React components on plates; characters are `Puppet` rigs; add ambient life; captions from words.json; joins via `JoinIn`. Keep the film timeline in `Film.tsx` SCENES (absolute seconds from timeline.json).
7. **Sample gate**: render a 20-30 s sample (one part) and get the owner's OK on the look before building the rest.
8. **Sound**: `template/scripts/mix.py` (voice placement, room reverb for granny-type voices, phone filter for callers, synthesized music bed ducked under voice, procedural SFX on picture events). Master with ffmpeg 7 (see lessons) to -14 LUFS.
9. **QA**: contact sheet every 1.5-2.5 s (`ffmpeg ... tile`), still frames at scene starts/ends, overlap/safe-area check, blackdetect, loudness; say plainly what was not watched or listened to.
10. **Deliver a draft** (file tool). Owner approval -> final. Package: title, description, pinned comment, chapters, cover (separately, ask before vidIQ credits).

## Art source: choose with the owner, never assume
| Source | When | Cost | Notes |
|---|---|---|---|
| Image model, owner's pick (vidIQ `vidiq_image_generate` with `gpt_image_2_6`, Higgsfield, Kling, Gemini or another API/app) | richest look: illustrated plates and cut-out characters | credits per image (vidIQ: 12 each on gpt_image_2_6, 18 nano_banana_2_1, 28 nano_banana_pro) | vidIQ is only ONE option, not the default. Transparent PNG sprites need a model/mode that supports transparent backgrounds. Lock style with a reference board and a first character image passed as reference. |
| Code-drawn scenes | free, deterministic, or when no image tool is approved/available | none | `template/fallback-code-art/` (SVG/canvas granny, props, scenes) is the proven fallback; richer than it looks if you add light, depth and secondary motion, but it read as amateur when used alone for characters. |
| Hybrid | generated plates + code-drawn UI/diagrams/maps/pillars; or code characters over generated plates | reduced | Maps/diagrams/data graphics should stay in code (real data), styled to the same palette. |
Ask the owner: which source, which provider, the budget, then run a 3-image test set and wait for approval. If a different provider is used, write a small project-local adapter (do not edit shared skills), disclose cost, never ask the owner to paste keys (use `request_credential` or env vars).

## Animation toolkit (`template/src`)
- `stage.tsx`: `Viewport` (a 1152x2048 plate through a box with a camera), `Sprite`, `Full`. Plates are 9:16 so they fill the canvas exactly (scale 0.9375).
- `rig.tsx`: `Puppet` (upper body rotates about a waist cut so characters sway/bob when talking; breathing), `Dust`, `LampGlow`, `Steam`, `ScreenTyping`.
- `Captions.tsx`: ivory paper label, speaker dot colour (granny yellow, caller red, narrator none), max 2 rows, words.json timing.
- `Film.tsx`: SCENES list + `JoinIn` (iris / push joins that carry the subject; the incoming scene plays from its own frame 0 under a growing mask).
- `ui.tsx`, `p1s.tsx`, `p2s.tsx`, `p3.tsx`: worked scenes (split-frame call, tear reveal, perspective call-centre pull-back, blocks, drawer with bouncing props, globe/dive map from open Natural Earth coastlines, pillars, ringing-phone ending). Copy and adapt; never reuse the story.
- More animation without credits: parallax, handheld `live()` drift on every root, props with bounce, kinetic `Words`, match-cut joins. Faces are static in single-image sprites: for lip-sync/blink generate extra poses (blink, open mouth) per character (one image each) and swap them on the voice envelope; ask before spending.
- Cinetic kit (MIT) provides `at/mix/ease/live/Words/softShadow`; read its `references/taste.md` (no screen shake, no uppercase mono labels, no fading-out-while-rising text, no glow on text).

## Files
`template/` code and scripts, `fallback-code-art/`, `references/asset-providers.md` (asset spec format, prompt patterns, provider notes), `references/lessons.md`, `references/qa-checklist.md`.

## Companion repos (public, check LICENSE before copying code)
Leonxlnx/cinetic (MIT, Remotion kit + taste rules), kaomei/stickman-video-director (MIT, B2 Colorful Hand-Drawn style board used as reference), lemomo-ai/lemo-opuscar (speech check, mux), remotion-dev/skills, Leonxlnx/taste-skill, pbakaus/impeccable, Nutlope/hallmark; plus the owner's 16-repo list in `docs/video/VIDEO_TOOLS_16_REPOS.md`.
