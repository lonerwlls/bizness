# Звук 1-й части «Dein Stamm hält dich für tot»: python3 scripts/spur_sound.py out/Fin-spur1_marks.json out/s1/sfx.wav (только настоящие записи)
import os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'brat_sound.py')).read(); exec(src[:src.index('# природа')])
FS = 'public/anc/fell/snd/'; MS = 'public/anc/maske/snd/'; SP = 'public/anc/spur/snd/'; X = lambda k, f=0: (M[k] + f) / 30
KEYS = [k for k in sorted(M, key=lambda k: M[k])]; nxt = lambda k: KEYS[KEYS.index(k) + 1]; C_ = {}
def L(p):
    if p not in C_: C_[p] = load(p)
    return C_[p]
def c(p, a, b, lo=None, hi=None): return filt(L(p)[int(a * SR):int(b * SR)].copy(), lo, hi)
def hit(a, t, db, fi=.004, fo=.15, pan=0): put(rms(a, db), max(0, t), 1, fi, fo, pan)
W, G_, RU, GR, SW = FS + 'winter_wind.mp3', FS + 'gusts.mp3', P + 'bush_rustle.mp3', P + 'steps_leaves.mp3', FS + 'swish.mp3'
def wind(a, b, db, p=W, cut=8, lo=100, hi=2600, fi=.25, fo=.35): bed(p, X(a) - (.1 if M[a] else 0), X(b) + .15, db, cut=(cut, None), lo=lo, hi=hi, fi=fi, fo=fo)
# ветер по местам
wind('empty', 'world', -36, cut=20); wind('world', 'chase', -40, cut=3, lo=140); wind('chase', 'break', -34, G_, 13, 80, 6000); wind('break', 'call', -28, G_, 30, 80, 6000, .05); wind('call', 'deep', -34, G_, 14, 100, 5000)
wind('deep', 'stand', -40, cut=26); wind('stand', 'closed', -37, cut=6); wind('pass', 'closed', -33, G_, 22, 80, 6000); wind('closed', 'three', -23, G_, 13, 60, 7000); wind('three', 'drill', -38, cut=15)
wind('drill', 'tear', -46, cut=40); wind('tear', 'jerk', -41, cut=22); wind('jerk', 'read', -43, cut=30); wind('read', 'TOTAL', -37, cut=8)
# зимний костёр
bed(P + 'fire_small.mp3', X('drill'), X('tear'), -33, cut=(4, None), fi=.2, fo=.25)
# шаги по траве
st = L(GR); e = np.convolve(np.abs(st).mean(1), np.ones(1440) / 1440, 'same'); pk, _ = signal.find_peaks(e, distance=int(.35 * SR), prominence=e.max() * .08); print('шагов', len(pk)); J = [0]
def step(t, db, pan=0, d=.24): J[0] += 5; q = pk[J[0] % len(pk)]; hit(filt(st[max(0, q - int(.07 * SR)):q + int(d * SR)], 90, 7000), t - .05, db, .02, .12, pan)
def walk(k, T, db, off=0, pan=0, b=None, d=.24):
    Z = M[nxt(k)] - M[k] if b is None else b; n = int(off / (T / 2))
    while n * T / 2 - off < Z:
        if n * T / 2 - off >= 0: step(X(k, n * T / 2 - off), db, pan, d)
        n += 1
# хромая: крепкий шаг, посох, слабый шаг
def limpw(k, T, off, db, b=None):
    Z = M[nxt(k)] - M[k] if b is None else b; n = 0
    while n * T - off < Z:
        for d_, q_, v_ in [(0, .2, 0), (.5, .16, -5)]:
            t_ = n * T - off + d_ * T
            if 0 <= t_ < Z: step(X(k, t_), db + v_, .1, q_ + .04)
        n += 1
