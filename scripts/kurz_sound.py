# звук Shorts: голос + тихие настоящие звуки по словам. python3 scripts/kurz_sound.py loch out.wav
import json, re, subprocess, sys
import numpy as np
SR = 48000; D = "public/schnitt/snd/"; ID = sys.argv[1]; ORT = {"loch": "s1_loch", "stunde": "s3_stunde", "sieben": "s4_sieben", "kammer": "s6_kammer", "tuer": "s2_eingang", "luft": "s5_luft"}[ID]
V = json.loads(re.search(r"= (\{.*\})", open(f"src/schnitt/{ID}_voice.ts").read(), re.S).group(1)); W = V["words"]; END = W[-1]["e"] + 0.6; N = int(END * SR)
def at(w, n=1):
    c = 0
    for x in W:
        if x["w"] == w:
            c += 1
            if c == n: return x["t"]
    raise SystemExit(f"нет слова {w} {n}")
def lade(f, af="anull"):
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-af", af, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], stdout=subprocess.PIPE, check=True).stdout
    return np.frombuffer(b, np.float32).copy()
mix = np.zeros(N)
def leg(f, t, pk, laenge=None, ab=0, rate=1.0):
    a = lade(D + f, "anull" if rate == 1 else f"asetrate={int(SR*rate)},aresample={SR}")[int(ab * SR):]
    if laenge: a = a[: int(laenge * SR)]
    k = min(len(a), int(0.08 * SR)); a[-k:] *= np.linspace(1, 0, k); a *= pk / (np.abs(a).max() + 1e-9); i = max(0, int(t * SR)); e = min(N, i + len(a))
    if e > i: mix[i:e] += a[: e - i]
