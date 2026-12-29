"""30.12: субтитры ФРАЗАМИ, как у Meet1x: мелкие, 1–3 строки, буквы загораются слева направо мягкой волной, висят и так же гаснут, следующая фраза идёт следом.
spec: "phrases": [[сек начала, сек конца речи, "строка 1|строка 2", цвет или [цвет строки 1, ...]], ...], "font": [файл из shorts/fonts, {оси}], "cap": высота букв при ширине 1080"""
import os, numpy as np, cv2
from PIL import ImageFont
from solid_text import phrase
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../shorts/fonts/')
sm = lambda x: (lambda c: c * c * (3 - 2 * c))(np.clip(x, 0, 1))
def font(spec, cap):
    def mk(px):
        f = ImageFont.truetype(R + spec[0], px)
        if len(spec) > 1 and spec[1]: f.set_variation_by_axes([spec[1].get({'Weight': 'wght', 'Width': 'wdth'}.get(a['name'].decode() if isinstance(a['name'], bytes) else a['name'], ''), a['default']) for a in f.get_variation_axes()])
        return f
    b = mk(1000).getbbox('Н'); return mk(int(round(1000 * cap / (b[3] - b[1]))))
def words(text, color):  # «|» — желаемый перенос (учитывается, только если строк хватает), цвет — на слово
    P = text.split('|'); C = color if isinstance(color, list) else [color] * len(P); return [(w, c) for q, c in zip(P, C) for w in q.split()]
def wrap(W, f, sp, free):
    """переносит слова так, чтобы строка помещалась слева от головы; строки ровные по длине"""
    def go(m):
        L = [[]]; x = 0
        for w in W:
            l = f.getlength(w[0].upper())
            if L[-1] and x + sp + l > m: L.append([]); x = 0
            x += l + (sp if L[-1] else 0); L[-1].append(w)
        return L
    free = max(free, max(f.getlength(w[0].upper()) for w in W)); n = len(go(free)); m = free
    while m > free * .4 and len(go(m * .97)) == n and m * .97 >= max(f.getlength(w[0].upper()) for w in W): m *= .97
    return go(m)
def render(text, color, cap, spec, free):
    """вид букв — прежний (solid_text.phrase: блики, светлая кромка, свечение, тень), только мелко и в несколько строк
    → картинка BGR+A (0..255, умноженная на прозрачность), карта порядка букв 0..1, поле вокруг текста, ширина"""
    f = font(spec, cap * 4); sp = f.getlength(' ') + cap * .1; L = wrap(words(text, color), f, sp, free * 4 * .96); lh = int(cap * spec[2]) if len(spec) > 2 else int(cap * 1.5); I = []
    for q in L:
        t = ' '.join(w for w, _ in q); c = [k for w, k in q for _ in range(len(w) + 1)][:len(t)]; r = np.asarray(phrase(t, c, cap, seed=len(t) + 3, mkfont=lambda h: font(spec, h), SS=4), np.float32).copy(); r[..., :3] *= r[..., 3:] / 255; I.append(r[..., [2, 1, 0, 3]])
    pad = int(cap * .9); W = max(r.shape[1] for r in I); H = lh * (len(I) - 1) + I[0].shape[0]; out = np.zeros((H, W, 4), np.float32); o = np.zeros((H, W), np.float32); ws = [r.shape[1] - 2 * pad for r in I]; a = 0
    for i, r in enumerate(I):
        h, w = r.shape[:2]; R = out[i * lh:i * lh + h, :w]; R[:] = r + R * (1 - r[..., 3:] / 255)
        y0 = 0 if i == 0 else int(pad + i * lh - (lh - cap) / 2); y1 = H if i == len(I) - 1 else int(pad + (i + 1) * lh - (lh - cap) / 2); o[y0:y1] = (a + np.clip(np.arange(W) - pad, 0, ws[i])) / sum(ws); a += ws[i]
    return out, o, pad, max(ws)
def wave(q, o, cap, t, ti, di, to, do, soft=.34):
    """буква с порядком o загорается в ti + di*o и гаснет в to + do*o, каждая плавно за soft секунд из лёгкого смаза"""
    a = sm((t - ti - di * o) / soft) * (1 - sm((t - to - do * o) / soft))
    if a.max() < .004: return None
    if a.min() > .996: return q
    a = a.astype(np.float32)[..., None]; b = cv2.blur(q, (int(cap * .9) | 1, 3)); return (q * a + b * (1 - a)) * a
