#!/bin/bash
# рендер длинного фильма кусками из замороженной копии: bash scripts/film16_video.sh Fin-luft КАДРОВ [КУСКОВ] ; TEILE="2 5" только эти куски заново
cd "$(dirname "$0")/.." || exit 1; ID=$1; N=$2; T=${3:-8}; O=out/film16/$ID; Q=$O/quelle_$(date +%s); mkdir -p $O/v $Q; cp -r src/. $Q/; S=$(( (N+T-1)/T ))
for i in ${TEILE:-$(seq 0 $((T-1)))}; do : > $O/neu_$i; for v in 1 2; do QUELLE=$Q node scripts/film16.mjs $ID video $((i*S)) $(((i+1)*S-1)) $i; [ $O/v/$i.mp4 -nt $O/neu_$i ] && break; done; [ $O/v/$i.mp4 -nt $O/neu_$i ] && echo "ok $i $(date +%T)" || { echo "КУСОК $i НЕ ГОТОВ"; exit 1; }; done; echo ALLES
