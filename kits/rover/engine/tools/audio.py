"""Sound for the rover-explains demo (guide §7), synthesised deterministically (numpy, seeded).
  VO     -> HPF 80 Hz, warmth + presence, gentle 3:1 comp, dead-centre mono
  music  -> wall-to-wall minimalist piano (arpeggiated i-VI-III-VII in D minor, ~84 bpm) + warm string pad + low cello drone.
            Zero silence. Under the deadpan pause after "stationery" the strings dip ~4 dB (solo-piano micro-dip).
  SFX    -> frame-locked: sub-bass boom on the name drop, stamp slam, UI pops, chimes on glints, air whoosh on the pull-back,
            crowd murmur under the tourist shot.
  master -> bed ~9 dB under the voice, loudnorm -14 LUFS, TP -1 dBTP, 48 kHz stereo -> out/mix.wav
"""
import json, pathlib, subprocess, wave
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
SR, FPS = 48000, 24
rng = np.random.default_rng(1925)
info = json.loads((ROOT / 'out' / 'info.json').read_text())
N = int(info['frames'] / FPS * SR)
F = lambda f: f / FPS
tl = json.loads((ROOT / 'audio' / 'timeline.json').read_text())


def ff(x, af, ch=1):
    out = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-i', '-',
                          '-af', af, '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-'], input=x.astype(np.float32).tobytes(),
                         capture_output=True, check=True).stdout
    return np.frombuffer(out, np.float32).copy()


def read_wav(p):
    with wave.open(str(p)) as w:
        return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768


t_ = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
lp = lambda x, k: np.convolve(x, np.ones(k) / k, 'same')
noise = lambda d: rng.standard_normal(int(d * SR))


def sweep(f0, f1, d, tau):
    t = t_(d); f = f0 * (f1 / f0) ** (t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / tau)


# ---------- SFX ----------
def subboom():      # 35-100 Hz, ~0.9 s, name drop
    t = t_(1.0); return sweep(95, 34, 1.0, 0.35) + 0.25 * sweep(190, 70, 1.0, 0.12)

def slam():         # rubber stamp: wooden thud + paper slap
    t = t_(0.5); body = sweep(150, 60, 0.5, 0.07); slap = noise(0.5) * np.exp(-t / 0.008); slap = slap - lp(slap, 5)
    return body + 0.7 * slap

def pop():
    t = t_(0.08); return sweep(260, 1100, 0.08, 0.02) + 0.25 * (noise(0.08) - lp(noise(0.08), 3)) * np.exp(-t / 0.006)

def tick():         # small check / pin tick
    t = t_(0.12); return np.sin(2 * np.pi * 1760 * t) * np.exp(-t / 0.025) + 0.4 * np.sin(2 * np.pi * 2640 * t) * np.exp(-t / 0.015)

def chime():        # glint sparkle
    t = t_(0.9); return sum(np.sin(2 * np.pi * hz(m) * t) * np.exp(-t / (0.35 - 0.05 * i)) / (i + 1) for i, m in enumerate((93, 100, 105)))

def whoosh(d=0.42):
    n = int(d * SR); x = rng.standard_normal(n); out = np.zeros(n); y = 0.0
    for i in range(n):
        c = 0.03 + 0.4 * np.sin(np.pi * i / n) ** 2; y += c * (x[i] - y); out[i] = y
    return (out - lp(out, 30)) * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.5

def swell():        # soft rising pad under the tower pop-up
    t = t_(0.6); return sum(np.sin(2 * np.pi * hz(m) * t) for m in (74, 78, 81)) * np.sin(np.pi * t / 0.6) ** 2

def murmur(d=1.95):
    x = lp(noise(d), 40) * 6; am = 0.6 + 0.4 * lp(np.abs(noise(d)), 4000) * 3
    t = t_(d); return x * am * np.minimum(1, t / 0.2) * np.minimum(1, (d - t) / 0.2)

def flutter():      # pigeon wings
    t = t_(0.5); return (noise(0.5) - lp(noise(0.5), 4)) * (0.5 + 0.5 * np.sin(2 * np.pi * 14 * t)) * np.exp(-t / 0.2)

def scratch(d=0.35):  # pen/marker around the red circle
    n = int(d * SR); x = rng.standard_normal(n); x = x - lp(x, 4)
    return lp(x, 2) * (0.6 + 0.4 * np.abs(np.sin(np.linspace(0, 9, n)))) * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.5


# (type, global frame, gain dB). Impacts pre-trigger 1 f early; whooshes lead into the move.
CUES = [
    ('swell', 33 - 4, -16), ('pop', 33, -12),          # tower pops out of the globe
    ('chime', 87, -18),                                  # glints on "iron"
    ('murmur', 104, -22), ('flutter', 118, -20),
    ('slam', 183 - 1, -6),                               # SOLD stamp
    ('subboom', 228, -4),                                # name drop "Victor Lustig" (frame 0 of the CU)
    ('scratch', 274, -18), ('pop', 274, -12),            # red circle around "City of Paris"
    ('chime', 336, -19),                                 # letterhead glints
    ('tick', 346, -12), ('tick', 351, -12), ('tick', 356, -12),   # three green checks (match builder C's frames)
    ('whoosh', 443 - 3, -7),                             # 5.27x pull-back
    ('pop', 471, -12),                                   # Paris pin
    ('tick', 505, -16),                                  # travel arc lands
]
SFX = dict(subboom=subboom, slam=slam, pop=pop, tick=tick, chime=chime, whoosh=whoosh, swell=swell, murmur=murmur, flutter=flutter, scratch=scratch)


