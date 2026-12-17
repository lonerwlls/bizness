#!/usr/bin/env python3
"""Horse show edit: beat-synced shots from 4K sources (streamed), graded, effects, music."""
import json, os, subprocess, sys, math
from concurrent.futures import ThreadPoolExecutor

S = '/tmp/claude-0/s/232577086031/scratchpad'
OUT = f'{S}/edit/shots'; os.makedirs(OUT, exist_ok=True)
URL = dict(l.rstrip('\n').split('\t') for l in open(f'{S}/task/urls.tsv'))
HORIZ = {'11', '12', '34', '42', '44', '45'}
FPS = 30
B = json.load(open(f'{S}/beats.json'))
M0 = B[14]                       # music start (7.78)
SPL_A, SPL_B = B[84], B[124]     # splice 44.91 -> 66.34
END_M = 74.0
TOTAL = (SPL_A - M0) + (END_M - SPL_B)

def vt(k):  # video time of beat index k (k may be >=124 for outro section)
    bk = B[k] if k < len(B) else B[-1] + (k - len(B) + 1) * 0.5341
    return (bk - M0) if k <= 84 else (SPL_A - M0) + (bk - SPL_B)

# shot: (clip, src_in, beats, ramp) ; ramp = (r, v1, v2): play r src-seconds at v1, then v2
# fx: flash (white), leak (orange), punch (zoom-in settle), spin, shake (at out-time sec)
F = 'flash'; L = 'leak'; P = 'punch'; SP = 'spin'
SHOTS = [
    # --- intro (7 beats): details, slow ---
    dict(c='31', t=3.0, n=2, v=0.6, fx=[]),
    dict(c='44', t=10.8, n=2, v=0.6, fx=[L]),
    dict(c='27', t=33.0, n=2, v=0.6, fx=[]),
    dict(c='03', t=2.2, n=1, v=0.6, fx=[]),
    # --- drop 1 (44 beats) ---
    dict(c='18', t=7.05, n=2, ramp=(0.75, 1.0, 0.5), fx=[F, P], shake=1.25),
    dict(c='68', t=1.0, n=1, v=1.0, fx=[SP]),
    dict(c='76', t=2.0, n=1, v=1.0, fx=[P]),
    dict(c='19', t=7.95, n=2, ramp=(0.45, 1.0, 0.5), fx=[L]),
    dict(split=[('35', 2.0), ('53', 2.0), ('27', 27.9)], n=2, fx=[F]),
    dict(c='50', t=11.0, n=1, v=1.0, fx=[P]),
    dict(c='57', t=9.0, n=1, v=1.0, fx=[SP]),
    dict(c='47', t=20.6, n=2, ramp=(0.5, 1.0, 0.5), fx=[F], shake=0.9),
    dict(c='49', t=19.0, n=2, v=1.0, fx=[]),
    dict(c='40', t=10.0, n=1, v=1.0, fx=[P]),
    dict(c='48', t=21.3, n=1, v=1.0, fx=[]),
    dict(c='65', t=1.8, n=2, ramp=(0.35, 1.0, 0.5), fx=[L, SP]),
    dict(c='51', t=11.0, n=2, v=1.0, fx=[]),
    dict(c='25', t=15.85, n=2, ramp=(0.45, 1.0, 0.5), fx=[F], shake=0.95),
    dict(c='73', t=2.0, n=1, v=1.0, fx=[P]),
    dict(c='21', t=9.7, n=1, v=1.0, fx=[SP]),
    dict(c='78', t=74.9, n=2, ramp=(0.35, 1.0, 0.5), fx=[L]),
    dict(c='47', t=44.8, n=2, ramp=(0.4, 1.0, 0.5), fx=[F], shake=0.9),
    dict(c='61', t=17.0, n=2, v=1.0, fx=[]),
    dict(c='78', t=116.2, n=2, ramp=(0.3, 1.0, 0.5), fx=[P]),
    dict(c='63', t=16.4, n=1, v=1.0, fx=[SP]),
    dict(c='60', t=12.5, n=1, v=1.0, fx=[]),
    dict(c='47', t=147.8, n=2, ramp=(0.5, 1.0, 0.5), fx=[L]),
    dict(split=[('46', 1.6), ('09', 5.9), ('45', 0.9)], n=2, fx=[F]),
    dict(c='16', t=7.7, n=2, v=1.0, fx=[P]),
    dict(c='78', t=126.0, n=2, ramp=(0.3, 1.0, 0.5), fx=[F], shake=0.95),
    dict(c='77', t=30.0, n=2, v=1.0, fx=[SP]),
    # --- breakdown (11 beats): calm, slow, double exposure ---
    dict(c='74', t=31.2, n=4, v=0.6, fx=[L]),
    dict(dx=[('27', 16.0), ('22', 30.0)], n=4, v=0.6, fx=[]),
    dict(c='20', t=33.5, n=3, v=0.6, fx=[]),
    # --- drop 2 (8 beats) ---
    dict(c='29', t=8.6, n=2, ramp=(0.3, 1.0, 0.5), fx=[F, P], shake=0.9),
    dict(c='52', t=6.0, n=2, v=1.0, fx=[SP]),
    dict(c='56', t=0.9, n=2, ramp=(0.3, 1.0, 0.5), fx=[L]),
    dict(c='69', t=0.5, n=2, v=1.0, fx=[P]),
    # --- outro (from M 66.34) ---
    dict(c='20', t=38.0, n=4, v=0.6, fx=[F]),
    dict(c='70', t=7.0, n=0, v=0.6, fx=[L]),   # n=0 -> until end
]

