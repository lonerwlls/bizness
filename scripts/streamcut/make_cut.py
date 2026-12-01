# Нарезка стримера 9:16: сверху вебка, снизу игра, субтитры по 2–3 слова, пауза с баннером посередине.
# python3 make_cut.py <spec.json>
# spec: {"src": "кусок эфира 1080p.mp4", "a": нач, "b": кон (сек в src), "ad_at": сек от начала нарезки (между фразами),
#        "out": "путь.mp4", "cx": центр игры по ширине (0..1), "cam": [x,y,w,h] вебки в src (px),
#        "fix": {"слово_whisper": "как_писать"}, "hl": [слова розовым], "no_subs_until": сек}
import sys, os, json, re, subprocess
import numpy as np
from PIL import ImageFont
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
S = json.load(open(sys.argv[1])); D = os.path.dirname(os.path.abspath(sys.argv[1]))
src, A, B = S['src'], S['a'], S['b']; L = B - A; TA = S['ad_at']
BANNER = S.get('banner', f'{ROOT}/shorts/ads/banner3_rubup.mp4')
FONT = f'{ROOT}/shorts/fonts/MontserratBlackSC.ttf'
def dur(f): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
BD = dur(BANNER)
assert L + BD <= 40.05, f'длина {L + BD:.1f} > 40 с'
OW = S.get('out_w', 1440); OH = OW * 16 // 9  # 1440×2560: YouTube сжимает такие ролики бережнее, чем 1080p
TOP = int(round(OH * S.get('top_frac', 0.35) / 2) * 2); BOT = OH - TOP
TOPS = TOP * 1080 // OW  # граница в координатах субтитров (1080×1920)
cx, cy, cw, ch = S.get('cam', [1398, 680, 378, 236]); cw -= cw % 2; ch -= ch % 2
gh = 1080; gw = int(round(gh * OW / BOT / 2) * 2); gx = int(min(max(S.get('cx', 0.43) * 1920 - gw / 2, 0), 1920 - gw))
gx0, gy0 = S.get('game_xy', [gx, 0])

# --- 1) субтитры: whisper по словам
tmpw = f'{D}/_a.wav'
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', str(A), '-t', str(L), '-i', src, '-vn', '-ac', '1', '-ar', '16000', tmpw], check=True)
words_json = f'{D}/_words.json'
if not os.path.exists(words_json) or S.get('retranscribe'):
    from faster_whisper import WhisperModel
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', tmpw, '-f', 'f32le', '-'], capture_output=True).stdout
    m = WhisperModel(S.get('model', 'medium'), device='cpu', compute_type='int8', cpu_threads=4)
    segs, _ = m.transcribe(np.frombuffer(raw, np.float32), language='ru', word_timestamps=True, beam_size=5, vad_filter=False, condition_on_previous_text=False)
    ws = [{'w': w.word.strip(), 't': round(w.start, 2), 'e': round(w.end, 2)} for s in segs for w in (s.words or []) if re.search(r'\w', w.word)]
    json.dump(ws, open(words_json, 'w'), ensure_ascii=False, indent=0)
