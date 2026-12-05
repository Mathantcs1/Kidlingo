#!/bin/sh
# One-time setup for 3d-shorts. Idempotent. Usage: sh setup.sh   (env: KIT_DIR, LIB, WORK)
# - clones the three.js film kit (CC BY 4.0, NurMohammadDuari/ricksclips-animation-skill) if missing
# - brightens the kit's 'night' light (night scenes are unreadable at the kit default)
# - makes the work folder $WORK with symlinks the planner/renderer expect
# - checks node, ffmpeg, python3 + numpy/PIL, Playwright Chromium, Kokoro voice (Lemo-Opuscar)
set -e
HERE=$(cd "$(dirname "$0")/.." && pwd)
KIT_DIR=${KIT_DIR:-$HOME/ricksclips-animation-skill}
WORK=${WORK:-$HOME/shorts3d}
LIB=${LIB:-${LEMO_OPUSCAR_HOME:-$HOME/lemo-opuscar}}
if [ ! -d "$KIT_DIR/RicksClips_Skill_V1.1/templates/threejs_film" ]; then
  echo "cloning the film kit into $KIT_DIR"
  git clone --depth 1 https://github.com/NurMohammadDuari/ricksclips-animation-skill "$KIT_DIR" \
    || { echo "clone failed: in Claude Code web sessions attach the repo first (add_repo NurMohammadDuari/ricksclips-animation-skill), then rerun"; exit 2; }
fi
T="$KIT_DIR/RicksClips_Skill_V1.1/templates/threejs_film"
# night light: brighter sun + ambient (the kit default is almost black on a phone screen)
if grep -q "night:    { top: '#0b1026', hor: '#27345c', sun: '#9fb6ff', si: 1.1, amb: '#3a4a7a', ai: 1.0" "$T/film.js"; then
  sed -i "s/night:    { top: '#0b1026', hor: '#27345c', sun: '#9fb6ff', si: 1.1, amb: '#3a4a7a', ai: 1.0/night:    { top: '#0b1026', hor: '#27345c', sun: '#9fb6ff', si: 1.9, amb: '#5a6ca0', ai: 2.0/" "$T/film.js"
  echo "patched night light"
fi
mkdir -p "$WORK/episodes"
ln -sfn "$KIT_DIR/RicksClips_Skill_V1.1/templates" "$WORK/templates"
ln -sfn "$KIT_DIR/RicksClips_Skill_V1.1/tools" "$WORK/toolsrepo" 2>/dev/null || true
[ -f "$WORK/toolsrepo/film_plan.py" ] || ln -sfn "$KIT_DIR/RicksClips_Skill_V1.1/tools" "$WORK/toolsrepo"
[ -f "$WORK/toolsrepo/film_plan.py" ] || { f=$(find "$KIT_DIR" -name film_plan.py | head -1); ln -sfn "$(dirname "$f")" "$WORK/toolsrepo"; }
echo "WORK=$WORK  KIT=$T"
ok() { command -v "$1" >/dev/null 2>&1 && echo "ok   $1" || echo "MISSING $1"; }
ok node; ok ffmpeg; ok ffprobe; ok python3
python3 -c "import numpy, PIL; print('ok   numpy, PIL')" 2>/dev/null || echo "MISSING python numpy/Pillow (pip install numpy pillow)"
node -e "require('playwright'); console.log('ok   playwright')" 2>/dev/null || echo "MISSING playwright for node (in Claude Code web it is preinstalled: never run 'playwright install')"
[ -f "$LIB/core/tts/kokoro-v1.0.onnx" ] && echo "ok   Kokoro voice ($LIB)" || echo "MISSING Kokoro voice: git clone https://github.com/lemo-opuscar (see rick-clips skill doctor.sh --install) or sh \$RC/engine/skill/stickset/scripts/doctor.sh --install; or supply your own voice.wav + words.json (see SKILL.md step 3)"
echo "done. export WORK=$WORK KIT_DIR=$KIT_DIR LIB=$LIB"
