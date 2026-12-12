# Builds the sound for the doodle short: the user's voice + small synthesized sfx on every new drawing.
# python3 tools/mix.py  ->  out/mix.wav
import json, subprocess, numpy as np, wave
SR = 48000
DUR = 58.4
BEATS = [0.0,0.82,2.06,3.58,5.58,6.56,8.32,9.8,10.76,12.24,14.24,15.3,17.1,18.9,20.58,22.58,24.14,26.52,28.76,30.34,31.26,35.2,36.84,38.52,41.42,43.16,45.94,49.88,52.64,55.66]
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', 'public/voice.mp3', '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
voice = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
out = np.zeros(int(DUR * SR) + SR, np.float32)
out[:len(voice)] += voice
rng = np.random.default_rng(3)
def pop(t, amp=0.08):
    n = int(0.09 * SR); x = np.arange(n) / SR
    s = np.sin(2 * np.pi * (520 + 900 * np.exp(-x * 40)) * x) * np.exp(-x * 45)
    i = int(t * SR); out[i:i + n] += amp * s[:len(out) - i]
def swoosh(t, amp=0.05, d=0.32):
    n = int(d * SR); x = np.arange(n) / n
    noise = rng.standard_normal(n)
    k = np.ones(40) / 40
    s = np.convolve(noise, k, 'same') * np.sin(np.pi * x) ** 2
    i = int(t * SR); out[i:i + n] += amp * s[:len(out) - i]
def tick(t, amp=0.05):
    n = int(0.02 * SR); s = rng.standard_normal(n) * np.exp(-np.arange(n) / (0.003 * SR))
    i = int(t * SR); out[i:i + n] += amp * s
for j, b in enumerate(BEATS):
    (swoosh if j % 4 == 2 else pop)(b)
for k in range(8): tick(6.56 + 0.12 * k)
peak = np.abs(out).max()
out = out / max(1.0, peak / 0.95)
w = wave.open('out/mix.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out[:int(DUR * SR)] * 32767).astype(np.int16).tobytes()); w.close()
print('mix ok')
