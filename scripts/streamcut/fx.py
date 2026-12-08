# Эффекты как в примерах пользователя (разбор по кадрам 08.12). Кадры — float32 RGB 0..1, (H, W, 3).
#  flash_exposure — «засвет»: экспозиция растёт со свечением ~5 кадров → белый 3–4 кадра → спадает в новый план ~3 кадра (ex8/ex9)
#  film_burn      — цветной блик-переход: голубой → розовый → красный → жёлтый → белый (ex8, кадры 182–192)
#  whip           — резкий сдвиг кадра вбок со смазом и световой полосой (ex5, кадры 395–407)
#  punch          — «наезд» на склейке (кадр резко ближе, ex6)
#  dust           — пыль и царапины плёнки (ex5, кадры 616–625)
import numpy as np, cv2, random

def _sm(x): x = min(max(x, 0.0), 1.0); return x * x * (3 - 2 * x)

def bloom(img, k):
    h, w = img.shape[:2]; s = cv2.resize(img, (w // 8, h // 8), interpolation=cv2.INTER_AREA)
    s = cv2.GaussianBlur(s, (0, 0), 6); return cv2.resize(s, (w, h), interpolation=cv2.INTER_LINEAR) * k

def flash_exposure(img, k):  # k 0..1
    o = img + bloom(img, 1.6 * k) + 0.25 * k
    return np.clip(o * (1 - k ** 2) + k ** 2, 0, 1)

def film_burn(img, k, phase, seed=3):
    h, w = img.shape[:2]; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); yy /= h; xx /= w
    cols = [(0.35, 0.95, 1.0), (1.0, 0.35, 0.95), (1.0, 0.3, 0.25), (1.0, 0.85, 0.3), (1, 1, 1)]
    i = min(int(phase * (len(cols) - 1)), len(cols) - 2); f = phase * (len(cols) - 1) - i
    c = np.array(cols[i]) * (1 - f) + np.array(cols[i + 1]) * f
    rnd = random.Random(seed); cx, cy = 0.2 + 0.6 * rnd.random() + 0.3 * phase, 0.3 + 0.4 * rnd.random()
    g = np.exp(-(((xx - cx) * 1.3) ** 2 + (yy - cy) ** 2) / (0.08 + 0.5 * k))[..., None]
    wh = max(0.0, (phase - 0.75) / 0.25)  # в конце — в белый
    leak = np.clip(g * 1.6 * k + 0.45 * k, 0, 1) * c[None, None, :].astype(np.float32)
    base = img * (1 - 0.35 * k) + bloom(img, 0.5 * k)
    o = 1 - (1 - np.clip(base, 0, 1)) * (1 - leak)  # screen
    o = o * (1 - wh * k) + wh * k
    return np.clip(o, 0, 1)

def _hblur(img, r):
    r = int(r)
    return img if r < 1 else cv2.blur(img, (2 * r + 1, 1))

def whip(a, b, p):  # p 0..1: a уезжает влево, b въезжает справа, со смазом и световой полосой
    h, w = a.shape[:2]; e = _sm(p); sh = int(e * w)
    o = np.zeros_like(a); o[:, :w - sh] = a[:, sh:]; o[:, w - sh:] = b[:, :sh]
    o = _hblur(o, 70 * np.sin(np.pi * p))
    yy = np.arange(h, dtype=np.float32)[:, None, None] / h
    streak = np.exp(-((yy - 0.55) / 0.05) ** 2) * np.sin(np.pi * p) * np.array([0.3, 0.6, 1.0], np.float32)
    return np.clip(1 - (1 - o) * (1 - streak), 0, 1)

def punch(img, z):
    h, w = img.shape[:2]; M = cv2.getRotationMatrix2D((w / 2, h * 0.42), 0, z)
    return cv2.warpAffine(img, M, (w, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)

def dust(img, n, amount=1.0, seed=0):
    h, w = img.shape[:2]; rnd = np.random.default_rng(seed * 10007 + n)
    m = np.zeros((h, w), np.float32)
    for _ in range(int(60 * amount)):  # пылинки
        x, y, r = rnd.integers(0, w), rnd.integers(0, h), rnd.integers(1, 4)
        cv2.circle(m, (int(x), int(y)), int(r), float(rnd.uniform(0.4, 1.0)), -1)
    for _ in range(int(rnd.integers(0, 3) * amount)):  # волоски/царапины
        x, y = int(rnd.integers(0, w)), int(rnd.integers(0, h)); pts = [(x, y)]
        for _ in range(6): x += int(rnd.integers(-25, 26)); y += int(rnd.integers(10, 40)); pts.append((x, y))
        cv2.polylines(m, [np.array(pts, np.int32)], False, float(rnd.uniform(0.5, 0.9)), 1)
    if rnd.random() < 0.3 * amount:  # вертикальная царапина
        x = int(rnd.integers(0, w)); cv2.line(m, (x, 0), (x + int(rnd.integers(-15, 16)), h), 0.5, 1)
    m = cv2.GaussianBlur(m, (0, 0), 0.8)[..., None]
    return np.clip(img * (1 - 0.55 * m) + 0.9 * m * 0.6, 0, 1)

def transition_curve(kind, n_total=12):
    # возвращает список (кадр относительно склейки, k) — по разбору примеров
    if kind == 'exposure': up = [0.12, 0.3, 0.55, 0.8, 0.95, 1, 1]; down = [1, 0.75, 0.45, 0.2, 0.08]
    else: up = [0.25, 0.5, 0.8, 1, 1]; down = [0.85, 0.55, 0.25, 0.08]
    return up, down
