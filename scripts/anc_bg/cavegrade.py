# python cavegrade.py SRCDIR OUTDIR shot… : SHOT.jpg (холодный полумрак), SHOT_lit.jpg (добавка света факела), SHOT_fg.png (маска переднего плана)
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
import bpy
src, out = sys.argv[1:3]; W, H = 1920, 1080
def load(p):
    im = bpy.data.images.load(p); im.colorspace_settings.name = 'Non-Color'; w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(h, w, 4)[::-1].copy()
    return a if (w, h) == (W, H) else np.clip(nd.zoom(a, (H / h, W / w, 1), order=1), 0, 1)
v, u = np.mgrid[0:H, 0:W].astype(np.float32); u /= W; v /= H; rng = np.random.default_rng(2); G = lambda a, s: nd.gaussian_filter(a, (s, s, 0) if a.ndim == 3 else s)
mix = lambda a, b, t: a + (b - a) * (t[..., None] if np.ndim(t) == 2 else t)
def save(a, n, q=92): Image.fromarray((np.clip(a, 0, 1) * 255 + rng.random((H, W, 1)) * .9).clip(0, 255).astype(np.uint8)).save(f'{out}/{n}.jpg', quality=q)
sky = mix(np.array([.02, .036, .09]), np.array([.12, .18, .28]), np.clip(v / .8, 0, 1)); st = np.zeros((H, W), np.float32)
for _ in range(900): st[rng.integers(0, H), rng.integers(0, W)] = .3 + 5 * rng.random() ** 6
star = (nd.gaussian_filter(st, .8) * 4.5)[..., None]
GAIN = dict(slope=.62, mouth=.58, floor=.55, face=.6, stone=.75, gallery=.8, rift=.85, den=.62, chamber=.8, ledge=.95, slit=.95, pool=.95, out=1.05, dawnslit=1.0, gexit=1.02)
BGK = dict(slope='sky', out='moon', dawnslit='dawn', floor='dark')
for n in sys.argv[3:]:
    c = load(f'{src}/{n}_cold.png'); A = c[..., 3:]; rgb = c[..., :3]; D = load(f'{src}/{n}_depth.png')[..., 0] * 16; l = rgb.mean(2, keepdims=True); g = GAIN[n]
    if n == 'gexit': a = rgb * np.array([.97, .98, .97]); a = np.clip(a, 0, 1) ** 1.12 * g; a = mix(a, np.array([.88, .70, .56]), np.clip((D - 5) / 30, 0, .16))
    elif n == 'dawnslit': a = np.clip(rgb, 0, 1) ** 1.1
    else: a = mix(rgb, l * np.array([.70, .95, 1.28]), .5 if n not in ('slope', 'mouth', 'floor', 'face', 'stone') else .12); a = np.clip(a, 0, 1) ** (1.45 if n in ('slope', 'mouth', 'floor', 'face', 'stone') else 1.12) * g * (1.25 if n in ('slope', 'mouth', 'floor', 'face', 'stone') else 1)
    k = BGK.get(n); b = np.zeros((H, W, 3), np.float32) + np.array([.008, .010, .016])
    if k == 'sky': b = sky + star
    if k == 'moon': b = np.exp(-((u - .5) ** 2 + ((v - .36) * .7) ** 2) / .02)[..., None] * np.array([.30, .42, .60]) + np.array([.16, .24, .36])
    if k == 'dawn': b = mix(np.array([1.0, .86, .62]), np.array([1.0, .95, .82]), np.clip((v - .3) / .3, 0, 1))
    a = a * A + b * (1 - A)
    if n in ('mouth', 'gallery', 'den', 'ledge', 'chamber'):  # лёгкая дымка в глубине
        a = mix(a, np.array([.09, .13, .19]), np.clip((D - 4) / 14, 0, .35) * A[..., 0] * (1 if n != 'mouth' else np.clip(1 - (l[..., 0] < .02), 0, 1)))
    bl = np.clip(G(a, 1.2) - .6, 0, 1); a = a + (G(bl, 14) + G(bl, 50)) * (.35 if n != 'dawnslit' else .9); r = np.hypot((u - .5) * 1.1, v - .5); vg = (1 - .4 * np.clip(r - .28, 0, 1) ** 1.25 * 2)[..., None]
    p = f'{src}/{n}_warm.png'; w = load(p) if os.path.exists(p) else None
    if w is not None: w3 = np.clip(w[..., :3] * w[..., 3:], 0, 1) ** 1.2 * np.array([1.0, .86, .72]) * dict(face=.8, dawnslit=.55, out=.6, den=.95, floor=1.05).get(n, .9)
    if n == 'stone':
        al = np.clip(A, 0, 1); Image.fromarray((np.clip(np.dstack([a / 1.0 * (A > .02), al]), 0, 1) * 255).astype(np.uint8)).save(f'{out}/stone.png'); Image.fromarray((np.clip(np.dstack([w3, al]), 0, 1) * 255).astype(np.uint8)).save(f'{out}/stone_lit.png')
    else:
        save(a * vg + rng.normal(0, .006, (H, W, 1)), n)
        if w is not None: save(w3 * vg, n + '_lit')
    if n in ('slit', 'dawnslit', 'out', 'rift'):
        th = dict(slit=3.4, dawnslit=2.6, out=3.0, rift=5.05)[n]; m = np.clip((th - D) / .12, 0, 1)
        if n != 'rift': m *= np.clip(1 - (v - .8) / .05, 0, 1) if n == 'out' else 1
        m = G(m, .8); Image.fromarray((np.dstack([np.zeros((H, W, 3)), m]) * 255).astype(np.uint8)).save(f'{out}/{n}_fg.png')
    print('OK', n, flush=True)
