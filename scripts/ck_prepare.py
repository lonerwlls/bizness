# Готовит героев и движок набора Cash Kali для наших 16:9 роликов: python3 scripts/ck_prepare.py  (набор: out/ref_drive2, в git не кладём — лицензия)
import re, os, math
from PIL import Image, ImageDraw, ImageFilter
R = "out/ref_drive2/x/Cartoon Studio/"; C = R + "Characters/"; O = "out/ckpub/ck/"; os.makedirs(O, exist_ok=True); os.makedirs("out/ck", exist_ok=True)
INK = (26, 20, 19, 255); PINK = (229, 132, 140, 255); COAT = (178, 146, 62, 255)
# движок: портрет -> 16:9
sw = {"1080": "1920", "1920": "1080", "540": "960", "960": "540"}
for n in ["core.tsx", "places.tsx", "items.tsx", "looks.ts", "my-items.tsx"]:
    s = open(R + "engine/src/" + n).read()
    if n in ("core.tsx", "places.tsx"):
        s = re.sub(r"(?<![\w.#])(1080|1920|540|960)(?!\w)", lambda m: sw[m[1]], s).replace('width="2080"', 'width="3400"').replace("F = 2000", "F = 1500")
    open("out/ck/" + n, "w").write("// @ts-nocheck\n" + s)
os.system(f'cp "{R}engine/public/grain.png" out/ckpub/ck/')
def op(p): return Image.open(C + p).convert("RGBA")
def poly(sz, pts, z=3):  # сглаженная маска
    m = Image.new("L", (sz[0] * z, sz[1] * z)); ImageDraw.Draw(m).polygon([(x * z, y * z) for x, y in pts], fill=255); return m.resize(sz, Image.LANCZOS)
def cut(i, m, inv=False):
    a = i.getchannel("A"); m = m.point(lambda v: 255 - v) if inv else m; o = i.copy(); o.putalpha(Image.composite(a, Image.new("L", i.size), m)); return o
def draw(i, f, z=3):  # рисуем поверх со сглаживанием
    t = Image.new("RGBA", (i.width * z, i.height * z)); f(ImageDraw.Draw(t), z); i.alpha_composite(t.resize(i.size, Image.LANCZOS)); return i
S = lambda pts, z: [(x * z, y * z) for x, y in pts]
def paper(i):  # крупные светлые пятна (бумага) прочь, мелкие (блики контура) в цвет кожи
    q = i.load(); W, H = i.size; seen = set(); br = lambda x, y: q[x, y][3] and min(q[x, y][:3]) > 165
    for y in range(H):
        for x in range(W):
            if (x, y) in seen or not br(x, y): continue
            c = [(x, y)]; seen.add((x, y)); k = 0
            while k < len(c):
                u, v = c[k]; k += 1
                for n in ((u + 1, v), (u - 1, v), (u, v + 1), (u, v - 1)):
                    if 0 <= n[0] < W and 0 <= n[1] < H and n not in seen and br(*n): seen.add(n); c.append(n)
            for u, v in c: q[u, v] = (0, 0, 0, 0) if len(c) > 130 else (*PINK[:3], q[u, v][3])
def fist(i, dx, dy):  # письмо убираем, пальцы сжимаем на дужке фонаря
    P = lambda *q: [(x + dx, y + dy) for x, y in q]
    keep = poly(i.size, P((840, 300), (868, 270), (872, 212), (892, 190), (915, 180), (950, 164), (967, 172), (966, 196), (935, 213), (926, 222), (928, 292), (952, 296), (985, 278), (985, 300), (930, 330), (840, 330)))
    top = cut(i, keep); paper(top); box = Image.new("L", i.size); ImageDraw.Draw(box).rectangle([868 + dx, 0, i.width, 330 + dy], fill=255)
    ImageDraw.Draw(box).rectangle([868 + dx, 296 + dy, 925 + dx, 340 + dy], fill=0)
    o = cut(i, box, True)
    def f(d, z):
        for k, (y, r) in enumerate([(226, 24), (252, 25), (277, 22)]):
            for e, c in ((5, INK), (0, PINK)): d.rounded_rectangle([z * v for v in (905 + dx - e, y + dy - r / 1.7 - e, 975 - k * 5 + dx + e, y + dy + r / 1.7 + e)], radius=z * (r / 1.7 + e), fill=c)
        for e, c in ((5, INK), (0, PINK)): d.polygon(S(P((900, 215 - e), (930 + e, 215 - e), (930 + e, 300), (900, 320)), z), fill=c)
    draw(o, f); o.alpha_composite(top); return o
