#!/bin/bash
# Отдельная версия для YouTube Shorts: 1440×2560 (YouTube даёт роликам выше 1080p кодек получше → меньше «пикселей»).
#   bash scripts/streamcut/yt_export.sh shorts/viral/<id>/<id>.mp4   → <id>_yt.mp4 рядом
f="$1"; o="${f%.mp4}_yt.mp4"
ffmpeg -v error -y -i "$f" -vf "scale=1440:2560:flags=lanczos,format=yuv420p" -c:v libx264 -profile:v high -level 5.1 \
  -preset slow -crf ${CRF:-16} -maxrate ${MAXR:-30M} -bufsize 60M -c:a copy -movflags +faststart "$o" && ls -la "$o" | awk '{print $5, $9}'
