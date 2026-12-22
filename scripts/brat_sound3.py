# Звук глав 3–8: python3 scripts/brat_sound3.py out/brat_marks3.json public/anc/brat/mix3.wav (настоящие записи)
import os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'brat_sound.py')).read(); a = src.index('# природа'); exec(src[:a]); b = src.index("# зов:"); exec(src[b:src.index("put(rms(space(call(1.0)")])
SRC0 = 84.45; CUTS = [(108.1, .5), (109.3, .35), (140.95, .5), (172.75, .5), (195.1, 1.9), (245.25, .3), (327.95, .3)]
V = lambda s: s - SRC0 + sum(d for t, d in CUTS if s > t)
X = lambda k, f=0: (M[k] + f) / 30
def slow(a, k): return signal.resample_poly(a, 100, int(100 * k), axis=0)  # ниже и медленнее
def cave(a, wet=.3, dec=.9, hi=4500): return space(np.concatenate([a, np.zeros((int(.2 * SR), 2), np.float32)]), dec, wet, hi)
def hit(a, t, db, fi=.004, fo=.3, pan=0, wet=.28, dec=.9, hi=4500, dry=False):
    r = np.sqrt((a ** 2).mean()); g = 10 ** (db / 20) / (r + 1e-9); a = a.copy(); i = max(1, int(fi * SR)); a[:i] *= np.linspace(0, 1, i)[:, None]; o = min(len(a) // 2, int(fo * SR)); a[-o:] *= np.linspace(1, 0, o)[:, None] ** 1.4; a = a * g
    put(a if dry else cave(a, wet, dec, hi), t, 1, 0, .1, pan)
W = P + 'wind_cold.mp3'; C = B + 'crick.mp3'; L = {k: load(B + k + '.mp3') for k in ['stone_hits', 'stone_break', 'growl', 'roar', 'breath', 'splash', 'drip', 'drag', 'ignite', 'bigfire']}
c = lambda k, a, b: L[k][int(a * SR):int(b * SR)].copy()
# среда
bed(W, 0, X('cold'), -41, lo=80, hi=2300, fi=.5, fo=.8); bed(C, 0, X('voicedark'), -50, cut=(6, 21.5), lo=1800, fi=.4, fo=.5)
for a_, b_ in [('cold', 'kidknock'), ('lives', 'swept'), ('crawl', 'washed'), ('takeit', 'outday')]: bed(W, X(a_) - .2, X(b_) + .2, -45, lo=50, hi=650, fi=.4, fo=.4)  # глухой гул пещеры
for a_, b_, db in [('down', 'cloak', -41), ('startle', 'voicedark', -42), ('alive', 'mimic', -40), ('pull', 'behind', -41), ('turn', 'indoor', -41), ('run', 'snort', -40), ('slipped', 'water', -34)]: bed(P + 'fire_small.mp3', X(a_), X(b_), db, cut=(4, None), fi=.15, fo=.15)
for a_, b_ in [('cloak', 'startle'), ('kidknock', 'lives')]: bed(P + 'birds.mp3', X(a_) - .1, X(b_) + .1, -38, fi=.12, fo=.2)
for a_, b_ in [('swept', 'crawl'), ('washed', 'takeit')]: bed(B + 'stream.mp3', X(a_) - .15, X(b_) + .2, -25, cut=(12, 39), fi=.2, fo=.3)
bed(P + 'birds.mp3', X('outday') - .2, X('still'), -36, fi=.6, fo=.7); bed(W, X('still') - .3, X('campin') + .3, -40, lo=80, hi=2000, fi=.5, fo=.6); bed(P + 'birds.mp3', X('campin') - .2, V(325.7), -39, cut=(5, None), fi=.6, fo=.5)
bed(P + 'fire_small.mp3', X('campin'), X('woods'), -44, cut=(6, None), fi=.5, fo=.5); bed(W, X('woods') - .3, end, -40, lo=80, hi=2200, fi=.4, fo=1.6); bed(C, X('woods') - .1, X('final', 40), -49, cut=(6, 21.5), lo=1800, fi=.3, fo=.8)
# огонь в конце
hit(c('ignite', .2, 1.4), X('throw', 28), -25, .05, .5, hi=7000); put(rms(loop(L['bigfire'], int((X('through') - X('throw', 32)) * SR), 1), -27), X('throw', 32), 1, .5, .6, -.1); put(rms(filt(loop(L['bigfire'], int((X('outday') - X('through')) * SR), 1), 40, 900), -34), X('through') - .2, 1, .3, .8)
# капли, камень, вода
dr = L['drip']; de = np.convolve(np.abs(filt(dr, 700)).mean(1), np.ones(240) / 240, 'same'); dp, _ = signal.find_peaks(de, distance=int(.14 * SR), prominence=de.max() * .25); print('drips', len(dp))
def drip(t, db, j, pan=0): q = dp[(j * 5) % len(dp)]; hit(dr[max(0, q - 700):q + int(.1 * SR)], t, db, .003, .05, pan, wet=.42, dec=1.3, hi=6000)
for j, f_ in enumerate([6, 25, 52]): drip(X('drops', f_), -25 - j, j, [.05, -.3, .3][j])
for j, (k, f_) in enumerate([('wet', 8), ('wet', 31), ('ahead', 12), ('dark', 40), ('tempt', 30), ('breath', 26), ('gone', 12), ('someone', 12), ('drink', 34), ('drink', 47), ('notalone', 30), ('eyesee', 8), ('onepair', 34)]): drip(X(k, f_), -33, j + 3, [-.4, .3, .1][j % 3])
br_ = lambda a_, b_: c('stone_break', a_, b_)
for k, f_, db, d in [('slip', 23, -30, 1.3), ('teeter', 2, -35, .9), ('squeeze', 9, -37, .7), ('tear', 8, -34, .9), ('climb', 9, -37, .8), ('shoulders', 6, -36, .8), ('stumble', 9, -36, .7), ('reach', 7, -34, .7)]: hit(filt(br_(10.05, 10.05 + d), 250, 4200), X(k, f_), db, .02, .4, .1)
for j, f_ in enumerate([6, 19, 32]): hit(filt(c('stone_hits', [.55, 4.45, 8.35][j], [.55, 4.45, 8.35][j] + .55), 60, 1500), X('knock', f_) - .02, -23 - j * .6, .003, .3, .25, wet=.5, dec=1.7, hi=1700)
for j, f_ in enumerate([5, 17, 30]): hit(filt(c('stone_hits', [.55, 4.45, 8.35][j], [.55, 4.45, 8.35][j] + .55), 60, 1900), X('fist', f_) - .02, -29, .003, .3, .1, wet=.45, dec=1.5, hi=2200)
for j, f_ in enumerate([4, 15, 26]): hit(filt(c('stone_hits', 4.45, 4.8), 200, 5000), X('kidknock', f_) - .02, -31, .003, .2, -.1, dry=True)
hit(filt(c('stone_hits', .5, 1.5), 40, 1400), X('clamp', 13), -20, .003, .6, .05, wet=.4, dec=1.4, hi=2500); hit(filt(br_(10.05, 11.6), 200, 3500), X('clamp', 13), -30, .01, .8, .1)
hit(slow(c('drag', 3, 5.2), .72), X('push1', 6), -31, .15, .5, -.1, hi=2600); hit(slow(c('drag', 6, 7.2), .7), X('nomove', 2), -33, .05, .4, -.1, hi=2600); hit(slow(c('drag', 9, 10.6), .66), X('foot', 22), -29, .12, .3, -.1, hi=2600); hit(slow(c('drag', 12, 13.9), .62), X('rolls', 2), -26, .06, .5, -.2, hi=2800)
hit(filt(c('stone_hits', 8.3, 9.3), 40, 1200), X('rolls', 38), -24, .003, .6, -.3, wet=.4, hi=2200); hit(filt(c('stone_hits', .5, 1.3), 40, 1500), X('rolls', 24), -28, .003, .5, -.2, wet=.4, hi=2200)
for f_ in (4, 22): hit(filt(slow(c('drag', 14 + f_ / 9, 14.42 + f_ / 9), 1.25), 700, 6500), X('claws', f_), -26, .02, .16, .2, wet=.4, dec=1.2, hi=6500)  # когти по камню
hit(filt(slow(c('drag', 18, 18.4), 1.2), 700, 6000), X('hush4', 40), -36, .03, .2, .4, wet=.6, dec=1.6, hi=4000)
hit(filt(c('drag', 20, 21), 300, 3500), X('squeeze', 4), -37, .1, .5); hit(filt(c('drag', 21, 21.8), 300, 3500), X('squeeze', 32), -38, .1, .4); hit(filt(c('drag', 10, 10.8), 300, 3500), X('tear', 24), -35, .08, .4); hit(filt(c('drag', 16, 17), 300, 3500), X('shoulders', 22), -37, .1, .4)
hit(c('splash', .75, 1.9), X('water', 18), -21, .004, .7, 0, wet=.35, dec=1.3, hi=7000); hit(filt(c('splash', 2, 2.8), 500, 7000), X('drink', 3), -35, .05, .3); hit(filt(c('splash', 5, 5.5), 600, 7000), X('drink', 20), -36, .05, .3)
hit(filt(c('drag', 7.6, 8), 100, 1500), X('fall', 17), -27, .004, .25)
# зверь: рычание и тяжёлое дыхание (записи собаки и человека, замедлены)
gr = lambda a_, b_, k=.72: filt(slow(c('growl', a_, b_), k), 45, 2600)
for k, f_, a_, b_, db in [('mimic', 20, 1, 2.6, -36), ('indoor', 26, 3, 4.6, -33), ('nojump', 4, 4, 5, -31), ('stare', 6, 5, 6.2, -28), ('blocked', 30, 6, 7.6, -31), ('snort', 4, 1, 2.6, -28), ('below', 20, 2, 3.4, -38), ('under', 8, 3, 5.4, -32), ('toonarrow', 8, 6, 6.9, -37), ('twobeast', 6, 2, 3, -33), ('den', 4, 4, 5.4, -30), ('midst', 12, 5, 7.6, -33), ('shut', 32, 1, 2, -29), ('ring', 10, 3, 4.8, -33), ('onetry', 14, 6, 7.4, -36), ('shrink', 2, 4, 5.2, -29)]: hit(gr(a_, b_), X(k, f_), db, .25, .5, 0, wet=.3, dec=1.2, hi=3200)
hit(slow(c('roar', .1, 1.4), .92), X('reach', 2), -27, .03, .5, .1, wet=.3, hi=3500); hit(slow(c('roar', .2, 1), 1.15), X('shrink', 4), -30, .03, .4, .2, wet=.3, hi=3500)
br = lambda a_, d, k: filt(slow(c('breath', a_, a_ + d), k), 90, 3000)
for k, f_, a_, d, sp, db in [('nojump', 12, .45, 1.1, .68, -30), ('stare', 14, 6.2, .8, .62, -29), ('snort', 8, .45, 1.1, .62, -28), ('snort', 34, 6.2, .8, .62, -29), ('under', 44, .45, 1.1, .66, -34), ('someone', 3, .45, 1.1, .92, -31), ('someone', 29, 6.2, .8, .92, -31), ('reveal', 40, 3.15, .6, .95, -37), ('gone', 11, 6.2, .8, 1.05, -33), ('cold', 6, 3.15, .6, 1.05, -38), ('run', 20, 3.15, .6, 1.2, -36), ('again', 8, 6.2, .7, 1.1, -34), ('enter', 30, 3.15, .6, 1.05, -39)]: hit(br(a_, d, sp), X(k, f_), db, .05, .35, 0, wet=.22, hi=3600)
# шаги
st = load(P + 'steps_leaves.mp3'); e = np.convolve(np.abs(st).mean(1), np.ones(960) / 960, 'same'); pk, _ = signal.find_peaks(e, distance=int(.32 * SR), prominence=e.max() * .12)
def step(t, db, j, pan=0, hi=2100): q = pk[j % len(pk)]; put(rms(filt(st[max(0, q - int(.09 * SR)):q + int(.22 * SR)], 90, hi), db), t, 1, .02, .12, pan)
j = 0
for k, f0, f1, d, db, hi in [('down', 1, 50, 14, -33, 3500), ('slip', 0, 20, 13, -33, 3000), ('tohole', 4, 40, 12, -34, 3500), ('enter', 4, 74, 11, -34, 2500), ('cold', 4, 60, 13, -33, 2100), ('narrow', 2, 42, 12, -36, 1800), ('flee', 0, 36, 7, -30, 2300), ('crack', 0, 46, 8, -32, 2300), ('turnback', 0, 30, 7, -32, 2100), ('follow', 0, 50, 11, -34, 2100), ('meet', 0, 32, 7, -33, 2100), ('indoor', 2, 52, 10, -40, 900), ('shut', 0, 34, 11, -37, 900), ('through', 0, 52, 11, -36, 1900), ('outday', 4, 54, 13, -33, 5000), ('campin', 0, 46, 12, -33, 7000), ('before', 0, 24, 12, -35, 7000)]:
    for q in np.arange(f0, f1, d): step(X(k, q + (j * 7 % 3) - 1), db - (j * 5 % 4) * .7, j, [-.2, .2][j % 2], hi); j += 1
# голос из темноты: «Ich bin hier»
q = np.load('out/ichbinhier.npy'); q = np.stack([q, q], 1); n = int(2.4 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR / 1.5 * 3.2)[:, None]; ir = filt(ir, 180, 2000); ir /= np.sqrt((ir ** 2).sum(0)); w = np.stack([signal.fftconvolve(q[:, k], ir[:, k]) for k in (0, 1)], 1) * .55; w[:len(q)] += q * .5; w = filt(w, 170, 2800); put(w * (.32 / np.abs(w).max()), V(117.80), 1, .01, .9)
# зов в финале
put(rms(space(call(1.0), 1.7, .58, 1700), -27), X('CALL'), 1, .01, 1.2, -.12)
# музыка
m = load(B + 'hidden_truth.mp3'); o = int(20 * SR); m = loop(np.concatenate([m[o:], m[:o]]), N, 3); m = rms(filt(m, 35, 3200), -38); t = np.arange(N) / SR
K = [(0, 0), (1.2, 1), (X('call'), 1), (X('call') + .4, .2), (X('drops'), .2), (X('find'), 1), (X('cloak') - .1, .8), (X('cloak') + .2, .1), (X('startle'), .1), (X('alive'), .9), (X('hush4'), 1), (X('hush4') + .5, .15), (X('indoor'), .2), (X('indoor') + 1, 1.25), (X('slipped'), 1.25), (X('water') + .6, 0), (X('fall'), 0), (X('fall') + 1.2, 1), (X('breath'), .7), (X('gone'), .9), (X('hark'), .1), (X('kidknock'), .05), (X('lives') + .5, .9), (X('someone'), .5), (X('reveal'), 1), (X('swept'), .3), (X('crawl') + .3, 1), (X('rolls'), 1.1), (X('quiet'), .3), (X('onepair'), .4), (X('den') + .4, 1.25), (X('through'), 1.3), (X('lightahead') + .6, .5), (X('outday'), 0), (X('lookback') + .6, 0), (X('still') + .6, .7), (X('silence', 60), .7), (X('campin') + .3, 0), (X('longlook'), 0), (X('notme') + .6, .7), (X('wascave') + .6, 1.2), (X('woods'), 1), (X('final'), .5), (X('CALL') - .2, .1), (X('CALL') + 4, .5), (end - .8, .4), (end, 0)]
g = np.interp(t, [a for a, _ in K], [b for _, b in K]); assert all(K[i][0] <= K[i + 1][0] for i in range(len(K) - 1)), [k for i, k in enumerate(K[:-1]) if k[0] > K[i + 1][0]]; mix += (m * g[:, None]).astype(np.float32)
print('peak', round(float(np.abs(mix).max()), 3)); mix = np.tanh(mix)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', sys.argv[2]], input=mix.astype(np.float32).tobytes(), check=True)
