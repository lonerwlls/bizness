# Разметка треков: темп (BPM), громкость по секундам, тихие места и дропы (резкий вход баса после затишья).
# python3 music_map.py shorts/music/*.mp3 ...  → shorts/music/map.json + печать
import sys, json, subprocess, os
import numpy as np
SR = 11025; HOP = 0.05
def load(f):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32)
def band_env(x, lo, hi):
    n = int(SR * HOP); frames = len(x) // n; X = x[:frames * n].reshape(frames, n) * np.hanning(n)
    S = np.abs(np.fft.rfft(X, axis=1)); fr = np.fft.rfftfreq(n, 1 / SR)
    return S[:, (fr >= lo) & (fr < hi)].sum(1)
def smooth(v, k): return np.convolve(v, np.ones(k) / k, 'same')
out = {}
for f in sys.argv[1:]:
    x = load(f); dur = len(x) / SR
    bass = band_env(x, 30, 150); full = band_env(x, 30, 5000)
    db = 20 * np.log10(smooth(full, 10) + 1e-6); db -= db.max()
    bdb = 20 * np.log10(smooth(bass, 20) + 1e-6); bdb -= bdb.max()
    # темп: автокорреляция огибающей атак
    on = np.maximum(np.diff(np.log(full + 1e-6)), 0); on = on - on.mean()
    ac = np.correlate(on, on, 'full')[len(on) - 1:]
    lags = np.arange(len(ac)) * HOP; m = (lags > 60 / 180) & (lags < 60 / 60)
    bpm = 60 / lags[m][np.argmax(ac[m])]
    # дропы: бас был тихим ≥2 с, затем громким ≥2 с
    sec = int(1 / HOP); drops = []
    for i in range(2 * sec, len(bdb) - 2 * sec):
        before = np.median(bdb[i - 2 * sec:i]); after = np.median(bdb[i:i + 2 * sec])
        if after - before > 9 and bdb[i] > -18 and (not drops or i * HOP - drops[-1] > 6): drops.append(round(i * HOP, 2))
    # тихие места (общая громкость < -20 дБ дольше 1 с)
    quiet = []; s = None
    for i, v in enumerate(db):
        if v < -20 and s is None: s = i
        if v >= -20 and s is not None:
            if (i - s) * HOP >= 1: quiet.append([round(s * HOP, 1), round(i * HOP, 1)])
            s = None
    loud = [round(float(np.mean(db[k * sec:(k + 1) * sec])), 1) for k in range(int(dur))]
    out[os.path.basename(f)] = {'dur': round(dur, 1), 'bpm': round(bpm, 1), 'drops': drops, 'quiet': quiet, 'loud_db_per_sec': loud}
    print(os.path.basename(f), f'{dur:.0f}s', f'bpm≈{bpm:.0f}', 'дропы:', drops, 'тишина:', quiet[:6])
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), 'map.json'), 'w'), ensure_ascii=False, indent=1)
