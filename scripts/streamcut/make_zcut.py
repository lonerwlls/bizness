# Полная нарезка в утверждённом стиле (08.12): кадр 1:1 без растягивания (окно 1080×1080 из трансляции),
# камера плавно за головой, эффекты из примеров (засвет / цветной блик / рывок / наезд / пыль),
# цветокор 2 «ночной» + свечение + блики + зерно, неоновые субтитры (трубка) с анимацией на уровне подбородка,
# голос главный, музыка тихо под речью с дропом на панчлайне. Чёрные поля сверху/снизу, итог 1440×2560.
# python3 make_zcut.py <spec.json>
# spec (+ "aspect": "4:5"/"3:4"/"16:9"/"9:16" — форма окна): {"src": файл, "parts": [[a,b],...] (секунды в src), "trans": {"1": "whip"|"burn"|"flash", ...} (номер склейки → эффект),
#        "punch": [[t_out, z], ...] (резкий наезд с момента t_out), "dust": 0.6, "chunks": [{"lines": [[[текст, цвет, t_src], ...], ...]}, ...],
#        "music": "funk_infernal.m4a", "punch_t": сек в ролике (дроп), "out": путь, "sub_dy": сдвиг субтитров}
import sys, os, json, subprocess, numpy as np, cv2
sys.path.insert(0, os.path.dirname(__file__))
import face_track as F, fx
from sub_anim import make_frames


RESUME = '--resume' in sys.argv  # 22.12: сборка упала после нейросети — продолжить с готовых кадров (.frames.raw + .frames.json)
class DiskFrames:
    """18.12: кадры храним на диске (memmap), а не в памяти — длинные 9:16 60 к/с ролики не влезали в 15 ГБ."""
    def __init__(s, path):
        s.path, s.n, s.shape, s.mm = path, 0, None, None
        if not RESUME: open(path, 'wb').close()
    def __len__(s): return s.n
    def __iadd__(s, frames):
        with open(s.path, 'ab') as f:
            for fr in frames:
                if s.shape is None: s.shape = fr.shape
                f.write(np.ascontiguousarray(fr, np.uint8).tobytes()); s.n += 1
        s.mm = None; return s
    def _m(s):
        if s.mm is None: s.mm = np.memmap(s.path, np.uint8, 'r+', shape=(s.n,) + s.shape)
        return s.mm
    def __getitem__(s, i): return np.array(s._m()[i])
    def __setitem__(s, i, v): s._m()[i] = v
    def __iter__(s):
        for i in range(s.n): yield s[i]
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
S = json.load(open(sys.argv[1])); D = os.path.dirname(os.path.abspath(sys.argv[1]))
src, parts = S['src'], S['parts']; FPS = S.get('fps', 60)  # 14.12: 60 к/с (пользователь: на 30 подлагивает; трансляции 60 к/с)
M = FPS / 30  # во сколько раз кадров больше, чем при 30 к/с (для эффектов, рассчитанных в кадрах)
def stretch(v):  # кривую эффекта по кадрам 30 к/с растянуть на FPS
    n = max(1, int(round(len(v) * M))); return list(np.interp(np.linspace(0, len(v) - 1, n), np.arange(len(v)), v))
CAM = S.get('cam')  # [x,y,w,h] — маленькая вебка: берём окно целиком, по ширине 1080 (без слежения)
def speech_end(src, b, lim=1.2):
    """Где на самом деле заканчивается фраза после b: громкость падает и держится низкой ≥0,18 с. Возвращает секунду в src."""
    sr = 16000
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(max(0, b - 1.0)), '-t', str(1.0 + lim), '-i', src, '-ac', '1', '-ar', str(sr),
                          '-f', 's16le', '-'], capture_output=True).stdout
    x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    hop = sr // 50; e = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2) + 1e-9) for i in range(0, len(x) - hop, hop)])
    if len(e) < 60: return b
    ref = np.percentile(e[:50], 90); thr = max(ref * 0.18, 0.004)  # 18% от уровня речи перед концом куска
    k0 = 50; quiet = 0
    for k in range(k0, len(e)):
        quiet = quiet + 1 if e[k] < thr else 0
        if quiet >= 9: return b + (k - 8 - k0) * 0.02 + 0.12  # +0,12 с «воздуха» после последнего звука
    return b + 0.15  # речь идёт сплошняком дальше — не тянем в следующую фразу
