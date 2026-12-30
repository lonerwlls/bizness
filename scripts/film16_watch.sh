#!/bin/bash
# листы готового видео, кадр каждые 0,5 с: bash scripts/film16_watch.sh video.mp4 папка
mkdir -p $2; ffmpeg -v error -y -i "$1" -vf "fps=2,scale=384:-1,drawtext=text='%{pts\:hms}':x=4:y=196:fontsize=15:fontcolor=yellow:box=1:boxcolor=black,tile=6x10" -qscale:v 4 $2/w%02d.jpg; ls $2