ws = json.load(open(words_json))
if os.environ.get('ONLY_WORDS'): print(' '.join(f"{x['w']}@{x['t']}" for x in ws)); sys.exit(0)
if S.get('text'):  # проверенный вручную текст речи → выравниваем по таймингам whisper (неузнанные слова — между соседями)
    import difflib
    def nrm(x): return re.sub(r'[^\w]', '', x.lower()).replace('ё', 'е').replace('блядь', 'блять')
    tw = S['text'].split(); T = [None] * len(tw)
    for a_, b_, n_ in difflib.SequenceMatcher(None, [nrm(x) for x in tw], [nrm(x['w']) for x in ws], autojunk=False).get_matching_blocks():
        for k in range(n_): T[a_ + k] = (ws[b_ + k]['t'], ws[b_ + k]['e'])
    for k_, v_ in S.get('anchors', {}).items(): T[int(k_)] = (v_, v_ + 0.3)
    known = [k for k, t in enumerate(T) if t]
    for k in range(len(tw)):
        if T[k]: continue
        p_ = max([j for j in known if j < k], default=None); n_ = min([j for j in known if j > k], default=None)
        a_ = T[p_][1] if p_ is not None else 0.0; b_ = T[n_][0] if n_ is not None else L
        cnt = (n_ if n_ is not None else len(tw)) - (p_ if p_ is not None else -1) - 1; pos = k - (p_ if p_ is not None else -1) - 1
        st = (b_ - a_) / max(cnt, 1); T[k] = (a_ + st * pos, a_ + st * (pos + 1))
    print('matched', len(known), '/', len(tw))
    ws = [{'w': w, 't': t[0], 'e': t[1]} for w, t in zip(tw, T)]
FIX = S.get('fix', {}); HL = {x.lower() for x in S.get('hl', [])}
MAT = re.compile(r'(бля|блд|хуй|хуе|хуя|хуё|хер|пизд|пезд|еба|ебу|ебл|ёба|ёбн|ебн|уеб|уёб|въеб|заеб|выеб|отъеб|наеб|муда|залуп|шлюх|сучар|долбо)', re.I)
def censor(w):  # мат в субтитрах — первая буква и звёздочки (звук не трогаем)
    core = re.sub(r'[^\w-]', '', w)
    if not S.get('censor', True) or not MAT.search(core.lower()): return w
    return w.replace(core, core[0] + '*' * (len(core) - 2) + core[-1] if len(core) > 2 else core[0] + '*')
chunks, cur = [], []
for i, w in enumerate(ws):
    w = dict(w); w['w'] = censor(FIX.get(f'#{i}', FIX.get(w['w'], w['w'])))  # '#N' — правка N-го слова
    if not w['w']: continue
    cur.append(w); nxt = ws[i + 1] if i + 1 < len(ws) else None
    txt = ' '.join(x['w'] for x in cur)
    if nxt is None or len(cur) >= 3 or (re.search(r'[.!?…]$', w['w']) or (len(cur) >= 2 and w['w'].endswith(','))) or nxt['t'] - w['e'] > 0.4 or len(txt) + 1 + len(nxt['w']) > 16:
        chunks.append(cur); cur = []
def ts(t): return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"
ev = []
for i, c in enumerate(chunks):
    a = c[0]['t']; b = min(c[-1]['e'] + 0.35, chunks[i + 1][0]['t'] if i + 1 < len(chunks) else L)
    if a < S.get('no_subs_until', 0): continue
    if a < TA < b: b = TA
    sh = BD if a >= TA else 0
    parts = []
    for x in c:
        t_ = re.sub(r'[.,!?…:;]+$', '', x['w']).upper()
        parts.append(f'{{\\c&H00A53DFF&}}{t_}{{\\c&H00FFFFFF&}}' if re.sub(r'\W', '', x['w']).lower() in HL else t_)
    plain = ' '.join(re.sub(r'[.,!?…:;]+$', '', x['w']).upper() for x in c)
    fs = S.get('sub_size', 92)
    while ImageFont.truetype(FONT, fs).getlength(plain) > 1000: fs -= 4
    ev.append(f"Dialogue: 0,{ts(a + sh)},{ts(b + sh)},S,,0,0,0,,{{\\pos(540,{TOPS + 16})\\fs{fs}}}{' '.join(parts)}")
open(f'{D}/_subs.ass', 'w').write(f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: S,Montserrat Black SC,92,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,7,3,5,20,20,20,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + '\n'.join(ev) + '\n')

