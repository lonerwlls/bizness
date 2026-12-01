# «Что будет, если…» v2 — ПОКАЗЫВАЕМ, а не пересказываем:
# короткие реплики George ставятся на свои места на таймлайне, между ними картинка играет сама;
# у каждого кадра — свой центр, замедление, приближение (плавный наезд или резкий зум), размытие чужих субтитров.
# Реклама: стоп-кадр + баннер без зелёного фона по центру (>30% кадра) со звуком.
# python3 make_whatif2.py <папка>   (spec.json; озвучка реплик кешируется в <папка>/lines/)
import json, os, sys, subprocess
from PIL import ImageFont
D = os.path.abspath(sys.argv[1]); S = json.load(open(f'{D}/spec.json'))
ROOT = '/home/user/bizness'; FONT = f'{ROOT}/shorts/fonts/MontserratBlackSC.ttf'
BANNER = S.get('banner', f'{ROOT}/shorts/ads/banner2_green.mp4'); VOICE = S.get('voice', 'JBFqnCBsd6RMkjVDRZzb')
def dur(f): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
L = S['length']; TA = S['ad_at']; BD = dur(BANNER)
# --- 1) реплики
os.makedirs(f'{D}/lines', exist_ok=True); lines = []
if S.get('voice_text'):  # весь текст одним куском (цельная интонация, без обрывов) — правило 26.11
    vt = S['voice_text']; mp3 = f'{D}/voice.mp3'; tf = f'{D}/voice_text.txt'
    if not (os.path.exists(mp3) and os.path.exists(tf) and open(tf).read() == vt):
        say = vt
        for a_, b_ in S.get('say', {'GTA 6': 'ГэТэА шесть', 'GTA': 'ГэТэА'}).items(): say = say.replace(a_, b_)
        subprocess.run(['python3', f'{ROOT}/scripts/tts_fish_line.py', mp3, S.get('fish_voice', '48ec28a45588422b977a86460c11977f'), say, vt], check=True, stdin=subprocess.DEVNULL)
        open(tf, 'w').write(vt)
    S['lines'] = []
    lines.append((S.get('voice_at', 0.15), mp3, json.load(open(mp3[:-4] + '.json')), dur(mp3)))
for k, (t0, text) in enumerate(S['lines']):
    mp3 = f'{D}/lines/{k:02d}.mp3'
    tf = f'{D}/lines/{k:02d}.txt'
    if not (os.path.exists(mp3) and os.path.exists(tf) and open(tf).read() == text):
        if S.get('tts', 'fish') == 'fish':  # Fish Audio (с 26.11 — решение пользователя), тайминги слов по аудио
            say = text
            for a_, b_ in S.get('say', {'GTA 6': 'ГэТэА шесть', 'GTA': 'ГэТэА'}).items(): say = say.replace(a_, b_)
            subprocess.run(['python3', f'{ROOT}/scripts/tts_fish_line.py', mp3, S.get('fish_voice', '48ec28a45588422b977a86460c11977f'), say, text], check=True)
        else:
            env = dict(os.environ, EL_SPEED=str(S.get('speed', 1.12)))
            subprocess.run(['node', f'{ROOT}/scripts/tts_eleven.mjs', 'line', mp3, VOICE, text], check=True, env=env)
        open(tf, 'w').write(text)
    lines.append((t0, mp3, json.load(open(mp3[:-4] + '.json')), dur(mp3)))
for (a, _, _, d), nxt in zip(lines, lines[1:] + [(L, 0, 0, 0)]):
    if a + d > nxt[0] + 0.01: print(f'!! реплика в {a}s ({d:.1f}s) налезает на следующую в {nxt[0]}s')
    if a < TA < a + d: print(f'!! реклама {TA}s внутри реплики {a}s')
# --- 2) видео
def zexpr(kf):
    kf = sorted(kf); e = f'{kf[-1][1]}'
    for (t0, z0), (t1, z1) in reversed(list(zip(kf, kf[1:]))):
        e = f'if(lt(t,{t1}),{z0}+({z1}-{z0})*(t-{t0})/{max(t1 - t0, 1e-3)},{e})'
    return f'if(lt(t,{kf[0][0]}),{kf[0][1]},{e})'
