# Звук 1-й части «Охотника в маске»: python3 scripts/maske_sound.py out/Fin-maske1_marks.json out/m1/sfx.wav (только настоящие записи)
import os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'brat_sound.py')).read(); exec(src[:src.index('# природа')])
FS = 'public/anc/fell/snd/'; MS = 'public/anc/maske/snd/'; X = lambda k, f=0: (M[k] + f) / 30
KEYS = [k for k in sorted(M, key=lambda k: M[k])]; nxt = lambda k: KEYS[KEYS.index(k) + 1]; C_ = {}
def L(p):
    if p not in C_: C_[p] = load(p)
    return C_[p]
def c(p, a, b, lo=None, hi=None): return filt(L(p)[int(a * SR):int(b * SR)].copy(), lo, hi)
def hit(a, t, db, fi=.004, fo=.15, pan=0): put(rms(a, db), max(0, t), 1, fi, fo, pan)
W, G_, RU, GR, SW = FS + 'winter_wind.mp3', FS + 'gusts.mp3', P + 'bush_rustle.mp3', P + 'steps_leaves.mp3', FS + 'swish.mp3'
def wind(a, b, db, p=W, cut=8, lo=100, hi=2600, fi=.25, fo=.35): bed(p, X(a) - (.1 if M[a] else 0), X(b) + .15, db, cut=(cut, None), lo=lo, hi=hi, fi=fi, fo=fo)
# ветер по местам
wind('throw', 'both', -40, cut=20); wind('both', 'lake', -27, G_, 13, 60, 6000); wind('lake', 'catch', -39, cut=3, lo=140); wind('catch', 'alone', -45); wind('swipe', 'tie', -38); wind('tie', 'porter', -44, cut=30)
wind('porter', 'laugh', -32, cut=20, hi=4000); wind('laugh', 'leave', -45); wind('leave', 'lasthunt', -38, cut=12); wind('lasthunt', 'dawn', -42, cut=26); wind('dawn', 'tracks', -39, cut=6, lo=130); wind('tracks', 'crawl', -41, cut=33)
wind('crawl', 'neck', -34, G_, 22, 120, 5000); wind('neck', 'scent', -27, G_, 30, 120, 6000); wind('scent', 'whistle', -33, G_, 14, 120, 5000); wind('whistle', 'climb', -41, cut=15); wind('climb', 'black', -37, cut=22)
wind('black', 'hair', -27, G_, 13, 60, 6000, .8); wind('hair', 'TOTAL', -36, W, 40, 60, 1500)
# костёр
for a, b, db in [('catch', 'mute', -38), ('alone', 'swipe', -34), ('challenge', 'tally', -40), ('stage', 'porter', -40), ('laugh', 'leave', -40), ('lasthunt', 'dawn', -41)]: bed(P + 'fire_small.mp3', X(a), X(b), db, cut=(4, None), fi=.15, fo=.2)
# шаги по траве
st = L(GR); e = np.convolve(np.abs(st).mean(1), np.ones(1440) / 1440, 'same'); pk, _ = signal.find_peaks(e, distance=int(.35 * SR), prominence=e.max() * .08); print('шагов', len(pk)); J = [0]
def step(t, db, pan=0, d=.24): J[0] += 5; q = pk[J[0] % len(pk)]; hit(filt(st[max(0, q - int(.07 * SR)):q + int(d * SR)], 90, 7000), t - .05, db, .02, .12, pan)
def walk(k, T, db, off=0, pan=0, b=None, d=.24):
    Z = M[nxt(k)] - M[k] if b is None else b; n = int(off / (T / 2))
    while n * T / 2 - off < Z:
        if n * T / 2 - off >= 0: step(X(k, n * T / 2 - off), db, pan, d)
        n += 1