def beat_cuts():
    ks = [14]
    k = 14
    for sh in SHOTS:
        if sh['n'] == 0:
            ks.append(None); continue
        k += sh['n']
        if k == 84 + 0 and False: pass
        ks.append(k)
    return ks

def cut_times():
    k = 14; t = [0.0]
    for sh in SHOTS:
        if sh['n'] == 0:
            t.append(TOTAL); continue
        k += sh['n']
        if k > 84:   # into outro: map beats after 84 onto 124..
            kk = 124 + (k - 84)
            t.append(vt(kk))
        else:
            t.append(vt(k))
    return t

GRADE = ("eq=contrast=1.14:saturation=1.28:brightness=-0.015:gamma=0.97,"
         "colorbalance=rs=0.04:bs=-0.05:rm=0.03:bm=-0.03:rh=0.05:gh=0.01:bh=-0.06,"
         "unsharp=5:5:0.55:5:5:0,vignette=angle=PI/4.6")

def base_scale(c, w=1080, h=1920, zoom=1.08):
    # fill w x h (cover), extra zoom for motion headroom
    W, H = int(w * zoom) // 2 * 2, int(h * zoom) // 2 * 2
    return f"scale={W}:{H}:force_original_aspect_ratio=increase:flags=bicubic,crop={W}:{H}"

def speed_expr(sh):
    if 'ramp' in sh:
        r, v1, v2 = sh['ramp']
        return f"setpts='if(lt(T,{r}),T/{v1},{r}/{v1}+(T-{r})/{v2})/TB'", r, v1, v2
    v = sh.get('v', 1.0)
    return f"setpts='T/{v}/TB'", 0, v, v

def src_len(sh, D):
    _, r, v1, v2 = speed_expr(sh)
    if D <= r / v1: return D * v1
    return r + (D - r / v1) * v2

def motion(sh, D):
    """punch-in / shake via zoompan on the 1.08x frame; spin via rotate."""
    fx = sh.get('fx', [])
    if SP in fx:
        return (f"fps={FPS},rotate=a='0.55*exp(-t*11)*cos(t*6)':fillcolor=black:ow=iw:oh=ih,"
                "crop=iw/1.12:ih/1.12,scale=1080:1920:flags=bicubic")
    T = f"(on/{FPS})"
    z = f"1.04*(1+0.16*exp(-{T}*9))" if P in fx else "1.04"
    sx = sy = ""
    if 'shake' in sh:
        a = sh['shake']
        sx = f"+if(gt({T},{a}),26*sin(({T}-{a})*70)*exp(-({T}-{a})*7),0)"
        sy = f"+if(gt({T},{a}),30*cos(({T}-{a})*63)*exp(-({T}-{a})*7),0)"
    return (f"fps={FPS},zoompan=z='{z}':x='iw/2-iw/zoom/2{sx}':y='ih/2-ih/zoom/2{sy}':"
            f"d=1:s=1080x1920:fps={FPS}")

def fx_tail(sh, D):
    fx = sh.get('fx', [])
    s = ""
    if F in fx: s += ",fade=in:st=0:d=0.17:color=white"
    return s

def ff(args):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y'] + args, capture_output=True, text=True)
    if r.returncode: raise RuntimeError(r.stderr[-2000:])

def inp(c, t, length):
    return ['-user_agent', 'Mozilla/5.0', '-reconnect', '1', '-reconnect_delay_max', '10',
            '-ss', f'{max(0, t):.3f}', '-t', f'{length + 0.3:.3f}', '-i', URL[c]]

