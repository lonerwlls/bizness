"""Мэшап: песня + фразы стримера. Сборка звука и видео 1080x1920.
Запуск: python3 scripts/mashup/build.py <plan.json> <work_dir> <out.mp4>
plan.json: {song, inst, vocals, t0, t1, entries:[{t, clip|orig, a, b, cap}]}
"""
import json, os, subprocess, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont

FPS = 30; W, H = 1080, 1920; TOP = 700; PX = 220  # пикселей на секунду в «программе»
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

def load(path, ss=None, t=None):
    a = ['ffmpeg', '-v', 'error']
    if ss is not None: a += ['-ss', str(ss)]
    if t is not None: a += ['-t', str(t)]
    a += ['-i', path, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    raw = subprocess.run(a, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()

def rms_db(x): return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)

# ---------- ЗВУК ----------
n = int(DUR * SR)
inst = load(plan['inst'], T0, DUR)[:n]
inst = np.pad(inst, ((0, n - len(inst)), (0, 0)))
voc = load(plan['vocals'], T0, DUR)[:n]; voc = np.pad(voc, ((0, n - len(voc)), (0, 0)))
mix = inst * plan.get('inst_gain', 0.6); lanes = []  # для картинки: (t_out, dur, label)
starts = [e['t'] - T0 for e in E] + [DUR]
segs = []
for i, e in enumerate(E):
    st, nx = starts[i], starts[i + 1]
    slot = nx - st
    if e.get('orig'):
        a0, a1 = int((e['a'] - T0) * SR), int((e['b'] - T0) * SR)
        g = np.ones(a1 - a0); f = int(0.03 * SR); g[:f] = np.linspace(0, 1, f); g[-f:] = np.linspace(1, 0, f)
        mix[a0:a1] += voc[a0:a1] * g[:, None] * 1.6
        segs.append(dict(e, st=st, slot=slot, tempo=1.0, src_a=None)); continue
    path = e['clip']
    x = load(path, e['a'], e['b'] - e['a'])
    # обрезаем тишину по краям (по громкости)
    env = np.sqrt(np.convolve((x ** 2).mean(1), np.ones(441) / 441, 'same'))
    thr = env.max() * 0.06
    idx = np.where(env > thr)[0]
    s0 = max(0, idx[0] - int(0.03 * SR)); s1 = min(len(x), idx[-1] + int(0.06 * SR))
    x = x[s0:s1]; src_a = e['a'] + s0 / SR; src_len = len(x) / SR
    tempo = min(1.35, max(1.0, src_len / (slot - 0.02)))
    if tempo > 1.001:
        tmp = os.path.join(work, f'a{i}.wav')
        run('ffmpeg', '-v', 'error', '-y', '-ss', str(src_a), '-t', str(src_len), '-i', path,
            '-af', f'atempo={tempo:.4f}', '-ac', '2', '-ar', str(SR), tmp)
        x = load(tmp)
    m = min(len(x), int(slot * SR))
    x = x[:m]
    f = int(0.012 * SR); x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f * 2:] *= np.linspace(1, 0, f * 2)[:, None]
    x *= 10 ** ((plan.get('vdb', -8) - rms_db(x[np.abs(x).max(1) > 0.01] if (np.abs(x).max(1) > 0.01).any() else x)) / 20)
    a0 = int(st * SR); mix[a0:a0 + m] += x * 1.0
    segs.append(dict(e, st=st, slot=slot, tempo=tempo, src_a=src_a, src_len=src_len))
    print(f'{i:2d} {e["cap"][:30]:30s} slot {slot:.2f} src {src_len:.2f} tempo {tempo:.2f}')
# затухание в конце
fo = int(1.2 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
fi = int(0.05 * SR); mix[:fi] *= np.linspace(0, 1, fi)[:, None]
peak = 1.0
wav = os.path.join(work, 'mix.wav')
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'alimiter=limit=0.89:attack=3:release=60,loudnorm=I=-10:TP=-1:LRA=9', '-ar', str(SR), wav], stdin=subprocess.PIPE)
p.communicate(mix.astype(np.float32).tobytes())

