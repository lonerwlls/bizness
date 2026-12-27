# Звук части 1 «иглу»: python3 scripts/iglu_sound.py → out/ig/sfx.wav (настоящие записи + тихая музыка Kevin MacLeod, CC BY 4.0)
import subprocess, numpy as np
from scipy import signal
from scipy.io import wavfile
SR, D = 48000, 88.9; N = int(SR * D); mix = np.zeros((N, 2)); rng = np.random.default_rng(4); C = {}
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
    x = L(p)[int(cut * SR):]; n = int((b - a) * SR); x = np.tile(x, (n // len(x) + 1, 1))[:n]; put(flt(x, lo, hi), a, db, fi, fo)
def loud(p, n=12):  # самые громкие удары записи
    x = np.abs(L(p)).mean(1); e = np.convolve(x, np.ones(960) / 960, 'same'); k, _ = signal.find_peaks(e, distance=int(.3 * SR)); return sorted(k, key=lambda i: -e[i])[:n]
def hit(p, t, db, i=0, d=.4, lo=None, hi=None, fo=None): k = loud(p); k = k[i % len(k)]; put(flt(L(p)[max(0, k - int(.05 * SR)):k + int(d * SR)], lo, hi), t - .05, db, .008, fo or d * .6, True)
W, G, ST, BD, SW, ICE, BR = F + 'winter_wind.mp3', F + 'gusts.mp3', F + 'snow_steps.mp3', F + 'body_snow.mp3', F + 'swish.mp3', F + 'ice_slab.mp3', B + 'stone_break.mp3'
wind = lambda a, b, db, cut=5, p=W, **k: bed(p, a, b, db, cut, 90, 5000, **k)
wind(0, 2.9, -27, fo=1.0); wind(2.0, 5.4, -44, 9, fi=.8, fo=.7); wind(4.7, 9.95, -31, 12, fi=1.0); wind(9.9, 18, -29, 20); bed(G, 0, 2.9, -33, 8, 90, 6000, fo=1.0); bed(G, 7.6, 18, -35, 12, 90, 6000)
wind(17.9, 19.0, -30, 30); wind(18.8, 30.3, -45, 34, ); wind(30.3, 34.1, -26, 44, fo=1.1); bed(G, 30.3, 34.0, -32, 26, 90, 6000, fo=1.0); wind(33.2, 37, -41, 50, fi=.8); wind(37, 42.9, -36, 15); wind(42.9, 49, -38, 22); wind(57.6, 60.5, -40, 30); wind(64.1, 73.8, -38, 3); wind(73.7, 80.5, -37, 33); wind(80.5, 82.7, -38, 41); wind(82.7, 86.5, -28, 10); wind(86.4, D, -36, 24, fo=.8)
fire = lambda a, b, db, cut=2: bed(P + 'fire_small.mp3', a, b, db, cut, 80, 9000)
bed(P + 'fire_small.mp3', 2.1, 5.6, -31, 2, 80, 9000, fi=.8, fo=.8); bed(P + 'fire_small.mp3', 5.0, 7.7, -39, 9, 80, 9000, fi=.6); fire(18.7, 27.2, -34, 8); fire(21.8, 22.35, -25, 20); bed(P + 'fire_small.mp3', 33.2, 37, -36, 14, 80, 9000, fi=1.0); fire(40.6, 42.9, -38, 3); fire(43, 47.6, -40, 9); fire(73.8, 80.5, -40, 20)
# шаги
def steps(a, b, dt, db, off=0):
    t, i = a + off, 0
    while t < b: hit(ST, t, db - (i % 2) * 1.5, i, .32); t += dt; i += 1
steps(.85, 2.7, .893, -12); steps(37.35, 38.4, .77, -16); steps(42.0, 42.1, .71, -15); steps(67.73, 70.5, .667, -17); steps(67.43, 70.5, .667, -18)
bed(B + 'drag.mp3', 67.35, 70.55, -36, 4, 200, 6000)
# ткань, взмахи, переходы
for t, db in [(3.1, -16), (3.9, -15), (13.95, -24), (30.28, -24), (43.35, -19), (45.9, -18), (57.8, -18), (64.45, -15), (65.45, -18), (72.6, -18), (72.75, -20), (80.55, -16), (24.0, -20), (47.65, -17), (48.7, -17), (62.0, -20), (17.95, -19), (78.5, -22)]: hit(SW, t, db, int(t * 7) % 6, .45, 150, 9000)
# иней и лёд, дыхание
bed(F + 'lake_ice.mp3', 10.4, 11.8, -30, 12, 900, 12000); bed(F + 'lake_ice.mp3', 15.7, 17.9, -31, 30, 900, 12000); bed(F + 'lake_ice.mp3', 25.2, 27.9, -30, 40, 60, 4000); bed(F + 'lake_ice.mp3', 82.9, 84.7, -33, 22, 900, 12000)
bed(B + 'breath.mp3', 11.9, 14, -28, 2, 150, 9000)
for i, t in enumerate([14.2, 14.58, 15.0]): hit(BD, t, -7, i, .28, None, 1400)
# вещи падают
hit(P + 'sticks.mp3', 21.32, -14, 2, .12, 1500); hit(SW, 21.45, -18, 3, .4, 200)
for i in range(6): hit(B + 'stone_hits.mp3', 22.42 + i * .085, -13 - i, i, .25)
hit(P + 'sticks.mp3', 23.1, -13, 0, .5); hit(P + 'sticks.mp3', 23.5, -17, 1, .4)
bed(F + 'bubbles.mp3', 27.6, 30.4, -27, 1, None, 2200, .4, .3)
# шапка, утро
hit(SW, 35.4, -17, 5, .4, 200, 5000)
# пила: ход 26 рад/с
for i in range(6): put(flt(L(ST)[int((3 + i * 1.1) * SR):int((3.13 + i * 1.1) * SR)], 1200, 9000), 39.9 + i * .121, -25, .02, .05)
hit(BR, 40.62, -9, 0, .8); hit(ICE, 40.7, -15, 0, .7)
hit(BD, 44.03, -14, 5, .25, None, 1800); hit(P + 'sticks.mp3', 46.58, -17, 3, .12, 900)
bed(F + 'lake_ice.mp3', 47.7, 57.6, -37, 50, 700, 9000)
for i in range(9): hit(ICE, 53.05 + i * .07, -20 - i * .6, i, .22, 900)
for i in range(4): hit(ICE, 56.55 + i * .07, -17, i + 2, .3, 500)
hit(BD, 65.02, -7, 0, .8, None, 3000); hit(BD, 65.9, -15, 2, .4)
for i in range(16): hit(BD, 70.62 + i * .108, -19 + (i % 3), i, .16, 200, 3500)
hit(ST, 73.05, -13, 0, .3); hit(ST, 73.2, -13, 3, .3); hit(ST, 74.5, -20, 4, .3)
hit(BD, 82.1, -5, 1, .9, None, 4000)
# музыка: тихо под голосом
bed(M + 'Lightless_Dawn.mp3', 0, 37.6, -33, 20, fi=1.2, fo=2.5); bed(M + 'Floating_Cities.mp3', 36.5, 81.9, -34, 8, fi=2, fo=.5); bed(M + 'Lightless_Dawn.mp3', 82.6, D, -31, 60, fi=.8, fo=1.2)
wavfile.write('out/ig/sfx.wav', SR, np.clip(mix, -1, 1).astype(np.float32)); print('пик', 20 * np.log10(np.abs(mix).max()), 'rms', 20 * np.log10(np.sqrt((mix ** 2).mean())))