# (замечание пользователя 09.12) фразы не должны обрываться: каждый кусок продлеваем до конца сказанного,
# последний — ещё +0,5 с тишины/реакции. Отключить: "no_tail": true
parts = [[p[0], p[1]] + list(p[2:]) for p in parts]
if S.get('no_tail'): parts = [[p[0], p[1]] for p in parts]
if not S.get('no_tail'):
    np_ = []
    for i, pt in enumerate(parts):
        a, b = pt[0], pt[1]
        if len(pt) > 2:  # [a, b, "hard"] — конец задан точно по концу слова (дальше говорит лишнее), не продлеваем
            np_.append([a, b]); continue
        e = speech_end(src, b)
        nxt = parts[i + 1][0] if i + 1 < len(parts) else None
        if nxt is not None and a < nxt and nxt - b < 1.3: e = min(e, nxt)  # не залезать в следующий кусок, если он идёт сразу за этим
        if i == len(parts) - 1: e += S.get('tail', 0.5)
        np_.append([a, round(max(b, e), 2)])
        if np_[-1][1] > b + 0.02: print(f'part {i}: конец {b} → {np_[-1][1]} (договариваем фразу)', flush=True)
    parts = np_
    sh = {}  # сдвиг таймингов наездов/субтитров не нужен для субтитров (они в секундах исходника), но наезды в секундах ролика:
    acc = 0.0; oldacc = 0.0
    for (a, b), (a0, b0, *_) in zip(parts, S['parts']):
        sh[(oldacc, oldacc + b0 - a0)] = acc - oldacc; acc += b - a; oldacc += b0 - a0
    def remap(t):
        for (x0, x1), d in sh.items():
            if x0 - 1e-6 <= t <= x1 + 1e-6: return t + d
        return t
    S['punch'] = [[remap(t), z] for t, z in S.get('punch', [])]
OW = 1080; OH = int(round(1080 * CAM[3] / CAM[2] / 2) * 2) if CAM else 1080
W, H = F.probe(src)
# aspect: "1:1" (по умолчанию), "4:5", "3:4", "16:9", "9:16" — форма окна для уникализации (правило 10.12 (3))
WIN = None; GAME_ = S.get('game')
if not CAM and not S.get('aspect'): S['aspect'] = '9:16'  # 18.12: по умолчанию картинка на весь экран 9:16, без чёрных полос
if S.get('aspect') and not CAM:
    aw, ah = map(float, S['aspect'].split(':')); OH = int(round(1080 * ah / aw / 2) * 2)
    if S.get('win_w'):  # 22.12: камера дальше — окно шире (1600 из 1920), кадр сразу в ширину out_w (1440), без растягивания
        assert S.get('look') == 'none' and not GAME_ and not S.get('title')
        OW = S.get('out_w', 1080); OH = int(round(OW * ah / aw / 2) * 2); WIN = (S['win_w'], int(round(S['win_w'] * ah / aw / 2) * 2))
    elif OH > H: WIN = (int(round(H * aw / ah / 2) * 2), H)  # выше трансляции — берём всю высоту, лёгкое увеличение
