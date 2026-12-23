#!/bin/bash
# Отдельные кадры по общему времени озвучки: bash scripts/sosedka_stills.sh Sosedka-proba 0 "77 88.5 …"  (лист: out/st_<id>/sheet.jpg)
C=$1; T0=$2; D=out/st_${N:-o}; rm -rf "$D"; mkdir -p "$D"; npx remotion bundle src/sosedka/index.tsx --out-dir="$PWD/$D/b" --log=error || exit 1
printf '%s\n' $3 | nice -n 19 xargs -P ${J:-4} -I{} sh -c 'f=$(python3 -c "print(round(({}-'$T0')*30))"); npx remotion still '"$D/b $C $D"'/$(printf %07.2f {}).jpg --frame=$f --scale=${SC:-0.34} --image-format=jpeg --gl=swangle --timeout=240000 --log=error'
rm -rf "$D/b"; n=$(ls $D/*.jpg | wc -l); ffmpeg -v error -y -pattern_type glob -i "$D/*.jpg" -vf tile=4x$(( (n+3)/4 )):padding=4 -frames:v 1 "$D/sheet.jpg"; echo "$n"
