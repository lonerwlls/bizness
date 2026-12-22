# Звук 1-й части: python3 scripts/fell_sound.py out/Fin-fell1_marks.json out/f1/sfx.wav (только настоящие записи)
import os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'brat_sound.py')).read(); exec(src[:src.index('# природа')])
FS = 'public/anc/fell/snd/'; X = lambda k, f=0: (M[k] + f) / 30
KEYS = [k for k in sorted(M, key=lambda k: M[k])]; nxt = lambda k: KEYS[KEYS.index(k) + 1]
L = {p: load(p) for p in [FS + 'snow_steps.mp3', FS + 'lake_ice.mp3', P + 'bush_rustle.mp3', B + 'stone_hits.mp3', B + 'stone_break.mp3', B + 'breath.mp3', B + 'splash.mp3', B + 'drag.mp3', P + 'sticks.mp3']}
def c(p, a, b, lo=None, hi=None): return filt(L[p][int(a * SR):int(b * SR)].copy(), lo, hi)
def hit(a, t, db, fi=.004, fo=.15, pan=0): put(rms(a, db), t, 1, fi, fo, pan)
W, G_, LK, RU = FS + 'winter_wind.mp3', FS + 'gusts.mp3', FS + 'lake_ice.mp3', P + 'bush_rustle.mp3'
# ветер по местам
bed(G_, 0, X('laugh') + .15, -29, cut=(13, 46), lo=60, hi=6000, fi=.15, fo=.35); bed(W, 0, X('laugh') + .1, -32, fi=.1, fo=.3)
bed(W, X('laugh') - .1, X('grab') + .3, -43, cut=(8, None), lo=90, hi=2600); bed(W, X('grab'), X('river') + .2, -37, cut=(20, None), lo=80, hi=3500)
bed(W, X('river') - .2, X('peek') + .2, -36, cut=(3, None), lo=110, hi=4200); bed(W, X('peek') - .1, X('heads') + .1, -41, cut=(30, None), lo=80, hi=2600, fo=.8)
# лагерь: костёр только там, где он есть
for a, b in [('laugh', 'fast'), ('proud', 'point'), ('rack', 'grab')]: bed(P + 'fire_small.mp3', X(a), X(b), -38, cut=(4, None), fi=.2, fo=.2)
kl = load(P + 'kid_laugh.mp3'); put(rms(filt(kl[:int(3.4 * SR)], 250, 6000), -36), X('wide', 4), 1, .15, .8, -.1)
# шаги: момент касания земли у каждой фигуры
st = L[FS + 'snow_steps.mp3']; e = np.convolve(np.abs(st).mean(1), np.ones(1440) / 1440, 'same'); pk, _ = signal.find_peaks(e, distance=int(.6 * SR), prominence=e.max() * .06); print('снежных шагов', len(pk)); J = [0]
def step(t, db, pan=0, d=.3, lo=None): J[0] += 7; q = pk[J[0] % len(pk)]; put(rms(filt(st[max(0, q - int(.1 * SR)):q + int(d * SR)], lo, 9000), db), max(0, t - .06), 1, .03, .14, pan)
def walk(k, T, db, off=0, pan=0, a=0, b=None, d=.3):
    L_ = M[nxt(k)] - M[k] if b is None else b; n = int((a + off) / (T / 2))
    while n * T / 2 - off < L_:
        if n * T / 2 - off >= a: step(X(k, n * T / 2 - off), db, pan, d)
        n += 1
