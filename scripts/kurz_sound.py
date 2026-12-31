# звук Shorts: голос + тихие настоящие звуки по словам. python3 scripts/kurz_sound.py loch out.wav
import json, os, re, subprocess, sys
import numpy as np
SR = 48000; D = "public/schnitt/snd/"; ID = sys.argv[1]; ORT = {"loch": "s1_loch", "stunde": "s3_stunde", "sieben": "s4_sieben", "kammer": "s6_kammer", "tuer": "s2_eingang", "luft6": "s5_luft", "dyra": "s9_dyra", "arbuz": "s10_arbuz", "kiste": "s12_kiste", "pfeifen": "s13_pfeifen"}[ID]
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
def tropf(a, b, pk, sd=1):  # плеск и капли
    r = np.random.default_rng(sd); t = a + 0.1
    while t < b - 0.3: leg("drop_002.ogg", t, pk * r.uniform(0.5, 1), rate=r.uniform(0.5, 1.1)); t += r.uniform(0.15, 0.6)
def stunde():
    er, tu, ank, dan, nac, sta, rau, bue, den = at("Erste"), at("Das"), at("Ankunft"), at("Dann"), at("Nach"), at("Status"), at("Rauskommen"), at("Du", 2), at("Den")
    bett("wind_cold.mp3", 0, er, 0.08, 0.1); leg("swallow-02.ogg", at("verschluckt"), 0.34); leg("woosh1.ogg", at("hier") - 0.5, 0.1); leg("ding1.ogg", at("hier") - 0.05, 0.14)
    leg("whoosh.wav", er - 0.1, 0.12)
    for i in range(7): leg("squish.ogg", at("geschoben") - 0.4 + i * 1.21, 0.13, 0.5)
    leg("cloth_soft.wav", tu + 0.3, 0.16, 0.7); leg("wood_squeak_01.ogg", at("Handstand"), 0.12, 0.4); leg("swallow-02.ogg", at("Handstand") + 0.7, 0.14); leg("cloth_soft.wav", at("Frag"), 0.12, 0.6)
    tropf(ank, dan, 0.13)
    for i in range(3): leg("pop2.ogg", at("Zucker") + 0.1 + i * 0.75, 0.1)
    leg("clink.wav", at("Ich") - 0.2, 0.09)
    t = dan + 0.2
    while t < nac - 0.3: leg("door_close_01.ogg", t, 0.12, 0.22, rate=0.6); t += 0.449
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
    tropf(at("kommt"), bue, 0.09, 2); leg("squish.ogg", at("Putzkolonne") + 0.4, 0.14)
    for i in range(16): leg("click_001.ogg", bue + 0.1 + i * 0.16 + 0.04 * (i % 3), 0.04)
    leg("squish.ogg", at("still") + 0.12, 0.3, 1.2, rate=0.35); leg("swallow-02.ogg", at("still") + 0.5, 0.24, 1.2, rate=0.45)
    for i in range(12): leg("pop2.ogg", den + 0.15 + i * 0.156, 0.05, 0.12)
    leg("wood_squeak_01.ogg", at("Das", 2) + 0.35, 0.1, 0.8); leg("door_close_01.ogg", at("Das", 2) + 1.05, 0.16, 0.6); leg("paper_01.ogg", at("Das", 2) + 1.25, 0.2, 0.4)
