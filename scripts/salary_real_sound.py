# Звук «Первая зарплата» из настоящих CC0-сэмплов (public/salary/sfx, источники в CREDITS.txt).
# python3 scripts/salary_real_sound.py <end_sec> <out.wav>
import sys, json, subprocess, numpy as np, re
SR = 48000
END = float(sys.argv[1]); OUT = sys.argv[2]
S = "public/salary/sfx/"
def load(name, start=0.0, dur=None, gain=1.0):
    cmd = ["ffmpeg", "-v", "error", "-ss", str(start), "-i", S + name] + (["-t", str(dur)] if dur else []) + ["-ac", "2", "-ar", str(SR), "-f", "f32le", "-"]
    a = np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).reshape(-1, 2).copy()
    m = np.max(np.abs(a)) + 1e-9
    a = a / m * gain
    n = min(len(a), int(0.01 * SR)); a[-n:] *= np.linspace(1, 0, n)[:, None]
    return a
N = int(END * SR); MIX = np.zeros((N, 2), np.float32)
def add(a, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    a = a[: N - i]
    MIX[i:i + len(a), 0] += a[:, 0] * g * np.sqrt((1 - pan) / 2) * 1.414
    MIX[i:i + len(a), 1] += a[:, 1] * g * np.sqrt((1 + pan) / 2) * 1.414
def onset(name, win=0.6):
    a = load(name); e = np.abs(a).mean(1); k = int(np.argmax(e > 0.3)); return max(0, k / SR - 0.02)
s = open("src/salary/voice_ru.ts", encoding="utf8").read()
V = json.loads(s[s.index("{"): s.rindex("}") + 1])
LEAD, FPS = 0.25, 30
W = lambda i: V["words"][i]["t"] + LEAD
WF = lambda i: round(W(i) * FPS)
Fs = lambda fr: fr / FPS

whoosh = load("whoosh.wav", onset("whoosh.wav"), 0.7)
coin = load("coins.wav", onset("coins.wav"), 0.9)
SM = {n: load(n) for n in ["hit_01.ogg", "hit_02.ogg", "hit_03.ogg", "slam_01.ogg", "explosion.ogg", "door_open.ogg", "door_close_01.ogg", "paper_01.ogg", "paper_02.ogg",
      "wooded_box_open.ogg", "bell_01.ogg", "splash_01.ogg", "switch_01.ogg", "gong_01.ogg", "tick_001.ogg", "click_001.ogg", "confirmation_001.ogg",
      "confirmation_002.ogg", "error_004.ogg", "select_001.ogg", "drop_002.ogg", "ding1.ogg", "glitch_001.ogg", "heart.wav", "breath.wav", "ring.wav",
      "01-footstep.ogg", "02-footstep.ogg", "03-footstep.ogg", "04-footstep.ogg"]}
steps = [SM[f"0{i}-footstep.ogg"] for i in (1, 2, 3, 4)]
def boom(t, g=0.5):  # глухой удар: explosion + hit, приглушённые
    add(SM["explosion.ogg"], t, g * 0.6); add(SM["hit_02.ogg"], t, g * 0.7)

# ---- музыка + ночная атмосфера ----
mus = load("music.ogg", 0, None, 1.0)
env = np.ones(len(mus)); fi = int(1.5 * SR); env[:fi] = np.linspace(0, 1, fi); fo = int(3 * SR); env[-fo:] = np.linspace(1, 0, fo)
add(mus * env[:, None], 0.3, 0.32)
amb = load("amb.wav")
for t in np.arange(0, END, len(amb) / SR - 0.3): add(amb, t, 0.05)

# ---- переходы между планами ----
cuts = [W(2), W(12), W(14), W(17), W(24), W(29), W(31), W(36), W(44), W(49), W(60), W(65), W(71), W(74), W(83), W(90), W(94), W(110), W(120), W(129), W(140), W(149), W(160)]
for c in cuts: add(whoosh, c - 0.1 - 0.25, 0.35)
# ---- события ----
add(SM["breath.wav"], 0.2, 0.25)
boom(W(1) - 0.03, 0.7)
for k in range(6): add(SM["paper_02.ogg"] , W(3) + 0.2 + k * 0.45, 0.08)          # зачёркивания в календаре
add(SM["bell_01.ogg"], W(11), 0.25); boom(W(11), 0.3)                                # фото вспыхнуло
boom(W(13), 0.45)                                                                     # «курьер»
ring = SM["ring.wav"]; off = Fs(WF(17) - 10)
t = W(14) - 0.1
while t < off - 0.1: add(ring[: int(min(len(ring), (off - t) * SR))], t, 0.35); t += len(ring) / SR
add(SM["switch_01.ogg"], off, 0.4)
t = Fs(WF(17) - 3); i = 0
while t < Fs(WF(24) - 3): add(steps[i % 4], t, 0.18); t += 0.42; i += 1                # шаги по улице
t0 = WF(20) - 4; t30 = WF(23)
add(SM["drop_002.ogg"], Fs(t0), 0.3)
prev = 0
for fr in range(t0 + 6, t30 + 1):
    n = round(1 + 29 * (fr - (t0 + 6)) / max(1, t30 - (t0 + 6)))
    if n != prev: add(SM["tick_001.ogg"], Fs(fr), 0.35)
    prev = n
add(SM["confirmation_002.ogg"], Fs(t30), 0.45)
add(SM["error_004.ogg"], W(27), 0.5); add(SM["error_004.ogg"], W(27) + 0.15, 0.5)        # лифт не работает
t = Fs(WF(26) + 3); i = 0
while t < W(28): add(steps[i % 4], t, 0.24); t += 0.2; i += 1                            # бегом по лестнице
boom(W(28) - 0.02, 0.55); add(SM["breath.wav"], W(28) + 0.3, 0.35); add(SM["breath.wav"], W(29) + 0.2, 0.4)
# цена
for k in range(12): add(SM["tick_001.ogg"], W(33) + k * 0.06, 0.3)
boom(W(35), 0.4)
add(SM["paper_01.ogg"], W(37), 0.35); add(SM["paper_02.ogg"], W(41), 0.45); add(SM["hit_01.ogg"], W(41) + 0.1, 0.3)  # фото на скотч
add(SM["door_open.ogg"], Fs(WF(44) - 3 + 4), 0.45)
for k in range(5): add(steps[k % 4], W(45) + 0.3 + k * 0.5, 0.15)
add(SM["door_close_01.ogg"], W(47), 0.3)
add(SM["heart.wav"], W(55), 0.25); add(SM["heart.wav"], W(55) + 1.8, 0.25)             # тишина в прихожей
add(coin, W(61), 0.35); boom(W(61), 0.3); add(coin, W(64), 0.35); boom(W(64), 0.3)    # июнь / июль
add(SM["breath.wav"], W(65) + 0.2, 0.3)
add(SM["error_004.ogg"], W(68), 0.5); add(SM["glitch_001.ogg"], W(70), 0.5)          # батарея
add(SM["slam_01.ogg"], W(71) + 0.25, 0.5); boom(W(71) + 0.25, 0.35)                 # лист 31 падает
add(SM["ding1.ogg"], W(76), 0.45)                                                     # уведомление о выплате
add(coin, W(80), 0.45); add(SM["gong_01.ogg"], W(82), 0.35); boom(W(82), 0.5)         # 24 200
add(SM["click_001.ogg"], W(84), 0.4); add(SM["select_001.ogg"], W(87), 0.5); add(SM["error_004.ogg"], W(88), 0.4)
for k in range(5): add(SM["heart.wav"], W(90) + k * 1.0, 0.4)                         # палец над кнопкой
for k in range(9): add(SM["heart.wav"], W(110) + k * 0.9, 0.3)                       # смотришь на экран / на маму
add(SM["click_001.ogg"], W(119), 0.6); add(SM["confirmation_001.ogg"], W(119) + 0.15, 0.45); boom(W(119), 0.55)
add(SM["paper_01.ogg"], W(124), 0.45); add(SM["drop_002.ogg"], W(124) + 0.4, 0.3)
add(SM["bell_01.ogg"], W(129), 0.3)
add(SM["wooded_box_open.ogg"], W(136) - 0.1, 0.5); add(SM["bell_01.ogg"], W(136), 0.35); boom(W(136), 0.4)
add(SM["heart.wav"], W(142), 0.35); boom(W(146), 0.55); add(SM["hit_03.ogg"], W(146), 0.3)
for k in range(6): add(SM["splash_01.ogg"], W(151) + k * 0.6, 0.12)                    # швабра
add(SM["breath.wav"], W(152), 0.25)
boom(W(159), 0.4)
for k in range(4): add(SM["heart.wav"], W(160) + k * 0.9, 0.4)

# ---- мастеринг: лёгкая компрессия, пик −1 дБ ----
pk = np.max(np.abs(MIX)) + 1e-9
MIX = np.tanh(MIX / pk * 1.6) / np.tanh(1.6) * 0.89
import wave
with wave.open(OUT, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((MIX * 32767).astype("<i2").tobytes())
print("ok", OUT)
