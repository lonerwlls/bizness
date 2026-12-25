#!/usr/bin/env python3
"""Nikita reel builder. usage: build.py preview|final"""
import json, subprocess, sys, os, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

MODE = sys.argv[1] if len(sys.argv) > 1 else 'preview'
D = '/tmp/claude-0/s/232577086031/scratchpad/ya'
FONTS = '/tmp/claude-0/s/232577086031/scratchpad/fonts'
MUSIC1 = '/tmp/claude-0/s/232577086031/scratchpad/music3/Unsolved-Investigation-isaiah658.ogg'
MUSIC = '/tmp/claude-0/s/232577086031/scratchpad/music3/keyframe_audio-inspirational-cinematic-ambient-after-the-storm-133540.mp3'
W, H = (1080, 1920) if MODE == 'preview' else (2160, 3840)
S = W / 1080
FPS = 30
OUT = f'{D}/doc_{MODE}'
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
     [(None, 'sync', 0, 1.0, 1.06, .55, .45)],
     ['Человек решил убрать долг *60 миллионов*,', 'в итоге набрал ещё на *60 миллионов* техники'], gfx=['hook'])
line([('IMG_8584', 60.45, 61.06), ('IMG_8584', 61.80, 63.36)],
     [(None, 'IMG_8577', 78.6, 1.04, 1.0, .5, .5)],
     ['Долг остался, а увеличилось количество техники'], gfx=['hook2'])
line([('Si1', 6.95, 10.80)],
     [(2.2, 'sync', 0, 1.0, 1.03, .5, .45), (None, 'IMG_8575', 8.2, 1.0, 1.04, .5, .5)],
     ['Мне 42 года, зовут меня Никита,', 'занимаюсь арендой спецтехники'], gfx=['name'])
line([('Si1', 26.75, 33.45)],
     [(None, 'sync', 0, 1.08, 1.12, .55, .42)],
     ['Я пришёл с большими долгами —', 'порядка *70 миллионов* рублей'], gfx=['chapA', 'debt'], gap=0.2)
line([('IMG_8502', 8.95, 10.82)],
     [(None, 'sync', 0, 1.15, 1.18, .55, .4)],
     ['С самого начала у меня пипец давил этот долг'], gap=0.2)
line([('IMG_8501', 173.22, 177.05), ('IMG_8501', 180.28, 181.62)],
     [(None, 'sync', 0, 1.03, 1.07, .55, .42)],
     ['Я сидел на стуле в производстве,', 'сидел на стуле в офисе.', 'Все эти стулья — все мои'], gfx=['chairs'], gap=0.2)
line([('Si2', 21.88, 23.26), ('Si2', 27.66, 29.95), ('Si2', 30.74, 32.80)],
     [(1.45, 'sync', 0, 1.1, 1.12, .55, .42), (None, 'IMG_8578', 33.5, 1.0, 1.05, .5, .5)],
     ['У меня не хватает дисциплины.', 'Мне нужен был наставник,', 'который будет держать в ежовых рукавицах'])
line([('Si5', 15.32, 19.08)],
     [(None, 'sync', 0, 1.12, 1.15, .55, .42)],
     ['Он требовал с меня:', 'давай ДДС-ку, давай показывай'], gfx=['chapB', 'dds'])
line([('Si4', 30.28, 35.12)],
     [(None, 'sync', 0, 1.0, 1.04, .5, .45)],
     ['С точностью до *10 рублей* могу сказать,', 'сколько заработано, сколько потрачено'])
line([('Si3', 12.22, 14.30), ('Si3', 36.10, 37.30), ('Si3', 37.98, 39.26)],
     [(2.1, 'sync', 0, 1.08, 1.1, .55, .42), (None, 'IMG_8578', 52.0, 1.0, 1.05, .5, .5)],
     ['Мне нужно было найти заместителя.', 'Но вот нашли —', 'и он меня реально разгрузил'], gfx=['zam'])
line([('Si6', 13.05, 15.30), ('Si6', 16.55, 19.16), ('Si6', 22.95, 26.26)],
     [(4.9, 'sync', 0, 1.0, 1.05, .5, .45), (1.7, 'r2', 48.5, 1.03, 1.0, .5, .5), (None, 'IMG_8578', 6.0, 1.0, 1.04, .5, .5)],
     ['Когда пришёл к Рустаму,', 'у меня было *6–8* единиц.', 'Сегодня купили *17-ю*,', 'в понедельник забираем *18*'], gfx=['chapC', 'units'], gap=0.15)
line([('IMG_8578', 121.62, 124.30), ('IMG_8578', 125.50, 126.52)],
     [(None, 'sync', 0, 1.03, 1.08, .45, .45)],
     ['Задача собственника —', 'не только уметь заводить технику,', 'но и уметь заводить людей'], gap=0.35)
