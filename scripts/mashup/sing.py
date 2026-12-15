"""«Пение» из речи: слоги прибиваются к нотам, гласные растягиваются (WORLD-вокодер).
sing(x, sr, out_dur, notes_fn) -> y
  x — моно-речь; out_dur — нужная длина (с);
  notes_fn(k, t0, t1, src_midi) -> midi-нота для k-го слога, звучащего в [t0, t1] (секунды от начала куска).
"""
import numpy as np, pyworld as pw

FP = 5.0  # мс на кадр

def analyze(x, sr):
    x = x.astype(np.float64)
    f0, t = pw.harvest(x, sr, f0_floor=60, f0_ceil=700, frame_period=FP)
    sp = pw.cheaptrick(x, f0, t, sr); ap = pw.d4c(x, f0, t, sr)
    return f0, sp, ap

def syllables(voiced, min_len=6, gap=3):
    """Подряд идущие звонкие кадры = слог (гласная). Короткие разрывы склеиваем."""
    runs = []; s = None
    for i, v in enumerate(voiced):
        if v and s is None: s = i
        if not v and s is not None: runs.append([s, i]); s = None
    if s is not None: runs.append([s, len(voiced)])
    merged = []
    for r in runs:
        if merged and r[0] - merged[-1][1] <= gap: merged[-1][1] = r[1]
        else: merged.append(r)
    return [r for r in merged if r[1] - r[0] >= min_len]

def split_by_dips(runs, energy_db, min_len=10, depth=5.0):
    """Делим звонкий участок на слоги по провалам громкости (м, д, л тоже звонкие)."""
    out = []
    for a, b in runs:
        e = np.convolve(energy_db[a:b], np.ones(5) / 5, 'same')
        cuts = [a]
        i = min_len
        while i < len(e) - min_len:
            w = e[i - min_len:i + min_len]
            if e[i] == w.min() and min(e[cuts[-1] - a:i].max(), e[i:].max()) - e[i] > depth and i - (cuts[-1] - a) >= min_len:
                cuts.append(a + i); i += min_len
            else: i += 1
        cuts.append(b)
        out += [[cuts[k], cuts[k + 1]] for k in range(len(cuts) - 1)]
    return out

def sing(x, sr, out_dur, notes_fn, stretch_vowels=True, glide=3, vib=0.0):
    f0, sp, ap = analyze(x, sr)
    n = len(f0); voiced = f0 > 0
    energy = 10 * np.log10(sp.sum(1) + 1e-12)
    syl = split_by_dips(syllables(voiced), energy)
    isv = np.zeros(n, bool)   # «ядро» слога (гласная) — его и тянем
    for a, b in syl:
        e = energy[a:b]; core = e > e.max() - 6
        isv[a:b] = core
    n_out = int(round(out_dur * 1000 / FP))
    U = (~isv).sum(); V = isv.sum()
    if V and n_out > U and stretch_vowels:
        wv, wu = (n_out - U) / V, 1.0           # согласные как есть, гласные тянем/сжимаем
        if wv < 0.6:                              # гласным совсем мало места — сжимаем и согласные
            wv = 0.6; wu = max(0.5, (n_out - 0.6 * V) / max(U, 1))
    else:
        wv = wu = n_out / n
    w = np.where(isv, wv, wu)
    cum = np.concatenate([[0], np.cumsum(w)])
    # выходной кадр k -> исходный кадр
    k = np.arange(n_out) + 0.5
    src = np.clip(np.searchsorted(cum, k) - 1, 0, n - 1)
    sp_o = sp[src]; ap_o = ap[src]
    f0_o = np.zeros(n_out)
    src_midi = 69 + 12 * np.log2(np.median(f0[voiced]) / 440) if voiced.any() else 48
    for j, (a, b) in enumerate(syl):
        o0, o1 = int(cum[a]), int(np.ceil(cum[b]))
        o1 = min(o1, n_out)
        if o1 <= o0: continue
        note = notes_fn(j, o0 * FP / 1000, o1 * FP / 1000, src_midi)
        hz = 440 * 2 ** ((note - 69) / 12)
        seg = np.full(o1 - o0, hz)
        if vib:  # лёгкое вибрато на длинных нотах
            tt = np.arange(o1 - o0) * FP / 1000
            seg *= 2 ** (vib / 12 * np.sin(2 * np.pi * 5.5 * tt) * np.clip((tt - 0.15) / 0.2, 0, 1))
        f0_o[o0:o1] = seg
    # звонкость берём из разметки, мягкий переход между нотами (как быстрый автотюн)
    vo = f0_o > 0
    if glide > 1:
        lf = np.log(np.where(vo, f0_o, 1.0)); ker = np.ones(glide) / glide
        sm = np.convolve(lf, ker, 'same'); cnt = np.convolve(vo.astype(float), ker, 'same')
        lf2 = np.where(cnt > 0, np.convolve(lf * vo, ker, 'same') / np.maximum(cnt, 1e-9), 0)
        f0_o = np.where(vo, np.exp(lf2), 0)
    y = pw.synthesize(np.ascontiguousarray(f0_o), np.ascontiguousarray(sp_o), np.ascontiguousarray(ap_o), sr, FP)
    return y.astype(np.float32), len(syl)


