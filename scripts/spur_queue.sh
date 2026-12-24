#!/bin/bash
# Ждёт чистовые фоны части, раскладывает их и рендерит часть кусками в out/sp: bash scripts/spur_queue.sh 2 3 4 …
cd /home/user/bizness; declare -A NEED=([2]="gorge cairn" [3]="wildnight valleynight slope" [4]="brook plain eve" [5]="rocknight lionrock valleynight slope plain" [6]="tribe eve rocknight lionrock slope valleynight" [7]="lionrock snowday" [8]="tribe snowday cave plain")
for p in "$@"; do for b in ${NEED[$p]}; do until grep -q "^DONE $b" out/al/f/$b.log 2>/dev/null; do sleep 10; done
  [ public/anc/spur/bg/$b.jpg -nt out/al/f/$b.png ] || { sleep 3; ONLY=$b python3 scripts/anc_bg/albgrade.py out/al/f public/anc/spur/bg; cp public/anc/spur/bg/$b*.jpg out/spurpub/anc/spur/bg/; }; done
  node scripts/spur_render.mjs Fin-spur$p out/sp all; done