shots = S['shots']; ins = []; parts = []; cuts = []
for i, sh in enumerate(shots):
    t0, src, s0 = sh[:3]; o = sh[3] if len(sh) > 3 else {}
    t1 = shots[i + 1][0] if i + 1 < len(shots) else L; dd = t1 - t0; sp = o.get('speed', 1.0)
    ins += ['-ss', str(s0), '-t', str(dd * sp + 0.1), '-i', src]
    f = f'[{i}:v]fps=30'
    for (y0, y1) in o.get('blur', []):  # размыть полосы источника (чужие субтитры)
        f += f'[p{i}];[p{i}]split[q{i}][r{i}];[r{i}]crop=iw:{y1 - y0}:0:{y0},boxblur=luma_radius=18:luma_power=2:chroma_radius=10:chroma_power=2[bb{i}];[q{i}][bb{i}]overlay=0:{y0}'
    cx = o.get('cx', 0.5); fx, fy = o.get('focus', [0.5, 0.5]); Z = zexpr([[t, min(z, S.get('max_zoom', 1.1))] for t, z in o.get('zoom', [[0, 1]])])
    if not o.get('fill', S.get('layout') == 'fill'):  # весь кадр 16:9 по ширине на размытом фоне (чтобы крупные надписи вроде WASTED влезли целиком)
        fx0, fy0, fw, fh = o.get('fitcrop', S.get('fitcrop', [0, 0, 1, 1]))
        f += (f",setpts=(PTS-STARTPTS)/{sp},crop=iw*{fw}:ih*{fh}:iw*{fx0}:ih*{fy0},split[fa{i}][fb{i}];[fa{i}]crop=ih*9/16:ih,scale=1080:1920,boxblur=luma_radius=30:luma_power=2:chroma_radius=15:chroma_power=2[fbg{i}];"
              f"[fb{i}]scale=w='2*trunc(1080*({Z})/2)':h=-2:eval=frame:flags=lanczos,crop=1080:ih:'(iw-1080)*{fx}':0[ffg{i}];[fbg{i}][ffg{i}]overlay=0:'(H-h)/2':eval=frame")
        f += f",setsar=1,fps=30,trim=0:{dd:.3f},setpts=PTS-STARTPTS[s{i}]"; parts.append(f); cuts.append(t0); continue
    f += (f",setpts=(PTS-STARTPTS)/{sp},crop=ih*9/16:ih:'max(0,min(iw-ow,{cx}*iw-ow/2))':0,scale=1080:1920:flags=lanczos,"
          f"scale=w='2*trunc(1080*({Z})/2)':h='2*trunc(1920*({Z})/2)':eval=frame,crop=1080:1920:'(2*trunc(1080*({Z})/2)-1080)*{fx}':'(2*trunc(1920*({Z})/2)-1920)*{fy}',"
          f"setsar=1,fps=30,trim=0:{dd:.3f},setpts=PTS-STARTPTS[s{i}]")
    parts.append(f); cuts.append(t0)