# game: [x,y,w,h] — область игры в трансляции (14.12): кадр «вебка сверху + игра снизу» (игра вписывается в 1080×game_h)
GAME = S.get('game'); GH = int(S.get('game_h', 1920 - OH)) if GAME else 0; CH = OH  # 18.12: игра по умолчанию до низа кадра (без полос); область game брать в пропорции 1080:game_h
# --- 1) кадры: по каждому куску — слежение за головой, окно 1:1
outs = DiskFrames(S['out'] + '.frames.raw'); starts, chins = [], []; t = 0.0
for a, b in ([] if RESUME else parts):
    path, q = F.track(src, a, b - a)
    if FPS != 30:  # путь камеры считаем на 30 к/с, для 60 к/с — плавно интерполируем
        path = np.asarray(path, float); tn = np.arange(int(round(len(path) * M))) / M
        path = np.stack([np.interp(tn, np.arange(len(path)), path[:, j]) for j in range(3)], 1)
    if S.get('cx'):  # ручной центр окна по горизонтали (число или список по кускам) — если слежение цепляется не за то лицо
        cxs = S['cx'] if isinstance(S['cx'], list) else [S['cx']] * len(parts); fx_ = cxs[len(starts)]
        if fx_ is not None: path = [(fx_, cy, sz) for cx, cy, sz in path]
    if S.get('static') and not CAM:  # 22.12: без слежки — камера неподвижна, стоит по среднему положению лица в куске
        md = np.median(np.asarray(path, float), axis=0); path = [tuple(md)] * len(path)
    if S.get('face_y') and not CAM:  # где по высоте окна центр лица (по умолчанию 0.40); в низком окне 16:9 — 0.5, чтобы не срезать макушку
        path = [(cx, cy - (S['face_y'] - 0.40) * (WIN[1] if WIN else OH), sz) for cx, cy, sz in path]
    wins = [tuple(CAM)] * len(path) if CAM else F.windows_native(path, W, H, OW, OH, WIN)
    wins0 = wins
    if not starts and S.get('intro', 1.3):  # ПРАВИЛО 22.12: в начале каждой нарезки — плавное приближение к лицу (с 0,1 с за 0,35 с до ×1,3), держится до первой склейки
        iw = []
        for j, ((cx, cy, _), (x, y, w, h)) in enumerate(zip(path, wins)):
            e = min(1, max(0, (j / FPS - .1) / .35)); z = 1 + (S.get('intro', 1.3) - 1) * e * e * (3 - 2 * e)
            if not (x < cx < x + w and y < cy < y + h): cx, cy = x + w / 2, y + h * .42
            iw.append((cx - (cx - x) / z, cy - (cy - y) / z, w / z, h / z))
        wins = iw
    fr = []
    class Sink:
        def write(self, buf): fr.append(np.frombuffer(buf, np.uint8).reshape(OH, OW, 3)[..., ::-1].copy())
    F.pipe_frames(src, a, b - a, OW, OH, wins, Sink(), fps=FPS, hq=S.get("hq", False))
    if GAME:
        gx, gy, gw, gh = GAME
        for j, gf in enumerate(F._read(src, a, b - a, W, H, FPS)):
            if j >= len(fr): break
            g = cv2.resize(gf[gy:gy + gh, gx:gx + gw], (OW, GH), interpolation=cv2.INTER_AREA if gw > OW else cv2.INTER_LANCZOS4)
            fr[j] = np.vstack([fr[j], g[..., ::-1]])
        fr = [f_ if f_.shape[0] == CH + GH else np.vstack([f_, np.zeros((GH, OW, 3), np.uint8)]) for f_ in fr]
    for (cx, cy, s), (x, y, w, h) in zip(path, wins0): chins.append((cy + 0.62 * s - y) * OH / h)  # подбородок в окне
    starts.append(len(outs)); outs += fr; fr = None; print('part', a, b, 'face', round(q, 2), flush=True)
OH = CH + GH
if RESUME:
    m_ = json.load(open(S['out'] + '.frames.json')); starts, chins = m_['starts'], m_['chins']
    outs.n = os.path.getsize(outs.path) // (OW * OH * 3); S['punch'], S['trans'], S['dust'] = [], {}, 0  # эффекты уже наложены
N = len(outs); L = N / FPS
U = lambda f: f.astype(np.float32) / 255; B = lambda f: (np.clip(f, 0, 1) * 255).astype(np.uint8)
# --- 2) эффекты
for t_out, z in S.get('punch', []):  # наезд: резко ближе с момента t_out до следующей склейки
    i0 = int(t_out * FPS); i1 = next((s for s in starts if s > i0), N)
    for i in range(i0, i1): outs[i] = B(fx.punch(U(outs[i]), z))
for k, kind in S.get('trans', {}).items():
    c = starts[int(k)]
    if kind == 'whip':  # 10.12: пользователь убрал «рывок вбок» — вместо него белая вспышка
        kind = 'flash'
    if kind == 'flash':
        up, down = map(stretch, fx.transition_curve('exposure'))
        for j, v in enumerate(up): outs[c - len(up) + j] = B(fx.flash_exposure(U(outs[c - len(up) + j]), v))
        for j, v in enumerate(down): outs[c + j] = B(fx.flash_exposure(U(outs[c + j]), v))
    elif kind == 'burn':
        n = int(9 * M)
        for j in range(n): outs[c - n + j] = B(fx.film_burn(U(outs[c - n + j]), min(1, (j + 1) / (5 * M)), j / (n - 1)))
        for j, v in enumerate(stretch([1, 0.7, 0.4, 0.15])): outs[c + j] = B(fx.film_burn(U(outs[c + j]), v, 1.0))
    elif kind == 'whip':
        n = 6
        for j in range(n):
            p = (j + 1) / (2 * n + 1)
            outs[c - n + j] = B(fx.whip(U(outs[c - n + j]), U(outs[c + j]), p))
        for j in range(n):
            p = (n + j + 1) / (2 * n + 1)
            outs[c + j] = B(fx.whip(U(outs[max(c - 1, 0)]), U(outs[c + j]), p))
