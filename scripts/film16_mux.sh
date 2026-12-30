#!/bin/bash
# сборка: bash scripts/film16_mux.sh Fin-luft 8 videos/schnitt/luftblase/film.mp4 ; потом листы просмотра
set -e; D=out/film16/$1; mkdir -p "$(dirname $3)"; : > $D/liste.txt
for ((i=0;i<$2;i++)); do echo "file 'v/$i.mp4'" >> $D/liste.txt; done
ffmpeg -v error -y -f concat -safe 0 -i $D/liste.txt -i $D/ton.wav -map 0:v -map 1:a -c:v libx264 -preset veryfast -b:v ${BR:-1900}k -maxrate 3200k -bufsize 6000k -pix_fmt yuv420p -c:a aac -b:a 160k -shortest -movflags +faststart "$3"
ls -la "$3"; ffprobe -v error -show_entries format=duration "$3"
