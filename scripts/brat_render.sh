# bash scripts/brat_render.sh <out.mp4> [scale]  — звук + рендер главы 1
set -e; cd "$(dirname "$0")/.."; [ -f public/anc/brat/mix.wav ] || touch public/anc/brat/mix.wav
node scripts/brat_stills.mjs out/brs_tmp 0.2 > /dev/null; python3 scripts/brat_sound.py out/brat_marks.json public/anc/brat/mix.wav; cp public/anc/brat/mix.wav out/bratpub/anc/brat/
npx remotion render src/brat/index.tsx Fin-brat1 "$1" --public-dir=out/bratpub --scale=${2:-1} --crf=18 --gl=swangle --concurrency=4 --log=error
