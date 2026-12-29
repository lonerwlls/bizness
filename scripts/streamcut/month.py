#!/usr/bin/env python3
# Поток нарезок (29.12): быстро собрать много роликов в нашем стиле. Рабочая папка /home/user/stream_watch/m.
#   month.py get файл.tsv            — строки «имя<TAB>vod<TAB>нач<TAB>кон»: качает куски без перекодирования, пишет слова с номерами в m/src/<имя>.txt
#   month.py spec план.json [id...]  — по плану пишет shorts/viral/<id>/spec.json (субтитры сами, мат закрыт, деньги зелёные), двигает края в тишину и печатает текст для проверки
# План: {"id": {"src": имя, "who": zloy|leva|eve|mokri, "parts": [["первые слова куска", "последние слова куска"], ...] (можно "@12 слова" — искать с 12-й секунды), "fix": {"как услышала программа": "как надо" | ""}, "other": [["от", "до"], ...] — говорит не стример, "music": 445, + любые поля make_nz}}
import sys, os, re, json, subprocess, contextlib, io
R = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../..'); M = '/home/user/stream_watch/m/src'; os.makedirs(M, exist_ok=True); sys.path.insert(0, R + '/scripts/streamcut')
COL = {'zloy': {'orange': 'pink', 'blue': 'cyan'}, 'leva': {'orange': 'sky', 'blue': 'yellow'}, 'eve': {'orange': 'violet', 'blue': 'cyan'}, 'mokri': {'orange': 'red', 'blue': 'cyan'}}
def hide(w):
    for r, k in ((r'^(на|про|по|о|ни|до|за|а|рас|от|при|вы|пере)?(ху)(?=[йеёяию])(?!дож|же)', 1), (r'(пизд)', 1), (r'^бля', 1), (r'^(за|на|про|вы|у|до|отъ|подъ|долбо|съ|въ|разъ|объ|подза|при|пере|взъ|ни|не|по)?([её]б)(?!р)', 0), (r'муд(?=[аио])', 1), (r'залуп', 1), (r'г[ао]ндон', 1), (r'пид(?=[оа]р)', 1), (r'шлюх', 2), (r'дроч', 2), (r'хер', 1)):
        m = re.search(r, w, re.I)
        if m:
            i = (m.start(2) if m.lastindex == 2 else m.start()) + k; return w[:i] + '#' + w[i + 1:]
    return w
FN = set('я и а но на в во с со у не ни что это за от к по до из или то как бы же мы ты он'.split())
MON = re.compile(r'\d|тысяч|миллион|миллиард|рубл|доллар|евро$|процент|косар|тенге', re.I)
def get(tsv):
    from concurrent.futures import ThreadPoolExecutor
    from faster_whisper import WhisperModel
    import numpy as np
    J = [l.rstrip('\n').split('\t') for l in open(tsv) if l.strip()]
    def dl(j):
        n, v, a, b = j; o = f'{M}/{n}.mp4'
        if not os.path.exists(o): r = subprocess.run(['python3', R + '/scripts/stream_watch/hls_tools.py', 'copy', 'https://www.twitch.tv/videos/' + v, a, str(float(b) - float(a)), o], capture_output=True, text=True); print(n, (r.stdout + r.stderr[-200:]).strip(), flush=True)
        return j
    m = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8', cpu_threads=int(os.environ.get('T', 3)))
    with ThreadPoolExecutor(3) as ex:
        for n, v, a, b in ex.map(dl, J):
            t = f'{M}/{n}.txt'
            if os.path.exists(t) or not os.path.exists(f'{M}/{n}.mp4'): continue
            x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'quiet', '-i', f'{M}/{n}.mp4', '-vn', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(np.float32) / 32768
            W = [w for s in m.transcribe(x, language='ru', word_timestamps=True, condition_on_previous_text=False, beam_size=3, vad_filter=False)[0] for w in s.words]
            json.dump([[w.word.strip(), round(float(w.start), 2), round(float(w.end), 2)] for w in W], open(f'{M}/{n}.json', 'w'), ensure_ascii=False)
            with open(t, 'w') as f:
                pe = 0
                for i, w in enumerate(W):
                    if i == 0 or w.start - pe > .5 or i % 14 == 0: f.write(f'\n[{i} @{w.start:.1f}] ')
                    f.write(w.word.strip() + ' '); pe = w.end
            print('слова', n, len(W), flush=True)
