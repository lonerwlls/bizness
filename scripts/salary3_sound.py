# Звук «Первая зарплата» v3 (тёмная драма): мрачная музыка + удар/звук на каждое событие. python3 scripts/salary3_sound.py <end_sec>
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from sfx import *  # noqa
s = open("src/salary/voice_ru.ts", encoding="utf8").read()
V = json.loads(s[s.index("{"): s.rindex("}") + 1])
LEAD, FPS = 0.25, 30
def W(i): return V["words"][i]["t"] + LEAD
def WF(i): return round(W(i) * FPS)
def Fs(fr): return fr / FPS
END = float(sys.argv[1]) if len(sys.argv) > 1 else V["dur"] + 1.5
def wh(sec, g=0.3, lo=400, hi=6000, d=0.35): add(whoosh(d, lo, hi), max(0.0, sec - d * 0.6), g)
def sub(sec, g=0.45, f=48, d=0.9):
    x = t(int(d * SR)); add(np.sin(2 * np.pi * f * x * (1 - 0.3 * x / d)) * np.exp(-x * 3.5), sec, g)
# музыка: 78 bpm, минор, низкий пэд + саб-бочка + тихий хэт
beat = 60 / 78
ch = [[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 58], [40, 47, 52, 55]]
for b in range(int(END / beat) + 1):
    a = b * beat
    if a < 0.6: continue
    if b % 2 == 0: sub(a, 0.3, 52, 0.5)
    add(click(8000, 0.015, 400), a + beat / 2, 0.04)
    if b % 4 == 0: add(pad(beat * 4.2, ch[(b // 4) % 4], 1.0), a, 0.12)
add(pad(2.0, [33, 40], 1.0), 0.0, 0.2)
# A: глаза открываются, удар на «шестнадцать»
add(breath(0.7, 1200), 0.35, 0.12)
sub(W(1) - 0.02, 0.6, 44, 1.4); add(boom(1.2), W(1) - 0.02, 0.25)
# B: комната
wh(Fs(WF(2) - 3)); add(hum(3.0, 60) * 0.5, Fs(WF(2)), 0.04)
for k in range(8): add(click(3000, 0.03, 150), W(3) + 0.15 + k * 0.28, 0.06)   # зачёркивания
wh(W(9) - 0.3, 0.18, 300, 3000, 0.6)
add(shimmer(1.4, 900, 3400), W(11) - 0.08, 0.2); add(ping(1568, 0.9, 4), W(11), 0.14); sub(W(11), 0.35, 60, 0.6)
# C: курьер
wh(Fs(WF(12) - 3), 0.32, 300, 7000); sub(W(13), 0.4, 50, 0.7)
# D: будильник
wh(Fs(WF(14) - 3), 0.3)
off = Fs(WF(17) - 10)
tt = W(14) - 0.1
while tt < off - 0.05:
    for k in range(3): add(ping(1760, 0.07, 30), tt + k * 0.1, 0.12)
    tt += 0.55
add(whoosh(0.2, 1500, 8000), off - 0.15, 0.2); add(click(2000, 0.04, 100), off, 0.2)
# E: улица, шаги, заказы
S2 = Fs(WF(17) - 3); wh(S2, 0.32)
S3 = Fs(WF(24) - 3)
tt = S2 + 0.1
while tt < S3: add(thud(140, 0.08), tt, 0.08); tt += 4 * 3.14159 / FPS
add(bed(S3 - S2, 200, 900, 0.5, 0.5), S2, 0.05)
t0 = WF(20) - 4; t30 = WF(23)
wh(Fs(t0), 0.25, 800, 8000, 0.3)
prev = 0
for fr in range(t0 + 6, t30 + 1):
    n = round(1 + 29 * (fr - (t0 + 6)) / max(1, t30 - (t0 + 6)))
    if n != prev: add(ping(1100 + n * 20, 0.06, 40), Fs(fr), 0.07)
    prev = n
add(ping(1760, 0.6, 5), Fs(t30), 0.18); sub(Fs(t30), 0.35, 55, 0.6)
# F: подъезд
wh(S3, 0.32)
add(ping(420, 0.3, 8), W(27), 0.18); add(ping(300, 0.4, 8), W(27) + 0.2, 0.18)
c0, c1 = Fs(WF(26) + 6 - 3), Fs(WF(28) + 2)
tt = c0
while tt < c1: add(thud(170, 0.07), tt, 0.1); tt += 0.11
wh(c0 + 0.3, 0.2, 300, 3000, 0.8)
sub(W(28) - 0.02, 0.55, 46, 1.0)
for k in range(4): add(breath(0.5, 1500), W(28) + 0.3 + k * 0.55, 0.16)
wh(Fs(WF(29) - 3), 0.32); sub(W(30), 0.45, 44, 1.0)
for k in range(4): add(breath(0.6, 1300), W(29) + 0.25 + k * 0.62, 0.2)
n = int(END * SR); L[n:] = 0; R[n:] = 0
save("public/salary/fx3_full.wav")
