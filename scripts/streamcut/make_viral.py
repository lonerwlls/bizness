# Вирусная нарезка стримера 9:16 (формат 07.12): один момент 12–30 с, блок с картинкой по центру, ник сверху,
# неоновые разноцветные субтитры (шрифт Uncage), цветокор, лёгкий наезд, пыль/глитч, вспышки на склейках,
# голос 60–80% + музыка 10–20% с дропом на панчлайне, приглушение музыки под речь. Без баннеров и смайликов.
# python3 make_viral.py <spec.json>
# spec: {"src": файл, "parts": [[нач, кон], ...] (куски исходника по порядку — можно переставлять фразы),
#        "crop": [x,y,w,h] что показывать из исходника, "layout": "block"|"full", "label": ["Kick:", "subo8686"],
#        "music": "toma_cavucada.mp3", "punch": сек в готовом ролике (туда ставится дроп), "grade": "pink|cold|warm|teal|mono",
#        "frame": null|"white"|"black"|"#ff2bd6", "fix": {...}, "hl": [...], "voice_gain": 0.75, "music_gain": 0.15, "seed": 1,
#        "zoom": [1.0, 1.07], "esrgan": false, "out": путь}
import sys, os, json, re, subprocess, random
import numpy as np
from PIL import ImageFont
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
S = json.load(open(sys.argv[1])); D = os.path.dirname(os.path.abspath(sys.argv[1]))
rnd = random.Random(S.get('seed', 1))
src = S['src']; parts = S['parts']; L = sum(b - a for a, b in parts)
OW, OH = S.get('out_w', 1440), S.get('out_w', 1440) * 16 // 9
FONT = f'{ROOT}/shorts/fonts/Uncage.ttf'; FONTS_DIR = f'{ROOT}/shorts/fonts'
def run(a): subprocess.run(a, check=True)
def dur(f): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))

# --- 1) склейка кусков исходника (без потерь), список стыков
cx, cy, cw, ch = S['crop']; cw -= cw % 2; ch -= ch % 2
seg = f'{D}/_src.mkv'; cuts = []; t = 0
inp = []; fc = []
for i, (a, b) in enumerate(parts):
    inp += ['-ss', str(a), '-t', str(b - a), '-i', src]
    fc.append(f'[{i}:v]fps=30,crop={cw}:{ch}:{cx}:{cy},setsar=1,setpts=PTS-STARTPTS[v{i}];[{i}:a]aresample=48000,aformat=channel_layouts=stereo,asetpts=PTS-STARTPTS[a{i}]')
    if i: cuts.append(round(t, 3))
    t += b - a
fc.append(''.join(f'[v{i}][a{i}]' for i in range(len(parts))) + f'concat=n={len(parts)}:v=1:a=1[v][a]')
run(['ffmpeg', '-loglevel', 'error', '-y'] + inp + ['-filter_complex', ';'.join(fc), '-map', '[v]', '-map', '[a]',
     '-c:v', 'libx264', '-qp', '0', '-preset', 'ultrafast', '-c:a', 'pcm_s16le', seg])

# --- 2) субтитры: whisper по словам на склеенном звуке
wj = f'{D}/_words.json'
if not os.path.exists(wj):
    from faster_whisper import WhisperModel
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', seg, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout
    m = WhisperModel(S.get('model', 'medium'), device='cpu', compute_type='int8', cpu_threads=4)
    sg, _ = m.transcribe(np.frombuffer(raw, np.float32), language='ru', word_timestamps=True, beam_size=5, condition_on_previous_text=False)
    json.dump([{'w': w.word.strip(), 't': round(w.start, 2), 'e': round(w.end, 2)} for s in sg for w in (s.words or []) if re.search(r'\w', w.word)],
              open(wj, 'w'), ensure_ascii=False, indent=0)
ws = json.load(open(wj))
if os.environ.get('ONLY_WORDS'):
    print(' | '.join(f"{i}:{x['w']}@{x['t']}" for i, x in enumerate(ws))); sys.exit(0)
FIX = S.get('fix', {}); HL = {x.lower() for x in S.get('hl', [])}
MAT = re.compile(r'(бля|блд|хуй|хуе|хуя|хуё|пизд|пезд|еба|ебу|ебл|ёба|ёбн|ебн|уеб|уёб|въеб|заеб|выеб|отъеб|наеб|муда|залуп|шлюх|сучар|долбо)', re.I)
def censor(w):
    core = re.sub(r'[^\w-]', '', w)
    if not S.get('censor', True) or not core or not MAT.search(core.lower()): return w
    return w.replace(core, core[0] + '*' * (len(core) - 2) + core[-1] if len(core) > 2 else core[0] + '*')
