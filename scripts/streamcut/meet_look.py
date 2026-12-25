# Стиль «Meet1x» (разбор 22.12): фиолетовый оттенок, глубокие тени, свечение, горизонтальные полосы света,
# неоновые строки широким шрифтом (Uncage) разных цветов: буквы загораются и гаснут слева направо; переходы — через размытие.
import os, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../shorts/fonts/Uncage.ttf')
COL = {'white': (255, 255, 255), 'violet': (190, 40, 255), 'red': (255, 35, 45), 'cyan': (40, 235, 225), 'yellow': (255, 225, 20), 'green': (40, 255, 70), 'blue': (50, 120, 255), 'orange': (255, 110, 30)}
sm = lambda x: (lambda c: c * c * (3 - 2 * c))(np.clip(x, 0, 1))

# оттенки: баланс белого, тени/средние/светлые (b,g,r), подкраска чёрного, цвет свечения и полос света
TONES = {'violet': ((1.12, 1, .94), (1.55, .70, .98), (1.34, .80, 1.02), (1.16, .91, 1.01), (.022, .004, .012), (1.13, .86, 1.06)),
         'blue': ((1.12, 1.02, .93), (1.75, .86, .50), (1.46, .95, .68), (1.18, 1.0, .88), (.026, .009, .002), (1.22, .98, .74)),
         'teal': ((1.08, 1.03, .92), (1.18, 1.12, .40), (1.10, 1.10, .66), (1.04, 1.04, .90), (.014, .013, .001), (1.10, 1.12, .70)),
         'green': ((1.04, 1.04, .93), (.72, 1.26, .55), (.82, 1.16, .74), (.94, 1.05, .92), (.005, .015, .003), (.80, 1.16, .76)),
         'red': ((1.08, 1.0, .97), (.66, .52, 1.62), (.78, .70, 1.34), (.95, .92, 1.08), (.006, .002, .022), (.76, .66, 1.32)),
         'gold': ((.98, 1.0, 1.0), (.40, .84, 1.36), (.58, .94, 1.22), (.84, .99, 1.06), (.002, .008, .016), (.56, .94, 1.24))}
