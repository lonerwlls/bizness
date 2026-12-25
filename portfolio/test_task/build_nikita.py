#!/usr/bin/env python3
"""Nikita reel builder. usage: build.py preview|final"""
import json, subprocess, sys, os, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

MODE = sys.argv[1] if len(sys.argv) > 1 else 'preview'
D = '/tmp/claude-0/s/232577086031/scratchpad/ya'
FONTS = '/tmp/claude-0/s/232577086031/scratchpad/fonts'
MUSIC = '/tmp/claude-0/s/232577086031/scratchpad/music3/keyframe_audio-inspirational-cinematic-ambient-after-the-storm-133540.mp3'
W, H = (1080, 1920) if MODE == 'preview' else (2160, 3840)
S = W / 1080
FPS = 30
OUT = f'{D}/out_{MODE}'
os.makedirs(OUT, exist_ok=True)

# proxy name -> (original yandex path, offset seconds)
ORIG = {'Si1': ('/никита в терре/IMG_8500.mov', 44), 'Si2': ('/никита в терре/IMG_8500.mov', 115),
        'Si3': ('/никита в терре/IMG_8500.mov', 385), 'Si4': ('/никита в терре/IMG_8500.mov', 515),
        'Si5': ('/никита в терре/IMG_8500.mov', 595), 'Si6': ('/никита в терре/IMG_8500.mov', 650),
        'r1': ('/никита на базе/IMG_8583.mov', 100), 'r2': ('/никита на базе/IMG_8583.mov', 330)}
for n, ext in [('IMG_8501', 'MOV'), ('IMG_8502', 'MOV'), ('IMG_8584', 'mov'), ('IMG_8578', 'MOV'),
               ('IMG_8577', 'MOV'), ('IMG_8575', 'mov'), ('IMG_8574', 'mov'), ('IMG_8568', 'MOV')]:
    folder = 'никита в терре' if n in ('IMG_8501', 'IMG_8502') else 'никита на базе'
    ORIG[n] = (f'/{folder}/{n}.{ext}', 0)
HREF = json.load(open(f'{D}/hrefs.json'))


def proxy(n):
    for p in (f'{D}/px/{n}.mp4', f'{D}/seg/{n}.mp4', f'{D}/px/S{n}.mp4'):
        if os.path.exists(p):
            return p
    raise FileNotFoundError(n)


def wtname(n):
    return n


# ---------------- EDL ----------------
# piece: (src, a, b). video: list of (dur|None, src|'sync', t, z0, z1, cx, cy)
# subs: list of chunk strings; *x* = yellow, _x_ = serif italic
L = []
def line(pieces, video, subs, gap=0.10, gfx=None, music_only=0.0):
    L.append(dict(pieces=pieces, video=video, subs=subs, gap=gap, gfx=gfx or [], mo=music_only))

line([('IMG_8584', 51.86, 57.0)],
     [(None, 'sync', 0, 1.0, 1.14, .55, .45)],
     ['Человек решил', 'убрать *долг*', '*60 миллионов*,', 'в итоге набрал', 'ещё на *60 млн*', '_техники_'], gfx=['hook'])
line([('IMG_8584', 60.45, 61.06), ('IMG_8584', 61.80, 63.36)],
     [(None, 'IMG_8577', 78.6, 1.08, 1.0, .5, .5)],
     ['Долг остался,', 'а увеличилось', 'количество *техники*'])
line([('Si1', 6.95, 10.80)],
     [(1.9, 'sync', 0, 1.0, 1.06, .5, .45), (None, 'IMG_8575', 8.2, 1.0, 1.1, .5, .5)],
     ['Мне *42 года*,', 'зовут меня *Никита*,', 'занимаюсь арендой', '*спецтехники*'], gfx=['name'])
line([('Si1', 11.62, 12.56), ('Si1', 13.86, 16.05)],
     [(None, 'r1', 4.0, 1.0, 1.06, .5, .5)],
     ['У меня собственный', '_парк_,', 'который', '*стремительно растёт*'])
line([('Si1', 26.75, 33.45)],
     [(None, 'sync', 0, 1.12, 1.22, .55, .42)],
     ['Я пришёл', 'с большими *долгами*,', 'порядка ближе', 'к *70 миллионам*', 'рублей'], gfx=['debt'], gap=0.2)
