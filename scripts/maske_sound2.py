# Звук 2–7-й частей «Охотника в маске» (1:56.9–конец): python3 scripts/maske_sound2.py out/m2/sfx.wav — времена берёт прямо из планов p2…p7
import json, os, re, sys
T0, END = 116.9, 588.4; R_ = {}
for p in range(2, 8):
    s = open(f'src/maske/p{p}.tsx').read(); i = s.index(f'export const PLAN{p}'); s = s[i:s.index(']];', i) + 2]
    for t, k in re.findall(r'\[(\d+\.?\d*), .*?"(\w+)"\](?=[,\]])', s): R_[k + (f'_{p}' if k in R_ else '')] = float(t)
R_['funny'] = T0; R_['TOTAL'] = END; OUT = sys.argv[1]; json.dump({k: (v - T0) * 30 for k, v in R_.items()}, open('out/m2/marks_all.json', 'w')); sys.argv = ['', 'out/m2/marks_all.json', OUT]
SRC = open('scripts/maske_sound.py').read(); exec(SRC[SRC.index('import os'):SRC.index('# ветер по местам')])
exec(SRC[SRC.index('# шаги по траве'):SRC.index("walk('shore'")])
def c(p, a, b, lo=None, hi=None): a_ = a % max(.01, len(L(p)) / SR - (b - a)); return filt(L(p)[int(a_ * SR):int((a_ + b - a) * SR)].copy(), lo, hi)
A = lambda t: t - T0  # секунда озвучки → секунда дорожки
def w(a, b, db, p=W, cut=8, lo=100, hi=2600, fi=.3, fo=.4): bed(p, X(a), X(b) + .2, db, cut=(cut, None), lo=lo, hi=hi, fi=fi, fo=fo)
# ——— ветер и погода по местам
w('funny', 'knock', -31, G_, 13, 60, 6000); w('knock', 'smoking', -25, G_, 24, 60, 6000); w('smoking', 'still', -35, W, 20); w('still', 'paw', -47, W, 30, fo=.8); w('paw', 'leap', -40, W, 36); w('leap', 'maskgr', -36, W, 12); w('maskgr', 'grave', -42, W, 26)
w('grave', 'without', -32, W, 5, 120, 3000); w('without', 'standup', -42, W, 30); w('standup', 'night', -38, W, 14); w('night', 'dawn', -47, W, 34); w('dawn', 'hoofs', -37, W, 9, 120, 3200); w('hoofs', 'firew', -37, W, 22, 120, 3200); w('firew', 'story', -46, W, 30)
w('story', 'digw', -40, W, 16); w('digw', 'load', -38, W, 6, 130, 3000); w('load', 'walk7', -42, W, 24); w('walk7', 'TOTAL', -33, W, 40, 100, 3000)
bed(MS + 'rain.mp3', X('knock') + .2, X('smoking') + 1.5, -26, cut=(.3, 5.3), lo=900, hi=12000, fi=.5, fo=2.2); bed(B + 'stone_hits.mp3', X('knock') + .2, X('strike'), -36, cut=(.2, None), lo=2500, hi=9000, fi=.4, fo=.6)
bed(MS + 'rumble.mp3', X('knock'), X('still') + 1, -31, cut=(8, None), lo=35, hi=900, fi=.6, fo=2.5)
# удары грозы
hit(c(MS + 'thunder2.mp3', 6, 10), X('push'), -30, .3, 2); hit(c(MS + 'thunder1.mp3', .5, 6.5), X('strike', 3), -15, .002, 3.8); hit(c(B + 'stone_break.mp3', 0, 1.6), X('strike', 4), -21, .002, .8); hit(c(MS + 'thunder2.mp3', 9, 13), X('compare'), -34, .5, 2.5)
hit(c(FS + 'body_snow.mp3', 6.4, 7), X('down', 6), -28, .02, .3); hit(c(RU, 1, 1.8, 200, 5000), X('push', 4), -31, .05, .4)
bed(P + 'fire_kindling.mp3', X('smoking'), X('tremble'), -37, cut=(2, None), lo=500, fi=.2, fo=.6)
# ——— пума
hit(c(GR, 3, 3.5, 300, 7000), X('paw', 8), -34, .05, .2); hit(c(B + 'drip.mp3', 0, 1.6, 300, 8000), X('waterin', 6), -30, .02, .6); hit(c(B + 'growl.mp3', 1, 3, 60, 3000), X('onrock', 6), -29, .4, .7); hit(c(B + 'growl.mp3', 6, 8, 60, 4000), X('eyesp', 6), -25, .2, .5)
for f_ in (6, 22, 40, 58): hit(c(GR, 6 + f_ / 20, 6.3 + f_ / 20, 90, 3500), X('foll', f_), -36, .05, .15)
hit(c(SW, .9, 1.4, 200, 8000), X('spearup', 4), -29, .03, .2); hit(c(B + 'breath.mp3', 1, 2.6, 200, 5000), X('norun', 0), -31, .1, .4); hit(c(B + 'yells.mp3', .1, 1.5, 150, 6000), X('shout', 4), -25, .03, .4); hit(c(B + 'growl.mp3', 11, 13, 60, 4000), X('hesit', 6), -26, .2, .5)
bed(B + 'drag.mp3', X('beat'), X('leap'), -46, cut=(0, None), lo=40, hi=200)
hit(c(B + 'roar.mp3', 0, 2), X('leap', 4), -18, .03, .8); hit(c(SW, 0, .7, 150, 7000), X('leap', 16), -24, .02, .3); hit(c(SW, .9, 1.6, 200, 9000), X('between', 4), -22, .02, .3); hit(c(B + 'growl.mp3', 8.7, 10, 60, 6000), X('claws', 0), -20, .03, .4); hit(c(RU, 3, 3.6, 500, 9000), X('claws', 7), -23, .01, .3)
hit(c(SW, 2, 2.7, 200, 8000), X('stone', 6), -25, .02, .2); hit(c(B + 'stone_hits.mp3', .5, .95, 100, 7000), X('stone', 20), -20, .002, .25); hit(c(B + 'growl.mp3', 18.2, 19.6, 200, 9000), X('hiss', 1), -20, .02, .4)
bed(GR, X('away'), X('lies'), -29, cut=(2, 9), lo=120, hi=6000, fo=.8); hit(c(FS + 'body_snow.mp3', 12.4, 13.1, 60, 3500), X('kneel', 8), -30, .02, .3); hit(c(MS + 'pant.mp3', .4, 2, 150, 6000), X('waited', 0), -33, .1, .4)
hit(c(RU, 5, 5.7, 300, 6000), X('turnh', 14), -31, .05, .3)
# ——— тайна Найры
hit(c(B + 'stone_hits.mp3', 4.42, 4.75, 300, 5000), X('dropm', 16), -31, .002, .25); hit(c(B + 'stone_hits.mp3', 1.5, 1.9, 200, 5000), X('grave', 16), -30, .002, .25); hit(c(RU, 7, 7.7, 300, 5000), X('puton', 10), -32, .1, .4); hit(c(RU, 9, 10, 300, 5000), X('standup', 10), -31, .1, .4); hit(c(RU, 1, 1.7, 700, 8000), X('wrap', 6), -31, .05, .3)
hit(c(RU, 3, 3.6, 300, 5000), X('takesp', 10), -32, .05, .3); hit(c(P + 'sticks.mp3', .3, .8, 600, 7000), X('hook', 14), -31, .01, .2); hit(c(SW, .9, 1.7, 150, 6000), X('long', 10), -29, .1, .3); hit(c(SW, .1, .7, 250, 9000), X('fast', 6), -25, .02, .3); hit(c(P + 'sticks.mp3', 1.2, 1.6, 300, 6000), X('elbow', 8), -36, .02, .15)
hit(c(B + 'breath.mp3', 1, 3, 200, 5000), X('exhale', 0), -28, .15, .5)
for k, f_ in (('throw1', 24), ('throw2', 20), ('throw3', 25)): hit(c(SW, 0, .7, 200, 9000), X(k, f_), -23, .02, .3)
hit(c(GR, 9, 9.4, 100, 4000), X('miss1', 9), -27, .005, .25); hit(c(B + 'stone_hits.mp3', 2.5, 2.9, 300, 8000), X('miss2', 9), -24, .002, .25); hit(c(FS + 'body_snow.mp3', 6.45, 6.9, 80, 3500), X('hit', 5), -21, .003, .25); hit(c(P + 'kid_laugh.mp3', 0, .01), 0, -90)
hit(c(GR, 12, 12.4, 90, 4000), X('jump', 22), -28, .01, .2); hit(c(GR, 13, 13.4, 90, 4000), X('jump', 40), -31, .01, .2)
# ——— горячий источник
bed(B + 'stream.mp3', X('night'), X('dawn'), -37, cut=(1, None), lo=250, hi=6000, fi=.6, fo=.6); bed(B + 'crick.mp3', X('night'), X('smell'), -46, cut=(0, None), lo=1500, fi=.8, fo=1.2)
hit(c(B + 'splash.mp3', 1.2, 2.4, 150, 7000), X('feet2', 6), -31, .05, .5); hit(c(B + 'breath.mp3', 1, 3, 200, 4500), X('ahh', 4), -30, .2, .7); hit(c(B + 'yells.mp3', .1, .9, 200, 4000), X('yell', 5), -31, .03, .4)
hit(c(FS + 'splashing.mp3', 4.4, 6, 150, 9000), X('splsh', 6), -21, .02, .6); hit(c(FS + 'splashing.mp3', 6, 7.2, 200, 9000), X('drench', 2), -26, .02, .5); hit(c(MS + 'womlaugh.mp3', 1.4, 3.6, 200, 8000), X('laughs', 0), -26, .05, .4)
hit(c(RU, 5, 5.5, 300, 5000), X('lift', 8), -32, .05, .2); hit(c(GR, 4, 4.4, 200, 5000), X('moves', 14), -35, .05, .2); hit(c(FS + 'herd.mp3', 4, 5, 400, 6000), X('eat'), -90)
for f_ in (4, 18, 33): hit(c(B + 'drip.mp3', .1, .4, 500, 7000), X('lick', f_), -36, .02, .15)
for f_ in (6, 24, 44): hit(c(GR, 6 + f_ / 22, 6.3 + f_ / 22, 150, 4500), X('leave', f_), -37, .05, .15)
# ——— последняя охота
hit(c(MS + 'jog.mp3', 1, 4.2, 100, 6000), X('nrun', 2), -29, .05, .4); hit(c(MS + 'jog.mp3', 5, 6.4, 100, 6000), X('nrun2', 0), -26, .05, .3); hit(c(GR, 14, 14.8, 200, 5000), X('lies_5', 8), -31, .05, .3)
hit(c(B + 'yells.mp3', 12.5, 13.9, 150, 7000), X('scream', 2), -23, .03, .4); bed(FS + 'herd.mp3', X('hturn'), X('again') + 1.5, -20, cut=(4, 11), lo=40, hi=6000, fi=.9, fo=1.6)
hit(c(SW, 0, .7, 200, 9000), X('loose', 12), -20, .02, .3); hit(c(FS + 'body_snow.mp3', 6.4, 7, 60, 3500), X('hit5', 6), -20, .003, .35); hit(c(SW, .9, 1.6, 200, 9000), X('again', 14), -22, .02, .3); hit(c(FS + 'body_snow.mp3', 12.4, 13.1, 60, 3500), X('again', 32), -23, .003, .35)
hit(c(MS + 'womlaugh.mp3', 3.3, 5, 200, 8000), X('hooray', 6), -26, .05, .4); hit(c(MS + 'exclaim.mp3', .4, 1.9, 200, 5000), X('mencu', 2), -32, .05, .4, .3); hit(c(RU, 1, 2, 300, 6000), X('pull', 4), -28, .05, .3); hit(c(RU, 7, 7.8, 300, 6000), X('don', 6), -30, .05, .3)
hit(c(MS + 'jog.mp3', 7, 9, 100, 6000), X('uphill', 0), -28, .05, .3); hit(c(MS + 'exclaim.mp3', .4, 1.9, 150, 4500), X('mwave', 4), -27, .05, .4, .2); hit(c(SW, .9, 1.7, 150, 8000), X('swing', 14), -24, .05, .3); hit(c(B + 'stone_hits.mp3', .5, .9, 60, 1500), X('foot', 9), -21, .003, .2); hit(c(B + 'yells.mp3', 1, 1.7, 150, 3000), X('foot', 12), -29, .02, .3)
for f_ in (12, 27, 42): hit(c(GR, 12 + f_ / 30, 12.3 + f_ / 30, 90, 4000), X('hop', f_), -28, .01, .15)
hit(c(MS + 'womlaugh.mp3', 1.4, 5.4, 300, 6000), X('giggle', 34), -28, .1, .6, .2); hit(c(MS + 'womlaugh.mp3', 5, 6.8, 300, 5000), X('tears', 40), -34, .1, .5, .2)
# ——— суд у костра
bed(P + 'fire_small.mp3', X('firew'), X('neverhit'), -31, cut=(4, None), fi=.3, fo=.15); bed(P + 'fire_small.mp3', X('whynot'), X('core') - .4, -32, cut=(14, None), fi=.15, fo=1.2); bed(B + 'bigfire.mp3', X('firew'), X('neverhit'), -39, cut=(2, None), lo=60, hi=3000, fi=.5, fo=.3)
bed(MS + 'murmur.mp3', X('campr'), X('point'), -42, cut=(1, None), lo=150, hi=3500, fi=.8, fo=.3); hit(c(MS + 'murmur.mp3', 9, 11.6, 150, 5000), X('murmur', -4), -25, .15, .8); bed(MS + 'murmur.mp3', X('circle'), X('go'), -40, cut=(3, None), lo=150, hi=3500, fi=.4, fo=.6)
hit(c(RU, 5, 5.7, 300, 6000), X('off', 6), -31, .05, .3); hit(c(P + 'sticks.mp3', .3, .9, 200, 6000), X('circle', 8), -28, .02, .3); walk('leaves', 38, -32)
hit(c(SW, 0, .8, 200, 10000), X('whoosh', 5), -15, .02, .3, -.3); hit(c(SW, .9, 1.7, 200, 9000), X('fly', 4), -23, .1, .4); hit(c(B + 'stone_break.mp3', 0, .5, 80, 4000), X('post', 4), -16, .002, .25); hit(c(P + 'sticks.mp3', .3, 1, 150, 5000), X('post', 4), -18, .002, .35)
hit(c(MS + 'exclaim.mp3', .4, 1.5, 150, 5000), X('heads', 6), -27, .03, .4); walk('steps', 36, -31); hit(c(MS + 'murmur.mp3', 12, 13.6, 150, 4500), X('three', 4), -32, .1, .5)
hit(c(MS + 'oldlaugh.mp3', .5, 3.4, 200, 7000), X('hear', 6), -27, .1, .4, .3); hit(c(MS + 'oldlaugh.mp3', .5, 3.8, 200, 8000), X('altel', -8), -23, .05, .6)
hit(c(SW, 2, 2.7, 200, 7000), X('neverhit', 18), -29, .03, .3); hit(c(GR, 9, 9.4, 100, 4000), X('neverhit', 35), -28, .005, .25); hit(c(RU, 9, 9.8, 200, 5000), X('seat', 18), -31, .05, .3); hit(c(MS + 'laugh.mp3', 4, 7, 150, 6000), X('us', 4), -32, .3, 1)
# ——— находка
hit(c(B + 'stone_hits.mp3', 6, 7.5, 60, 900), X('core', 4), -36, .4, .6)
for f_ in range(4, 74, 11): hit(c(RU, 1 + f_ / 25, 1.3 + f_ / 25, 1500, 9000), X('sweep', f_), -34, .05, .15)
for f_ in (3, 25, 51): hit(c(B + 'stone_hits.mp3', 4.42, 4.75, 900, 9000), X('items', f_), -31, .002, .2)
bed(P + 'birds.mp3', X('digw'), X('hunter7'), -44, cut=(0, None), lo=1200, fi=.6, fo=1); hit(c(GR, 9, 9.4, 100, 4000), X('alone7', 0), -28, .003, .3)
bed(P + 'birds.mp3', X('load'), X('walk7'), -42, cut=(9, None), lo=1200, fi=.3, fo=.8); hit(c(FS + 'body_snow.mp3', 6.4, 7, 50, 2500), X('load', 18), -22, .003, .3); hit(c(B + 'breath.mp3', 1, 2.2, 200, 5000), X('load', 19), -28, .03, .3); hit(c(MS + 'womlaugh.mp3', 1.4, 2.5, 200, 8000), X('grin', 16), -30, .05, .3)
walk('walk7', 36, -31, 0, .2, 100); hit(c(MS + 'womlaugh.mp3', 3.4, 5.2, 200, 7000), X('walk7', 62), -33, .1, .7, -.2)
# ——— музыка: тревожная — в опасных и печальных местах, лёгкая — в шутках и в конце
t = np.arange(N) / SR
def mus(p, db, pts, lo=35, hi=3200):
    m = rms(filt(loop(load(p), N, 3), lo, hi), db); q = np.interp(t, [A(a) for a, _ in pts], [b for _, b in pts]); globals()['mix'] += (m * q[:, None]).astype(np.float32)
