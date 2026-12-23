#!/bin/bash
# bash scripts/maske_watch.sh <mp4> [кадров/с] — листы 6×6 out/watch/<имя>_N.jpg с временем
mkdir -p out/watch; n=$(basename "$1" .mp4); ffmpeg -nostdin -v error -y -i "$1" -vf "fps=${2:-2.4},scale=320:-1,tile=6x6:padding=3" -q:v 3 out/watch/${n}_%d.jpg; ls out/watch/${n}_*.jpg