line([('IMG_8502', 8.95, 10.82)],
     [(None, 'sync', 0, 1.25, 1.3, .55, .4)],
     ['С самого начала', 'у меня пипец', '_давил_ этот *долг*'], gap=0.25)
line([('IMG_8501', 173.22, 177.05), ('IMG_8501', 177.08, 178.76), ('IMG_8501', 179.70, 180.12), ('IMG_8501', 180.28, 181.62)],
     [(None, 'sync', 0, 1.05, 1.12, .55, .42)],
     ['Я сидел на стуле', 'в *производстве*,', 'сидел на стуле', 'в *офисе*.', 'Ещё стул', '*маркетинга*,', '*продаж*.', 'Все эти стулья —', '_все мои_'], gfx=['chairs'], gap=0.2)
line([('Si2', 21.88, 25.32), ('Si2', 27.66, 29.95), ('Si2', 30.74, 32.80)],
     [(3.5, 'sync', 0, 1.15, 1.2, .55, .42), (None, 'IMG_8578', 33.5, 1.0, 1.08, .5, .5)],
     ['У меня не хватает', '*дисциплины*,', 'выдержки,', 'планирования', 'Мне нужен был', '*наставник*,', 'который будет держать', 'в _ежовых рукавицах_'])
line([('Si5', 15.32, 19.08)],
     [(None, 'sync', 0, 1.22, 1.28, .55, .42)],
     ['Он *требовал*', 'с меня:', 'давай ДДС-ку,', '_давай показывай!_'])
line([('Si4', 30.28, 35.12)],
     [(None, 'sync', 0, 1.0, 1.08, .5, .45)],
     ['С точностью', 'до *10 рублей*', 'могу сказать,', 'сколько _заработано_,', 'сколько _потрачено_'])
line([('Si3', 12.22, 14.30), ('Si3', 36.10, 37.30), ('Si3', 37.98, 39.26)],
     [(2.1, 'sync', 0, 1.12, 1.18, .55, .42), (None, 'IMG_8578', 52.0, 1.0, 1.08, .5, .5)],
     ['Мне нужно было', 'найти *заместителя*', 'Но вот нашли,', 'и он меня', 'реально *разгрузил*'])
line([('Si6', 13.05, 15.30), ('Si6', 16.55, 19.16), ('Si6', 22.95, 26.26)],
     [(4.9, 'sync', 0, 1.0, 1.1, .5, .45), (1.7, 'r2', 48.5, 1.05, 1.0, .5, .5), (None, 'IMG_8578', 6.0, 1.0, 1.06, .5, .5)],
     ['Когда пришёл', 'к *Рустаму*,', 'у меня было', '*6–8 единиц*', 'Сегодня купили', '*17-ю*', 'в понедельник', 'забираем *18*'], gfx=['units'], gap=0.15)
line([], [(None, 'r2', 51.0, 1.0, 1.08, .5, .55)], [], gap=0.0, music_only=1.9)
line([('IMG_8578', 121.62, 124.30), ('IMG_8578', 125.50, 126.52)],
     [(None, 'sync', 0, 1.05, 1.15, .45, .45)],
     ['Задача собственника —', 'не только уметь', 'заводить *технику*,', 'но и уметь', 'заводить *людей*'], gap=0.25)
line([('IMG_8584', 179.45, 183.15), ('IMG_8584', 183.17, 186.30), ('IMG_8584', 189.86, 190.92)],
     [(5.25, 'sync', 0, 1.0, 1.1, .5, .5), (None, 'IMG_8584', 184.6, 1.0, 1.12, .5, .4, 0.5)],
     ['На шапку зимнюю', 'денег *не хватило*', 'пришлось у жены забрать', 'Зато купил себе', '*8 единиц* техники', '_Шапка — не главное_'], gap=0.0)
TAIL = 1.6

# ------------- timeline -------------
t = 0.0
for ln in L:
    ln['t0'] = t
    segs = []
    for (src, a, b) in ln['pieces']:
        segs.append((t, src, a, b)); t += b - a
    ln['segs'] = segs
    t += ln['mo']
    ln['t1'] = t
    t += ln['gap']
    ln['t2'] = t
