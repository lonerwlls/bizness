#!/bin/bash
# bash scripts/kam_blick.sh 0.5,1.2,… — стоп-кадры пробы камеры листом out/ig/m_01.jpg
rm -f out/ig/s/*.jpg out/ig/m_*.jpg; node scripts/iglu.mjs stills "$1" Fin-kamera 2>&1 | grep -vi mem; bash scripts/blaetter.sh "$PWD/out/ig/s" out/ig/m