def render(i, sh, D, nfr):
    out = f'{OUT}/{i:02d}.mp4'
    if os.path.exists(out) and not os.environ.get('FORCE') and str(i) not in os.environ.get('REDO', '').split(','):
        return out
    sp, *_ = speed_expr(sh)
    L_ = src_len(sh, D)
    leak = L in sh.get('fx', [])
    tail = f",fps={FPS},trim=end_frame={nfr},tpad=stop_mode=clone:stop_duration=1,trim=end_frame={nfr},format=yuv420p"
    if 'split' in sh:
        args = []
        parts = []
        for j, (c, t) in enumerate(sh['split']):
            args += inp(c, t, L_)
            parts.append(f"[{j}:v]{sp},{base_scale(c, 1080, 640, 1.0)},{GRADE}[p{j}]")
        # panels slide in one by one
        fc = ";".join(parts) + (
            f";color=black:s=1080x1920:r={FPS}:d={D + 1}[bg]"
            f";[bg][p0]overlay=x='min(0,-1080+t*1080/0.12)':y=0:shortest=0[a]"
            f";[a][p1]overlay=x='if(lt(t,0.09),1080,max(0,1080-(t-0.09)*1080/0.12))':y=640[b]"
            f";[b][p2]overlay=x='if(lt(t,0.18),-1080,min(0,-1080+(t-0.18)*1080/0.12))':y=1280,"
            f"drawbox=x=0:y=636:w=1080:h=8:color=black:t=fill,drawbox=x=0:y=1276:w=1080:h=8:color=black:t=fill"
            f"{fx_tail(sh, D)}{tail}[v]")
    elif 'dx' in sh:
        (c1, t1), (c2, t2) = sh['dx']
        args = inp(c1, t1, L_) + inp(c2, t2, L_)
        fc = (f"[0:v]{sp},{base_scale(c1, zoom=1.0)},{GRADE},format=gbrp[a];"
              f"[1:v]{sp},{base_scale(c2, zoom=1.0)},hflip,{GRADE},eq=brightness=-0.05,format=gbrp[b];"
              f"[a][b]blend=all_mode=screen:all_opacity=0.8,format=yuv420p,eq=contrast=1.08,"
              f"zoompan=z='1.0+0.0006*on':d=1:s=1080x1920:fps={FPS}{fx_tail(sh, D)}{tail}[v]")
    else:
        c = sh['c']
        args = inp(c, sh['t'], L_)
        fc = f"[0:v]{sp},{base_scale(c)},{motion(sh, D)},{GRADE}{fx_tail(sh, D)}{tail}[v]"
    if leak:
        n = len(args) // 12  # number of inputs so far (each inp has 12 tokens)
        lk = 'leakA' if i % 2 else 'leakB'
        args += ['-loop', '1', '-t', f'{D + 0.5:.3f}', '-i', f'{S}/{lk}.png']
        fc = fc.replace('[v]', '[m]') + (
            f";[{n}:v]format=rgba,fps={FPS},fade=in:st=0:d=0.12:alpha=1,fade=out:st=0.25:d=0.5:alpha=1[lk]"
            f";[m][lk]overlay=format=auto:shortest=0,trim=end_frame={nfr},format=yuv420p[v]")
    ff(args + ['-filter_complex', fc, '-map', '[v]', '-frames:v', str(nfr), '-r', str(FPS),
               '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-an', out])
    return out

def main():
    ct = cut_times()
    fr = [round(t * FPS) for t in ct]
    jobs = []
    for i, sh in enumerate(SHOTS):
        nfr = fr[i + 1] - fr[i]
        jobs.append((i, sh, nfr / FPS, nfr))
    print('total', TOTAL, 'frames', fr[-1], 'shots', len(SHOTS))
    only = os.environ.get('ONLY')
    if only: jobs = [j for j in jobs if str(j[0]) in only.split(',')]
    with ThreadPoolExecutor(int(os.environ.get('P', '3'))) as ex:
        futs = {ex.submit(render, *j): j[0] for j in jobs}
        for f in futs:
            try: f.result(); print('ok', futs[f], flush=True)
            except Exception as e: print('FAIL', futs[f], e, flush=True)
    # concat
    with open(f'{OUT}/list.txt', 'w') as f:
        for i in range(len(SHOTS)): f.write(f"file '{OUT}/{i:02d}.mp4'\n")
    ff(['-f', 'concat', '-safe', '0', '-i', f'{OUT}/list.txt', '-c', 'copy', f'{S}/edit/video.mp4'])
    # music: M0..SPL_A + SPL_B..END_M, fade out
    mus = f'{S}/music2/racing.mp3'
    ff(['-i', mus, '-i', mus, '-filter_complex',
        f"[0:a]atrim={M0}:{SPL_A},asetpts=PTS-STARTPTS[a];[1:a]atrim={SPL_B - 0.03}:{END_M},asetpts=PTS-STARTPTS[b];"
        f"[a][b]acrossfade=d=0.03:c1=tri:c2=tri,afade=t=out:st={TOTAL - 2.6}:d=2.6,"
        f"loudnorm=I=-13:TP=-1.2:LRA=9[o]", '-map', '[o]', '-ar', '48000', f'{S}/edit/music.wav'])
    ff(['-i', f'{S}/edit/video.mp4', '-i', f'{S}/edit/music.wav', '-map', '0:v', '-map', '1:a',
        '-vf', f"fade=out:st={TOTAL - 0.8}:d=0.8", '-c:v', 'libx264', '-preset', 'slow', '-crf', '16',
        '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-shortest',
        '-movflags', '+faststart', f'{S}/edit/final.mp4'])
    print('done')

if __name__ == '__main__':
    main()
