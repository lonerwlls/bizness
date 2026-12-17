#!/bin/bash
# Подъём после перезапуска сервера: очередь сборок (и чистка кусков записи эфира, если она идёт).
# Автослежку (auto_watch.sh) больше НЕ запускает — решение пользователя 17.12: эфиры проверяем раз в 2 часа.
#   bash scripts/stream_watch/resume.sh   (можно запускать сколько угодно раз — дубли не создаёт)
# Очередь сборок: /home/user/stream_watch/queue.txt — по строке на spec.json; собирается по одному,
# готовые (есть итоговый .mp4 новее spec.json) пропускаются.
R=$(cd "$(dirname "$0")/../.." && pwd); W=/home/user/stream_watch; cd "$R"
[ -n "$(ls $W/live/*/*.ts 2>/dev/null)" ] && ! pgrep -f "clean_live_loop" >/dev/null && (setsid nohup bash -c 'exec -a clean_live_loop bash -c "while true; do find /home/user/stream_watch/live -name \"*.ts\" -mmin +20 -delete; sleep 120; done"' >/dev/null 2>&1 &)
if ! pgrep -f "build_queue_loop" >/dev/null && [ -s $W/queue.txt ]; then
  setsid nohup bash -c 'exec -a build_queue_loop bash '"$R"'/scripts/stream_watch/build_queue.sh' >> $W/queue.log 2>&1 &
fi
# Идущая запись эфира: /home/user/stream_watch/live_rec.txt — строка "канал папка" (удалить файл, когда эфир кончился).
if [ -s $W/live_rec.txt ]; then
  read CH D < $W/live_rec.txt
  pgrep -f "record.sh $CH" >/dev/null || (setsid nohup bash "$R"/scripts/stream_watch/record.sh $CH $D >/dev/null 2>&1 &)
  pgrep -f "live_tr.py $D" >/dev/null || (setsid nohup python3 "$R"/scripts/stream_watch/live_tr.py $D 30 >> $W/live_tr.log 2>&1 &)
fi
pgrep -af "record.sh|live_tr|auto_watch|clean_live_loop|build_queue_loop|make_zcut" | cut -c1-100
