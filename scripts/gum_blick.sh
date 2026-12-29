#!/bin/bash
# bash scripts/gum_blick.sh "сек,сек" [лист] — стоп-кадры части 1 «жвачка» листом out/gu/m_01.jpg
rm -f out/gu/s/*.jpg out/gu/m_*.jpg; node scripts/gum.mjs stills "$1" 2>&1 | grep -vi mem; bash scripts/blaetter.sh "$PWD/out/gu/s" out/gu/m
