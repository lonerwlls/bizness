# склейка петли пламени и цвет: python flame_loop.py rawdir outdir
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
a, o = sys.argv[1:3]; os.makedirs(o, exist_ok=True); N, F = 72, 14; L = lambda i: np.asarray(Image.open(f'{a}/r{i:03d}.png').convert('RGB')).astype(np.float32) / 255
bg = np.median(L(0)[:20], (0, 1)); h, w = L(0).shape[:2]; Y, X = np.mgrid[0:h, 0:w].astype(np.float32); v = 1 - Y / h; u = X / w - .5
# капля: у основания уже, в середине шире, языки наверху рваные
wd = .66 + .36 * np.clip(np.sin(np.clip(v / .75, 0, 1) * np.pi), 0, 1); sx = (u / wd + .5) * w
for i in range(N):
    x = L(i)
    if i < F: k = i / F; x = x * k + L(N + i) * (1 - k)
    l = np.clip((x - bg).mean(2) / (1 - bg.mean()), 0, 1); q = i / N * 2 * np.pi
    wob = (np.sin(v * 9 - q * 5) * .035 + np.sin(v * 17 - q * 8 + 1) * .018) * np.clip(v * 1.6, 0, 1); l = nd.map_coordinates(l, [Y, sx + wob * w], order=1, mode='constant')
    core = np.exp(-(u / (.10 + .05 * v)) ** 2) * np.clip(1 - v / .55, 0, 1); l = np.clip(l, 0, 1) ** 1.25 * (.50 + .50 * core) * np.clip(1.25 - v * .62, .3, 1)
    b = np.clip((v - .015 + .05 * np.cos(u * 6)) / .13, 0, 1); l *= b * b * (3 - 2 * b); l *= np.clip((.5 - abs(u)) / .06, 0, 1) * np.clip((1 - v) / .05, 0, 1)
    c = np.stack([np.interp(l, [0, .12, .35, .6, 1], c_) for c_ in ([0, .42, .96, 1, 1], [0, .07, .36, .66, .93], [0, .01, .03, .16, .62])], 2)
    Image.fromarray((c * 255).clip(0, 255).astype(np.uint8)).resize((378, 576), Image.LANCZOS).save(f'{o}/{i:03d}.jpg', quality=91)