gl = '+'.join(f'between(t,{c:.3f},{c + 0.12:.3f})' for c in cuts[1:]) or '0'
fc = ';'.join(parts) + ';' + ''.join(f'[s{i}]' for i in range(len(shots))) + f"concat=n={len(shots)}:v=1:a=0,rgbashift=rh=-14:bh=14:enable='{gl}',eq=saturation=1.08:contrast=1.04,unsharp=5:5:0.7:5:5:0[v]"
subprocess.run(['ffmpeg','-loglevel','error','-y',*ins,'-filter_complex',fc,'-map','[v]','-c:v','libx264','-preset','veryfast','-crf','12',f'{D}/_main.mp4'], check=True)
# --- 2a) формат-гайд (01.12): чек-лист сверху, цифры пунктов, итоговая карточка
from PIL import Image, ImageDraw
def _font(sz): return ImageFont.truetype(FONT, sz)
def _rr(d, box, r, fill, outline=None, w=0): d.rounded_rectangle(box, r, fill=fill, outline=outline, width=w)
def _check(d, x, y, s, col): d.line([(x, y + s * 0.5), (x + s * 0.38, y + s * 0.88), (x + s, y + s * 0.1)], fill=col, width=max(4, int(s * 0.18)), joint='curve')
HUDS = []  # [(t0, t1, png)]
H = S.get('hud')
if H:
    os.makedirs(f'{D}/_hud', exist_ok=True)
    items, starts = H['items'], H['starts']; n = len(items); end_all = H.get('done_at', S.get('summary', {}).get('at', L))
    f = _font(38); pw = [int(f.getlength(x)) + 56 for x in items]; gap = 16; tw = sum(pw) + gap * (n - 1) + 40 * 0
    def hud_png(state):  # state: индекс активного пункта (-1 — ни одного), всё < state — выполнено; state==n — всё выполнено
        im = Image.new('RGBA', (1080, 200), (0, 0, 0, 0)); d = ImageDraw.Draw(im); x = (1080 - tw) // 2
        for i, (it, w_) in enumerate(zip(items, pw)):
            done = i < state; act = i == state
            if done: _rr(d, (x, 60, x + w_ + 44, 140), 22, (46, 204, 113, 245)); _check(d, x + 16, 82, 34, (12, 40, 20)); tx = x + 60; col = (12, 40, 20)
            elif act: _rr(d, (x, 60, x + w_, 140), 22, (40, 12, 58, 235), (255, 61, 165), 6); tx = x + 28; col = (255, 255, 255)
            else: _rr(d, (x, 60, x + w_, 140), 22, (24, 14, 44, 200), (110, 80, 170), 3); tx = x + 28; col = (200, 190, 225)
            d.text((tx, 100), it, font=f, fill=col, anchor='lm'); x += w_ + gap + (44 if done else 0)
        o = f'{D}/_hud/hud_{state}.png'; im.save(o); return o
    show = H.get('show_at', starts[0])
    seg = [(show, starts[0], hud_png(-1))] + [(starts[i], starts[i + 1] if i + 1 < n else end_all, hud_png(i)) for i in range(n)] + [(end_all, L, hud_png(n))]
    HUDS += [x for x in seg if x[1] > x[0]]
    for i, t0 in enumerate(starts):  # цифра пункта
        im = Image.new('RGBA', (220, 220), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        d.ellipse((10, 10, 210, 210), fill=(255, 61, 165, 255), outline=(255, 255, 255, 255), width=8)
        d.text((110, 116), str(i + 1), font=_font(130), fill=(255, 255, 255), anchor='mm'); o = f'{D}/_hud/num_{i + 1}.png'; im.save(o)
        S.setdefault('emoji', []).append([t0, o, 540, 330, 190, 1.3])
SM = S.get('summary')
if SM:
    os.makedirs(f'{D}/_hud', exist_ok=True)
    lines_ = SM['lines']; f = _font(SM.get('size', 62)); hh = 100 * len(lines_) + 60
    im = Image.new('RGBA', (1000, hh), (0, 0, 0, 0)); d = ImageDraw.Draw(im); _rr(d, (0, 0, 999, hh - 1), 40, (24, 10, 40, 235), (255, 61, 165), 8)
    for k, ln in enumerate(lines_):
        y = 80 + 100 * k; parts = ln.split('|')
        x = (1000 - sum(f.getlength(p_) for p_ in parts)) / 2
        for j, p_ in enumerate(parts):
            d.text((x, y), p_, font=f, fill=(255, 178, 30) if j % 2 else (255, 255, 255), anchor='lm'); x += f.getlength(p_)
    o = f'{D}/_hud/summary.png'; im.save(o)
    S.setdefault('emoji', []).append([SM['at'], o, 540, SM.get('y', 560), 1000, L - SM['at'] + 0.1])
# --- 2b) смайлики по смыслу (правило 26.11): [[секунда, имя, x, y, размер, длительность]] из shorts/emoji/<имя>.png, «выпрыгивают»
EM = S.get('emoji', [])
if EM or HUDS:
    ein = ['-i', f'{D}/_main.mp4']; ef = []; last = '0:v'; k0 = 1
    for j, (a_, b_, png) in enumerate(HUDS):
        ein += ['-loop', '1', '-t', str(b_), '-i', png]
        ef.append(f"[{last}][{k0}:v]overlay=0:{S.get('hud_y', 40)}:enable='between(t,{a_},{b_})'[h{j}]"); last = f'h{j}'; k0 += 1
    for j, e in enumerate(EM):
        t0, name = e[0], e[1]; x = e[2] if len(e) > 2 else 540; y = e[3] if len(e) > 3 else 330
        sz = e[4] if len(e) > 4 else 230; dd = e[5] if len(e) > 5 else 1.6
        ein += ['-loop', '1', '-t', str(dd), '-i', name if name.startswith('/') else os.path.join(ROOT, 'shorts', S.get('emoji_dir', 'emoji_apple'), name + '.png')]
        sc = f"max(2,{sz}*if(lt(t,0.12),t/0.12*1.2,if(lt(t,0.24),1.2-(t-0.12)/0.12*0.2,if(gt(t,{dd - 0.15}),max(0.01,({dd}-t)/0.15),1))))"
        ef.append(f"[{j + k0}:v]format=rgba,scale=w='2*trunc({sc}/2)':h=-1:eval=frame,setpts=PTS-STARTPTS+{t0}/TB[e{j}]")
        ef.append(f"[{last}][e{j}]overlay=x='{x}-w/2':y='{y}-h/2':eval=frame:enable='between(t,{t0},{t0 + dd})'[o{j}]"); last = f'o{j}'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *ein, '-filter_complex', ';'.join(ef), '-map', f'[{last}]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', f'{D}/_main_e.mp4'], check=True)
    os.replace(f'{D}/_main_e.mp4', f'{D}/_main.mp4')
    S.setdefault('sfx', []); S['sfx'] = S['sfx'] + [[e[0], 'pop'] for e in EM if not e[1].endswith('summary.png')]
