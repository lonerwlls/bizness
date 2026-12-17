# Расшифровка длинного звука эфира: строки "сек<TAB>текст"
import sys, subprocess, numpy as np
from faster_whisper import WhisperModel
src, out = sys.argv[1], sys.argv[2]
b = subprocess.run(['ffmpeg','-v','error','-i',src,'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout
a = np.frombuffer(b,np.int16).astype(np.float32)/32768
m = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=8)
segs, _ = m.transcribe(a, language='ru', condition_on_previous_text=False, vad_filter=True, beam_size=1)
with open(out,'w') as f:
    for s in segs: f.write(f'{int(s.start)}\t{s.text.strip()}\n'); f.flush()
