# звук длинных фильмов: голос + тихие настоящие звуки. python3 scripts/film16_sound.py luft|haus|fluss out.wav
import json, re, subprocess, sys
import numpy as np
SR = 48000; D = "public/schnitt/snd/"; ID = sys.argv[1]
VD, VT = {"luft": ("luftblase", "luftblase_voice"), "haus": ("haus", "haus_voice"), "fluss": ("fluss", "fluss_voice")}[ID]
W = json.loads(re.search(r"= (\{.*\})", open(f"src/schnitt/{VT}.ts").read(), re.S).group(1))["words"]; END = W[-1]["e"] + 1.0; N = int(END * SR); mix = np.zeros(N); C = {}
def lade(f, af="anull"):
    if (f, af) not in C: C[f, af] = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-af", af, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], stdout=subprocess.PIPE, check=True).stdout, np.float32)
    return C[f, af].copy()
def rt(rate): return "anull" if rate == 1 else f"asetrate={int(SR*rate)},aresample={SR}"
def leg(f, t, pk, laenge=None, ab=0, rate=1.0):
    a = lade(D + f, rt(rate))[int(ab * SR):]
    if laenge: a = a[: int(laenge * SR)]
    k = min(len(a), int(0.08 * SR)); a[-k:] *= np.linspace(1, 0, k); a *= pk / (np.abs(a).max() + 1e-9); i = max(0, int(t * SR)); e = min(N, i + len(a))
    if e > i: mix[i:e] += a[: e - i]
