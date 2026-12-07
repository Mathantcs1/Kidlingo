#!/bin/sh
# usage: sh new_short.sh <project-folder> "<Name>"   (run from the skill's template/scripts folder or give its path)
# Needs Node 22+, ffmpeg (7+ for the Lemo mux step), Python with numpy/scipy/Pillow for clean_assets.py
set -e
HERE=$(cd "$(dirname "$0")" && pwd); T=$(dirname "$HERE")
CIN=${CINETIC:-$HOME/leonxlnx/cinetic}
[ -d "$CIN" ] || git clone --depth 1 https://github.com/Leonxlnx/cinetic "$CIN"
node "$CIN/skills/cinetic/kit/scripts/new-film.mjs" "$1" --name "$2"
mkdir -p "$1/src/films/main/art" "$1/src/films/main/data" "$1/public/img" "$1/scripts"
cp "$T"/src/*.tsx "$1/src/films/main/"
cp "$T"/scripts/* "$1/scripts/"
cp "$T"/fallback-code-art/Granny.tsx "$T"/fallback-code-art/Props.tsx "$1/src/films/main/art/"
cd "$1" && npm i --silent d3-geo topojson-client world-atlas && npm i --silent -D @types/d3-geo @types/topojson-client @types/geojson
# vertical 1080x1920 at 24 fps
sed -i "s/main: { component: Film, duration, fps: 30 }/main: { component: Film, duration, fps: 24, width: 1080, height: 1920 }/" src/films.ts
echo "next: put timeline.json and words.json in src/films/main/data, plates/sprites in public/img, edit Film.tsx SCENES"
