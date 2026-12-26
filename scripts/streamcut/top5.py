#!/usr/bin/env python3
# Рубрика «ТОП-5 СМЕШНЫХ МОМЕНТОВ» (отсчёт 5→1). python3 top5.py top.json  → исходник одним файлом, шапки со списком и spec.json для make_nz.py
# top.json: name (род. падеж), items [{title, n, clips [[файл, нач, кон, crop?]], subs [[текст, цвет, сек_в_файле]]}] по порядку 5…1, spec {…}, tmp (папка исходника)
import sys, os, json, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter
T = json.load(open(sys.argv[1])); D = os.path.dirname(os.path.abspath(sys.argv[1])); ROOT = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../..')
F = lambda s: ImageFont.truetype(f'{ROOT}/shorts/fonts/Oswald.ttf', s)
def font(s):
    f = F(s)
    try: f.set_variation_by_axes([700])
    except Exception: pass
    return f
W, HP = 1440, T.get('head', 900); CY, GR, WH, DIM = (70, 226, 235), (70, 225, 110), (255, 255, 255), (110, 118, 130); L5 = T['items']
def panel(k):  # k — какой по счёту момент идёт; пройденные зелёные с галочкой, текущий горит, будущие закрыты
    im = Image.new('RGB', (W, HP)); gl = Image.new('RGB', (W, HP)); d, g = ImageDraw.Draw(im), ImageDraw.Draw(gl)
    def text(x, y, t, s, c, glow=1, anchor='lm'): d.text((x, y), t, font=font(s), fill=c, anchor=anchor); glow and g.text((x, y), t, font=font(s), fill=c, anchor=anchor)
    text(W // 2, 215, 'САМЫЕ СМЕШНЫЕ', 104, WH, 0, 'mm'); a, b = 'МОМЕНТЫ ', T['name']; f = font(104); w = f.getlength(a + b); x = W / 2 - w / 2
    text(x, 335, a, 104, WH, 0); text(x + f.getlength(a), 335, b, 104, CY)
    for r in range(5):  # строки 1…5 сверху вниз
        i = 4 - r; y = 452 + r * 88; it = L5[i]; c = GR if i < k else CY if i == k else DIM
        if i == k: d.rounded_rectangle((250, y - 41, W - 250, y + 41), 22, fill=(10, 44, 52), outline=CY, width=3)
        text(300, y, f'{r + 1}', 62, c, i == k); t = it['title'] if i <= k else '???'; text(375, y, t, 56 if i == k else 52, WH if i <= k else DIM, 0)
        if i < k: X = W - 310; d.line([(X - 20, y), (X - 5, y + 16), (X + 24, y - 18)], fill=GR, width=10, joint='curve')
    b = gl.filter(ImageFilter.GaussianBlur(14)); from PIL import ImageChops; return ImageChops.add(im, b)
os.makedirs(T['tmp'], exist_ok=True); parts, subs, at, lst, shots, soft, path = [], [], [], [], [], [], []; t = 0; cn = 0
for k, it in enumerate(L5):
    at.append(round(t, 4)); panel(k).save(f'{D}/panel{k}.png')
    for j, c in enumerate(it['clips']):
        f, a, b = c[:3]; n = round((b - a) * 60); o = f"{T['tmp']}/p{cn}.mkv"; vf = (f'crop={c[3]},scale=1920:1080:flags=lanczos,' if len(c) > 3 else '') + 'fps=60'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-i', f, '-vf', vf, '-frames:v', str(n), '-af', f'atrim=0:{n / 60},apad=whole_dur={n / 60}', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-g', '30', '-c:a', 'pcm_s16le', '-ar', '48000', '-ac', '2', o], check=True)
        lst.append(o); parts.append([round(t, 4), round(t + n / 60, 4)])
        subs += [[s[0], s[1], round(t + s[2] - a, 3)] for s in it['subs'] if a <= s[2] < b and (len(s) < 4 or s[3] == j)]
        path += [[round(t + q[0] - a, 3), q[1], q[2]] for q in it.get('path', []) if a <= q[0] <= b]; t += n / 60; cn += 1
open(f"{T['tmp']}/l.txt", 'w').write(''.join(f"file '{x}'\n" for x in lst)); src = f"{T['tmp']}/src.mkv"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f"{T['tmp']}/l.txt", '-c', 'copy', src], check=True)
rel = os.path.relpath(D, ROOT); S = {'fps': 60, 'look': 'meet', 'meet': {'tone': 'blue'}, 'z0': 1.0, 'intro': 1.15, 'eye': .4, 'dust': 5, 'cap': 100, 'vig': .62, 'creep': .008, 'pic_h': 1300, 'pic_y': HP, 'sub_y': HP + 1300 - 190, 'xmin': 16,
     'safe': 0, 'src': src, 'parts': parts, 'subs': subs, 'melody': {'file': 'mixkit_trap.mp3', 'from': max(0, 12.9 - at[1]), 'db': [-21, -14]}, 'panels': [f'{rel}/panel{k}.png' for k in range(5)], 'panels_at': at, 'out': f'{rel}/{os.path.basename(D)}.mp4', **T.get('spec', {})}
if path: S['path'] = path
json.dump(S, open(f'{D}/spec.json', 'w'), ensure_ascii=False); print('длина', round(t, 2), 'моменты с', at)
