#!/bin/bash
# Облегчённая копия <id>_tg.mp4 для Telegram, если ролик тяжелее 49 МБ: bash bot/light.sh <id> [<id>…]
cd "$(dirname "$0")/../shorts/viral" || exit 1
for n in "$@"; do
  f=$n/$n.mp4; [ "$(stat -c %s "$f")" -le 49000000 ] && continue
  k=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f" | awk '{print int(46e6*8/$1/1000)-260}'); T=$(mktemp -d)
  ffmpeg -v error -y -i "$f" -c:v libx264 -preset fast -pix_fmt yuv420p -b:v ${k}k -pass 1 -passlogfile "$T/p" -an -f null - &&
  ffmpeg -v error -y -i "$f" -c:v libx264 -preset fast -pix_fmt yuv420p -b:v ${k}k -pass 2 -passlogfile "$T/p" -c:a copy -movflags +faststart "$n/${n}_tg.mp4"
  rm -rf "${T:?}"; ls -la "$n/${n}_tg.mp4"
done
