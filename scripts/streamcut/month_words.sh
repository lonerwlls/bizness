#!/bin/bash
# Очередь скачивания и расшифровки: папка с файлами *.tsv, готовые куски month.py пропускает. Файл done — обработан.
D=$1; idle=0
while [ $idle -lt 60 ]; do f=$(ls $D/*.tsv 2>/dev/null | head -1); if [ -z "$f" ]; then idle=$((idle+1)); sleep 30; continue; fi; idle=0; T=${T:-2} python3 "$(dirname "$0")/month.py" get "$f" && mv "$f" "$f.done" || mv "$f" "$f.fail"; done
