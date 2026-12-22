# голос глав 3–8: кусок общей записи; «Ich bin hier» из темноты вырезаем и озвучиваем в миксе с эхом
import subprocess, numpy as np
SR = 48000; T0, T1 = 84.45, 331.16
r = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'public/anc/brat/voice_full.mp3', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=7', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
v = np.frombuffer(r, np.float32)[int(T0 * SR):int(T1 * SR)].copy(); a, b = [int((t - T0) * SR) for t in (117.80, 118.72)]
q = v[a:b].copy(); k = int(.04 * SR); q[:k] *= np.linspace(0, 1, k); q[-k:] *= np.linspace(1, 0, k); np.save('out/ichbinhier.npy', q); v[a:b] = 0
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-b:a', '192k', 'public/anc/brat/voice3.mp3'], input=v.astype(np.float32).tobytes(), check=True); print('ok', len(v) / SR)
