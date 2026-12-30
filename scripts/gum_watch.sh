#!/bin/bash
# bash scripts/gum_watch.sh 0 1 2 — листы кусков out/gu/v (кадр каждые 0,5 с) → out/gu/w_NNN.jpg
for i in "$@"; do n=$(printf %03d $i); ffmpeg -nostdin -v error -y -i out/gu/v/Fin-gum1_$n.mp4 -vf "fps=2,scale=320:-1,tile=6x5" -frames:v 1 -q:v 3 out/gu/w_$n.jpg & done; wait
