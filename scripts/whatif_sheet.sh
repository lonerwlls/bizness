#!/bin/bash
# Черновые листы: кадр каждые N/30 с, мелко. bash scripts/whatif_sheet.sh WhatIf-p1 15
C=$1; N=${2:-15}; D=out/sheet_$C; rm -rf "$D"; mkdir -p "$D"
npx remotion render src/whatif/index.ts "$C" "$D/f" --sequence --image-format=jpeg --scale=0.25 --every-nth-frame=$N --gl=swangle --concurrency=4 --log=error ${3:+--frames=$3} || exit 1
i=0; for f in $(ls "$D"/f/*.jpeg | sort -V); do cp "$f" "$D/$(printf s%04d $i).jpg"; i=$((i+1)); done
ffmpeg -v error -y -i "$D/s%04d.jpg" -vf "drawtext=text='%{eif\:n*$N/30\:d}.%{eif\:mod(n*$N*10/30\,10)\:d}':x=6:y=h-24:fontsize=20:fontcolor=yellow,tile=4x7:padding=4" "$D/sheet_%d.jpg"; ls "$D"/*sheet_* 2>/dev/null