mus(B + 'hidden_truth.mp3', -36, [(116.9, 1.2), (128.3, 1.5), (128.6, 0), (133, 0), (136, .7), (144, .8), (146, 0), (150.5, 0), (154, .7), (172, 1.2), (176, 1.5), (183, 1.4), (187, .5), (193, .6), (195, 0), (197.6, 0), (199.5, .8), (228, 1), (246, 1), (252, .5), (262, 0), (281, 0), (283, .5), (288, .7), (297, .5), (298, 0), (341, 0), (343, .8), (359, .7), (362, .4), (376, .5), (380, .5), (394, 1), (404, 1.2), (407, 0), (414.7, 0), (415, .9), (425, 1.1), (430, .8), (437, 0), (449, 0), (450, .7), (462, .9), (489, 1.1), (490, 0), (497, 0), (498, .7), (509, 1.1), (510, 0), (531, 0), (534, .7), (554.3, .7), (557, .8), (566, .6), (574, .8), (575.2, 0), (588.4, 0)])
mus('public/anc/music/Carefree.mp3', -38, [(116.9, 0), (298, 0), (299, .8), (302, .8), (304, 0), (314, 0), (316, .7), (328, .7), (329.5, 0), (331, 0), (332, 1), (334.8, 1), (335.4, 0), (407.5, 0), (410.5, .9), (414.5, .9), (414.8, 0), (430.8, 0), (433, .8), (447, .8), (449.3, 0), (513, 0), (514, .6), (523, .6), (526, .8), (531, .8), (534, 0), (574.8, 0), (575.6, .9), (586, .9), (588.4, .3)], 60, 7000)
print('peak', round(float(np.abs(mix).max()), 3), 'rms', round(float(20 * np.log10(np.sqrt((mix ** 2).mean()))), 1)); mix = np.tanh(mix)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', OUT], input=mix.astype(np.float32).tobytes(), check=True)
