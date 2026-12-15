"""Мэшап v2: песня с вокалом играет целиком, стример заменяет отдельные слова.
Его голос подгоняется по длине, громкости и высоте под заменённый кусок вокала.
Запуск: python3 scripts/mashup/build2.py <plan.json> <work_dir> <out.mp4>
plan: {inst, vocals, t0, t1, bpm, beat0, entries:[{t, cap, kind:'orig'|'mell',
       vclip, va, (cy0, sim, hold) — картинка; для mell: clip, a, b, end — звук}]}
Сегменты идут подряд: каждый длится до начала следующего.
"""
import json, os, subprocess, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont

FPS = 30; W, H = 1080, 1920; TOP = 700; PX = 220
FONT = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
SR = 44100

plan = json.load(open(sys.argv[1])); work = os.path.abspath(sys.argv[2]); out = sys.argv[3]
os.makedirs(work, exist_ok=True)
T0, T1 = plan['t0'], plan['t1']; DUR = T1 - T0
E = plan['entries']

def run(*a):
    r = subprocess.run(a, capture_output=True, text=True)
    if r.returncode: print(r.stderr[-3000:]); raise SystemExit(1)
    return r.stdout

def load(path, ss=None, t=None, ch=2):
    a = ['ffmpeg', '-v', 'error']
    if ss is not None: a += ['-ss', str(ss)]
    if t is not None: a += ['-t', str(t)]
    a += ['-i', path, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-']
    raw = subprocess.run(a, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch).copy()

def rms_db(x):
    x = x[np.abs(x).max(1) > 0.005] if (np.abs(x).max(1) > 0.005).sum() > 100 else x
    return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)

def f0_median(x):
    import librosa
    y = librosa.resample(x.mean(1), orig_sr=SR, target_sr=16000)
    f0, vf, _ = librosa.pyin(y, fmin=70, fmax=600, sr=16000, frame_length=1024)
    f0 = f0[vf]
    return float(np.median(librosa.hz_to_midi(f0))) if len(f0) > 3 else None

def pad(x, n): return np.pad(x[:n], ((0, max(0, n - len(x))), (0, 0)))

# ---------- ЗВУК ----------
n = int(DUR * SR)
inst = pad(load(plan['inst'], T0, DUR), n)
voc = pad(load(plan['vocals'], T0, DUR), n)
venv = np.ones(n)  # где вокал исполнителя остаётся
mell = np.zeros((n, 2), np.float32)
starts = [e['t'] - T0 for e in E] + [DUR]
segs = []
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_chroma = None
def top_pcs(t0, t1, k=3):
    """Какие ноты (классы) сильнее всего звучат в музыке на отрезке [t0, t1] (сек от T0)."""
    global _chroma
    import librosa
    if _chroma is None:
        _chroma = librosa.feature.chroma_cqt(y=librosa.resample(inst.mean(1), orig_sr=SR, target_sr=22050), sr=22050, hop_length=512)
    fr = 22050 / 512
    c = _chroma[:, int(t0 * fr):max(int(t0 * fr) + 1, int(t1 * fr))].mean(1)
    return list(np.argsort(-c)[:k])  # 0 = C

def sing_piece(x, slot, abs_t, cfg):
    from sing import sing, sing_psola
    reps = cfg.get('reps', 1); contour = cfg.get('contour', [4, 2, 0, -1])
    sub = slot / reps; out = []
    for r in range(reps):
        memo = {}
        def notes_fn(j, a, b, src_midi, r=r):
            if cfg.get('mono') and 'n' in memo: return memo['n']
            if cfg.get('mono'): a, b = 0, sub   # одна нота на всю фразу, по музыке всего отрезка
            base = 45 + 12 * round((src_midi + 3 - 45) / 12) + cfg.get('oct', 0) * 12   # «ля» в его регистре
            want = base + contour[(r * cfg.get('step', 1) + j) % len(contour)]
            pcs = top_pcs(abs_t + r * sub + a, abs_t + r * sub + b, cfg.get('k', 3))
            scale = plan.get('scale', [9, 11, 1, 2, 4, 6, 8]); pcs = [c for c in pcs if c in scale] or scale
            cands = [m for m in range(int(want) - 6, int(want) + 7) if m % 12 in pcs]
            r_ = min(cands, key=lambda m: abs(m - want)) if cands else want
            lo, hi = plan.get('note_range', [45, 64])
            while r_ > hi: r_ -= 12
            while r_ < lo: r_ += 12
            memo['n'] = r_
            return r_
        eng = sing_psola if cfg.get('engine', 'psola') == 'psola' else sing
        y, ns = eng(x.mean(1), SR, sub * cfg.get('fill', 0.95), notes_fn, vib=cfg.get('vib', 0.0))
        y = np.pad(y, (0, max(0, int(sub * SR) - len(y))))[:int(sub * SR)]
        out.append(y)
    return np.concatenate(out)