# ---------- КАРТИНКА «ПРОГРАММЫ» ----------
BG = (52, 66, 77); LANE = (60, 76, 88); GRID = (44, 56, 66); WAVE = (205, 214, 220)
PINK = (232, 180, 196); PINKD = (120, 70, 90)
SW = int(DUR * PX) + W
strip = Image.new('RGB', (SW, TOP - 70), BG); d = ImageDraw.Draw(strip)
LH = 96; lanes_y = [8 + k * (LH + 6) for k in range(6)]
for y in lanes_y: d.rectangle([0, y, SW, y + LH], fill=LANE)
beat = 60 / plan.get('bpm', 152)
k = 0
while (bt := plan.get('beat0', T0) - T0 + k * beat) < DUR + 3:
    xx = W // 2 + int(bt * PX); d.line([xx, 0, xx, TOP], fill=(GRID if k % 4 else (34, 44, 52)), width=1 if k % 4 else 2); k += 1

def draw_wave(sig, y, x0, color, h=LH):
    env = np.abs(sig).max(1)
    cols = max(1, int(len(sig) / SR * PX))
    for c in range(cols):
        seg = env[int(c / PX * SR):int((c + 1) / PX * SR)]
        if not len(seg): continue
        a = min(1, seg.max()) * (h / 2 - 6)
        d.line([x0 + c, y + h / 2 - a, x0 + c, y + h / 2 + a], fill=color)