line([], [(None, 'black', 0, 1, 1, .5, .5)], [], gap=0.0, music_only=3.0, gfx=['end'])
TAIL = 0.0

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
XF = L[7]['t0'] - 1.0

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
                zz = 0.06 if i % 2 else 0.0  # alternate punch on jump cuts
                shots.append((s0, s1 - s0, psrc, a + (s0 - p0), z0 + zz, z1 + zz, cx, cy, 1.0))
        else:
            shots.append((u, u1 - u, src, st, z0, z1, cx, cy, sp))
        u = u1
        if u >= end - 1e-6: break
# frame-accurate durations
fr = [round(s[0] * FPS) for s in shots] + [round(TOTAL * FPS)]
GRADE = ("eq=contrast=1.04:saturation=0.86:gamma=1.0,"
         "curves=all='0/0.02 0.5/0.5 1/0.98'")


def shot_cmd(i, s):
    tl0, dur, src, st, z0, z1, cx, cy, sp = s
    n = fr[i + 1] - fr[i]
    d = n / FPS
    if src == 'black':
        out = f'{OUT}/s{i:03d}.mp4'
        return ['ffmpeg','-v','error','-y','-f','lavfi','-i',f'color=c=black:s={W}x{H}:r={FPS}','-frames:v',str(n),'-c:v','libx264','-pix_fmt','yuv420p',out], out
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
    def ld(f, ss):
        return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(ss), '-i', f, '-f', 'f32le', '-ac', '2',
                        '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).reshape(-1, 2).copy()
    m1 = ld(MUSIC1, 0) * 1.9; m2 = ld(MUSIC, 52)
    xa = int(XF * SR); xl = int(2.5 * SR)
    mus = np.zeros((n, 2), np.float32)
    k1 = min(len(m1), xa + xl); mus[:k1] += m1[:k1]
    if k1 > xa: mus[xa:k1] *= np.linspace(1, 0, k1 - xa)[:, None]
    k2 = min(len(m2), n - xa); seg = m2[:k2].copy(); seg[:xl] *= np.linspace(0, 1, min(xl, k2))[:, None]
    mus[xa:xa + k2] += seg
    mus = mus[:n] if len(mus) >= n else np.pad(mus, ((0, n - len(mus)), (0, 0)))
    # duck: smooth mask
    k = int(0.35 * SR); ker = np.ones(k) / k
    sm = np.convolve(vmask, ker, mode='same')
    sm = np.clip(sm * 1.5, 0, 1)
    g = 10 ** ((-21 * sm + -12 * (1 - sm)) / 20)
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
def F(name, size, var=None):
    p = {'b': 'Montserrat%5Bwght%5D.ttf', 'i': 'PlayfairDisplay-Italic%5Bwght%5D.ttf', 'in': 'Inter%5Bopsz,wght%5D.ttf',
         'os': 'Oswald%5Bwght%5D.ttf', 'ub': 'Unbounded%5Bwght%5D.ttf'}[name]
    f = ImageFont.truetype(f'{FONTS}/{p}', int(size * S))
    if var:
        try: f.set_variation_by_name(var)
        except Exception: pass
    return f

ORA = (255, 107, 26, 255); WHT = (255, 255, 255, 255); GRY = (190, 190, 190, 255); YEL = ORA


def parse(chunk):
    out = []; cur = ''; mode = 'n'
    for c in chunk:
        if c == '*':
            if cur: out.append((cur, mode)); cur = ''
            mode = 'n' if mode == 'y' else 'y'
        else: cur += c
    if cur: out.append((cur, mode))
    return out


def shadowed(im, blur=6, op=1.5, a=170):
    sh = im.split()[3].filter(ImageFilter.GaussianBlur(blur * S)).point(lambda v: min(255, int(v * op)))
    blk = Image.new('RGBA', im.size, (0, 0, 0, 0)); blk.paste((0, 0, 0, a), mask=sh)
    return Image.alpha_composite(blk, im)


def text_img(chunk, size=44):
    parts = parse(chunk)
    f = F('in', size, 'Medium')
    w = int(sum(f.getlength(t) for t, m in parts) + 40 * S); h = int(size * S * 1.45)
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); dr = ImageDraw.Draw(im); x = 20 * S
    for t, m in parts:
        dr.text((x, size * S * 0.12), t, font=f, fill=ORA if m == 'y' else WHT); x += f.getlength(t)
    return shadowed(im, 5, 1.6, 200)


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


def put(canvas, im, x, y, alpha=1.0, anchor='c'):
    if alpha <= 0: return
    if alpha < 1.0:
        a = im.split()[3].point(lambda v: int(v * alpha)); im = im.copy(); im.putalpha(a)
    if anchor == 'c': x -= im.width / 2
    canvas.alpha_composite(im, (int(x), int(y)))


