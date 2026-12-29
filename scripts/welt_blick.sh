#!/bin/bash
# Три кадра единого стиля → videos/schnitt/kaugummi/mir_1..3.jpg
cd "$(dirname "$0")/.."; mkdir -p out/oma/leer; B=out/oma/w
npx remotion bundle src/schnitt/stilwelt.tsx --out-dir=$B --public-dir=out/oma/leer --log=error
for i in 0 1 2; do npx remotion still $B Fin-welt videos/schnitt/kaugummi/mir_$((i+1)).jpg --frame=$i --image-format=jpeg --gl=swiftshader --log=error & done; wait
