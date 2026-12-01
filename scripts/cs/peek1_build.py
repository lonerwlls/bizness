# Таймлайн, звуки и фон для «Почему тебя убивают за углом» (озвучка пользователя).
# python3 scripts/cs/peek1_build.py <папка с m_*.mp4 из трансляции>
import json, re, sys, subprocess, wave, os
sys.path.insert(0, "scripts")
import numpy as np
from sfxlib import SR, thump, click, ping, fade, tt as tlin
H = sys.argv[1]; P = "public/cs/peek1"
s = open("src/cs/peek1.voice.ts").read(); V = json.loads(s[s.index("{"):s.rindex("}") + 1]); W = V["words"]
def at(p, n=1):
    c = 0
    for x in W:
        if re.sub(r"[^а-яёa-z0-9]", "", x["w"].lower()).startswith(p):
            c += 1
            if c == n: return x["t"]
    raise KeyError(p)
GAP_AT, GAP = 8.75, 2.4
sh = lambda t: t + (GAP if t >= GAP_AT else 0)
E = {k: round(sh(at(*w) if isinstance(w, tuple) else at(w)), 3) for k, w in {
    "notcheat": "читер", "adv": "преимущество", "how": "когда", "his": "его", "yours": ("твой", 1), "server": "сервера", "smooth": "сглаживает",
    "ms": "десятки", "small": "кажется", "react": "реакция", "sees": "видишь", "shoots": "стреляет", "but": ("но", 2), "close": "вплотную",
    "far": "отойди", "first": "раньше", "move": "меняй", "q": ("держишь", 2)}.items()}
E["gapAt"] = GAP_AT; E["gap"] = GAP; E["ad"] = round(sh(22.15), 3); E["q"] = round(E["q"] - 0.3, 3)
TOT = V["dur"] + GAP + 1.3; E["total"] = round(TOT, 3)
json.dump(E, open("src/cs/peek1.timeline.json", "w"), ensure_ascii=False, indent=1)
N = int(SR * TOT); fx = np.zeros(N)
def put(t, x, g):
    i = int(t * SR); k = min(len(x), N - i)
    if 0 <= i < N: fx[i:i + k] += x[:k] * g
def pop(): n = int(SR * 0.09); return np.sin(2 * np.pi * (520 + 900 * np.exp(-tlin(n) * 40)) * tlin(n)) * np.exp(-tlin(n) * 38) * 0.6
def buzz(): n = int(SR * 0.22); return np.sign(np.sin(2 * np.pi * 140 * tlin(n))) * fade(n, 0.005, 0.05) * 0.12
put(0.02, thump(0.8, 50, 1.3), 1.0); put(0.05, pop(), 0.8)
for t in [E["notcheat"], E["adv"], E["how"], E["his"], E["yours"], E["server"], E["ms"], E["react"], E["sees"], E["far"], E["q"], E["q"] + 1.2]: put(t, pop(), 0.9)
put(E["shoots"], thump(0.6, 70, 1.4), 0.9); put(E["shoots"], click(2600, 0.04), 0.6)
put(E["but"], thump(1.0, 42, 1.4), 1.0)
put(E["close"], buzz(), 1.0)
for t in [E["first"], E["move"]]: put(t, ping(1568), 0.5); put(t + 0.12, ping(2093), 0.4)
with wave.open(f"{P}/sfx.wav", "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(fx, -1, 1) * 32767 * 0.7).astype(np.int16).tobytes())
rest = TOT - (GAP_AT + GAP + 12.9 + 12.0) + 0.2
segs = [("m_11770", 0.0, GAP_AT), ("m_16420", 26.0, GAP), ("m_1760", 8.0, 12.9), ("m_18390", 20.0, 12.0), ("m_5605", 20.0, rest)]
parts = []
for i, (src, a, d) in enumerate(segs):
    o = f"{P}/_bg{i}.mp4"; parts.append(o)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a}", "-t", f"{d}", "-i", f"{H}/{src}.mp4", "-filter_complex",
                    "fps=30,crop=608:1080:656:0,scale=1080:1920:flags=lanczos,setsar=1[v];[0:a]aresample=48000[a]",
                    "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "medium", "-crf", "15", "-c:a", "aac", "-b:a", "160k", o], check=True)
open(f"{P}/_bg.txt", "w").write("".join(f"file '{os.path.abspath(p)}'\n" for p in parts))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{P}/_bg.txt", "-c", "copy", f"{P}/bg.mp4"], check=True)
for p in parts + [f"{P}/_bg.txt"]: os.remove(p)
print(json.dumps(E, ensure_ascii=False))