def norm(w): return re.sub(r'[^а-яёa-z0-9]', '', w.lower()).replace('ё', 'е')
def find(W, q, i=0, last=False):
    m = re.match(r'@([\d.]+)\s*(.*)', q)
    if m: i = next(j for j, w in enumerate(W) if w[1] >= float(m[1]) - .3); q = m[2]
    q = [norm(x) for x in q.split() if norm(x)]; Z = [(j, norm(w[0])) for j, w in enumerate(W) if j >= i and norm(w[0])]
    for k in range(len(Z) - len(q) + 1):
        if [z[1] for z in Z[k:k + len(q)]] == q: return Z[k + len(q) - 1][0] if last else Z[k][0]
    raise SystemExit(f'не нашёл: {q} (с {W[i][1] if i < len(W) else "?"} с)')
def span(W, q): a = find(W, q[0]); return [a, find(W, q[1], a, True)]
def fixw(W, F):
    for q, r in F.items():
        i = 0; n = 0
        while True:
            try: a = find(W, q, i)
            except (SystemExit, StopIteration): break
            b = find(W, q, i, True); r_ = r.split(); t0, t1 = W[a][1], W[b][2]; k = len(r_)
            W[a:b + 1] = [[x, round(W[a + j][1] if k == b - a + 1 else t0 + (t1 - t0) * j / k, 2), round(W[a + j][2] if k == b - a + 1 else t0 + (t1 - t0) * (j + 1) / k, 2)] for j, x in enumerate(r_)]; i = a + k; n += 1
            if q[0] == '@': break
        if not n: print('!!! замена не сработала:', q)
    return W
def load(n):
    W = []
    for w in json.load(open(f'{M}/{n}.json')):
        if W and w[0].startswith('-') and len(w[0]) > 1: W[-1][0] += w[0]; W[-1][2] = w[2]
        else: W.append(w)
    return W
def show(names):  # текст куска; «|» — там настоящая тишина, резать можно только в этих местах
    import safe_cut, numpy as np
    for n in names:
        W = load(n); e = safe_cut.level(f'{M}/{n}.mp4', 0, W[-1][2] + 2); k = 1500; o = []; thr = np.array([max(np.percentile(e[max(0, i - k):i + k], 65) - 22, np.percentile(e[max(0, i - k):i + k], 3) + 4) for i in range(0, len(e), 100)]); q = e < np.repeat(thr, 100)[:len(e)]
        run = np.convolve(q, np.ones(5), 'valid') == 5; print(f'== {n}', end='')
        for i, w in enumerate(W):
            a = W[i - 1][2] if i else 0; lo, hi = int((min(a, w[1]) - .12) * 100), int((max(a, w[1]) + .12) * 100); s_ = i == 0 or run[max(0, lo):hi].any()
            if s_ and (i == 0 or w[1] - t > 7): print(f'\n@{w[1]:.0f} ', end=''); t = w[1]
            print(('| ' if s_ else '') + w[0], end=' ')
        print(flush=True)
def drift(src, a, d):  # whisper растянул первое слово на предыдущую тишину: начинаем с её конца
    import safe_cut
    import numpy as np
    if d < .3: return a
    e = safe_cut.level(src, a, a + d); q = e < max(np.percentile(safe_cut.level(src, a, a + 4), 75) - 24, np.percentile(e, 3) + 4); r = 0; best = a
    for i, x in enumerate(q):
        r = r + 1 if x else 0
        if r >= 15: best = a + i / 100 - .06
    return best
