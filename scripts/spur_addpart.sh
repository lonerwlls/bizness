# подключить часть N к film.tsx и index.tsx: bash scripts/spur_addpart.sh 4
N=$1; P=$((N-1)); grep -q "PLAN$N," src/spur/film.tsx && exit 0
sed -i "s/^import { PLAN$P, END$P }.*/&\nimport { PLAN$N, END$N } from \".\/p$N\";/; s/^export const PART$P .*/&\nexport const PART$N = mk(PLAN$N, END$N, END$P);/" src/spur/film.tsx
sed -i "s/PART$P }/PART$P, PART$N }/; s/\[$P, PART$P\]\]/[$P, PART$P], [$N, PART$N]]/" src/spur/index.tsx
