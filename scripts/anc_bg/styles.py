# Из рендера camp.py делает 4 стиля фона: photo, oil, pencil, mist. python styles.py camp.png camp_depth.png outdir
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
src, dep, out = sys.argv[1:4]
import bpy
def load(p):
    im = bpy.data.images.load(p); im.colorspace_settings.name = 'Non-Color'; w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); return a.reshape(h, w, 4)[::-1].copy()
rgba = load(src); D = load(dep)[..., 0]; H, W = D.shape; rng = np.random.default_rng(4)
K = W / 1920; Y, X = np.mgrid[0:H, 0:W].astype(np.float32); u, v = X / W, Y / H
G = lambda a, s: nd.gaussian_filter(a, (s * K, s * K, 0) if a.ndim == 3 else s * K)
def save(a, n): Image.fromarray((np.clip(a, 0, 1) * 255 + rng.random((H, W, 1)) * .9).clip(0, 255).astype(np.uint8)).save(f'{out}/{n}.png')
mix = lambda a, b, t: a + (b - a) * (t if np.ndim(t) == 0 or np.ndim(t) == 3 else t[..., None])
# ── небо: градиент, облака, звёзды, луна, дальние горы
def fbm(s, sx=1, oct=5, seed=0):
    r = np.random.default_rng(seed); o = np.zeros((H, W), np.float32); a = 1
    for i in range(oct):
        n = r.standard_normal((H // 4 + 1, W // 4 + 1)).astype(np.float32); n = nd.gaussian_filter(n, (s * K / 4 / 2 ** i, s * sx * K / 4 / 2 ** i), mode='wrap'); n = nd.zoom(n / n.std(), 4, order=1)[:H, :W]; o += n * a; a *= .52
    return o / o.std()
sky = mix(np.array([.018, .035, .085]), np.array([.13, .20, .31]), np.clip(v / .46, 0, 1) ** 1.4)
MX, MY = .335, .13; dm = np.hypot((u - MX) * 16 / 9, v - MY)
stars = np.zeros((H, W), np.float32)
for _ in range(1050):
    x, y = rng.integers(0, W), int(rng.random() * H * .5); stars[y, x] = max(stars[y, x], .3 + 5.5 * rng.random() ** 7)
stars = nd.gaussian_filter(stars, .72 * K) * 4.4 + nd.gaussian_filter(stars, 2.2 * K) * 3
cl = np.clip(fbm(90, 3.2, 6, 5) * .5 + .15 - v * .3, 0, 1)
star = stars[..., None] * np.array([.92, .96, 1.05]) * np.clip(1 - v / .5, 0, 1)[..., None] * (1 - cl[..., None] * .8) * np.clip((dm - .03) / .02, 0, 1)[..., None]
glow = np.exp(-dm / .13) * .26 + np.exp(-dm / .4) * .12
sky += glow[..., None] * np.array([.62, .76, 1.0]) + (cl * (.05 + glow * .9))[..., None] * np.array([.7, .82, 1.0])
R_ = .021; disc = np.clip((R_ - dm) / .0012, 0, 1); mar = fbm(9, 1, 4, 8) * .055
sky = mix(sky, (np.array([.97, .97, .93]) * (1 - np.clip(mar, -.05, .16))[..., None]), disc)
for base, amp, col, sd in [(.425, .05, (.10, .16, .245), 21), (.462, .035, (.065, .108, .165), 22)]:
    n = fbm(110, 1, 7, sd)[H // 2]; ridge = base - amp * (n - n.min()) / np.ptp(n); a = np.clip((v - ridge[None, :]) * H, 0, 1)
    c = mix(np.array(col), np.array([.15, .22, .32]), np.clip((v - ridge[None, :]) / .09, 0, 1) * .8); sky = mix(sky, c, a)
A = rgba[..., 3:]; fg = rgba[..., :3]
star *= (1 - A) * np.clip((.41 - v) / .03, 0, 1)[..., None]
FX, FY = .795, .70
fire = np.exp(-np.hypot((u - FX) * 16 / 9, (v - FY) * 1.25) / .2)
def grade(a):  # ночь: холодные тени, у огня тепло
    l = a.mean(2, keepdims=True); warm = np.clip((a[..., 0] - a[..., 2]) * 3.2 * np.clip(fire * 2.6, 0, 1) + fire * .55, 0, 1)[..., None]
    cold = mix(a, l * np.array([.66, .93, 1.36]), .62); return mix(cold * .92, a * 1.04, warm)
def compose(fog=1.0, fogc=(.17, .25, .36)):
    g = grade(np.clip(fg / np.maximum(A, 1e-3), 0, 1)); d = np.clip(D, 0, 1) * 70; g = g / (1 + g.mean(2, keepdims=True) * 3.2 * np.clip((d - 13) / 9, 0, 1)[..., None])
    n = 1 + .28 * fbm(120, 3, 4, 31); low = np.clip(1.15 - np.abs(v - .5) / .2, .25, 1)
    f = np.clip((1 - np.exp(-np.maximum(d - 9, 0) / 34 * fog * n * low)), 0, .93); g = mix(g, np.array(fogc) * (1 + .45 * np.exp(-((u - MX) / .3) ** 2))[..., None], f)
    return g * A + sky * (1 - A) + (fire ** 1.6)[..., None] * np.array([.20, .075, .014])
def finish(a, vig=.42, bloom=.32):
    b = np.clip(G(a, 1) - .62, 0, 1); a = a + (G(b, 14) + G(b, 48)) * bloom
    r = np.hypot((u - .5) * 1.1, v - .5); return a * (1 - vig * np.clip(r - .28, 0, 1) ** 1.25 * 2)[..., None]
photo = compose(1.0); P = finish(photo + star); save(P + rng.normal(0, .009, (H, W, 1)), 'photo')
sil = nd.maximum_filter(np.abs(G(np.log(np.clip(D, .02, 1)), 1.0) - G(np.log(np.clip(D, .02, 1)), 3.0)), 1)
# ── масло: мазки от крупных к мелким, вдоль форм
def oil(img):
    ref0 = np.clip(img, 0, 1); cv = mix(G(ref0, 22), np.array([.10, .085, .08]), .25); hgt = np.zeros((H, W), np.float32)
    lum = G(ref0, 3).mean(2); gx, gy = nd.sobel(lum, 1), nd.sobel(lum, 0); jx, jy, jxy = G(gx * gx, 7), G(gy * gy, 7), G(gx * gy, 7); ang = .5 * np.arctan2(2 * jxy, jx - jy) + np.pi / 2
    det = np.clip(G(np.abs(ref0.mean(2) - G(ref0, 5).mean(2)), 5) * 16, 0, 1)
    for w_, L_, cnt, sg, th in [(26, 90, 5200, 11, 0), (13, 52, 17000, 5, 0), (6.5, 30, 46000, 2.2, .12), (3.2, 17, 90000, .9, .34)]:
        ref = G(ref0, sg); w1, l1 = w_ * K, L_ * K; xs, ys = rng.random(cnt) * (W - 1), rng.random(cnt) * (H - 1); ix, iy = xs.astype(int), ys.astype(int)
        keep = (det[iy, ix] > th * rng.random(cnt) * 2) | (th == 0); col = ref[iy, ix] * (1 + rng.normal(0, .075, (cnt, 1))) + rng.normal(0, .011, (cnt, 3))
        for k in np.flatnonzero(keep):
            t = ang[iy[k], ix[k]] + rng.normal(0, .16); ww, ll = w1 * rng.uniform(.6, 1.1) / 2, l1 * rng.uniform(.5, 1.1) / 2; c_, s_ = np.cos(t), np.sin(t); rx, ry = int(abs(c_) * ll + abs(s_) * ww) + 2, int(abs(s_) * ll + abs(c_) * ww) + 2
            x0, x1, y0, y1 = max(ix[k] - rx, 0), min(ix[k] + rx, W), max(iy[k] - ry, 0), min(iy[k] + ry, H); dx, dy = X[y0:y1, x0:x1] - xs[k], Y[y0:y1, x0:x1] - ys[k]
            a, b = (dx * c_ + dy * s_) / ll, (-dx * s_ + dy * c_) / ww; br = np.sin(b * 7 + k) * .12 + np.sin(b * 15 + k * 2) * .07; m = np.clip((1 - np.abs(b) ** 3 - np.abs(a) ** 4 - .1 + br * (.4 + .6 * (a + 1))) * 2.6, 0, .93)
            cv[y0:y1, x0:x1] += (col[k] - cv[y0:y1, x0:x1]) * m[..., None]; q = hgt[y0:y1, x0:x1]; q += (br * 2.4 + (1 - b * b) * .22 - q) * m
    q = hgt - G(hgt, 3); sh = np.clip((np.roll(q, 1, 0) - np.roll(q, -1, 0)) + (np.roll(q, 1, 1) - np.roll(q, -1, 1)), -.8, .8); return cv * (1 - sh[..., None] * .13)
save(finish(oil(np.clip((photo - .02) * 1.12, 0, 1) ** .93) + G(star, 1.1) * 1.5, .3, .18), 'oil')
# ── карандаш и акварель на бумаге
def pencil(img):
    a = np.clip(img, 0, 1) ** .82; w0 = nd.median_filter(G(a, 2.2), (int(9 * K) | 1, int(9 * K) | 1, 1)); wash = mix(w0, G(a, 7), .35); wash = wash * (1 + fbm(38, 1, 5, 41)[..., None] * .055)
    paper = 1 + (rng.standard_normal((H, W)) * .5 + 0); paper = nd.gaussian_filter(paper, .9 * K); paper = (paper - paper.mean()) / paper.std()
    L = G(a, .7).mean(2); dog = G(L, .8) - 1.0 * G(L, 2.3); line = np.clip(-dog * 26 - .10, 0, 1); dl = np.clip((sil - .045) * 9, 0, 1); ink = np.clip(line * .8 + dl * .6, 0, 1) * np.clip(.78 + paper * .22, .2, 1)
    S_ = G(L, 3); hat = lambda an, p: np.clip(np.sin((X * np.cos(an) + Y * np.sin(an)) / K * 2 * np.pi / p + fbm(26, 1, 3, int(an * 10) + 60) * .9) * 1.5 - .35, 0, 1) * np.clip(.75 + paper * .4, 0, 1)
    h_ = hat(.75, 6.5) * np.clip((.30 - S_) * 4, 0, 1) * .42 + hat(2.1, 6.0) * np.clip((.16 - S_) * 6, 0, 1) * .40
    r = wash * 1.10 + .035; r = mix(r, r * .22 + np.array([.012, .014, .025]), np.clip(ink + h_, 0, 1) * .9); return r * (1 + paper * .035)[..., None]
save(finish(pencil(photo) + star * .75, .25, .16), 'pencil')
# ── туман и силуэты
m = compose(3.1, (.215, .30, .40)); lay = np.clip(D * 70, 0, 70); m = mix(m, G(m, 3.2), np.clip((lay - 15) / 25, 0, .85)); l = m.mean(2, keepdims=True)
m = mix(m, l * np.array([.74, .97, 1.22]), .5 * (1 - np.clip(fire * 2.2, 0, 1))[..., None]); near = np.clip(1 - (lay - 6) / 9, 0, 1) * (1 - np.clip(fire * 3, 0, .9)); m *= (1 - near * .55)[..., None]
bank = np.clip(fbm(70, 5, 5, 77) * .5 + .45, 0, 1) * np.exp(-((v - .56) / .07) ** 2) * np.clip((lay - 8) / 10, 0, 1); m = mix(m, np.array([.34, .44, .55]), bank * .6)
save(finish(m + star * .7, .5, .4) + rng.normal(0, .006, (H, W, 1)), 'mist'); print('OK')
