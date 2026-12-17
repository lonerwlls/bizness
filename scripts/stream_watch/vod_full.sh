#!/bin/bash
# Полный просмотр записи эфира: весь звук → расшифровка (сек<TAB>текст) + листы кадров каждые 30 с.
#   bash scripts/stream_watch/vod_full.sh <vod_id> <папка>
H=$(cd "$(dirname "$0")" && pwd); V=$1; D=$2; mkdir -p "$D"; U="https://www.twitch.tv/videos/${V#v}"
[ -s "$D/a.wav" ] || python3 $H/hls_tools.py audio "$U" "$D/a.wav"
[ -s "$D/tr.txt" ] || python3 $H/longtr.py "$D/a.wav" "$D/tr.txt"
[ -d "$D/sheets" ] || python3 $H/hls_tools.py scan "$U" "$D/sheets" 30
echo "DONE $V"
