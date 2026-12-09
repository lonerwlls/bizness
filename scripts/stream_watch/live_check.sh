#!/bin/bash
# Кто из наших стримеров сейчас в прямом эфире (Twitch). Печатает «канал: LIVE | название» или «канал: нет».
# bash scripts/stream_watch/live_check.sh
for c in zloyn mokrivskyi mellstroy evelone2004 leva2k; do
  s=$(timeout 40 yt-dlp --no-warnings --print "%(is_live)s|%(title)s" "https://www.twitch.tv/$c" 2>/dev/null | tail -1)
  if [[ "$s" == True* ]]; then echo "$c: LIVE | ${s#True|}"; else echo "$c: нет"; fi
done