def white(i, keepbox, mx=9999):  # белые просветы между прядями
    p = i.load()
    for y in range(i.height):
        for x in range(i.width):
            r, g, b, a = p[x, y]
            if a and x < mx and min(r, g, b) > 150 and not (keepbox[0] < x < keepbox[2] and keepbox[1] < y < keepbox[3]): p[x, y] = (26, 22, 24, a)
    return i
b = fist(op("messenger/body.webp"), 0, 0); w, h = b.size
armp = [(597, 330), (597, 575), (800, 580), (1072, 440), (1072, 0), (780, 0), (780, 330)]; m = poly(b.size, armp)
cut(b, m, True).save(O + "body.png"); a = Image.new("RGBA", b.size)
draw(a, lambda d, z: (d.rounded_rectangle([z * v for v in (500, 332, 640, 566)], radius=60 * z, fill=INK), d.rounded_rectangle([z * v for v in (506, 340, 640, 558)], radius=54 * z, fill=COAT)))
a.alpha_composite(cut(b, m)); a.save(O + "arm.png")
def place(n, x, y, ww, i=None):
    i = i or op(f"messenger/head-{n}.webp"); k = ww * w / i.width; i = i.resize((round(i.width * k), round(i.height * k)), Image.LANCZOS); o = Image.new("RGBA", b.size); o.alpha_composite(i, (round(x * w), round(y * h))); return o
hw = {n: white(op(f"messenger/head-{n}.webp"), (300, 0, 1000, 800) if n != "shock" else (480, 0, 1000, 800)) for n in ("calm", "shock", "sad", "angry")}
calm = place("calm", .1533, .048, .4133, hw["calm"]); calm.save(O + "h_calm.png"); place("sad", .1533, .048, .4133, hw["sad"]).save(O + "h_sad.png"); place("angry", .16, .0436, .3993, hw["angry"]).save(O + "h_angry.png")
s = hw["shock"]; s = cut(s, poly(s.size, [(0, 0), (1150, 0), (1150, 470), (1010, 478), (1010, 620), (985, 640), (950, 700), (950, 1000), (880, 1216), (0, 1216)])); o = calm.copy(); o.alpha_composite(place("shock", .1467, .048, .4893, s)); o.save(O + "h_shock.png")
# вид сбоку: пальто и сапог отдельно
d_ = fist(op("messenger/side.webp"), -188, 3); d_ = white(d_, (345, 135, 430, 210), 250)
W, H = d_.size; am = poly(d_.size, [(486, 370), (474, 580), (620, 580), (W, 400), (W, 0), (600, 0), (600, 300)])
cut(cut(d_, poly(d_.size, [(0, 0), (W, 0), (W, 1372), (0, 1372)])), am, True).save(O + "side.png"); a = Image.new("RGBA", d_.size)
draw(a, lambda d, z: (d.rounded_rectangle([z * v for v in (380, 392, 520, 566)], radius=60 * z, fill=INK), d.rounded_rectangle([z * v for v in (386, 400, 520, 558)], radius=54 * z, fill=COAT))); a.alpha_composite(cut(d_, am)); a.save(O + "sarm.png")
g = Image.new("RGBA", d_.size); bt = d_.getpixel((262, 1450)); draw(g, lambda d, z: (d.rectangle([z * v for v in (201, 1100, 329, 1412)], fill=INK), d.rectangle([z * v for v in (208, 1100, 322, 1414)], fill=bt)))
g.alpha_composite(cut(d_, poly(d_.size, [(180, 1405), (332, 1405), (336, 1500), (372, 1560), (460, 1592), (460, H), (180, H)]))); g.save(O + "boot.png")
fr = Image.open(O + "arm.png"); q = fr.load()  # побелевшие пальцы
for y in range(0, 345):
    for x in range(840, w):
        r_, g_, b_, a_ = q[x, y]
        if a_ and r_ > 95 and r_ - g_ > 46 and r_ - b_ > 20: q[x, y] = (int(r_ * .74), int(g_ * .5 + r_ * .48), min(255, int(b_ * .4 + r_ * .74)), a_)