# --- 3) звук основной части: реплики на местах + звуки (whoosh на резких зумах, hit на ударах)
ain = []; af = []; n = 0
for (t0, mp3, _, _) in lines:
    ain += ['-i', mp3]; af.append(f'[{n}:a]aresample=44100,adelay={int(t0 * 1000)}:all=1[l{n}]'); n += 1
for (t0, kind) in ([] if S.get('no_boom') else [[0.0, 'boom']]) + S.get('sfx', []):
    if kind == 'pop':
        src = 'sine=f=1300:d=0.12,afade=t=out:st=0.02:d=0.1,volume=0.5'
    elif kind == 'boom':
        src = ('aevalsrc=exprs=0.9*sin(2*PI*(40+60*exp(-8*t))*t)*exp(-3*t)+0.25*(random(0)*2-1)*exp(-18*t):d=1.4:s=44100,'
               'lowpass=f=400,volume=2.2')
    elif kind == 'whoosh': src = 'anoisesrc=c=pink:a=0.5:d=0.45,bandpass=f=1800:w=1600,afade=t=in:d=0.25,afade=t=out:st=0.25:d=0.2,volume=0.6'
    else: src = 'sine=f=55:d=0.6,afade=t=out:st=0.05:d=0.55,volume=2.2'
    ain += ['-f', 'lavfi', '-i', src]; af.append(f'[{n}:a]aresample=44100,aformat=channel_layouts=stereo,adelay={int(t0 * 1000)}:all=1[l{n}]'); n += 1
af.append(''.join(f'[l{k}]' for k in range(n)) + f'amix=inputs={n}:normalize=0:duration=longest,apad,atrim=0:{L}[am]')
subprocess.run(['ffmpeg','-loglevel','error','-y',*ain,'-filter_complex',';'.join(af),'-map','[am]','-ac','2','-ar','44100',f'{D}/_main.wav'], check=True)
# --- 4) субтитры по одному слову
NAMES = set(S.get('names', [])); SHOW = S.get('show', {}); words = []
for (t0, _, ws, d) in ([] if S.get('subs') == 'chunks' else lines):
    for j, w in enumerate(ws):
        end = t0 + (ws[j + 1]['t'] if j + 1 < len(ws) else d + 0.15)
        if w['w'].isdigit() and words and words[-1]['txt'] == 'GTA': words[-1]['txt'] += ' ' + w['w']; words[-1]['b'] = end; continue
        txt = SHOW.get(w['w'], w['w'] if (w['w'] in NAMES or w['w'].isascii()) else w['w'].upper())
        words.append({'txt': txt, 'a': t0 + w['t'], 'b': end})
