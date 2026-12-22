# Звук главы: python3 scripts/brat_sound.py marks.json public/anc/brat/mix.wav   (настоящие записи, без синтеза)
import json, sys, subprocess, numpy as np
from scipy import signal
SR = 48000; M = json.load(open(sys.argv[1])); F = lambda k: M[k] / 30; N = int(M['TOTAL'] / 30 * SR); mix = np.zeros((N, 2), np.float32)
P = 'public/anc/sfx_pd/'; B = 'public/anc/brat/snd/'
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
def filt(a, lo=None, hi=None):
    if lo: a = signal.sosfilt(signal.butter(2, lo, 'hp', fs=SR, output='sos'), a, 0)
    if hi: a = signal.sosfilt(signal.butter(2, hi, 'lp', fs=SR, output='sos'), a, 0)
    return a
def rms(a, db): return a * (10 ** (db / 20) / (np.sqrt((a ** 2).mean()) + 1e-9))
def loop(a, n, x=.8):  # склейка с перекрытием, без щелчков
    k = int(x * SR); k = min(k, len(a) // 3); o = a.copy()
    while len(o) < n: r = np.linspace(0, 1, k)[:, None]; o = np.concatenate([o[:-k], o[-k:] * np.sqrt(1 - r) + a[:k] * np.sqrt(r), a[k:]])
    return o[:n]
def put(a, t, g=1.0, fi=.3, fo=.5, pan=0):
    a = a.copy(); i, o = min(int(fi * SR), len(a) // 2), min(int(fo * SR), len(a) // 2)
    if i: a[:i] *= np.linspace(0, 1, i)[:, None] ** 1.3
    if o: a[-o:] *= np.linspace(1, 0, o)[:, None] ** 1.3
    a = a * g * np.array([1 - max(0, pan), 1 + min(0, pan)]); s = int(t * SR); n = min(len(a), N - s); mix[s:s + n] += a[:n]
def bed(p, t0, t1, db, cut=(0, None), lo=None, hi=None, fi=.35, fo=.45, pan=0, seg=None):
    a = load(p); a = a[int(cut[0] * SR):int(cut[1] * SR) if cut[1] else None]; put(rms(filt(loop(a, int((t1 - t0) * SR)), lo, hi), db), t0, 1, fi, fo, pan)
end = M['TOTAL'] / 30
# природа
night = [(F('camp') - .3, F('kids') + .3), (F('grab') - .3, end)]
for a, b in night: bed(P + 'wind_cold.mp3', a, b, -43, lo=90, hi=2600, fi=.9, fo=.7); bed(B + 'crick.mp3', a, b, -50, cut=(6, 21.5), lo=1800, fi=.9, fo=.7)
bed(B + 'stream.mp3', 0, F('camp') + .35, -30, cut=(1, 39), fi=.8, fo=.7); bed(B + 'stream.mp3', F('carried') - .25, F('beast') + .35, -32, cut=(8, 39), fo=.7)
bed(P + 'birds.mp3', F('kids') - .25, F('grab') + .3, -40, fi=.5, fo=.6)
bed(P + 'fire_small.mp3', F('camp') - .1, F('hear') + .3, -37); bed(P + 'fire_small.mp3', F('knows') - .1, F('light') + .1, -38); bed(P + 'fire_kindling.mp3', F('light') - .1, F('leave') + .3, -30, cut=(3, None))
bed(P + 'fire_small.mp3', F('leave'), end - 2.2, -41, cut=(4, None), fo=2.5)
# шорохи и шаги
r = load(P + 'bush_rustle.mp3'); print('rustle', len(r) / SR)
for t, g in [(F('forest') + .5, -38), (F('beastEyes') - .15, -34)]: put(rms(filt(r[:int(1.6 * SR)], 120, 5000), g), t, 1, .15, .6, .3)
w = load(P + 'wind_cold.mp3'); k = int(np.argmax([np.sqrt((w[i * SR:(i + 3) * SR] ** 2).mean()) for i in range(len(w) // SR - 3)])); put(rms(filt(w[k * SR:int((k + 2.8) * SR)], 150, 4200), -31), F('beast') - .1, 1, .5, 1.2)
st = load(P + 'steps_leaves.mp3'); e = np.convolve(np.abs(st).mean(1), np.ones(960) / 960, 'same'); pk, _ = signal.find_peaks(e, distance=int(.32 * SR), prominence=e.max() * .12); print('steps', len(pk))
def step(t, db, j, pan=0): c = pk[j % len(pk)]; put(rms(st[max(0, c - int(.09 * SR)):c + int(.24 * SR)], db), t, 1, .02, .12, pan)
for j, t in enumerate(M['stepsHero']): step(t / 30, -31, j)
for j, t in enumerate(M['stepsTeen']): step(t / 30, -33, j + 5, .4)
for j, t in enumerate(M['stepsAway']): step(t / 30, -34 - j * .8, j + 9, -.1)
for j in range(12): step((M['kids'] + j * 9) / 30, -33, j + 20) if M['kids'] + j * 9 < M['sign'] else None
kl = load(P + 'kid_laugh.mp3'); kn = min(len(kl), int((F('sign') - F('kids') + .3) * SR)); put(rms(filt(kl[:kn], 200, 7000), -33), F('kids'), 1, .1, .7)
# зов: два коротких и один длинный — один и тот же голос
y = load(B + 'yells.mp3'); y = filt(y, 180, 6000); sh = y[int(.27 * SR):int(.80 * SR)]; sh2 = y[int(.33 * SR):int(.84 * SR)]; lg = y[int(12.62 * SR):int(15.0 * SR)]
def call(sp, l=1.0):
    o = np.zeros((int(3.4 * SR), 2), np.float32)
    for a, t, d in [(sh, 0, .40), (sh2, .64, .40), (lg, 1.33, 1.55 * l)]:
        a = rms(a, -20); a = signal.resample_poly(a, 100, int(100 * sp), axis=0)[:int(d * SR)].copy(); k = int(.03 * SR); q = int(.16 * SR); a[:k] *= np.linspace(0, 1, k)[:, None]; a[-q:] *= np.linspace(1, 0, q)[:, None]; i = int(t * SR); o[i:i + len(a)] += a
    return o
rng = np.random.default_rng(3)
def space(a, dec, wet, hi): n = int(dec * 1.6 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR / dec * 3.2)[:, None]; ir = filt(ir, 200, 2200); ir /= np.sqrt((ir ** 2).sum(0)); w = np.stack([signal.fftconvolve(a[:, c], ir[:, c]) for c in (0, 1)], 1); w[:len(a)] = w[:len(a)] * wet + a * (1 - wet); w[len(a):] *= wet; return filt(w, 200, hi)
put(rms(space(call(1.0), 1.5, .62, 1500), -33), F('CALL1'), 1, .01, .8, -.25); put(rms(space(call(1.42), .5, .18, 6000), -29), F('CALL2'), 1, .01, .3, -.15)
# музыка: тихий тёмный гул; в детском воспоминании замолкает
m = load(B + 'hidden_truth.mp3'); m = loop(m, N, 3); m = rms(filt(m, 35, 3200), -38); t = np.arange(N) / SR; q = np.interp(t, [0, 1.5, F('kids') - 1.2, F('kids') + .4, F('grab') - .3, F('grab') + 1.6, end - 2.5, end], [0, 1, 1, .0, .0, 1, 1, 0]); mix += (m * q[:, None]).astype(np.float32)
pk_ = np.abs(mix).max(); print('peak', round(float(pk_), 3), 'rms db', round(float(20 * np.log10(np.sqrt((mix ** 2).mean()))), 1)); mix = np.tanh(mix * 1.0)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', sys.argv[2]], input=mix.astype(np.float32).tobytes(), check=True)
