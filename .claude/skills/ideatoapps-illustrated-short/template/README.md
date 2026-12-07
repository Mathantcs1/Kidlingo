Template source from the "AI grandma" Short. It is a working example, not a template to reuse literally: the story, characters, coordinates and copy are specific to that film.
- `src/`: stage/rig/captions/joins + the worked scenes (p1s = call, reveal, call centre; p2s = Daisy, list, blocks, drawer, ending room; p3 = globe/dive map and pillars).
- `scripts/`: clean_assets.py, stills.sh (renders review stills; edit paths), elevenlabs_lines.py (one file per voice line), mix.py (voice + music + SFX), mkdots.mjs (map dot sampling), new_short.sh.
- `fallback-code-art/`: the code-drawn (SVG) granny/props/scenes for the no-image-credits route.
Imports `../../kit` (Cinetic kit: at, mix, ease, approach, settle, live, fonts, Words, softShadow).