if S.get('dust') and S.get('dust_force'):  # 18.12: пользователь убрал «белые мерцающие кружки» (пыль) — не ставим
    for i in range(N): outs[i] = B(fx.dust(U(outs[i]), int(i / M), S['dust'], 5))
outs.mm = None; raw = outs.path; json.dump({'starts': [int(x) for x in starts], 'chins': [float(np.median(chins))]}, open(S['out'] + '.frames.json', 'w'))
RAWIN = ['-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{OW}x{OH}', '-r', str(FPS)]  # 22.12: кадры берём прямо из файла, без промежуточного _v.mkv (кончалось место)
# --- 3) субтитры: время исходника → время ролика
def to_out(ts):
    for (a, b), s in zip(parts, starts):
        if a - 0.05 <= ts <= b + 0.05: return s / FPS + (ts - a)
    return None
ch = []
for c in S['chunks']:
    lines = [[(w, col, to_out(ts)) for w, col, ts in ln if to_out(ts) is not None] for ln in c['lines']]
    lines = [l for l in lines if l]
    if lines: ch.append({'lines': lines})
for i, c in enumerate(ch):
    c['end'] = ch[i + 1]['lines'][0][0][2] if i + 1 < len(ch) else L
sd = f'{D}/_subs'; subprocess.run(['rm', '-rf', sd])
OUTW = S.get('out_w', 1080); OUTH = OUTW * 16 // 9; K = OUTW / 1080  # для TikTok — ровно 1080×1920 (их родной размер)
make_frames(ch, L, sd, W=OUTW, H=int(400 * K), size=int(S.get('sub_size', 42) * K), fps=FPS)  # субтитры рисуем сразу в итоговом размере
BY = (1920 - OH) // 2; chin = S['chin_frac'] * CH if S.get('chin_frac') else float(np.median(chins)); sub_y = int(BY + chin - 70 + S.get('sub_dy', 0))
if WIN and S.get('win_w'):  # окно уже в итоговых пикселях — пересчёт в шкалу 1080
    sub_y = int((1920 - OH / K) / 2 + chin / K - 70 + S.get('sub_dy', 0))
    if S.get('sub_y'): sub_y = S['sub_y']  # точное место субтитров (в шкале 1080×1920)
else: sub_y = min(sub_y, BY + OH - S.get('sub_max', 200))  # sub_max меньше — можно ниже (закрыть вшитые субтитры)
# --- 4) сборка: цветокор 2 + свечение + блики + зерно, чёрные поля, субтитры, звук
BL = "split[a][b];[b]format=gray,curves=all='0/0 0.82/0 1/1',gblur=sigma=14,format=rgb24[h];[a][h]blend=all_mode=screen:all_opacity"
# 18.12: пользователь — «слишком тёмные»: холодные оттенки и светлее (вариант «холодный светлый»)
# 18.12 (3): выбран пользователем — вариант 2 без красноты: чуть темнее, контраст, мягкие света, холодные тени, живая кожа, резкость
# 18.12 (5): вариант «2 без красноты», но БЕЗ холодных теней (светлее не делать — пользователь вернул)
G2 = ("eq=contrast=1.15:brightness=-0.05:saturation=0.92,vibrance=intensity=0.15,curves=all='0/0 0.2/0.16 0.8/0.82 1/0.95',"
      "colorbalance=rm=-.06:gm=.015:bm=.01:rh=.01:bh=-.02,cas=0.6,unsharp=5:5:0.8")
if S.get('look') == 'itsnarezko':  # пробный «как канал-образец» (не понравился — «дешёвый фильтр»)
    G2 = (f"unsharp=13:13:0.8,cas=0.6,curves=all='0/0 0.16/0.09 0.5/0.54 0.85/0.92 1/1',eq=gamma=1.1:contrast=1.06:saturation=0.8,"
          f"colorbalance=rs=-.09:gs=.01:bs=.09:rm=-.03:bm=.02:rh=.01,{BL}=0.25,vignette=PI/5")
