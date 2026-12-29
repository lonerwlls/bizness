#!/usr/bin/env python3
# Студийный эфир с переключением камер (VOD 2932196917): квадрат, у каждого плана своё окно. mkshots.py <id> '[[секунда_источника, x, y, сторона], ...]'
# Сначала month.py spec (cam m35k), потом этот скрипт, только потом id в очередь сборки.
import json, subprocess, sys
k = sys.argv[1]; S = json.loads(sys.argv[2]); M = '/home/user/stream_watch/m/src/'
p = f'/home/user/bizness/shorts/viral/{k}/spec.json'; s = json.load(open(p)); src = s['src']
if '_cut_' in src: sys.exit('уже собрано')
a = max(0, min(x[0] for x in s['parts']) - 1.5); b = max(x[1] for x in s['parts']) + 1.5; o = f'{M}shots_cut_{k}.mp4'; f = []
for i, (t, x, y, w) in enumerate(S):
    t0 = max(0, t - a); t1 = S[i + 1][0] - a if i + 1 < len(S) else 1e4
    f.append(f'[0:v]trim={t0}:{t1},setpts=PTS-STARTPTS,crop={w}:{w}:{x}:{y},scale=1080:1080:flags=lanczos,setsar=1[v{i}]')
fc = ';'.join(f) + ';' + ''.join(f'[v{i}]' for i in range(len(S))) + f'concat=n={len(S)}:v=1[v]'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-t', str(b - a), '-i', src, '-filter_complex', fc, '-map', '[v]', '-map', '0:a', '-c:a', 'aac', '-b:a', '256k', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '13', o], check=True)
s['parts'] = [[round(x - a, 2), round(y - a, 2)] for x, y in s['parts']]; s['subs'] = [[t, c, round(q - a, 2)] for t, c, q in s['subs']]; s['src'] = o; json.dump(s, open(p, 'w'), ensure_ascii=False); print(k, s['parts'])
