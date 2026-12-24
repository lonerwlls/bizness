#!/bin/bash
# Пересчитать только часть кадров и вклеить в готовые куски: bash scripts/metel_patch.sh "15288-15384 18754-19038"
S=480; D=out/seg_Metel; B=$D/bundle
if [ -z "$KEEP" ]; then rm -rf $B; npx remotion bundle src/metel/index.tsx --out-dir="$PWD/$B" --log=error || exit 1; fi
for r in $1; do a=${r%-*}; b=${r#*-}
  npx remotion render $B Metel $D/patch.mp4 --frames=$a-$b --muted --crf=14 --jpeg-quality=94 --gl=swangle --concurrency=4 --timeout=240000 --log=error || exit 1
  for i in $(seq $((a/S)) $((b/S))); do o=$((i*S)); x=$((a>o?a-o:0)); y=$((b<o+S-1?b-o:S-1)); p=$((o+x-a)); q=$((o+y-a+1))
    n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 $D/$i.mp4); F="[1:v]trim=start_frame=$p:end_frame=$q,setpts=PTS-STARTPTS[m]"; C="[m]"; k=1
    [ $x -gt 0 ] && { F="$F;[0:v]trim=end_frame=$x,setpts=PTS-STARTPTS[l]"; C="[l]$C"; k=$((k+1)); }
    [ $((y+1)) -lt $n ] && { F="$F;[2:v]trim=start_frame=$((y+1)),setpts=PTS-STARTPTS[r]"; C="$C[r]"; k=$((k+1)); }
    ffmpeg -v error -y -i $D/$i.mp4 -i $D/patch.mp4 -i $D/$i.mp4 -filter_complex "$F;${C}concat=n=$k:v=1[v]" -map "[v]" -r 30 -video_track_timescale 90000 -c:v libx264 -crf 15 -preset medium -pix_fmt yuv420p $D/$i.new.mp4 && mv $D/$i.new.mp4 $D/$i.mp4; echo "вклеено $i ($x–$y)"; done; done
