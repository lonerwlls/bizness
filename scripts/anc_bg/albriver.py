# река на фонах edge/valley: мягкие берега, рябь, отражение неба: python albriver.py <jpg> [нижняя доля кадра, с которой искать]
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
p = sys.argv[1]; top = float(sys.argv[2]) if len(sys.argv) > 2 else .55
a = np.asarray(Image.open(p).convert('RGB')).astype(np.float32) / 255; H, W = a.shape[:2]; k = W / 1920
r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = (b - r > .045) & (b >= g * .9); m[:int(H * top)] = False
lb, n = nd.label(nd.binary_closing(np.pad(m, 40, 'edge'), iterations=int(4 * k))[40:-40, 40:-40]); sz = nd.sum(m, lb, range(1, n + 1)); m = np.isin(lb, [i + 1 for i, s in enumerate(sz) if s > 420 * k * k]); print(p, 'река, доля', round(m.mean(), 4), n)
wide = nd.binary_dilation(m, iterations=int(9 * k)); bank = nd.gaussian_filter(wide.astype(np.float32), 5 * k)
rng = np.random.default_rng(4); no = lambda sy, sx: (lambda q: (q - q.mean()) / q.std())(nd.gaussian_filter(rng.standard_normal((H, W)).astype(np.float32), (sy * k, sx * k)))
w = (~wide).astype(np.float32); fill = np.stack([nd.gaussian_filter(a[..., c] * w, 26 * k) for c in range(3)], -1) / (nd.gaussian_filter(w, 26 * k)[..., None] + 1e-3)
sand = fill * np.array([.86, .80, .72]) * (1 + .09 * no(1.2, 2.5)[..., None]); o = a * (1 - bank[..., None]) + sand * bank[..., None]
wob = nd.gaussian_filter(m.astype(np.float32), 5 * k) + .13 * no(3, 6); core = np.clip((wob - .42) / .22, 0, 1); core = nd.gaussian_filter(core * (bank > .02), .9 * k)
dep = np.clip(nd.gaussian_filter(m.astype(np.float32), 14 * k), 0, 1); sky = a[int(H * .02):int(H * .35)].reshape(-1, 3).mean(0)
wat = np.array([.30, .36, .36]) * (1 - dep[..., None] * .55) + sky * .62 * dep[..., None]; wat = wat * (1 + .045 * no(.6, 5)[..., None] + .06 * no(4, 30)[..., None])
o = o * (1 - core[..., None]) + wat * core[..., None]; Image.fromarray((np.clip(o, 0, 1) * 255).astype(np.uint8)).save(p, quality=93)
