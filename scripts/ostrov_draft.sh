#!/bin/bash
# Быстрый мелкий черновик (5 к/с) для проверки: bash scripts/ostrov_draft.sh <с, начало> <с, конец> → out/draft/<начало>.mp4 и листы
mkdir -p out/draft; B=out/draft/b$1; rm -rf $B; npx remotion bundle src/ostrov/index.tsx --out-dir="$PWD/$B" --log=error || exit 1
npx remotion render $B Ostrov-draft out/draft/$1.mp4 --frames=$(($1*5))-$(($2*5-1)) --scale=0.25 --props='{"dpr":0.4,"aa":false,"sm":512}' --muted --crf=20 --gl=swangle --concurrency=4 --timeout=240000 --log=error || exit 1
rm -rf $B out/draft/$1_*.jpg; ffmpeg -v error -y -i out/draft/$1.mp4 -vf "fps=2.5,tile=6x8:padding=2" -q:v 3 out/draft/$1_%d.jpg; ls out/draft/$1_*
