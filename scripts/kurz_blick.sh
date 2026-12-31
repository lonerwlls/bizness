#!/bin/bash
# bash scripts/kurz_blick.sh Fin-loch "1,2,3" папка → out/kurz/Fin-loch/папка.jpg
cd "$(dirname "$0")/.." && timeout 115 node scripts/kurz.mjs "$1" stills "$2" "$3" && cd "out/kurz/$1/$3" && ffmpeg -nostdin -y -v error -pattern_type glob -i '*.jpg' -vf tile=${KACHEL:-6x2}:padding=6 "../$3.jpg"
