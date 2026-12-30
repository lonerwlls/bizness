#!/usr/bin/env python3
# Сборщик в стиле канала itsnarezko (22.12, разбор: shorts/viral/itsnarezko_razbor.md).
# python3 make_nz.py spec.json [--still t1,t2,...] — стоп-кадры в <out>_stills.jpg вместо ролика
# spec: src, fps, parts [[a,b],...], words [[слово, цвет, сек_источника],...] (или subs [[текст, цвет, t],...]), zoom [[сек_источника, z],...],
#       pic_h (высота картинки при ширине 1440), eye (где лицо по высоте), sub_y, music, music_from, emoji, end (сек финала), dust, out
import sys, os, json, subprocess, numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import face_track as F
from solid_text import phrase
import meet_look, clean_look
ROOT = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../..')
S = json.load(open(sys.argv[1])); STILL = [float(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 and sys.argv[2] == '--still' else None
src = S['src']; FPS = S.get('fps', 60); W, H = F.probe(src); S.setdefault('look', 'clean'); CL = S['look'] == 'clean'; SC = .75 if CL else 1; OW, OHT = (1080, 1920) if CL else (1440, 2560); PH = int(S.get('pic_h', 1440) * SC) // 2 * 2; PY = S.get('pic_y', (OHT - PH) // 2)
CAP = int(S.get('cap', 100) * SC); S['sub_y'] = S['sub_y'] * SC  # размеры в spec — всегда для ширины 1440; clean (26.12) собирается в 1080×1920 без растягивания
if CL: S['dust'] = 0
if 'melody' not in S and not S.get('drama'): S['melody'] = {'file': 'mixkit_trap.mp3', 'from': 0, 'db': [-19, -7]}; S.pop('music', None)  # НАШ ЗВУК (пользователь 23.12): Trap во всех нарезках, бит вступает на 12,9 с трека
import safe_cut
if S.get('safe', 1): S['parts'] = safe_cut.fix(src, S['parts'])  # ПРАВИЛО 23.12: слова на склейках не обрывать ни в начале, ни в конце
parts = S['parts']; END = S.get('end', 0)  # 22.12: концовку (стоп-кадр, полосы, смайлик) пользователь отменил
JG = S.get('jingle')  # 30.12: фирменный звук в начале {file, from, len, db, lead}: ролик начинается на lead с раньше фразы, звук совпадает с наездом, голос до фразы заглушён
if JG: JG = {'from': .15, 'len': .8, 'db': -13, 'lead': .85, **JG}; JG['lead'] = min(JG['lead'], parts[0][0]); parts[0] = [parts[0][0] - JG['lead'], parts[0][1]]
IZ = S.get('intro', 1.15)  # ПРАВИЛО 22.12: в начале каждой нарезки — плавное приближение к лицу (с 0,1 с за 0,35 с), 0 = выключить
if IZ: S['zoom'] = [[parts[0][0] + .1, IZ]] + [q for q in S.get('zoom', []) if q[0] > parts[0][0] + .6]
sm = lambda x: (lambda c: c * c * (3 - 2 * c))(np.clip(x, 0, 1))
def gs(v, s):
    r = int(3 * s); k = np.exp(-.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum(); return np.convolve(np.pad(v, r, mode='edge'), k, 'valid')
# --- камера: плавно за лицом + наезды
cams = []; starts = []; n0 = 0; BH = None
if S.get('behind'): import behind; BH = behind.Behind(S['behind'], src, parts, FPS, W, H, OW, PH); BC = BH.cams(S.get('z0', 1.0))  # 30.12: субтитры за спиной + плавная камера
cache = S['out'] + '.track.json'; TR = json.load(open(cache)) if os.path.exists(cache) else {}
for i, (a, b) in enumerate(parts):
    if BH: cams.append(BC[i]); starts.append(n0); n0 += len(BC[i][0]); continue
    k = f'{a}-{b}'
    if S.get('cam_at'): TR[k] = [S['cam_at']] * int((b - a) * 30 + 2)  # cam_at [x, y]: стример сидит на месте — камера неподвижна, слежку не считаем (быстро)
    if k not in TR: TR[k] = np.asarray(F.track(src, a, b - a)[0], float).tolist(); json.dump(TR, open(cache, 'w'))
    p = np.array(TR[k], float); n = int(round((b - a) * FPS)); t = np.arange(n) / FPS; tp = np.arange(len(p)) / 30
    kp = [q for q in S.get('path', []) if a - .02 <= q[0] <= b + .02]  # path [[сек источника, x, y]]: камера вручную, когда слежка путает людей
    if kp: p = np.array([[np.interp(a + q_, [q[0] for q in kp], [q[j] for q in kp]) for j in (1, 2)] for q_ in tp])
    cx, cy = (gs(np.interp(t, tp, p[:, j]), S.get('smooth', .45) * FPS) for j in (0, 1))
    z = np.ones(n) * S.get('z0', 1.0); prev = S.get('z0', 1.0)
    for tz, zz in [q for q in S.get('zoom', []) if a <= q[0] < b]:
        e = sm((a + t - tz) / S.get('zoom_t', .5)); z = z + (zz - prev) * e; prev = zz
    for ts, zs in S.get('shots', []):  # смена плана склейкой (23.12): с этой секунды источника камера сразу ближе/дальше
        if a - .02 <= ts < b: z = np.where(a + t >= ts - 1e-6, zs, z)
    e0 = np.array([max([a] + [q[0] for q in S.get('shots', []) if a - .02 <= q[0] <= a + q_ + 1e-6]) for q_ in t]); z = z * (1 + S.get('creep', .003) * (a + t - e0))
     # лёгкий постоянный наезд
    if S.get('live'):  # 30.12 ЖИВАЯ КАМЕРА (просьба: «нет динамики, движения камеры больше»): каждый план плывёт вбок к лицу и чуть ближе/дальше + дыхание руки
        ed = sorted({a} | {q[0] for q in S.get('shots', []) if a - .02 <= q[0] < b}); nx = np.append(ed[1:], b); LV = S['live']
        for j, (u, v_) in enumerate(zip(ed, nx)):
            m = (a + t >= u - 1e-6) & (a + t < v_ - 1e-6); w = (a + t[m] - u) / max(.5, v_ - u); d = 1 if (i + j) % 2 else -1; kk = 1 - (1 - w) ** 1.8
            cx[m] += d * LV.get('slide', 110) * (1 - kk) - d * LV.get('slide', 110) * .25 * kk; z[m] = np.maximum(1.0, z[m] * (1 + LV.get('push', .06) * (w if (i + j) % 3 != 1 else 1 - w)))
        g_ = (n0 / FPS + t) * 2 * np.pi; cx += LV.get('hand', 5) * (np.sin(g_ / 3.1) + .6 * np.sin(g_ / 1.7 + 1)); cy += LV.get('hand', 5) * (np.sin(g_ / 2.6 + 2) + .5 * np.sin(g_ / 1.4))
    cams.append((cx, cy, z)); starts.append(n0); n0 += n
NB = n0; NE = int(END * FPS); N = NB + NE; L = N / FPS
def to_out(ts):
    for (a, b), s in zip(parts, starts):
        if a - .05 <= ts < b: return s / FPS + max(0, ts - a)
def crop(im, cx, cy, z):
    h = H / z; w = h * OW / PH
    if w > W: w = W; h = w * PH / OW
    x = np.clip(cx - w / 2, S.get('xmin', 0), S.get('xmax', W) - w); y = np.clip(cy - S.get('eye', .4) * h, 0, S.get('ymax', H) - h); s = OW / w
    if S.get('ai'): return smooth_ai(im, x, y, w, h)
    return cv2.warpAffine(im, np.float32([[s, 0, -x * s], [0, s, -y * s]]), (OW, PH), flags=cv2.INTER_CUBIC if s >= 1 else cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE)
# --- гладкие лица (22.12): нейросеть убирает шум и мылит кожу, но глаза/брови/волосы остаются резкими
def smooth_ai(im, x, y, w, h):
    import torch
    net = F._esrgan(); iw = int(S.get('ai_w', 540)); ih = int(round(iw * PH / OW)); s = iw / w
    big = cv2.warpAffine(im, np.float32([[2 * s, 0, -x * 2 * s], [0, 2 * s, -y * 2 * s]]), (2 * iw, 2 * ih), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    sm_ = cv2.resize(cv2.bilateralFilter(big, 7, 14, 4), (iw, ih), interpolation=cv2.INTER_AREA)
    with torch.no_grad(): e = net(torch.from_numpy(sm_[..., ::-1].copy()).permute(2, 0, 1)[None].float() / 255)[0].clamp(0, 1).permute(1, 2, 0).numpy()[..., ::-1]
    e = cv2.resize((e * 255).astype(np.uint8), (OW, PH), interpolation=cv2.INTER_AREA)
    yc = cv2.cvtColor(e, cv2.COLOR_BGR2YCrCb); m = ((yc[..., 1] > 136) & (yc[..., 1] < 180) & (yc[..., 2] > 90) & (yc[..., 2] < 130) & (yc[..., 0] > 45)).astype(np.float32)
    g = yc[..., 0].astype(np.float32); d = cv2.GaussianBlur(np.abs(g - cv2.GaussianBlur(g, (0, 0), 5)), (0, 0), 4); m = cv2.GaussianBlur(m, (0, 0), 6) * np.clip(1.6 - d / 5, 0, 1)
    q = cv2.resize(e, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)
    for _ in range(2): q = cv2.bilateralFilter(q, 11, 22, 7)
    q = cv2.resize(q, (OW, PH), interpolation=cv2.INTER_CUBIC); m = (m * S.get('skin', .85))[..., None]
    return np.clip(e * (1 - m) + q * m, 0, 255).astype(np.uint8)
# --- цвет: глубокий чёрный, контраст, мягкое свечение светлого, чёткость, виньетка (мягче, чем у образца)
xs = np.arange(256) / 255.; lut = np.interp(xs, *zip(*S.get('curve', [[0, 0], [.08, .025], [.25, .19], [.5, .52], [.75, .83], [1, 1]]))); LUT = (lut * 255).astype(np.uint8)
yy, xx = np.mgrid[0:PH, 0:OW].astype(np.float32); VG = 1 - S.get('vig', .38) * np.clip(((xx / OW - .5) ** 2 + ((yy / PH - .47) * 1.05) ** 2) * 2.1, 0, 1) ** 1.2; VG = cv2.merge([VG] * 3)
MEET = meet_look.Look(OW, PH, {'tone': 'blue', 'clean': 1, 'skin': .85, **(S.get('meet') or {})}) if S.get('look') == 'meet' else None  # look: meet — картинка как у Meet1x (22.12), склейки через размытие
CLEAN = clean_look.make(S.get('clean')) if CL else None
def grade(im, n=0, fx=.5):
    if CLEAN: return CLEAN(im)
    if MEET: return blur(MEET(im, n / FPS, (fx, S.get('eye', .4) + .03)), n)
    im = cv2.LUT(im, LUT); f = im.astype(np.float32)
    sb = cv2.GaussianBlur(im, (0, 0), 1.6).astype(np.float32); f += (f - sb) * S.get('sharp', .9)
    sml = cv2.resize(im, (OW // 8, PH // 8), interpolation=cv2.INTER_AREA).astype(np.float32); cl = cv2.resize(cv2.GaussianBlur(sml, (0, 0), 5), (OW, PH))
    f += (f - cl) * S.get('clarity', .14)
    gl = cv2.resize(cv2.GaussianBlur(np.maximum(sml - 170, 0), (0, 0), 7), (OW, PH)); f += gl * .35
    g = (f @ np.float32([.114, .587, .299]))[..., None]; f = g + (f - g) * S.get('sat', 1.1)
    if S.get('cool'): k = np.clip((f[..., 0] - f[..., 2]) / 60, 0, 1)[..., None] * S['cool']; f = f * (1 - k) + g * .7 * k  # синий/голубой фон приглушаем
    if S.get('tint'): f += np.float32(S['tint']) * np.clip(1 - np.abs(g - 45) / 60, 0, 1)  # оттенок теней (b,g,r)
    f *= np.float32(S.get('bgr', [1.03, 1.0, .955])); return np.clip(f * VG, 0, 255).astype(np.uint8)
rng = np.random.default_rng(5); DUST = []
for _ in range(int(L * S.get('dust', 4))): DUST.append((int(rng.integers(0, N)), int(rng.integers(2, 6)), int(rng.integers(0, OW)), int(rng.integers(0, PH)), float(rng.uniform(1.2, 3.4)), float(rng.uniform(0, 3.14)), float(rng.uniform(1, 2.6)), float(rng.uniform(.45, .95))))
BYF = {}
for q in DUST:
    for j in range(q[1]): BYF.setdefault(q[0] + j, []).append(q)
def dust(im, n):
    for _, _, x, y, r, an, el, al in BYF.get(n, []):
        k = 12; x0, y0 = min(max(x, k), OW - k - 1), min(max(y, k), PH - k - 1); m = np.zeros((2 * k, 2 * k), np.float32)
        cv2.ellipse(m, (k, k), (max(1, int(r * el)), max(1, int(r))), an * 57, 0, 360, 1., -1, cv2.LINE_AA); m = (cv2.GaussianBlur(m, (0, 0), .7) * al)[..., None]
        R = im[y0 - k:y0 + k, x0 - k:x0 + k]; R[:] = (R * (1 - m) + 250 * m).astype(np.uint8)
    return im
# --- субтитры: 1–2 слова, резко появляются, растут на 15%, резко сменяются
subs = S.get('subs') or []
if not subs:
    g = []
    for w, c, t in S['words']:
        if g and g[-1][3] < 2 and c == g[-1][1] and len(g[-1][0]) + len(w) < 14 and t - g[-1][4] < .45 and not g[-1][0].endswith(('.', '?', '!', ',', '…')) and not any(g[-1][2] < p[0] <= t for p in parts):
            g[-1][0] += ' ' + w; g[-1][3] += 1; g[-1][4] = t
        else: g.append([w, c, t, 1, t])
    subs = [[a.rstrip(',.…'), c, t] for a, c, t, _, _ in g]
SB = []; SBT = []
for i, (tx, c, t) in enumerate(subs):
    s = to_out(t)
    if s is None: continue
    pe = next(starts[j] / FPS + (parts[j][1] - parts[j][0]) for j in range(len(parts)) if parts[j][0] - .05 <= t < parts[j][1])
    nx = to_out(subs[i + 1][2]) if i + 1 < len(subs) else None
    q = np.asarray(phrase(tx, S.get('colors', {'orange': 'pink', 'blue': 'cyan'}).get(c, c), CAP, seed=i + 3), np.float32)
    if q.shape[1] > 1520 * SC: q = cv2.resize(q, None, fx=1520 * SC / q.shape[1], fy=1520 * SC / q.shape[1], interpolation=cv2.INTER_AREA)
    SBT.append((s, min(x for x in (nx, pe, s + 1.1) if x), tx, S.get('colors', {'orange': 'pink', 'blue': 'cyan'}).get(c, c)))
    q[..., :3] *= q[..., 3:] / 255; SB.append((s, min(x for x in (nx, pe, s + 1.1) if x), q[..., [2, 1, 0, 3]], tx))
def wave(q, tx, t, s, e, CAP=CAP):  # как у Meet1x (22.12): буквы загораются слева направо из смаза, потом быстрее гаснут слева направо
    n = len(tx); d = e - s; ti = min(.030 * n, .38 * d); to = min(.018 * n, .24 * d); soft = min(.13, .16 * d); w = q.shape[1]; p = CAP * .9
    u = np.clip((np.arange(w, dtype=np.float32) - p) / max(1, w - 2 * p), 0, 1)
    a = sm((t - s + .03 - ti * u) / soft) * (1 - sm((t - (e - to - soft) - to * u) / soft))
    if a.min() > .995: return q
    a = a.astype(np.float32)[None, :, None]; b = cv2.blur(q, (int(CAP * .55) | 1, 5)); return (q * a + b * (1 - a)) * a
if BH:
    def mk(tx, c, cap): q = np.asarray(phrase(tx, c, cap, seed=len(tx) + 3), np.float32).copy(); q[..., :3] *= q[..., 3:] / 255; return q[..., [2, 1, 0, 3]]
    if S.get('phrases') and S.get('two'): BH.plan_two(S['phrases'], starts, S['font'], S.get('cap_phr', 40), [w[:3] for w in json.load(open(S['two']))])
    elif S.get('phrases'): BH.plan_phr(S['phrases'], starts, S.get('font', ['Unbounded.ttf', {'wght': 800}]), S.get('cap_phr', 32))
    else: BH.plan(SBT, starts, mk)
def sub(im, t):
    if BH: return im
    for s, e, q, tx in SB:
        if s <= t < e - 1e-6:
            if S.get('sub_wave', 1): q = wave(q, tx, t, s, e)
            z = (.94 + .12 * (t - s) / max(.5, e - s)) if S.get('sub_wave', 1) else (.93 + .15 * min(1, (t - s) / .55)); h, w = q.shape[:2]; X = OW / 2; Y = S['sub_y'] - PY; w2, h2 = int(w * z / 2) + 2, int(h * z / 2) + 2
            x0, x1, y0, y1 = max(0, int(X - w2)), min(OW, int(X + w2)), max(0, int(Y - h2)), min(PH, int(Y + h2))
            r = cv2.warpAffine(q, np.float32([[z, 0, X - x0 - w * z / 2], [0, z, Y - y0 - h * z / 2]]), (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR)
            R = im[y0:y1, x0:x1]; R[:] = np.clip(r[..., :3] + R * (1 - r[..., 3:] / 255), 0, 255).astype(np.uint8)
    return im
CUTS = [c for i, c in enumerate(starts) if i and i not in S.get('soft', [])]
def blur(im, n):
    d = min((n - c for c in CUTS), key=abs, default=999) / FPS; return meet_look.blur_cut(im, d)
def flash(im, n):
    if S.get('fade_in') and n < S['fade_in'] * FPS: im = (im * float(sm((n + 1) / (S['fade_in'] * FPS)))).astype(np.uint8)  # проявление из чёрного
    if MEET or CL and not S.get('flash'): return im
    for c in [c for i, c in enumerate(starts) if i and i not in S.get('soft', [])]:
        d = (n - c) / FPS
        if 0 <= d < .4: k = 1. if d < .03 else (1 - (d - .03) / .37) ** 1.6; k *= S.get('flash') or 1; return cv2.addWeighted(im, 1 - k, np.full_like(im, 255), k, 0)
    return im
# --- финал: вертикальное размытие → ч/б стоп-кадр с «разрывом» + смайлик (большой тает, маленький остаётся)
em = cv2.imread(f"{ROOT}/shorts/{S['emoji']}.png", -1).astype(np.float32) if S.get('emoji') else None
def paste(f, z, a, bl=0):
    s = OW * z / em.shape[1]; e = em.copy(); e[..., :3] *= e[..., 3:] / 255
    e = cv2.resize(e, None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC if s > 1 else cv2.INTER_AREA).clip(0, 255); p = int(80 + bl * 2); e = cv2.copyMakeBorder(e, p, p, p, p, cv2.BORDER_CONSTANT)
    if bl > 1: e = cv2.blur(cv2.GaussianBlur(e, (0, 0), bl * .25), (1, int(bl) * 2 + 1))
    gl = cv2.GaussianBlur(e[..., 3], (0, 0), 22)[..., None] / 255 * np.float32([255, 110, 10] if 'blue' in S['emoji'] else [70, 150, 235]) * .4 * a
    h, w = e.shape[:2]; X, Y = OW // 2 - w // 2, S.get('emoji_y', PH // 2) - h // 2; x0, y0, x1, y1 = max(0, X), max(0, Y), min(OW, X + w), min(PH, Y + h)
    q = e[y0 - Y:y1 - Y, x0 - X:x1 - X]; R = f[y0:y1, x0:x1]; R[:] = q[..., :3] * a + R * (1 - q[..., 3:] / 255 * a) + gl[y0 - Y:y1 - Y, x0 - X:x1 - X] * (1 - q[..., 3:] / 255)
def tear(f, k, ys):
    for y in ys:
        d = np.arange(PH, dtype=np.float32) - y; sh = k * np.exp(-np.abs(d) / 10) * np.sign(d); yq = np.arange(max(0, y - 40), max(0, min(PH, y + 40))); r = f[yq].copy()
        for j, q in enumerate(yq): f[q] = np.roll(r[j], int(sh[q]), 0)
    return f
def ending(last, bw, j):
    t = j / FPS; T0 = .2  # до T0 размываем цветной кадр, дальше ч/б проявляется
    if t < T0:
        k = sm(t / T0); f = cv2.blur(last, (int(1 + 60 * k), int(1 + 320 * k))).astype(np.float32); g = cv2.cvtColor(f.astype(np.uint8), cv2.COLOR_BGR2GRAY)[..., None]; f = f * (1 - k * .8) + g * k * .8
    else:
        u = t - T0; k = (1 - sm(u / .3)); f = bw if k < .01 else cv2.blur(bw, (int(1 + 50 * k), int(1 + 260 * k))); z = 1 + .03 * u
        f = cv2.warpAffine(f, cv2.getRotationMatrix2D((OW / 2, PH / 2), 0, z), (OW, PH), borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
        if em is not None:
            a = 1 - sm((u - .1) / .65)
            if a > .01: paste(f, .6, .95 * a, 60 * k)
        v = PH * S.get('tear_v', .42); T = PH + 240  # полосы едут сверху вниз, одна за другой
        ys = [int((o * T + v * u) % T) - 120 for o in (.12, .62)]
        for y in ys:  # сама полоса чуть светлее
            a_, b_ = max(0, y - 34), min(PH, y + 6)
            if b_ > a_: f[a_:b_] += (np.linspace(0, 26, 40)[a_ - y + 34:b_ - y + 34])[:, None, None]
        f = tear(f, 34 + 30 * k, ys)
        a2 = sm((u - .2) / .25)  # маленький смайлик — поверх полос, чтобы они его не ломали
        if em is not None and a2 > 0: paste(f, .23, a2)
    return np.clip(f, 0, 255).astype(np.uint8)
def frame_gen(sel=None, lazy=False):  # lazy — отдаёт задания, чтобы считать кадры в несколько потоков
    n = 0; last = None
    for j_, ((a, b), (cx, cy, z)) in enumerate(zip(parts, cams)):
        c = -1; f = None; it = F._read(src, a, b - a, W, H, FPS)
        for i in range(len(cx)):
            g = next(it, None)
            if g is not None: f = np.asarray(g)
            if sel is None or n in sel or n == NB - 1:
                w_ = min(W, H / z[i] * OW / PH); x_ = np.clip(cx[i] - w_ / 2, S.get('xmin', 0), S.get('xmax', W) - w_)
                def job(f=f, i=i, n=n, j_=j_, fx=(cx[i] - x_) / w_, cx=cx, cy=cy, z=z): im = grade(crop(f, cx[i], cy[i], z[i]), n, fx); im = BH.put(im, j_, i, n / FPS, wave) if BH else im; return n, flash(dust(sub(im.copy(), n / FPS), n), n), im
                if lazy: yield job
                else: q = job(); last = q[2]; yield q[:2]
            n += 1
    if not NE: return
    g = cv2.cvtColor(last, cv2.COLOR_BGR2GRAY).astype(np.float32); g = np.clip((g / 255 - .5) * 1.18 + .53, 0, 1) * 255; bw = np.clip(cv2.merge([g * 1.0, g * .97, g * .99]), 0, 255).astype(np.uint8)
    for j in range(NE):
        if sel is None or NB + j in sel: yield NB + j, dust(ending(last, bw, j), NB + j)
PAN = [cv2.imread(f'{ROOT}/{p}') for p in S.get('panels', [])]  # ТОП-5: шапка со списком над картинкой, своя на каждую секунду выхода panels_at
def pan(n): return max(i for i, t in enumerate(S['panels_at']) if n / FPS >= t - 1e-6)
def full(im, n=0):
    o = np.zeros((OHT, OW, 3), np.uint8); o[PY:PY + PH] = im
    if PAN: p = PAN[pan(n)]; o[:len(p)] = p
    return o
if STILL:
    sel = {int(t * FPS) for t in STILL}; I = [cv2.resize(full(im, n), (480, 853), interpolation=cv2.INTER_AREA) if len(STILL) > 1 else full(im, n) for n, im in frame_gen(sel) if n in sel]
    while len(I) % 6 and len(I) > 6: I.append(I[0] * 0)
    r = min(6, len(I)); cv2.imwrite(S['out'] + '_stills.jpg', np.vstack([np.hstack(I[k:k + r]) for k in range(0, len(I), r)]), [1, 93]); print('L', L, [x[3] for x in SB]); sys.exit()
# --- звук: голос + бит под голосом, в финале дроп и удар баса
SR = 48000
def rd(f, a=0, d=None, af='anull'):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a)] + (['-t', str(d)] if d else []) + ['-i', f, '-af', af, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).copy()
vo = np.zeros((int(L * SR), 2), np.float32)
for (a, b), s in zip(parts, starts):
    x = rd(src, a, b - a, 'highpass=f=70'); k = int(.012 * SR); e = np.linspace(0, 1, k)[:, None]; x[:k] *= e; x[-k:] *= e[::-1]; o = int(s / FPS * SR); m = min(len(x), len(vo) - o); vo[o:o + m] = x[:m]
def rms(x, s=.4): k = int(s * SR); c = np.cumsum(np.pad((x ** 2).mean(1), (k // 2 + 1, k - k // 2 - 1), mode='edge')); return np.sqrt(np.maximum(c[k:] - c[:-k], 0) / k)[:len(x)]
if JG: vo[:int(JG['lead'] * SR)] *= np.clip(1 - (JG['lead'] - np.arange(int(JG['lead'] * SR)) / SR) / .02, 0, 1)[:, None].astype(np.float32)
for a, b in zip(S.get('panels_at', []), S.get('panels_at', [])[1:] + [L]):  # топ-5: моменты из разных эфиров — голос выравниваем по каждому моменту
    q = vo[int(a * SR):int(b * SR)]; z = rms(q); z = np.sqrt((z[z > np.percentile(z, 40)] ** 2).mean()); q *= .16 / max(z, .004)
act = rms(vo); act = np.sqrt((act[act > np.percentile(act, 40)] ** 2).mean()); vo *= .16 / act; te = NB / FPS + .2; tv = np.arange(len(vo)) / SR
if S.get('led'):  # 30.12, ФИШКА КАНАЛА: неоновая подсветка вокруг видео, яркость идёт за голосом (LEDyboi)
    import led; LED = led.Led(S['led'], (OW, OHT), PY, PH, led.level(vo, SR, FPS, N, act_db=.16, hit=JG and .05))
if S.get('music'):
    m0 = S['music_from'] if 'music_from' in S else S['drop'] - te; mu = rd(f"{ROOT}/shorts/music/{S['music']}", max(0, m0), L); mu = np.pad(mu, ((int(max(0, -m0) * SR), len(vo)), (0, 0)))[:len(vo)]
    r = np.maximum(rms(mu, 3.), .01); gain = 10 ** (S.get('music_db', -21) / 20) * .16 / r; gf = .16 * 10 ** (S.get('end_db', 1) / 20) / np.maximum(rms(mu, .6), .02)
    k = np.clip((tv - te) / .02, 0, 1); gg = gain * (1 - k) + np.minimum(gf, 3) * k; gg *= np.clip(tv / .3, 0, 1) * np.clip((L - tv) / .25, 0, 1); vo += mu * gg[:, None]
if S.get('melody'):  # 23.12: ОДНА мелодия, спокойно нарастает от начала до конца — без ударов, вжухов и смены треков
    D = S['melody']; x = rd(f"{ROOT}/shorts/music/{D['file']}", D.get('from', 0), L + .1)[:len(vo)]; x = np.pad(x, ((0, len(vo) - len(x)), (0, 0))); d0, d1 = D.get('db', [-20, -9])
    g = .16 * 10 ** (np.interp(tv, [0, L], [d0, d1]) / 20) / np.maximum(rms(x, D.get('win', 4.)), .004); duck = np.clip(rms(vo, .25) / .16, 0, 1)
    vo += (x * (g * (1 - .25 * duck) * np.clip(tv / .5, 0, 1) * np.clip((L - tv) / .3, 0, 1))[:, None]).astype(np.float32)
if JG:
    x = rd(f"{ROOT}/shorts/music/{JG['file']}", JG['from'], JG['len']); tx = np.arange(len(x)) / SR; x *= (np.clip((JG['len'] - tx) / (JG['len'] * .55), 0, 1) ** 1.5 * .16 * 10 ** (JG['db'] / 20) / max(1e-4, rms(x, .2).max()) * 1.6)[:, None].astype(np.float32); vo[:len(x)] += x
if S.get('drama'):  # звук как у Meet1x (23.12): тихо → удар на склейке → «сердце» и нарастание → тишина → дроп. Времена — секунды источника
    D = S['drama']; o = to_out; rng = np.random.default_rng(2); G = lambda d: .16 * 10 ** (d / 20); mix = np.zeros_like(vo); qs, qd = o(D['silence']), o(D['drop'])
    def trk(name, a0, ln): x = rd(f"{ROOT}/shorts/music/{name}", a0, ln + .2); return x / np.sqrt((x ** 2).mean())
    duck = np.clip(rms(vo, .12) / .16, 0, 1)
    b = trk(D['bed'], D.get('bed_from', 0), qs + .1)[:int((qs + .1) * SR)]; tb = np.arange(len(b)) / SR
    lv = np.interp(tb, [0, qs], D.get('bed_db', [-20, -9])); mix[:len(b)] += (b * (G(lv) * np.clip(tb / .4, 0, 1) * np.clip((qs - tb) / .06, 0, 1) * (1 - .45 * duck[:len(b)]))[:, None])
    def hit(t0, g, f0=44, dec=3.5):
        k = np.arange(int(1.4 * SR)) / SR; h = np.tanh(1.6 * np.sin(2 * np.pi * (f0 * k + 70 * (1 - np.exp(-k * 16)) / 16)) * np.exp(-k * dec)) * g + np.convolve(rng.standard_normal(len(k)), np.ones(40) / 40, 'same') * np.exp(-k * 9) * g * .5
        i = int(t0 * SR); m = min(len(k), len(mix) - i); mix[i:i + m] += h[:m, None]
    for q, g in D.get('hits', []): hit(o(q), g)
    h0 = o(D['heart']); p = D.get('heart_step', .92); c = h0
    while c < qs - .15:  # сердцебиение, к тишине чаще и громче
        k = (c - h0) / max(1e-3, qs - h0); hit(c, .16 + .16 * k, 50, 9); hit(c + .17, .09 + .09 * k, 50, 11) if c + .17 < qs - .1 else None; c += p * (1 - .35 * k)
    i, j = int((qs - D.get('riser', 1.6)) * SR), int(qs * SR); k = np.linspace(0, 1, j - i); nz = np.diff(rng.standard_normal(j - i + 1)); mix[i:j] += (nz * k ** 3 * .035 + np.sin(2 * np.pi * np.cumsum(90 + 260 * k ** 2) / SR) * k ** 2.5 * .05)[:, None]
    mix[int(qs * SR):int(qd * SR)] *= np.minimum(1, np.exp(-np.arange(int(qd * SR) - int(qs * SR)) / SR / .05))[:, None]
    n = len(vo) - int(qd * SR); x = trk(D['drop_track'], D['drop_from'], n / SR)[:n]; tx = np.arange(len(x)) / SR; mix[int(qd * SR):int(qd * SR) + len(x)] += x * (G(D.get('drop_db', -5)) * (1 - .4 * duck[int(qd * SR):int(qd * SR) + len(x)]) * np.clip((n / SR - tx) / .2, 0, 1))[:, None]; hit(qd, .5)
    vo += mix.astype(np.float32)
u = np.maximum(tv - te, 0); boom = np.sin(2 * np.pi * (42 * u + 60 * (1 - np.exp(-u * 14)) / 14)) * np.exp(-u * 3.2) * (tv >= te) * .55; vo += boom[:, None].astype(np.float32)
for c in [c for i, c in enumerate(starts) if i and not S.get('melody') and i not in S.get('soft', [])]:  # тихий «вжух» на вспышке
    q = tv - c / FPS; nz = np.random.default_rng(1).standard_normal(len(tv)); nz = np.convolve(nz, np.ones(12) / 12, 'same'); vo += (nz * np.exp(-np.maximum(q, 0) * 12) * np.exp(np.minimum(q, 0) * 30) * .05)[:, None].astype(np.float32)
wav = S['out'] + '.f32'; vo.astype(np.float32).tofile(wav)
if '--audio' in sys.argv:  # пересобрать только звук готового ролика, картинку не трогать
    o = S['out'] + '.new.mp4'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', S['out'], '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', wav, '-filter_complex',
        f'[1:a]acompressor=threshold=-18dB:ratio=2.5:attack=8:release=160,volume=6dB,alimiter=limit=0.8:level=0,loudnorm=I={S.get("lufs", -11)}:TP=-1:LRA=9,aresample=48000[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', o], check=True)
    os.replace(o, S['out']); os.remove(wav); os.path.exists(cache) and os.remove(cache); print('OK звук', S['out']); sys.exit()
ov = '[0:v]null[p0]' if S.get('led') else f'[0:v]pad={OW}:{OHT}:0:{PY}:black[p0]'; pin = []
for i, f in enumerate(S.get('panels', [])):
    pin += ['-loop', '1', '-r', str(FPS), '-t', str(L + 1), '-i', f'{ROOT}/{f}']; e = S['panels_at'][i + 1] if i + 1 < len(S['panels']) else L + 1; ov += f";[p{i}][{i + 2}:v]overlay=0:0:eof_action=pass:enable='gte(t,{S['panels_at'][i] - .002})*lt(t,{e - .002})'[p{i + 1}]"
P = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{OW}x{OHT if S.get("led") else PH}', '-r', str(FPS), '-i', '-', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', wav, *pin,
    '-filter_complex', ov + f';[p{len(S.get("panels", []))}]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v];[1:a]acompressor=threshold=-18dB:ratio=2.5:attack=8:release=160,volume=6dB,alimiter=limit=0.8:level=0,loudnorm=I={S.get("lufs", -11)}:TP=-1:LRA=9,aresample=48000[a]',
    '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-profile:v', 'high', '-level', '5.2', '-crf', '16', '-maxrate', '22M', '-bufsize', '44M', '-preset', 'medium', '-g', str(2 * FPS), '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
    '-c:a', 'aac', '-b:a', '256k', '-t', str(L), '-movflags', '+faststart', S['out']], stdin=subprocess.PIPE)
from concurrent.futures import ThreadPoolExecutor
from collections import deque
def frames():
    if NE: yield from frame_gen(); return
    cv2.setNumThreads(1); q = deque()
    with ThreadPoolExecutor(4) as ex:
        for j in frame_gen(lazy=True):
            q.append(ex.submit(j))
            if len(q) >= 8: yield q.popleft().result()[:2]
        while q: yield q.popleft().result()[:2]
for n, im in frames():
    P.stdin.write((LED(im, n) if S.get('led') else im).tobytes())
    if n % 300 == 0: print(n, '/', N, flush=True)
P.stdin.close(); assert P.wait() == 0; os.remove(wav); os.path.exists(cache) and os.remove(cache); print('OK', S['out'], round(L, 1))
