#!/bin/bash
# проба нового визуала: рендер двумя частями, звук (голос, ветер, огонь, варежки, стук кружки), сборка
cd "$(dirname "$0")/.." || exit 1
node scripts/neu.mjs video 0 209 a & node scripts/neu.mjs video 210 419 b & wait
printf "file a.mp4\nfile b.mp4\n" > out/neu/l.txt
P=public/anc/sfx_pd
ffmpeg -nostdin -v error -y -f concat -i out/neu/l.txt -ss 258 -t 13.6 -i public/schnitt/iglu/voice_full.mp3 -stream_loop -1 -i $P/wind_cold.mp3 -stream_loop -1 -i $P/fire_small.mp3 -i out/ttw/public/blini/sfx/cloth_soft.wav -i out/ttw/public/blini/sfx/clink.wav -filter_complex "[1]loudnorm=I=-15:TP=-1.5[v];[2]atrim=0:14,volume='if(lt(t,9.2),0.22,max(0.05,0.22-0.25*(t-9.2)))':eval=frame[w];[3]atrim=0:14,volume='if(lt(t,9.2),0,min(0.35,0.35*(t-9.2)))':eval=frame[f];[4]adelay=3200|3200,volume=0.4[c];[5]atrim=0:0.5,afade=t=out:st=0.2:d=0.3,adelay=7450|7450,volume=0.12[k];[v][w][f][c][k]amix=5:normalize=0:duration=longest,atrim=0:14,afade=t=out:st=13.6:d=0.4,alimiter=limit=0.9[a]" -map 0:v -map "[a]" -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -t 14 -movflags +faststart videos/schnitt/iglu/stil/proba_novyi_vizual.mp4
echo fertig