for i, e in enumerate(E):
    st = starts[i]; nx = starts[i + 1]
    s = dict(e, st=st, slot=nx - st)
    if e['kind'] == 'mell':
        for pc in e['pieces']:
            ps = pc['t'] - T0; pe = pc['end'] - T0; slot = pe - ps
            x = load(pc['clip'], pc['a'], pc['b'] - pc['a'])
            env = np.sqrt(np.convolve((x ** 2).mean(1), np.ones(441) / 441, 'same'))
            idx = np.where(env > env.max() * pc.get('thr', 0.08))[0]
            s0 = max(0, idx[0] - int(0.02 * SR)); s1 = min(len(x), idx[-1] + int(0.05 * SR))
            src_a = pc['a'] + s0 / SR; src_len = (s1 - s0) / SR
            tempo = min(pc.get('maxt', 1.4), max(1.0, src_len / slot))
            if pc.get('sing'):
                y = sing_piece(x[s0:s1], slot, ps, pc['sing'])
                tmp = os.path.join(work, f's{i}_{pc["t"]}.wav')
                q = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                                      '-af', 'highpass=f=120,equalizer=f=280:t=q:w=1:g=-3,equalizer=f=3200:t=q:w=1.2:g=5,'
                                             'acompressor=threshold=0.12:ratio=4:attack=3:release=60',
                                      '-ac', '2', '-ar', str(SR), tmp], stdin=subprocess.PIPE)
                q.communicate(y.astype(np.float32).tobytes())
                tempo, semis = slot and src_len / slot, 0
            else:
                tmp = None
            ref = voc[int(ps * SR):int(pe * SR)]
            semis = 0
            if pc.get('tune', True) and not pc.get('sing'):
                ft = f0_median(ref); fs = f0_median(x[s0:s1])
                if ft is not None and fs is not None:
                    d = ft - fs; semis = int(np.clip(round(d - 12 * round(d / 12)), -plan.get('max_semis', 3), plan.get('max_semis', 3)))
            if tmp is None:
              tmp = os.path.join(work, f'a{i}_{pc["t"]}.wav')
              run('ffmpeg', '-v', 'error', '-y', '-ss', f'{src_a:.3f}', '-t', f'{src_len:.3f}', '-i', pc['clip'],
                '-af', f'rubberband=tempo={tempo:.4f}:pitch={2 ** (semis / 12):.5f}:formant=preserved,'
                       f'highpass=f=110,acompressor=threshold=0.15:ratio=3:attack=5:release=80',
                '-ac', '2', '-ar', str(SR), tmp)
            y = load(tmp)
            m = min(len(y), int((slot + pc.get('tail', 0.08)) * SR))
            y = y[:m]
            f = int(0.008 * SR); y[:f] *= np.linspace(0, 1, f)[:, None]; y[-f * 3:] *= np.linspace(1, 0, f * 3)[:, None]
            tgt = rms_db(ref) if np.abs(ref).max() > 0.01 else -16
            y *= 10 ** ((tgt + plan.get('mell_boost', 1.5) - rms_db(y)) / 20)
            a0 = int(ps * SR); mell[a0:a0 + m] += y[:n - a0]
            # убираем вокал исполнителя на этом месте
            m0 = int((pc.get('mute_from', pc['t']) - T0) * SR); m1 = int((pc.get('mute_to', pc['end']) - T0) * SR)
            venv[m0:m1] = 0
            pc.update(src_a=src_a, src_len=src_len, tempo=tempo, semis=semis)
            print(f'{e["cap"][:28]:28s} slot {slot:.2f} src {src_len:.2f} tempo {tempo:.2f} semis {semis:+d}')
    segs.append(s)
# в финале вокал исполнителя затихает
if plan.get('mute_after'): venv[int((plan['mute_after'] - T0) * SR):] = 0
k = int(0.025 * SR); venv = np.convolve(venv, np.ones(k) / k, 'same')
voc_kept = voc * venv[:, None]
# музыка «приседает», когда говорит стример
me = np.abs(mell).max(1); kk = int(0.03 * SR)
duck = np.convolve((me > 0.01).astype(float), np.ones(kk) / kk, 'same')
duck = 1 - (1 - 10 ** (-plan.get('duck_db', 0) / 20)) * np.clip(duck * 1.5, 0, 1)
g = plan.get('song_gain', 1.0)
mix = (inst * duck[:, None] + voc_kept * plan.get('voc_gain', 1.0)) * g + mell
fo = int(1.5 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
fi = int(0.03 * SR); mix[:fi] *= np.linspace(0, 1, fi)[:, None]
wav = os.path.join(work, 'mix.wav')
for nm, sig in (('mell_only.wav', mell), ('song_only.wav', inst + voc_kept)):
    q = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', os.path.join(work, nm)], stdin=subprocess.PIPE)
    q.communicate(sig.astype(np.float32).tobytes())
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-',
                      '-af', 'alimiter=limit=0.89:attack=3:release=60,loudnorm=I=-10:TP=-1.5:LRA=9', '-ar', str(SR), wav],
                     stdin=subprocess.PIPE)
