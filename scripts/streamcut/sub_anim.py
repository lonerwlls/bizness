# Анимация неоновых субтитров (стиль 'tube') по разбору примеров пользователя (30 к/с):
# слово появляется в момент, когда его произносят: из прозрачности ~20% и горизонтального смаза → чёткое за ~4 кадра,
# затем свечение разгорается ещё ~8 кадров; вторая строка — своими словами позже; исчезновение — буквы гаснут
# слева направо со смазом за ~5 кадров. Субтитры не прыгают и не масштабируются.
# make_frames(chunks, L, out_dir, W=1440, H=760, size=138, fps=30) → PNG-кадры (RGBA) out_dir/s_%05d.png
# chunks: [{'lines': [[(текст, '#цвет', t_старта), ...], ...], 'end': t_конца}, ...]
import os, numpy as np
from PIL import Image
from neon_text import word_img

def _sm(x): x = min(max(x, 0.0), 1.0); return x * x * (3 - 2 * x)

def _hblur(a, r):  # горизонтальный смаз (скользящее среднее по x)
    r = int(r)
    if r < 1: return a
    k = 2 * r + 1; p = np.pad(a, ((0, 0), (r + 1, r), (0, 0)), mode='constant')
    c = np.cumsum(p, axis=1, dtype=np.float32); return (c[:, k:] - c[:, :-k]) / k

def layout(chunk, W, size):
    # раскладка слов по строкам (по центру), картинки свечения/тела заранее
    items = []; y = 0; ov = int(size * 0.9); sp = int(size * 0.1)
    rows = []
    for ln in chunk['lines']:
        s = size
        while True:
            ims = [word_img(t.upper(), c, 'tube', s, parts=True) for t, c, _ in ln]
            tw = sum(g.width for g, _ in ims) - (int(s * 0.9) - int(s * 0.1)) * (len(ims) - 1)
            if tw - 2 * int(s * 0.9) <= W * 0.86 or s < 50: break
            s -= 6
        rows.append((ln, ims, s, tw))
    for ln, ims, s, tw in rows:
        x = (W - tw) // 2; h = max(g.height for g, _ in ims)
        for (t, c, ts), (g, b) in zip(ln, ims):
            items.append({'ts': ts, 'glow': np.asarray(g, np.float32) / 255, 'body': np.asarray(b, np.float32) / 255, 'x': x, 'y': y + (h - g.height) // 2})
            x += g.width - int(s * 0.9) + int(s * 0.1)
        y += h - int(s * 1.42)  # строки ближе друг к другу
    return items

def frame(items, t, end, W, H):
    out = np.zeros((H, W, 4), np.float32)
    for it in items:
        dt = t - it['ts']
        if dt < 0 or t >= end: continue
        a_in = _sm(dt / 0.30); smear = 14 * (1 - _sm(dt / 0.30)); g_on = 0.1 + 0.9 * _sm((dt - 0.08) / 0.45)  # плавно: ~9 кадров проявление, свечение ~0,5 с
        ex = (t - (end - 0.25)) / 0.25  # 0..1 — исчезновение слева направо (~7 кадров)
        gl = it['glow'].copy(); bd = it['body'].copy()
        gl[..., 3] *= g_on * a_in; bd[..., 3] *= a_in
        lay = np.zeros_like(gl)
        # «over»: тело поверх свечения
        a = bd[..., 3:4] + gl[..., 3:4] * (1 - bd[..., 3:4])
        lay[..., :3] = (bd[..., :3] * bd[..., 3:4] + gl[..., :3] * gl[..., 3:4] * (1 - bd[..., 3:4])) / np.maximum(a, 1e-6)
        lay[..., 3:4] = a
        if ex > 0:
            w = lay.shape[1]; xs = np.linspace(0, 1, w)[None, :, None]
            lay[..., 3:4] *= np.clip((xs - ex * 1.3) / 0.3 + 1, 0, 1); smear = max(smear, 10 * ex)
        if smear >= 1:
            pre = lay[..., :3] * lay[..., 3:4]; pre = _hblur(pre, smear); al = _hblur(lay[..., 3:4], smear)
            lay = np.concatenate([pre / np.maximum(al, 1e-6), al], axis=2)
        h, w = lay.shape[:2]; x0, y0 = it['x'], it['y']
        xa, ya = max(0, x0), max(0, y0); xb, yb = min(W, x0 + w), min(H, y0 + h)
        if xb <= xa or yb <= ya: continue
        L = lay[ya - y0:yb - y0, xa - x0:xb - x0]; O = out[ya:yb, xa:xb]
        A = L[..., 3:4] + O[..., 3:4] * (1 - L[..., 3:4])
        O[..., :3] = (L[..., :3] * L[..., 3:4] + O[..., :3] * O[..., 3:4] * (1 - L[..., 3:4])) / np.maximum(A, 1e-6)
        O[..., 3:4] = A
    return out

def make_frames(chunks, L, out_dir, W=1440, H=520, size=96, fps=30):
    os.makedirs(out_dir, exist_ok=True)
    laid = [(layout(c, W, size), c['end']) for c in chunks]
    blank = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for n in range(int(round(L * fps))):
        t = n / fps; img = None
        for items, end in laid:
            if items and items[0]['ts'] <= t < end:
                img = Image.fromarray((np.clip(frame(items, t, end, W, H), 0, 1) * 255).astype(np.uint8), 'RGBA'); break
        (img or blank).save(f'{out_dir}/s_{n:05d}.png', compress_level=1)
