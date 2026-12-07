#!/bin/sh
# usage: PROJ=/path/to/remotion-project sh stills.sh 1.5 5 11.5 ...   (renders review stills to $PROJ/out/s_<t>.png at 24 fps)
cd "${PROJ:-.}"
for t in "$@"; do fr=$(python3 -c "print(round($t*24))"); npx remotion still src/index.ts main out/s_$t.png --frame=$fr --gl=swangle 2>&1 | grep -E "Error|error" | head -2; done