if S.get('look') == 'cold':  # «холодный светлый» (18.12, первый вариант)
    G2 = (f"cas=0.6,eq=gamma=1.15:contrast=1.14:saturation=1.05,"
          f"colorbalance=rs=-.1:bs=.12:rm=-.08:gm=-.02:bm=.1:rh=-.04:bh=.06,{BL}=0.3,vignette=PI/6")
if S.get('look') == 'night':  # старый «ночной» цветокор
    G2 = (f"cas=0.45,curves=all='0/0.02 0.3/0.2 0.7/0.7 1/0.97',eq=saturation=0.88:contrast=1.06,"
          f"colorbalance=rs=.04:bs=.02:rh=-.02:bh=.03,{BL}=0.4,rgbashift=rh=-2:bh=2,vignette=PI/4.5")
if S.get('look') == 'neutral':  # 19.12, выбран пользователем для тёплых комнат (Злой): без желтизны/оранжевого, мягче
    G2 = ("colortemperature=temperature=7600:mix=0.7,selectivecolor=reds=0 0.03 0.08 0:yellows=0 0 0.12 0,"
          "eq=contrast=1.1:brightness=-0.02:saturation=0.9,curves=all='0/0 0.2/0.17 0.8/0.83 1/0.97',cas=0.3,noise=alls=2:allf=t")
if S.get('gamma'):  # тёмный исходник (влог, ночь): сначала осветлить, потом «ночной» цветокор (14.12)
    G2 = f"eq=gamma={S['gamma']}:contrast=1.04:saturation=1.08," + G2
leak = f'{ROOT}/shorts/viral/assets/leak.png'
vf = (f"[0:v]format=rgb24,{G2}[g];[2:v]scale={OW}:{OH},format=rgba,colorchannelmixer=aa=0.5[l];"
      f"[g][l]overlay=x='-45+45*sin(t*0.7)':y='-30+30*cos(t*0.5)':shortest=1,noise=alls=1:allf=t[blk];"
      f"[4:v][blk]overlay=0:{BY}:shortest=1,scale={OUTW}:{OUTH}:flags=lanczos[v0];[v0][3:v]overlay=0:{int(sub_y * K)}:format=auto,format=yuv420p[v]")
CLR = []
SHARP = ',' + S['sharp'] if S.get('sharp') else ''  # 22.12 (3): резкость и чёткость без цветокора (до субтитров)
if S.get('look') == 'none':  # 22.12, пробный «чистый» формат: без цветокора, бликов и зерна — цвета как в трансляции
    vf = (f"[0:v]format=rgb24[blk];[4:v][blk]overlay=0:{BY}:shortest=1:format=rgb,scale={OUTW}:{OUTH}:flags=lanczos{SHARP}[v0];"
          f"[v0][3:v]overlay=0:{int(sub_y * K)}:format=rgb,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]")
    if S.get('win_w'):  # холст сразу в итоговом размере — картинка не пересчитывается второй раз
        fit = f"[0:v]format=rgb24{SHARP},pad={OUTW}:{OUTH}:0:{(OUTH - OH) // 2}:black[v0];"
        if S.get('bg') == 'blur':  # 22.12 (4): вместо чёрных полей — размытый фон из того же кадра
            fit = (f"[0:v]format=rgb24,split[pa][pb];[pb]scale=-2:{OUTH // 8},crop={OUTW // 8}:{OUTH // 8},gblur=sigma={S.get('bg_sigma', 9)},"
                   f"scale={OUTW}:{OUTH}:flags=bicubic,format=gbrp,eq=gamma={S.get('bg_gamma', 1.0)}:saturation=1.1,format=gbrp,colorchannelmixer=rr=.8:gg=.8:bb=.8,format=rgb24[bgv];"
                   f"[pa]null{SHARP},format=rgb24[pc];[bgv][pc]overlay=0:{(OUTH - OH) // 2}:format=rgb[v0];")
        vf = (fit +
              f"[v0][3:v]overlay=0:{int(sub_y * K)}:format=rgb,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]")
    CLR = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv']