walk('trudge', 46, -29, 20, -.15); walk('trudge', 46, -29, 8, .2); walk('wide', 20, -40, 0, 0, d=.16)
walk('fast', 19, -29, 0, 0, d=.2); walk('fast', 22, -36, 5, .4, d=.18); walk('scout', 19, -29, 3, .3, b=27, d=.2); hit(c(FS + 'snow_steps.mp3', .2, 1.3), X('scout', 30), -27, .02, .4, .2)
walk('off', 19, -28, 4, 0, d=.2); walk('follow', 30, -29, 0, .1); walk('legs', 21, -26, 5, 0, d=.24); walk('swift', 19, -31, 0, 0, d=.18); walk('back', 30, -33); walk('laugh2', 19, -30, 0, 0, d=.2)
walk('river', 21, -29, 0, .2, b=38, d=.2); walk('river', 26, -33, 0, .5); step(X('tug', 12), -34, .3); step(X('hold', 32), -30); step(X('hold', 12), -33, .3)
# мех, шитьё, рывок
hit(c(RU, .2, 1.3, 250, 5000), X('fur', 2), -35, .15, .4); hit(c(RU, 3, 3.6, 300, 5500), X('fur', 36), -33, .03, .2); hit(c(RU, 2.2, 2.8, 400, 5000), X('shake', 8), -39, .1, .3)
for f_ in (8, 27, 46): hit(c(RU, 5 + f_ / 40, 5.35 + f_ / 40, 900, 7000), X('sew', f_), -39, .03, .15)
hit(c(RU, 4, 4.7, 200, 5000), X('tug', 20), -28, .02, .3, -.1); hit(filt(load(G_)[int(20 * SR):int(22.2 * SR)], 90, 5000), X('belly', 0), -31, .1, .9)
hit(c(RU, 6, 6.4, 300, 5000), X('under', 6), -33, .02, .2); hit(c(P + 'sticks.mp3', .3, .8, 300, 6000), X('rack', 14), -36, .01, .2, -.2)
hit(c(FS + 'snow_steps.mp3', 4.05, 4.6), X('grab', 13), -27, .02, .25); hit(c(RU, 7, 7.3, 200, 3000), X('grab', 8), -34, .01, .15)
hit(c(B + 'breath.mp3', 1, 3.2, 200, 6000), X('hot', 0), -35, .1, .5)
# лёд
lk = filt(L[LK], 60, 9000); en = np.convolve(np.abs(filt(L[LK], 400)).mean(1), np.ones(960) / 960, 'same'); lp, _ = signal.find_peaks(en, distance=int(.5 * SR), prominence=en.max() * .3); lp = sorted(lp, key=lambda i: -en[i]); print('треск льда', [round(i / SR, 1) for i in lp[:10]])
def crack(j, t, db, d=1.0, lo=None, hi=None, pan=0): i = lp[j % len(lp)]; hit(filt(lk[max(0, i - int(.04 * SR)):i + int(d * SR)], lo, hi), t, db, .004, d * .6, pan)
bed(LK, X('ice') - .1, X('peek'), -41, cut=(20, 85), lo=60, hi=5000)
def tock(t, db, hi=8000, lo=500, pan=0): hit(c(B + 'stone_hits.mp3', 4.42, 4.75, lo, hi), t - .02, db, .002, .2, pan)
for f_ in (20, 44): tock(X('knock', f_), -26, 6500, 400, -.05); crack(3, X('knock', f_), -38, .9, 700)
for j, f_ in enumerate((9, 28, 47)): tock(X('bright', f_), -23, 9000, 900); crack(4 + j, X('bright', f_), -31, 1.0, 900)
for f_ in (11, 32): hit(c(B + 'stone_hits.mp3', .5, 1.0, 40, 420), X('dull', f_) - .02, -21, .003, .3)
crack(0, X('dull', 12), -28, .7); crack(0, X('dull', 31), -23, 1.5); crack(1, X('dull', 34), -24, 1.6); hit(c(B + 'splash.mp3', 2, 2.9, 300, 5000), X('dull', 38), -34, .1, .5)
crack(2, X('ice', 6), -33, 1.0); crack(6, X('freeze', 21), -36, .8, 1500); hit(c(P + 'sticks.mp3', 1, 1.6, 2500), X('freeze', 21), -40, .05, .3)
# олени, ползком
for a, b, db in [('rentier', 'rack', -44), ('herd', 'lie', -40)]: bed(FS + 'herd_snow.mp3', X(a), X(b), db, cut=(12, 27), lo=100, hi=3500, fi=.4, fo=.5)
hit(c(FS + 'snow_steps.mp3', 14.2, 15), X('lie', 12), -29, .05, .3); hit(c(FS + 'snow_steps.mp3', 17.1, 18.2), X('lie', 26), -28, .05, .4)
for j, (k, f_) in enumerate([('peek', 4), ('creep', 5), ('creep', 28), ('creep', 47), ('elbow', 4), ('elbow', 17), ('knee', 6), ('pov', 8), ('raise', 6)]): hit(c(FS + 'snow_steps.mp3', 20 + j * 2.3, 20.8 + j * 2.3), X(k, f_), -31, .12, .35)
# тишина у стада → гул → стена бури
bed(W, X('heads', 25), X('rise') + .4, -44, cut=(40, None), hi=700, fi=1.2, fo=.4)
bn = int((end - X('confused') + .1) * SR); w = rms(loop(load(G_)[13 * SR:46 * SR], bn), -22) + rms(loop(load(W), bn), -24); q = np.interp(np.arange(bn) / SR, [0, X('rise') - X('confused'), X('flee') - X('confused'), X('hit') - X('confused'), X('hit') - X('confused') + 1.6, bn / SR], [.02, .07, .3, .5, .95, 1]); put(w * q[:, None], X('confused') - .1, 1, .3, .12)
bed(FS + 'herd.mp3', X('flee') - .5, X('hit') + 1.0, -21, cut=(4, 11), lo=40, hi=5500, fi=.35, fo=1.0); bed(FS + 'herd_snow.mp3', X('flee') - .2, X('hit') + .8, -27, cut=(2, 8), fo=.9)
# музыка: в крючке и от реки до бури
m = rms(filt(loop(load(B + 'hidden_truth.mp3'), N, 3), 35, 3200), -37); t = np.arange(N) / SR; q = np.interp(t, [0, 1, X('laugh') - .3, X('laugh') + .5, X('hunger') - .5, X('grab') + 1, X('heads'), X('heads') + .8, X('rise'), X('hit'), end], [.6, 1, 1, 0, 0, .7, 1, .25, 1, 1.5, 1.5]); mix += (m * q[:, None]).astype(np.float32)
print('peak', round(float(np.abs(mix).max()), 3), 'rms', round(float(20 * np.log10(np.sqrt((mix ** 2).mean()))), 1)); mix = np.tanh(mix)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', sys.argv[2]], input=mix.astype(np.float32).tobytes(), check=True)