limpw('empty', 48, 42, -32); limpw('legs', 42, 12, -27); limpw('tiny', 48, 30, -40); limpw('leave', 48, 0, -31)
walk('chase', 20, -29, 0, .1, d=.16); walk('runc', 20, -29, 4, 0, d=.16); walk('go', 34, -34, 0, 0); walk('go', 36, -36, 9, .3); walk('old', 44, -36, 0); walk('big', 33, -32, 0); walk('small', 24, -37, 0, d=.14); walk('turn', 26, -36, 0, b=39, d=.14)
bed(FS + 'herd.mp3', X('chase'), X('runc') + .4, -30, cut=(5, 8), lo=60, hi=5000, fi=.15, fo=.5)
bed(FS + 'snow_steps.mp3', X('pass'), X('closed'), -34, cut=(1, None), lo=100, hi=6000)
# зола, вещи, краска
hit(c(GR, 9, 10, 500, 7000), X('ash', 7), -34, .05, .5); hit(c(RU, 5, 5.5, 300, 5000), X('order', 3), -40, .05, .3); hit(c(GR, 11, 11.8, 900, 8000), X('touch', 10), -36, .08, .3)
hit(c(B + 'breath.mp3', .5, 1.5, 200, 5000), X('realize', 11), -30, .05, .4); hit(c(GR, 5, 5.5, 200, 4000), X('alone', 18), -33, .05, .3)
# обрыв
hit(c(B + 'stone_break.mp3', 5.9, 6.6, 60, 7000), X('crack', 8), -28, .01, .4); hit(c(B + 'stone_break.mp3', .45, 2.6, 40, 7000), X('break', 1), -20, .005, 1.0); hit(c(MS + 'rumble.mp3', .5, 4, 30, 900), X('break', 2), -24, .1, 1.8)
hit(c(MS + 'exclaim.mp3', .4, 1.45, 120, 7000), X('break', 7), -24, .01, .3); hit(c(SW, 0, .7, 200, 8000), X('lunge', 5), -27, .03, .2); hit(c(GR, 14, 14.6, 90, 5000), X('lunge', 10), -25, .02, .3)
hit(c(SW, 1, 1.6, 200, 8000), X('reach', 10), -30, .03, .2); hit(c(B + 'stone_hits.mp3', .6, 1.6, 80, 5000), X('air', 6), -26, .01, .9)
hit(c(B + 'yells.mp3', 12.6, 15.0, 150, 6000), X('call', 6), -23, .02, .6, .2); hit(c(B + 'yells.mp3', 14.4, 16.1, 200, 3500), X('hoarse', 1), -29, .02, .5, .1)
hit(c(B + 'stone_hits.mp3', 4.42, 4.9, 400, 8000), X('deep', 10), -36, .002, .3); hit(c(B + 'stone_hits.mp3', 4.42, 4.8, 500, 8000), X('silent', 38), -40, .002, .3)
hit(c(MS + 'pant.mp3', .4, 2.1, 150, 7000), X('stand', 2), -31, .1, .4); hit(c(RU, 1, 1.7, 300, 5000), X('hurt', 8), -34, .05, .3); hit(c(MS + 'pant.mp3', 5, 6.4, 150, 7000), X('hurt', 12), -31, .05, .4); hit(c(B + 'breath.mp3', 13.3, 14.2, 300, 6000), X('cold', 3), -30, .1, .4)
# сборы
hit(c(P + 'sticks.mp3', .3, .7, 500, 7000), X('take', 9), -34, .02, .2); hit(c(RU, 3, 3.8, 200, 5000), X('wrap', 2), -28, .05, .3); hit(c(P + 'sticks.mp3', 1.2, 1.6, 200, 5000), X('spearup', 14), -30, .01, .2); hit(c(RU, 7, 7.4, 300, 5000), X('missing', 6), -34, .03, .2); hit(c(RU, 8, 8.4, 300, 5000), X('missing', 20), -34, .03, .2)
hit(c(B + 'drag.mp3', 1, 2.6, 1200, 9000), X('drill', 4), -36, .1, .3)
hit(L(SP + 'melody.mp3').copy(), X('play', 12), -23, .01, .4, .15)
# зола и уголёк
for f_ in (6, 25, 44): hit(c(GR, 9 + f_ / 20, 9.5 + f_ / 20, 400, 7000), X('dig', f_), -31, .04, .2)
for f_ in (3, 20, 37): hit(c(GR, 12 + f_ / 20, 12.5 + f_ / 20, 400, 7000), X('deeper', f_), -31, .04, .2)
hit(c(MS + 'exclaim.mp3', 2.46, 2.7, 300, 7000), X('jerk', 5), -31, .005, .2)
for k_, f_ in (('ember', 32), ('ember', 50), ('glow', 10), ('glow', 26)): hit(c(B + 'breath.mp3', 10.7, 11.5, 900, 9000), X(k_, f_), -34, .1, .4)
hit(c(P + 'fire_kindling.mp3', 2, 10, 2500, 14000), X('ember', 34), -39, .6, .8); hit(c(P + 'fire_kindling.mp3', 5, 10, 2500, 14000), X('glow', 8), -38, .4, .8)
hit(c(B + 'drag.mp3', 1, 2.4, 150, 4000), X('drag', 3), -31, .1, .4); hit(c(GR, 9, 9.6, 600, 7000), X('measure', 10), -36, .05, .3); hit(c(GR, 10, 10.6, 300, 5000), X('soft', 14), -36, .05, .3); step(X('beside', 20), -28)
# музыка: крючок, обрыв, следы; под флейту молчит
m = rms(filt(loop(load(B + 'hidden_truth.mp3'), N, 3), 35, 3200), -36); t = np.arange(N) / SR; q = np.interp(t, [0, 1, X('night'), X('world') - .4, X('world') + .4, X('crack'), X('break'), X('call'), X('deep'), X('stand'), X('closed'), X('three'), X('take'), X('gap'), X('drill') - .4, X('drill') + .3, X('tear'), X('kneel'), X('ember'), X('read'), X('strange'), X('waits'), end], [.6, .9, 1.2, .9, .35, .5, 1.3, .8, .9, .6, 1.1, .5, .6, .9, .6, 0, 0, .5, .8, .6, .8, 1.0, 1.1]); mix += (m * q[:, None]).astype(np.float32)
print('peak', round(float(np.abs(mix).max()), 3), 'rms', round(float(20 * np.log10(np.sqrt((mix ** 2).mean()))), 1)); mix = np.tanh(mix)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', sys.argv[2]], input=mix.astype(np.float32).tobytes(), check=True)
