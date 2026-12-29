#!/bin/bash
# bash scripts/kam_mux.sh — куски пробы камеры + звук
O=videos/schnitt/iglu/stil/proba_kamera.mp4; ls out/ig/v/Fin-kamera_*.mp4 | sed "s|.*|file '$PWD/&'|" > out/ig/klist.txt
ffmpeg -nostdin -v error -y -f concat -safe 0 -i out/ig/klist.txt -i out/ig/kam.wav -map 0:v -map 1:a -af "loudnorm=I=-17:TP=-1.5:LRA=14,aresample=48000" -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$O" && ls -la "$O"
