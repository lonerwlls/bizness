#!/usr/bin/env python3
# Идущий или законченный эфир Twitch: расшифровывает звук прямо из записи (VOD), сама запись на диск не сохраняется.
#   python3 vod_follow.py <vod_id> <папка> [потоков=2]  → <папка>/tr.txt: «секунда_эфира текст», по 5-минутным кускам.
# Видео момента потом: hls_tools.py copy <vod_url> <сек> <длит> out.mp4. Когда эфир кончился и всё расшифровано — пишет «КОНЕЦ».
import sys, os, time, subprocess, tempfile, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hls_tools as H
from faster_whisper import WhisperModel
v, d = sys.argv[1], sys.argv[2]; url = 'https://www.twitch.tv/videos/' + v; os.makedirs(d, exist_ok=True); pos = d + '/pos'; out = d + '/tr.txt'
t = float(open(pos).read()) if os.path.exists(pos) else 0.; m = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=int(sys.argv[3]) if len(sys.argv) > 3 else 2)
last = 0; still = 0
while True:
    try: segs = H.playlist(url, 'Audio_Only/160p/360p')
    except Exception as e: print('playlist', e, flush=True); time.sleep(60); continue
    dur = segs[-1][0] + segs[-1][1]; still = still + 1 if dur == last else 0; last = dur; over = still >= 5
    while dur - t >= 300 or (over and dur - t > 2):
        b = min(t + 300, dur); data, t0 = H.grab_bytes(segs, t, b)
        with tempfile.NamedTemporaryFile(suffix='.mp4') as f:
            f.write(data); f.flush(); p = subprocess.run(['ffmpeg', '-v', 'quiet', '-ss', f'{t - t0:.3f}', '-i', f.name, '-t', f'{b - t:.3f}', '-vn', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
        x = np.frombuffer(p, np.int16).astype(np.float32) / 32768
        with open(out, 'a') as g:
            if len(x) > 8000:
                for s in m.transcribe(x, language='ru', condition_on_previous_text=False, beam_size=1, temperature=0, vad_filter=True)[0]: g.write(f'{t + s.start:.0f} {s.text.strip()}\n')
        t = b; open(pos, 'w').write(str(t)); print('до', int(t), 'из', int(dur), flush=True)
    if over: open(out, 'a').write('КОНЕЦ\n'); print('КОНЕЦ', flush=True); break
    time.sleep(60)
