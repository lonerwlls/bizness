# звук Shorts «Tür zu!»: голос + настоящие тихие звуки по словам. python3 scripts/tuer_sound.py <voice.mp3> <out.wav>
import json, re, subprocess, sys
import numpy as np
SR = 48000; D = "public/schnitt/s2_eingang/snd/"
V = json.loads(re.search(r"= (\{.*\})", open("src/schnitt/tuer_voice.ts").read(), re.S).group(1)); W = V["words"]; N = int((W[-1]["e"] + 0.6) * SR)
def at(w, n=1):
    c = 0
    for x in W:
        if x["w"] == w:
            c += 1
            if c == n: return x["t"]
    raise SystemExit("нет слова " + w)
def lade(f, af="anull"):
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-af", af, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], stdout=subprocess.PIPE, check=True).stdout
    return np.frombuffer(b, np.float32).copy()
mix = np.zeros(N)
def leg(f, t, pk, laenge=None, ab=0):
    a = lade(D + f)[int(ab * SR):]
    if laenge: a = a[: int(laenge * SR)]
    k = min(len(a), int(0.08 * SR)); a[-k:] *= np.linspace(1, 0, k); a *= pk / (np.abs(a).max() + 1e-9); i = max(0, int(t * SR)); e = min(N, i + len(a))
    if e > i: mix[i:e] += a[: e - i]
def bett(f, a, b, pk, fi=0.4, fo=0.5):
    x = lade(D + f); n = int((b - a) * SR); x = np.tile(x, n // len(x) + 1)[:n]; x *= pk / (np.sqrt((x ** 2).mean()) + 1e-9) / 4
    k1, k2 = min(n, int(fi * SR)), min(n, int(fo * SR)); x[:k1] *= np.linspace(0, 1, k1); x[-k2:] *= np.linspace(1, 0, k2); i = int(a * SR); e = min(N, i + n); mix[i:e] += x[: e - i]
d, u1, da, gl, k2, u3, im, ke, er = at("Diesen"), at("Und"), at("Dabei"), at("Glaubst"), at("Die", 2), at("Und", 3), at("Im"), at("Kein"), at("Er")
bett("wind_cold.mp3", 0, d + 0.2, 0.10, 0.05); leg("cloth_soft.wav", 0.02, 0.14, 0.6)
leg("lightclunk1.wav", at("automatisch") - 0.3, 0.12); leg("ding1.ogg", at("installiert") + 0.36, 0.22)
bett("wind_cold.mp3", u1 - 0.2, da + 0.3, 0.22); leg("wood_squeak_01.ogg", at("setzen") + 0.12, 0.16); leg("step_snow.ogg", at("setzen") + 0.02, 0.2)
bett("wind_cold.mp3", da - 0.1, gl + 0.2, 0.09)
s = at("Mensch") + 0.3
while s < at("liegt", 2) if sum(x["w"] == "liegt" for x in W) > 2 else s < at("Tunnel"): leg("step_snow.ogg", s, 0.13, 0.35); s += 0.42 + 0.05 * np.sin(s * 9)
leg("gust.ogg", at("kalte") - 0.3, 0.16, 2.6)
bett("wind_cold.mp3", gl, k2, 0.02); leg("paper_02.ogg", at("Pizza") - 0.75, 0.16, 0.6)
for x in (0, 0.42): leg("drop_002.ogg", at("steinhart") + x, 0.34); leg("crunch.1.ogg", at("steinhart") + x + 0.02, 0.16, 0.25)
leg("squish.ogg", k2 + 0.5, 0.07)
bett("fire_small.mp3", u3 - 0.1, im + 0.2, 0.10); leg("sizzle.ogg", u3 + 0.1, 0.09, 2.2); leg("wood_squeak_01.ogg", at("sagt") - 0.1, 0.1)
bett("fire_small.mp3", im - 0.1, ke + 0.2, 0.15)
leg("paper_01.ogg", at("Strom") - 0.02, 0.24); leg("paper_02.ogg", at("Gas") - 0.02, 0.24); leg("paper_01.ogg", at("Nebenkostenabrechnung") + 0.42, 0.26); leg("cloth_soft.wav", at("Tränen") - 0.2, 0.14, 0.6)
bett("wind_cold.mp3", er - 0.1, V["dur"] + 0.8, 0.07); leg("lightclunk1.wav", at("unters") - 0.15, 0.24); leg("cloth_soft.wav", er + 0.1, 0.14, 0.7); leg("squish.ogg", at("Was") + 0.15, 0.09)
v = lade(sys.argv[1], "loudnorm=I=-15:TP=-2:LRA=9"); m = mix.copy(); m[: min(N, len(v))] += v[:N]
m = np.tanh(m * 1.02) * 0.97; st = np.stack([m, m], 1).astype(np.float32)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", sys.argv[2]], input=st.tobytes(), check=True); print("звук", round(N / SR, 2), "с, пик", round(float(np.abs(m).max()), 2))
