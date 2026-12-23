#!/bin/bash
# bash scripts/fell_motion.sh <композиция> <кадры a-b> <каждый n-й> <out.jpg> [колонок]: лист кадров движения
set -e; T=$(mktemp -d); npx remotion render src/fell/index.tsx $1 $T/v.mp4 --public-dir=out/fellpub --gl=swangle --concurrency=4 --crf=22 --muted --frames=$2 --scale=0.35 --log=error
ffmpeg -v error -i $T/v.mp4 -vf "select=not(mod(n\,$3))" -vsync 0 $T/%03d.jpg; montage $T/*.jpg -tile ${5:-4}x -geometry +3+3 $4; rm -r $T
