#!/bin/bash
# bash scripts/maske_mux.sh <немое.mp4> <sfx.wav> <начало в озвучке, с> <итог.mp4> — голос главный, звуки под ним чуть тише
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$1")
ffmpeg -nostdin -v error -y -i "$1" -i "$2" -ss "$3" -t "$D" -i public/anc/maske/voice.mp3 -filter_complex \
 "[2:a]volume=7dB,alimiter=limit=0.8,aresample=48000,aformat=channel_layouts=stereo,apad,asplit[v][k];[1:a]volume=4dB[s];[s][k]sidechaincompress=threshold=0.03:ratio=3:attack=30:release=350[d];[v][d]amix=2:normalize=0:duration=shortest,loudnorm=I=-15:TP=-3:LRA=11,aresample=48000,alimiter=limit=0.7:attack=2:release=60:level=disabled[a]" \
 -map 0:v -map "[a]" -t "$D" -c:v ${VC:-copy} -c:a aac -b:a 192k -movflags +faststart "$4"
