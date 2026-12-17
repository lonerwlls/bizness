#!/bin/bash
# Автослежка за всеми нашими стримерами. Раз в 30 мин проверяет, кто в эфире.
# Для каждого нового эфира запускает: запись кусками (record.sh), расшифровку + кадры каждые 15 с (live_tr.py),
# чат (chat.py). Всё лежит в /home/user/stream_watch/live/<канал>/. Видео хранится KEEP мин (диск),
# расшифровка, кадры и чат — весь эфир. После конца эфира (10 мин офлайн) всё останавливает.
#   setsid nohup bash scripts/stream_watch/auto_watch.sh >> /home/user/stream_watch/auto.log 2>&1 &
H=$(cd "$(dirname "$0")" && pwd); W=/home/user/stream_watch/live; KEEP=${KEEP:-20}; mkdir -p $W
declare -A OFF
while true; do
  for c in zloyn mokrivskyi mellstroy evelone2004 leva2k; do
    D=$W/$c; s=$(timeout 40 yt-dlp --no-warnings --print "%(is_live)s|%(title)s" "https://www.twitch.tv/$c" 2>/dev/null | tail -1)
    if [[ "$s" == True* ]]; then
      OFF[$c]=0
      if ! pgrep -f "record.sh $c " >/dev/null; then
        mkdir -p $D; echo "$(date -u +%F' '%T) $c LIVE: ${s#True|}" | tee -a $D/events.txt
        setsid nohup bash $H/record.sh $c $D >/dev/null 2>&1 &
        setsid nohup python3 $H/live_tr.py $D $KEEP >> $D/tr.log 2>&1 &
        setsid nohup python3 $H/chat.py $c $D/chat.jsonl >> $D/chat.log 2>&1 &
      fi
    elif pgrep -f "record.sh $c " >/dev/null; then
      OFF[$c]=$(( ${OFF[$c]:-0} + 1 ))
      if (( OFF[$c] >= 1 )); then
        echo "$(date -u +%F' '%T) $c OFFLINE" | tee -a $D/events.txt
        pkill -f "record.sh $c "; pkill -f "twitch.tv/$c"; pkill -f "chat.py $c "
        sleep 150; pkill -f "live_tr.py $D "   # даём дорасшифровать хвост
      fi
    fi
  done
  sleep 1800
done
