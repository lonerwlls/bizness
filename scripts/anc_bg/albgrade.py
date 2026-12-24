# Цвет, дымка и туман для фонов Альба: albgrade.py папка_с_рендерами папка_вывода [префикс]; ONLY="lake herd" — выборочно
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
DAYH = (.70, .78, .86)
G = dict(abri=(1.0, 2600, (.60, .66, .74), .95, .84), abrinight=(1.25, 5000, (.09, .14, .25), 1.05, .86), edge=(1.35, 3600, DAYH, 1.12, .78), gully=(1.25, 3000, (.42, .46, .50), .85, .84), gullynight=(1.35, 3000, (.12, .18, .30), 1.0, .84), valley=(1.25, 4200, (.62, .70, .78), 1.05, .78), passs=(1.2, 1500, (.72, .77, .84), .92, .92), mud=(1.0, 9000, DAYH, 1.0, .92))
FOG = dict(abri=[('fog', 17, .86, (.62, .68, .75))], gullynight=[('fog', 20, .80, (.11, .16, .25))], valley=[('fog', 26, .92, (.66, .71, .75))], passs=[('storm', 13, .95, (.80, .84, .89))], gully=[('fog', 30, .55, (.40, .44, .48))])
only = os.environ.get('ONLY', '').split()
for i, (n, (gain, haze, hc, sat, gm)) in enumerate(G.items()):
    p = f'{src}/{pre}{n}.png'
    if (only and n not in only) or not os.path.exists(p.replace('.png', '_depth.png')): continue
    a = fit(rd(p) / 65535); a = np.clip(a, 0, 1) ** gm; D = rd(p.replace('.png', '_depth.png')).mean(-1) / 65535; D = np.where(D > .9985, D, minimum_filter(D, 5)); D = fit(np.dstack([D] * 3))[..., 0]; sky = D > .9985; d = 60 * D / np.maximum(1 - D, .004); hc = np.array(hc, np.float32); a = a * np.array(dict(abri=(.92, .99, 1.09), mud=(.92, .98, 1.02), gully=(.94, .99, 1.05)).get(n, (1, 1, 1)), np.float32)
    land = gf((~sky).astype(np.float32), 1.0); hz = 1 - np.exp(-np.maximum(d - 20, 0) / (haze * .55)); b = mix(a * gain, hc, np.clip(gf(hz, 1.2), 0, .55) * land)
    save(finish(b, sat, 1, .20, i), n)
    for nm, dist, mx, fc in FOG.get(n, []):
        st = fbm(420, 120, 5, 40 + i); lowf = np.clip(1.25 - np.maximum(0, .50 - v) * 1.4, .3, 1.25); f = np.clip(mx * (1 - np.exp(-np.maximum(d - 4, 0) * np.clip(1 + st * .30, .35, 2) / dist)) * lowf, 0, .97); save(finish(mix(a * gain, np.array(fc) * (1 + .05 * fbm(500, 140, 4, 60 + i))[..., None], gf(f, 2)), sat * .95, .85, .24, i), n + '_' + nm)
    print(n, flush=True)
