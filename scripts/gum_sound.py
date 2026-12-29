# Звук части 1 «жвачка»: python3 scripts/gum_sound.py → out/gu/sfx.wav (настоящие записи + тихая музыка Kevin MacLeod, CC BY 4.0)
import subprocess, numpy as np
from scipy import signal
from scipy.io import wavfile
SR, D = 48000, 94.4; N = int(SR * D); mix = np.zeros((N, 2)); rng = np.random.default_rng(4); C = {}
def L(p):
    if p not in C: C[p] = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).reshape(-1, 2).astype(float)
    return C[p]
F, P, B, M = 'public/anc/fell/snd/', 'public/anc/sfx_pd/', 'public/anc/brat/snd/', 'public/ameise/music/'
def flt(x, lo=None, hi=None):
    if lo: x = signal.sosfilt(signal.butter(2, lo, 'hp', fs=SR, output='sos'), x, axis=0)
    if hi: x = signal.sosfilt(signal.butter(2, hi, 'lp', fs=SR, output='sos'), x, axis=0)
    return x
def put(x, t, db, fi, fo, peak=False):
    x = x.copy(); r = np.abs(x).max() if peak else np.sqrt((x ** 2).mean()); x *= 10 ** (db / 20) / (r + 1e-9); a, b = min(len(x), int(fi * SR)), min(len(x), int(fo * SR))
    if a: x[:a] *= np.linspace(0, 1, a)[:, None] ** 1.5
    if b: x[-b:] *= np.linspace(1, 0, b)[:, None] ** 1.5
    i = max(0, int(t * SR)); n = min(len(x), N - i)
    if n > 0: mix[i:i + n] += x[:n]
