# Ночная/дневная цветокоррекция ракурсов главы: python grade.py SHOT s_SHOT.png s_SHOT_depth.png outdir
# Даёт SHOT.jpg, для огня SHOT_dim.jpg (костёр притух), SHOT_fg.png — передний план (деревья, перед которыми герой проходит сзади)
import sys, os, numpy as np
from PIL import Image
SHOT = sys.argv[1]; args = sys.argv[2:5]
P_ = dict(  # луна (x,y), костёр (x,y,размер), туман, цвет тумана, порог переднего плана по глубине (доля 70 м)
    camp=dict(moon=(.335, .13), fire=(.795, .70, .2), fog=1.0, fg=None),
    fire=dict(moon=(.3, -.4), fire=(.62, .80, .42), fog=.9, fg=None),
    forest=dict(moon=(.52, .16), fire=None, fog=3.0, fg=15.2),
    edge=dict(moon=(.5, .10), fire=None, fog=2.2, fg=None),
    river=dict(moon=(.47, .10), fire=None, fog=1.7, fg=None),
    deep=dict(moon=(.6, .1), fire=None, fog=2.6, fg=8.4),
    ground=dict(moon=(.5, -.4), fire=None, fog=1.6, fg=None),
    gorge=dict(moon=(.7, -.1), fire=None, fog=2.6, fg=None),
    rock=dict(moon=(.4, -.3), fire=None, fog=2.4, fg=None),
    chasm=dict(moon=(.5, -.6), fire=None, fog=.8, fg=None),
    day=dict(moon=None, fire=None, fog=.9, fg=None), campdawn=dict(moon=None, fire=None, fog=.9, fg=None))[SHOT]
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'styles.py')).read(); src = src[:src.index('photo = compose')]
def R(a, b):
    global src
    assert a in src, a; src = src.replace(a, b)
mx = P_['moon'] or (.5, -2)
R('MX, MY = .335, .13', f'MX, MY = {mx[0]}, {mx[1]}'); f = P_['fire'] or (.5, 9, .1)
R('FX, FY = .795, .70', f'FX, FY = {f[0]}, {f[1]}'); R("/ .2)\ndef grade", f"/ {f[2]})\ndef grade")
if SHOT in ('forest', 'edge'): R(".425, .05, (.10", ".50, .05, (.10"); R(".462, .035", ".54, .035")
sys.argv = [sys.argv[0]] + args; exec(src); out = args[2]
def put(a, n): Image.fromarray((np.clip(a, 0, 1) * 255 + rng.random((H, W, 1)) * .9).clip(0, 255).astype(np.uint8)).save(f'{out}/{n}.jpg', quality=93)
g_ = rng.normal(0, .008, (H, W, 1))
if SHOT == 'day':
    s_ = mix(np.array([.30, .50, .74]), np.array([.86, .84, .72]), np.clip(v / .52, 0, 1) ** 1.3); c = np.clip(fbm(75, 2.4, 6, 9) * .5 - .1, 0, 1); s_ = mix(s_, np.array([1, .96, .88]), c * .75)
    for base, amp, col, sd in [(.44, .06, (.60, .67, .70), 21), (.485, .04, (.52, .58, .52), 22)]:
        n = fbm(110, 1, 7, sd)[H // 2]; ridge = base - amp * (n - n.min()) / np.ptp(n); s_ = mix(s_, np.array(col), np.clip((v - ridge[None, :]) * H, 0, 1))
    g = np.clip(fg / np.maximum(A, 1e-3), 0, 1); g = g * np.array([1.05, .98, .84]); d = np.clip(D, 0, 1) * 70
    g = mix(g, np.array([.86, .80, .64]), np.clip(1 - np.exp(-np.maximum(d - 7, 0) / 45), 0, .7)); a = g * A + s_ * (1 - A)
    a = a + (np.exp(-np.hypot((u - .12) * 1.6, v) / .5) * .30)[..., None] * np.array([1, .82, .5]); put(finish(a, .30, .22) + g_, 'day')
elif SHOT == 'campdawn':  # рассвет в лагере: золотой горизонт, туман в низине, холодные тени
    t = np.clip(v / .56, 0, 1); s_ = np.where((t < .55)[..., None], mix(np.array([.36, .47, .66]), np.array([.80, .66, .62]), t / .55), mix(np.array([.80, .66, .62]), np.array([1.0, .84, .56]), np.clip((t - .55) / .45, 0, 1)))
    c = np.clip(fbm(75, 2.2, 6, 19) * .5 - .12, 0, 1); s_ = mix(s_, np.array([1, .80, .66]), c * .6)
    for base, amp, col, sd in [(.485, .05, (.74, .60, .60), 21), (.525, .04, (.55, .48, .52), 22)]:
        n = fbm(110, 1, 7, sd)[H // 2]; ridge = base - amp * (n - n.min()) / np.ptp(n); s_ = mix(s_, np.array(col), np.clip((v - ridge[None, :]) * H, 0, 1))
    s_ = s_ + (np.exp(-np.hypot((u - .52) * 1.3, (v - .50) * 1.7) / .16) * .75)[..., None] * np.array([1, .80, .45])
    g = np.clip(fg / np.maximum(A, 1e-3), 0, 1) * np.array([1.06, .97, .90]); d = np.clip(D, 0, 1) * 70
    g = mix(g, np.array([.93, .76, .60]), np.clip(1 - np.exp(-np.maximum(d - 8, 0) / 26), 0, .8)); a = g * A + s_ * (1 - A)
    a = a + (np.exp(-np.hypot((u - .52) * 1.1, v - .50) / .34) * .24)[..., None] * np.array([1, .74, .42]); put(finish(a, .30, .20) + g_, 'campdawn')
else:
    a = compose(P_['fog'], (.17, .25, .36) if P_['fog'] < 1.5 else (.175, .255, .355))
    if P_['fog'] > 1.5:  # туман: дальние слои мягче, пласт над землёй
        lay = np.clip(D * 70, 0, 70); a = mix(a, G(a, 3), np.clip((lay - 16) / 26, 0, .8)); bank = np.clip(fbm(70, 5, 5, 77) * .5 + .4, 0, 1) * np.exp(-((v - .57) / .07) ** 2) * np.clip((lay - 9) / 10, 0, 1); a = mix(a, np.array([.30, .40, .52]), bank * .5)
    full = finish(a + star) + g_; put(full, SHOT)
    if P_['fire']:
        w = np.clip(fire * 1.6, 0, 1)[..., None]; put(full * (1 - w * .42 * np.array([.8, 1, 1.15])), SHOT + '_dim')
    if P_['fg']:
        m = np.clip((P_['fg'] - D * 70) / .25, 0, 1) * A[..., 0] * np.clip(1 - (v - .74) / .03, 0, 1) if SHOT in ('forest', 'deep') else 0
        Image.fromarray((np.dstack([np.clip(full, 0, 1), G(m, .6)]) * 255).astype(np.uint8)).save(f'{out}/{SHOT}_fg.png')
print('OK', SHOT)
