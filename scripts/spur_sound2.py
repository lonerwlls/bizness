# Звук 2–8-й частей «Dein Stamm hält dich für tot» (1:57.1–конец): python3 scripts/spur_sound2.py out/sp/sfx2.wav — времена берёт из планов p2…p8
import json, re, sys
T0, END = 117.1, 535.6; R_ = {}
for p in range(2, 9):
    s = open(f'src/spur/p{p}.tsx').read(); i = s.index(f'export const PLAN{p}'); s = s[i:s.index(']];', i) + 2]
    for t, k in re.findall(r'\[(\d+\.?\d*), \w+, "(\w+)"\]', s): assert k not in R_, k; R_[k] = float(t)
R_['TOTAL'] = END; OUT = sys.argv[1]; json.dump({k: (v - T0) * 30 for k, v in R_.items()}, open('out/sp/marks_all.json', 'w')); sys.argv = ['', 'out/sp/marks_all.json', OUT]
SRC = open('scripts/spur_sound.py').read(); exec(SRC[SRC.index('import os'):SRC.index('# ветер')] if '# ветер' in SRC else SRC[SRC.index('import os'):SRC.index("wind('empty'")])
exec(SRC[SRC.index('st = L(GR)'):SRC.index("limpw('empty'")])
A = lambda t: t - T0
def c(p, a, b, lo=None, hi=None): a_ = a % max(.01, len(L(p)) / SR - (b - a)); return filt(L(p)[int(a_ * SR):int((a_ + b - a) * SR)].copy(), lo, hi)
def h(p, a, b, k, f, db, lo=100, hi=8000, fi=.03, fo=.3, pan=0): hit(c(p, a, b, lo, hi), X(k, f), db, fi, fo, pan)
def bd(p, a, b, db, cut=0, lo=100, hi=8000, fi=.3, fo=.4): bed(p, X(a), X(b), db, cut=(cut, None), lo=lo, hi=hi, fi=fi, fo=fo)
BR, YL, SH, SB, GRL, ST_, CR = B + 'breath.mp3', B + 'yells.mp3', B + 'stone_hits.mp3', B + 'stone_break.mp3', B + 'growl.mp3', B + 'stream.mp3', B + 'crick.mp3'
BODY, PANT, EXC, STK, SNS = FS + 'body_snow.mp3', MS + 'pant.mp3', MS + 'exclaim.mp3', P + 'sticks.mp3', FS + 'snow_steps.mp3'
FK, FSM = P + 'fire_kindling.mp3', P + 'fire_small.mp3'
# ——— ветер по местам
wind('wide', 'choose', -31, G_, 8, 80, 5000); wind('choose', 'sneak', -37, cut=14); wind('sneak', 'dusk', -39, cut=22); wind('dusk', 'hear', -42, cut=30); wind('hear', 'today', -45, cut=6, lo=140); wind('today', 'snuff', -41, cut=18); wind('snuff', 'stepin', -36, cut=9, lo=120, hi=3200)
wind('stepin', 'stop', -44, cut=31); wind('stop', 'smokes', -37, cut=4, lo=120, hi=3000); wind('smokes', 'foggy', -40, cut=16); wind('foggy', 'made', -44, cut=33, hi=1500); wind('you', 'was', -44, cut=20, hi=1500); wind('was', 'takes', -35, cut=11); wind('takes', 'pass', -43, cut=26, hi=1500)
wind('pass', 'runr', -41, cut=8, hi=1800); wind('runr', 'onrock', -35, G_, 20, 90, 5000); wind('onrock', 'nose', -43, cut=36, hi=1800); wind('nose', 'pathgone', -37, cut=15, lo=140, hi=3600); wind('pathgone', 'takef', -26, G_, 6, 90, 6500, .8, .8); wind('takef', 'kidf', -29, G_, 24, 90, 6000, .5, .5)
wind('kidf', 'one', -39, cut=5); wind('one', 'inv', -30, G_, 12, 90, 6000, .5, .6); wind('nowy', 'fork', -33, G_, 18, 90, 6000); wind('fork', 'TOTAL', -40, cut=12)
bd(ST_, 'wide', 'choose', -39, 1, 200, 3500, .5, .6)
# ——— часть 2: ущелье, след младшего
walk('wide', 40, -36, 6); h(STK, .3, .9, 'trunk', 10, -33, 200, 6000); h(RU, 1, 1.8, 'sit', 6, -32, 200, 6000)
for f_ in (8, 30, 50): h(RU, 3 + f_ / 20, 3.6 + f_ / 20, 'hands', f_, -33, 300, 6000)
h(SB, 0, .7, 'bark', 24, -23, 200, 7000, .004); h(SB, 1, 2, 'falls', 4, -32, 100, 4000, .1, .7); h(SH, 4.42, 4.8, 'falls', 34, -38, 300, 5000); h(STK, 1.2, 1.7, 'tip', 0, -24, 150, 6000, .005); h(EXC, .4, 1.4, 'tip', 5, -25, 150, 7000); h(BR, 1, 2.4, 'arm1', 8, -29, 200, 5000, .1); h(PANT, .4, 2, 'arm2', 6, -31, 150, 6000, .1)
h(RU, 5, 5.8, 'climb', 6, -29, 200, 6000); h(EXC, .4, 1.2, 'climb', 12, -31, 150, 4000); h(PANT, 5, 6.4, 'climb', 30, -31, 150, 6000, .05); limpw('find', 48, 12, -32)
h(SH, 1.5, 1.9, 'lift', 16, -28, 200, 5000); h(SH, 2.5, 2.8, 'kidput', 24, -30, 300, 5000); h(RU, 7, 7.6, 'sneak', 10, -33, 300, 5000); h(BR, 10.7, 11.5, 'wept', 12, -33, 200, 5000, .1); h(GR, 5, 5.3, 'taste', 14, -37, 600, 7000)
# ——— ночь и гиены
limpw('dusk', 48, 10, -34); h(RU, 5, 6, 'feed', 6, -33, 500, 8000); bd(FK, 'feed', 'today', -32, 2, 300, 12000, .5, .6); bd(FSM, 'flare', 'today', -31, 6, 60, 9000, .3, .6); h(BR, 10.7, 11.6, 'feed', 34, -32, 700, 8000, .1); bd(CR, 'dusk', 'giggle', -45, 0, 1500, 9000, .5, .1)
HY1, HY2 = SP + 'hyena1.mp3', SP + 'hyena2.mp3'
h(HY2, 9.6, 12, 'giggle', 0, -29, 600, 7000, .05, .4, -.4); h(HY2, 5.6, 8.3, 'laugh', 8, -25, 500, 8000, .05, .5, .4); h(HY1, 12.8, 14.6, 'hyin', 0, -28, 600, 7000, .05, .4, .5); h(BR, 13.3, 14.2, 'sniff', 8, -29, 500, 8000); h(BR, 13.3, 14.2, 'sniff', 34, -30, 500, 8000)
h(HY1, 2.4, 3.8, 'circle', 6, -28, 600, 7000, .05, .3, -.5); h(HY1, 17.5, 19.2, 'spin', 0, -26, 500, 8000, .05, .3, .3); walk('paw', 38, -31); h(GRL, 6, 7.5, 'paw', 10, -29, 90, 5000, .2, .4)
h(BODY, 6.4, 7, 'knee', 14, -23, 60, 3500, .003); h(EXC, .4, 1.4, 'knee', 14, -26, 150, 6000); h(RU, 1, 1.8, 'rise', 3, -29, 200, 6000); h(SW, .9, 1.6, 'grab', 12, -24, 200, 8000); h(FK, 2, 4, 'grab', 14, -28, 400, 12000, .05, .5)
h(YL, .1, 2.2, 'roar3', 1, -19, 120, 7000, .02, .5); h(SW, 0, .7, 'recoil', 4, -23, 200, 9000); h(HY2, 23.6, 25.2, 'recoil', 6, -28, 600, 8000, .03, .4, .5); h(MS + 'jog.mp3', 1, 2.4, 'recoil', 16, -30, 150, 6000); h(BR, 1, 3, 'relief', 6, -29, 200, 5000, .15, .5)
h(SW, .9, 1.7, 'snuff', 8, -30, 200, 5000); h(GR, 9, 9.8, 'snuff', 20, -31, 300, 6000)
for k_ in ('far', 'alone', 'faster'): walk(k_, 17, -39 if k_ == 'far' else -34, d=.16)
walk('stranger', 34, -33); h(RU, 5, 5.5, 'bend', 8, -33); h(GR, 9, 9.6, 'reads', 14, -33, 500, 7000); h(BR, 1, 2.4, 'faster', 6, -31, 200, 5000)
# ——— ручей
bd(ST_, 'stepin', 'stop', -29, 2, 120, 9000, .5, .8); h(B + 'splash.mp3', 1.2, 2.4, 'stepin', 6, -25); h(B + 'splash.mp3', 1.4, 2.3, 'stepin', 28, -28); h(FS + 'splashing.mp3', 4.4, 5.6, 'coldlegs', 14, -27); h(BR, .5, 1.5, 'coldface', 2, -27, 200, 6000)
# ——— мамонты
ES, ET, ER = SP + 'ele_snort.mp3', SP + 'ele_trumpet.mp3', SP + 'ele_run.mp3'
bd(FS + 'herd.mp3', 'hill', 'noone', -34, 4, 35, 900, 1.5, 2); h(ET, 5.2, 6.4, 'hill2', 20, -34, 150, 5000, .1, .5, .4); h(ES, 4.8, 6, 'mam', 14, -29, 60, 6000, .05, .4); h(ET, 11.2, 12.4, 'herd', 20, -26, 120, 7000, .05, .5, -.3)
h(ES, 6.9, 7.8, 'into', 10, -31, 60, 6000); limpw('legs', 48, 10, -35)
def stomp(k, f, db): h(SH, 6, 6.7, k, f, db, 28, 220, .003, .35); h(BODY, 6.4, 7, k, f, db - 6, 40, 1800, .003, .35)
for k_, f_, d_ in (('legs', 14, -25), ('plant', 16, -15), ('shake', 2, -20), ('shake', 17, -21), ('shake', 31, -21)): stomp(k_, f_, d_)
h(BR, .5, 1.4, 'plant', 22, -29, 200, 5000); h(ES, 0.9, 2.2, 'shoulder', 20, -29, 50, 3500, .15); h(BR, 13.3, 14.2, 'hair', 8, -24, 120, 5000); h(BR, 13.3, 14.2, 'hair', 24, -23, 120, 5000); h(ES, 12, 13.2, 'loses', 8, -27, 50, 5000, .1); h(BR, 1, 2.8, 'loses', 50, -30, 200, 5000, .1)
for i_, f_ in enumerate((5, 20, 34, 46, 56, 66)): stomp('trample', f_, -19 - i_ % 2 * 2)
h(ET, 28.5, 29.6, 'after', 20, -33, 150, 5000, .05, .5, -.5); limpw('smokes', 48, 6, -33, 1.4 * 30); limpw('up', 48, 20, -34)
# ——— три тона
ML = SP + 'melody.mp3'; md = lambda k, f, db, n=3, lo=100, hi=9000, pan=0: hit(c(ML, 0, [0, .8, 1.6, 2.9][n] - (.02 if n < 3 else 0), lo, hi), X(k, f), db, .01, .25, pan)
bd(CR, 'foggy', 'tone1', -46, 0, 1500, 9000, 1, .6)
for i_, k_ in enumerate(('tone1', 'second', 'third')): hit(c(ML, .8 * i_, .8 * i_ + (.78 if i_ < 2 else 1.2), 300, 5000), X(k_, 4), -27, .03, .3, -.35)
md('made', 6, -26, 3, 200, 9000); md('duo', 6, -29); md('duo', 50, -30, 2); md('brotherf', 10, -24, 3, 200, 7000); bd(FSM, 'made', 'you', -34, 10, 60, 9000, .2, .2); h(B + 'drag.mp3', 1, 2.4, 'bone', 6, -35, 1200, 9000)
walk('whole', 18, -31, d=.16); bd(SNS, 'overm', 'findt', -29, 2, 100, 6000, .1, .2); bd(SNS, 'leave', 'overm', -37, 8, 100, 6000, .2, .2); h(RU, 5, 5.7, 'findt', 12, -31); limpw('deadtrack', 46, 0, -33)
for f_ in (8, 25, 42): h(GR, 9 + f_ / 20, 9.5 + f_ / 20, 'erased', f_, -31, 400, 7000)
h(SW, 0, .7, 'foot4', 2, -30, 300, 7000); walk('search', 19, -33, d=.16); h(RU, 7, 7.6, 'takes', 14, -32, 300, 5000)
md('playf', 4, -21); md('hopes', 2, -25, 3, 200, 6000); md('shout', 24, -29, 1, 300, 5000, -.3); hit(c(ML, .8, 1.02, 300, 6000), X('stops', 8), -25, .01, .03, -.3)
LRO, LSN, LGR, LSH = SP + 'lion_roar.mp3', SP + 'lion_snarl.mp3', SP + 'lion_growl.mp3', SP + 'lion_short.mp3'
h(LSH, 0, 2.3, 'roarl', 3, -13, 40, 9000, .02, .7)
# ——— назад
bd(FSM, 'triben', 'behind', -36, 20, 100, 9000, .1, .1); h(RU, 1, 1.6, 'turn', 22, -28, 200, 6000); limpw('turn', 27, -32, -29); limpw('runr', 27, 0, -27); h(BODY, 6.4, 6.9, 'legc', 12, -23, 60, 3500, .003); h(EXC, .4, 1.3, 'legc', 13, -27, 150, 6000); h(PANT, .4, 2.6, 'pain', 0, -25, 150, 7000, .05); h(BR, .5, 1.5, 'sees', 14, -28, 200, 5000)
h(LGR, 4, 6.4, 'onrock', 14, -29, 50, 5000, .3, .5, -.3); h(BR, 1, 2.6, 'wall', 14, -30, 200, 5000); h(SW, .9, 1.7, 'dead', 0, -31, 200, 4000); h(FK, 9, 10.4, 'dead', 4, -34, 2500, 12000, .05, .8); h(RU, 9, 9.8, 'nostr', 10, -31); walk('d1', 17, -30, d=.16); walk('d2', 21, -31, d=.16); h(PANT, 5, 6.4, 'd2', 4, -29, 150, 7000)
walk('pace', 23, -36); h(LGR, 8.5, 10.6, 'calm', 0, -26, 40, 5000, .15, .5); h(LGR, .8, 2.4, 'time', 4, -29, 40, 4000, .1, .4); h(RU, 3, 3.7, 'pull', 11, -22, 300, 9000); h(GR, 9, 9.5, 'pull', 12, -26, 200, 7000)
for k_, f_, d_ in (('blow1', 4, -26), ('blow2', 4, -23)): h(BR, 10.7, 11.6, k_, f_, d_, 700, 9000, .08, .3)
bd(FK, 'putin', 'crouch', -40, 3, 2500, 14000, .4, .4); h(LSN, 1, 3, 'crouch', 6, -24, 40, 6000, .3, .5, -.2); h(BR, 13.3, 14.2, 'please', 4, -31, 300, 5000)
hit(c(B + 'ignite.mp3', 0, 2, 60, 10000), X('blaze', 3), -14, .02, .7); bd(B + 'bigfire.mp3', 'blaze', 'gone', -25, 3, 50, 9000, .1, 1.2); bd(FSM, 'blaze', 'touch', -31, 2, 100, 11000, .1, 1); limpw('outfog', 27, 13, -27)
h(YL, 12.5, 14.6, 'roar', 1, -15, 120, 7000, .02, .7); limpw('hump', 27, 4, -25); limpw('flame1', 27, 0, -29); h(YL, .1, 1.5, 'flame1', 16, -21, 130, 6500, .03, .5)
h(LSN, 13.8, 15, 'whirl', 6, -14, 40, 9000, .01, .4); h(GR, 9, 9.5, 'whirl', 6, -23, 80, 5000); h(LSN, 16.5, 18, 'ears', 3, -16, 40, 9000, .02, .4); h(LGR, 4, 6, 'eye1', 4, -26, 40, 4000, .2, .5); walk('goes', 23, -33); h(BR, 1, 2.8, 'gone', 20, -30, 200, 5000, .1)
# ——— братья
h(RU, 3, 3.8, 'ask', 4, -32); h(GR, 9, 9.6, 'down', 6, -29, 100, 6000); h(SH, 4.42, 4.8, 'down', 14, -31, 300, 6000); h(BODY, 6.4, 7, 'down', 33, -22, 60, 3500, .003); h(RU, 7, 7.5, 'touch', 14, -34); h(RU, 8, 8.5, 'should', 4, -32); h(SH, .5, .9, 'slap', 18, -22, 200, 4500, .002, .15); h(BODY, 6.4, 6.8, 'slap', 18, -24, 80, 3000, .002)
bd(SNS, 'carry', 'pathgone', -30, 0, 100, 6000, .1, .3); bd(SNS, 'mtngone', 'quiet', -36, 9, 100, 6000, .1, .2); bd(SNS, 'count', 'rest1', -30, 14, 100, 6000, .1, .1); bd(SNS, 'ten2', 'rest2', -30, 3, 100, 6000, .05, .1); bd(SNS, 'five', 'halt', -36, 6, 100, 6000, .1, .2)
h(PANT, .4, 1.7, 'rest1', 0, -28, 150, 6500, .05); h(PANT, 5, 6.3, 'rest2', 0, -29, 150, 6500, .05); h(BR, 13.3, 14.2, 'weep', 12, -29, 250, 6000); h(BR, .5, 1.5, 'weep', 36, -31, 250, 6000); h(RU, 7, 7.6, 'takef', 14, -31, 300, 5000); md('play', 4, -18)
# ——— стойбище
bd(FSM, 'kidf', 'one', -30, 4, 60, 10000, .3, .2); md('jump', 0, -30, 3, 400, 4000, .5); h(BODY, 6.4, 6.9, 'jump', 31, -26, 60, 3500, .003); bd(P + 'fire_small.mp3', 'hang8', 'told', -36, 12, 100, 9000, .5, .5); hit(c(MS + 'exclaim.mp3', .4, 1.5, 250, 7000), X('shouts', 2), -24, .02, .3); h(MS + 'murmur.mp3', 9, 11.4, 'shouts', 26, -29, 150, 5000, .2, .6)
bd(SNS, 'hang8', 'toyou', -31, 4, 100, 6000, .3, .3); h(BR, .5, 1.5, 'eld1', 14, -30, 200, 5000); bd(SNS, 'kidno', 'takeh', -31, 1, 150, 7000, .05, .3); h(RU, 8, 8.5, 'takeh', 14, -32); h(MS + 'murmur.mp3', 12, 13.8, 'told', 40, -33, 150, 5000, .2, .6)
# ——— находка
bd(FSM, 'inv', 'real', -32, 8, 60, 9000, .3, .3); h(MS + 'laugh.mp3', 4, 5.6, 'inv', 14, -34, 200, 6000, .2, .5); bd(P + 'birds.mp3', 'cave8', 'twelve', -43, 0, 1200, 9000, .5, .6)
for f_ in range(6, 74, 11): h(RU, 1 + f_ / 25, 1.3 + f_ / 25, 'brush', f_, -33, 1500, 9000, .05, .15)
for f_ in (5, 10, 16): h(SH, 4.42, 4.7, 'twelve', f_, -34, 1200, 9000, .002, .15)
for i_ in range(5): h(SH, 1.5, 1.7, 'holes', 6 + i_ * 9, -36, 700, 7000, .002, .1)
h(GR, 9, 11.4, 'forty', 4, -35, 80, 2500, .3, .8); md('oldest', 4, -25); h(SH, 1.5, 1.8, 'heal', 32, -35, 300, 4000); limpw('oldl', 46, 0, -33); bd(FSM, 'bind', 'who', -33, 14, 60, 9000, .3, .3); h(RU, 1, 1.8, 'bind', 12, -33); h(RU, 3, 3.8, 'bind', 36, -33); md('who', 6, -26); bd(FSM, 'song', 'nowy', -33, 9, 60, 9000, .3, .4); md('song', 2, -28); bd(SNS, 'home', 'nowy', -35, 3, 100, 6000, .3, .3); h(MS + 'laugh.mp3', 4, 6, 'home', 30, -34, 200, 6000, .2, .6)
bd(SNS, 'fork', 'end', -33, 6, 100, 6000, .1, .2); bd(FSM, 'end', 'TOTAL', -33, 2, 60, 9000, .2, .5); md('end', 14, -29)
# ——— музыка: тревога; в тихих и смешных местах молчит
t = np.arange(N) / SR
def mus(p, db, pts, lo=35, hi=3200):
    m = rms(filt(loop(load(p), N, 3), lo, hi), db); q = np.interp(t, [A(a) for a, _ in pts], [b for _, b in pts]); globals()['mix'] += (m * q[:, None]).astype(np.float32)
mus(B + 'hidden_truth.mp3', -35, [(117.1, 1), (131, 1.3), (137, 1), (141, .4), (150, .6), (156, .3), (160, 0), (161.6, .9), (178, 1.3), (180.4, .4), (185, 0), (192, .3), (198, .8), (212, 1), (223, .7), (228, .3), (232, .8), (245, 1.1), (255, .5), (259, 1), (266, .2), (269.8, .2), (270.5, 1.2), (276, .5), (283, .5), (290, 0), (298.5, 0), (309, .5), (317, .9), (328, .9), (331, .2), (339.5, .2), (341, 1.2), (347, .9), (358, 1.2), (378, 1), (381, 1.4), (384, 1.2), (397, .9), (402, .3), (405, 0), (421, 0), (427, .6), (447, 1.1), (455, .3), (458, .2), (466, .3), (470, .7), (477, .9), (483, .8), (487, .4), (491, .5), (508, .4), (520, .6), (527, .9), (533, .8), (535.6, 0)])
print('peak', round(float(np.abs(mix).max()), 3), 'rms', round(float(20 * np.log10(np.sqrt((mix ** 2).mean()))), 1)); mix = np.tanh(mix)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', OUT], input=mix.astype(np.float32).tobytes(), check=True)
