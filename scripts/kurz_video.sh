#!/bin/bash
# готовый Shorts: bash scripts/kurz_video.sh loch videos/schnitt/s1_loch/loch.mp4  (рендер, звук, листы просмотра out/kurz/Fin-loch/w*.jpg)
cd "$(dirname "$0")/.." || exit 1; ID=$1; O=out/kurz/Fin-$ID
N=$(node -e 'const s=require("fs").readFileSync("src/schnitt/'$ID'_voice.ts","utf8");console.log(Math.round((JSON.parse(s.match(/= (\{.*\})/s)[1]).words.at(-1).e+0.6)*30))'); H=$((N/2))
node scripts/kurz.mjs Fin-$ID video 0 $((H-1)) a & node scripts/kurz.mjs Fin-$ID video $H $N b & wait
python3 scripts/kurz_sound.py $ID $O/ton.wav || exit 1
printf "file v/a.mp4\nfile v/b.mp4\n" > $O/l.txt; mkdir -p "$(dirname "$2")"
ffmpeg -nostdin -v error -y -f concat -i $O/l.txt -i $O/ton.wav -map 0:v -map 1:a -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$2" && echo fertig "$2" "$(ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$2")"
for i in 0 1 2; do ffmpeg -nostdin -v error -y -ss $((i*24)) -t 24 -i "$2" -vf "fps=2,scale=240:-1,tile=16x3:padding=3" -frames:v 1 $O/w$i.jpg; done
