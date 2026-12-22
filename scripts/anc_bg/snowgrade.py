# Цвет, дымка и варианты метели для зимних фонов: snowgrade.py папка_с_рендерами папка_вывода [префикс d_]
import sys, os, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, zoom
src, dst = sys.argv[1:3]; pre = sys.argv[3] if len(sys.argv) > 3 else ''; os.makedirs(dst, exist_ok=True)
import subprocess
def rd(p):  # 16 бит (Pillow режет до 8)
    w, h = Image.open(p).size; return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'rawvideo', '-pix_fmt', 'rgb48le', '-'], capture_output=True, check=True).stdout, '<u2').reshape(h, w, 3).astype(np.float32)
H, W = 1080, 1920; v, u = np.mgrid[0:H, 0:W].astype(np.float32); v /= H; u /= W
mix = lambda a, b, t: a + (b - a) * (t if np.ndim(t) == 0 or t.ndim == 3 else t[..., None])
def fbm(sx, sy, o, seed):
    r = np.random.default_rng(seed); a = np.zeros((H, W), np.float32); k = 1.0; t = 0
    for i in range(o): n = gf(r.normal(size=(H // 4, W // 4)).astype(np.float32), (sy / 4 / 2 ** i, sx / 4 / 2 ** i)); n /= n.std(); a += zoom(n, 4, order=1) * k; t += k * k; k *= .55
    return a / t ** .5
def fit(a): return a if a.shape[0] == H else np.dstack([zoom(a[..., i], (H / a.shape[0], W / a.shape[1]), order=1) for i in range(a.shape[2])])
def finish(a, sat=1.12, con=1.0, vig=.20, seed=1):
    a = np.clip(a, 0, 1); g = a.mean(-1, keepdims=True); a = np.clip(g + (a - g) * sat, 0, 1); a = mix(a, a * a * (3 - 2 * a), .45 * con)
    b = np.dstack([gf(np.clip(a[..., i] - .72, 0, 1), 26) for i in range(3)]); a = a + b * .30; d = np.hypot((u - .5) * 1.05, v - .5); a = a * (1 - vig * np.clip((d - .30) / .45, 0, 1)[..., None] ** 1.5)
    return a + np.random.default_rng(seed).normal(0, .007, (H, W, 1))
def save(a, n): Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(f'{dst}/{n}.jpg', quality=92)
G = dict(camp=(1.12, 110, (.70, .78, .88), 1.18), campnight=(1.0, 400, (.10, .15, .25), 1.12), plain=(1.12, 110, (.72, .80, .90), 1.18), home=(1.08, 130, (.78, .60, .64), 1.15), mound=(1.0, 200, (.12, .19, .30), 1.1), ridge=(1.06, 90, (.62, .72, .84), 1.0), river=(1.12, 130, (.72, .80, .90), 1.12), icelow=(1.08, 130, (.78, .60, .64), 1.12), edge=(1.05, 70, (.62, .72, .84), 1.0), wall=(1.15, 999, (0, 0, 0), .9), gorge=(1.1, 70, (.52, .64, .80), 1.0), gorgedawn=(1.18, 70, (.86, .74, .66), 1.1), hole=(1.12, 999, (0, 0, 0), .95))
STORM = dict(plain=[('storm', 13, .86), ('white', 4.6, .97)], ridge=[('storm', 22, .75)], edge=[('storm', 11, .85)], wall=[('storm', 13, .55)], mound=[('storm', 16, .7)], gorge=[('storm', 60, .75)])
only = os.environ.get('ONLY', '').split()
for i, (n, (gain, haze, hc, sat)) in enumerate(G.items()):
    p = f'{src}/{pre}{n}.png'
    if (only and n not in only) or not os.path.exists(p) or not os.path.exists(p.replace('.png', '_depth.png')): continue
    a = fit(rd(p)[..., :3] / 65535); D = rd(p.replace('.png', '_depth.png')); D = fit((D[..., :3] if D.ndim == 3 else np.dstack([D] * 3)) / D.max()).mean(-1); d = D * 200; sky = D > .995; hc = np.array(hc)
    hz = np.clip(1 - np.exp(-np.maximum(d - 25, 0) / haze / 2), 0, .42) * ~sky; b = mix(a * gain, hc, gf(hz, 1.2))
    hor = np.exp(-((v - .42) / .10) ** 2) * sky * .35 if haze < 999 else 0 * v; b = mix(b, hc * 1.06, hor)
    save(finish(b, sat, seed=i), n)
    for nm, dist, mx in STORM.get(n, []):  # метель: чем дальше, тем белее; струи ветра
        night = n == 'mound'; fc = np.array((.20, .28, .40) if night else (.70, .77, .84)); st = fbm(260, 20, 5, 40 + i); f = mx * (1 - np.exp(-np.maximum(d - 2.5, 0) * np.clip(1 + st * .22, .4, 2) / dist)); f = np.clip(f + np.clip(st, 0, 3) * .04, 0, .985)
        q = mix(a * (gain * .86) * np.array([.93, .98, 1.05]), fc * (1 + .05 * fbm(420, 90, 4, 60 + i))[..., None], gf(f, 1.5)); save(finish(q, .9, .8, .26, i), n + '_' + nm)
    print(n, flush=True)
