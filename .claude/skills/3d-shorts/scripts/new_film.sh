#!/bin/sh
# sh new_film.sh <slug>   -> $WORK/episodes/<slug>/ with the helper lib, set library and a make_film.py skeleton
set -e
HERE=$(cd "$(dirname "$0")/.." && pwd); WORK=${WORK:-$HOME/shorts3d}; SLUG=${1:?usage: new_film.sh <slug>}
E="$WORK/episodes/$SLUG"; mkdir -p "$E/sets" "$E/voice" "$E/audio" "$E/final"
cp -n "$HERE"/sets_library/*.js "$E/sets/"
cp -n "$HERE/lib/film_lib.py" "$E/film_lib.py"
cp -n "$HERE/lib/make_film_skeleton.py" "$E/make_film.py"
echo "created $E  (edit make_film.py; voice with scripts/voice.py; build with scripts/build.sh)"
