# Звук главы 2: python3 scripts/brat_sound2.py marks2.json public/anc/brat/mix2.wav (настоящие записи)
import os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'brat_sound.py')).read(); exec(src[:src.index('# природа')])
W = P + 'wind_cold.mp3'; C = B + 'crick.mp3'
bed(W, 0, F('memory') + .1, -42, lo=90, hi=2600, fi=.2, fo=.3); bed(W, F('wear') - .1, end, -41, lo=70, hi=1900, fi=.4, fo=2)
bed(C, 0, F('hush') + .25, -48, cut=(6, 21.5), lo=1800, fi=.2, fo=.35)  # на слове «тишина» сверчки замолкают
bed(P + 'fire_small.mp3', 0, F('memory') + .05, -41, cut=(4, None), fi=.2); bed(P + 'fire_small.mp3', F('wear'), end - 1.6, -42, cut=(5, None), fo=1)
bed(B + 'stream.mp3', F('gorge') - .1, F('memory'), -50, cut=(5, 39), hi=900, fi=1, fo=.2); bed(B + 'stream.mp3', F('wear'), end, -51, cut=(9, 39), hi=800, fi=.6, fo=2)
bed(P + 'birds.mp3', F('memory') - .1, F('flood') + .1, -39, fi=.1, fo=.2); bed(B + 'stream.mp3', F('flood') - .15, F('wear') + .25, -24, cut=(12, 39), fi=.25, fo=.35)
r = load(P + 'bush_rustle.mp3'); put(rms(filt(r[:int(1.7 * SR)], 120, 7000), -31), F('pov') + .15, 1, .1, .6, -.3); put(rms(filt(r[int(3 * SR):int(4.2 * SR)], 120, 7000), -37), F('branch') + 1.0, 1, .1, .5, -.3)
st = load(P + 'steps_leaves.mp3'); e = np.convolve(np.abs(st).mean(1), np.ones(960) / 960, 'same'); pk, _ = signal.find_peaks(e, distance=int(.32 * SR), prominence=e.max() * .12)
def step(t, db, j, pan=0): c = pk[j % len(pk)]; put(rms(st[max(0, c - int(.09 * SR)):c + int(.24 * SR)], db), t, 1, .02, .12, pan)
j = 0
for a, b, d, db in [('swallow', 'camp', 12, -32), ('pov', 'stones', 13, -29), ('deeper', 'gorge', 11, -31)]:
    for q in np.arange(M[a] + 6, M[b] - 2, d): step((q + (j * 7 % 3) - 1) / 30, db - (j * 5 % 4) * .7, j, [-.2, .2][j % 2]); j += 1
for a, n, d, off in [('branch', 4, 12, 2), ('rim', 2, 11, 2)]:
    for k in range(n): step((M[a] + off + k * d) / 30, -31 - k, j, .2); j += 1
s = load(P + 'sticks.mp3'); se = np.convolve(np.abs(s).mean(1), np.ones(480) / 480, 'same'); sp, _ = signal.find_peaks(se, distance=int(.1 * SR), prominence=se.max() * .15); print('sticks', len(sp))
for k, (t, db) in enumerate([(F('lift') + .3, -36), (F('lift') + .62, -38), (F('wear') + .7, -37)] + [(F('heard') + .45 + k * .17 + (k * 7 % 5) * .03, -36 - k * 1.2) for k in range(4)] + [(F('chasm') + .25 + k * .21 + (k * 5 % 4) * .04, -37 - k * 1.5) for k in range(5)]):
    c = sp[(k * 3) % len(sp)]; put(rms(filt(s[max(0, c - 700):c + int(.16 * SR)], 400, 6000 - k * 200), db), t, 1, .004, .09, .1)
rng = np.random.default_rng(3); q = np.load('out/hilf.npy'); q = np.stack([q, q], 1)  # голос брата из глубины
n = int(2.4 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR / 1.5 * 3.2)[:, None]; ir = filt(ir, 180, 2000); ir /= np.sqrt((ir ** 2).sum(0)); w = np.stack([signal.fftconvolve(q[:, c], ir[:, c]) for c in (0, 1)], 1) * .6; w[:len(q)] += q * .5
w = filt(w, 170, 2600); w[:len(q)] ; put(w * (.30 / np.abs(w).max()), F('help') / 1 - .18, 1, .01, .9)
m = load(B + 'hidden_truth.mp3'); m = loop(np.concatenate([m[int(52.6 * SR) % len(m):], m[:int(52.6 * SR) % len(m)]]), N, 3); m = rms(filt(m, 35, 3200), -38); t = np.arange(N) / SR
g = np.interp(t, [0, .6, F('hush'), F('hush') + .8, F('branch'), F('memory') - .1, F('memory') + .3, F('flood'), F('wear') + .8, F('heard') + .4, F('chasm') + .2, F('knows') + .5, end - 2.2, end], [0, 1, 1, .35, 1, 1, .1, .1, 1, 1, .12, 1, 1, 0]); mix += (m * g[:, None]).astype(np.float32)
print('peak', round(float(np.abs(mix).max()), 3)); mix = np.tanh(mix)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', sys.argv[2]], input=mix.astype(np.float32).tobytes(), check=True)
