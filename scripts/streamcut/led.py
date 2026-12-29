"""Фишка канала (выбрал пользователь 30.12): неоновая подсветка вокруг видео. Тихо — тлеет, громко — вспыхивает."""
import numpy as np, cv2
COL = {'pink': (255, 45, 190), 'sky': (60, 170, 255), 'violet': (150, 80, 255), 'red': (255, 50, 50), 'green': (60, 255, 120)}

def level(vo, SR, FPS, N, act_db=.16, hit=None):
    """Яркость 0..1 на каждый кадр: быстро загорается, плавно гаснет (без мигания)."""
    k = SR // FPS; m = np.sqrt((vo[:, 0][:len(vo) // k * k].reshape(-1, k) ** 2).mean(1)); m = np.pad(m, (0, max(0, N - len(m))))[:N]
    m = np.clip((20 * np.log10(np.maximum(m, 1e-5) / act_db) + 14) / 20, 0, 1) ** 1.4  # от −14 дБ до +6 дБ относительно обычной речи
    if hit is not None: m[int(hit * FPS):int((hit + .3) * FPS)] = 1
    o = np.zeros(N); v = 0.
    for i, q in enumerate(m): v += (q - v) * (1 - np.exp(-1 / FPS / (.05 if q > v else .32))); o[i] = v
    return .16 + .84 * o

class Led:
    def __init__(self, color, size, py, ph, lv):
        W, H = size; self.py, self.ph, self.lv, self.size = py, ph, lv, size
        L = np.zeros((H, W), np.float32); r = 26; x0, y0, x1, y1 = 10, py - 6, W - 11, py + ph + 5
        for a, b in (((x0 + r, y0), (x1 - r, y0)), ((x0 + r, y1), (x1 - r, y1)), ((x0, y0 + r), (x0, y1 - r)), ((x1, y0 + r), (x1, y1 - r))): cv2.line(L, a, b, 1., 9, cv2.LINE_AA)
        for c, t in (((x0 + r, y0 + r), 180), ((x1 - r, y0 + r), 270), ((x1 - r, y1 - r), 0), ((x0 + r, y1 - r), 90)): cv2.ellipse(L, c, (r, r), t, 0, 90, 1., 9, cv2.LINE_AA)
        L = np.clip(L, 0, 1); c = np.array(COL[color][::-1], np.float32)
        g = sum(cv2.GaussianBlur(L, (0, 0), s) * k for s, k in ((70, 2.6), (26, 1.4), (8, 1.1)))
        self.glow = [np.clip(g[..., None] * c * p, 0, 255).astype(np.uint8) for p in np.linspace(0, 1, 33)]
        self.keep = cv2.merge([1 - L] * 3); m = L > .004; self.box = m
        self.core = [(L[..., None] * (c * (1 - .65 * p) * (.55 + .45 * p) + 255 * .65 * p))[m] for p in np.linspace(0, 1, 33)]; self.k = (1 - L)[m][:, None]
    def __call__(self, im, n):
        o = np.zeros((self.size[1], self.size[0], 3), np.uint8); o[self.py:self.py + self.ph] = im; i = int(round(self.lv[min(n, len(self.lv) - 1)] * 32))
        o = cv2.add(o, self.glow[i]); o[self.box] = (o[self.box] * self.k + self.core[i]).astype(np.uint8); return o