def sieben():
    kn, wo, ab, nac, je, un = at("Kurz"), at("Woher"), at("Aber"), at("Nach"), at("Jetzt"), at("Und", 2)
    for i in range(8): leg("click_001.ogg", 0.15 + i * 0.2 + 0.04 * (i % 3), 0.06)
    leg("woosh1.ogg", at("geschickt") - 0.1, 0.1); leg("ding1.ogg", at("Häufig") - 0.15, 0.16)
    for w in ("Kaugummi", "sieben", "betende", "Sonnenblume"): leg("pop2.ogg", at(w), 0.08)
    kl, zd, du = at("Klassenfahrt"), at("Und", 1), at("Du", 1)
    bett("engine_start_01.mp3", kn, zd, 0.09); leg("kid_laugh.mp3", kn + 0.4, 0.07, 2.0); leg("pop1.ogg", kl + 0.36, 0.34)
    bett("fire_small.mp3", zd, du, 0.05); leg("clink.wav", zd + 0.3, 0.07); leg("swallow-02.ogg", at("Date") - 0.05, 0.3)
    for i in range(3): leg("0%d-footstep.ogg" % (1 + i % 2), du + 0.1 + i * 0.33, 0.14)
    leg("clink.wav", at("Automat"), 0.12); leg("drop_002.ogg", at("Automat") + 0.6, 0.2)
    bett("crowd.ogg", wo, ab, 0.12) if os.path.exists(D + "crowd.ogg") else None
    for i in range(5): leg("squish.ogg", at("kann") + i * 0.42, 0.1, 0.35)
    leg("ding1.ogg", at("Eins") + 0.15, 0.2); leg("pop1.ogg", at("null"), 0.12)
    ind, al = at("In"), at("Also")
    leg("wood_squeak_01.ogg", at("Schulbank") - 0.3, 0.14, 0.7); 
    for i in range(6): leg("click_001.ogg", at("zwanzig") + i * 0.16, 0.06)
    leg("crunch.1.ogg", at("trocken"), 0.08, 0.3); leg("whoosh.wav", ind - 0.15, 0.12); tropf(ind, al, 0.16, 4); leg("squish.ogg", at("glatt"), 0.18); leg("cloth_soft.wav", at("ständig") - 0.2, 0.2, 0.9); leg("woosh1.ogg", al - 0.05, 0.1)
    leg("cloth_soft.wav", nac + 0.5, 0.12, 0.8); leg("paper_01.ogg", nac + 0.9, 0.1, 0.6); leg("cloth_soft.wav", at("Umtausch") - 0.1, 0.12, 0.4); leg("door_close_01.ogg", at("ausgeschlossen"), 0.22, 0.4)
    leg("lightclunk1.wav", je + 0.2, 0.1)
    for i in range(9): leg("pop2.ogg", at("Es", 1) + 0.2 + i * 0.28, 0.05)
    leg("squish.ogg", at("klebten"), 0.18, 0.9); leg("clink.wav", at("Ärzte") + 0.5, 0.1); leg("squish.ogg", at("rausholen") - 0.3, 0.12)
    leg("ding1.ogg", at("Einer") - 0.05, 0.08)
    for i in range(10): leg("pop1.ogg", at("Als") + i * 0.09, 0.06)
    leg("door_close_01.ogg", at("keine"), 0.1, 0.3); leg("click_001.ogg", at("schick") - 0.05, 0.12); leg("woosh1.ogg", at("schick"), 0.12)
    for i in range(12): leg("click_001.ogg", at("Oma", 4) + 0.1 + i * 0.13 + 0.03 * (i % 3), 0.07)
