# Цвет, дымка и туман для фонов Анд: andesgrade.py папка_с_рендерами папка_вывода [префикс]; ONLY="lake herd" — выборочно
import sys, os, subprocess, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, minimum_filter, zoom
src, dst = sys.argv[1:3]; pre = sys.argv[3] if len(sys.argv) > 3 else ''; os.makedirs(dst, exist_ok=True); H, W = 1080, 1920; v, u = np.mgrid[0:H, 0:W].astype(np.float32); v /= H; u /= W
def rd(p): w, h = Image.open(p).size; return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'rawvideo', '-pix_fmt', 'rgb48le', '-'], capture_output=True, check=True).stdout, '<u2').reshape(h, w, 3).astype(np.float32)
mix = lambda a, b, t: a + (b - a) * (t if np.ndim(t) == 0 or t.ndim == 3 else t[..., None])
def fbm(sx, sy, o, seed):
    r = np.random.default_rng(seed); a = np.zeros((H, W), np.float32); k = 1.0; t = 0
    for i in range(o): n = gf(r.normal(size=(H // 4, W // 4)).astype(np.float32), (sy / 4 / 2 ** i, sx / 4 / 2 ** i)); n /= n.std(); a += zoom(n, 4, order=1) * k; t += k * k; k *= .55
    return a / t ** .5
def fit(a): return a if a.shape[0] == H else np.dstack([zoom(a[..., i], (H / a.shape[0], W / a.shape[1]), order=1) for i in range(a.shape[2])])
def finish(a, sat, con, vig, seed):
    a = np.clip(a, 0, 1); g = a.mean(-1, keepdims=True); a = np.clip(g + (a - g) * sat, 0, 1); a = mix(a, a * a * (3 - 2 * a), .4 * con); a = a + np.dstack([gf(np.clip(a[..., i] - .74, 0, 1), 26) for i in range(3)]) * .28; d = np.hypot((u - .5) * 1.05, v - .5); a = a * (1 - vig * np.clip((d - .30) / .45, 0, 1)[..., None] ** 1.5); return a + np.random.default_rng(seed).normal(0, .006, (H, W, 1))
def save(a, n): Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(f'{dst}/{n}.jpg', quality=92)
# яркость, дальность дымки (м), цвет дымки, насыщенность, гамма теней
G = dict(lake=(1.3, 9000, (.68, .78, .90), 1.12, .86), herd=(1.3, 9000, (.68, .78, .90), 1.12, .86), crag=(1.3, 9000, (.68, .78, .90), 1.08, .86), bluedawn=(1.1, 3000, (.24, .34, .52), 1.05, .92), storm=(1.1, 5000, (.20, .24, .30), 1.0, .92), hail=(1.15, 900, (.74, .79, .84), .9, .95), dusk=(1.15, 7000, (.86, .62, .50), 1.1, .9), spring=(1.1, 6000, (.10, .16, .28), 1.1, .92), passdawn=(1.15, 3000, (.90, .66, .64), 1.1, .9), passday=(1.15, 5000, (.96, .80, .60), 1.1, .9), grave=(1.12, 2500, (.68, .75, .84), .95, .92), campnight=(1.1, 5000, (.09, .14, .25), 1.1, .92), camp=(1.2, 7000, (.90, .74, .60), 1.1, .9), dig=(1.3, 9000, (.68, .78, .90), 1.08, .86))
FOG = dict(hail=[('fog', 13, .93, (.72, .77, .82))], spring=[('steam', 15, .62, (.20, .34, .44))], storm=[('dust', 60, .6, (.17, .19, .22))])
only = os.environ.get('ONLY', '').split()
for i, (n, (gain, haze, hc, sat, gm)) in enumerate(G.items()):
    p = f'{src}/{pre}{n}.png'
    if (only and n not in only) or not os.path.exists(p.replace('.png', '_depth.png')): continue
    a = fit(rd(p) / 65535); a = np.clip(a, 0, 1) ** gm; D = rd(p.replace('.png', '_depth.png')).mean(-1) / 65535; D = np.where(D > .9985, D, minimum_filter(D, 5)); D = fit(np.dstack([D] * 3))[..., 0]; sky = D > .9985; d = 60 * D / np.maximum(1 - D, .004); hc = np.array(hc, np.float32); a = a * np.array(dict(bluedawn=(.93, 1.0, 1.06)).get(n, (1, 1, 1)), np.float32)
    land = gf((~sky).astype(np.float32), 1.0); hz = 1 - np.exp(-np.maximum(d - 20, 0) / (haze * .55)); b = mix(a * gain, hc, np.clip(gf(hz, 1.2), 0, .55) * land)
    save(finish(b, sat, 1, .20, i), n)
    for nm, dist, mx, fc in FOG.get(n, []):
        st = fbm(420, 120, 5, 40 + i); lowf = np.clip(1.25 - np.maximum(0, .50 - v) * 1.4, .3, 1.25); f = np.clip(mx * (1 - np.exp(-np.maximum(d - 4, 0) * np.clip(1 + st * .30, .35, 2) / dist)) * lowf, 0, .97); save(finish(mix(a * gain, np.array(fc) * (1 + .05 * fbm(500, 140, 4, 60 + i))[..., None], gf(f, 2)), sat * .95, .85, .24, i), n + '_' + nm)
    print(n, flush=True)
