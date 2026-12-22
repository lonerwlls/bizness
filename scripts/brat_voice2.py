# голос главы 2: кусок общей записи; слова брата «Hilf mir» звучат глухо, с эхом, как из расщелины
import subprocess, numpy as np
from scipy import signal
SR = 48000; T0, T1 = 45.3, 84.52
r = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'public/anc/brat/voice_full.mp3', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=7', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
v = np.frombuffer(r, np.float32)[int(T0 * SR):int(T1 * SR)].copy(); a, b, e = [int((t - T0) * SR) for t in (78.12, 79.12, 79.62)]
q = np.zeros(e - a, np.float32); q[:b - a] = v[a:b]; k = int(.05 * SR); q[:k] *= np.linspace(0, 1, k); q[b - a - k:b - a] *= np.linspace(1, 0, k)
np.save('out/hilf.npy', q); v[a:e] = 0; k = int(.2 * SR); v[-k:] *= np.linspace(1, 0, k)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-b:a', '192k', 'public/anc/brat/voice2.mp3'], input=v.astype(np.float32).tobytes(), check=True); print('ok')
