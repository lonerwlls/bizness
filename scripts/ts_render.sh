#!/bin/bash
# Рендер части «Tiefsee» кусками (можно перезапускать — готовые куски пропускаются).
# bash scripts/ts_render.sh TS-p1 part1
set -e
ID=$1; NAME=$2; CH=${3:-300}
OUTV=${OUTV:-videos/tiefsee}; DIR=${TMPD:-out/ts}/$NAME; mkdir -p $DIR $OUTV
N=$(npx remotion compositions ${ENTRY:-src/tiefsee/index.tsx} 2>&1 | grep "^$ID " | awk "{print \$4}")
echo "frames: $N"
for ((s=0; s<N; s+=CH)); do
  e=$((s+CH-1)); [ $e -ge $N ] && e=$((N-1))
  out=$DIR/c$(printf %05d $s).mp4
  [ -f $out ] && continue
  npx remotion render ${ENTRY:-src/tiefsee/index.tsx} $ID $out.tmp.mp4 --frames=$s-$e --muted --gl=swangle --concurrency=4 --timeout=240000 --log=error --crf=17
  mv $out.tmp.mp4 $out; echo "done $s-$e"
done
for c in $DIR/c*.mp4; do echo "file $(realpath $c)"; done > $DIR/list.txt
ffmpeg -y -v error -f concat -safe 0 -i $DIR/list.txt -c copy $DIR/video.mp4
npx remotion render ${ENTRY:-src/tiefsee/index.tsx} $ID $DIR/audio.wav --codec=wav --props='{"audioOnly":true}' --gl=swangle --log=error --timeout=240000
ffmpeg -y -v error -i $DIR/video.mp4 -i $DIR/audio.wav -map 0:v -map 1:a -c:v libx264 -crf 20 -af loudnorm=I=-15:TP=-1.5:LRA=11 -c:a aac -b:a 160k $OUTV/$NAME.mp4
ls -la $OUTV/$NAME.mp4
