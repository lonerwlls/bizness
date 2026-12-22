#!/bin/bash
# Чистовой рендер части кусками по 16 с: правка → перерендер только нужных кусков.
# bash scripts/whatif_render.sh WhatIf-p1 1938 videos/whatif/part1.mp4 ["0 2"]
C=$1; N=$2; OUT=$3; D=out/seg_$C; S=480; mkdir -p "$D" "$(dirname "$OUT")"; K=$(( (N+S-1)/S )); ONLY=${4:-$(seq 0 $((K-1)))}
B=$D/bundle; rm -rf "$B"; npx remotion bundle src/whatif/index.ts --out-dir="$PWD/$B" --log=error || exit 1
for i in $ONLY; do a=$((i*S)); b=$((a+S-1)); [ $b -ge $N ] && b=$((N-1))
  ok=0; for try in 1 2 3; do npx remotion render "$B" "$C" "$D/$i.mp4" --frames=$a-$b --muted --crf=20 --gl=swangle --concurrency=4 --timeout=240000 --log=error && ok=1 && break; echo "повтор $i"; done; [ $ok = 1 ] || exit 1; echo "готов $i $(date +%H:%M)"; done
npx remotion render "$B" "$C-sound" "$D/sound.wav" --codec=wav --log=error || exit 1
for i in $(seq 0 $((K-1))); do echo "file '$i.mp4'"; done > "$D/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$D/list.txt" -i "$D/sound.wav" -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT" && ls -la "$OUT"
