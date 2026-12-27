#!/bin/bash
# звук пробы: голос 11.7–30.0 + настоящие записи; bash scripts/ck_sound.sh → videos/schnitt/iglu/stil/proba2.mp4
D=public/anc/fell/snd; S=("0.05 0.30" "0.54 1.03" "1.02 1.84" "1.51 2.10" "2.0 3.0"); I=(); F=""; M=""; n=0
add(){ I+=(-i "$1"); F+="[$n:a]$2[a$n];"; M+="[a$n]"; n=$((n+1)); }
add public/schnitt/iglu/voice_full.mp3 "atrim=11.7:30.0,asetpts=PTS-STARTPTS,volume=1.5,apad=whole_dur=18.3"
add $D/winter_wind.mp3 "atrim=5:12.6,asetpts=PTS-STARTPTS,afade=t=in:d=0.3,afade=t=out:st=5.9:d=1.2,volume=0.30"
add public/anc/sfx_pd/fire_small.mp3 "atrim=1:9.8,asetpts=PTS-STARTPTS,afade=t=in:d=0.5,afade=t=out:st=6.6:d=1.8,volume=0.32,adelay=6200:all=1"
add $D/bubbles.mp3 "atrim=0.9:6,asetpts=PTS-STARTPTS,lowpass=f=1800,afade=t=in:d=0.8,afade=t=out:st=4.2:d=0.7,volume=0.35,adelay=13500:all=1"
for s in "${S[@]}"; do set -- $s; add $D/snow_steps.mp3 "atrim=$2:$(awk "BEGIN{print $2+0.42}"),asetpts=PTS-STARTPTS,afade=t=out:st=0.3:d=0.12,volume=0.5,adelay=$(awk "BEGIN{print $1*1000}"):all=1"; done
for t in 2720 3040 3360; do add $D/body_snow.mp3 "atrim=1.05:1.25,asetpts=PTS-STARTPTS,afade=t=out:st=0.12:d=0.08,lowpass=f=900,volume=1.3,adelay=$t:all=1"; done
for t in 2180 4080 5880; do add $D/swish.mp3 "atrim=0:0.45,asetpts=PTS-STARTPTS,afade=t=out:st=0.3:d=0.15,volume=0.22,adelay=$t:all=1"; done
ffmpeg -v error -y "${I[@]}" -filter_complex "${F}${M}amix=inputs=$n:normalize=0:duration=first,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000[o]" -map "[o]" -t 18.3 out/ckr/a.wav &&
ffmpeg -v error -y -i out/ckr/v.mp4 -i out/ckr/a.wav -c:v copy -c:a aac -b:a 192k -shortest videos/schnitt/iglu/stil/proba2.mp4 && ls -la videos/schnitt/iglu/stil/proba2.mp4
