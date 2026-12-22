#!/bin/bash
# Перерисовать только отдельные кадры готовой части и вклеить их: bash scripts/whatif_patch.sh WhatIf-p3 videos/whatif/part3.mp4 "96-150 620-745"
C=$1; V=$2; D=out/patch_$C; rm -rf "$D"; mkdir -p "$D"
npx remotion bundle src/whatif/index.ts --out-dir="$PWD/$D/b" --log=error || exit 1
N=$(ffprobe -v error -select_streams v -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "$V" | tr -d ,); I=(-i "$V"); F=""; L=""; p=0; k=0; j=0
for r in $3; do a=${r%-*}; b=${r#*-}; ok=0
  for try in 1 2 3; do npx remotion render "$D/b" "$C" "$D/$k.mp4" --frames=$a-$b --muted --crf=16 --gl=swangle --concurrency=4 --timeout=240000 --log=error && ok=1 && break; done; [ $ok = 1 ] || exit 1
  k=$((k+1)); I+=(-i "$D/$((k-1)).mp4")
  [ $a -gt $p ] && { F+="[0:v]trim=start_frame=$p:end_frame=$a,setpts=PTS-STARTPTS[m$j];"; L+="[m$j]"; j=$((j+1)); }
  F+="[$k:v]setpts=PTS-STARTPTS[m$j];"; L+="[m$j]"; j=$((j+1)); p=$((b+1)); echo "вклейка $r $(date +%H:%M)"; done
[ $p -lt $N ] && { F+="[0:v]trim=start_frame=$p,setpts=PTS-STARTPTS[m$j];"; L+="[m$j]"; j=$((j+1)); }
ffmpeg -v error -y "${I[@]}" -filter_complex "$F${L}concat=n=$j:v=1:a=0,fps=30[v]" -map "[v]" -map 0:a -c:v libx264 -preset fast -crf 17 -pix_fmt yuv420p -c:a copy -movflags +faststart "$D/out.mp4" || exit 1
M=$(ffprobe -v error -select_streams v -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "$D/out.mp4" | tr -d ,); echo "кадров было $N, стало $M"; [ "$M" = "$N" ] && mv "$D/out.mp4" "$V"