CACHE = {}
def timg(key, fn):
    if key not in CACHE: CACHE[key] = fn()
    return CACHE[key]


def block(rows, bar=True, pad=0):
    """rows: list of (text, fontname, size, var, color). left aligned block with orange bar."""
    fs = [(t, F(fn, sz, var), col, sz) for t, fn, sz, var, col in rows]
    w = int(max(f.getlength(t) for t, f, c, sz in fs) + 70 * S); h = int(sum(sz * S * 1.28 for *_, sz in fs) + 10 * S)
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); dr = ImageDraw.Draw(im); y = 4 * S
    for t, f, c, sz in fs:
        dr.text((30 * S, y), t, font=f, fill=c); y += sz * S * 1.28
    if bar: dr.rectangle([0, 6 * S, 7 * S, h - 8 * S], fill=ORA)
    return shadowed(im, 8, 1.4, 150)


def chapter(lbl):
    f = F('in', 30, 'SemiBold')
    w = int(f.getlength(lbl) + 60 * S); h = int(56 * S)
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); dr = ImageDraw.Draw(im)
    dr.rectangle([0, 0, w, h], fill=(0, 0, 0, 150))
    dr.rectangle([0, 0, 6 * S, h], fill=ORA)
    dr.text((24 * S, 11 * S), lbl, font=f, fill=WHT)
    return im


GRAD = None
def gfx_frame(t):
    global GRAD
    if GRAD is None:
        b = np.zeros((H, W), np.uint8); h2 = int(H * 0.40); b[H - h2:] = (np.linspace(0, 150, h2)[:, None]).astype(np.uint8)
        a = np.zeros((H, W), np.uint8); h1 = int(H * 0.30); a[:h1] = (np.linspace(120, 0, h1)[:, None]).astype(np.uint8)
        z = np.zeros((H, W, 3), np.uint8)
        GRAD = (Image.fromarray(np.dstack([z, a]), 'RGBA'), Image.fromarray(np.dstack([z, b]), 'RGBA'))
    c = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    c.alpha_composite(GRAD[1]); c.alpha_composite(GRAD[0])
    for (a, b, ch) in SUBS:
        if a <= t < b:
            im = timg(('sub', ch), lambda: text_img(ch, 44))
            put(c, im, W / 2, H * 0.80, min(1, (t - a) / 0.08))
    LX = 64 * S
    for li, ln in enumerate(L):
        lt = t - ln['t0']; dur = ln['t2'] - ln['t0']
        for g in ln['gfx']:
            if g in ('chapA', 'chapB', 'chapC'):
                # chapter label persists until next chapter
                nxt = [l2['t0'] for l2 in L[li + 1:] if any(x.startswith('chap') for x in l2['gfx'])]
                tend = (nxt[0] if nxt else L[-1]['t0']) - ln['t0']
                if 0 <= lt < tend:
                    lbl = {'chapA': 'ТОЧКА А', 'chapB': 'ЧТО ИЗМЕНИЛОСЬ', 'chapC': 'ТОЧКА Б'}[g]
                    put(c, timg(('ch', lbl), lambda lbl=lbl: chapter(lbl)), LX, 150 * S, ease(lt / 0.25), 'l')
                continue
            if not (0 <= lt < dur): continue
            if g == 'hook':
                im = timg('hook', lambda: block([('КЕЙС · АРЕНДА СПЕЦТЕХНИКИ', 'in', 28, 'SemiBold', GRY),
                                                 ('Долг 70 млн ₽', 'in', 64, 'Bold', WHT),
                                                 ('→ парк техники ×2', 'in', 64, 'Bold', ORA)]))
                put(c, im, LX, 150 * S, ease(lt / 0.3), 'l')
            if g == 'hook2':
                im = timg('hook', None); put(c, im, LX, 150 * S, 1 - ease((lt - dur + 0.3) / 0.3), 'l')
            if g == 'name':
                im = timg('name', lambda: block([('Никита, 42 года', 'in', 50, 'SemiBold', WHT),
                                                 ('собственник компании по аренде спецтехники', 'in', 30, 'Regular', GRY)]))
                put(c, im, LX, H * 0.62, ease(lt / 0.3) * (1 - ease((lt - dur + 0.3) / 0.3)), 'l')
            if g == 'debt' and lt > 4.2:
                k = ease((lt - 4.2) / 1.0); v = int(70_000_000 * k)
                im = block([('ДОЛГ НА СТАРТЕ', 'in', 28, 'SemiBold', GRY), (f"{v:,}".replace(',', ' ') + ' ₽', 'in', 72, 'Bold', WHT)])
                put(c, im, LX, 240 * S, min(1, (lt - 4.2) * 4), 'l')
            if g == 'chairs':
                items = [('Производство', 0.6), ('Офис', 2.4), ('Маркетинг', 4.2), ('Продажи', 4.6)]
                y = 240 * S
                hd = timg('chh', lambda: block([('ВСЕ РОЛИ НА СОБСТВЕННИКЕ', 'in', 28, 'SemiBold', GRY)], bar=True))
                put(c, hd, LX, y, ease(lt / 0.25), 'l'); y += 60 * S
                for lab, at in items:
                    if lt >= at:
                        im = timg(('it', lab), lambda lab=lab: block([('✕  ' + lab if False else '—  ' + lab, 'in', 44, 'Medium', WHT)], bar=False))
                        put(c, im, LX + (1 - ease((lt - at) / 0.2)) * 30 * S, y, ease((lt - at) / 0.2), 'l')
                    y += 66 * S
            if g == 'dds':
                im = timg('dds', lambda: block([('ДДС', 'in', 56, 'Bold', WHT), ('отчёт о движении денежных средств', 'in', 30, 'Regular', GRY)]))
                put(c, im, LX, 240 * S, ease((lt - 1.2) / 0.3), 'l')
            if g == 'zam':
                if lt > 1.0:
                    im = timg('zam', lambda: block([('РЕШЕНИЕ', 'in', 28, 'SemiBold', GRY), ('Нанят производственный директор', 'in', 44, 'SemiBold', WHT)]))
                    put(c, im, LX, 240 * S, ease((lt - 1.0) / 0.3), 'l')
            if g == 'units':
                if lt > 2.4:
                    k = ease((lt - 5.0) / 2.6) if lt > 5.0 else 0
                    v = 8 + int(round(10 * k))
                    im = units_img(v)
                    put(c, im, LX, 240 * S, ease((lt - 2.4) / 0.3), 'l')
            if g == 'end':
                p = ease(lt / 0.5)
                im = timg('end', end_img)
                put(c, im, W / 2, H * 0.36, p)
    return c