def spec(plan, ids):
    import safe_cut
    P = json.load(open(plan)); cams = json.load(open(R + '/scripts/streamcut/month_cams.json'))
    for k, p in P.items():
        if ids and k not in ids: continue
        p = dict(p); src = f"{M}/{p.pop('src')}.mp4"; W = load(os.path.basename(src)[:-4]); W = fixw(W, p.pop('fix', {})); fx = {}; oth = p.pop('other', []); who = p.pop('who'); cam = cams[p.pop('cam', os.path.basename(src)[:-4].split('_')[0])]
        ps = [span(W, q) + q[2:] for q in p.pop('parts')]; oth = [span(W, q) for q in oth]; parts = []; subs = []
        for q in ps:
            a = W[q[0]][1] - .06; b = W[q[1]][2] + .06
            if len(q) > 2: a += q[2]; b += q[3]
            a = drift(src, max(0, a), min(1.2, W[q[0]][2] - W[q[0]][1])); parts.append([round(a, 2), round(b, 2)]); g = None
            for i in range(q[0], q[1] + 1):
                w = fx.get(i, W[i][0]).strip(' -–—')
                if not w: continue
                c = 'blue' if any(o[0] <= i <= o[1] for o in oth) else 'green' if MON.search(w) else 'orange'; t = max(W[i][1], parts[-1][0])
                if g and g['n'] < 3 and len(g['t']) + len(w) < 15 and t - g['e'] < .4 and not re.search(r'[.,?!…]$', g['t']) and not (w[:1].isupper() and len(g['t']) > 5) and (c == g['c'] or 'green' in (c, g['c']) and 'blue' not in (c, g['c']) and (g['n'] == 1 or c == 'green')):
                    g['t'] += ' ' + w; g['n'] += 1; g['e'] = W[i][2]; g['c'] = 'green' if 'green' in (c, g['c']) else c
                else:
                    mv = None
                    if g and g['n'] > 1 and g['c'] == c and t - g['e'] < .3:  # предлог/союз не оставляем в конце строки
                        h, _, l = g['t'].rpartition(' ')
                        if l.lower() in FN and len(l) + len(w) < 14: g['t'] = h; mv = l; ts = W[i - 1][1]
                    g = {'t': (mv + ' ' if mv else '') + w, 'n': 2 if mv else 1, 'e': W[i][2], 'c': c, 's': ts if mv else t}; subs.append(g)
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf): parts = safe_cut.fix(src, parts)
        warn = [l for l in buf.getvalue().splitlines() if '!!!' in l]
        for n, l in enumerate(warn):  # подсказка: где рядом тишина (секунды) и насколько тихо
            t = float(re.search(r'(?:начало|конец) ([\d.]+)', l)[1]); t0 = max(0, t - 2.5); e = safe_cut.level(src, t0, t + 2.5); m = float(__import__('numpy').percentile(e, 80)); gp = []; r = 0
            for i, x in enumerate(list(e) + [0]):
                if x < m - 20: r += 1
                else:
                    if r >= 8: gp.append(f'{t0 + (i - r) / 100:.2f}-{t0 + i / 100:.2f}')
                    r = 0
            warn[n] = l.split(' — ')[0] + ' | паузы: ' + ' '.join(gp)
        S = [[' '.join(hide(x) for x in re.sub(r'[.,…]+$', '', g['t']).split()), g['c'], round(g['s'], 2)] for g in subs]
        mus = p.pop('music', 'trap'); s = {'fps': 60, 'look': 'clean', 'clean': {'gain': 1.0}, 'z0': 1.0125, 'intro': 1.12, 'eye': .4, 'cap': 100, 'sub_y': 1770, 'creep': .003, 'fade_in': .3, 'safe': 0, 'colors': COL[who], 'melody': {'file': f'mixkit_{mus}.mp3', 'from': p.pop('from', 0), 'db': [-19, -7]}, **cam, 'src': src, 'parts': parts, 'soft': [], 'subs': S, 'out': f'shorts/viral/{k}/{k}.mp4', **p}
        os.makedirs(f'{R}/shorts/viral/{k}', exist_ok=True); json.dump(s, open(f'{R}/shorts/viral/{k}/spec.json', 'w'), ensure_ascii=False)
        print(f"== {k} {sum(b - a for a, b in parts):.1f}с", *warn, sep='\n  '); print('  ' + ' | '.join(x[0] + ('$' if x[1] == 'green' else '*' if x[1] == 'blue' else '') for x in S), flush=True)
def sheet(ids):  # кадры каждые ~1,3 с из выбранных кусков (ищу сигареты, баннеры, пропавшее лицо) -> m/fr/sheet_<id>.jpg
    import cv2, numpy as np
    from concurrent.futures import ThreadPoolExecutor
    def one(k):
        S = json.load(open(f'{R}/shorts/viral/{k}/spec.json')); ts = [a + d for a, b in S['parts'] for d in np.arange(.15, b - a, 1.3)]; I = []
        for t in ts:
            r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.2f}', '-i', S['src'], '-frames:v', '1', '-vf', f"crop=1067:1067:{min(max(S.get('cam_at', [960, 0])[0] - 533, S.get('xmin', 0)), S.get('xmax', 1920) - 1067)}:0,scale=180:180", '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
            im = np.frombuffer(r, np.uint8).reshape(180, 180, 3).copy() if len(r) == 97200 else np.zeros((180, 180, 3), np.uint8); cv2.putText(im, f'{t:.0f}', (4, 20), 0, .6, (0, 255, 255), 2); I.append(im)
        while len(I) % 10: I.append(np.zeros((180, 180, 3), np.uint8))
        g = np.vstack([np.hstack(I[i:i + 10]) for i in range(0, len(I), 10)]); cv2.putText(g, k, (60, 22), 0, .7, (0, 255, 0), 2); return g
    with ThreadPoolExecutor(3) as ex: G = list(ex.map(one, ids))
    cv2.imwrite('/home/user/stream_watch/m/fr/sheet.jpg', np.vstack(G))
if __name__ == '__main__': sheet(sys.argv[2:]) if sys.argv[1] == 'sheet' else show(sys.argv[2:]) if sys.argv[1] == 'show' else get(sys.argv[2]) if sys.argv[1] == 'get' else spec(sys.argv[2], sys.argv[3:])