def ts(x): return f'{int(x // 3600)}:{int(x % 3600 // 60):02d}:{max(x, 0) % 60:05.2f}'
if S.get('subs') == 'chunks':  # по 2–3 слова, ключевые слова цветом (формат 01.12)
    import re as _re
    HL = {w.lower() for w in S.get('hl', [])}; ORD = {w.lower() for w in S.get('ord', [])}
    raw = []
    texts = [S['voice_text']] if S.get('voice_text') else [tx for _, tx in S.get('lines_text', [])] or [None] * len(lines)
    for (t0, _, ws, d), tx in zip(lines, texts):
        toks = list(_re.finditer(r"[\w\-]+", tx)) if tx else []
        for j, w in enumerate(ws):
            pa = tx[toks[j].end():toks[j].end() + 2].strip() if tx and j < len(toks) else ''
            raw.append({'w': SHOW.get(w['w'], w['w']), 'a': t0 + w['t'], 'e': t0 + w['e'], 'p': bool(pa) and pa[0] in '.,!?—:…;'})
    chunks, cur = [], []
    for i, r in enumerate(raw):
        cur.append(r); nxt = raw[i + 1] if i + 1 < len(raw) else None
        glue = nxt is not None and ((nxt['w'].isdigit() and r['w'] == 'GTA') or (len(r['w']) <= 2 and not r['p'] and not r['w'].isdigit()))  # предлог не висит в конце
        if not glue and (len(cur) >= 3 or r['p'] or nxt is None or nxt['a'] - r['e'] > 0.35 or (nxt is not None and len(' '.join(x['w'] for x in cur)) + 1 + len(nxt['w']) + (1 + len(raw[i + 2]['w']) if len(nxt['w']) <= 2 and i + 2 < len(raw) else 0) > S.get('chunk_chars', 15))):
            chunks.append(cur); cur = []
    words = []
    for i, c in enumerate(chunks):
        a = c[0]['a']; b = chunks[i + 1][0]['a'] if i + 1 < len(chunks) else c[-1]['e'] + 0.4
        b = min(b, c[-1]['e'] + 0.45)
        parts = []
        for r in c:
            t_ = r['w'] if (r['w'] in NAMES or r['w'].isascii()) else r['w'].upper(); key = r['w'].lower()
            col = '&H00A53DFF' if key in HL else ('&H001EB2FF' if key in ORD else None)
            parts.append((t_, col))
        plain = ' '.join(t_ for t_, _ in parts)
        styled = ' '.join(f'{{\\c{c_}}}{t_}{{\\c&H00FFFFFF&}}' if c_ else t_ for t_, c_ in parts)
        words.append({'txt': plain, 'styled': styled, 'a': a, 'b': b})
ev = []
for w in words:
    a, b = w['a'], w['b']
    if a < TA < b: b = TA
    sh = BD if a >= TA else 0; fs = S.get('sub_size', 160)
    while ImageFont.truetype(FONT, fs).getlength(w['txt']) > 1000: fs -= 4
    ev.append(f"Dialogue: 0,{ts(a + sh)},{ts(b + sh)},S,,0,0,0,,{{\\pos(540,{S.get('sub_y', 1400)})\\fs{fs}}}{w.get('styled', w['txt'])}")
open(f'{D}/_subs.ass', 'w').write("""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: S,Montserrat Black SC,160,&H00FFFFFF,&H00FFFFFF,&H00000000,&H90000000,0,0,0,0,100,100,1,0,1,7,5,5,40,40,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + '\n'.join(ev) + '\n')
# --- 5) пауза под рекламу и финал
BW = S.get('banner_w', 1060); crop = S.get('banner_crop', 'iw:ih:0:0'); KEY = S.get('banner_key', '0x00FC00:0.12:0.04')
fc = (f"[0:v]trim=0:{TA:.3f},setpts=PTS-STARTPTS[a];[0:v]trim={TA:.3f},setpts=PTS-STARTPTS[b];"
      f"[0:v]trim={TA - 0.04:.3f}:{TA:.3f},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration={BD:.3f},trim=0:{BD:.3f}[f];"
      f"[2:v]fps=30,chromakey={KEY},despill=type=green,crop={crop},scale={BW}:-2,format=yuva420p[k];"
      f"[f][k]overlay=(W-w)/2:(H-h)/2[fa];[a][fa][b]concat=n=3:v=0+1:a=0,ass={D}/_subs.ass:fontsdir={ROOT}/shorts/fonts[v];"
      f"[1:a]atrim=0:{TA:.3f},asetpts=PTS-STARTPTS[va];[1:a]atrim={TA:.3f},asetpts=PTS-STARTPTS[vb];"
      f"[2:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:{BD:.3f},volume={S.get('banner_gain', 2.0)}[ba];"
      f"[va][ba][vb]concat=n=3:v=0:a=1,apad,atrim=0:{L + BD:.3f},loudnorm=I=-14:TP=-1.5:LRA=7[au]").replace('v=0+1', 'v=1')
out = f"{D}/{S['out']}"
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'{D}/_main.mp4','-i',f'{D}/_main.wav','-i',BANNER,'-filter_complex',fc,
                '-map','[v]','-map','[au]','-c:v','libx264','-preset','slow','-crf','16','-pix_fmt','yuv420p','-r','30',
                '-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart',out], check=True)
print('OK', out, f'len {L + BD:.1f}s')
