#!/usr/bin/env python3
# ТОП-5 «как делают люди» (26.12): размытый фон из этого же видео, простой заголовок, список 1–5, видео окном, цвета как есть, без музыки.
# python3 top5_simple.py top.json [--still t1,t2…]   (t — секунды готового ролика)
# top.json: name, items (по порядку 5…1) [{title, clips [[файл, нач, кон, [[x,y,w,h], …]]]}] — несколько окон складываются друг под другом; hide [x,y,w,h] — чужая надпись, закрываем чистым местом из соседних кадров
import sys, os, json, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
T = json.load(open(sys.argv[1])); D = os.path.dirname(os.path.abspath(sys.argv[1])); ROOT = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../..')
STILL = [float(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 and sys.argv[2] == '--still' else None
W, H, FPS = 1080, 1920, T.get('fps', 30); F = lambda s: ImageFont.truetype(f'{ROOT}/shorts/fonts/Rubik-Black.ttf', s)
WH, RED, YE, GR = (255, 255, 255), (255, 45, 45), (255, 235, 0), (45, 235, 60); Y0 = T.get('win_y', 905)
def head(k):  # k — какой момент идёт: видны названия этого и прошлых
    im = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(im)
    def row(y, parts, s, x=None):
        f = F(s); w = sum(f.getlength(t) for t, _ in parts); x = (W - w) / 2 if x is None else x
        for t, c in parts: d.text((x, y), t, font=f, fill=c, anchor='ls', stroke_width=round(s * .09), stroke_fill=(0, 0, 0)); x += f.getlength(t)
    row(215, [('ТОП 5 ', RED), ('СМЕШНЫХ', WH)], 72); row(295, [('МОМЕНТОВ ', WH), (T['name'], YE)], 72); row(368, [('(лучшее в конце)', GR)], 56)
    for r in range(5): i = 4 - r; row(480 + r * 90, [(f'{r + 1}. ', WH), (T['items'][i]['title'] if i <= k else '', WH)], 62, 90)
    a = np.asarray(im).astype(np.float32); return a[..., 2::-1], a[..., 3:] / 255
def frame(src, crops, hd):
    P = [src[y:y + h, x:x + w] for x, y, w, h in crops]; w0 = max(p.shape[1] for p in P); P = [cv2.resize(p, (w0, round(p.shape[0] * w0 / p.shape[1])), interpolation=cv2.INTER_CUBIC) for p in P]; p = np.vstack(P)
    s = min(T.get('win_w', 940) / p.shape[1], T.get('win_h', 830) / p.shape[0]); p = cv2.resize(p, None, fx=s, fy=s, interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC); h, w = p.shape[:2]
    b = P[0]; q = max(W / b.shape[1], H / b.shape[0]); bw, bh = round(W / q / 2) * 2, round(H / q / 2) * 2; y, x = (b.shape[0] - bh) // 2, (b.shape[1] - bw) // 2
    b = cv2.resize(b[max(y, 0):y + bh, max(x, 0):x + bw], (54, 96), interpolation=cv2.INTER_AREA); b = cv2.GaussianBlur(b, (0, 0), 5); o = cv2.GaussianBlur(cv2.resize(b, (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 14).astype(np.float32) * .8
    x = (W - w) // 2; o[Y0:Y0 + h, x:x + w] = p; c, a = hd; return np.clip(o * (1 - a) + c * a, 0, 255).astype(np.uint8)
def rd(f, t0, n):
    w, h = 1080, 1920  # TikTok отдаёт разный размер — приводим к одному
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', str(t0), '-i', f, '-vf', f'fps={FPS},scale=1080:1920:flags=lanczos', '-frames:v', str(n), '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
    for _ in range(n):
        b = p.stdout.read(w * h * 3)
        if len(b) < w * h * 3: break
        yield np.frombuffer(b, np.uint8).reshape(h, w, 3)
    p.stdout.close(); p.wait()
def clean(fr, box, a=0, b=None):  # fr — весь исходник, отдаём кадры a…b
     # надпись на неподвижном фоне: берём это место из ближайшего кадра без надписи
    x, y, w, h = box; R = [f[y:y + h, x:x + w] for f in fr]; n = np.array([(np.abs(cv2.Laplacian(cv2.GaussianBlur(r, (0, 0), 1.5).max(2), cv2.CV_32F)) > 9).mean() * 100 for r in R]); th = np.percentile(n, 5) + T.get('clean_thr', 1.5); ok = np.flatnonzero(n < th); K = lambda q: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (q, q)); out = []; DIS = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); G = lambda z: cv2.cvtColor(cv2.resize(z, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
    for i in range(a, len(fr) if b is None else min(b, len(fr))):
        f = fr[i]
        if n[i] >= th and len(ok): 
            f = f.copy(); r = R[i]; q = ((r.min(2) > 222) | ((r[..., 0].astype(int) - r[..., 2]) > 90)).astype(np.uint8)  # буквы: белые или бирюзовые с чёрной обводкой, рядом с тёмным
            dk = cv2.dilate((r.max(2) < 45).astype(np.uint8), K(9)); q = cv2.morphologyEx(q, cv2.MORPH_OPEN, K(5)); nn, lb = cv2.connectedComponents(q); hit = np.bincount(lb.ravel(), (dk * q).ravel(), nn) > 25; hit[0] = False; q = cv2.dilate(hit[lb].astype(np.uint8), K(35)).astype(np.float32); m = cv2.GaussianBlur(q, (0, 0), 3)[..., None]
            q8 = (q > 0).astype(np.uint8); ri = G(r); ring = (cv2.dilate(q8, K(61)) - q8).astype(bool); d = np.abs(ok - i); w0 = (1 - q)[::6, ::6, None]
            near = ok[np.argsort(d)[:120]]; e0 = [(np.abs(R[j][::6, ::6].astype(np.float32) - r[::6, ::6]) * w0).mean() for j in near]; cand = set(ok[np.argsort(d)[:4]]) | set(near[np.argsort(e0)[:4]]); best = None
            for j in cand:  # подгоняем чистый кадр под движение людей
                g0 = R[j]; gg = G(g0); qs = cv2.resize(q8, (gg.shape[1], gg.shape[0]), interpolation=cv2.INTER_NEAREST).astype(bool); rr = ri.copy(); rr[qs] = gg[qs]
                for _ in range(2):
                    fl = DIS.calc(rr, gg, None); ok_ = (~qs).astype(np.float32); W_ = cv2.GaussianBlur(ok_, (0, 0), 7) + 1e-3; fs = np.dstack([cv2.GaussianBlur(fl[..., c] * ok_, (0, 0), 7) / W_ for c in (0, 1)]); fl[qs] = fs[qs]
                    yy, xx = np.mgrid[:gg.shape[0], :gg.shape[1]].astype(np.float32); wg = cv2.remap(gg, xx + fl[..., 0], yy + fl[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); rr[qs] = wg[qs]
                F2 = cv2.resize(fl, (w, h)) * 2; yy, xx = np.mgrid[:h, :w].astype(np.float32); g1 = cv2.remap(g0, xx + F2[..., 0], yy + F2[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); er = np.abs(g1.astype(np.float32) - r).mean(2)[ring].mean() if ring.any() else 0
                if best is None or er < best[0]: best = (er, g1)
            g = best[1]
            f[y:y + h, x:x + w] = (R[i] * (1 - m) + g * m).astype(np.uint8)
        out.append(f)
    print('чистых кадров', len(ok), 'из', len(fr), np.percentile(n, [1, 5, 20, 50, 80, 99]).round(1)); return out
POOL = {}
def seg(c, n, hide):
    if not hide: return list(rd(c[0], c[1], n))
    a = round(c[1] * FPS)
    if c[0] not in POOL: POOL.clear(); POOL[c[0]] = list(rd(c[0], 0, 900))
    return clean(POOL[c[0]], hide, a, a + n)
S = []; t = 0
for k, it in enumerate(T['items']):
    for c in it['clips']: n = round((c[2] - c[1]) * FPS); S.append((k, c, t, n, it.get('hide'))); t += n
print('длина', round(t / FPS, 2), [round(next(s[2] for s in S if s[0] == k) / FPS, 2) for k in range(5)]); HD = [head(k) for k in range(5)]
if STILL:
    I = []
    for q in STILL:
        k, c, a, n, hide = next(s for s in S if s[2] <= round(q * FPS) < s[2] + s[3]); fr = seg(c, n, hide); I.append(frame(fr[min(round(q * FPS) - a, len(fr) - 1)], c[3], HD[k]))
    [cv2.imwrite(f'{D}/still{i}.jpg', x, [1, 93]) for i, x in enumerate(I)]; sys.exit()
out = f'{D}/{os.path.basename(D)}.mp4'; e = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', out + '.v.mp4'], stdin=subprocess.PIPE); A = []
for k, c, a, n, hide in S:
    fr = seg(c, n, hide); j = 0
    for f in fr: g = frame(f, c[3], HD[k]).tobytes(); e.stdin.write(g); j += 1
    for _ in range(n - j): e.stdin.write(g)
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(c[1]), '-t', str(n / FPS), '-i', c[0], '-ac', '2', '-ar', '48000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).reshape(-1, 2).copy(); m = round(n / FPS * 48000); x = np.pad(x, ((0, max(0, m - len(x))), (0, 0)))[:m]; A.append((k, x))
e.stdin.close(); e.wait()
for k in range(5):  # громкость каждого момента одинаковая
    v = np.concatenate([x for q, x in A if q == k]); r = np.sqrt(np.convolve((v ** 2).mean(1), np.ones(9600) / 9600, 'same')); g = .14 / max(1e-3, np.sqrt((r[r > np.percentile(r, 40)] ** 2).mean())); A = [(q, x * g if q == k else x) for q, x in A]
z = np.concatenate([x for _, x in A]).astype(np.float32); z.tofile(out + '.f32')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out + '.v.mp4', '-f', 'f32le', '-ar', '48000', '-ac', '2', '-i', out + '.f32', '-af', 'alimiter=limit=0.85:level=0,loudnorm=I=-13:TP=-1:LRA=11,aresample=48000', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', out], check=True); os.remove(out + '.v.mp4'); os.remove(out + '.f32'); print('OK', out)
