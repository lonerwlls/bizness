#!/bin/bash
# Черновик 2 к/с листами: bash scripts/sosedka_draft.sh <с, начало> <с, конец> → out/draft/s<начало>_N.jpg (30 кадров на лист, 15 с). BUNDLE=папка — взять готовый бандл
mkdir -p out/draft; B=${BUNDLE:-out/draft/bs$1}; [ -n "$BUNDLE" ] || { rm -rf $B; npx remotion bundle src/sosedka/index.tsx --out-dir="$PWD/$B" --log=error || exit 1; }
npx remotion render $B Sosedka-draft out/draft/s$1.mp4 --frames=$(($1*2))-$(($2*2-1)) --scale=0.25 --props='{"dpr":0.4,"aa":false}' --muted --crf=18 --gl=swangle --concurrency=${J:-3} --timeout=240000 --log=error || exit 1
[ -n "$BUNDLE" ] || rm -rf $B; rm -f out/draft/s$1_*.jpg; ffmpeg -v error -y -i out/draft/s$1.mp4 -vf "tile=5x6:padding=3" -q:v 3 out/draft/s$1_%d.jpg; ls out/draft/s$1_*
