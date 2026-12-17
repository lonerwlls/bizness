#!/bin/bash
# Собирает по очереди spec.json (и строки cmd:<команда>) из /home/user/stream_watch/queue.txt (готовые пропускает).
R=$(cd "$(dirname "$0")/../.." && pwd); W=/home/user/stream_watch; cd "$R"
while read -r s <&3; do
  [ -z "$s" ] && continue
  if [ "${s#cmd:}" != "$s" ]; then   # строка "cmd:<команда>" — тяжёлая задача (whisper и т.п.), выполняется один раз
    k=$(echo "$s" | md5sum | cut -c1-12); [ -f $W/.done_$k ] && continue
    echo "$(date -u +%F_%T) run ${s#cmd:}"; bash -c "${s#cmd:}" < /dev/null >> $W/queue_cmd.log 2>&1 && touch $W/.done_$k; continue
  fi
  while pgrep -f "make_zcut.py $s" >/dev/null; do sleep 30; done   # уже собирается (после перезапуска очереди) — ждём
  o=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['out'])" "$s")
  [ -s "$o" ] && [ "$o" -nt "$s" ] && continue
  while [ $(df --output=avail -k / | tail -1) -lt 3000000 ]; do sleep 120; done   # ждём ≥3 ГБ свободного места
  n=$(basename "$(dirname "$s")"); echo "$(date -u +%F_%T) build $n"
  python3 scripts/streamcut/make_zcut.py "$s" < /dev/null > $W/b_$n.log 2>&1 && touch "$o"
done 3< $W/queue.txt
echo "$(date -u +%F_%T) queue done"