def unterwasser(a, b, pk=0.13):
    bett("engine_start_01.mp3", a, b, 0) if False else None
    x = np.random.default_rng(3).normal(size=int((min(b, END) - a) * SR)); k = np.exp(-np.arange(900) / 160.0); k /= k.sum(); x = np.convolve(x, k, "same"); x = np.convolve(x, k, "same"); x *= pk / (np.abs(x).max() + 1e-9); f = min(len(x) // 3, SR // 3); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); i = int(a * SR); e = min(N, i + len(x)); mix[i:e] += x[: e - i]
    r = np.random.default_rng(int(a * 10)); t = a + 0.2
    while t < b - 0.4: leg("drop_002.ogg", t, 0.1 * r.uniform(0.4, 1), rate=r.uniform(0.35, 0.8)); t += r.uniform(0.12, 0.5)
def kammer():
    au, he, ve, un, ha, bl, d1, nur, al, wie, ab2, wi2 = at("auf", 1), at("Herzlichen"), at("verstanden"), at("Und", 1), at("Harrison"), at("Bloß"), at("Deckel", 1), at("Nur"), at("Also"), at("Wie", 1), at("Aber", 2), at("Wie", 2)
    bett("engine_start_01.mp3", 0, ve, 0.07)
    for i in range(7): leg("squish.ogg", at("schüttle") - 0.05 + i * 0.12, 0.14, 0.2, rate=1.3)
    leg("clink.wav", at("mach") + 0.2, 0.07); leg("pop1.ogg", au + 0.02, 0.4); bett("sizzle.ogg", au + 0.08, he + 1.6, 0.34, 0.03, 1.0); tropf(au + 0.3, ve, 0.12, 5)
    unterwasser(ve, un); leg("door_close_01.ogg", at("Hausarrest") - 0.05, 0.32); leg("paper_01.ogg", at("Hausarrest") + 0.1, 0.12, 0.4)
    unterwasser(ha, d1); leg("woosh1.ogg", at("Schnell"), 0.12); leg("metal_hit_02.ogg", bl + 0.05, 0.16, 0.8)
    leg("clink.wav", d1 + 0.2, 0.07); bett("sizzle.ogg", d1 + 0.25, at("Deckel", 2) - 0.2, 0.08); leg("pop1.ogg", at("auf", 3) + 0.05, 0.42); bett("sizzle.ogg", at("auf", 3) + 0.1, nur, 0.4, 0.03); tropf(at("sprudelt"), nur, 0.14, 6)
    unterwasser(nur, al, 0.1)
    for i in range(5): leg("door_close_01.ogg", nur + 0.2 + i * 0.72, 0.13, 0.25, rate=0.45)
    leg("metal_open_01.ogg", al + 0.6, 0.16, 1.2); bett("wind_cold.mp3", al, at("drinnen"), 0.07); bett("birds.mp3", at("Die"), at("drinnen"), 0.04); leg("old_elevator_door.mp3", at("drinnen") - 0.3, 0.08, 1.2); bett("sizzle.ogg", at("lässt"), wie, 0.07, 0.4)
    for i in range(12): leg("click_001.ogg", wie + 0.4 + i * 0.22, 0.09)
    bett("engine_start_01.mp3", at("Das") - 0.1, ab2, 0.09); leg("old_elevator_door.mp3", at("Garage") - 0.25, 0.14, 0.7); leg("metal_hit_02.ogg", at("Garage") + 0.25, 0.2, 0.8)
    leg("lightclunk1.wav", at("Licht") - 0.05, 0.26); leg("clink.wav", at("Essen") + 0.1, 0.12); unterwasser(wi2, END, 0.15)
def luft6():
    ha, dr, wi, er, se, zw, d3, so, al, dt, da, ge, wa, dz, dn, un, wr = at("Harrison"), at("dreißig"), at("Wieso"), at("Erstens"), at("Sein"), at("Zweitens"), at("Dreißig"), at("so", 1), at("Also"), at("Drittens"), at("Das", 1), at("Gefährlich"), at("Wasser", 2), at("Dazu"), at("Dann"), at("Und", 1), at("Warum")
    leg("click_001.ogg", 0.1, 0.1); leg("click_001.ogg", 1.62, 0.1); leg("paper_01.ogg", 0.6, 0.08, 0.5); leg("lightclunk1.wav", at("ohne") - 0.02, 0.14); leg("door_close_01.ogg", at("ein", 1) + 0.28, 0.24, 0.35, rate=0.7); leg("clink.wav", at("ein", 1) + 0.32, 0.12)
    unterwasser(ha, dr - 0.2, 0.09); unterwasser(dr - 0.4, wi, 0.15); leg("woosh1.ogg", dr - 0.2, 0.09); leg("ding1.ogg", at("überlebt") - 0.05, 0.1); unterwasser(wi, er, 0.09); leg("pop1.ogg", at("erstickt") - 0.1, 0.1)
    tropf(er, at("drück"), 0.12, 4); leg("squish.ogg", at("drück") + 0.1, 0.3); leg("swallow-02.ogg", at("ins") + 0.1, 0.16); leg("clink.wav", at("Dreh") - 0.1, 0.12); leg("ding1.ogg", at("Oben") + 0.02, 0.13)
    leg("wood_squeak_01.ogg", se + 0.35, 0.12, 0.9); leg("metal_hit_02.ogg", at("Kopf") - 0.2, 0.08, 1.0, rate=0.6); unterwasser(se + 0.8, zw, 0.15)
    for i in range(3): leg("cloth_soft.wav", zw + 0.85 + i * 0.4, 0.16, 0.35)
    unterwasser(d3, so, 0.15); leg("wood_squeak_01.ogg", at("pressen") - 0.1, 0.12, 1.2); leg("pop2.ogg", at("Viertel"), 0.14)
    leg("wood_squeak_01.ogg", so + 0.45, 0.2, 0.5); leg("wood_squeak_01.ogg", at("Familie") + 0.2, 0.2, 0.5, rate=1.2); leg("lightclunk1.wav", at("Urlaubskoffer") + 0.2, 0.28); leg("whoosh.wav", at("alles") - 0.3, 0.07)
    for i in range(3): leg("pop1.ogg", at("viermal") + 0.05 + i * 0.13, 0.15)
    unterwasser(dt, da, 0.13); leg("pop2.ogg", at("Verrückteste") - 0.05, 0.16)
    leg("metal_open_01.ogg", at("Meer", 2) + 0.05, 0.12, 0.7); leg("gust.ogg", at("Meer", 2) + 0.2, 0.18, 1.7)
    leg("gust.ogg", at("ausgeatmet") - 0.4, 0.09, 1.0); unterwasser(ge, wa, 0.07)
    for i in range(6): leg("swallow-02.ogg" if i % 2 else "drop_002.ogg", at("schluckt") + i * 0.3, 0.12, 0.3)
    for d in (0, 0.42, 0.8): leg("squish.ogg", at("spritzt") + d, 0.24, rate=0.8); leg("drop_002.ogg", at("spritzt") + d + 0.12, 0.2)
    bett("crowd.ogg", dz, dn, 0.05) if os.path.exists(D + "crowd.ogg") else None
    for w in ("Cola", "Matratzen", "Nerven"): leg("ding1.ogg", at(w) + 0.02, 0.1, 0.25, rate=1.5)
    leg("clink.wav", at("Cola") - 0.1, 0.1); leg("cloth_soft.wav", at("Matratzen"), 0.14, 0.4); leg("metal_hit_02.ogg", at("Nerven"), 0.1, 0.5); leg("lightclunk1.wav", at("nicht", 2) - 0.03, 0.3)
    unterwasser(dn, wr, 0.14); leg("ding1.ogg", at("Licht") - 0.05, 0.08); leg("lightclunk1.wav", at("nicht", 3) - 0.03, 0.3)
    bett("birds.mp3", wr, END, 0.03); leg("metal_open_01.ogg", wr + 0.5, 0.12, 1.0)
def dyra():
    pa, wa, di, in1, im, un, zw, ge, da, in2, un2, wi, da2, ws = at("der", 1), at("Warum"), at("Die", 1), at("In", 1), at("immer"), at("Und", 1), at("Zwanzig"), at("Gestoppt"), at("Das", 1), at("In", 2), at("Und", 2), at("Wir", 1), at("Das", 2), at("Was")
    fe, am = at("Feierabend"), at("Ampel")
    bett("wind_cold.mp3", 0, wa, 0.06, 0.1); bett("birds.mp3", 0, wa, 0.05, 0.1)
    for x in (0.35, 1.05, 1.75): leg("crunch.1.ogg", x - 0.05, 0.2, 0.35); leg("cloth_soft.wav", x + 0.1, 0.09, 0.3)
    leg("pop1.ogg", at("gleich") - 0.1, 0.14); leg("pop2.ogg", at("Australien") + 0.1, 0.2); leg("squish.ogg", at("Australien") + 0.75, 0.08, 0.3)
    leg("whoosh.wav", wa + 0.2, 0.1); leg("lightclunk1.wav", at("nie") - 0.02, 0.28)
    leg("metal_open_01.ogg", di, 0.12, 1.0); bett("engine_start_01.mp3", at("versucht"), in1 + 0.1, 0.09, 0.1, 0.2)
    bett("wind_cold.mp3", in1 - 0.1, im + 0.1, 0.17); bett("engine_start_01.mp3", in1, un, 0.05)
    for i in range(10): leg("click_001.ogg", at("über") + i * 0.16, 0.06)
    t = im + 0.2
    while t < un - 0.2: leg("metal_hit_02.ogg", t, 0.06, 0.3, rate=0.6); t += 0.42
    bett("wind_cold.mp3", un - 0.1, ge, 0.08); leg("gust.ogg", un + 0.1, 0.08, 1.6); leg("clink.wav", at("Teller") - 0.02, 0.2); leg("woosh1.ogg", at("Loch", 2), 0.1, 0.9, rate=1.5); leg("click_001.ogg", at("Loch", 2) + 0.9, 0.14); leg("whoosh.wav", 20.85, 0.12, 0.35, rate=1.4); leg("lightclunk1.wav", 21.14, 0.14); leg("cloth_soft.wav", at("so", 1), 0.1, 0.5)
    leg("squish.ogg", at("drauflegen") + 0.08, 0.3); leg("ding1.ogg", at("weg") - 0.03, 0.16)
    bett("fire_small.mp3", ge - 0.1, da, 0.12); leg("wood_squeak_01.ogg", ge + 0.3, 0.1, 0.8, rate=0.7); bett("sizzle.ogg", at("Unten"), at("hundertachtzig") + 0.8, 0.07); leg("ding1.ogg", at("hundertachtzig") + 0.35, 0.12); leg("pop2.ogg", at("erwartet") - 0.1, 0.1)
    leg("squish.ogg", at("nach", 2), 0.16, rate=0.6); leg("squish.ogg", at("Käse"), 0.2, rate=0.7); leg("squish.ogg", at("dauernd"), 0.24, rate=0.45); leg("squish.ogg", at("zugehen") - 0.1, 0.24, rate=0.5)
    bett("birds.mp3", in2 - 0.1, fe, 0.07); leg("lightclunk1.wav", at("Neun") - 0.03, 0.16); leg("lightclunk1.wav", at("zweihundertfünfundsechzig") + 0.02, 0.16); leg("clink.wav", fe + 0.05, 0.28); leg("lightclunk1.wav", fe - 0.03, 0.26)
    leg("woosh1.ogg", at("Bis"), 0.12)
    for i in range(12): leg("click_001.ogg", at("sechstausenddreihunderteinundsiebzig") + i * 0.155, 0.05)
    for i in range(4): leg("click_001.ogg", wi + 0.2 + i * 0.25, 0.08)
    leg("ding1.ogg", at("halbes"), 0.13, rate=0.7)
    bett("engine_start_01.mp3", da2 - 0.1, am + 0.1, 0.16, 0.2, 0.3); leg("wood_squeak_01.ogg", am - 0.25, 0.14, 0.5, rate=1.4); bett("sizzle.ogg", at("liegen") - 0.2, ws, 0.16, 0.1); leg("metal_hit_02.ogg", at("liegen") - 0.1, 0.16, 0.6)
    leg("gust.ogg", ws - 0.1, 0.2, 3.0); leg("gust.ogg", at("Da", 1), 0.2, 3.0); leg("cloth_soft.wav", ws + 0.6, 0.12, 0.8)
def grab(a, b, pk=0.09, d=0.8):  # лопаты в песке
    n = 0; t = a
    while t < b - 0.2: leg("crunch.1.ogg", t, pk * (1 if n % 3 else 0.7), 0.35, rate=[0.8, 1.0, 0.9][n % 3]); t += d * [1, 0.7, 1.2][n % 3]; n += 1
def kiste():
    u, j, al, so, dr, lu, ob, da, de, ab, un, d2, er, hl, dn, das, ur, wa = at("Und", 1), at("Achtzehnhunderteinundsiebzig"), at("Also"), at("so"), at("dreht"), at("Luft", 1), at("Oben"), at("Das", 1), at("Der", 1), at("Aber"), at("Und", 2), at("Da", 1), at("Er", 2), at("Der", 2), at("Dann"), at("Das", 2), at("Und", 3), at("Was")
    bett("engine_start_01.mp3", 0, 1.4, 0.04); leg("squish.ogg", at("Holzkiste", 1) - 0.4, 0.2, rate=0.7); unterwasser(1.3, u, 0.12); unterwasser(u, j, 0.07); leg("crunch.1.ogg", at("Seite"), 0.12); leg("lightclunk1.wav", at("Sand", 1) - 0.1, 0.14)
    tropf(j, al, 0.07, 2); leg("old_elevator_door.mp3", j + 0.4, 0.05, 1.6); leg("ding1.ogg", at("Brückenturm"), 0.08)
    for i in range(7): leg("door_close_01.ogg", al + 0.5 + i * 0.36, 0.2, 0.2, rate=1.1)
    for i in range(6): leg("pop2.ogg", at("wie", 1) + i * 0.14, 0.09)
    leg("wood_squeak_01.ogg", dr, 0.16, 0.8, rate=0.6); leg("squish.ogg", at("stellt") + 0.1, 0.24, rate=0.5); unterwasser(at("stellt"), lu, 0.12); leg("door_close_01.ogg", at("Grund") + 0.25, 0.3, 0.4, rate=0.4)
    bett("sizzle.ogg", lu, at("Männer"), 0.12); unterwasser(lu, at("Männer"), 0.1)
    for i in range(6): leg("0%d-footstep.ogg" % (1 + i % 2), at("Männer") + i * 0.13, 0.1)
    for i in range(5): leg("door_close_01.ogg", ob + 0.2 + i * 0.3, 0.13, 0.15, rate=1.5)
    grab(at("unten", 1), at("sinkt"), 0.13, 0.4); leg("wood_squeak_01.ogg", at("sinkt") - 0.1, 0.18, 1.2, rate=0.4)
    leg("wood_squeak_01.ogg", da + 0.5, 0.09, 0.7, rate=1.3); leg("clink.wav", at("dass") - 0.3, 0.07); leg("wood_squeak_01.ogg", at("Turm") - 0.1, 0.14, 0.8, rate=0.7); leg("paper_01.ogg", de, 0.18, 0.6); leg("paper_02.ogg", at("graben"), 0.1, 0.5)
    grab(ab, un, 0.13, 0.5)
    for w in ("Zehn", "zwanzig", "vierundzwanzig"): leg("wood_squeak_01.ogg", at(w) + 0.3, 0.13, 0.8, rate=0.45); leg("lightclunk1.wav", at(w) + 0.6, 0.12)
    bett("wind_cold.mp3", un, d2, 0.05); leg("cloth_soft.wav", at("krank"), 0.12, 0.5)
    for i in range(5): leg("pop2.ogg", at("krank") + 0.1 + i * 0.3, 0.05, rate=1.4)
    bett("fire_small.mp3", d2, er, 0.05); leg("lightclunk1.wav", at("auf", 3), 0.12); grab(er, hl, 0.06, 0.7); bett("cloth_soft.wav", at("schaute"), hl, 0.05); leg("ding1.ogg", at("hält") + 0.1, 0.08)
    bett("sizzle.ogg", dn, das, 0.08); leg("squish.ogg", at("goss"), 0.2, rate=0.5); leg("squish.ogg", at("Beton"), 0.2, rate=0.6); bett("engine_start_01.mp3", at("Heute"), at("Holz"), 0.08); unterwasser(at("Holz") - 0.3, ur, 0.12)
    leg("lightclunk1.wav", at("draufsteht") - 0.4, 0.16); leg("wood_squeak_01.ogg", at("draufsteht") - 0.2, 0.22, 0.8); leg("door_close_01.ogg", at("draufsteht") + 0.45, 0.2, 0.3)
    leg("gust.ogg", at("Luft", 2) - 0.2, 0.2, 2.6); bett("sizzle.ogg", at("entwischt"), END, 0.16, 0.2, 0.3)
def pfeifen():
    u1, er, ma, un, mp, ab, zu, da, u2, st, u3, dz, das, u4, wu, m2, al, ja, e2 = at("Und", 1), at("Er", 1), at("Männer"), at("und", 1), at("Man", 1), at("Aber"), at("Zum"), at("Da"), at("Und", 2), at("Stell"), at("Und", 3), at("Dazu"), at("Das"), at("Und", 4), at("wurde"), at("Man", 2), at("Also"), at("Jahre"), at("Er", 2)
    grab(0, u1, 0.06, 0.9); leg("ding1.ogg", 0.42, 0.1); leg("gust.ogg", at("pfeifen") - 0.05, 0.14, 0.5); leg("clink.wav", at("pfeifen") + 0.7, 0.12); leg("kid_laugh.mp3", u1 + 0.3, 0.07, 1.5, rate=0.6)
    tropf(er, at("vor"), 0.08, 4); leg("old_elevator_door.mp3", er + 0.2, 0.05, 1.4); leg("squish.ogg", at("unter") + 0.2, 0.16, rate=0.6); unterwasser(at("unter"), ma, 0.1); grab(ma, un, 0.15, 0.42); unterwasser(un, mp, 0.12); leg("wood_squeak_01.ogg", at("gehalten"), 0.12, 0.8, rate=0.5); leg("gust.ogg", at("Luft", 1), 0.09, 0.9)
    bett("engine_start_01.mp3", mp, ab, 0.08)
    for i in range(4): leg("metal_hit_02.ogg", mp + 0.2 + i * 1.16, 0.09, 0.3, rate=0.6)
    leg("gust.ogg", at("Wasser", 1), 0.12, 1.4); tropf(at("Wasser", 1), ab, 0.1, 5); leg("clink.wav", ab + 0.1, 0.1); 
    for i in range(10): leg("pop2.ogg", at("dichte") - 0.2 + i * 0.09, 0.05, rate=1.3)
    bett("birds.mp3", zu, da, 0.06); leg("gust.ogg", at("schnellen"), 0.08, 0.7, rate=1.6); grab(da, at("Pffft"), 0.05, 0.9); leg("gust.ogg", at("Pffft"), 0.2, 0.6, rate=0.7); leg("clink.wav", at("Pffft") + 0.8, 0.09)
    for i in range(4): leg("wood_squeak_01.ogg", at("redeten") + i * 0.2, 0.06, 0.12, rate=2.4); leg("wood_squeak_01.ogg", at("quäkig") + 0.1 + i * 0.22, 0.06, 0.12, rate=2.8)
    for i in range(5): leg("wood_squeak_01.ogg", at("schreit") + 0.1 + i * 0.3, 0.07, 0.14, rate=1.9)
    leg("pop1.ogg", at("Ente"), 0.16); leg("cloth_soft.wav", at("lachen"), 0.12, 0.6)
    bett("fire_small.mp3", dz, at("Füße"), 0.1); tropf(at("Füße"), das, 0.12, 6); leg("clink.wav", at("eiskalten"), 0.12); leg("squish.ogg", at("Füße"), 0.14); bett("wind_cold.mp3", das, u4, 0.05); leg("click_001.ogg", at("Klimaanlage"), 0.14)
    for i in range(4): leg("click_001.ogg", at("niemand", 2) + i * 0.45, 0.1)
    for i in range(2): leg("doorbell-old-tring.ogg", at("Feierabend") + i * 0.35, 0.12, 0.4)
    for i in range(9): leg("0%d-footstep.ogg" % (1 + i % 2), at("Wer") + 0.1 + i * 0.2, 0.11)
    bett("wind_cold.mp3", wu, m2, 0.05)
    for i in range(5): leg("pop2.ogg", wu + 0.2 + i * 0.3, 0.05, rate=1.4)
    bett("sizzle.ogg", m2, al, 0.05); leg("metal_open_01.ogg", m2 + 0.1, 0.1, 0.9, rate=0.7)
    for i in range(20): leg("0%d-footstep.ogg" % (1 + i % 2), al + 0.1 + i * 0.294, 0.1)
    bett("engine_start_01.mp3", ja, at("Mann"), 0.05); leg("gust.ogg", ja + 0.6, 0.18, 2.4); leg("squish.ogg", at("durch") - 0.2, 0.3, rate=0.5); leg("squish.ogg", at("geschossen") - 0.1, 0.3); leg("whoosh.wav", at("durch"), 0.2); unterwasser(at("durch"), e2, 0.14); bett("sizzle.ogg", at("geschossen"), END, 0.12); tropf(e2, END, 0.14, 7, )
def arbuz():
    ab, we, ke, da, fo, kl, be, an, ma, un, d1, ne, so, me, mi, d2, ic, wi = at("Aber"), at("Wer"), at("Keiner"), at("Das", 1), at("Forscher"), at("Klopfen"), at("Bei"), at("und", 2), at("Manche"), at("Und", 1), at("Da", 1), at("Neunzehnhundertsechsunddreißig"), at("solche"), at("Mein"), at("Mitten"), at("Das", 2), at("Ich"), at("Wie")
    leg("woosh1.ogg", 0.05, 0.1); leg("lightclunk1.wav", at("Niemand") + 0.16, 0.22); leg("pop2.ogg", at("Kern") - 0.1, 0.1)
    leg("paper_01.ogg", ab, 0.22, 0.7); leg("paper_02.ogg", at("weiß"), 0.1, 0.4); leg("cloth_soft.wav", we, 0.14, 0.5); leg("wood_squeak_01.ogg", we + 0.5, 0.07, 0.4); leg("pop1.ogg", at("nachgeschaut"), 0.14)
    leg("lightclunk1.wav", ke + 0.02, 0.16); bett("wind_cold.mp3", ke, da, 0.05)
    for i in range(3): leg("door_close_01.ogg", at("geklopft") - 0.02 + i * 0.28, 0.3, 0.16, rate=1.3)
    bett("birds.mp3", da - 0.1, fo + 0.1, 0.07)
    for i in range(3): leg("door_close_01.ogg", at("klopfst") + i * 0.28, 0.24, 0.16, rate=0.8)
    leg("cloth_soft.wav", at("horchst") - 0.2, 0.12, 0.4); leg("cloth_soft.wav", at("keine") - 0.1, 0.14, 0.4); leg("pop2.ogg", at("keine") + 0.02, 0.16)
    leg("clink.wav", fo + 0.2, 0.09)
    for i in range(2): leg("door_close_01.ogg", at("Gleiche") - 0.05 + i * 0.4, 0.16, 0.16)
    leg("ding1.ogg", at("wissen") - 0.2, 0.18)
    for x in (0.4, 0.8, at("selbst") - kl, at("selbst") - kl + 0.36): leg("door_close_01.ogg", kl + x, 0.34, 0.35, rate=0.42)
    bett("engine_start_01.mp3", at("Erdbeben") - 0.3, at("Erdbeben") + 1.5, 0.2, 0.2, 0.7); leg("wood_squeak_01.ogg", at("Erdbeben"), 0.12, 0.7); leg("whoosh.wav", at("quer") - 0.4, 0.14)
    bett("birds.mp3", an, ma, 0.05)
    for i in range(14): leg("paper_02.ogg", at("schreiben") - 0.3 + i * 0.13, 0.05, 0.1, rate=1.6)
    leg("woosh1.ogg", ma + 0.4, 0.12); leg("ding1.ogg", ma + 1.05, 0.1); tropf(at("feste") - 0.2, un, 0.14, 3); leg("lightclunk1.wav", at("feste") + 0.35, 0.22)
    for i in range(8): leg("click_001.ogg", at("zweitausendneunhundert") + i * 0.2, 0.05)
    leg("swallow-02.ogg", at("Verschluckt") - 0.02, 0.42); leg("squish.ogg", at("Verschluckt") + 0.25, 0.14)
    bett("fire_small.mp3", d1 - 0.1, ne, 0.1); leg("squish.ogg", at("Flüssiges"), 0.14, rate=0.6); leg("squish.ogg", at("Meer"), 0.24, rate=0.7); leg("metal_hit_02.ogg", at("Eisen", 1) - 0.1, 0.13, 0.7)
    leg("paper_01.ogg", ne, 0.16, 0.4)
    for i in range(7): leg("paper_02.ogg", ne + 1.3 + i * 0.4, 0.05, 0.2, rate=1.4)
    leg("cloth_soft.wav", so + 0.2, 0.09, 0.6); leg("ding1.ogg", at("Zacke") - 0.02, 0.18); leg("lightclunk1.wav", at("nicht", 1) - 0.05, 0.14)
    bett("engine_start_01.mp3", me, 57.6, 0.06, 0.1, 0.4)
    for i in range(6): leg("paper_01.ogg" if i % 2 else "paper_02.ogg", me + 0.15 + i * 0.42, 0.16, 0.4)
    leg("pop1.ogg", at("ihr") - 0.1, 0.16)
    bett("fire_small.mp3", mi, d2, 0.08); leg("pop1.ogg", at("Kugel") - 0.2, 0.22); leg("metal_hit_02.ogg", at("fest") - 0.02, 0.4, 0.9)
    leg("paper_02.ogg", d2 + 0.1, 0.12, 0.9, rate=0.8); leg("lightclunk1.wav", at("Ohne") + 0.05, 0.2); leg("whoosh.wav", at("Computer") + 0.05, 0.16); leg("clink.wav", at("Schreibtisch"), 0.06)
    leg("cloth_soft.wav", ic, 0.16, 0.6); leg("cloth_soft.wav", ic + 0.6, 0.14, 0.5); leg("clink.wav", ic + 1.0, 0.12, 0.3); leg("clink.wav", at("Schlüssel") + 0.05, 0.22, rate=1.4)
    leg("gust.ogg", wi - 0.1, 0.2, 1.6); leg("metal_hit_02.ogg", at("landen"), 0.42, 1.2, rate=0.6); leg("wood_squeak_01.ogg", at("landen") + 0.08, 0.2, 0.6); bett("fire_small.mp3", wi, END, 0.08)
globals()[ID]()
v = lade(f"public/schnitt/{ORT}/voice.mp3", "loudnorm=I=-15:TP=-2:LRA=9"); m = mix.copy(); m[: min(N, len(v))] += v[:N]
m = np.tanh(m * 1.02) * 0.97; st = np.stack([m, m], 1).astype(np.float32)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", sys.argv[2]], input=st.tobytes(), check=True); print("звук", round(N / SR, 2), "с, пик", round(float(np.abs(m).max()), 2))