fr.save(O + "arm_frost.png")
# спящие: веки закрыты, кожа и волосы одной семьи
def lids(i, E, skin, brows=()):
    def f(d, z):
        for x, y, rx, ry in E:
            d.ellipse([z * v for v in (x - rx * 1.12, y - ry * 1.35, x + rx * 1.12, y + ry * 1.2)], fill=skin)
            d.arc([z * v for v in (x - rx, y - ry * 1.1, x + rx, y + ry * 1.1)], 12, 168, fill=INK, width=int(z * rx * .16))
            for k in (-.7, 0, .7): d.line([z * v for v in (x + k * rx, y + ry * (1.05 - abs(k) * .4), x + k * rx * 1.25, y + ry * (1.5 - abs(k) * .4))], fill=INK, width=int(z * rx * .09))
        for x0, y0, x1, y1, r in brows: d.ellipse([z * v for v in (x0, y0, x1, y1)], fill=skin)
    return draw(i, f)
def tone(i, M):
    p = i.load()
    for y in range(i.height):
        for x in range(i.width):
            r, g, b_, a = p[x, y]
            if a: p[x, y] = (*M(r, g, b_), a)
    return i
mo = op("yellow-woman/head-calm.webp"); mo = draw(mo, lambda d, z: [d.ellipse([z * v for v in (x - 18, y - 24, x + 18, y + 24)], fill=(26, 22, 24, 255)) for x, y in ((302, 550), (793, 545))]); lids(mo, [(425, 385, 76, 44), (682, 385, 76, 44)], mo.getpixel((560, 330))).save(O + "z_mother.png")
fa = op("thin-rider/front.webp").crop((132, 0, 753, 470)); skin = lambda r, g, b_: (int(r * .74), int(g * .92), int(b_ * .74)) if r > 150 and r - g > 45 else (r, g, b_)
fa = tone(fa, skin); q = fa.getpixel((250, 262)); draw(fa, lambda d, z: d.polygon(S([(212, 172), (410, 158), (414, 205), (360, 186), (318, 196), (268, 186), (214, 206)], z), fill=q))
draw(fa, lambda d, z: (d.arc([z * v for v in (222, 176, 292, 220)], 195, 345, fill=INK, width=9 * z), d.arc([z * v for v in (338, 172, 408, 216)], 195, 345, fill=INK, width=9 * z))); fa = lids(fa, [(258, 224, 30, 17), (367, 218, 30, 17)], q); fa.save(O + "z_father.png")
ch = op("blanket-boy/head-calm.webp"); sk = ch.getpixel((530, 400))
for x, y, r in ((370, 560, 78), (720, 560, 58)):  # ссадины убираем мягко
    t = Image.new("RGBA", ch.size, (*sk[:3], 0)); ImageDraw.Draw(t).ellipse([x - r, y - r, x + r, y + r], fill=sk); t = t.filter(ImageFilter.GaussianBlur(16)); ch.paste(Image.alpha_composite(ch, t).convert("RGB"), (0, 0), ch.getchannel("A"))
hair = lambda r, g, b_: (int(r * .24 + 10), int(g * .2 + 8), int(b_ * .3 + 14)) if r > 90 and r - b_ > 55 and g - b_ > 22 and r - g < 95 else ((int(r * .8), int(g * .84), int(b_ * .74)) if r > 150 and r - g > 45 else (r, g, b_))
ch = tone(ch, hair); lids(ch, [(405, 445, 66, 42), (655, 445, 66, 42)], ch.getpixel((530, 400)), [(320, 360, 450, 398, 0), (610, 360, 750, 398, 0)]).save(O + "z_child.png")
t = Image.new("RGB", (2000, 1300), (52, 67, 138)); x = 10
for n in ("h_calm", "h_shock", "h_sad"):
    f = Image.new("RGBA", b.size)
    for q_ in ("arm", "body", n): f.alpha_composite(Image.open(O + q_ + ".png"))
    f = f.resize((w // 2, h // 2)); t.paste(f, (x, 0), f); x += 480
f = Image.open(O + "side.png"); f = f.resize((W // 2, H // 2)); t.paste(f, (1450, 0), f); f = Image.open(O + "boot.png").resize((W // 2, H // 2)); t.paste(f, (1700, 0), f); x = 10
for n in ("father", "child", "mother"): f = Image.open(O + f"z_{n}.png"); f.thumbnail((440, 440)); t.paste(f, (x, 840), f); x += 460
t.save("out/ref_view/prep.png")
