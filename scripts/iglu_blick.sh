#!/bin/bash
# bash scripts/iglu_blick.sh 89.5,91.0,… — стоп-кадры остатка фильма листами out/ig/d_XX.jpg
rm -f out/ig/s/*.jpg out/ig/d_*.jpg; node scripts/iglu.mjs stills "$1" Fin-iglu2 2>&1 | grep -vi mem; bash scripts/blaetter.sh "$PWD/out/ig/s" out/ig/d
