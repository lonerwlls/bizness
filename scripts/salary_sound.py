# Звук «Первая зарплата»: тихая музыка (лоу-фай бит) + звук на каждое событие. python3 scripts/salary_sound.py [end_sec]
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from sfx import *  # noqa

s = open("src/salary/voice_ru.ts", encoding="utf8").read()
V = json.loads(s[s.index("{"): s.rindex("}") + 1])
LEAD = 0.25
FPS = 30
def W(i): return V["words"][i]["t"] + LEAD            # секунда слова i
def Fs(fr): return fr / FPS
def WF(i): return round(W(i) * FPS)
END = float(sys.argv[1]) if len(sys.argv) > 1 else V["dur"] + 1.5

# ---- музыка: 88 bpm, мягкий бочка/хэт + аккорды ----
beat = 60 / 88
chords = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 60], [55, 59, 62, 65]]
for b in range(int(END / beat) + 1):
    a = b * beat
    if b % 2 == 0: add(thud(55, 0.28), a, 0.22)
    if b % 4 == 2: add(norm(filt(noise(0.12), 1500, 5000)) * env(int(0.12 * SR), 0.002, 0.1), a, 0.08)   # снэйр-щелчок
    add(click(7000, 0.02, 300), a + beat / 2, 0.035)
    if b % 4 == 0: add(pad(beat * 4.1, chords[(b // 4) % 4], 1.0), a, 0.07)

def whoosh_at(sec, g=0.22, lo=500, hi=5000, d=0.35): add(whoosh(d, lo, hi), max(0.0, sec - d * 0.6), g)
def pop(sec, g=0.18, f0=900): add(ping(f0, 0.12, 30), sec, g); add(click(2500, 0.02, 200), sec, g * 0.6)

# ---- план 1: комната ----
whoosh_at(0.25, 0.25, 300, 6000, 0.5)
pop(Fs(14), 0.2, 700)
add(thud(80, 0.25), W(1) - 0.03, 0.25)                                 # «шестнадцать» — удар
whoosh_at(W(3), 0.18)
for k in range(3): add(norm(filt(noise(0.16), 1200, 6000)) * env(int(0.16 * SR), 0.01, 0.12), W(3) + 0.3 + k * ((W(7) - W(3)) / 3), 0.12)  # листы календаря
for k in range(10): add(click(3500, 0.03, 120), W(3) + 0.2 + k * 0.17, 0.05)   # ручка чиркает
whoosh_at(W(9), 0.2)
add(shimmer(1.2, 900, 3200), W(11) - 0.1, 0.16); add(ping(1568, 0.8, 4), W(11), 0.12); add(ping(2093, 0.8, 4), W(11) + 0.08, 0.1)
whoosh_at(W(12), 0.22)
add(chirp(), Fs(WF(14) - 6) + 0.1, 0.07); add(chirp(), Fs(WF(14) - 6) + 0.5, 0.06)
ring0, slap = W(14), Fs(WF(17) - 12)
tt = ring0
while tt < slap - 0.05:                                                # будильник: дребезг
    add(ping(2600, 0.06, 40), tt, 0.09); add(ping(3100, 0.06, 40), tt + 0.035, 0.08); tt += 0.07
add(thud(120, 0.2), slap, 0.32); add(crunch(), slap, 0.08)
# ---- план 2: улица ----
S2 = Fs(WF(17) - 3)
whoosh_at(S2, 0.25, 400, 6000)
step = 4 * 3.14159 / FPS
tt = S2 + 0.1
S3 = Fs(WF(24) - 3)
while tt < S3: add(thud(150, 0.08), tt, 0.07); tt += step
add(engine(1.2, 1.2) * env(int(1.2 * SR), 0.4, 0.6), S2 + 0.6, 0.05, -0.4)
whoosh_at(Fs(WF(20) - 2) + 0.3, 0.22, 600, 7000)                        # влёт в телефон
n_prev = 0
for fr in range(WF(20) + 8 - 0, WF(23) + 1):
    n = round(1 + 29 * (fr - (WF(20) + 8)) / max(1, WF(23) - (WF(20) + 8)))
    if n != n_prev and n % 2 == 0: add(ping(1200 + n * 25, 0.08, 35), Fs(fr), 0.05)
    n_prev = n
add(ping(1760, 0.5, 6), Fs(WF(23)), 0.12)
# ---- план 3: подъезд ----
whoosh_at(S3, 0.25, 400, 6000)
add(ping(420, 0.25, 8), W(27), 0.14); add(ping(330, 0.35, 8), W(27) + 0.18, 0.14)   # лифт не работает
c0, c1 = Fs(WF(26) + 6 - 3), Fs(WF(28) + 2)
tt = c0
while tt < c1: add(thud(160, 0.07), tt, 0.09); tt += 0.11
whoosh_at(c0 + 0.3, 0.16, 300, 3000, 0.8)
add(thud(70, 0.3), W(28) - 0.02, 0.25)
for k in range(4): add(breath(0.5, 1600), W(28) + 0.3 + k * 0.55, 0.12)
whoosh_at(Fs(WF(29) - 3), 0.25)
for k in range(4): add(breath(0.6, 1400), W(29) + 0.2 + k * 0.62, 0.14)

# обрезка по END
import numpy as _np
n = int(END * SR)
L[n:] = 0; R[n:] = 0
save("public/salary/fx_full.wav")