def units_img(v):
    w = int(800 * S); h = int(300 * S)
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); dr = ImageDraw.Draw(im)
    fl = F('in', 28, 'SemiBold'); fn = F('in', 56, 'Bold')
    dr.rectangle([0, 6 * S, 7 * S, h - 8 * S], fill=ORA)
    dr.text((30 * S, 4 * S), 'ПАРК ТЕХНИКИ, ЕДИНИЦ', font=fl, fill=GRY)
    maxw = 500 * S
    for i, (lab, val, col) in enumerate([('было', 8, (120, 120, 125, 255)), ('сейчас', v, ORA)]):
        y = (60 + i * 110) * S
        dr.text((30 * S, y + 10 * S), lab, font=F('in', 30, 'Regular'), fill=GRY)
        x0 = 190 * S; ww = maxw * val / 18
        dr.rectangle([x0, y + 8 * S, x0 + ww, y + 62 * S], fill=col)
        dr.text((x0 + ww + 18 * S, y), str(val), font=fn, fill=WHT)
    return shadowed(im, 8, 1.3, 140)


def end_img():
    w = int(960 * S); h = int(620 * S)
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); dr = ImageDraw.Draw(im)
    def ct(y, t, f, col):
        dr.text(((w - f.getlength(t)) / 2, y), t, font=f, fill=col)
    ct(0, 'Никита', F('in', 64, 'Bold'), WHT)
    ct(86 * S, 'аренда спецтехники', F('in', 34, 'Regular'), GRY)
    dr.rectangle([w / 2 - 40 * S, 160 * S, w / 2 + 40 * S, 166 * S], fill=ORA)
    fl = F('in', 28, 'SemiBold'); fv = F('in', 46, 'SemiBold')
    ct(210 * S, 'БЫЛО', fl, GRY); ct(250 * S, 'долг 70 млн ₽ · 8 единиц техники', fv, WHT)
    ct(360 * S, 'СТАЛО', fl, ORA); ct(400 * S, '18 единиц · бизнес в цифрах', fv, WHT)
    ct(500 * S, 'за полгода наставничества', F('in', 32, 'Regular'), GRY)
    return im


def final_mux():
    nfr = round(TOTAL * FPS)
    enc = (['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20'] if MODE == 'preview' else
           ['-c:v', 'libx265', '-preset', 'medium', '-crf', '18', '-x265-params', 'vbv-maxrate=45000:vbv-bufsize=90000', '-tag:v', 'hvc1'])
    cmd = ['ffmpeg', '-v', 'error', '-y', '-i', f'{OUT}/base.mp4',
           '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
           '-i', f'{OUT}/mix.wav',
           '-filter_complex', f"[0:v][1:v]overlay=0:0:format=auto,vignette=angle=0.35,"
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