def bed(p, a, b, db, cut=0, lo=None, hi=None, fi=.25, fo=.3):
    x = np.roll(L(p), -int(cut * SR) % len(L(p)), axis=0) if cut * SR > len(L(p)) * .7 else L(p)[int(cut * SR):]; n = int((b - a) * SR); x = np.tile(x, (n // len(x) + 1, 1))[:n]; put(flt(x, lo, hi), a, db, fi, fo)
def loud(p, n=12):  # самые громкие удары записи
    x = np.abs(L(p)).mean(1); e = np.convolve(x, np.ones(960) / 960, 'same'); k, _ = signal.find_peaks(e, distance=int(.3 * SR)); return sorted(k, key=lambda i: -e[i])[:n]
def hit(p, t, db, i=0, d=.4, lo=None, hi=None, fo=None): k = loud(p); k = k[i % len(k)]; put(flt(L(p)[max(0, k - int(.05 * SR)):k + int(d * SR)], lo, hi), t - .05, db, .008, fo or d * .6, True)
A, K, T = 'public/ameise/sfx/', 'public/anc/maske/snd/', 'public/tiefsee/sfx/'
SW, BD, BUB, SPL, DR, HI = F + 'swish.mp3', F + 'body_snow.mp3', F + 'bubbles.mp3', F + 'splashing.mp3', B + 'drip.mp3', T + 'hiss.mp3'
sw = lambda t, db=-18, i=0, d=.4: hit(SW, t, db, i, d, 200, 6000)
nass = lambda t, db=-15, i=0, d=.3: hit(SPL, t, db, i, d, 150, 4500)  # мокрый шлепок
dumpf = lambda t, db=-9, i=0, d=.4: hit(BD, t, db, i, d, None, 1500)
innen = lambda a, b, db=-37, cut=5: bed(T + 'uw_loop.mp3', a, b, db, cut, 40, 1400)  # гул внутри тела
nacht = lambda a, b, db=-44, cut=5: bed(A + 'amb_dawn.mp3', a, b, db, cut, 300, 7000)
# рот и глоток
nacht(0, 1.1, -38); sw(.35, -17); hit(P + 'sticks.mp3', 1.12, -9, 0, .25); dumpf(1.12, -6); nass(1.35, -15); innen(1.1, 3.4, -33)
nass(2.2, -15, 1); nass(2.75, -17, 2); nacht(3.4, 5.9); bed(BUB, 3.5, 5.7, -30, 3, None, 1500); nass(4.2, -14, 3); dumpf(5.2, -14, 1)
sw(5.95, -16, 1); innen(5.9, 10, -35, 20); nass(6.4, -20, 4); hit(SPL, 7.15, -9, 0, .8); bed(HI, 7.2, 7.9, -28, 1)
bed(T + 'creak.mp3', 7.95, 8.7, -29, 1, 80, 2500); nass(8.95, -11, 5); sw(9.0, -16, 2); hit(A + 'whoosh_deep.mp3', 10.1, -15, 0, 1.0)
# кухня
nacht(10.6, 28.7, -45, 20); hit(T + 'switch.mp3', 13.44, -10, 0, .2); sw(14.4, -20, 3); sw(15.05, -21, 4); hit(T + 'bottle.mp3', 15.94, -13, 0, .15, 700)
for i in range(7): dumpf(17.02 + i * .2, -13 + i * .5, i, .22)
for i in range(12): nass(18.95 + i * .1, -20 + (i % 3), i, .2)
nass(20.0, -12, 6); innen(18.9, 20.6, -36, 40)
put(L(K + 'laugh.mp3')[int(.3 * SR):int(2.1 * SR)], 20.62, -25, .05, .4); put(L(K + 'womlaugh.mp3')[int(.3 * SR):int(1.8 * SR)], 20.95, -27, .05, .4)
sw(23.8, -20, 5); hit(T + 'switch.mp3', 24.55, -8, 0, .2); hit(P + 'sticks.mp3', 25.5, -17, 2, .15); sw(25.75, -15, 6)
hit(A + 'whoosh_deep.mp3', 27.3, -18, 0, 1.2)
def steps(a, b, dt, db):
    t, i = a, 0
    while t < b: nass(t, db - (i % 2) * 1.5, i + 2, .16); t += dt; i += 1
steps(26.7, 28.6, .333, -22); nacht(28.7, 31.4); sw(28.75, -22, 7, .8); hit(A + 'whoosh.mp3', 30.6, -18, 0, 1.0)
innen(31.4, 42.7, -36, 50); steps(32.0, 32.95, .37, -18); bed(A + 'wind_cold.mp3', 33.26, 34.66, -31, 4, 60, 2500); bed(A + 'breath_long.mp3', 33.3, 34.6, -30, 1, 150, 8000)
bed(A + 'breath_long.mp3', 34.7, 35.5, -31, 4, 150, 6000); dumpf(35.55, -4, 1); nass(35.57, -12, 7); bed(A + 'breath_long.mp3', 36.2, 37.8, -28, 6, 100, 5000)
nass(38.25, -15, 1); sw(38.4, -18, 2); bed(F + 'gusts.mp3', 39.65, 40.7, -23, 9, 120, 7000, .04, .6); sw(39.8, -13, 0); dumpf(40.15, -13, 2)
# пол открывается, падение
bed(T + 'creak.mp3', 41.0, 42.3, -27, 3, 60, 2500); nass(41.1, -14, 3); sw(41.2, -19, 5)
bed(F + 'gusts.mp3', 42.6, 44.35, -21, 14, 120, 7000, .1, .25); hit(A + 'whoosh_deep.mp3', 42.8, -11, 0, 1.3); sw(43.4, -15, 1)
dumpf(44.4, -5, 3); nass(44.4, -13, 0); innen(44.1, 52.7, -34, 70); bed(A + 'heart.mp3', 44.6, 48, -29, 1, None, 900)
for t in (46.4, 48.4, 49.1, 50.2): bed(T + 'creak.mp3', t, t + .8, -30, t % 3, 60, 1800)
for t in (47.0, 49.6, 50.8): nass(t, -16, int(t))
for i in range(4): nass(51.85 + i * .31, -15, i + 3); 
hit(A + 'whoosh.mp3', 52.9, -16, 0, 1.0); nacht(52.7, 59.8); 
for i in range(5): hit(P + 'sticks.mp3', 53.55 + i * .2, -25, i, .06, 1500)
# стойка на руках
sw(55.75, -17, 2); dumpf(56.1, -10, 4); sw(56.55, -13, 0); dumpf(57.3, -15, 5); hit(A + 'whoosh_deep.mp3', 57.9, -10, 0, 1.5)
innen(59.8, 62.9, -34, 30)
for t in (60.15, 61.0, 61.85): nass(t, -12, int(t * 3)); bed(T + 'creak.mp3', t, t + .6, -29, t % 4, 60, 1800)
nacht(62.85, 64.15); bed(BUB, 62.9, 64.1, -31, 8, None, 1500); innen(64.15, 66, -33, 12); bed(T + 'creak.mp3', 64.2, 65.3, -28, 5, 60, 2200); nass(65.36, -8, 0); dumpf(65.36, -7, 1); hit(A + 'whoosh.mp3', 65.7, -15, 0, .8)
# озеро
see = lambda a, b, db=-33, cut=2: (bed(B + 'stream.mp3', a, b, db, cut, 80, 2600), bed(BUB, a, b, db - 5, cut + 3, None, 2500), innen(a, b, db - 3, cut + 60))
see(66.0, 74.9, -36); bed(F + 'gusts.mp3', 66.0, 69.2, -30, 24, 120, 6000, .3, .1); sw(69.17, -7, 0, .6); dumpf(69.2, -10, 2); nass(71.1, -15, 2)
for i, a in enumerate((.35, .85, 1.25, 1.75, 2.2)): hit(DR, 72.54 + a, -13, i, .2); bed(HI, 72.56 + a, 73.0 + a, -30, i + .5, 800, 12000, .01, .35)
see(74.9, 84, -33, 14); sw(75.0, -16, 4, .5); hit(A + 'splash.mp3', 75.5, -6, 0, 1.4); dumpf(75.5, -7, 0); bed(HI, 76.3, 78.6, -28, 2, 500, 10000, .4, .5); bed(BUB, 76.8, 78.6, -25, 20, None, 3500, .4)
hit(F + 'splashing.mp3', 79.52, -7, 1, 1.0); hit(A + 'splash.mp3', 79.52, -10, 0, 1.2); bed(HI, 79.7, 81.1, -27, 4, 500, 10000, .2, .5); sw(81.5, -20, 1); nass(82.0, -20, 6)
innen(84, 90.45, -35, 25); nass(84.7, -10, 3); hit(DR, 84.7, -10, 2, .3); bed(BUB, 85, 86.7, -32, 30, None, 2000); sw(86.85, -18, 3, .5); nass(87.35, -16, 5)
for i in range(6): nass(88.75 + i * .28, -19, i + 1, .15); hit(DR, 88.85 + i * .28, -19, i, .12)
see(90.4, 94.4, -36, 40); nass(90.75, -12, 2); bed(T + 'creak.mp3', 91.1, 91.9, -31, 2, 300, 4000); hit(A + 'whoosh_deep.mp3', 92.95, -13, 0, .6); hit(A + 'splash.mp3', 93.5, -3, 0, 1.0, fo=.3); dumpf(93.5, -3, 0); hit(SPL, 93.55, -6, 0, .85)
# музыка: тихо под голосом
bed(M + 'Floating_Cities.mp3', 0, 42.75, -33, 30, fi=.6, fo=.5); bed(M + 'Echoes_of_Time.mp3', 44.3, D, -33, 24, fi=1.5, fo=.8)
wavfile.write('out/gu/sfx.wav', SR, np.clip(mix, -1, 1).astype(np.float32)); print('пик', 20 * np.log10(np.abs(mix).max()), 'rms', 20 * np.log10(np.sqrt((mix ** 2).mean())))
