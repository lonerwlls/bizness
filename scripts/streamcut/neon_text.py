# Объёмные неоновые субтитры картинкой (PIL): разрядка букв, градиентная заливка с текстурой,
# тонкий тёмный контур, цветной ореол-свечение, тень. Стили: 'metal' | 'tube' | 'bold'.
# render(words=[(текст, '#RRGGBB'), ...], style, size) -> RGBA Image (обрезана по содержимому + поля под свечение)
import random
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
import os
FONT = os.path.join(os.path.dirname(__file__), '..', '..', 'shorts', 'fonts', 'Uncage.ttf')

def _hex(c): c = c.lstrip('#'); return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))
def _mix(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

def _mask(text, font, track):
    w = int(sum(font.getlength(ch) + track for ch in text) + 20); h = int(font.size * 1.5)
    m = Image.new('L', (w, h), 0); d = ImageDraw.Draw(m); x = 10
    for ch in text:
        d.text((x, int(font.size * 0.2)), ch, font=font, fill=255); x += font.getlength(ch) + track
    return m.crop(m.getbbox() or (0, 0, 1, 1))

def _grad(size, top, bot, grain=10, seed=1):
    w, h = size; g = Image.new('RGB', (1, h))
    for y in range(h): g.putpixel((0, y), _mix(top, bot, (y / max(h - 1, 1)) ** 0.9))
    g = g.resize((w, h))
    if grain:  # зерно — «текстура» заливки
        rnd = random.Random(seed); n = Image.effect_noise((w, h), grain * 2.2).convert('RGB')
        g = ImageChops.add(ImageChops.multiply(g, Image.new('RGB', (w, h), (236, 236, 236))), ImageChops.subtract(n, Image.new('RGB', (w, h), (110, 110, 110))), 1.0, 0)
    return g

def word_img(text, color, style='metal', size=96, track=None, parts=False):
    font = ImageFont.truetype(FONT, size); track = size * 0.16 if track is None else track
    m = _mask(text, font, track); pad = int(size * 0.9)
    W, H = m.width + 2 * pad, m.height + 2 * pad
    M = Image.new('L', (W, H), 0); M.paste(m, (pad, pad))
    col = _hex(color); out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    def layer(mask, rgb, alpha=1.0):
        a = mask.point(lambda v: int(v * alpha)); L = Image.new('RGBA', (W, H), rgb + (0,)); L.putalpha(a); return L
    if style == 'tube':  # неоновая трубка: пустые буквы, светящийся контур с белой сердцевиной
        k = lambda v: max(3, int(round(v)) // 2 * 2 + 1)  # толщина трубки — пропорционально размеру (на мелком тексте не «плывёт»)
        outer = M.filter(ImageFilter.MaxFilter(k(size * 0.094))); inner = M.filter(ImageFilter.MinFilter(k(size * 0.052)))
        ring = ImageChops.subtract(outer, inner)
        core = ImageChops.subtract(M.filter(ImageFilter.MaxFilter(3)), M.filter(ImageFilter.MinFilter(3)))
        glow = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        for r, a in ((size * 0.6, 0.9), (size * 0.28, 0.9), (size * 0.1, 0.8)):
            glow = Image.alpha_composite(glow, layer(ring.filter(ImageFilter.GaussianBlur(r)), col, a))
        body = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        body = Image.alpha_composite(body, layer(ring.filter(ImageFilter.GaussianBlur(max(0.6, size * 0.02))), col, 0.8))
        body = Image.alpha_composite(body, layer(ring, _mix(col, (255, 255, 255), 0.25)))
        body = Image.alpha_composite(body, layer(core, _mix(col, (255, 255, 255), 0.85), 0.9))
        if parts: return glow, body  # для анимации: свечение и сама трубка отдельно (одного размера)
        out = Image.alpha_composite(glow, body)
        return out.crop(out.getbbox())
    # тень вниз-вправо (объём)
    sh = Image.new('L', (W, H), 0); sh.paste(M.filter(ImageFilter.MaxFilter(5)), (int(size * 0.05), int(size * 0.07)))
    out = Image.alpha_composite(out, layer(sh.filter(ImageFilter.GaussianBlur(size * 0.04)), (0, 0, 0), 0.85))
    # свечение цветом слова (2 слоя)
    glow = M.filter(ImageFilter.MaxFilter(7))
    out = Image.alpha_composite(out, layer(glow.filter(ImageFilter.GaussianBlur(size * 0.6)), col, 1.0)); out = Image.alpha_composite(out, layer(glow.filter(ImageFilter.GaussianBlur(size * 0.3)), col, 0.9))
    out = Image.alpha_composite(out, layer(glow.filter(ImageFilter.GaussianBlur(size * 0.14)), col, 0.9))
    # тонкий тёмный контур
    out = Image.alpha_composite(out, layer(M.filter(ImageFilter.MaxFilter(5)), _mix(col, (0, 0, 0), 0.8)))
    # заливка: градиент (светлый верх → цвет → темнее низ) + зерно + блик
    if style == 'bold': top, bot = (255, 255, 255), _mix(col, (255, 255, 255), 0.15)
    else: top, bot = _mix(col, (255, 255, 255), 0.82), _mix(col, (0, 0, 0), 0.25)
    fill = _grad((W, H), top, bot, grain=9).convert('RGBA'); fill.putalpha(M)
    # градиент считаем только по высоте букв
    bb = M.getbbox(); g2 = _grad((W, bb[3] - bb[1]), top, bot, grain=9)
    fill = Image.new('RGBA', (W, H), (0, 0, 0, 0)); tmp = Image.new('RGB', (W, H)); tmp.paste(g2, (0, bb[1])); fill = tmp.convert('RGBA'); fill.putalpha(M)
    out = Image.alpha_composite(out, fill)
    # блик по верхней кромке
    hl = ImageChops.subtract(M, M.transform(M.size, Image.AFFINE, (1, 0, 0, 0, 1, -max(2, size // 22))))
    out = Image.alpha_composite(out, layer(hl.filter(ImageFilter.GaussianBlur(1)), (255, 255, 255), 0.55))
    return out.crop(out.getbbox())

def render(lines, style='metal', size=96, max_w=1000, gap=None):
    # lines: [[(слово, цвет), ...], ...] — 1–2 строки
    rows = []
    for ln in lines:
        s = size
        while True:
            ims = [word_img(w, c, style, s) for w, c in ln]; sp = int(s * 0.1)
            tw = sum(i.width for i in ims) - int(s * 0.9) * (len(ims) - 1) + sp * (len(ims) - 1)
            if tw <= max_w + 2 * s * 0.9 or s < 40: break
            s -= 4
        rows.append((ims, s))
    pieces = []
    for ims, s in rows:
        ov = int(s * 0.9)  # свечение соседних слов перекрывается
        w = sum(i.width for i in ims) - ov * (len(ims) - 1) + int(s * 0.1) * (len(ims) - 1); h = max(i.height for i in ims)
        R = Image.new('RGBA', (w, h), (0, 0, 0, 0)); x = 0
        for i in ims: R.alpha_composite(i, (x, (h - i.height) // 2)); x += i.width - ov + int(s * 0.1)
        pieces.append(R)
    gap = int(-size * 0.75) if gap is None else gap
    W = max(p.width for p in pieces); H = sum(p.height for p in pieces) + gap * (len(pieces) - 1)
    out = Image.new('RGBA', (W, max(H, 1)), (0, 0, 0, 0)); y = 0
    for p in pieces: out.alpha_composite(p, ((W - p.width) // 2, y)); y += p.height + gap
    return out