draw_wave(inst[:, :1].repeat(2, 1), lanes_y[0], W // 2, WAVE)
draw_wave(inst[:, 1:].repeat(2, 1) * 0.8, lanes_y[1], W // 2, WAVE)
draw_wave(voc * 1.4, lanes_y[2], W // 2, (170, 185, 195))
for i, s in enumerate(segs):
    if s.get('src_a') is None: continue
    y = lanes_y[3 + i % 3]; x0 = W // 2 + int(s['st'] * PX); x1 = x0 + int(s['slot'] * PX) - 4
    d.rounded_rectangle([x0, y + 4, x1, y + LH - 4], 14, fill=PINK)
    x = mix[int(s['st'] * SR):int((s['st'] + s['slot']) * SR)] - inst[int(s['st'] * SR):int((s['st'] + s['slot']) * SR)] * plan.get('inst_gain', 0.6)
    draw_wave(x * 1.2, y + 4, x0, PINKD, LH - 8)
strip.save(os.path.join(work, 'strip.png'))

bg = Image.new('RGB', (W, H), (47, 60, 70)); d = ImageDraw.Draw(bg)
for y in range(TOP, H, 34): d.line([0, y, W, y], fill=(56, 71, 82) if (y // 34) % 12 else (40, 52, 61))
for x in range(0, W, 120): d.line([x, TOP, x, H], fill=(56, 71, 82))
d.rectangle([0, 0, W, 70], fill=(36, 44, 50))  # панель сверху
fsm = ImageFont.truetype(FONT, 26)
for k, c in enumerate([(240, 160, 60), (90, 200, 120), (200, 200, 200), (200, 80, 80)]):
    d.rounded_rectangle([20 + k * 58, 14, 66 + k * 58, 56], 8, fill=c)
d.rounded_rectangle([280, 14, 520, 56], 6, fill=(20, 26, 30))
d.text((300, 20), 'PAT  SONG', font=fsm, fill=(150, 230, 160))
for k in range(18): d.rectangle([560 + k * 26, 30 - (k * 7) % 14, 576 + k * 26, 50], fill=(110, 130, 140))
d.line([0, TOP, W, TOP], fill=(30, 38, 44), width=4)
bg.save(os.path.join(work, 'bg.png'))

# ---------- ПОДПИСИ ----------
font = ImageFont.truetype(FONT, 92)
def caption(txt, path):
    im = Image.new('RGBA', (W, 330), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    words = txt.split(); lines = []; cur = ''
    for w_ in words:
        t = (cur + ' ' + w_).strip()
        if d.textlength(t, font=font) > W - 90 and cur: lines.append(cur); cur = w_
        else: cur = t
    lines.append(cur)
    y = 330 - len(lines) * 108 - 10
    for ln in lines:
        tw = d.textlength(ln, font=font)
        d.text(((W - tw) / 2, y), ln, font=font, fill='white', stroke_width=9, stroke_fill='black'); y += 108
    im.save(path)

# ---------- КУСКИ ВИДЕО ----------
def green_bbox(path, t0, t1, key):
    boxes = []
    dur = float(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path))
    t1 = min(t1, dur - 0.1); t0 = min(t0, t1 - 0.05)
    for t in np.linspace(t0 + 0.05, max(t0 + 0.06, t1 - 0.05), 4):
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', path, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
        info = run('ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', path).strip().split(',')
        w, h = int(info[0]), int(info[1])
        if len(raw) < w * h * 3: continue
        a = np.frombuffer(raw, np.uint8)[:w * h * 3].reshape(h, w, 3).astype(int)
        diff = np.abs(a - np.array(key)).sum(2)
        m = diff > 120
        ys, xs = np.where(m)
        if len(ys): boxes.append((xs.min(), ys.min(), xs.max(), ys.max()))
    b = np.array(boxes)
    return w, h, (b[:, 0].min(), b[:, 1].min(), b[:, 2].max(), b[:, 3].max())

def corner_color(path, t):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', path, '-frames:v', '1', '-vf', 'crop=8:8:4:4', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, 3).mean(0).astype(int).tolist()

parts = []
frame_starts = [round(s['st'] * FPS) for s in segs] + [round(DUR * FPS)]
for i, s in enumerate(segs):
    nf = frame_starts[i + 1] - frame_starts[i]; d_out = nf / FPS
    cap = os.path.join(work, f'c{i}.png'); caption(s['cap'], cap)
    vp = os.path.join(work, f'v{i}.mp4')
    if s.get('orig'):
        path, a = s['vclip'], s['va']; tempo = 1.0
    else:
        path, a, tempo = s['clip'], s['src_a'], s['tempo']
    src_t = min(d_out * tempo + 0.2, s.get('hold', 99))
    key = corner_color(path, a + 0.1)
    is_green = key[1] > 150 and key[0] < 120 and key[2] < 120
    if is_green:
        w, h, (x0, y0, x1, y1) = green_bbox(path, a, a + src_t, key)
        y0 = max(y0, int(h * s.get('cy0', 0)))
        x0, y0 = max(0, x0 - 10), max(int(h * s.get('cy0', 0)), y0 - 10); x1, y1 = min(w, x1 + 10), min(h, y1 + 10)
        hexkey = '0x%02x%02x%02x' % tuple(key)
        pre = f'crop={x1 - x0}:{y1 - y0}:{x0}:{y0},colorkey={hexkey}:{s.get('sim', 0.33)}:0.08,despill=type=green,'
        maxw, maxh = 1000, 900
    else:
        cy = s.get('crop_top', 0.3)
        pre = f'crop=iw:ih*{1 - cy:.3f}:0:ih*{cy:.3f},format=rgba,'
        maxw, maxh = 940, 860
    vf = (f'[1:v]trim=start={a:.3f}:duration={src_t:.3f},setpts=(PTS-STARTPTS)/{tempo:.4f},fps={FPS},'
          f'{pre}scale=w={maxw}:h={maxh}:force_original_aspect_ratio=decrease,'
          f'tpad=stop_mode=clone:stop_duration=2[p];'
          f'[0:v][p]overlay=x=(W-w)/2:y=H-h:shortest=0[b];[b][2:v]overlay=0:{TOP + 10}[o]')
    if not is_green:
        vf = vf.replace('[0:v][p]overlay=x=(W-w)/2:y=H-h', '[0:v][p]overlay=x=(W-w)/2:y=H-h-60')
    run('ffmpeg', '-v', 'error', '-y', '-loop', '1', '-framerate', str(FPS), '-i', os.path.join(work, 'bg.png'),
        '-i', path, '-loop', '1', '-framerate', str(FPS), '-i', cap, '-filter_complex', vf, '-map', '[o]',
        '-frames:v', str(nf), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', '-an', vp)
    parts.append(vp); print('video', i, nf)

lst = os.path.join(work, 'list.txt')
open(lst, 'w').write(''.join(f"file '{p}'\n" for p in parts))
body = os.path.join(work, 'body.mp4')
run('ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', body)
# сверху — бегущая «программа» и линия воспроизведения
run('ffmpeg', '-v', 'error', '-y', '-i', body, '-loop', '1', '-framerate', str(FPS), '-i', os.path.join(work, 'strip.png'), '-i', wav,
    '-filter_complex', f"[0:v][1:v]overlay=x='-t*{PX}':y=70:shortest=1,drawbox=x={W // 2 - 2}:y=70:w=4:h={TOP - 70}:color=0x7CFC8A@1:t=fill[v]",
    '-map', '[v]', '-map', '2:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out)
print('done', out)