L[-1]['t2'] += TAIL
TOTAL = L[-1]['t2']
print('TOTAL', round(TOTAL, 2))

# ------------- shots -------------
shots = []  # (tl0, dur, src, srct, z0, z1, cx, cy)
for ln in L:
    u = ln['t0']; end = ln['t2']
    for k, vv in enumerate(ln['video']):
        dur, src, st, z0, z1, cx, cy = vv[:7]; sp = vv[7] if len(vv) > 7 else 1.0
        u1 = end if dur is None else min(end, u + dur)
        if src == 'sync':
            # split at piece boundaries
            pieces = ln['segs']
            for i, (pt, psrc, a, b) in enumerate(pieces):
                p0 = pt; p1 = pt + (b - a)
                if i == len(pieces) - 1: p1 = max(p1, end)
                s0, s1 = max(u, p0), min(u1, p1)
                if s1 - s0 < 0.02: continue
                zz = 0.08 if i % 2 else 0.0  # alternate punch on jump cuts
                shots.append((s0, s1 - s0, psrc, a + (s0 - p0), z0 + zz, z1 + zz, cx, cy, 1.0))
        else:
            shots.append((u, u1 - u, src, st, z0, z1, cx, cy, sp))
        u = u1
        if u >= end - 1e-6: break
# frame-accurate durations
fr = [round(s[0] * FPS) for s in shots] + [round(TOTAL * FPS)]
GRADE = ("eq=contrast=1.06:saturation=1.07:gamma=0.98,"
         "curves=all='0/0.03 0.25/0.22 0.5/0.5 0.75/0.78 1/0.97',"
         "colorbalance=rs=-0.02:gs=-0.005:bs=0.03:rh=0.015:bh=-0.015")


def shot_cmd(i, s):
    tl0, dur, src, st, z0, z1, cx, cy, sp = s
    n = fr[i + 1] - fr[i]
    d = n / FPS
    if MODE == 'preview':
        inp = proxy(src); ss = st
    else:
        p, off = ORIG[src]; inp = HREF[p]; ss = st + off
    zexpr = f"({z0}+({z1}-{z0})*min(t/{d:.3f}\\,1))"
    vf = ((f"setpts=PTS/{sp}," if sp != 1.0 else '') + f"fps={FPS},scale=w='trunc({W}*{zexpr}/2)*2':h='trunc({H}*{zexpr}/2)*2':eval=frame:flags=lanczos,"
          f"crop={W}:{H}:'(iw-{W})*{cx}':'(ih-{H})*{cy}',{GRADE},format=yuv420p")
    out = f'{OUT}/s{i:03d}.mp4'
    cmd = ['ffmpeg', '-v', 'error', '-y']
    if MODE == 'final': cmd += ['-user_agent', 'Mozilla/5.0', '-reconnect', '1']
    cmd += ['-ss', f'{ss:.3f}', '-i', inp, '-frames:v', str(n), '-an', '-vf', vf,
            '-c:v', 'libx264', '-preset', 'veryfast' if MODE == 'preview' else 'medium',
            '-crf', '18' if MODE == 'preview' else '12', out]
    return cmd, out


def render_shots():
    from concurrent.futures import ThreadPoolExecutor
    jobs = [shot_cmd(i, s) for i, s in enumerate(shots)]
    def run(j):
        cmd, out = j
        if os.path.exists(out) and os.path.getsize(out) > 1000 and MODE == 'final': return out
        subprocess.run(cmd, check=True); return out
    with ThreadPoolExecutor(4 if MODE == 'preview' else 3) as ex:
        outs = list(ex.map(run, jobs))
    with open(f'{OUT}/list.txt', 'w') as f:
        for o in outs: f.write(f"file '{o}'\n")
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{OUT}/list.txt',
                    '-c', 'copy', f'{OUT}/base.mp4'], check=True)


# ------------- audio -------------
SR = 48000
def load_audio(src, a, b):
    cmd = ['ffmpeg', '-v', 'error', '-ss', f'{a:.3f}', '-t', f'{b - a:.3f}', '-i', proxy(src),
           '-af', 'highpass=f=90,afftdn=nr=8:nf=-40', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).copy()


