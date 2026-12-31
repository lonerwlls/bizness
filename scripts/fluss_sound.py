# звуки фильма «Под рекой» (вызывается из film16_sound.py fluss)
def fluss(g):
    leg, bett, tropf, rausch, wasser, schritte = (g[k] for k in ("leg", "bett", "tropf", "rausch", "wasser", "schritte"))
    W = "wind_cold.mp3"; M = "engine_start_01.mp3"; F = "fire_small.mp3"
    def klopf(ts, pk=0.2, r=0.6): [leg("lightclunk1.wav", t, pk, rate=r) for t in ts]
    def grab(a, b, pk=0.07):
        t = a; i = 0
        while t < b: leg("crunch.1.ogg" if i % 3 else "step_snow.ogg", t, pk * (1 + 0.3 * (i % 2)), 0.35); i += 1; t += 0.62 + 0.17 * (i % 3)
    def fontaene(a, b, pk=0.16): rausch(a, b, pk, 60); tropf(a, b, pk * 0.5, int(a), 0.05, 0.2)
    def fliegen(a, b, pk=0.1): bett(W, a, b, pk, 0.3, 0.4)
    def tick(a, n, d, pk=0.04): [leg("click_001.ogg", a + i * d, pk) for i in range(n)]
    # 0–82
    bett(W, 0, 25, 0.04); wasser(0.2, 4.4, 0.06, 0.04); leg("tarp.wav", 4.7, 0.3, 1.2, rate=0.6); leg("gust.ogg", 5.0, 0.26, 1.6); fontaene(4.8, 15.8); leg("whoosh.wav", 7.1, 0.14); leg("squish.ogg", 12.8, 0.1); leg("wood_squeak_01.ogg", 14.6, 0.1, 0.8)
    rausch(15.9, 21.1, 0.12, 300); [leg("whoosh.wav", t, 0.1) for t in (17.7, 18.9, 20.2)]; leg("crunch.1.ogg", 19.7, 0.2); fontaene(21.2, 25.2, 0.08); leg("ding1.ogg", 24.2, 0.07)
    leg("paper_01.ogg", 28.2, 0.12); leg("cloth_soft.wav", 28.7, 0.2); wasser(29.6, 36.0, 0.08, 0.05); bett("birds.mp3", 31.4, 32.6, 0.05); leg("gust.ogg", 32.2, 0.08); leg("squish.ogg", 35.9, 0.18, rate=0.7); grab(37.2, 45.0, 0.08); bett(M, 40.2, 44.8, 0.03)
    bett("birds.mp3", 45, 51.8, 0.05); wasser(45, 51.8, 0.05, 0.02); grab(45.8, 48.2, 0.08); leg("kid_laugh.mp3", 48.3, 0.05, 1.4); leg("drop_002.ogg", 50.6, 0.12, rate=0.6); rausch(51.9, 55.5, 0.06, 300)
    [leg("gust.ogg", t, 0.09, 0.7, rate=1.3) for t in (58.4, 59.2, 60.0)]; leg("pop1.ogg", 59.8, 0.14); leg("door_close_01.ogg", 62.5, 0.24, rate=0.6); bett(M, 63.4, 66.1, 0.09); [leg("metal_hit_02.ogg", 63.8 + i * 0.55, 0.06, 0.3, rate=0.6) for i in range(4)]
    [leg("drop_002.ogg", 66.5 + i * 0.52, 0.2, rate=0.45) for i in range(5)]; rausch(69.3, 76.4, 0.08, 300); klopf([69.9, 71.6], 0.16, 0.5); leg("squish.ogg", 75.3, 0.1); leg("wood_squeak_01.ogg", 77.2, 0.12, 0.9); klopf([77.1], 0.2); leg("cloth_soft.wav", 79.9, 0.12); leg("wood_squeak_01.ogg", 81.0, 0.1, 0.9, rate=0.7)
    # мост 1870
    tick(82.8, 12, 0.13, 0.05); leg("whoosh.wav", 83.4, 0.12); wasser(85, 92.6, 0.05, 0.02); klopf([88.6], 0.24, 0.5); wasser(92.9, 95.8, 0.09, 0.08); leg("clink.wav", 93.8, 0.1); leg("squish.ogg", 95.0, 0.12)
    klopf([97.2, 98.0, 98.8], 0.16, 0.6); grab(99.4, 103.2, 0.08); [leg("metal_hit_02.ogg", 103.4 + i * 0.7, 0.05, 0.3, rate=0.6) for i in range(3)]; leg("wood_squeak_01.ogg", 105.1, 0.14, 1.2, rate=0.5); leg("crunch.1.ogg", 106.6, 0.18, rate=0.5)
    leg("clink.wav", 108.6, 0.08); leg("clink.wav", 110.2, 0.06); klopf([111.7, 112.5, 113.3], 0.12, 1.0); leg("squish.ogg", 113.6, 0.12); leg("clink.wav", 115.4, 0.1); leg("whoosh.wav", 118.4, 0.14); grab(117.3, 120.2, 0.06)
    bett(F, 120.5, 121.6, 0.08); wasser(121.6, 123.8, 0.08, 0.1); [leg("pop2.ogg", 124.8 + i * 0.35, 0.06, rate=1.8) for i in range(4)]; rausch(126.6, 128.4, 0.05, 40); leg("gust.ogg", 129.7, 0.12, 0.7, rate=1.5); leg("doorbell-old-tring.ogg", 132.8, 0.07, 0.9); schritte(133.8, 6, 0.4, 0.08)
    tropf(138.6, 140.0, 0.14, 3, 0.05, 0.18); leg("pop1.ogg", 142.1, 0.26); bett("sizzle.ogg", 142.1, 142.9, 0.16, 0.05, 0.3); bett(W, 143, 149, 0.025); leg("paper_01.ogg", 144.4, 0.1); leg("wood_squeak_01.ogg", 146.7, 0.07, 0.8)
    leg("wood_squeak_01.ogg", 150.8, 0.08, 0.8); leg("metal_open_01.ogg", 154.5, 0.08, 0.7); bett("birds.mp3", 153, 156.6, 0.03); [leg("paper_02.ogg", t, 0.1) for t in (157.7, 158.5, 159.1)]; bett(W, 159.9, 165.1, 0.03); [leg("metal_hit_02.ogg", 160.4 + i * 0.8, 0.06, 0.3, rate=0.8) for i in range(6)]
    leg("wood_squeak_01.ogg", 165.8, 0.12, 0.8); klopf([166.9, 167.15, 167.4], 0.22, 0.8)
    # туннель, дыра
    fliegen(167.9, 171, 0.06); tick(169.6, 10, 0.12, 0.04); grab(171.2, 174.0, 0.06); bett(M, 171, 174, 0.03); leg("metal_open_01.ogg", 174.8, 0.14, 0.8); klopf([177.3, 177.8], 0.2, 0.8); rausch(179, 189.6, 0.07, 300); klopf([179.9, 180.7], 0.12, 0.5); tropf(180, 183, 0.07, 6)
    [leg("gust.ogg", t, 0.05, 0.8, rate=1.4) for t in (190.0, 191.2, 192.0, 193.4)]; klopf([193.9], 0.18, 0.7); leg("squish.ogg", 196.0, 0.12, rate=0.6); grab(197.0, 200, 0.05)
    leg("crunch.1.ogg", 200.3, 0.3, rate=0.6); leg("tarp.wav", 202.5, 0.24, 1.0, rate=0.7); [leg("crunch.1.ogg", 202.6 + i * 0.2, 0.1, 0.3) for i in range(6)]; bett(W, 202.5, 205.3, 0.12); leg("pop1.ogg", 207.0, 0.16); bett("sizzle.ogg", 207.0, 208.7, 0.1, 0.05, 0.3); rausch(208.9, 210.7, 0.16, 300)
    bett(W, 210.8, 219.5, 0.09); klopf([215.6], 0.2, 0.5); leg("wood_squeak_01.ogg", 216.2, 0.1, 0.7); leg("whoosh.wav", 217.2, 0.14); klopf([218.2], 0.34, 0.4)
    leg("gust.ogg", 220.3, 0.3, 1.8, rate=0.7); bett(W, 220.2, 231.2, 0.2, 0.2, 0.5); klopf([220.5], 0.3, 0.6); [leg("whoosh.wav", t, 0.12) for t in (221.6, 223.4, 225.8, 227.2)]; leg("metal_hit_02.ogg", 228.6, 0.14, 0.5); leg("whoosh.wav", 230.1, 0.2)
    leg("squish.ogg", 231.4, 0.34, rate=0.5); leg("crunch.1.ogg", 231.5, 0.24, rate=0.5); rausch(231.4, 234.0, 0.08, 500); leg("paper_01.ogg", 235.2, 0.08); leg("wood_squeak_01.ogg", 236.8, 0.06, 0.7); [leg("cloth_soft.wav", t, 0.1) for t in (237.8, 238.5)]
    rausch(242.0, 248.0, 0.07, 500); [leg("squish.ogg", 242.6 + i * 1.1, 0.08, rate=0.6) for i in range(5)]; tick(243.8, 10, 0.12, 0.03); rausch(248.2, 252.3, 0.14, 400, 1.5, 0.1); [leg("metal_hit_02.ogg", 249.4 + i * 0.7, 0.05, 0.3, rate=0.5) for i in range(4)]; leg("wood_squeak_01.ogg", 251.4, 0.12, 0.7, rate=0.6)
    leg("pop1.ogg", 253.3, 0.5); bett("sizzle.ogg", 253.3, 254.4, 0.14, 0.05, 0.3); leg("clink.wav", 253.8, 0.08); leg("squish.ogg", 254.4, 0.26, rate=0.6); leg("whoosh.wav", 256.0, 0.2); rausch(255.4, 260.8, 0.2, 200); tropf(255.4, 260.8, 0.12, 9, 0.05, 0.2)
    leg("tarp.wav", 260.9, 0.36, 1.2, rate=0.6); fontaene(260.8, 270.3, 0.15)
    # 262.9–381
    klopf([263.1, 263.35, 263.6, 266.9], 0.1, 1.0); leg("clink.wav", 268.1, 0.09, 0.6); leg("clink.wav", 269.4, 0.07, 0.5, rate=0.7); fliegen(270.3, 271.7, 0.12); leg("whoosh.wav", 270.8, 0.16); leg("tarp.wav", 271.65, 0.4, 1.3, rate=0.5); wasser(271.6, 277.7, 0.14, 0.14); leg("clink.wav", 273.0, 0.05); leg("clink.wav", 276.0, 0.08, rate=1.6)
    [leg("click_001.ogg", 278 + i * 0.075, 0.03 + 0.0018 * i, rate=0.6) for i in range(34)]; leg("cloth_soft.wav", 280.6, 0.26); leg("squish.ogg", 281.6, 0.12, rate=2); wasser(282.2, 287.2, 0.11, 0.09); leg("metal_open_01.ogg", 285.8, 0.14, 0.4, rate=1.6)
    bett(W, 287.3, 303.2, 0.035); wasser(287.3, 292.7, 0.09, 0.05); leg("whoosh.wav", 288.4, 0.14); leg("tarp.wav", 289.3, 0.12, 0.6); [leg("wood_squeak_01.ogg", t, 0.07, 0.6) for t in (290.6, 291.5)]; rausch(292.8, 298, 0.025, 300)
    leg("metal_open_01.ogg", 298.1, 0.05, 0.5); bett(F, 298.4, 303.3, 0.05); rausch(303.4, 306.4, 0.05, 400); bett(W, 306.4, 310.5, 0.035); wasser(306.4, 310.5, 0.03, 0.0)
    leg("door_open.ogg", 310.8, 0.14); schritte(311.2, 4, 0.4, 0.1); bett(F, 311, 315.3, 0.04); leg("kid_laugh.mp3", 314.1, 0.08, 1.3)
    [leg("click_001.ogg", t, 0.2, rate=0.5) for t in (315.7, 316.6, 317.8, 319.0)]; [leg("paper_02.ogg", t, 0.09) for t in (316.9, 317.3, 317.6)]; bett(F, 319.6, 327, 0.035); leg("cloth_soft.wav", 322.5, 0.12); leg("paper_01.ogg", 320.6, 0.06); klopf([325.4], 0.08, 0.8)
    wasser(327.1, 331.1, 0.06, 0.18); bett(F, 331.1, 332.6, 0.08); tropf(331.1, 332.6, 0.2, 5, 0.05, 0.14); leg("wood_squeak_01.ogg", 332.8, 0.12, 0.9, rate=0.6); rausch(333, 336.4, 0.14, 300); [leg("squish.ogg", 333.6 + i * 0.36, 0.1, rate=0.6) for i in range(7)]; klopf([334.9], 0.26, 0.4)
    bett("sizzle.ogg", 337.1, 338.3, 0.07, 0.1, 0.1); leg("squish.ogg", 338.55, 0.18); klopf([338.7], 0.12, 1.0); [leg("gust.ogg", t, 0.09, 0.6, rate=1.3) for t in (340.6, 341.2, 341.8)]; grab(342.5, 343.9, 0.09)
    [leg("step_snow.ogg", 344 + i * 0.31, 0.1) for i in range(8)]; tick(346.8, 16, 0.115, 0.05); schritte(347, 7, 0.5, 0.05); grab(350.4, 353.6, 0.05)
    bett(M, 354.0, 361.9, 0.05); rausch(354, 361.9, 0.07, 300); [leg("lightclunk1.wav", 354.8 + i * 0.44, 0.05, rate=0.8) for i in range(16)]; leg("ding1.ogg", 359.2, 0.07)
    rausch(362, 368.4, 0.05, 300); [leg("lightclunk1.wav", 362.2 + i * 0.44, 0.045, rate=0.8) for i in range(14)]; leg("pop2.ogg", 366.2, 0.1, rate=0.7); wasser(367.6, 369.8, 0.06, 0.05); fontaene(369.8, 373.2, 0.09); leg("paper_02.ogg", 371.5, 0.14)
    leg("pop1.ogg", 373.8, 0.09); tropf(373.6, 377.8, 0.07, 8, 0.4, 0.9); [leg("paper_01.ogg", 378.4 + i * 0.22, 0.09) for i in range(8)]; leg("ding1.ogg", 379.2, 0.1)
