# Анимация неоновых субтитров (стиль 'tube') по разбору примеров пользователя (30 к/с):
# слово появляется в момент, когда его произносят: из прозрачности ~20% и горизонтального смаза → чёткое за ~4 кадра,
# затем свечение разгорается ещё ~8 кадров; вторая строка — своими словами позже; исчезновение — буквы гаснут
# слева направо со смазом за ~5 кадров. Субтитры не прыгают и не масштабируются.
# make_frames(chunks, L, out_dir, W=1440, H=760, size=138, fps=30) → PNG-кадры (RGBA) out_dir/s_%05d.png
# chunks: [{'lines': [[(текст, '#цвет', t_старта), ...], ...], 'end': t_конца}, ...]
import os, numpy as np
from PIL import Image
from neon_text import word_img

FADE = 0.36  # сколько гаснет каждая буква (медленнее, как в примере)
ZOOM = 0.09  # фраза медленно приближается за время показа (+9%)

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
            body = np.asarray(b, np.float32) / 255
            col = body[..., 3].sum(0) > 0.5; segs = []; st = None
            for i, v in enumerate(col):
                if v and st is None: st = i
                if not v and st is not None:
                    if i - st > 2: segs.append((st, i))
                    st = None
            if st is not None: segs.append((st, len(col)))
            cen = np.array([(a_ + b_) / 2 for a_, b_ in segs] or [body.shape[1] / 2])
            owner = np.abs(np.arange(body.shape[1])[:, None] - cen[None, :]).argmin(1)  # каждый столбец — ближайшей букве
            items.append({'ts': ts, 'glow': np.asarray(g, np.float32) / 255, 'body': body, 'x': x, 'y': y + (h - g.height) // 2,
                          'owner': owner, 'nl': len(cen)})
            x += g.width - int(s * 0.9) + int(s * 0.1)
        y += h - int(s * 1.42)  # строки ближе друг к другу
    return items

def frame(items, t, end, W, H):
    out = np.zeros((H, W, 4), np.float32)
    for it in items:
        dt = t - it['ts']
        if dt < 0 or t >= it.get('gone', end): continue
        a_in = _sm(dt / 0.30); smear = 14 * (1 - _sm(dt / 0.30)); g_on = 0.1 + 0.9 * _sm((dt - 0.08) / 0.45)  # плавно: ~9 кадров проявление, свечение ~0,5 с
        gl = it['glow'].copy(); bd = it['body'].copy()
        gl[..., 3] *= g_on * a_in; bd[..., 3] *= a_in
        lay = np.zeros_like(gl)
        a = bd[..., 3:4] + gl[..., 3:4] * (1 - bd[..., 3:4])
        lay[..., :3] = (bd[..., :3] * bd[..., 3:4] + gl[..., :3] * gl[..., 3:4] * (1 - bd[..., 3:4])) / np.maximum(a, 1e-6)
        lay[..., 3:4] = a
        te = it['exit']
        if t >= te:  # исчезновение по буквам, как в примерах
            k0 = it['k0']; fr = np.array([_sm((t - (te + (k0 + j) * it['step'])) / FADE) for j in range(it['nl'])])
            if fr.max() > 0:
                out_l = np.zeros_like(lay)
                for j in range(it['nl']):
                    m = (it['owner'] == j)
                    if not m.any(): continue
                    sl = lay * m[None, :, None]
                    sl[..., 3:4] *= (1 - fr[j])
                    if fr[j] > 0.02:
                        r = 3 + 16 * fr[j]
                        pre = _hblur(sl[..., :3] * sl[..., 3:4], r); al = _hblur(sl[..., 3:4], r)
                        sl = np.concatenate([pre / np.maximum(al, 1e-6), al], axis=2)
                    A2 = sl[..., 3:4] + out_l[..., 3:4] * (1 - sl[..., 3:4])
                    out_l[..., :3] = (sl[..., :3] * sl[..., 3:4] + out_l[..., :3] * out_l[..., 3:4] * (1 - sl[..., 3:4])) / np.maximum(A2, 1e-6)
                    out_l[..., 3:4] = A2
                lay = out_l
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
    laid = []
    for c in chunks:
        items = layout(c, W, size); n = sum(it['nl'] for it in items) or 1
        last = max(it['ts'] for it in items) if items else 0
        # буквы гаснут по очереди слева направо (~1,2 кадра на букву, каждая ~7 кадров), как в примерах;
        # начинаем не раньше, чем последнее слово успело загореться, и можем слегка зайти на следующую фразу
        step = 0.055; total = n * step + FADE; te = max(c['end'] + 0.2 - total, last + 0.3)
        if te + total > c['end'] + 0.2: step = max(0.025, (c['end'] + 0.2 - te - FADE) / n)
        k = 0
        for it in items: it['exit'] = te; it['step'] = step; it['k0'] = k; it['gone'] = te + n * step + FADE + 0.02; k += it['nl']
        laid.append((items, max(c['end'], te + n * step + FADE + 0.02)))
    blank = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for n in range(int(round(L * fps))):
        t = n / fps; img = None
        for items, end in laid:  # на стыке старая фраза догорает, новая уже появляется — накладываем
            if items and items[0]['ts'] <= t < end:
                fr_ = Image.fromarray((np.clip(frame(items, t, end, W, H), 0, 1) * 255).astype(np.uint8), 'RGBA')
                bb = fr_.getbbox()
                if bb and ZOOM:  # плавное приближение вокруг центра фразы
                    z = 1 + ZOOM * _sm((t - items[0]['ts']) / max(end - items[0]['ts'], 0.3))
                    cx, cy = (bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2
                    big = fr_.resize((int(W * z), int(H * z)), Image.BICUBIC)
                    fr_ = Image.new('RGBA', (W, H), (0, 0, 0, 0)); fr_.paste(big, (int(cx - cx * z), int(cy - cy * z)), big)
                img = fr_ if img is None else Image.alpha_composite(img, fr_)
        (img or blank).save(f'{out_dir}/s_{n:05d}.png', compress_level=1)