def sing_psola(x, sr, out_dur, notes_fn, vib=0.0, core_db=6.0):
    """То же «пение», но через PSOLA (Praat): согласные не трогаются, разборчивее."""
    import parselmouth
    from parselmouth.praat import call
    snd = parselmouth.Sound(np.asarray(x, np.float64), sr); L = snd.duration
    p = snd.to_pitch_ac(time_step=0.01, pitch_floor=75, pitch_ceiling=600, voicing_threshold=0.5)
    f = p.selected_array['frequency']; ts = p.xs()
    inten = snd.to_intensity(time_step=0.01, minimum_pitch=75)
    e = np.array([inten.get_value(t) or 0 for t in ts]); e = np.nan_to_num(e)
    voiced = f > 0
    syl = split_by_dips(syllables(voiced, min_len=4, gap=2), e, min_len=6, depth=4.0)
    n = len(ts); core = np.zeros(n, bool)
    for a, b in syl:
        seg = e[a:b]; core[a:b] = seg > seg.max() - core_db
    n_out = out_dur / 0.01
    # длительность исходного кадра 0.01 с; ядра гласных тянем, остальное как есть
    lead = ts[0] - 0.005 if n else 0; tail = L - (ts[-1] + 0.005) if n else L
    U = (~core).sum() * 0.01 + max(lead, 0) + max(tail, 0); V = core.sum() * 0.01
    if V > 0 and out_dur > U:
        wv, wu = (out_dur - U) / V, 1.0
        if wv < 0.6: wv = 0.6; wu = max(0.5, (out_dur - 0.6 * V) / max(U, 1e-3))
    else:
        wv = wu = out_dur / L
    w = np.where(core, wv, wu)
    dt = call('Create DurationTier', 'd', 0, L)
    call(dt, 'Add point', 0.0, wu)
    for i in range(n):
        t0 = ts[i] - 0.005; t1 = ts[i] + 0.005
        call(dt, 'Add point', max(t0 + 0.0005, 0), float(w[i])); call(dt, 'Add point', max(t1 - 0.0005, 0), float(w[i]))
    call(dt, 'Add point', L, wu)
    # время выхода для кадра i
    cum = max(lead, 0) * wu + np.concatenate([[0], np.cumsum(w * 0.01)])
    man = call(snd, 'To Manipulation', 0.01, 75, 600)
    pt = call(man, 'Extract pitch tier'); call(pt, 'Remove points between', 0, L)
    src_midi = 69 + 12 * np.log2(np.median(f[voiced]) / 440) if voiced.any() else 48
    for j, (a, b) in enumerate(syl):
        note = notes_fn(j, cum[a], cum[b], src_midi)
        hz = 440 * 2 ** ((note - 69) / 12)
        for i in range(a, b):
            v = hz
            if vib:
                tt = cum[i] - cum[a]
                v *= 2 ** (vib / 12 * np.sin(2 * np.pi * 5.5 * tt) * np.clip((tt - 0.15) / 0.2, 0, 1))
            call(pt, 'Add point', ts[i], v)
    call([pt, man], 'Replace pitch tier'); call([dt, man], 'Replace duration tier')
    y = call(man, 'Get resynthesis (overlap-add)').values[0]
    return y.astype(np.float32), len(syl)
