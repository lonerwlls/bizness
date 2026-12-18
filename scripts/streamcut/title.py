# Заголовок-хук сверху (решение 14.12): с первой секунды объясняет, что происходит («ЛЁВЕ УДАЛИЛИ СТРИМ ИЗ-ЗА ФИЛЬМА»).
# render(lines, path, W, H, size): lines — список строк, слова в *звёздочках* — жёлтым. Текст прижат к низу полосы.
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
FONT = os.path.join(os.path.dirname(__file__), '..', '..', 'shorts', 'fonts', 'Uncage.ttf')
YEL = (255, 225, 77, 255); WHT = (255, 255, 255, 255)

def render(lines, path, W=1080, H=420, size=64, bottom_pad=36, track=0.06, margin=40):
    while True:  # авто-уменьшение: самая длинная строка должна влезать по ширине (с полями)
        f = ImageFont.truetype(FONT, size); sp = int(size * track)
        mw = max(sum(f.getlength(c) + sp for c in ln.replace('*', '')) for ln in lines)
        if mw <= W - 2 * margin or size <= 30: break
        size -= 2
    def words(ln):
        out = []
        for w in ln.split():
            y = '*' in w; out.append((w.replace('*', ''), YEL if y else WHT))  # «*СЛОВО*,» тоже жёлтым, без звёздочек
        return out
    def wlen(t): return sum(f.getlength(c) + sp for c in t) - sp
    gap = f.getlength(' ') + sp; lh = int(size * 1.18)
    txt = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(txt)
    y = H - bottom_pad - lh * len(lines)
    for ln in lines:
        ws = words(ln); tw = sum(wlen(t) for t, _ in ws) + gap * (len(ws) - 1); x = (W - tw) / 2
        for t, col in ws:
            for c in t:
                d.text((x, y), c, font=f, fill=col, stroke_width=max(2, size // 16), stroke_fill=(10, 10, 14, 255)); x += f.getlength(c) + sp
            x += gap
        y += lh
    a = txt.split()[3]  # мягкая тёмная тень под текстом, чтобы читался на любом фоне
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); sh.putalpha(a.filter(ImageFilter.GaussianBlur(size / 6)).point(lambda v: int(v * 0.8)))
    out = Image.alpha_composite(sh, txt); out.save(path)
