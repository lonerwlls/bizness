# Расшифровка записи эфира в реальном времени: берёт новые куски .ts (по 60 с) из папки record.sh
# и дописывает строки "имя_куска<TAB>сек<TAB>текст" в <папка>/tr.txt.
#   python3 live_tr.py /home/user/stream_watch/seg_mell
import sys, os, time, glob, subprocess, numpy as np
from faster_whisper import WhisperModel
d = sys.argv[1]; out = os.path.join(d, 'tr.txt')
done = set(l.split('\t')[0] for l in open(out)) if os.path.exists(out) else set()
m = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=2)
while True:
    segs = sorted(glob.glob(os.path.join(d, '*.ts')))[:-1]  # последний ещё пишется
    new = [s for s in segs if os.path.basename(s) not in done]
    if not new: time.sleep(20); continue
    for s in new:
        b = subprocess.run(['ffmpeg', '-v', 'error', '-i', s, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
        a = np.frombuffer(b, np.int16).astype(np.float32) / 32768
        name = os.path.basename(s); done.add(name)
        if len(a) < 16000: continue
        r, _ = m.transcribe(a, language='ru', condition_on_previous_text=False, vad_filter=True, beam_size=1)
        with open(out, 'a') as f:
            for x in r: f.write(f'{name}\t{x.start:.1f}\t{x.text.strip()}\n')
            f.write(f'{name}\t-\t\n')
