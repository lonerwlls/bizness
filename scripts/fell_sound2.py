# Звук остальных 8 минут: python3 scripts/fell_sound2.py - out/film/sfx2.wav (время — секунды озвучки; только настоящие записи)
import os, json, tempfile, sys
T0, T1 = 3092 / 30, 576.2
_m = tempfile.mktemp(); json.dump({'TOTAL': round(T1 * 30) - 3092}, open(_m, 'w')); sys.argv[1] = _m
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'brat_sound.py')).read(); exec(src[:src.index('# природа')])
FS = 'public/anc/fell/snd/'; W, G_, LK, RU, FI = FS + 'winter_wind.mp3', FS + 'gusts.mp3', FS + 'lake_ice.mp3', P + 'bush_rustle.mp3', P + 'fire_small.mp3'
_c = {}
def LD(p): return _c.setdefault(p, _load(p)) if p not in _c else _c[p]
_load = load; load = LD
def c(p, a, b, lo=None, hi=None): return filt(LD(p)[int(a * SR):int(b * SR)].copy(), lo, hi)
def hit(a, t, db, fi=.004, fo=.15, pan=0): put(rms(a, db), t - T0, 1, fi, fo, pan)
def wd(p, a, b, db, **k): bed(p, max(0, a - T0), min(T1, b) - T0, db, **k)
# ——— ветер по местам
def storm(a, b, db=-25, n=0, fi=.3, fo=.4): wd(W, a, b, db, cut=(3 + n * 7 % 40, None), lo=60, hi=6500, fi=fi, fo=fo); wd(G_, a, b, db + 1, cut=(5 + n * 11 % 30, None), lo=60, hi=6000, fi=fi, fo=fo)
storm(T0, 126.2, -24, 0, .1); storm(126, 137.2, -30, 1); storm(137, 161.9, -27, 2); storm(161.7, 193.5, -31, 3); storm(193.3, 227.7, -29, 4); storm(227.5, 255.9, -23, 5); storm(255.7, 276.7, -26, 6)
wd(W, 276.4, 319.6, -39, cut=(9, None), lo=70, hi=1400, fi=.8, fo=.5); wd(W, 319.3, 326, -37, cut=(20, None), hi=1800)
wd(W, 325.8, 328.3, -45, hi=500); storm(328.15, 330.15, -23, 1, .12, .15); wd(W, 330, 339.7, -44, cut=(30, None), hi=500); wd(W, 339.4, 346.6, -33, cut=(12, None), lo=90, hi=3500, fi=.5, fo=.6)
wd(P + 'birds.mp3', 346.3, 348.8, -38, cut=(3, None), lo=500, fi=.5, fo=.4); wd(FI, 348.5, 351, -36); wd(W, 350.8, 353, -46, hi=500)
wd(W, 352.8, 394.2, -44, cut=(26, None), lo=100, hi=2600, fi=.6); wd(W, 393.8, 420.6, -39, cut=(4, None), lo=80, hi=3000); wd(W, 420.3, 478.3, -37, cut=(40, None), lo=90, hi=3800); wd(LK, 420.4, 450.3, -42, cut=(20, 85), lo=60, hi=5000); wd(LK, 452, 478, -44, cut=(30, 85), lo=60, hi=4000)
wd(W, 478, 484, -43, cut=(12, None), lo=100, hi=2400); wd(FI, 479.6, 482.4, -42)
wd(FI, 483.6, 507.6, -33, cut=(2, None)); wd(B + 'bigfire.mp3', 507.3, 510, -36, fi=.4, fo=.9)
storm(557.05, 559.6, -24, 3, .15, .2); wd(FI, 559.4, T1, -33, cut=(12, None), fi=.2, fo=1.6)
# ——— шаги
st = LD(FS + 'snow_steps.mp3'); e = np.convolve(np.abs(st).mean(1), np.ones(1440) / 1440, 'same'); pk, _ = signal.find_peaks(e, distance=int(.6 * SR), prominence=e.max() * .06); J = [0]
def step(t, db, pan=0, d=.28, lo=None): J[0] += 7; q = pk[J[0] % len(pk)]; hit(filt(st[max(0, q - int(.1 * SR)):q + int(d * SR)].copy(), lo, 9000), max(T0, t - .06), db, .03, .14, pan)
def walk(a, b, T, db, off=0, pan=0, d=.26, lo=None):
    t = a + (T / 2 - off % (T / 2)) % (T / 2) / 30
    while t < b - .05: step(t, db, pan, d, lo); t += T / 60
