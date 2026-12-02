# Звук «Отчисление» из настоящих CC0-сэмплов (public/salary/sfx + музыка public/expelled/music.ogg «Complicated Feelings», CC0, OpenGameArt).
# python3 scripts/expelled_sound.py <end_sec> <out.wav>
import sys, json, subprocess, numpy as np, wave
SR = 48000
END = float(sys.argv[1]); OUT = sys.argv[2]
S = "public/salary/sfx/"
def load(path, start=0.0, dur=None, gain=1.0):
    cmd = ["ffmpeg", "-v", "error", "-ss", str(start), "-i", path] + (["-t", str(dur)] if dur else []) + ["-ac", "2", "-ar", str(SR), "-f", "f32le", "-"]
    a = np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).reshape(-1, 2).copy()
    a = a / (np.max(np.abs(a)) + 1e-9) * gain
    n = min(len(a), int(0.01 * SR)); a[-n:] *= np.linspace(1, 0, n)[:, None]
    return a
def sm(n, *a, **k): return load(S + n, *a, **k)
N = int(END * SR); MIX = np.zeros((N, 2), np.float32)
def add(a, t, g=1.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    a = a[: N - i]; MIX[i:i + len(a)] += a * g
def onset(a): e = np.abs(a).mean(1); return max(0, int(np.argmax(e > 0.3)) - int(0.02 * SR))
s = open("src/expelled/voice_ru.ts", encoding="utf8").read()
V = json.loads(s[s.index("{"): s.rindex("}") + 1])
LEAD = 0.25
W = lambda i: V["words"][i]["t"] + LEAD
wr = sm("whoosh.wav"); whoosh = wr[onset(wr): onset(wr) + int(0.7 * SR)]
hit2, expl, slam, paper1, paper2, click, conf, err, sel, drop, ding, heart, breath, steps = (sm(n) for n in ["hit_02.ogg", "explosion.ogg", "slam_01.ogg", "paper_01.ogg", "paper_02.ogg", "click_001.ogg", "confirmation_001.ogg", "error_004.ogg", "select_001.ogg", "drop_002.ogg", "ding1.ogg", "heart.wav", "breath.wav", "01-footstep.ogg"])
def boom(t, g=0.5): add(expl, t, g * 0.6); add(hit2, t, g * 0.7)
mus = load("public/expelled/music.ogg", 0, END + 1)
env = np.ones(len(mus)); fi = int(1.5 * SR); env[:fi] = np.linspace(0, 1, fi)
add(mus * env[:, None], 0.2, 0.4)
amb = sm("amb.wav")
for t in np.arange(0, END, len(amb) / SR - 0.3): add(amb, t, 0.05)
cuts = [W(2), W(11), W(15), W(19), W(23)]
for c in cuts: add(whoosh, c - 0.35, 0.35)
# события пробы
add(breath, 0.1, 0.25); boom(W(1) - 0.03, 0.75)
for k in range(3): add(paper2, W(2) + 0.4 + k * 0.6, 0.06)                 # мама мешает ложкой
add(sel, W(10), 0.4)
boom(W(12), 0.4); add(paper1, W(13) + 0.05, 0.4); add(drop, W(13) + 0.2, 0.3)   # студенческий
for t in (W(15) + 0.05, W(16) + 0.05, W(16) + 0.32): add(slam, t, 0.45)    # штампы «долг»
add(err, W(18), 0.5); boom(W(18), 0.45)
add(paper2, W(19), 0.4)
add(err, W(22), 0.4); boom(W(22), 0.55)
for k in range(5): add(steps, W(24) + k * 0.45, 0.18)
add(sm("hit_01.ogg"), W(28), 0.3)                                            # тарелка на стол
add(heart, W(33), 0.35); add(heart, W(33) + 1.0, 0.35)
pk = np.max(np.abs(MIX)) + 1e-9
MIX = np.tanh(MIX / pk * 1.6) / np.tanh(1.6) * 0.89
with wave.open(OUT, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((MIX * 32767).astype("<i2").tobytes())
print("ok", OUT)
