#!/bin/bash
# Отдельные кадры по времени озвучки: N=имя bash scripts/sosedka_stills.sh "77 88.5 …"  → out/st_<имя>/sheet.jpg (4 в ряд). COL=3 SC=0.34 J=4
D=out/st_${N:-o}; rm -rf "$D"; mkdir -p "$D"; npx remotion bundle src/sosedka/index.tsx --out-dir="$PWD/$D/b" --log=error || exit 1
one() { f=$(python3 -c "print(round($1*30))"); npx remotion still "$D/b" Sosedka "$D/$(printf %07.2f "$1").jpg" --frame="$f" --scale="${SC:-0.34}" --props='{"dpr":0.5}' --image-format=jpeg --gl=swangle --timeout=240000 --log=error; }
export -f one; export D SC; printf '%s\n' $1 | xargs -P "${J:-4}" -I{} bash -c 'one {}'
rm -rf "$D/b"; n=$(ls "$D"/*.jpg | wc -l); C=${COL:-4}; ffmpeg -v error -y -pattern_type glob -i "$D/*.jpg" -vf tile=${C}x$(( (n+C-1)/C )):padding=4 -frames:v 1 "$D/sheet.jpg"; echo "$n кадров"
