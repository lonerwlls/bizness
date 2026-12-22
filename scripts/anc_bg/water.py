# Ночная река: 60 кадров петли. python water.py river.jpg s_river_mask.png outdir
# вода считается в координатах русла (метры) и течёт от зрителя: рябь, отблеск луны, пена у камней; петля без шва
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
from concurrent.futures import ThreadPoolExecutor
W, H = 1280, 720; K = 1920 / W; im = np.asarray(Image.open(sys.argv[1]).convert('RGB').resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
M = np.asarray(Image.open(sys.argv[2]).convert('L').resize((W, H), Image.LANCZOS)).astype(np.float32) / 255; o = sys.argv[3]; os.makedirs(o, exist_ok=True); M = np.clip((M - .3) / .5, 0, 1)
Y, X = np.mgrid[0:H, 0:W].astype(np.float32); T = np.radians(4); f = 1653; a = np.arctan((Y * K - 540) / f) + T; d = np.clip(1.87 / np.maximum(np.tan(a), .02), 1.5, 70); xw = (X * K - 960) / f * d - (.3 + np.sin(d * .11 + .4) * 2 * np.minimum(1, d / 14))
def tile(seed, oct, sx, sy, n=1024):  # бесшовный шум
    r = np.random.default_rng(seed); s = np.zeros((n, n), np.float32); q = 1
    for i in range(oct): t = nd.gaussian_filter(r.standard_normal((n, n)).astype(np.float32), (sy / 2 ** i, sx / 2 ** i), mode='wrap'); s += t / t.std() * q; q *= .58
    return s / s.std()
def S(t, px, py, u): return nd.map_coordinates(t, [((d / py - u) % 1) * 1024, (xw / px % 1) * 1024], order=1, mode='grid-wrap')
A1, A2, A3, F1, F2 = tile(1, 5, 34, 26), tile(2, 5, 30, 24), tile(3, 4, 26, 18), tile(4, 5, 14, 60), tile(5, 4, 60, 70)
far = np.clip(1 - (d - 9) / 26, .12, 1); fres = np.clip(.16 + d / 26, 0, .85)
edge = np.clip(1 - nd.distance_transform_edt(M > .5) / (150 / np.sqrt(d)), 0, 1); moon = np.exp(-(((X * K - 902) / (120 + 900 / d * 1.4)) ** 2))
soft = nd.gaussian_filter(im, (3, 3, 0)); wet = np.clip(nd.gaussian_filter(M, 5) * 2, 0, 1); al = np.clip(nd.gaussian_filter(M, 1.0) * 1.5 - .25, 0, 1)
def frame(i):
    u = i / 60; h = S(A1, 6.3, 5.6, u) + .8 * S(A2, 4.1, 3.9, u) + .55 * S(A3, 2.3, 2.1, u)
    g = (h - np.roll(h, 1, 0)); g = nd.gaussian_filter(g, .5); g = g / (np.abs(g[al > .5]).mean() + 1e-6); t = h * .55 + g * .32
    sky = np.clip(.42 + t * .34 * far, 0, 1.3) * fres; spec = np.clip(t * far - .55, 0, 2.2) ** 1.6
    c = np.array([.010, .022, .036]) + sky[..., None] * np.array([.15, .235, .36]) + (spec * (moon * .52 + .055))[..., None] * np.array([.80, .92, 1.0])
    fo = S(F1, 3.2, 5.6, u) * .8 + S(F2, 5, 3.9, u) * .7 + edge * 2.1 - 1.95; fo = np.clip(fo, 0, 1.4) * np.clip(.65 + h * .3, .2, 1) * (.45 + .55 * edge); c = c + fo[..., None] * np.array([.30, .37, .45]) * .8
    fog = np.clip((d - 9) / 40, 0, .75)[..., None]; c = c * (1 - fog) + np.array([.15, .215, .30]) * fog
    c = soft * (1 - al[..., None]) + c * al[..., None]; Image.fromarray((c * 255).clip(0, 255).astype(np.uint8)).save(f'{o}/{i:03d}.jpg', quality=86)
Image.fromarray(np.dstack([np.zeros((H, W, 3)), al * 255]).astype(np.uint8)).resize((1920, 1080)).save(f'{o}/mask.png')
fr = range(60) if len(sys.argv) < 5 else [int(sys.argv[4])]
with ThreadPoolExecutor(3) as e: list(e.map(frame, fr))