class Look:
    def __init__(s, w, h, P=None):
        s.w, s.h = w, h; s.P = {'dark': .90, 'sat': .62, 'violet': .68, 'tone': 'violet', 'bloom': .55, 'streak': .5, 'vig': .93, 'face': (.5, .40), **(P or {})}
        s.y = (np.arange(h, dtype=np.float32) / h)[:, None]
    def set_face(s, fx, fy):  # свет держится вокруг лица, края уходят в темноту (считаем мелко — быстро и плавно)
        w, h = s.w // 8, s.h // 8; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); yy /= h; xx /= w
        d = s.P.get('sides', 0) * ((xx - fx) / .54) ** 2 + ((yy - fy) / (.56 * s.w / s.h * 1.05)) ** 2; v = 1 - (s.P['vig'] if s.P.get('sides', 0) else .45) * sm((d - .10) / 1.15); v *= 1 - s.P.get('bottom', .55) * sm((yy - .70) / .32)  # 25.12: по бокам НЕ темним (sides 0) — пользователь
        return cv2.resize(v.astype(np.float32), (s.w, s.h), interpolation=cv2.INTER_CUBIC)[..., None]
    def prep(s, im, face):  # 23.12: чистая картинка — убираем цветные квадраты сжатия, резкость только по контурам, маска кожи
        P = s.P; w, h = s.w // 4, s.h // 4; yc = cv2.cvtColor(im, cv2.COLOR_BGR2YCrCb); Y = yc[..., 0]
        q = cv2.GaussianBlur(cv2.resize(yc[..., 1:], (w * 2, h * 2), interpolation=cv2.INTER_AREA), (0, 0), 2.2); q = cv2.resize(q, (s.w, s.h), interpolation=cv2.INTER_CUBIC)
        d = cv2.bilateralFilter(Y, 7, P.get('dn', 9), 3).astype(np.float32); e = d - cv2.GaussianBlur(d, (0, 0), 2.0); e = np.sign(e) * np.maximum(np.abs(e) - 1.2, 0)
        o = cv2.cvtColor(cv2.merge([np.clip(d + np.clip(e * P.get('edge', 1.0), -14, 14), 0, 255).astype(np.uint8), q[..., 0], q[..., 1]]), cv2.COLOR_YCrCb2BGR)
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); r = ((xx / w - face[0]) / .34) ** 2 + ((yy / h - face[1] - .05) / .42) ** 2; el = 1 - sm((r - .55) / .7)
        s.fm = cv2.resize(el.astype(np.float32), (s.w, s.h))[..., None]; u = cv2.resize(q, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32); y = cv2.resize(Y, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32)
        m = sm((u[..., 0] - 130) / 8) * sm((132 - u[..., 1]) / 8) * sm((y - 22) / 25) * el; m = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 7)
        return o, (cv2.resize(m, (s.w, s.h)) * P.get('skin', .75))[..., None]
    def __call__(s, im, t, face=None):
        P = s.P; wb, lo, mi, hi, lift, gl = (np.float32(q) for q in TONES[P['tone']]); clean = P.get('clean'); sk = None
        if clean: im, sk = s.prep(im, face or P['face'])
        f = np.clip(im.astype(np.float32) / 255 * wb, 0, 1)
        if not clean: b0 = cv2.GaussianBlur(f, (0, 0), 1.8); f = np.clip(f + (f - b0) * 1.0, 0, 1)
        g = (f @ np.float32([.114, .587, .299]))[..., None]; sml = cv2.resize(g[..., 0], (s.w // 8, s.h // 8), interpolation=cv2.INTER_AREA)
        cl = cv2.resize(cv2.GaussianBlur(sml, (0, 0), 6), (s.w, s.h))[..., None]; f = f + (g - cl) * (.06 if clean else .16)      # локальный контраст
        f = np.clip(f, 0, 1); c = np.interp(f, [0, .10, .25, .45, .65, .85, 1], [0, .006, .055, .23, .50, .78, .99]).astype(np.float32) * P['dark'] / .8
        g = (c @ np.float32([.114, .587, .299]))[..., None]; c = g + (c - g) * P['sat']
        k = P['violet']
        if clean:  # кожа почти своего цвета и светлее, оттенок уходит в фон и тени
            c0 = np.clip(im.astype(np.float32) / 255, 0, 1); c0 = np.interp(c0, [0, .10, .25, .45, .65, .85, 1], [0, .03, .13, .33, .57, .81, .98]).astype(np.float32); g0 = (c0 @ np.float32([.114, .587, .299]))[..., None]; rd = np.clip((c0[..., 2:] - c0[..., 1:2]) / (g0 + .05) - .30, 0, 1); c0 = g0 + (c0 - g0) * P.get('skin_sat', .78) / (1 + 1.6 * rd)  # красные места (нос, щёки) приглушаем
            c = c * (1 - sk) + c0 * sk; g = (c @ np.float32([.114, .587, .299]))[..., None]; k = k * (1 - sk)
        a = np.clip(g / .30, 0, 1); q = np.clip((g - .30) / .45, 0, 1); T = (lo * (1 - a) + mi * a) * (1 - q) + hi * q
        c = c * (1 + (T - 1) * k) + lift * k * np.clip(1 - g * 5, 0, 1)
        # свечение светлого + горизонтальные полосы света
        S = cv2.resize(c, (s.w // 6, s.h // 6), interpolation=cv2.INTER_AREA); L = np.maximum(S - .42, 0)
        bl = cv2.GaussianBlur(L, (0, 0), 5) * .8 + cv2.GaussianBlur(L, (0, 0), 18) * .9
        c = 1 - (1 - np.clip(c, 0, 1)) * (1 - np.clip(cv2.resize(bl, (s.w, s.h)) * gl * P['bloom'], 0, 1))
        hb = cv2.blur(S, (int(s.w / 6 * .42) | 1, 3)); hb = cv2.resize(hb, (s.w, s.h)); m = np.zeros_like(s.y)
        for y0, wd, sp, am, ph in ((.16, .035, .010, .7, 0.), (.33, .022, -.013, .9, 1.7), (.52, .045, .008, .8, 3.1), (.69, .018, -.010, 1., 4.4), (.60, .010, .016, .7, 5.)):
            y = y0 + .03 * np.sin(t * .5 + ph) + sp * t % .06; e = (s.y - y) / wd; m = np.maximum(m, am * np.exp(-np.abs(e) ** 3) * (.75 + .25 * np.sin(t * 1.7 + ph)))
        m = (m * P['streak'])[..., None]
        if clean: m = m * (1 - s.fm)
        c = c * (1 - m * .55) + hb * gl * m * 1.05
        c = c * s.set_face(*(face or s.P['face']))
        u = (np.clip(c, 0, 1) * 255).astype(np.uint8)
        if clean: return u  # без цветной каймы — она мылит лицо
        z = 1.0035; M = lambda z: np.float32([[z, 0, s.w / 2 * (1 - z)], [0, z, s.h / 2 * (1 - z)]])  # лёгкая цветная кайма по краям
        u[..., 2] = cv2.warpAffine(u[..., 2], M(z), (s.w, s.h), borderMode=cv2.BORDER_REPLICATE); u[..., 0] = cv2.warpAffine(u[..., 0], M(2 - z), (s.w, s.h), borderMode=cv2.BORDER_REPLICATE)
        return u

def blur_cut(im, d):  # d — секунды от склейки (минус — до неё): расфокус к склейке и обратно
    k = 1 - (-d / .11 if d < 0 else d / .30)
    if k <= 0: return im
    r = 26 * sm(k); q = cv2.resize(im, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA); q = cv2.GaussianBlur(q, (0, 0), max(.3, r / 4))
    a = min(1, r / 5); return cv2.addWeighted(cv2.resize(q, (im.shape[1], im.shape[0])), a, im, 1 - a, 0)

class Line:  # одна неоновая строка; tt — секунда произнесения каждой буквы, out — когда начинает гаснуть
    def __init__(s, text, color, cap):
        s.f = ImageFont.truetype(FONT, 200); b = s.f.getbbox('Н'); s.f = ImageFont.truetype(FONT, int(200 * cap / (b[3] - b[1]))); tr = cap * .10; pad = int(cap * 1.6); s.pad = pad
        s.text = text.upper(); x = pad; s.x = []
        for ch in s.text: s.x.append(x); x += s.f.getlength(ch) + tr
        s.x.append(x); W, H = int(x + pad), int(cap + 2 * pad); m = Image.new('L', (W, H)); d = ImageDraw.Draw(m)
        for ch, px in zip(s.text, s.x): d.text((px, pad + cap), ch, font=s.f, fill=255, anchor='ls')
        k = 1.42; m = m.resize((int(W * k), H), Image.LANCZOS); W = m.width; s.x = [v * k for v in s.x]; s.pad = int(pad * k)  # у него Uncage, растянутый вширь
        s.m = np.asarray(m, np.float32) / 255; s.c = np.float32(COL[color][::-1]) / 255; s.cap = cap; s.W, s.H = W, H
    def draw(s, im, t, tt, out, cx, cy, z=1.):  # tt: список (сек) длиной len(text)
        xs = np.array(s.x[:-1]) + np.diff(s.x) / 2; a = np.array([sm((t - q) / .14) for q in tt]); n = len(tt)
        a = a * np.array([1 - sm((t - out - .028 * i) / .16) for i in range(n)])
        if a.max() <= .003: return
        A = np.interp(np.arange(s.W, dtype=np.float32), xs, a).astype(np.float32)[None]; m = s.m * A
        soft = 1 - A; m = m * (1 - soft * .5) + cv2.blur(m, (int(s.cap * .5) | 1, 1)) * soft * .5  # пока буква не разгорелась — смазана
        M = np.float32([[z, 0, cx - s.W / 2 * z], [0, z, cy - s.H / 2 * z]]); x0, y0 = max(0, int(cx - s.W / 2 * z)), max(0, int(cy - s.H / 2 * z)); x1, y1 = min(im.shape[1], int(cx + s.W / 2 * z)), min(im.shape[0], int(cy + s.H / 2 * z))
        M[0, 2] -= x0; M[1, 2] -= y0; m = cv2.warpAffine(m, M, (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR); c = s.cap
        R = im[y0:y1, x0:x1].astype(np.float32) / 255; g1, g2, g3 = (cv2.GaussianBlur(m, (0, 0), c * k)[..., None] for k in (.10, .28, .62))
        R *= 1 - np.clip(g2 * .9 + g3 * .5, 0, .75)                                            # тёмная подложка
        R = 1 - (1 - R) * (1 - np.clip(s.c * (g1 * .75 + g2 * .75 + g3 * .55), 0, 1))         # ореол
        core = s.c * .80 + .20 * (np.float32(1) - 0 * s.c); m = np.clip(m * 1.1, 0, 1)[..., None]; R = R * (1 - m) + core * m
        im[y0:y1, x0:x1] = np.clip(R * 255, 0, 255).astype(np.uint8)
