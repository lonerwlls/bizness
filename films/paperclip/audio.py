"""Sound for "paperclip": user's voice (mp3) + synthesised piano/strings bed + quiet frame-locked SFX. -> out/paperclip/mix.wav"""
import json, pathlib, subprocess, wave
import numpy as np
ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
SR, FPS = 48000, 24
rng = np.random.default_rng(2005)
END = 95.6
N = int(END * SR)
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



def dec(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()

# (type, seconds, gain dB)
SW = [38.45, 41.75, 44.05, 46.55, 50.35, 53.85, 59.25, 62.65, 66.65]
CUES = [('chime', 1.3, -22), ('whoosh', 6.6, -16), ('flutter', 8.85, -20), ('whoosh', 10.45, -18), ('whoosh', 13.6, -9), ('pop', 16.3, -13),
        ('subboom', 19.5, -7), ('pop', 20.8, -15), ('chime', 27.4, -22), ('tick', 30.9, -13), ('pop', 32.4, -13), ('pop', 34.75, -15),
        ('tick', 44.25, -15), ('tick', 47.85, -15), ('whoosh', 52.05, -15), ('tick', 53.0, -15), ('whoosh', 56.15, -16), ('scratch', 57.0, -17),
        ('pop', 60.75, -16), ('chime', 67.0, -20), ('murmur', 69.3, -21), ('scratch', 71.1, -17), ('slam', 71.55, -8), ('chime', 75.5, -20),
        ('slam', 77.5, -10), ('murmur', 81.2, -22), ('pop', 84.1, -13), ('chime', 84.2, -21), ('whoosh', 85.25, -17), ('whoosh', 87.05, -18),
        ('whoosh', 91.1, -9), ('pop', 91.95, -14), ('tick', 93.55, -15), ('pop', 93.55, -15)]
for t in SW: CUES += [('whoosh', t - 0.18, -19), ('pop', t, -13)]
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
    prog = [(41, [57, 60, 65, 69]), (48, [55, 60, 64, 67]), (50, [57, 62, 65, 69]), (46, [53, 58, 62, 65])]  # F C Dm Bb (light, storybook)
    nbars = int(np.ceil(N / SR / bar)) + 1
    for b in range(nbars):
        root, ch = prog[b % 4]; t0 = b * bar
        add(piano_note(root - 12, 3.0, 0.55), t0)
        pat = [ch[0], ch[1], ch[2], ch[1], ch[3], ch[1], ch[2], ch[1]]
        for i, m in enumerate(pat):
            add(piano_note(m, 1.6, 0.42 if i % 2 else 0.5), t0 + i * beat / 2)
        add(strings([root, ch[0] - 12, ch[2] - 12], bar + 0.6, att=0.9, rel=0.7), t0, 0.55)
    add(strings([41], N / SR + 1, att=1.5, rel=1.0), 0, 0.3)          # low cello drone
    return out[:N]



vo = dec(ROOT / 'public/finance/paperclip/voice.mp3')
vo = ff(vo, 'highpass=f=80,acompressor=threshold=-22dB:ratio=3:attack=8:release=140:makeup=2,loudnorm=I=-16:TP=-2:LRA=7')
vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]
bed = ff(music(), 'loudnorm=I=-27:TP=-8:LRA=11')
bed = np.pad(bed, (0, max(0, N - len(bed))))[:N]
speech = lp(np.abs(vo), int(0.15 * SR)) > 0.015
g = np.where(speech, 10 ** (-2 / 20), 10 ** (0.5 / 20))
for a, b in [(72.4, 73.0), (84.65, 85.3)]: g[int(a * SR):int(b * SR)] = 10 ** (-4 / 20)
bed = bed * lp(g, int(0.15 * SR))
fx = np.zeros(N + 3 * SR)
for typ, t, gdb in CUES:
    x = SFX[typ](); x = x / (np.max(np.abs(x)) + 1e-9) * 10 ** (gdb / 20)
    st = int(t * SR); fx[st:st + len(x)] += x[:len(fx) - st]
fx = fx[:N]
mix = vo + bed * 1.2 + fx * 0.8
mix = ff(np.stack([mix, mix], 1).ravel(), 'loudnorm=I=-14:TP=-1.0:LRA=7', ch=2).reshape(-1, 2)
fade = np.minimum(1, (len(mix) - np.arange(len(mix))) / (0.8 * SR))[:, None]
mix = mix * fade
outp = ROOT / 'out/paperclip/mix.wav'; outp.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(outp), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
print('mix.wav', round(len(mix) / SR, 2), 's, cues', len(CUES))