def build_audio():
    n = int(TOTAL * SR) + SR
    voice = np.zeros(n, np.float32); vmask = np.zeros(n, np.float32)
    for ln in L:
        for (tl, src, a, b) in ln['segs']:
            x = load_audio(src, a, b)
            # per-piece loudness match to -20 dBFS rms
            r = np.sqrt(np.mean(x ** 2) + 1e-9); x *= min(8.0, 0.1 / r)
            f = int(0.015 * SR); ramp = np.linspace(0, 1, f)
            x[:f] *= ramp; x[-f:] *= ramp[::-1]
            i0 = int(tl * SR); voice[i0:i0 + len(x)] += x; vmask[i0:i0 + len(x)] = 1
    # music
    mus = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', '14', '-i', MUSIC, '-f', 'f32le', '-ac', '2',
                        '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).reshape(-1, 2).copy()
    mus = mus[:n] if len(mus) >= n else np.pad(mus, ((0, n - len(mus)), (0, 0)))
    # duck: smooth mask
    k = int(0.35 * SR); ker = np.ones(k) / k
    sm = np.convolve(vmask, ker, mode='same')
    sm = np.clip(sm * 1.5, 0, 1)
    g = 10 ** ((-19 * sm + -9 * (1 - sm)) / 20)
    fade = np.ones(n); fi = int(TOTAL * SR); fl = int(2.2 * SR)
    fade[fi - fl:fi] = np.linspace(1, 0, fl); fade[fi:] = 0
    fade[:int(0.3 * SR)] = np.linspace(0, 1, int(0.3 * SR))
    mus *= (g * fade)[:, None] * 0.55
    mix = mus + voice[:, None]
    mix = mix[:int(TOTAL * SR)]
    mix.astype(np.float32).tofile(f'{OUT}/mix.f32')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', f'{OUT}/mix.f32',
                    '-af', 'acompressor=threshold=-18dB:ratio=3:attack=5:release=120,loudnorm=I=-14:TP=-1.2:LRA=9',
                    '-ar', str(SR), f'{OUT}/mix.wav'], check=True)


# ------------- graphics -------------
def F(name, size):
    p = {'b': f'{FONTS}/Montserrat%5Bwght%5D.ttf', 'i': f'{FONTS}/PlayfairDisplay-Italic%5Bwght%5D.ttf'}[name]
    f = ImageFont.truetype(p, int(size * S))
    try:
        f.set_variation_by_name({'b': 'ExtraBold', 'i': 'SemiBold Italic'}[name])
    except Exception: pass
    return f

YEL = (255, 211, 64, 255); WHT = (255, 255, 255, 255)


def parse(chunk):
    out = []; cur = ''; mode = 'n'
    i = 0
    while i < len(chunk):
        c = chunk[i]
        if c in '*_':
            if cur: out.append((cur, mode)); cur = ''
            m = 'y' if c == '*' else 'i'
            mode = 'n' if mode == m else m
        else: cur += c
        i += 1
    if cur: out.append((cur, mode))
    return out


def text_img(chunk, size=64):
    parts = parse(chunk)
    fb = F('b', size); fi = F('i', size * 1.12)
    widths = []
    for txt, m in parts:
        f = fi if m == 'i' else fb
        widths.append(f.getlength(txt.upper() if m != 'i' else txt))
    w = int(sum(widths) + 40 * S); h = int(size * S * 1.9)
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); dr = ImageDraw.Draw(im)
    x = 20 * S
    for (txt, m), wd in zip(parts, widths):
        f = fi if m == 'i' else fb
        col = YEL if m == 'y' else WHT
        s = txt.upper() if m != 'i' else txt
        y = h * 0.18 if m != 'i' else h * 0.08
        dr.text((x, y), s, font=f, fill=col)
        x += wd
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0))
    a = im.split()[3].filter(ImageFilter.GaussianBlur(6 * S))
    sh.putalpha(a.point(lambda v: min(255, int(v * 1.6))))
    blk = Image.new('RGBA', im.size, (0, 0, 0, 0)); blk.paste((0, 0, 0, 170), mask=sh.split()[3])
    out = Image.alpha_composite(blk, im)
    return out


