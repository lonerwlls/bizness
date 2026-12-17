#!/bin/bash
# Собирает по очереди spec.json из /home/user/stream_watch/queue.txt (готовые пропускает).
R=$(cd "$(dirname "$0")/../.." && pwd); W=/home/user/stream_watch; cd "$R"
while read -r s; do
  [ -z "$s" ] && continue
  o=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['out'])" "$s")
  [ -s "$o" ] && [ "$o" -nt "$s" ] && continue
  while [ $(df --output=avail -k / | tail -1) -lt 4000000 ]; do sleep 120; done   # ждём ≥4 ГБ свободного места
  n=$(basename "$(dirname "$s")"); echo "$(date -u +%F_%T) build $n"
  python3 scripts/streamcut/make_zcut.py "$s" > $W/b_$n.log 2>&1 && touch "$o"
done < $W/queue.txt
echo "$(date -u +%F_%T) queue done"
