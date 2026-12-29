#!/bin/bash
# bash scripts/iglu_final.sh — весь фильм: куски обеих частей + голос + out/ig/sfx_full.wav; два прохода, чтобы файл был меньше 100 МБ
O=videos/schnitt/iglu/film.mp4; D=368.2; T=out/ig; ls $T/v/Fin-iglu1_*.mp4 $T/v/Fin-iglu2_*.mp4 | sed "s|.*|file '$PWD/&'|" > $T/list.txt
ffmpeg -nostdin -v error -y -i public/schnitt/iglu/voice_full.mp3 -i $T/sfx_full.wav -filter_complex "[0:a]loudnorm=I=-16:TP=-2,aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=$D,asplit[v][k];[1:a]volume=6dB[s];[s][k]sidechaincompress=threshold=0.04:ratio=2.5:attack=25:release=300[d];[v][d]amix=2:normalize=0:duration=first,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000[a]" -map "[a]" -t $D $T/ton.wav || exit 1
V="-vf hqdn3d=1.5:1.5:4:4 -c:v libx264 -preset medium -b:v 1950k -maxrate 6000k -bufsize 9000k -pix_fmt yuv420p -passlogfile $T/pass"
ffmpeg -nostdin -v error -y -f concat -safe 0 -i $T/list.txt $V -pass 1 -an -f null /dev/null && ffmpeg -nostdin -v error -y -f concat -safe 0 -i $T/list.txt -i $T/ton.wav -map 0:v -map 1:a $V -pass 2 -t $D -c:a aac -b:a 160k -movflags +faststart $O && ls -la $O
