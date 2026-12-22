#!/bin/bash
# Листы для проверки готовых кусков, кадр каждые 0,5 с: bash scripts/ostrov_watch.sh "0 1 2" → out/watch/o_<кусок>.jpg (32 кадра)
mkdir -p out/watch; for i in $1; do nice ffmpeg -v error -y -i out/seg_Ostrov/$i.mp4 -vf "fps=2,scale=480:-1,tile=6x6:padding=3" -frames:v 1 -q:v 3 out/watch/o_$i.jpg; done; ls out/watch/o_*
