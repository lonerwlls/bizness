#!/bin/bash
# Чистовик «Соседки» кусками по 16 с (0…38): bash scripts/sosedka_film.sh "0 1 2"; склейка со звуком: bash scripts/sosedka_film.sh join; листы: … watch "0 1"
N=18597; S=480; D=out/seg_Sosedka; B=$D/bundle; mkdir -p $D videos/sosedka out/watch; K=$(( (N+S-1)/S )); OUT=videos/sosedka/full.mp4
if [ "$1" = watch ]; then for i in $2; do nice ffmpeg -v error -y -i $D/$i.mp4 -vf "fps=2,scale=480:-1,tile=6x6:padding=3" -frames:v 1 -q:v 3 out/watch/k_$i.jpg; done; ls out/watch/k_*; exit; fi
if [ -z "$KEEP" ]; then rm -rf $B; npx remotion bundle src/sosedka/index.tsx --out-dir="$PWD/$B" --log=error || exit 1; fi
if [ "$1" = join ]; then
  npx remotion render $B Sosedka-sound $D/sound.wav --codec=wav --log=error || exit 1
  for i in $(seq 0 $((K-1))); do [ -s $D/$i.mp4 ] || { echo "нет куска $i"; exit 1; }; echo "file '$i.mp4'"; done > $D/list.txt
  X="-c:v libx264 -preset slow -b:v 1080k -maxrate 4500k -bufsize 9000k -pix_fmt yuv420p"
  ffmpeg -v error -y -f concat -safe 0 -i $D/list.txt $X -pass 1 -passlogfile $D/p -an -f null /dev/null || exit 1
  ffmpeg -v error -y -f concat -safe 0 -i $D/list.txt -i $D/sound.wav -map 0:v -map 1:a $X -pass 2 -passlogfile $D/p -af loudnorm=I=-14:TP=-1.5:LRA=11,apad -ar 48000 -c:a aac -b:a 160k -t 619.9 -movflags +faststart $OUT || exit 1
  ls -la $OUT; exit; fi
for i in ${1:-$(seq 0 $((K-1)))}; do a=$((i*S)); b=$((a+S-1)); [ $b -ge $N ] && b=$((N-1)); ok=0
  for try in 1 2 3; do npx remotion render $B Sosedka $D/$i.tmp.mp4 --frames=$a-$b --muted --crf=17 --jpeg-quality=92 --gl=swangle --concurrency=${J:-4} --timeout=240000 --log=error && mv $D/$i.tmp.mp4 $D/$i.mp4 && ok=1 && break; echo "повтор $i"; done
  [ $ok = 1 ] || exit 1; echo "готов $i $(date +%H:%M)"; done
