#!/usr/bin/env python3
# Кто говорит: по движению губ у каждого лица в кадре. who.py <имя куска в m/src> [нач кон] — фразы с пометкой Л/П (левый/правый в кадре), 1 — в кадре один, ? — неясно
import sys, json, subprocess, os, numpy as np, cv2
M = '/home/user/stream_watch/m/src'; n = sys.argv[1]; W = json.load(open(f'{M}/{n}.json')); a, b = (float(x) for x in (sys.argv[2:4] or (0, W[-1][2] + 1)))
w, h = 1280, 720; Y = cv2.FaceDetectorYN.create(os.path.dirname(os.path.abspath(__file__)) + '/yunet.onnx', '', (640, 360), .7)
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-threads', '2', '-ss', str(a), '-i', f'{M}/{n}.mp4', '-t', str(b - a), '-vf', f'fps=15,scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
F = []; prev = {}; i = 0; r = None
while True:
    d = p.stdout.read(w * h * 3)
    if len(d) < w * h * 3: break
    im = np.frombuffer(d, np.uint8).reshape(h, w, 3)
    if i % 3 == 0:
        q = Y.detect(cv2.resize(im, (640, 360)))[1]; r = sorted((x * 2 for x in q if x[2] > 32), key=lambda x: x[0]) if q is not None else []
    c = {}; g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
    for x in r:
        k = 'Л' if len(r) > 1 and x is r[0] else 'П' if len(r) > 1 and x is r[-1] else '1' if len(r) == 1 else 'С'; mx, my = (x[10] + x[12]) / 2, (x[11] + x[13]) / 2; s = x[2] * .32
        y0, y1, x0, x1 = (int(max(0, v)) for v in (my - s * .8, my + s, mx - s, mx + s))
        if y1 - y0 < 8 or x1 - x0 < 8 or y1 > h or x1 > w: continue
        z = cv2.resize(g[y0:y1, x0:x1], (32, 32)).astype(float); z = (z - z.mean()) / (z.std() + 5)
        if k in prev: c[k] = float(np.abs(z - prev[k]).mean())
        prev[k] = z
    prev = {k: v for k, v in prev.items() if k in c or True}; F.append(c); i += 1
def en(t0, t1, k): v = [f[k] for f in F[int((t0 - a) * 15):int((t1 - a) * 15) + 1] if k in f]; return np.mean(v) if v else 0
out = []; cur = None
for x in W:
    if x[1] < a or x[2] > b: continue
    if cur and x[1] - cur[2] < .35 and cur[2] - cur[1] < 4: cur[0] += ' ' + x[0].strip(); cur[2] = x[2]
    else: cur = [x[0].strip(), x[1], x[2]]; out.append(cur)
for t, s, e in out:
    E = {k: en(s, e, k) for k in 'ЛПС1'}; m = sorted(((v, k) for k, v in E.items() if v), reverse=True); k = '-' if not m else m[0][1] if len(m) < 2 or m[0][0] > m[1][0] * 1.25 else '?'
    print(f'{s:.1f}-{e:.1f} {k} {t}', ' '.join(f'{k}{v:.2f}' for v, k in m))
