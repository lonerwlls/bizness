#!/bin/bash
# bash scripts/film16_blick.sh Fin-luft "1,2,3" папка → out/film16/Fin-luft/папка.jpg (3 в ряд)
cd "$(dirname "$0")/.." && timeout 115 node scripts/film16.mjs "$1" stills "$2" "$3" && cd "out/film16/$1/$3" && ffmpeg -nostdin -y -v error -pattern_type glob -i '*.jpg' -vf tile=3x4:padding=6 "../$3.jpg"
