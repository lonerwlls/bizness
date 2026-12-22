#!/bin/bash
# Чистовой рендер «Острова» кусками по 16 с (0…40): bash scripts/ostrov_render.sh "0 1 2"
# Склейка со звуком, когда все куски готовы:       bash scripts/ostrov_render.sh join
N=19530; S=480; D=out/seg_Ostrov; B=$D/bundle; mkdir -p $D videos/ostrov; K=$(( (N+S-1)/S )); OUT=videos/ostrov/full.mp4
rm -rf $B; npx remotion bundle src/ostrov/index.tsx --out-dir="$PWD/$B" --log=error || exit 1
if [ "$1" = join ]; then
  npx remotion render $B Ostrov-sound $D/sound.wav --codec=wav --log=error || exit 1
  for i in $(seq 0 $((K-1))); do [ -s $D/$i.mp4 ] || { echo "нет куска $i"; exit 1; }; echo "file '$i.mp4'"; done > $D/list.txt
  X="-c:v libx264 -preset slow -b:v 1030k -maxrate 4000k -bufsize 8000k -pix_fmt yuv420p"
  ffmpeg -v error -y -f concat -safe 0 -i $D/list.txt $X -pass 1 -passlogfile $D/p -an -f null /dev/null || exit 1
  ffmpeg -v error -y -f concat -safe 0 -i $D/list.txt -i $D/sound.wav -map 0:v -map 1:a $X -pass 2 -passlogfile $D/p -af loudnorm=I=-14:TP=-1.5:LRA=11,apad -ar 48000 -c:a aac -b:a 160k -t 651 -movflags +faststart $OUT || exit 1
  ls -la $OUT; exit; fi
for i in ${1:-$(seq 0 $((K-1)))}; do a=$((i*S)); b=$((a+S-1)); [ $b -ge $N ] && b=$((N-1)); ok=0
  for try in 1 2 3; do npx remotion render $B Ostrov $D/$i.tmp.mp4 --frames=$a-$b --muted --crf=18 --gl=swangle --concurrency=4 --timeout=240000 --log=error && mv $D/$i.tmp.mp4 $D/$i.mp4 && ok=1 && break; echo "повтор $i"; done
  [ $ok = 1 ] || exit 1; echo "готов $i $(date +%H:%M)"; done
