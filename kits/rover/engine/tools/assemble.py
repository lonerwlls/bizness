"""Trim line clips, lay them on a timeline -> audio/vo.wav, audio/timeline.json (lines, words, per-frame rms per line)"""
import json, pathlib, subprocess, numpy as np
ROOT = pathlib.Path(__file__).resolve().parent.parent
S = json.loads((ROOT / 'script.json').read_text(encoding='utf-8'))
SR, FPS = 48000, 24
def load(p, tempo=1.0):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-af', f'atempo={tempo}', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()
t, segs, track = 0.0, [], []
for ln in S['lines']:
    if ln['who'] == 'card':
        segs.append({'id': ln['id'], 'who': 'card', 'text': ln['text'], 'start': round(t, 3), 'end': round(t + ln['hold'], 3)})
        track.append(np.zeros(int(ln['hold'] * SR), np.float32)); t += ln['hold']; continue
    tp = ln.get('tempo', 1.0)
    a = load(ROOT / 'audio/lines' / f"{ln['id']}.mp3", tp)
    w = [{'w': x['w'], 'start': x['start'] / tp, 'end': x['end'] / tp} for x in json.loads((ROOT / 'audio/lines' / f"{ln['id']}.json").read_text())]
    # trim to real speech using energy, padded
    env = np.convolve(np.abs(a), np.ones(480) / 480, 'same')
    idx = np.where(env > 0.01)[0]
    s0 = max(0, idx[0] - int(0.04 * SR)); s1 = min(len(a), idx[-1] + int(0.1 * SR))
    clip = a[s0:s1]
    off = t - s0 / SR
    words = [{'w': x['w'], 'start': round(x['start'] + off, 3), 'end': round(x['end'] + off, 3)} for x in w]
    segs.append({'id': ln['id'], 'who': ln['who'], 'text': ln['text'], 'start': round(t, 3), 'end': round(t + len(clip) / SR, 3), 'words': words})
    track.append(clip); t += len(clip) / SR
    gap = ln.get('gap_after', 0.25); track.append(np.zeros(int(gap * SR), np.float32)); t += gap
vo = np.concatenate(track)
vo = vo / max(1e-6, np.abs(vo).max()) * 0.89
nf = int(np.ceil(len(vo) / SR * FPS))
for sg in segs:
    if sg['who'] == 'card': continue
    rms = []
    for f in range(nf):
        tt = f / FPS
        if tt < sg['start'] or tt > sg['end']: rms.append(0); continue
        c = int(tt * SR); win = vo[max(0, c - 800):c + 800]
        rms.append(round(float(np.sqrt(np.mean(win ** 2))) if len(win) else 0, 4))
    mx = max(rms) or 1
    sg['rms'] = [round(r / mx, 3) for r in rms]
import wave
with wave.open(str(ROOT / 'audio/vo.wav'), 'wb') as wf:
    wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR)
    wf.writeframes((np.clip(vo, -1, 1) * 32767).astype(np.int16).tobytes())
(ROOT / 'audio/timeline.json').write_text(json.dumps({'fps': FPS, 'duration': round(len(vo) / SR, 3), 'frames': nf, 'segs': segs}))
print('duration', round(len(vo) / SR, 2), 'frames', nf)
for sg in segs: print(f"{sg['start']:6.2f} {sg['end']:6.2f} {sg['who']:9s} {sg['text']}")
