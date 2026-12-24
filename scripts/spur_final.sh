#!/bin/bash
# Весь фильм «Dein Stamm hält dich für tot»: куски out/sp → один mp4 до 100 МБ (два прохода) + звук + голос. bash scripts/spur_final.sh
set -e; O=out/spfinal; mkdir -p $O; : > $O/l.txt; i=0
for f in out/sp/Fin-spur[1-8]_0*.mp4; do ffmpeg -nostdin -v error -y -i $f -c copy -an -video_track_timescale 90000 $O/c$i.mp4; echo "file '$PWD/$O/c$i.mp4'" >> $O/l.txt; i=$((i+1)); done
ffmpeg -nostdin -v error -y -f concat -safe 0 -i $O/l.txt -c copy $O/mute.mp4; ffprobe -v error -show_entries format=duration -of csv=p=0 $O/mute.mp4
V="-c:v libx264 -preset medium -b:v 1200k -maxrate 4M -bufsize 8M -pix_fmt yuv420p -g 150 -tune animation"
ffmpeg -nostdin -v error -y -i $O/mute.mp4 $V -pass 1 -passlogfile $O/p -an -f null -
ffmpeg -nostdin -v error -y -i $O/mute.mp4 $V -pass 2 -passlogfile $O/p -an $O/small.mp4
ffmpeg -nostdin -v error -y -i out/s1/sfx.wav -i out/sp/sfx2.wav -filter_complex "[0:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:117.1,asetpts=PTS-STARTPTS,afade=t=out:st=116.9:d=0.2[a];[1:a]aresample=48000,aformat=channel_layouts=stereo[b];[a][b]concat=n=2:v=0:a=1" $O/sfx.wav
bash scripts/spur_mux.sh $O/small.mp4 $O/sfx.wav 0 $O/film.mp4; ls -la $O/film.mp4