walk(104.95, 106.9, 40, -28); walk(104.95, 106.9, 40, -33, 17, .4); walk(124.4, 125.5, 34, -29); walk(157.6, 158.8, 24, -24); walk(158.8, 159.95, 40, -29); walk(158.8, 159.95, 40, -32, 21, .3); walk(165.2, 167.4, 46, -28)
walk(227.6, 229, 40, -30); walk(227.6, 229, 40, -33, 21, .3); walk(248.2, 249.6, 40, -30); walk(250.4, 252.4, 40, -29); walk(250.4, 252.4, 40, -31, 20, .3); walk(252.4, 253.4, 34, -29)
walk(288.5, 290.3, 34, -31); walk(288.5, 290.3, 34, -34, 15, .3); walk(307.1, 308.8, 34, -37); walk(339.6, 342.4, 19, -31, d=.2); walk(344.8, 346.4, 32, -33)
walk(387.0, 388.2, 36, -30); walk(391.4, 393.9, 36, -29); walk(391.4, 393.9, 36, -32, 17, .3); walk(405.3, 406.5, 26, -29); walk(420.4, 422.1, 34, -35, d=.18, lo=250); walk(420.4, 422.1, 34, -37, 17, .3, .18, 250)
walk(425.1, 427.7, 40, -31, d=.2, lo=250); walk(425.1, 427.7, 40, -36, 20, .4, .2, 250); walk(439.0, 440.13, 20, -26, d=.2, lo=150); hit(c(FS + 'snow_steps.mp3', 14.2, 14.9, 300), 440.15, -27, .02, .3)
walk(476.3, 478.1, 36, -33, d=.2); walk(476.3, 478.1, 36, -35, 18, .3, .2)
for o in (0, 4, 7, 13): walk(478.1, 479.7, 20, -36, o, (o - 6) / 14, .18)
walk(557.1, 559.5, 40, -28); walk(564.4, 565.5, 28, -34, d=.22)
# ——— помощники: удар, мех, верёвка, лёд
def tock(t, db, lo=500, hi=7000, pan=0): hit(c(B + 'stone_hits.mp3', 4.42, 4.75, lo, hi), t - .02, db, .002, .2, pan)
def rust(t, db, a=0, d=.7, lo=250, hi=5000, pan=0): a = (a * 1.7) % 9; hit(c(RU, a, a + d, lo, hi), t, db, .06, d * .5, pan)
def cord(t, db, d=.5): hit(c(B + 'drag.mp3', 2 + t % 9, 2 + t % 9 + d, 500, 5000), t, db, .05, d * .5)
def snow(t, db, a=0, d=.9, lo=None, pan=0): a = 2 + (a * 2.3) % 18; hit(c(FS + 'snow_steps.mp3', a, a + d, lo, 7000), t, db, .05, d * .5, pan)
def fall(t, db, i=0): a = [1, 6, 12, 17][i % 4]; x = c(FS + 'body_snow.mp3', max(0, a - .5), min(18, a + 1.4)); hit(x[max(0, int(np.abs(x).mean(1).argmax()) - int(.05 * SR)):], t - .05, db, .01, .5)
lk = filt(LD(LK).copy(), 60, 9000); en = np.convolve(np.abs(filt(LD(LK).copy(), 400)).mean(1), np.ones(960) / 960, 'same'); lp, _ = signal.find_peaks(en, distance=int(.5 * SR), prominence=en.max() * .3); lp = sorted(lp, key=lambda i: -en[i])
def crack(j, t, db, d=1.0, lo=None, hi=None, pan=0): i = lp[j % len(lp)]; hit(filt(lk[max(0, i - int(.04 * SR)):i + int(d * SR)].copy(), lo, hi), t, db, .004, d * .6, pan)
def splash(t, db, a, d, hi=8000): x = c(FS + 'splashing.mp3', a, a + d, 60, hi); hit(x, t, db, .01, d * .5)
growl = B + 'growl.mp3'
# ——— 2: буря
hit(c(G_, 20, 22.4, 50, 6000), T0 + .05, -20, .02, 1.2); fall(103.9, -26); tock(109.5, -40, 1500); crack(6, 110.9, -34, .9, 1500); crack(8, 111.8, -36, .8, 1700); snow(117.4, -30, 2); hit(c(B + 'breath.mp3', 1, 3.2, 200, 6000), 120.6, -36, .2, .8)
rust(126.7, -31, 1); rust(128.2, -34, 2); rust(130.5, -34, 3, 1); rust(132.4, -35, 4, 1.2); rust(140.8, -31, 5); snow(145.9, -31, 5)
for t in (147.2, 148.1, 149.0, 149.8): tock(t, -29, 120, 2500); crack(int(t), t + .03, -34, .5, 1800)
crack(7, 150.5, -32, .9, 1500); crack(9, 152.6, -38, 1.2, 1800)
hit(c(RU, 3, 3.9, 200, 5000), 162.3, -24, .01, .4); snow(163.9, -30, 6, 1.1); snow(168, -28, 7); hit(c(P + 'sticks.mp3', .3, .7, 500), 170.8, -36, .01, .2)
wd(G_, 175.7, 177.4, -26, cut=(18, None), lo=200, fi=.3, fo=.6); rust(180.6, -33, 6, .9); hit(c(RU, 2.2, 2.7, 300, 6000), 182.5, -24, .005, .25); rust(183.6, -37, 7)
for i in range(5): rust(190.95 + i * .5, -38, i, .35, 900, 7000)
# волки и ревун
hit(c(growl, 1, 3.4, 50, 3000), 193.8, -27, .4, .9, .4); hit(c(growl, 6, 8.6, 50, 4000), 194.9, -22, .2, .8, .2); snow(196.6, -36, 8, .5, pan=.5); snow(197.6, -36, 9, .5, pan=-.5); snow(198.5, -35, 3, .5, pan=.3); hit(c(growl, 11, 13.6, 50, 4000), 199.6, -27, .3, .8, -.4); hit(c(growl, 15, 17, 50, 5000), 201.8, -20, .05, .6)
hit(c(B + 'breath.mp3', 4, 6.2, 200, 6000), 203, -34, .1, .6); hit(c(P + 'sticks.mp3', 1, 1.5, 800), 205.3, -39, .01, .2); cord(210.6, -34, .8)
n = int(9.4 * SR); hum = filt(loop(LD(FS + 'prop_hum.mp3'), n * 2), 70, 1100); u = np.linspace(0, 1, n); ph = np.cumsum(1 + .75 * np.minimum(1, u * 1.6)); ph = np.clip(ph, 0, len(hum) - 2).astype(int); hum = hum[ph]; rate = 1.3 + 2.6 * np.minimum(1, u * 1.5); am = np.cumsum(rate) / SR; a_ = .22 + .78 * (.5 + .5 * np.sin(2 * np.pi * am)) ** 1.6; pan_ = .35 * np.sin(2 * np.pi * am + 1); rise = np.interp(u, [0, .12, .45, .62, .9, 1], [.04, .2, .55, 1, 1, .5]); hum = hum * (a_ * rise)[:, None] * np.stack([1 - np.maximum(0, pan_), 1 + np.minimum(0, pan_)], 1); hit(hum, 212.4, -22, .3, 1.2)
wsh = filt(rms(loop(LD(G_), n), -20), 300, 3500); hit(wsh * (a_ * rise)[:, None], 212.4, -29, .3, 1.2); hit(c(B + 'roar.mp3', 0, 3, 40, 1800), 217.9, -27, .3, 1.2)
hit(c(growl, 8.6, 9.6, 200, 5000), 221.8, -33, .05, .5, .3)
for i in range(16): snow(224.4 + i * .075, -36, i, .16, 200, .4)
hit(c(FS + 'howl.mp3', .8, 5, 200, 5000), 224.9, -37, .4, 1.5, .5)
# ——— 3: пропасть
rust(236.8, -28, 1, .5); cord(238.9, -33); cord(240.9, -32, .6); cord(241.6, -32, .4); cord(242.6, -34, .6); snow(254.9, -28, 4, .8)
hit(c(FS + 'herd_snow.mp3', 12, 15, 40, 2500), 255.5, -19, .02, 1.4); fall(255.7, -20, 1); hit(c(G_, 20, 22, 100, 5000), 256.2, -23, .2, .8); hit(c(P + 'sticks.mp3', .3, 1, 60, 2500), 257.8, -20, .004, .4); cord(257.8, -23, .9); hit(c(B + 'breath.mp3', 1, 1.9, 200), 258, -30, .02, .4)
for t in (260.6, 262.0, 262.7, 263.4, 267.2): cord(t, -29, .9)
snow(264.6, -26, 9, .7); fall(264.9, -26, 2); snow(266.2, -26, 1, 1.6)
for t in (268.65, 269.85): hit(c(P + 'sticks.mp3', 1, 1.5, 300, 8000), t, -19, .002, .25); cord(t + .02, -26, .4)
hit(c(B + 'stone_break.mp3', 1, 2, 200, 5000), 272.7, -33, .01, .5); tock(273.7, -34, 200, 3000); hit(c(B + 'stone_break.mp3', 3, 4.4, 200, 5000), 275.2, -32, .01, .7); hit(c(B + 'breath.mp3', 1, 3.4, 200, 6000), 276.8, -33, .2, .8)
wd(FS + 'herd_snow.mp3', 278.8, 283.3, -40, cut=(12, 27), lo=100, hi=3000, fi=.5, fo=.6)
for i, t in enumerate((283.5, 284.1, 284.8, 285.6, 286.3)): snow(t, -34, i, .4); hit(c(B + 'stone_break.mp3', 1 + i, 1.5 + i, 400, 5000), t + .1, -41, .01, .3)
fall(291.3, -30, 3); rust(296.6, -31, 2, .8); rust(298.1, -33, 3); rust(300.2, -36, 4, 1.4); rust(303.2, -29, 5, .9); rust(304.0, -31, 6, .6); hit(c(B + 'breath.mp3', 6, 8.6, 200, 5000), 312.6, -36, .3, .8); rust(316, -40, 7, .4)
# ——— 4: нора
for i in range(7): snow(319.5 + i * .55, -27, i, .5)
hit(c(B + 'ignite.mp3', 0, 1.8, 150, 7000), 324.4, -34, .02, .5); wd(FI, 324.8, 328.2, -44, lo=300); wd(FI, 330.1, 339.5, -46, lo=300)
dr = LD(B + 'drip.mp3'); de = np.convolve(np.abs(dr).mean(1), np.ones(480) / 480, 'same'); dp, _ = signal.find_peaks(de, distance=int(.4 * SR), prominence=de.max() * .15)
for i, t in enumerate((331.03, 331.73, 332.5, 334.1, 336.4, 338.6)): q = dp[(i * 3) % len(dp)]; hit(filt(dr[max(0, q - 900):q + int(.3 * SR)].copy(), 300), t, -30, .004, .2)
wd(B + 'stream.mp3', 346.4, 348.7, -44, lo=300, hi=5000)
for i in range(4): rust(348.9 + i * .5, -39, i, .35, 900, 7000)
# утро, охота, сани, волки
wd(P + 'bird_small.mp3', 353, 357, -45, lo=1200, fi=.8, fo=.8); snow(355.1, -31, 3, 1.2)
hit(c(RU, 2.2, 2.6, 900, 7000), 361.8, -31, .01, .2); hit(c(RU, 2.4, 2.8, 900, 7000), 362.7, -31, .01, .2); cord(364.2, -35); cord(365.9, -34, .6); wd(FS + 'herd_snow.mp3', 369.1, 371.3, -41, cut=(12, 27), lo=100, hi=3000)
hit(c(FS + 'swish.mp3', 4, 5, 200, 6000), 375.75, -24, .02, .4); wd(FS + 'herd.mp3', 376.3, 379, -24, cut=(4, 11), lo=40, hi=5500, fi=.2, fo=1.4)
rust(381.1, -30, 2, .9); snow(381.7, -31, 4, .8); cord(383.4, -33, .9); cord(384.4, -34); cord(385.6, -31, .8)
for a, b in ((387.0, 389.3), (391.4, 393.9)): wd(B + 'drag.mp3', a, b, -36, cut=(3, None), lo=150, hi=3500, fi=.15, fo=.25)
snow(389.9, -29, 6, .7); hit(c(FS + 'howl.mp3', .8, 6.2, 150, 6000), 394.4, -29, .5, 1.5, .4); hit(c(B + 'breath.mp3', 6, 8, 900, 7000), 396.5, -36, .1, .4)
for i in range(8): snow(399.0 + i * .19, -37, i, .18, 200, .3)
hit(c(growl, 1, 3, 50, 4000), 399.5, -29, .2, .7, .3); hit(c(growl, 6, 8.7, 50, 4000), 402.6, -23, .2, .7, .2); hit(c(growl, 11, 12.8, 50, 5000), 407.1, -20, .1, .6, .2); hit(c(growl, 15, 16.6, 50, 5000), 408.9, -27, .2, .6, .3)
rust(410.8, -33, 1, .4); hit(c(FS + 'swish.mp3', 4, 4.9, 200, 5000), 412.05, -27, .02, .4); snow(413.6, -33, 2, .5, pan=.5)
for i in range(14): snow(414.2 + i * .085, -33, i, .16, 150, .3)
hit(c(growl, 15, 17.6, 80, 5000), 414.4, -28, .1, 1.2, .5)
# ——— 5: лёд
for f_ in (30, 66): tock(425.1 + f_ / 30, -26, 400, 6500, -.1); crack(3, 425.1 + f_ / 30, -38, .9, 700)
for j, f_ in enumerate((7, 26, 45)): tock(427.75 + f_ / 30, -22, 900, 9000); crack(4 + j, 427.75 + f_ / 30, -31, 1.0, 900)
hit(c(B + 'stone_hits.mp3', .5, 1.0, 40, 420), 432.25, -19, .003, .35); crack(0, 432.32, -25, 1.0)
crack(0, 434.75, -20, 1.4); crack(1, 435.1, -21, 1.3); crack(2, 435.6, -20, 1.3); crack(5, 436.1, -20, .9); hit(c(FS + 'ice_slab.mp3', 0, 1.6, 60, 7000), 436.4, -20, .005, .7)
splash(436.65, -15, 1.6, 2.2); hit(c(B + 'splash.mp3', 0, 2.6, 60, 8000), 436.7, -17, .01, 1); wd(FS + 'bubbles.mp3', 437.6, 440, -31, cut=(8, None), hi=3000, fi=.3, fo=.8)
hit(c(B + 'breath.mp3', 1, 2.6, 200, 6000), 441.6, -32, .1, .5); fall(443.15, -24, 1); snow(443.3, -28, 2, .7, 200)
for i, t in enumerate((444.4, 445.1, 445.75, 446.5, 447.3, 448.0)): snow(t, -29, i, .6, 250)
crack(6, 445.8, -30, .8, 800); crack(7, 447.6, -33, 1)
splash(448.55, -21, 9, .9); splash(449.05, -23, 12, .8); splash(449.5, -20, 17, 1.0)
wd(FS + 'bubbles.mp3', 450.25, 452.05, -19, cut=(26, None), lo=40, hi=1100, fi=.06, fo=.08); wd(W, 450.3, 452, -32, hi=300, fi=.05, fo=.05)
splash(452.05, -27, 20, 2.6, 6000); hit(c(FS + 'swish.mp3', 4, 4.8, 250, 5000), 452.35, -29, .02, .3); splash(454.05, -23, 23, 1.2); cord(454.4, -25, .6)
crack(1, 455.4, -19, 1.4); crack(2, 455.8, -21, 1.3); crack(0, 456.5, -23, 1.1)
for i in range(3): cord(457.4 + i * .66, -25, .6); snow(457.5 + i * .66, -29, i, .6, 250)
splash(457.8, -20, 2.4, 1.6); splash(458.6, -24, 10, 1.2, 6000)
for i, t in enumerate((459.3, 460.4, 461.2)): q = dp[(i * 5) % len(dp)]; hit(filt(dr[max(0, q - 900):q + int(.3 * SR)].copy(), 300), t, -31, .004, .2)
hit(c(B + 'breath.mp3', 1, 3.4, 350, 7000), 460.2, -31, .1, .8); [crack(6 + i, 462.3 + i * .75, -36, .8, 1700) for i in range(4)]; storm(462, 465.3, -34, 2)
hit(c(RU, 3, 4, 200, 5000), 465.55, -23, .01, .5); rust(467.6, -31, 2, 1); rust(469.6, -28, 3, 1); rust(470.4, -32, 4, .7)
for f_ in (17, 27): hit(c(B + 'stone_hits.mp3', .5, .8, 60, 700), 473.3 + f_ / 30, -29, .004, .2)
wd(B + 'drag.mp3', 476.3, 478.1, -39, cut=(3, None), lo=150, hi=3500); kl = LD(P + 'kid_laugh.mp3'); hit(filt(kl[:int(3.2 * SR)].copy(), 250, 6000), 481.9, -31, .2, .9, -.1); snow(482.6, -33, 3, .4); snow(483, -33, 5, .4)
hit(c(RU, 2.2, 3, 250, 5000), 488.25, -30, .02, .4); rust(490.6, -40, 5, .8, 700); rust(493, -38, 6, 1.6, 900, 7000)
# факты: короткие предметные звуки
cord(510, -38, .9); [snow(512.2 + i * .45, -36, i, .4, 300) for i in range(4)]; hit(c(B + 'stone_break.mp3', 2, 3.2, 400, 5000), 512.8, -37, .02, .6)
for i in range(5): cord(524.8 + i * .62, -36, .5)
hit(c(B + 'stone_hits.mp3', 4.42, 4.75, 300, 4000), 530.4, -36, .003, .2); cord(534.7, -37, 1); cord(537, -39, .8)
for i in range(3): rust(542.3 + i * .85, -37, i, .5, 900, 7000)
rust(548.3, -34, 2, .9); hit(c(B + 'drag.mp3', 3, 5, 60, 2500), 551.4, -27, .1, .8); wd(W, 549.4, 551.3, -40, lo=90, hi=3000)
wd(FI, 539.8, 542.2, -39); wd(W, 539.8, 542.2, -40, lo=90, hi=2500)
rust(561.9, -36, 4, .8, 600); snow(565.9, -34, 4, .7); rust(567.5, -34, 5, .7, 500); rust(568.6, -37, 6, .6, 500)
for i in range(4): cord(572.5 + i * .75, -38, .5)
# ——— музыка: одна тема, сила по событиям; в сценах у костра почти уходит
m = rms(filt(loop(LD(B + 'hidden_truth.mp3'), N + int(T0 * SR), 3)[int(T0 * SR):], 35, 3200), -37); t = np.arange(N) / SR + T0
K = [(T0, 1.5), (125, 1.3), (128, .5), (142, .5), (145, 1), (161, 1), (166, .7), (192, .6), (194.5, 1.5), (210, 1.7), (224, 1.7), (226.5, .5), (229, 1.1), (236, 1.4), (243, .5), (250, .7), (253.5, 1.0), (255.3, .15), (255.6, 1.9), (274, 1.9), (277, .7), (292, .6), (296, 1.1), (305, .5), (318, .7), (330, .35), (337, .6), (346, 1.2), (349, .5), (353, .0), (367, .0), (369, .8), (375.4, 1.3), (375.7, .2), (380, .4), (393, .3), (396, 1.4), (411, 1.7), (416, .3), (425, .1), (431.5, .1), (432.2, 1.6), (436.4, 2.1), (440.3, 1.3), (450, 1.8), (458.6, 1.8), (461, .7), (471, .4), (480, .0), (506, .0), (509, .9), (536, .9), (556, 1.0), (558, 1.5), (560, .8), (564, .0), (T1, 0)]
q = np.interp(t, [k for k, _ in K], [v for _, v in K]); mix += (m[:N] * q[:, None]).astype(np.float32)
print('peak', round(float(np.abs(mix).max()), 3), 'rms', round(float(20 * np.log10(np.sqrt((mix ** 2).mean()))), 1)); mix = np.tanh(mix)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', sys.argv[2]], input=mix.astype(np.float32).tobytes(), check=True)
