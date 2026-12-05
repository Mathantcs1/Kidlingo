#!/bin/sh
# sh build.sh <slug> [plan|storyboard|render|final]   (default: final = everything).  Env: WORK, SCALE (1 = 1080x1920, 0.6667 = 720x1280, 0.4 = quick draft), MOOD, BPM
#   plan        make_film.py -> film.json -> film_plan.py check  (prints the gates; aim 0 FAIL, then read the WARNs)
#   storyboard  + out/storyboard.png (START/END panel for every station): LOOK AT IT before rendering
#   render      + animatic.mp4 (all frames, with captions + voice muxed by the kit)   ~0.8 s/frame at 1080x1920 on SwiftShader (~49 min for 57 s)
#   final       + synthesised music/SFX mix, loudnorm to -14 LUFS, mux, QA, contact sheet  -> final/<slug>_<W>x<H>.mp4
set -e
HERE=$(cd "$(dirname "$0")/.." && pwd); WORK=${WORK:-$HOME/shorts3d}; SLUG=${1:?usage: build.sh <slug> [step]}; STEP=${2:-final}
SCALE=${SCALE:-1}; E="episodes/$SLUG"; cd "$WORK"
( cd "$E" && python3 make_film.py )
python3 toolsrepo/film_plan.py check "$E/film.json" 2>&1 | grep -E "FAIL|WARN|RESULT|FIX" | cut -c1-170
[ "$STEP" = plan ] && exit 0
node templates/threejs_film/render.mjs "$E/film.json" --storyboard | tail -1
[ "$STEP" = storyboard ] && { echo "open $E/out/storyboard.png and fix the shots (reference/LESSONS.md) before the long render"; exit 0; }
TMP=${TMP:-/tmp/3dshorts_frames_$SLUG}; rm -rf "$TMP"; mkdir -p "$TMP"
echo "rendering (SCALE=$SCALE) ... run this in the background and do not poll; check the log tail"
node templates/threejs_film/render.mjs "$E/film.json" --animatic --scale "$SCALE" --tmp "$TMP" | tail -3
[ "$STEP" = render ] && exit 0
python3 "$HERE/scripts/audio_mix.py" "$E" --mood "${MOOD:-tense}" --bpm "${BPM:-84}"
DUR=$(python3 -c "import json;print(json.load(open('$E/film.json'))['end']['s'])")
W=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=s=x:p=0 "$E/out/animatic.mp4")
mkdir -p "$E/final"; OUT="$E/final/${SLUG}_$W.mp4"
# two-step loudness: loudnorm lands ~1.7 dB low on this material, so add the gain and re-measure
ffmpeg -y -v error -i "$E/out/animatic.mp4" -i "$E/audio/premix.wav" -filter_complex "[1:a]loudnorm=I=-14.8:TP=-1.5:LRA=7,volume=1.7dB[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 -t "$DUR" -movflags +faststart "$OUT"
python3 "$HERE/scripts/qa.py" "$OUT" "$DUR"
ffmpeg -y -v error -i "$OUT" -vf "fps=1/3.8,scale=216:-1,tile=5x3" -frames:v 1 "$E/final/contact_sheet.png"
echo "final: $OUT   contact sheet: $E/final/contact_sheet.png  (LOOK at it, then send the mp4)"
