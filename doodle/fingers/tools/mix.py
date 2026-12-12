# Sound for the doodle short: the user's voice + quiet background music
# (Kevin MacLeod "Investigations", incompetech.com, CC BY 4.0 — credit in the description). python3 tools/mix.py -> out/mix.wav
import subprocess, numpy as np, wave
SR = 48000
DUR = 58.4
def dec(path):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768
voice = dec('public/voice.mp3')
music = dec('public/music.mp3')
n = int(DUR * SR)
out = np.zeros(n, np.float32)
out[:min(n, len(voice))] += voice[:n]
m = music[:n] if len(music) >= n else np.pad(music, (0, n - len(music)))
rms = lambda x: np.sqrt(np.mean(x ** 2) + 1e-9)
m = m * (rms(voice) / rms(m)) * 0.16          # music ~16 dB under the voice
fade = np.ones(n); fl = int(1.5 * SR); fade[-fl:] = np.linspace(1, 0, fl); fade[:int(0.3 * SR)] = np.linspace(0, 1, int(0.3 * SR))
out += m * fade
out /= max(1.0, np.abs(out).max() / 0.95)
w = wave.open('out/mix.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
print('mix ok')
