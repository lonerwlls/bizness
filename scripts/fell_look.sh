#!/bin/bash
# bash scripts/fell_look.sh <кусок.mp4> <out.jpg> [каждый n-й кадр] — лист кадров готового куска
ffmpeg -v error -y -i "$1" -vf "select=not(mod(n\,${3:-9})),scale=400:-1,tile=8x7:padding=3" -frames:v 1 -q:v 4 "$2"