def bett(f, a, b, pk, fi=0.4, fo=0.5, rate=1.0):
    x = lade(D + f, rt(rate)); b = min(b, END); n = int((b - a) * SR); x = np.tile(x, n // len(x) + 1)[:n]; x *= pk / (np.sqrt((x ** 2).mean()) + 1e-9) / 4
    k1, k2 = min(n, int(fi * SR)), min(n, int(fo * SR)); x[:k1] *= np.linspace(0, 1, k1); x[-k2:] *= np.linspace(1, 0, k2); i = int(a * SR); e = min(N, i + n); mix[i:e] += x[: e - i]
def tropf(a, b, pk, sd=1, lo=0.15, hi=0.6, r0=0.5, r1=1.1):
    r = np.random.default_rng(sd); t = a + 0.1
    while t < b - 0.3: leg("drop_002.ogg", t, pk * r.uniform(0.5, 1), rate=round(r.uniform(r0, r1), 1)); t += r.uniform(lo, hi)
def rausch(a, b, pk, weich=160, fi=0.35, fo=0.35):  # глухой гул: вода, лава, глубина
    b = min(b, END); x = np.random.default_rng(int(a * 7)).normal(size=int((b - a) * SR)); k = np.exp(-np.arange(1200) / weich); k /= k.sum(); x = np.convolve(np.convolve(x, k, "same"), k, "same"); x *= pk / (np.abs(x).max() + 1e-9); q = min(len(x) // 3, int(fi * SR)); z = min(len(x) // 3, int(fo * SR)); x[:q] *= np.linspace(0, 1, q); x[-z:] *= np.linspace(1, 0, z); i = int(a * SR); e = min(N, i + len(x)); mix[i:e] += x[: e - i]
def wasser(a, b, pk=0.12, tr=0.08): rausch(a, b, pk); tropf(a, b, tr, int(a), r0=0.3, r1=0.8)
def schritte(a, n, d, pk, f="footstep"): [leg("0%d-footstep.ogg" % (1 + i % 2), a + i * d, pk) for i in range(n)]
def luft():
    bett("wind_cold.mp3", 0, 2.2, 0.07, 0.1); schritte(0.1, 5, 0.42, 0.12); leg("door_close_01.ogg", 2.0, 0.16); leg("metal_open_01.ogg", 4.6, 0.12, 1.2, rate=0.6); leg("gust.ogg", 5.4, 0.12, 2.4)
    wasser(6.0, 10.2, 0.14); leg("metal_hit_02.ogg", 9.0, 0.16, 0.9, rate=0.5); leg("clink.wav", 10.5, 0.08); bett("sizzle.ogg", 10.2, 16.4, 0.05); leg("paper_01.ogg", 13.9, 0.1, 0.6)
    wasser(16.6, 26.8, 0.1); leg("metal_open_01.ogg", 23.4, 0.12, 1.4, rate=0.7)
    bett("wind_cold.mp3", 26.8, 36.5, 0.17); [leg("gust.ogg", t, 0.14, 2.4) for t in (27.2, 30.0, 32.6)]; leg("metal_hit_02.ogg", 33.2, 0.26, 1.2, rate=0.4); rausch(32.5, 36.6, 0.2)
    leg("door_close_01.ogg", 37.0, 0.22, rate=0.6); leg("lightclunk1.wav", 39.0, 0.14); wasser(39.5, 44.0, 0.2, 0.14); leg("gust.ogg", 42, 0.14, 2)
    rausch(43.8, 50.8, 0.2); [leg("drop_002.ogg", 44 + i * 0.35, 0.12, rate=0.4) for i in range(18)]; leg("squish.ogg", 51.3, 0.2, 0.8); tropf(51.6, 55, 0.14); leg("gust.ogg", 51.7, 0.1, 0.8)
    wasser(52.6, 55.3, 0.07); leg("clink.wav", 56.0, 0.09, 1.2); tropf(55.5, 61, 0.09, 3); leg("squish.ogg", 59.4, 0.12); wasser(61, 69.7, 0.07, 0.07); leg("metal_hit_02.ogg", 67.4, 0.12, 0.8, rate=0.7); [leg("click_001.ogg", 69.9 + i * 0.5, 0.05) for i in range(4)]
    wasser(71.9, 79, 0.1); [leg("lightclunk1.wav", t, 0.09, rate=0.7) for t in (74.2, 75.6, 77.0)]
    leg("cloth_soft.wav", 79.6, 0.14, 0.8); leg("cloth_soft.wav", 81.0, 0.14, 0.8, rate=0.9); leg("wood_squeak_01.ogg", 82.0, 0.14, 0.7); leg("kid_laugh.mp3", 82.6, 0.05, 1.8); leg("tarp.wav", 83.3, 0.08, 1.2)
    wasser(86.2, 97.6, 0.09, 0.09); [leg("gust.ogg", t, 0.05, 1.1, rate=1.4) for t in (92.0, 94.0, 96.0)]
    [leg("click_001.ogg", 98 + i * 0.5, 0.035) for i in range(20)]; bett("cloth_soft.wav", 105.0, 108.3, 0.05, 0.6, 0.6, 0.4); leg("wood_squeak_01.ogg", 104.6, 0.1, 0.6)
    wasser(108.4, 119.4, 0.09, 0.08); leg("gust.ogg", 117.9, 0.09, 1.6); wasser(119.4, 121.3, 0.12); bett("sizzle.ogg", 121.6, 123.4, 0.07); leg("pop1.ogg", 121.7, 0.12); wasser(123.4, 129.7, 0.1, 0.1); [leg("squish.ogg", t, 0.14, 0.5) for t in (125.3, 126.3, 127.2)]; wasser(129.7, 133.7, 0.12)
    wasser(133.7, 139.5, 0.1); leg("squish.ogg", 134.68, 0.26, 0.6); leg("gust.ogg", 134.3, 0.12, 0.8); bett("birds.mp3", 139.5, 144.9, 0.05); tropf(139.6, 144.9, 0.09, 8); leg("kid_laugh.mp3", 139.9, 0.06, 1.6); leg("squish.ogg", 141.0, 0.18); [leg("click_001.ogg", 143.2 + i * 0.07, 0.03) for i in range(18)]
    wasser(144.9, 157, 0.1); [leg("cloth_soft.wav", t, 0.12, 0.4) for t in (149.2, 150.1, 151.2)]; leg("squish.ogg", 152.6, 0.14); leg("wood_squeak_01.ogg", 153.0, 0.08, 0.6); leg("squish.ogg", 154.2, 0.2); tropf(154.2, 157, 0.13, 9)
    leg("lightclunk1.wav", 157.6, 0.16); leg("ding1.ogg", 158.6, 0.14); leg("paper_02.ogg", 158.9, 0.06); wasser(160.1, 163.3, 0.1); leg("clink.wav", 162.1, 0.09, 0.9); [leg("ding1.ogg", 163.6 + i * 0.45, 0.06, rate=1.5) for i in range(3)]; leg("lightclunk1.wav", 164.88, 0.3); leg("wood_squeak_01.ogg", 165.4, 0.1, 0.6)
    # дальше всерьёз: почти тишина
    rausch(167.4, 188.8, 0.07, 400, 1.2, 1); [leg("drop_002.ogg", t, 0.09, rate=0.5) for t in (169.0, 172.4, 176.9, 181.8, 183.0, 187.2, 188.2)]; leg("metal_open_01.ogg", 178.45, 0.14, 1.3, rate=0.5); leg("wood_squeak_01.ogg", 179.0, 0.1, 0.8, rate=0.5)
    bett("wind_cold.mp3", 188.8, 191.6, 0.06); leg("squish.ogg", 191.2, 0.2); leg("squish.ogg", 191.65, 0.16); wasser(191.6, 197, 0.12, 0.09); [leg("gust.ogg", t, 0.06, 1.2, rate=0.6) for t in (192.4, 194.8, 196.2)]
    rausch(197, 205.9, 0.07); [leg("metal_hit_02.ogg", t, 0.16, 0.5, rate=0.6) for t in (198.0, 198.5, 199.0)]; [leg("metal_hit_02.ogg", t, 0.3, 0.6, rate=0.5) for t in (199.65, 200.1, 200.5, 200.95, 201.35)]; tropf(202, 206, 0.06, 4, 0.4, 0.9, 0.4, 0.6); leg("ding1.ogg", 204.7, 0.05, rate=0.5)
    [leg("click_001.ogg", 206 + i * 0.4, 0.05) for i in range(9)]; wasser(209.5, 212.7, 0.1); leg("cloth_soft.wav", 211.7, 0.16, 0.5); leg("squish.ogg", 212.85, 0.24); tropf(212.8, 213.8, 0.14); leg("paper_02.ogg", 213.9, 0.1); leg("cloth_soft.wav", 214.0, 0.12, 0.7)
    wasser(215, 217.8, 0.1); leg("lightclunk1.wav", 216.6, 0.18); leg("whoosh.wav", 216.95, 0.1); leg("cloth_soft.wav", 217.9, 0.18, 0.7); leg("clink.wav", 218.8, 0.09, 0.8); leg("metal_hit_02.ogg", 219.5, 0.22, 0.7)
    bett("engine_start_01.mp3", 222.3, 228.7, 0.07); [leg("squish.ogg", 223.55 + i * 0.12, 0.12, 0.2, rate=1.3) for i in range(12)]; leg("pop1.ogg", 225.88, 0.4); bett("sizzle.ogg", 225.95, 228.7, 0.3, 0.03, 0.8); tropf(226.4, 228.7, 0.12, 5)
    leg("lightclunk1.wav", 229.7, 0.14); [leg("click_001.ogg", 229 + i, 0.04) for i in range(4)]; rausch(232.8, 246.2, 0.08); [leg("pop2.ogg", 234.6 + i * 0.22, 0.04) for i in range(12)]; [leg("door_close_01.ogg", 237.9 + i * 0.5, 0.1, 0.22, rate=0.5) for i in range(6)]; [leg("pop2.ogg", 239 + i * 0.16, 0.07) for i in range(16)]; leg("pop1.ogg", 241.45, 0.3); bett("sizzle.ogg", 241.5, 243.4, 0.2, 0.05)
    leg("cloth_soft.wav", 244.6, 0.13, 0.5); wasser(246.2, 249, 0.12); leg("metal_open_01.ogg", 246.6, 0.09, 1.6, rate=0.6); leg("metal_hit_02.ogg", 250.3, 0.18, 0.7); bett("wind_cold.mp3", 251.5, 254.6, 0.05); bett("birds.mp3", 251.5, 254.4, 0.05); rausch(254.6, 263.3, 0.06); bett("sizzle.ogg", 258.3, 263.2, 0.05, 0.6)
    [leg("click_001.ogg", 263.4 + i * 0.16, 0.08) for i in range(20)]; leg("ding1.ogg", 266.3, 0.1); rausch(267.2, 275.9, 0.05); leg("door_close_01.ogg", 268.8, 0.12, rate=0.6); leg("lightclunk1.wav", 272.5, 0.22); leg("clink.wav", 273.5, 0.1, 0.8); leg("kid_laugh.mp3", 274.5, 0.03, 1.2, rate=0.7)
    leg("metal_open_01.ogg", 275.95, 0.2, 1.2); bett("birds.mp3", 276.5, 277.4, 0.06, 0.3, 0.3); bett("wind_cold.mp3", 277.4, 282.8, 0.045, 0.8, 0.8); [leg("drop_002.ogg", t, 0.06, rate=0.5) for t in (278.2, 279.9, 281.6)]
    wasser(282.8, 292.4, 0.1); [leg("metal_hit_02.ogg", t, 0.12, 0.7, rate=0.4) for t in (284.0, 284.9, 285.8)]; leg("ding1.ogg", 286.3, 0.1); leg("cloth_soft.wav", 290.9, 0.14, 0.6); wasser(292.4, 300, 0.07); [leg("pop1.ogg", t, 0.12) for t in (293.95, 294.55, 295.15)]; [leg("pop2.ogg", t, 0.1) for t in (295.8, 296.15, 296.5)]; leg("cloth_soft.wav", 297.2, 0.12, 0.4); leg("lightclunk1.wav", 298.8, 0.12)
    [leg("click_001.ogg", 300.2 + i * 0.6, 0.04) for i in range(5)]; leg("wood_squeak_01.ogg", 303.2, 0.2, 0.9); leg("crunch.1.ogg", 303.9, 0.18); leg("wood_squeak_01.ogg", 304.0, 0.16, 0.8, rate=0.7); leg("door_close_01.ogg", 304.45, 0.34, rate=0.6); [leg("crunch.1.ogg", 304.5 + i * 0.15, 0.13, 0.3) for i in range(5)]; leg("whoosh.wav", 304.6, 0.14); leg("door_close_01.ogg", 306.3, 0.3, rate=0.5); [leg("drop_002.ogg", 306.6 + i * 0.2, 0.06, rate=1.1) for i in range(5)]
if __name__ == "__main__":
    if ID == "haus": sys.path.insert(0, "scripts"); from haus_sound import haus; haus(globals())
    elif ID == "fluss": sys.path.insert(0, "scripts"); from fluss_sound import fluss; fluss(globals())
    else: luft()
    v = lade(f"public/schnitt/{VD}/voice.mp3", "loudnorm=I=-15:TP=-2:LRA=9"); m = mix.copy(); m[: min(N, len(v))] += v[:N]
    m = np.tanh(m * 1.02) * 0.97; st = np.stack([m, m], 1).astype(np.float32)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", sys.argv[2]], input=st.tobytes(), check=True); print("звук", round(N / SR, 2), "с, пик", round(float(np.abs(m).max()), 2))