p.communicate(mix.astype(np.float32).tobytes())

# ---------- КАРТИНКА «ПРОГРАММЫ» ----------
BG = (52, 66, 77); LANE = (60, 76, 88); GRID = (44, 56, 66); WAVE = (205, 214, 220)
PINK = (232, 180, 196); PINKD = (120, 70, 90)
SW = int(DUR * PX) + W
strip = Image.new('RGB', (SW, TOP - 70), BG); d = ImageDraw.Draw(strip)
LH = 96; lanes_y = [8 + k * (LH + 6) for k in range(6)]
for y in lanes_y: d.rectangle([0, y, SW, y + LH], fill=LANE)
beat = 60 / plan.get('bpm', 155)
kk = 0
while (bt := plan.get('beat0', T0) - T0 + kk * beat) < DUR + 3:
    xx = W // 2 + int(bt * PX)
    if bt > -3: d.line([xx, 0, xx, TOP], fill=(GRID if kk % 4 else (34, 44, 52)), width=1 if kk % 4 else 2)
    kk += 1

def draw_wave(sig, y, x0, color, h=LH):
    env = np.abs(sig).max(1)
    cols = max(1, int(len(sig) / SR * PX))
    for c in range(cols):
        seg = env[int(c / PX * SR):int((c + 1) / PX * SR)]
        if not len(seg): continue
        a = min(1, seg.max()) * (h / 2 - 6)
        if a > 0.5: d.line([x0 + c, y + h / 2 - a, x0 + c, y + h / 2 + a], fill=color)

