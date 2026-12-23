#!/bin/bash
# листы стоп-кадров целой части: fell_sheets.sh <p4.tsx> <PLAN4> <Fin-fell4> <outdir> [n] — в два процесса
mapfile -t N < <(python3 - "$1" "$2" <<'P'
import re,sys
s=open('src/fell/'+sys.argv[1]).read();s=s[s.index(sys.argv[2]+':'):]
n=re.findall(r'"(\w+)"\]',s);h=(len(n)+1)//2
print(','.join(n[:h]));print(','.join(n[h:]))
P
)
node scripts/fell_shots.mjs $4a 0.33 $3 "${N[0]}" ${5:-3} & node scripts/fell_shots.mjs $4b 0.33 $3 "${N[1]}" ${5:-3} & wait
ls $4a/sheet* $4b/sheet*