def bett(f, a, b, pk, fi=0.4, fo=0.5):
    x = lade(D + f); b = min(b, END); n = int((b - a) * SR); x = np.tile(x, n // len(x) + 1)[:n]; x *= pk / (np.sqrt((x ** 2).mean()) + 1e-9) / 4
    k1, k2 = min(n, int(fi * SR)), min(n, int(fo * SR)); x[:k1] *= np.linspace(0, 1, k1); x[-k2:] *= np.linspace(1, 0, k2); i = int(a * SR); e = min(N, i + n); mix[i:e] += x[: e - i]
def loch():
    re_, je, irg, bis, sl, als, ein, daf, dei, und = at("reißen"), at("Jetzt"), at("Irgendein"), at("Bis"), at("schlimmste") - 0.65, at("Also"), at("Ein"), at("dafür"), at("Deine"), at("Und")
    leg("lightclunk1.wav", re_, 0.2); leg("tarp.wav", re_ + 0.2, 0.14, 1.4); bett("wind_cold.mp3", re_ + 0.1, je, 0.15, 0.3); leg("cloth_soft.wav", at("Schal"), 0.12, 0.6)
    bett("wind_cold.mp3", je - 0.1, irg, 0.2); leg("gust.ogg", je + 1, 0.12, 3); leg("metal_hit_02.ogg", at("Kaffeetasse") + 0.6, 0.07, 0.6); leg("gust.ogg", at("offen") - 0.9, 0.14, 1.6)
    bett("fire_small.mp3", irg - 0.1, bis + 2.4, 0.13); bett("wind_cold.mp3", irg, at("Socke") + 0.1, 0.08, 0.2, 0.15); leg("cloth_soft.wav", at("Socke") - 0.05, 0.24, 0.6); leg("squish.ogg", at("Socke") + 0.25, 0.12); leg("cloth_soft.wav", at("Herzlichen") + 0.6, 0.12, 0.7)
    bett("fire_small.mp3", bis + 2.2, sl, 0.05); leg("gust.ogg", at("Kohlenmonoxid") - 0.2, 0.09, 2.2)
    for x in (0.5, 2.0, 3.4, 4.8): leg("crunch.1.ogg", sl + x, 0.1, 0.3)
    leg("paper_01.ogg", sl + 0.2, 0.09, 0.6); bett("wind_cold.mp3", als - 0.1, daf, 0.16); leg("cloth_soft.wav", at("raus") - 0.1, 0.26, 0.5); leg("pop1.ogg", at("raus") + 0.12, 0.26); leg("gust.ogg", at("raus") + 0.2, 0.22, 2.2)
    bett("birds.mp3", daf - 1.2, dei + 0.2, 0.1); leg("cloth_soft.wav", daf + 0.5, 0.14, 0.7)
    leg("ding1.ogg", dei + 0.15, 0.14)
    for i in range(12): leg("click_001.ogg", dei + 0.75 + i * 0.12, 0.07)
    for i in range(9): leg("click_001.ogg", at("Sag") + 0.36 + i * 0.075, 0.09)
    bett("wind_cold.mp3", und - 0.1, END, 0.14); leg("gust.ogg", at("warm") - 0.5, 0.1, 2.4)
def stunde():
    er, tu, ank, dan, nac, sta, rau, bue, den = at("Erste"), at("Das"), at("Ankunft"), at("Dann"), at("Nach"), at("Status"), at("Rauskommen"), at("Du", 2), at("Den")
    bett("wind_cold.mp3", 0, er, 0.08, 0.1); leg("swallow-02.ogg", at("verschluckt"), 0.34); leg("woosh1.ogg", at("hier") - 0.5, 0.1); leg("ding1.ogg", at("hier") - 0.05, 0.14)
    leg("whoosh.wav", er - 0.1, 0.12)
    for i in range(7): leg("squish.ogg", at("geschoben") - 0.4 + i * 1.21, 0.13, 0.5)
    leg("cloth_soft.wav", tu + 0.3, 0.16, 0.7); leg("snowsteps_soft.wav", at("Handstand"), 0.16, 0.25); leg("swallow-02.ogg", at("Handstand") + 0.7, 0.14); leg("cloth_soft.wav", at("Frag"), 0.12, 0.6)
    bett("bath.mp3", ank - 0.1, dan, 0.12)
    for i in range(3): leg("pop2.ogg", at("Zucker") + 0.1 + i * 0.75, 0.1)
    leg("clink.wav", at("Ich") - 0.2, 0.09)
    t = dan + 0.2
    while t < nac - 0.3: leg("thump_soft.ogg", t, 0.13, 0.25); t += 0.449
    for i in range(3): leg("squish.ogg", at("Drei") + i * 0.22, 0.09, 0.3)
    leg("squish.ogg", at("Brei") - 0.4, 0.22)
    leg("woosh1.ogg", nac - 0.1, 0.07)
    for i in range(9): leg("pop1.ogg", at("lässt") + 0.15 + i * 0.27, 0.07)
    for a in (nac + 0.2, at("Kaugummi", 3), at("Heute", 1) + 0.6, at("Er", 1) + 0.5):
        for i in range(4): leg("pop2.ogg", a + 0.05 + i * 0.21, 0.05, 0.12)
    leg("cloth_soft.wav", at("Heute", 1) - 0.2, 0.14, 0.4); leg("cloth_soft.wav", at("Heute", 2) - 0.2, 0.14, 0.4)
    leg("ding1.ogg", at("verzögert") - 0.1, 0.14); leg("cloth_soft.wav", at("War"), 0.12, 0.7)
    leg("lightclunk1.wav", at("leer") - 0.25, 0.22)
    for i in range(7): leg("cloth_soft.wav", at("kommt") + i * 0.33, 0.11 + 0.012 * i, 0.32, rate=1.35)
    bett("bath.mp3", at("kommt"), bue, 0.07); leg("squish.ogg", at("Putzkolonne") + 0.4, 0.14)
    for i in range(16): leg("click_001.ogg", bue + 0.1 + i * 0.16 + 0.04 * (i % 3), 0.04)
    leg("vacuum_open.ogg", at("still") + 0.12, 0.3, 1.5, rate=0.45); leg("squish.ogg", at("still") + 0.2, 0.2, 0.9, rate=0.5)
    for i in range(12): leg("pop2.ogg", den + 0.15 + i * 0.156, 0.05, 0.12)
    leg("doorcreak.wav", at("Das", 2) + 0.35, 0.1, 0.8); leg("heavy_thud_01.ogg", at("Das", 2) + 1.05, 0.16, 0.6); leg("paper_01.ogg", at("Das", 2) + 1.25, 0.2, 0.4)
globals()[ID]()
v = lade(f"public/schnitt/{ORT}/voice.mp3", "loudnorm=I=-15:TP=-2:LRA=9"); m = mix.copy(); m[: min(N, len(v))] += v[:N]
m = np.tanh(m * 1.02) * 0.97; st = np.stack([m, m], 1).astype(np.float32)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", sys.argv[2]], input=st.tobytes(), check=True); print("звук", round(N / SR, 2), "с, пик", round(float(np.abs(m).max()), 2))
