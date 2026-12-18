# Расшифровка длинного звука эфира: строки "сек<TAB>текст".
# Кусками по 10 мин (целиком 5-часовой звук не помещается в память — процесс убивало), можно продолжить с места обрыва.
import sys, os, subprocess, numpy as np
from faster_whisper import WhisperModel
src, out = sys.argv[1], sys.argv[2]
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src], capture_output=True, text=True).stdout)
start = 0
if os.path.exists(out):
    ls = [l for l in open(out) if '\t' in l]
    if ls: start = (int(ls[-1].split('\t')[0]) // 600 + 1) * 600
m = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=4)
with open(out, 'a') as f:
    for a in range(start, int(dur) + 1, 600):
        b = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), '-t', '600', '-i', src, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
        x = np.frombuffer(b, np.int16).astype(np.float32) / 32768
        if len(x) < 16000: continue
        segs, _ = m.transcribe(x, language='ru', condition_on_previous_text=False, vad_filter=True, beam_size=1)
        for s in segs: f.write(f'{int(a + s.start)}\t{s.text.strip()}\n')
        f.flush(); print('done', a, flush=True)
