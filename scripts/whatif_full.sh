#!/bin/bash
# Склейка всех 7 частей в videos/whatif/full.mp4 (меньше 100 МБ, два прохода). Чистовики: out/master/partN.mp4, иначе videos/whatif/partN.mp4
D=out/full; mkdir -p $D; I=(); F=""; L=""; k=0
for n in 1938 2373 2408 2778 2250 2923 2940; do i=$((k+1)); f=out/master/part$i.mp4; [ -f $f ] || f=videos/whatif/part$i.mp4; I+=(-i $f)
  s=$(python3 -c "print($n/30)"); F+="[$k:v]fps=30,setpts=PTS-STARTPTS,setsar=1[v$k];[$k:a]asetpts=PTS-STARTPTS,apad,atrim=0:$s[a$k];"; L+="[v$k][a$k]"; k=$i; done
ffmpeg -v error -y "${I[@]}" -filter_complex "$F${L}concat=n=7:v=1:a=1[v][a];[v]hqdn3d=1.5:1.5:4:4[o]" -map "[o]" -map "[a]" -c:v libx264 -preset ultrafast -crf 12 -pix_fmt yuv420p -c:a pcm_s16le $D/mid.mkv || exit 1
# Звук беру из исходных wav частей: в mp4 частей он короче картинки, и на склейке голос убегал вперёд на 0,4 с.
A=(); G=""; M=""; k=0
for n in 1938 2373 2408 2778 2250 2923 2940; do A+=(-i out/seg_WhatIf-p$((k+1))/sound.wav); G+="[$k:a]aresample=48000,asetpts=N/SR/TB,apad,atrim=end_sample=$((n*1600)),asetpts=N/SR/TB[a$k];"; M+="[a$k]"; k=$((k+1)); done
ffmpeg -v error -y "${A[@]}" -filter_complex "$G${M}concat=n=7:v=0:a=1,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,asetpts=N/SR/TB[o]" -map "[o]" -c:a pcm_s16le $D/sound.wav || exit 1
X=(-c:v libx264 -preset medium -b:v 1130k -pix_fmt yuv420p -passlogfile $D/p)
ffmpeg -v error -y -i $D/mid.mkv "${X[@]}" -pass 1 -an -f null /dev/null && ffmpeg -v error -y -i $D/mid.mkv -i $D/sound.wav -map 0:v -map 1:a "${X[@]}" -pass 2 -c:a aac -b:a 128k -t 587 -movflags +faststart videos/whatif/full.mp4 && ls -la videos/whatif/full.mp4