# --- 2) основной кадр (вебка сверху, игра снизу) с исходным звуком; промежуточный файл без потерь
cam_in = ['-ss', str(A), '-t', str(L), '-i', src]; cam_f = f"[0:v]crop={cw}:{ch}:{cx}:{cy},scale={OW}:{TOP}:flags=lanczos,unsharp=5:5:0.8[cam]"
if S.get('esrgan', True):  # вебка маленькая — увеличиваем нейросетью (Real-ESRGAN), а не простым растягиванием
    up = f'{D}/_cam_up.mkv'
    if not os.path.exists(up) or S.get('redo_cam'):
        subprocess.run(['python3', f'{ROOT}/scripts/streamcut/upscale.py', src, str(A), str(L), str(cx), str(cy), str(cw), str(ch), up], check=True)
    cam_in = ['-i', up]; cam_f = f"[1:v]scale={OW}:{TOP}:flags=lanczos,setsar=1[cam]"
blur = ''.join(f";[g]split[g1][g2];[g2]crop={w}:{h}:{x}:{y},boxblur=20:3[gb];[g1][gb]overlay={x}:{y}[g]" for x, y, w, h in S.get('blur_game', []))
fc = (f"{cam_f};[0:v]fps=30,crop={gw}:{gh}:{gx0}:{gy0}[g]{blur};[g]scale={OW}:{BOT}:flags=lanczos,unsharp=5:5:0.35,setsar=1[game];"
      f"[cam][game]vstack,format=yuv444p[v]")
main = f'{D}/_main.mkv'
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', str(A), '-t', str(L), '-i', src] + (cam_in if S.get('esrgan', True) else []) +
               ['-filter_complex', fc.replace('[0:v]crop', '[0:v]crop') if S.get('esrgan', True) else fc.replace('[0:v]crop', '[0:v]split[c0][g0];[c0]crop', 1).replace('[0:v]fps=30,crop', '[g0]fps=30,crop'),
                '-map', '[v]', '-map', '0:a', '-c:v', 'libx264', '-qp', '0', '-preset', 'ultrafast', '-c:a', 'pcm_s16le', main], check=True)

# --- 3) пауза + баннер, субтитры, громкость
out = S['out']; BW = S.get('banner_w', OW * 1060 // 1080)
fc = (f"[0:v]trim=0:{TA:.3f},setpts=PTS-STARTPTS[a];[0:v]trim={TA:.3f},setpts=PTS-STARTPTS[b];"
      f"[0:v]trim={max(TA - 0.05, 0):.3f}:{TA:.3f},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration={BD:.3f},trim=0:{BD:.3f},eq=brightness=-0.12[fr];"
      f"[1:v]fps=30,scale={BW}:-2:flags=lanczos,format=rgba,setpts=PTS-STARTPTS[bn];[fr][bn]overlay=(W-w)/2:(H-h)/2:shortest=1[ad];"
      f"[a][ad][b]concat=n=3:v=1:a=0,subtitles={D}/_subs.ass:fontsdir={ROOT}/shorts/fonts[v];"
      f"[0:a]atrim=0:{TA:.3f},asetpts=PTS-STARTPTS[xa];[0:a]atrim={TA:.3f},asetpts=PTS-STARTPTS[xb];"
      f"[1:a]aresample=48000,aformat=channel_layouts=stereo,apad,atrim=0:{BD:.3f},volume={S.get('banner_gain', 1.0)}[ba];"
      f"[xa]aresample=48000,aformat=channel_layouts=stereo[xa2];[xb]aresample=48000,aformat=channel_layouts=stereo[xb2];"
      f"[xa2][ba][xb2]concat=n=3:v=0:a=1,loudnorm=I=-14:TP=-1.5:LRA=11[aout]")
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', main, '-i', BANNER, '-filter_complex', fc, '-map', '[v]', '-map', '[aout]',
                '-c:v', 'libx264', '-crf', str(S.get('crf', 15)), '-preset', 'slow', '-tune', 'film', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out], check=True)
os.remove(main)  # промежуточный файл без потерь весит ~0.5 ГБ
print('OK', out, f'len {dur(out):.1f}s')
