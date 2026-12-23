#!/bin/bash
# Чистовик пробы: bash scripts/sosedka_render.sh  → videos/sosedka/proba.mp4
mkdir -p out videos/sosedka; npx remotion render src/sosedka/index.tsx Sosedka-proba videos/sosedka/proba.mp4 --gl=swangle --concurrency=${J:-3} --crf=16 --jpeg-quality=95 --timeout=240000 --log=info > out/sos.log 2>&1; tail -c 300 out/sos.log