if S.get('bg') == 'blur' and not S.get('win_w'):  # размытый фон сверху/снизу (тот же кадр, сильно размыт и притемнён) вместо чёрных полей
    vf = vf.replace("noise=alls=1:allf=t[blk];", "noise=alls=1:allf=t,split[blk][bk];"
                    "[bk]scale=1080:1920,gblur=sigma=60,eq=brightness=-0.1:saturation=0.85[bgv];")
    vf = vf.replace("[4:v][blk]overlay=0:", "[bgv][blk]overlay=0:")
# звук: куски исходника подряд, голос главный
ain = []; af = []
for i, (a, b) in enumerate(parts):
    ain += ['-ss', str(a), '-t', str(b - a), '-i', src]
na = len(parts)
af.append(''.join(f'[{5 + i}:a]afade=t=out:st={max(0, b - a - 0.06):.3f}:d=0.06,apad,atrim=0:{((list(starts) + [N])[i + 1] - starts[i]) / FPS:.4f}[p{i}];' for i, (a, b) in enumerate(parts)) + ''.join(f'[p{i}]' for i in range(na)) + f'concat=n={na}:v=0:a=1,aresample=48000,highpass=f=60,'
          f'acompressor=threshold=-20dB:ratio=2:attack=10:release=200:makeup=1,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,asplit[vo][key]')
mus = S.get('music'); mi = []
if mus:
    mp = f'{ROOT}/shorts/music/{mus}'; mm = json.load(open(f'{ROOT}/shorts/music/map.json')).get(mus, {})
    pt = S.get('punch_t', L / 2); drops = mm.get('drops', [0]); drop = S.get('drop') or min([d for d in drops if d >= pt] or drops)
    mi = ['-ss', f'{max(0, drop - pt):.2f}', '-i', mp]; g = S.get('music_gain', 0.22)
    af.append(f"[{5 + na}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{L:.3f},asetpts=PTS-STARTPTS,"
              f"volume='{g}*(1+0.5*gte(t,{pt:.2f}))':eval=frame,afade=t=in:d=0.5,afade=t=out:st={max(L - 1.5, 0):.2f}:d=1.5[mu]")
    af.append("[mu][key]sidechaincompress=threshold=0.06:ratio=3:attack=20:release=350[mud]")
    af.append("[vo]aformat=channel_layouts=stereo[vo2];[vo2][mud]amix=inputs=2:normalize=0,alimiter=limit=0.89[aout]")
else:
    af[0] = af[0].replace(',asplit[vo][key]', '[aout]')
ti = []
if S.get('title'):  # заголовок-хук в верхней полосе на весь ролик (14.12)
    import title as TT
    th = max(int(BY * K), int(330 * K)); TT.render  # 18.12: без полос заголовок лежит поверх картинки (прозрачный фон с тенью)(S['title'], f'{D}/_title.png', W=OUTW, H=th, size=int(S.get('title_size', 62) * K), bottom_pad=int(S.get('title_pad', 34) * K))
    tidx = 5 + na + (1 if mi else 0); ti = ['-loop', '1', '-framerate', str(FPS), '-i', f'{D}/_title.png']
    vf = vf.replace(",format=yuv420p[v]", f"[vs];[{tidx}:v]format=rgba,fade=t=in:st=0:d=0.25:alpha=1[tt];[vs][tt]overlay=0:0,format=yuv420p[v]")
cmd = (['ffmpeg', '-loglevel', 'error', '-y'] + RAWIN + ['-i', raw, '-f', 'lavfi', '-i', 'anullsrc', '-loop', '1', '-i', leak,
        '-framerate', str(FPS), '-i', f'{sd}/s_%05d.png', '-f', 'lavfi', '-i', f'color=c=black:s=1080x1920:r={FPS}']
       + ain + mi + ti + ['-filter_complex', vf + ';' + ';'.join(af), '-map', '[v]', '-map', '[aout]', '-t', f'{L:.3f}',
                     '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.2' if OUTW <= 1080 else '5.2', '-crf', '15', '-maxrate', S.get('maxrate') or ('20M' if OUTW <= 1080 else '40M'), '-bufsize', '40M' if OUTW <= 1080 else '80M', '-preset', 'slow', '-tune', 'film', '-g', str(2 * FPS), *CLR,
                     '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', S['out']])
subprocess.run(cmd, check=True)
os.remove(raw); os.remove(S['out'] + '.frames.json'); subprocess.run(['rm', '-rf', sd])
print('OK', S['out'], f'{L:.1f}s', 'sub_y', sub_y)
