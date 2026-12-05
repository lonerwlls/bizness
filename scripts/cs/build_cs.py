# Общий сборщик CS-ролика: таймлайн по словам озвучки, звуки интерфейса, фон из кусков трансляций.
# python3 scripts/cs/build_cs.py <конфиг.json>
# конфиг: {"id": "tick1", "gapAt": 3.9, "gap": 2.2, "adVoice": 23.9,
#          "beats": {"имя": "слово" | ["слово", n] | число_сек}, "sfx": {"pop": [имена], "hit": [...], "ding": [...], "buzz": [...]},
#          "bg": [["путь.mp4", начало, длительность], ...]}   (последний кусок растягивается до конца)
import json, re, sys, subprocess, wave, os
sys.path.insert(0, "scripts")
import numpy as np
from sfxlib import SR, thump, click, ping, fade, tt as tlin
C = json.load(open(sys.argv[1])); ID = C["id"]; P = f"public/cs/{ID}"
s = open(f"src/cs/{ID}.voice.ts").read(); V = json.loads(s[s.index("{"):s.rindex("}") + 1]); W = V["words"]
def at(p, n=1):
    c = 0
    for x in W:
        if re.sub(r"[^а-яёa-z0-9]", "", x["w"].lower()).startswith(p):
            c += 1
            if c == n: return x["t"]
    raise KeyError(p)
GA, GP = C["gapAt"], C["gap"]
sh = lambda t: t + (GP if t >= GA else 0)
E = {}
for k, w in C["beats"].items():
    t = w if isinstance(w, (int, float)) else at(*w) if isinstance(w, list) else at(w)
    E[k] = round(sh(t), 3)
TOT = V["dur"] + GP + 1.3
E.update(gapAt=GA, gap=GP, ad=round(sh(C["adVoice"]), 3), total=round(TOT, 3))
json.dump(E, open(f"src/cs/{ID}.timeline.json", "w"), ensure_ascii=False, indent=1)
N = int(SR * TOT); fx = np.zeros(N)
def put(t, x, g):
    i = int(t * SR); k = min(len(x), N - i)
    if 0 <= i < N: fx[i:i + k] += x[:k] * g
def pop(): n = int(SR * 0.09); return np.sin(2 * np.pi * (520 + 900 * np.exp(-tlin(n) * 40)) * tlin(n)) * np.exp(-tlin(n) * 38) * 0.6
def buzz(): n = int(SR * 0.22); return np.sign(np.sin(2 * np.pi * 140 * tlin(n))) * fade(n, 0.005, 0.05) * 0.12
put(0.02, thump(0.8, 50, 1.3), 1.0); put(0.05, pop(), 0.8)
X = C.get("sfx", {})
for k in X.get("pop", []): put(E[k], pop(), 0.9)
for k in X.get("hit", []): put(E[k], thump(1.0, 42, 1.4), 1.0)
for k in X.get("ding", []): put(E[k], ping(1568), 0.5); put(E[k] + 0.12, ping(2093), 0.4)
for k in X.get("buzz", []): put(E[k], buzz(), 1.0)
with wave.open(f"{P}/sfx.wav", "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(fx, -1, 1) * 32767 * 0.7).astype(np.int16).tobytes())
if "bg" not in C: print(json.dumps(E, ensure_ascii=False)); sys.exit(0)
segs = C["bg"]; used = sum(d for _, _, d in segs[:-1]); segs[-1][2] = TOT - used + 0.2
parts = []
for i, (src, a, d) in enumerate(segs):
    o = f"{P}/_bg{i}.mp4"; parts.append(o)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a}", "-t", f"{d}", "-i", src, "-filter_complex",
                    "fps=30,crop=608:1080:656:0,scale=1080:1920:flags=lanczos,setsar=1[v];[0:a]aresample=48000[a]",
                    "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "medium", "-crf", "15", "-c:a", "aac", "-b:a", "160k", o], check=True)
open(f"{P}/_bg.txt", "w").write("".join(f"file '{os.path.abspath(p)}'\n" for p in parts))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{P}/_bg.txt", "-c", "copy", f"{P}/bg.mp4"], check=True)
for p in parts + [f"{P}/_bg.txt"]: os.remove(p)
print(json.dumps(E, ensure_ascii=False))
