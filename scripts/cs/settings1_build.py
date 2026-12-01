# Сборка таймлайна, звуков и фона для «Настройки, которые меняют про» (v2, ближе к образцу пользователя).
# python3 scripts/cs/settings1_build.py <папка с исходниками трансляций m_*.mp4>
import json, re, sys, subprocess, wave, os
sys.path.insert(0, "scripts")
import numpy as np
from sfxlib import SR, thump, click, ping, noise, bp, lp, fade, tt as tlin
H = sys.argv[1]; P = "public/cs/settings1"
s = open("src/cs/settings1.voice.ts").read(); V = json.loads(s[s.index("{"):s.rindex("}") + 1]); W = V["words"]
def at(p, n=1):
    c = 0
    for x in W:
        if re.sub(r"[^а-яёa-z0-9]", "", x["w"].lower()).startswith(p):
            c += 1
            if c == n: return x["t"]
    raise KeyError(p)
GAP_AT, GAP = 6.75, 2.4           # после «Дело в настройках» — пауза: чистая игра без голоса (как в образце)
sh = lambda t: t + (GAP if t >= GAP_AT else 0)
E = {k: round(sh(at(w)), 3) for k, w in {
    "res": "первое", "pct": "около", "wide": "враги", "sens": "второе", "edpi": "большинства", "dpi": "это",
    "pad": "чтобы", "steady": "зато", "but": "но", "fov": "растянутая", "weeks": "привыкают", "copy": "скопируешь", "q": "играешь"}.items()}
E["q"] = round(E["q"] - 0.7, 3); E["cfg"] = round(at("дело"), 3); E["gapAt"] = GAP_AT; E["gap"] = GAP
TOT = V["dur"] + GAP + 1.3; E["total"] = round(TOT, 3); E["ad"] = round(sh(18.1), 3)
json.dump(E, open("src/cs/settings1.timeline.json", "w"), ensure_ascii=False, indent=1)
# звуки интерфейса: «поп» на появлении, удар на хуке и повороте, «дзынь» на галочке, глухой «бзз» на крестиках
N = int(SR * TOT); fx = np.zeros(N)
def put(t, x, g):
    i = int(t * SR); k = min(len(x), N - i)
    if 0 <= i < N: fx[i:i + k] += x[:k] * g
def pop(): n = int(SR * 0.09); return np.sin(2 * np.pi * (520 + 900 * np.exp(-tlin(n) * 40)) * tlin(n)) * np.exp(-tlin(n) * 38) * 0.6
def buzz(): n = int(SR * 0.22); return np.sign(np.sin(2 * np.pi * 140 * tlin(n))) * fade(n, 0.005, 0.05) * 0.12
put(0.02, thump(0.8, 50, 1.3), 1.0); put(0.05, pop(), 0.8)
for t in [E["cfg"], E["res"], E["res"] + 0.3, E["pct"], E["wide"], E["sens"], E["sens"] + 0.3, E["edpi"], E["dpi"], E["pad"], E["q"], E["q"] + 1.2]: put(t, pop(), 0.9)
put(E["steady"], ping(1568), 0.5); put(E["steady"] + 0.12, ping(2093), 0.4)
put(E["but"], thump(1.0, 42, 1.4), 1.0)
for t in [E["fov"], E["weeks"]]: put(t, buzz(), 1.0)
put(E["copy"], thump(0.5, 70, 1.3), 0.8); put(E["copy"], click(2600, 0.04), 0.6)
with wave.open(f"{P}/sfx.wav", "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(fx, -1, 1) * 32767 * 0.7).astype(np.int16).tobytes())
# фон: игра на весь экран (затемнение/размытие делает сам ролик)
segs = [("m_16420", 26.0, GAP_AT), ("m_16420", 33.0, GAP), ("m_18390", 2.0, 11.25), ("m_5605", 2.0, 15.1), ("m_21525", 0.0, 11.1), ("m_1760", 0.0, TOT - (GAP_AT + GAP + 11.25 + 15.1 + 11.1) + 0.2)]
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
