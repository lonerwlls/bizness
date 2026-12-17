#!/bin/bash
# Подъём после перезапуска сервера: слежка за эфирами, чистка старых кусков записи, очередь сборок.
#   bash scripts/stream_watch/resume.sh   (можно запускать сколько угодно раз — дубли не создаёт)
# Очередь сборок: /home/user/stream_watch/queue.txt — по строке на spec.json; собирается по одному,
# готовые (есть итоговый .mp4 новее spec.json) пропускаются.
R=$(cd "$(dirname "$0")/../.." && pwd); W=/home/user/stream_watch; cd "$R"
pgrep -f "stream_watch/auto_watch.sh" >/dev/null || (KEEP=20 setsid nohup bash scripts/stream_watch/auto_watch.sh >> $W/auto.log 2>&1 &)
pgrep -f "clean_live_loop" >/dev/null || (setsid nohup bash -c 'exec -a clean_live_loop bash -c "while true; do find /home/user/stream_watch/live -name \"*.ts\" -mmin +20 -delete; sleep 120; done"' >/dev/null 2>&1 &)
if ! pgrep -f "build_queue_loop" >/dev/null && [ -s $W/queue.txt ]; then
  setsid nohup bash -c 'exec -a build_queue_loop bash '"$R"'/scripts/stream_watch/build_queue.sh' >> $W/queue.log 2>&1 &
fi
pgrep -af "auto_watch|clean_live_loop|build_queue_loop|make_zcut" | cut -c1-100