def word_times():
    """subtitle chunks -> (t0,t1,chunk) on timeline"""
    res = []
    for ln in L:
        if not ln['subs']: continue
        words = []
        for (tl, src, a, b) in ln['segs']:
            for s in json.load(open(f'{D}/wt/{wtname(src)}.json')):
                for wa, wb, w in s['w']:
                    if wa >= a - 0.05 and wa < b - 0.05:
                        words.append((tl + max(0, wa - a), w.strip().lower()))
        words.sort()
        # distribute chunks over words proportional to their word counts
        nw = [len(parse_plain(c).split()) for c in ln['subs']]
        tot = sum(nw); idx = 0
        starts = []
        for c, k in zip(ln['subs'], nw):
            j = min(len(words) - 1, int(round(idx * len(words) / tot)))
            starts.append(words[j][0] if words else ln['t0'])
            idx += k
        starts[0] = max(ln['t0'], starts[0] - 0.05)
        for i, c in enumerate(ln['subs']):
            t1 = starts[i + 1] if i + 1 < len(starts) else ln['t1'] + 0.1
            res.append((starts[i], t1, c))
    return res


def parse_plain(c):
    return c.replace('*', '').replace('_', '')


SUBS = None


def ease(x):
    x = max(0.0, min(1.0, x)); return 1 - (1 - x) ** 3


def paste_center(canvas, im, cx, cy, scale=1.0, alpha=1.0):
    if scale != 1.0:
        im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.BICUBIC)
    if alpha < 1.0:
        a = im.split()[3].point(lambda v: int(v * alpha)); im = im.copy(); im.putalpha(a)
    canvas.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))


CACHE = {}
def timg(key, fn):
    if key not in CACHE: CACHE[key] = fn()
    return CACHE[key]


