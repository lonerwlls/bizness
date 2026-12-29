"""30.12: субтитры ФРАЗАМИ, как у Meet1x: мелкие, 1–3 строки, буквы загораются слева направо мягкой волной, висят и так же гаснут, следующая фраза идёт следом.
spec: "phrases": [[сек начала, сек конца речи, "строка 1|строка 2", цвет или [цвет строки 1, ...]], ...], "font": [файл из shorts/fonts, {оси}], "cap": высота букв при ширине 1080"""
import os, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
from solid_text import PAL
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
    """→ картинка BGR+A (0..255, умноженная на прозрачность), карта порядка букв 0..1, поле вокруг текста, ширина"""
    SS = 3; f = font(spec, cap * SS); sp = cap * SS * .42; L = wrap(words(text, color), f, sp, free * SS); pad = int(cap * 1.6); lh = int(cap * 1.75)
    ws = [(sum(f.getlength(w.upper()) for w, _ in q) + sp * (len(q) - 1)) / SS for q in L]; W = int(max(ws)) + 2 * pad; H = lh * (len(L) - 1) + cap + 2 * pad
    m = Image.new('L', (W * SS, H * SS)); d = ImageDraw.Draw(m); col = np.zeros((H, W, 3), np.float32); gl = col.copy(); o = np.zeros((H, W), np.float32); tot = sum(ws); a = 0
    for i, q in enumerate(L):
        y0 = 0 if i == 0 else int(pad + i * lh - (lh - cap) / 2); y1 = H if i == len(L) - 1 else int(pad + (i + 1) * lh - (lh - cap) / 2); x = pad * SS
        for w, c in q:
            w = w.upper(); d.text((x, (pad + cap + i * lh) * SS), w, font=f, fill=255, anchor='ls'); p = PAL[c]; x0 = 0 if x == pad * SS else int((x - sp / 2) / SS); col[y0:y1, x0:] = np.float32(p[2]) * .35 + np.float32(p[1]) * .65; gl[y0:y1, x0:] = p[3]; x += f.getlength(w) + sp
        o[y0:y1] = (a + np.clip(np.arange(W) - pad, 0, ws[i])) / tot; a += ws[i]
    m = cv2.resize(np.asarray(m, np.float32) / 255, (W, H), interpolation=cv2.INTER_AREA); B = lambda s: cv2.GaussianBlur(m, (0, 0), s)
    out = np.zeros((H, W, 3), np.float32); A = np.zeros((H, W, 1), np.float32)
    for c, k in ((np.zeros(3, np.float32), np.clip(B(cap * .34) * 1.5, 0, .72)), (gl, np.clip(B(cap * .3) * .6, 0, .75)), (np.zeros(3, np.float32), np.clip(B(cap * .055) * 1.3, 0, .55)), (col, m)): k = k[..., None]; out = c * k + out * (1 - k); A = k + A * (1 - k)
    return np.dstack([out[..., ::-1], A * 255]), o, pad, max(ws)
def wave(q, o, cap, t, ti, di, to, do, soft=.34):
    """буква с порядком o загорается в ti + di*o и гаснет в to + do*o, каждая плавно за soft секунд из лёгкого смаза"""
    a = sm((t - ti - di * o) / soft) * (1 - sm((t - to - do * o) / soft))
    if a.max() < .004: return None
    if a.min() > .996: return q
    a = a.astype(np.float32)[..., None]; b = cv2.blur(q, (int(cap * .9) | 1, 3)); return (q * a + b * (1 - a)) * a
