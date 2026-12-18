#!/usr/bin/env python3
"""Version 2 in the client's style: 4K 2160x3840, native 50 fps, whole jumps,
calm beat-synced straight cuts, neutral clean grade (no yellow), crisp."""
import json, os, subprocess
from concurrent.futures import ThreadPoolExecutor

S = '/tmp/claude-0/s/232577086031/scratchpad'
OUT = f'{S}/edit2/shots'; os.makedirs(OUT, exist_ok=True)
URL = dict(l.rstrip('\n').split('\t') for l in open(f'{S}/task/urls.tsv'))
FPS = 50
W, H = 2160, 3840
B = json.load(open(f'{S}/beats.json'))
I0 = 10                          # music starts at beat 10 (5.64 s)
M0 = B[I0]
SPL_A, SPL_B = B[84], B[124]     # splice 44.91 -> 66.34 (bar aligned)
END_M = 74.0
TOTAL = (SPL_A - M0) + (END_M - SPL_B)

def vt(k):
    bk = B[k] if k < len(B) else B[-1] + (k - len(B) + 1) * 0.5341
    return (bk - M0) if k <= 84 else (SPL_A - M0) + (bk - SPL_B)

SHOTS = [
    # intro, quiet part of the track (11 beats)
    ('27', 33.0, 4), ('31', 2.6, 4), ('03', 2.0, 3),
    # the round: every jump whole, approach -> landing (44 beats)
    ('78', 40.0, 4), ('18', 6.9, 5), ('19', 8.1, 5), ('78', 74.4, 5), ('16', 7.0, 4),
    ('25', 15.4, 5), ('78', 115.8, 5), ('09', 4.6, 5), ('78', 124.6, 6),
    # calm part: rider and horse (11 beats)
    ('75', 65.4, 4), ('74', 31.2, 4), ('75', 76.6, 3),
    # last jump (8 beats)
    ('78', 99.3, 4), ('24', 40.0, 4),
    # finale
    ('13', 16.5, 4), ('24', 44.0, 0),
]

LUT = f"{S}/edit2/match2.cube"
VIG = f"{S}/edit2/vig4k.png"
GRADE = (f"format=gbrp16le,lut3d={LUT}:interp=tetrahedral,"
         "huesaturation=colors=y:saturation=-0.10:intensity=0.08:strength=1,"
         "format=yuv444p10le,cas=strength=0.45")

def shot_gamma(c, s, D):
    """measure the graded shot's mean luma, nudge it halfway toward the reference level"""
    import numpy as np
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-user_agent', 'Mozilla/5.0', '-ss', f'{s + D / 2:.3f}',
                          '-i', URL[c], '-frames:v', '1', '-vf', f'scale=216:384,{GRADE.replace("cas=strength=0.45", "null")},format=gray',
                          '-f', 'rawvideo', '-'], capture_output=True).stdout
    y = np.frombuffer(raw, np.uint8).astype(float).mean() / 255
    target = 0.50
    want = y + (target - y) * 0.5
    g = np.log(max(want, 1e-3)) / np.log(max(y, 1e-3))      # y**(1/gamma) = want  -> eq gamma
    gamma = float(np.clip(1 / g, 0.97, 1.25))
    return y, gamma

def cut_times():
    k = I0; t = [0.0]
    for c, s, n in SHOTS:
        if n == 0: t.append(TOTAL); continue
        k += n
        t.append(vt(124 + (k - 84)) if k > 84 else vt(k))
    return t

def ff(args):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y'] + args, capture_output=True, text=True)
    if r.returncode: raise RuntimeError(r.stderr[-1500:])

def render(i, c, s, nfr):
    out = f'{OUT}/{i:02d}.mp4'
    if os.path.exists(out) and str(i) not in os.environ.get('REDO', '').split(','):
        return
    D = nfr / FPS
    y, gm = shot_gamma(c, s, D)
    print(f'shot {i:02d} clip {c} luma {y:.3f} gamma {gm:.3f}', flush=True)
    vf = (f"[0:v]fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H},"
          f"{GRADE},eq=gamma={gm:.3f}[g];[1:v]format=rgba[v1];[g][v1]overlay=format=auto,"
          f"trim=end_frame={nfr},tpad=stop_mode=clone:stop_duration=1,trim=end_frame={nfr},format=yuv420p[o]")
    ff(['-user_agent', 'Mozilla/5.0', '-reconnect', '1', '-reconnect_delay_max', '10',
        '-ss', f'{s:.3f}', '-t', f'{D + 0.3:.3f}', '-i', URL[c], '-loop', '1', '-i', VIG, '-filter_complex', vf, '-map', '[o]', '-frames:v', str(nfr),
        '-r', str(FPS), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-an', out])

def main():
    ct = cut_times(); fr = [round(t * FPS) for t in ct]
    print('total', round(TOTAL, 2), 's, frames', fr[-1], ', shots', len(SHOTS), flush=True)
    jobs = [(i, c, s, fr[i + 1] - fr[i]) for i, (c, s, n) in enumerate(SHOTS)]
    with ThreadPoolExecutor(int(os.environ.get('P', '3'))) as ex:
        futs = {ex.submit(render, *j): j[0] for j in jobs}
        for f in futs:
            try: f.result()
            except Exception as e: print('FAIL', futs[f], e, flush=True)
    with open(f'{OUT}/list.txt', 'w') as f:
        for i in range(len(SHOTS)): f.write(f"file '{OUT}/{i:02d}.mp4'\n")
    ff(['-f', 'concat', '-safe', '0', '-i', f'{OUT}/list.txt', '-c', 'copy', f'{S}/edit2/video.mp4'])
    mus = f'{S}/music2/racing.mp3'
    ff(['-i', mus, '-i', mus, '-filter_complex',
        f"[0:a]atrim={M0}:{SPL_A},asetpts=PTS-STARTPTS[a];[1:a]atrim={SPL_B - 0.03}:{END_M},asetpts=PTS-STARTPTS[b];"
        f"[a][b]acrossfade=d=0.03:c1=tri:c2=tri,afade=t=out:st={TOTAL - 2.6}:d=2.6,"
        f"loudnorm=I=-13:TP=-1.2:LRA=9[o]", '-map', '[o]', '-ar', '48000', f'{S}/edit2/music.wav'])
    if os.environ.get('NOFINAL'): return
    ff(['-i', f'{S}/edit2/video.mp4', '-i', f'{S}/edit2/music.wav', '-map', '0:v', '-map', '1:a',
        '-vf', f"fade=out:st={TOTAL - 0.8}:d=0.8", '-c:v', 'libx265', '-preset', 'medium', '-crf', '20',
        '-x265-params', 'log-level=error:vbv-maxrate=42000:vbv-bufsize=84000', '-tag:v', 'hvc1', '-pix_fmt', 'yuv420p',
        '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
        '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', f'{S}/edit2/final_4k.mp4'])
    print('done', flush=True)

if __name__ == '__main__':
    main()
