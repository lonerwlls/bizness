#!/bin/bash
# bash scripts/iglu_mux.sh [итог.mp4] — куски + голос (главный) + звуки
O=${1:-videos/schnitt/iglu/part1.mp4}; ls out/ig/v/Fin-iglu1_*.mp4 | sed "s|.*|file '$PWD/&'|" > out/ig/list.txt
ffmpeg -nostdin -v error -y -f concat -safe 0 -i out/ig/list.txt -i out/ig/sfx.wav -t 88.9 -i public/schnitt/iglu/voice_full.mp3 -filter_complex "[2:a]afade=t=out:st=88.78:d=0.1,loudnorm=I=-16:TP=-2,aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=88.9,asplit[v][k];[1:a]volume=6dB[s];[s][k]sidechaincompress=threshold=0.04:ratio=2.5:attack=25:release=300[d];[v][d]amix=2:normalize=0:duration=first,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000[a]" -map 0:v -map "[a]" -t 88.9 -c:v libx264 -preset medium -crf 22 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$O" && ls -la "$O"
