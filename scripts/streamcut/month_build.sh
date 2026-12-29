#!/bin/bash
# Очередь сборки: bash month_build.sh файл — по одному id на строку; готовые пропускает, ролик, который уже собирает другая очередь (есть spec.json.b), не берёт; дописывать можно на ходу. Пустая очередь 40 мин — выход.
R=$(cd "$(dirname "$0")/../.." && pwd); cd "$R"; Q=$1; idle=0
while [ $idle -lt 80 ]; do
  id=$(while read -r i; do [ -n "$i" ] && [ ! -e "shorts/viral/$i/$i.mp4" ] && [ ! -e "shorts/viral/$i/.fail" ] && [ ! -e "shorts/viral/$i/spec.json.b" ] && echo "$i" && break; done < "$Q")
  if [ -z "$id" ]; then idle=$((idle+1)); sleep 30; continue; fi
  idle=0; s=$(date +%s); rm -f shorts/viral/$id/*_stills.jpg
  S="shorts/viral/$id/spec.json"; python3 - "$S" <<'P'
import json,sys; s=json.load(open(sys.argv[1])); s['out']=s['out'].replace('.mp4','.tmp.mp4'); json.dump(s,open(sys.argv[1]+'.b','w'),ensure_ascii=False)
P
  if nice -n 5 python3 scripts/streamcut/make_nz.py $S.b > /tmp/mb_$$.log 2>&1 && [ -s shorts/viral/$id/$id.tmp.mp4 ]; then mv shorts/viral/$id/$id.tmp.mp4 shorts/viral/$id/$id.mp4; echo "ОК $id $(( $(date +%s)-s )) с $(du -m shorts/viral/$id/$id.mp4 | cut -f1) МБ"; else touch shorts/viral/$id/.fail; echo "ОШИБКА $id: $(tail -3 /tmp/mb_$$.log)"; fi
  rm -f $S.b shorts/viral/$id/*.track.json shorts/viral/$id/*.f32
done