words = []
for i, w in enumerate(ws):
    t_ = FIX.get(f'#{i}', FIX.get(w['w'], w['w']))
    if t_: words.append({**w, 'w': censor(t_)})
chunks, cur = [], []
for i, w in enumerate(words):
    cur.append(w); nx = words[i + 1] if i + 1 < len(words) else None
    txt = ' '.join(x['w'] for x in cur)
    if nx is None or len(cur) >= S.get('max_words', 3) or re.search(r'[.!?…]$', w['w']) or nx['t'] - w['e'] > 0.45 or len(txt) + 1 + len(nx['w']) > 18:
        chunks.append(cur); cur = []
PAL = S.get('palette') or rnd.choice([['&H00FFFFFF', '&H00FFE14D', '&H003DFF6B'], ['&H00FFFFFF', '&H00F75CFF', '&H00FFD23D'],
                                      ['&H00FFFFFF', '&H004DF2FF', '&H004D6BFF'], ['&H00FFFFFF', '&H0045FFB4', '&H00FF8A3D']])
BLOCK_W, BLOCK_H = OW, (OW * 5 // 4 if S.get('layout', 'block') == 'block' else OH)
BY = (OH - BLOCK_H) // 2  # верх блока
SUBY = int((BY + BLOCK_H * 0.80) * 1920 / OH)  # нижняя треть блока, в координатах 1080×1920
def ts(x): return f'{int(x // 3600)}:{int(x % 3600 // 60):02d}:{x % 60:05.2f}'
ev = []
for k, c in enumerate(chunks):
    a = c[0]['t']; b = min(c[-1]['e'] + 0.3, chunks[k + 1][0]['t'] if k + 1 < len(chunks) else L)
    glow, text = [], []
    for j, x in enumerate(c):
        wd = re.sub(r'[.,!?…:;]+$', '', x['w']).upper(); key = re.sub(r'\W', '', x['w']).lower()
        col = '&H00A53DFF' if key in HL else PAL[(k + j) % len(PAL)]
        glow.append(f'{{\\c{col}&\\3c{col}&}}{wd}'); text.append(f'{{\\c{col}&}}{wd}')
    plain = ' '.join(re.sub(r'[.,!?…:;]+$', '', x['w']).upper() for x in c)
    fs = S.get('sub_size', 78)
    while ImageFont.truetype(FONT, fs).getlength(plain) * 1.18 > 980: fs -= 3
    pop = f'\\fscx80\\fscy80\\t(0,90,\\fscx100\\fscy100)'
    # слой свечения (размытый контур цвета слова) + чёткий слой сверху
    ev.append(f"Dialogue: 0,{ts(a)},{ts(b)},G,,0,0,0,,{{\\pos(540,{SUBY})\\fs{fs}\\blur9\\bord9{pop}}}{' '.join(glow)}")
    ev.append(f"Dialogue: 1,{ts(a)},{ts(b)},T,,0,0,0,,{{\\pos(540,{SUBY})\\fs{fs}{pop}}}{' '.join(text)}")
lab = S.get('label')
if lab:
    ly = max(60, int(BY * 1920 / OH) - 70) if S.get('layout', 'block') == 'block' else 120
    ev.append(f"Dialogue: 2,{ts(0)},{ts(L)},N,,0,0,0,,{{\\pos(540,{ly})}}{{\\c&H0035F51A&}}{lab[0]} {{\\c&H00FFFFFF&}}{lab[1]}")
open(f'{D}/_subs.ass', 'w').write(f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: G,UNCAGE,78,&H00FFFFFF,&H00FFFFFF,&H00FFFFFF,&H00000000,0,0,0,0,100,100,6,0,1,9,0,5,20,20,20,1
Style: T,UNCAGE,78,&H00FFFFFF,&H00FFFFFF,&H00101010,&H80000000,0,0,0,0,100,100,6,0,1,3,2,5,20,20,20,1
Style: N,UNCAGE,64,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,0,0,0,0,100,100,2,0,1,5,3,5,20,20,20,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + '\n'.join(ev) + '\n')

# --- 3) картинка: блок + фон, цветокор, наезд, пыль/зерно, глитч и вспышки на стыках, рамка
GR = {'pink': 'colorbalance=rs=.06:bs=.08:rm=.04:bm=.05,eq=contrast=1.08:saturation=1.18:gamma=0.98',
      'cold': 'colorbalance=bs=.08:bm=.05:rs=-.03,eq=contrast=1.1:saturation=1.05',
      'warm': 'colorbalance=rs=.07:gs=.02:bs=-.05:rm=.04,eq=contrast=1.07:saturation=1.15',
      'teal': 'colorbalance=rs=-.05:bs=.06:rh=.06:gh=.02,eq=contrast=1.12:saturation=1.1',
      'mono': 'eq=contrast=1.15:saturation=0.55:brightness=-0.01'}
grade = GR[S.get('grade') or rnd.choice(list(GR))]
z0, z1 = S.get('zoom') or rnd.choice([[1.0, 1.07], [1.07, 1.0], [1.02, 1.08]])
Z = f'({z0}+({z1}-{z0})*t/{L:.3f})'
flash = '+'.join(f'between(t,{c - 0.02:.2f},{c + 0.12:.2f})' for c in [0.0] + cuts) or '0'
glitch = '+'.join(f'between(t,{c:.2f},{c + 0.18:.2f})' for c in [0.0] + cuts + [p for p in [S.get('punch')] if p])
up = ''
if S.get('esrgan'):
    upf = f'{D}/_up.mkv'
    if not os.path.exists(upf):
        run(['python3', f'{ROOT}/scripts/streamcut/upscale.py', seg, '0', str(L), '0', '0', str(cw), str(ch), upf])
    srcv = ['-i', upf]
else: srcv = ['-i', seg]
bw, bh = BLOCK_W, BLOCK_H
fr = S.get('frame'); fcol = {'white': 'white', 'black': 'black'}.get(fr, (fr or '').replace('#', '0x'))
vf = (f"[0:v]split[m][bgs];"
      f"[bgs]scale={OW}:{OH}:force_original_aspect_ratio=increase,crop={OW}:{OH},boxblur=40:3,eq=brightness=-0.32:saturation=0.8[bg];"
      f"[m]scale={bw}*{Z}:{bh}*{Z}:eval=frame:flags=lanczos:force_original_aspect_ratio=increase,crop={bw}:{bh},setsar=1,{grade},"
      f"unsharp=5:5:0.5,noise=alls=4:allf=t,vignette=PI/5,"
      f"rgbashift=rh=-8:bh=8:enable='{glitch}',drawbox=x=0:y=0:w=iw:h=ih:color=white@0.7:t=fill:enable='{flash}'[blk];"
      f"[bg][blk]overlay=0:{BY}" + (f",drawbox=x=18:y={BY - 18}:w={OW - 36}:h={bh + 36}:color={fcol}:t=14" if fr else '') +
      f",subtitles={D}/_subs.ass:fontsdir={FONTS_DIR},format=yuv420p[v]")
# пыль: редкие светлые точки поверх (своя, сгенерированная), только если включено
if S.get('dust', False):  # точечная «пыль» — сильно раздувает файл, по умолчанию выключена
    vf = vf.replace('noise=alls=4:allf=t', 'noise=alls=4:allf=t,geq=lum=\'if(lt(random(1),0.00004),235,lum(X,Y))\':cb=\'cb(X,Y)\':cr=\'cr(X,Y)\'')
# --- 4) звук: голос (чистка, компрессия) + музыка с дропом на панчлайне, приглушение под речь
mus = S.get('music')
af = [f"[0:a]highpass=f=80,afftdn=nf=-25,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,volume={S.get('voice_gain', 0.75)},asplit[vo][key]"]
ins = srcv
if mus:
    mp = f'{ROOT}/shorts/music/{mus}'; mm = json.load(open(f'{ROOT}/shorts/music/map.json')).get(mus, {})
    drops = mm.get('drops', [0]); punch = S.get('punch', L * 0.5)
    drop = S.get('drop') or min(drops, key=lambda d: abs(d - punch) if d >= punch else 1e9)
    off = max(0.0, drop - punch)  # с какой секунды трека начинать, чтобы дроп пришёлся на панчлайн
    ins = srcv + ['-ss', f'{off:.2f}', '-i', mp]
    mg = S.get('music_gain', 0.15)
    af.append(f"[1:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{L:.3f},asetpts=PTS-STARTPTS,"
              f"volume='{mg}*(1+0.6*gte(t,{punch:.2f}))':eval=frame,afade=t=in:d=0.4,afade=t=out:st={max(L - 1.2, 0):.2f}:d=1.2[mu]")
    af.append("[mu][key]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[mud]")
    af.append("[vo][mud]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9[aout]")
else:
    af.append("[vo]loudnorm=I=-14:TP=-1.5:LRA=9[aout]"); af[0] = af[0].replace(',asplit[vo][key]', '[vo]')
run(['ffmpeg', '-loglevel', 'error', '-y'] + ins + ['-filter_complex', vf + ';' + ';'.join(af), '-map', '[v]', '-map', '[aout]',
     '-c:v', 'libx264', '-crf', str(S.get('crf', 17)), '-maxrate', '14M', '-bufsize', '28M', '-preset', 'slow', '-tune', 'film', '-pix_fmt', 'yuv420p', '-r', '30',
     '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', f'{L:.3f}', S['out']])
os.remove(seg)
print('OK', S['out'], f'{dur(S["out"]):.1f}s')