draw_wave(inst[:, :1].repeat(2, 1), lanes_y[0], W // 2, WAVE)
draw_wave(inst[:, 1:].repeat(2, 1) * 0.8, lanes_y[1], W // 2, WAVE)
draw_wave(voc_kept * 1.3, lanes_y[2], W // 2, (170, 185, 195))
lane = 0
for s in segs:
    if s['kind'] != 'mell': continue
    for pc in s['pieces']:
        y = lanes_y[3 + lane % 3]; lane += 1
        x0 = W // 2 + int((pc['t'] - T0) * PX); x1 = W // 2 + int((pc['end'] - T0) * PX) - 3
        d.rounded_rectangle([x0, y + 4, max(x0 + 20, x1), y + LH - 4], 14, fill=PINK)
        draw_wave(mell[int((pc['t'] - T0) * SR):int((pc['end'] - T0) * SR)] * 1.3, y + 4, x0, PINKD, LH - 8)
strip.save(os.path.join(work, 'strip.png'))

bg = Image.new('RGB', (W, H), (47, 60, 70)); d = ImageDraw.Draw(bg)
for y in range(TOP, H, 34): d.line([0, y, W, y], fill=(56, 71, 82) if (y // 34) % 12 else (40, 52, 61))
for x in range(0, W, 120): d.line([x, TOP, x, H], fill=(56, 71, 82))
d.rectangle([0, 0, W, 70], fill=(36, 44, 50))
fsm = ImageFont.truetype(FONT, 26)
for k, c in enumerate([(240, 160, 60), (90, 200, 120), (200, 200, 200), (200, 80, 80)]):
    d.rounded_rectangle([20 + k * 58, 14, 66 + k * 58, 56], 8, fill=c)
d.rounded_rectangle([280, 14, 520, 56], 6, fill=(20, 26, 30))
d.text((300, 20), 'PAT  SONG', font=fsm, fill=(150, 230, 160))
for k in range(18): d.rectangle([560 + k * 26, 30 - (k * 7) % 14, 576 + k * 26, 50], fill=(110, 130, 140))
d.line([0, TOP, W, TOP], fill=(30, 38, 44), width=4)
bg.save(os.path.join(work, 'bg.png'))

# ---------- ПОДПИСИ ----------
font = ImageFont.truetype(FONT, 88)
def caption(txt, path, color):
    im = Image.new('RGBA', (W, 330), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    lines = []; cur = ''
    for w_ in txt.split():
        t = (cur + ' ' + w_).strip()
        if d.textlength(t, font=font) > W - 90 and cur: lines.append(cur); cur = w_
        else: cur = t
    lines.append(cur)
    y = 330 - len(lines) * 104 - 10
    for ln in lines:
        tw = d.textlength(ln, font=font)
        d.text(((W - tw) / 2, y), ln, font=font, fill=color, stroke_width=9, stroke_fill='black'); y += 104
    im.save(path)

# ---------- КУСКИ ВИДЕО ----------
def probe_wh(path):
    w, h = run('ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', path).strip().split(',')[:2]
    return int(w), int(h)

def green_bbox(path, t0, t1, key, cy0):
    dur = float(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path))
    t1 = min(t1, dur - 0.1); t0 = min(t0, t1 - 0.05)
    w, h = probe_wh(path); boxes = []
    for t in np.linspace(t0 + 0.05, max(t0 + 0.06, t1 - 0.05), 4):
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', path, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
        if len(raw) < w * h * 3: continue
        a = np.frombuffer(raw, np.uint8)[:w * h * 3].reshape(h, w, 3).astype(int)
        m = np.abs(a - np.array(key)).sum(2) > 120; m[:int(h * cy0)] = False
        ys, xs = np.where(m)
        if len(ys): boxes.append((xs.min(), ys.min(), xs.max(), ys.max()))
    b = np.array(boxes)
    return w, h, (b[:, 0].min(), b[:, 1].min(), b[:, 2].max(), b[:, 3].max())

def corner_color(path, t):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', path, '-frames:v', '1', '-vf', 'crop=8:8:4:4', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, 3).mean(0).astype(int).tolist()

parts = []
fstart = [round(s['st'] * FPS) for s in segs] + [round(DUR * FPS)]
for i, s in enumerate(segs):
    nf = fstart[i + 1] - fstart[i]; d_out = nf / FPS
    cap = os.path.join(work, f'c{i}.png')
    caption(s['cap'], cap, (255, 214, 40) if s['kind'] == 'mell' else (255, 255, 255))
    vp = os.path.join(work, f'v{i}.mp4')
    if s['kind'] == 'mell' and 'vclip' not in s:
        pc = s['pieces'][0]; path, a, tempo = pc['clip'], pc['src_a'], pc['tempo']
    else:
        path, a, tempo = s['vclip'], s['va'], s.get('vtempo', 1.0)
    src_t = min(d_out * tempo + 0.2, s.get('hold', 99))
    key = corner_color(path, a + 0.1)
    is_green = key[1] > 150 and key[0] < 130 and key[2] < 130
    if is_green:
        cy0 = s.get('cy0', 0)
        w, h, (x0, y0, x1, y1) = green_bbox(path, a, a + src_t, key, cy0)
        x0, y0 = max(0, x0 - 10), max(int(h * cy0), y0 - 10); x1, y1 = min(w, x1 + 10), min(h, y1 + 10)
        pre = f'crop={x1 - x0}:{y1 - y0}:{x0}:{y0},colorkey=0x%02x%02x%02x:{s.get("sim", 0.3)}:0.08,despill=type=green,' % tuple(key)
        maxw, maxh, yoff = 1000, 900, 0
    else:
        cy = s.get('crop_top', 0.3)
        pre = f'crop=iw:ih*{1 - cy:.3f}:0:ih*{cy:.3f},format=rgba,'
        maxw, maxh, yoff = 940, 860, 60
    vf = (f'[1:v]trim=start={a:.3f}:duration={src_t:.3f},setpts=(PTS-STARTPTS)/{tempo:.4f},fps={FPS},'
          f'{pre}scale=w={maxw}:h={maxh}:force_original_aspect_ratio=decrease,'
          f'tpad=stop_mode=clone:stop_duration=3[p];'
          f'[0:v][p]overlay=x=(W-w)/2:y=H-h-{yoff}:shortest=0[b];[b][2:v]overlay=0:{TOP + 10}[o]')
    run('ffmpeg', '-v', 'error', '-y', '-loop', '1', '-framerate', str(FPS), '-i', os.path.join(work, 'bg.png'),
        '-i', path, '-loop', '1', '-framerate', str(FPS), '-i', cap, '-filter_complex', vf, '-map', '[o]',
        '-frames:v', str(nf), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', '-an', vp)
    parts.append(vp)

lst = os.path.join(work, 'list.txt')
open(lst, 'w').write(''.join(f"file '{p}'\n" for p in parts))
body = os.path.join(work, 'body.mp4')
run('ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', body)
run('ffmpeg', '-v', 'error', '-y', '-i', body, '-loop', '1', '-framerate', str(FPS), '-i', os.path.join(work, 'strip.png'), '-i', wav,
    '-filter_complex', f"[0:v][1:v]overlay=x='-t*{PX}':y=70:shortest=1,drawbox=x={W // 2 - 2}:y=70:w=4:h={TOP - 70}:color=0x7CFC8A@1:t=fill[v]",
    '-map', '[v]', '-map', '2:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out)
print('done', out)
