#!/usr/bin/env python3
# Где в длинных эфирах сильные места: клипы зрителей -> секунды записи (берём сами из записи, клипы не качаем).
# peaks.py <канал> <файл клипов: просмотры|id|длина|timestamp|название> <сколько> — печатает: запись, секунда, сумма просмотров, число клипов, названия
import sys, subprocess, json, os
from concurrent.futures import ThreadPoolExecutor
ch, f, N = sys.argv[1], sys.argv[2], int(sys.argv[3]); C = f'/home/user/stream_watch/m/vods_{ch}.json'
if not os.path.exists(C):
    ids = [l.strip()[1:] for l in subprocess.run(['yt-dlp', '--flat-playlist', '--print', 'id', f'https://www.twitch.tv/{ch}/videos?filter=archives'], capture_output=True, text=True).stdout.split()]
    def one(v):
        r = subprocess.run(['yt-dlp', '--skip-download', '--print', '%(timestamp)s|%(duration)s', 'https://www.twitch.tv/videos/' + v], capture_output=True, text=True).stdout.strip().split('|')
        return [v, int(float(r[0])), int(float(r[1]))] if len(r) == 2 and r[0] not in ('', 'NA') else None
    with ThreadPoolExecutor(6) as ex: json.dump([x for x in ex.map(one, ids) if x], open(C, 'w'))
V = json.load(open(C)); P = []
for l in open(f):
    v, i, d, t, n = l.rstrip('\n').split('|', 4); t = float(t); d = float(d)
    for vid, s, du in V:
        if s <= t <= s + du + 120: P.append((vid, t - s - d, d, int(v), n)); break
P.sort(); G = []
for p in P:
    if G and G[-1][0][0] == p[0] and p[1] - G[-1][-1][1] < 75 and p[1] - G[-1][0][1] < 240: G[-1].append(p)
    else: G.append([p])
G.sort(key=lambda g: -sum(x[3] for x in g) * len(g) ** .5)
for g in G[:N]: b = max(g, key=lambda x: x[3]); print(f"{g[0][0]} {g[0][1]:.0f}-{max(x[1] + x[2] for x in g):.0f} пик {b[1]:.0f} просм {sum(x[3] for x in g)} шт {len(g)}: " + ' / '.join(dict.fromkeys(x[4][:40] for x in sorted(g, key=lambda x: -x[3])[:4])))