# ---------- music bed ----------
def piano_note(m, d=2.2, vel=1.0):
    t = t_(d); f = hz(m); x = np.zeros(len(t))
    for k in range(1, 9):
        fk = f * k * np.sqrt(1 + 0.0004 * k * k)          # slight inharmonicity
        x += np.sin(2 * np.pi * fk * t) * np.exp(-t * (1.6 + 0.9 * k)) / k ** 1.3
    hammer = (noise(d) - lp(noise(d), 3)) * np.exp(-t / 0.004) * 0.05
    return (x + hammer) * np.minimum(1, t / 0.003) * vel


def music():
    out = np.zeros(N + 3 * SR)

    def add(x, t0, g=1.0):
        s = int(t0 * SR)
        if s >= len(out): return
        x = x[:len(out) - s]; out[s:s + len(x)] += x * g

    def strings(ms, d, att=0.6, rel=0.8):
        t = t_(d); x = np.zeros(len(t))
        for m in ms:
            for dt in (-0.003, 0, 0.003):
                ph = 2 * np.pi * hz(m) * (1 + dt) * t + 0.002 * np.sin(2 * np.pi * 5.0 * t)
                x += sum(np.sin(k * ph) / k ** 1.8 for k in range(1, 6))
        x = lp(x, 7)
        return x * np.minimum(1, t / att) * np.minimum(1, np.maximum(0, d - t) / rel) / len(ms)

    bpm = 84; beat = 60 / bpm; bar = 4 * beat
    # D minor  i - VI - III - VII  (Dm Bb F C), arpeggio root-5th-10th-5th in eighths
    prog = [(50, [57, 62, 65, 69]), (46, [53, 58, 62, 65]), (41, [57, 60, 65, 69]), (48, [55, 60, 64, 67])]
    nbars = int(np.ceil(N / SR / bar)) + 1
    for b in range(nbars):
        root, ch = prog[b % 4]; t0 = b * bar
        add(piano_note(root - 12, 3.0, 0.55), t0)
        pat = [ch[0], ch[1], ch[2], ch[1], ch[3], ch[1], ch[2], ch[1]]
        for i, m in enumerate(pat):
            add(piano_note(m, 1.6, 0.42 if i % 2 else 0.5), t0 + i * beat / 2)
        add(strings([root, ch[0] - 12, ch[2] - 12], bar + 0.6, att=0.9, rel=0.7), t0, 0.55)
    add(strings([38], N / SR + 1, att=1.5, rel=1.0), 0, 0.35)          # low cello drone
    return out[:N]


vo = read_wav(ROOT / 'audio' / 'vo.wav')
vo = ff(vo, 'highpass=f=80,equalizer=f=160:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=1.2,acompressor=threshold=-22dB:ratio=3:attack=8:release=140:makeup=2,loudnorm=I=-16:TP=-2:LRA=7')
vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]

bed = ff(music(), 'loudnorm=I=-25:TP=-6:LRA=11')
bed = np.pad(bed, (0, max(0, N - len(bed))))[:N]
# minimal sidechain (0 to -2 dB) + bed lifts slightly in VO gaps; deadpan pause after "stationery" dips the bed ~4 dB
speech = lp(np.abs(vo), int(0.15 * SR)) > 0.015
g = np.where(speech, 10 ** (-1.5 / 20), 10 ** (1.0 / 20))
seg6 = next(s for s in tl['segs'] if s['id'] == 'n6'); seg7 = next(s for s in tl['segs'] if s['id'] == 'n7')
a, b = int(seg6['end'] * SR), int(seg7['start'] * SR)
g[a:b] = 10 ** (-4 / 20)
bed = bed * lp(g, int(0.15 * SR))

fx = np.zeros(N + 3 * SR)
for typ, f, gdb in CUES:
    x = SFX[typ](); x = x / (np.max(np.abs(x)) + 1e-9) * 10 ** (gdb / 20)
    st = int(F(f) * SR); fx[st:st + len(x)] += x[:len(fx) - st]
fx = fx[:N]

mix = vo + bed * 1.25 + fx
mix = ff(np.stack([mix, mix], 1).ravel(), 'loudnorm=I=-14:TP=-1.0:LRA=7', ch=2).reshape(-1, 2)
fade = np.minimum(1, (len(mix) - np.arange(len(mix))) / (0.25 * SR))[:, None]
mix = mix * fade
with wave.open(str(ROOT / 'out' / 'mix.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
print('mix.wav', round(len(mix) / SR, 2), 's, peak', round(float(np.abs(mix).max()), 3), 'cues', len(CUES))
