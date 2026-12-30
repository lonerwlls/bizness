#!/bin/bash
# Shorts «Tür zu!» целиком: bash scripts/tuer_video.sh голос.mp3 выход.mp4 (2 процесса по 2 потока)
cd "$(dirname "$0")/.." || exit 1
N=$(node -e 'const s=require("fs").readFileSync("src/schnitt/tuer_voice.ts","utf8");console.log(Math.round((JSON.parse(s.match(/= (\{.*\})/s)[1]).words.at(-1).e+0.6)*30))'); H=$((N*46/100))
node scripts/tuer.mjs video 0 $((H-1)) a & node scripts/tuer.mjs video $H $N b & wait
python3 scripts/tuer_sound.py "$1" out/tuer/ton.wav || exit 1
printf "file v/a.mp4\nfile v/b.mp4\n" > out/tuer/l.txt
ffmpeg -nostdin -v error -y -f concat -i out/tuer/l.txt -i out/tuer/ton.wav -map 0:v -map 1:a -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$2" && echo fertig "$2"