def big_img(lines):
    """lines: list of (text, font, size, color)"""
    ims = []
    for txt, fnt, size, col in lines:
        f = F(fnt, size)
        w = int(f.getlength(txt) + 40 * S); h = int(size * S * 1.35)
        im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        ImageDraw.Draw(im).text((20 * S, size * S * 0.05), txt, font=f, fill=col)
        ims.append(im)
    w = max(i.width for i in ims); h = sum(i.height for i in ims)
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0)); y = 0
    for im in ims:
        out.alpha_composite(im, ((w - im.width) // 2, y)); y += im.height
    sh = out.split()[3].filter(ImageFilter.GaussianBlur(10 * S))
    blk = Image.new('RGBA', out.size, (0, 0, 0, 0)); blk.paste((0, 0, 0, 190), mask=sh)
    return Image.alpha_composite(blk, out)


GRAD=None
def gfx_frame(t):
    global GRAD
    if GRAD is None:
        a=np.zeros((H,W),np.uint8); h=int(H*0.42); a[:h]=(np.linspace(150,0,h)[:,None]).astype(np.uint8)
        b=np.zeros((H,W),np.uint8); h2=int(H*0.45); b[H-h2:]=(np.linspace(0,120,h2)[:,None]).astype(np.uint8)
        GRAD=(Image.fromarray(np.dstack([np.zeros((H,W,3),np.uint8),a]),'RGBA'),Image.fromarray(np.dstack([np.zeros((H,W,3),np.uint8),b]),'RGBA'))
    c = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    c.alpha_composite(GRAD[1])
    if any(g in ('hook','debt','units','chairs','name') and ln['t0']<=t<ln['t2'] for ln in L for g in ln['gfx']): c.alpha_composite(GRAD[0])
    # subtitles
    for (a, b, ch) in SUBS:
        if a <= t < b:
            im = timg(('sub', ch), lambda: text_img(ch, 74))
            p = ease((t - a) / 0.12)
            paste_center(c, im, W / 2, H * 0.70, 0.86 + 0.14 * p, min(1, p * 1.5))
    for ln in L:
        for g in ln['gfx']:
            lt = t - ln['t0']; dur = ln['t2'] - ln['t0']
            if not (0 <= lt < dur): continue
            if g == 'hook':
                im = timg('hook', lambda: big_img([('Хотел закрыть долги,', 'i', 92, WHT),
                                                  ('А КУПИЛ', 'b', 150, YEL), ('+8 ЕДИНИЦ ТЕХНИКИ', 'b', 78, WHT)]))
                p = ease(lt / 0.25)
                paste_center(c, im, W / 2, H * 0.20, 0.9 + 0.1 * p, min(1, p * 1.4))
            if g == 'name' and lt < 3.2:
                im = timg('name', lambda: big_img([('Никита', 'i', 76, WHT), ('АРЕНДА СПЕЦТЕХНИКИ', 'b', 40, YEL)]))
                p = ease(lt / 0.3) * (1 - ease((lt - 2.8) / 0.4))
                paste_center(c, im, W / 2, H * 0.22, 1.0, p)
            if g == 'debt':
                # counter appears at '70'
                t70 = 4.6
                if lt > t70 - 0.2:
                    k = ease((lt - (t70 - 0.2)) / 1.2)
                    val = int(70_000_000 * k)
                    s = f"{val:,}".replace(',', ' ') + ' ₽'
                    im = big_img([('долг', 'i', 90, WHT), (s, 'b', 118, YEL)])
                    paste_center(c, im, W / 2, H * 0.24, 1.0, min(1, (lt - t70 + 0.2) * 4))
            if g == 'chairs':
                labels = [('ПРОИЗВОДСТВО', 0.4), ('ОФИС', 2.3), ('МАРКЕТИНГ', 4.4), ('ПРОДАЖИ', 5.4)]
                y = H * 0.12
                for lab, at in labels:
                    if lt >= at:
                        im = timg(('chip', lab), lambda lab=lab: chip(lab))
                        p = ease((lt - at) / 0.2)
                        paste_center(c, im, W / 2 + (1 - p) * 80 * S, y + im.height / 2, 1.0, p)
                    y += 120 * S
            if g == 'units':
                if lt >= 2.6 and lt < 4.9:
                    im = timg('u8', lambda: big_img([('8', 'b', 260, YEL), ('единиц техники', 'i', 64, WHT)]))
                    paste_center(c, im, W / 2, H * 0.24, 1.0, ease((lt - 2.6) / 0.2))
                if lt >= 4.9:
                    k = ease((lt - 4.9) / 2.6)
                    v = 8 + int(round(10 * k))
                    im = big_img([(str(v), 'b', 260, YEL), ('единиц техники', 'i', 64, WHT)])
                    paste_center(c, im, W / 2, H * 0.24, 1.0 + 0.06 * (v == 18), 1.0)
    return c


def chip(lab):
    f = F('b', 54)
    w = int(f.getlength(lab) + 70 * S); h = int(100 * S)
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); dr = ImageDraw.Draw(im)
    dr.rounded_rectangle([0, 0, w - 1, h - 1], radius=int(22 * S), fill=(20, 20, 20, 200), outline=YEL, width=int(4 * S))
    dr.text((35 * S, 18 * S), lab, font=f, fill=WHT)
    return im


def final_mux():
    nfr = round(TOTAL * FPS)
    enc = (['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20'] if MODE == 'preview' else
           ['-c:v', 'libx265', '-preset', 'medium', '-crf', '18', '-x265-params', 'vbv-maxrate=45000:vbv-bufsize=90000', '-tag:v', 'hvc1'])
    cmd = ['ffmpeg', '-v', 'error', '-y', '-i', f'{OUT}/base.mp4',
           '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
           '-i', f'{OUT}/mix.wav',
           '-filter_complex', f"[0:v][1:v]overlay=0:0:format=auto,vignette=angle=0.45,noise=alls=3:allf=t,"
                              f"fade=t=out:st={TOTAL - 0.6:.2f}:d=0.6,format=yuv420p[v]",
           '-map', '[v]', '-map', '2:a', '-frames:v', str(nfr)] + enc + \
          ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
           '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', f'{OUT}/nikita_{MODE}.mp4']
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for k in range(nfr):
        p.stdin.write(gfx_frame(k / FPS).tobytes())
    p.stdin.close(); p.wait()


if __name__ == '__main__':
    SUBS = word_times()
    json.dump([(round(a, 2), round(b, 2), c) for a, b, c in SUBS], open(f'{OUT}/subs.json', 'w'), ensure_ascii=False, indent=0)
    steps = sys.argv[2].split(',') if len(sys.argv) > 2 else ['shots', 'audio', 'mux']
    if 'shots' in steps: render_shots(); print('shots ok', len(shots))
    if 'audio' in steps: build_audio(); print('audio ok')
    if 'mux' in steps: final_mux(); print('done')
