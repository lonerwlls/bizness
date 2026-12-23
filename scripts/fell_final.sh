#!/bin/bash
# Весь фильм: куски → один mp4 до 100 МБ (два прохода) + звук + голос
set -e
O=out/final; mkdir -p $O; { echo "file '$PWD/out/f1/mute2.mp4'"; for p in 2A 2B 3 4 5; do for f in out/film/Fin-fell${p}_0*.mp4; do echo "file '$PWD/$f'"; done; done; } > $O/l.txt
# у первой части другая шкала времени — приводим все к одной
i=0; : > $O/l2.txt; while read -r _ f; do f=${f//\'/}; ffmpeg -nostdin -v error -y -i "$f" -c copy -an -video_track_timescale 90000 $O/c$i.mp4; echo "file '$PWD/$O/c$i.mp4'" >> $O/l2.txt; i=$((i+1)); done < $O/l.txt
ffmpeg -nostdin -v error -y -f concat -safe 0 -i $O/l2.txt -c copy $O/mute.mp4
V="-c:v libx264 -preset medium -b:v 1130k -maxrate 4M -bufsize 8M -pix_fmt yuv420p -g 150 -tune animation"
ffmpeg -nostdin -v error -y -i $O/mute.mp4 $V -pass 1 -passlogfile $O/p -an -f null -
ffmpeg -nostdin -v error -y -i $O/mute.mp4 $V -pass 2 -passlogfile $O/p -an $O/small.mp4
ffmpeg -nostdin -v error -y -i out/f1/sfx.wav -i out/film/sfx2.wav -filter_complex "[0:a]aresample=48000,aformat=channel_layouts=stereo[a];[1:a]aresample=48000,aformat=channel_layouts=stereo[b];[a][b]concat=n=2:v=0:a=1" $O/sfx.wav
bash scripts/fell_mux.sh $O/small.mp4 $O/sfx.wav 0 $O/film.mp4
rm $O/c*.mp4