walk('shore', 33, -32); walk('second', 32, -31, 0, .3, 48); walk('whisper', 32, -33, 0, .3); walk('porter', 36, -31, 0, .1); walk('porter', 30, -36, 0, -.4); walk('porter2', 38, -30, 8); walk('dawn', 22, -33, 0, .1, d=.16); walk('dawn', 22, -35, 9, -.1, d=.16)
walk('thin', 21, -30, 0, 0, d=.16); walk('easy', 20, -30, 0, .2, d=.16); walk('climb', 30, -32, 0, .1); walk('climb', 30, -34, 12, -.1); step(X('stage', 16), -30); step(X('both', 6), -38)
# бросок
hit(c(SW, 0, .7, 200, 9000), X('throw', 24), -23, .02, .3); hit(c(RU, .3, .9, 200, 6000), X('throw', 8), -36, .1, .3, .2)
hit(c(RU, 1, 1.9, 300, 5000), X('pull', 4), -34, .1, .4); hit(c(RU, 3, 4.2, 300, 5000), X('tie', 4), -34, .1, .5)
# гроза и пума
hit(c(MS + 'thunder1.mp3', .55, 4.5), X('both', 19), -21, .003, 2.2); hit(c(B + 'growl.mp3', .2, 1.8, 60, 5000), X('snarl', 4), -24, .1, .4)
hit(c(B + 'growl.mp3', 2, 3.2, 60, 3500), X('tale', 16), -31, .2, .5, .3); hit(c(SW, .9, 1.5, 200, 8000), X('swipe', 4), -22, .02, .2); hit(c(B + 'growl.mp3', 4, 5, 70, 5000), X('swipe', 2), -26, .05, .4)
# лагерь
hit(c(RU, 5, 5.6, 300, 5000), X('catch', 7), -34, .03, .3); hit(c(P + 'sticks.mp3', .3, .9, 200, 5000), X('second', 47), -31, .02, .3, .3)
hit(c(MS + 'whisper.mp3', 1, 3.2, 250, 6000), X('whisper', 14), -37, .15, .5, -.4); hit(c(B + 'stone_hits.mp3', 4.42, 4.75, 700, 8000), X('tally', 13), -40, .002, .2)
hit(c(FS + 'drag.mp3' if os.path.exists(FS + 'drag.mp3') else B + 'drag.mp3', 1, 1.5, 900, 8000), X('tally', 14), -31, .05, .15)
for j, k in enumerate(['onehunt', 'deal', 'loot', 'myback']): hit(c(RU, 6 + j, 6.4 + j, 300, 5000), X(k, 5), -38, .03, .2)
hit(c(MS + 'laugh.mp3', 1.9, 3.7, 150, 7000), X('laugh', -1), -23, .1, .5); hit(c(B + 'stone_hits.mp3', .5, .9, 60, 900), X('shake', 8), -25, .003, .2); hit(c(RU, 9, 9.4, 200, 4000), X('shake', 8), -31, .01, .2)
hit(c(B + 'breath.mp3', 1, 3, 200, 5000), X('porter2', 4), -33, .1, .4)
# подъём, дыхание
hit(c(MS + 'pant.mp3', .4, 2.1, 150, 7000), X('thin', 2), -28, .1, .3); hit(c(MS + 'pant.mp3', 2.3, 4.4, 150, 7000), X('burn', 0), -25, .08, .4); hit(c(MS + 'pant.mp3', 5, 6.4, 150, 7000), X('easy', 2), -35, .1, .6, -.4)
hit(c(GR, 3, 4.1, 300, 7000), X('tracks', 4), -30, .1, .4); hit(c(SW, 2, 2.9, 120, 3000), X('kondor', 6), -33, .3, .5, -.2)
hit(c(FS + 'herd.mp3', 4, 5.4, 60, 5000), X('quick', 0), -34, .15, .3); hit(c(GR, 6, 6.6, 200, 6000), X('peek', 3), -33, .05, .3)
for f_ in (2, 26): hit(c(P + 'drag.mp3' if os.path.exists(P + 'drag.mp3') else B + 'drag.mp3', 2 + f_ / 20, 2.7 + f_ / 20, 250, 5000), X('crawl', f_), -31, .1, .3)
for f_ in (4, 34, 64): hit(c(GR, 8 + f_ / 30, 8.5 + f_ / 30, 250, 5000), X('scent', f_), -38, .1, .2, .5)
# свист вожака и бегство
hit(c(MS + 'whistle.mp3', 2.62, 3.9, 900, 11000), X('whistle', 4), -20, .01, .4, -.1); hit(c(MS + 'whistle.mp3', 7.55, 8.5, 900, 11000), X('alarm', 3), -29, .02, .4, .2)
bed(FS + 'herd.mp3', X('flee') - .25, X('turn') + 1.7, -20, cut=(4, 11), lo=40, hi=6000, fi=.25, fo=1.6)
hit(c(GR, 12, 12.6, 200, 5000), X('turn', 8), -34, .05, .3); hit(c(GR, 14, 14.5, 200, 5000), X('shame', 3), -32, .05, .3)
# небо
hit(c(MS + 'thunder2.mp3', .3, 7), X('black', 26), -23, .003, 3.5)
el = c(P + 'fire_kindling.mp3', 2, 4.6, 3500, 14000); hit(el, X('hair', 30), -35, .5, .3)
# музыка: в крючке, на споре и от старейшей до конца
m = rms(filt(loop(load(B + 'hidden_truth.mp3'), N, 3), 35, 3200), -36); t = np.arange(N) / SR; q = np.interp(t, [0, 1, X('lake'), X('catch') - .3, X('catch') + .6, X('stage'), X('tilt'), X('laugh') - .2, X('laugh') + .3, X('elder'), X('dawn'), X('peek'), X('whistle') - .5, X('whistle') + .1, X('flee'), X('turn'), X('stare'), X('climb'), X('black'), end], [.7, 1.1, .8, .8, 0, 0, .7, .8, 0, .6, .8, .5, .8, 0, 1.2, .9, .15, .5, 1.3, 1.4]); mix += (m * q[:, None]).astype(np.float32)
print('peak', round(float(np.abs(mix).max()), 3), 'rms', round(float(20 * np.log10(np.sqrt((mix ** 2).mean()))), 1)); mix = np.tanh(mix)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', sys.argv[2]], input=mix.astype(np.float32).tobytes(), check=True)
