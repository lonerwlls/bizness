"""30.12: субтитры ЗА СПИНОЙ стримера + ПЛАВНАЯ камера (как у Meet1x: медленный ход с мягким разгоном, без скачков крупности).
Поле spec: "behind": {"hx": .66 — где голова по ширине, "y": .3 — высота текста, "keys": [[сек источника, крупность], ...], "drift": 30}
Маски человека считает matte.py (4 куска сразу), лежат рядом с роликом во временной папке."""
import os, sys, subprocess, tempfile, hashlib, numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__))
def gs(v, s):
    r = int(3 * s); k = np.exp(-.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum(); return np.convolve(np.pad(v, r, mode='edge'), k, 'valid')
def mattes(src, parts, fps):
    d = os.environ.get('MATTE_DIR') or os.path.join(tempfile.gettempdir(), 'matte'); os.makedirs(d, exist_ok=True); job = []; res = []
    for a, b in parts:
        c = max(1, int(np.ceil((b - a) / 4))); n = int(round((b - a) * fps)); e = [round(n * i / c) / fps for i in range(c + 1)]; fs = []
        for u, v in zip(e, e[1:]):
            f = f"{d}/{hashlib.md5(f'{src}{a + u:.3f}{v - u:.3f}{fps}'.encode()).hexdigest()[:12]}.npy"; fs.append(f)
            if not os.path.exists(f): job.append([sys.executable, HERE + '/matte.py', src, f'{a + u:.4f}', f'{a + v:.4f}', str(fps), f, '1'])
        res.append((fs, n))
    run = []
    while job or run:
        while job and len(run) < 4: run.append(subprocess.Popen(job.pop(0)))
        run[0].wait(); assert run[0].returncode == 0; run.pop(0)
    out = []
    for fs, n in res:
        m = np.concatenate([np.load(f) for f in fs])[:n]; out.append(np.concatenate([m, np.repeat(m[-1:], n - len(m), 0)]) if len(m) < n else m)
    return out
class Behind:
    def __init__(s, C, src, parts, fps, W, H, OW, PH):
        s.C, s.W, s.H, s.OW, s.PH, s.fps, s.parts = C, W, H, OW, PH, fps, parts; s.M = mattes(src, parts, fps); s.k = W / s.M[0].shape[2]
    def cams(s, z0=1.):
        X = []; T = []; ts = []
        for (a, b), M in zip(s.parts, s.M):
            for i, m in enumerate(M):
                q = m > 128; r = np.flatnonzero(q.sum(1) > 25); top = r[0] if len(r) else 20; col = np.flatnonzero(q[top + 20:top + 150].sum(0) > 40); X.append((col[-1] if s.C.get('side') == 'right' else (col[0] + col[-1]) / 2) if len(col) else (X[-1] if X else 480)); T.append(top)
            ts += list(a + np.arange(len(M)) / s.fps)
        n = len(X); t = np.arange(n) / s.fps; hx = gs(np.array(X, float) * s.k, .95 * s.fps); top = gs(np.array(T, float) * s.k, 1.2 * s.fps)  # путь общий для всех кусков: на склейке камера не прыгает
        K = s.C.get('keys') or [[ts[0], z0], [ts[-1], z0 * 1.1]]; z = gs(np.interp(ts, [k[0] for k in K], [k[1] for k in K]), .45 * s.fps); z = np.maximum(z, 1)
        w = s.H / z * s.OW / s.PH; cx = hx - (s.C.get('hx', .66) - .5) * w + s.C.get('drift', 30) * np.sin(t * 2 * np.pi / 7.3); h = s.H / z
        cx = gs(np.clip(cx, w / 2, s.W - w / 2), .35 * s.fps); y = gs(np.clip(top - .07 * h, 0, s.H - h), .3 * s.fps); out = []; o = 0; s.box = []
        for M in s.M:
            q = slice(o, o + len(M)); out.append((cx[q], y[q] + .4 * h[q], z[q])); s.box.append((np.clip(cx[q] - w[q] / 2, 0, s.W - w[q]), y[q], s.OW / w[q])); o += len(M)
        return out
    def plan(s, SB, starts, mk):  # mk(текст, цвет, cap) → картинка с прозрачностью; место и размер — по свободной стене слева от головы
        s.T = []
        for b, e, tx, c in SB:
            n0, n1 = int(b * s.fps), int(e * s.fps); j = max(i for i, v in enumerate(starts) if v <= n0 + 1); i0 = max(0, n0 - starts[j]); i1 = min(len(s.M[j]) - 1, max(i0 + 1, n1 - starts[j])); X, Y, S = (q[(i0 + i1) // 2] for q in s.box[j])
            yc = s.C.get('y', .3) * s.PH; r0, r1 = (int((Y + (yc + d) / S) / s.k) for d in (-150, 150)); ed = []
            for i in range(i0, i1 + 1, 4):
                q = s.M[j][i, max(0, r0):r1] > 128; f = q.argmax(1)[q.any(1)]; ed += list((f * s.k - s.box[j][0][i]) * s.box[j][2][i])
            hl = np.percentile(ed, 30) if ed else s.OW * .5; free = np.clip(hl + s.C.get('tuck', 75) - 26, s.C.get("min_w", 470), s.OW - 60)
            w_ = tx.split(); L = [tx]
            if len(w_) > 1 and len(tx) > 7: k = min(range(1, len(w_)), key=lambda k: max(len(' '.join(w_[:k])), len(' '.join(w_[k:])))); L = [' '.join(w_[:k]), ' '.join(w_[k:])]
            cap = 100; wd = max(mk(l, c, 100).shape[1] - 180 for l in L); cap = int(np.clip(100 * free / wd, 56, s.C.get('cap', 170) if len(L) == 1 else s.C.get('cap', 170) * .85)); I = [mk(l, c, cap) for l in L]; g = cap * 1.36
            for m, q in enumerate(I): s.T.append((b, e, q, L[m], cap, 26 - .9 * cap, yc + (m - (len(I) - 1) / 2) * g, (X, Y, S)))
    def plan_phr(s, PH_, starts, spec, cap):  # фразы мелкими буквами на стене: место одно и то же, конец строки может заходить за голову
        import fraza; s.fr = fraza; s.P = []; out = lambda ts: next((starts[j] / s.fps + max(0, ts - a) for j, (a, b) in enumerate(s.parts) if ts < b), None) if ts < s.parts[-1][1] else (starts[-1] + len(s.M[-1])) / s.fps
        Q = [(out(p[0]), out(p[1]), *p[2:]) for p in PH_]; end = (starts[-1] + len(s.M[-1])) / s.fps
        for n, (b, e, tx, c) in enumerate(Q):
            nx = Q[n + 1][0] if n + 1 < len(Q) else 99; ti = b - .16; di = float(np.clip((e - b) * .55, .35, 1.1)); do = .5; to = min(nx - .42, max(e + .45, ti + di + .75)); to = max(to, ti + di + .2)
            f = int(np.clip((ti + to + do) / 2, 0, end - .05) * s.fps); j = max(i for i, v in enumerate(starts) if v <= f); i = min(f - starts[j], len(s.M[j]) - 1); X, Y, S = (q[i] for q in s.box[j]); yc = s.C.get('y', .3) * s.PH
            r0, r1 = (int((Y + (yc + d) / S) / s.k) for d in (-70, 70)); m = s.M[j][max(0, i - 30):i + 30:6, max(0, r0):r1] > 128; hl = np.percentile((m.argmax(2)[m.any(2)] * s.k - X) * S, 20) if m.any() else s.OW * .5
            left = s.C.get('left', 40); free = np.clip(hl + s.C.get('tuck', 22) - left, 300, 620); k = cap
            while 1:
                q, o, pad, wd = fraza.render(tx, c, k, spec, free)
                if (q.shape[0] - 2 * pad <= cap * 5.2 and wd <= free + 45) or k <= cap * .8: break
                k -= 1
            s.P.append((ti, di, to, do, q, o, k, left - pad, yc - q.shape[0] / 2, (X, Y, S)))
    def plan_two(s, PH_, starts, spec, cap, words):
        """30.12 (пользователь): МАКСИМУМ ДВЕ СТРОКИ, как у Meet1x: первая, потом вторая; пока вторая ещё идёт, первая уже сменяется следующей.
        Место на экране постоянное, конец строки может заходить за голову. words — [[слово, начало, конец], ...] источника"""
        import fraza; s.fr = fraza; s.P = []; s.fixed = True; F = fraza.font(spec, cap * 4); sp = F.getlength(' ') + cap * .1; free = s.C.get('line_w', 960) * 4; L = []
        out = lambda ts: next((starts[j] / s.fps + max(0, ts - a) for j, (a, b) in enumerate(s.parts) if ts < b), (starts[-1] + len(s.M[-1])) / s.fps)
        J = []
        for w in words: J.append(list(w)) if not w[0].startswith('-') or not J else J.__setitem__(-1, [J[-1][0] + w[0], J[-1][1], w[2]])
        words = J
        for b, e, tx, c in PH_:
            W = fraza.words(tx, c); T = [w for w in words if b - .12 <= w[1] < e]; n = len(W); nm = lambda w: ''.join(z for z in w.lower().replace('ё', 'е') if z.isalnum() or z == '#'); tm = []; q = 0
            for w, _ in W:  # часть слов в субтитрах можно пропустить: ищем каждое по порядку
                r = next((r for r in range(q, len(T)) if nm(T[r][0])[:1] == nm(w)[:1] and abs(len(nm(T[r][0])) - len(nm(w))) < 2 and nm(T[r][0])[-1:] == nm(w)[-1:]), None)
                if r is None: break
                tm.append((T[r][1], T[r][2])); q = r + 1
            if len(tm) == n: pass
            else:  # слов в расшифровке другое число — делим время по длине слов
                l = np.cumsum([0] + [len(w) + 1 for w, _ in W]) / sum(len(w) + 1 for w, _ in W); tm = [(b + (e - b) * l[i], b + (e - b) * l[i + 1]) for i in range(n)]; print('время по длине:', tx, n, len(T))
            i = 0; col = lambda w, k: 'green' if isinstance(c, str) and any(z.isdigit() for z in w) else k  # числа — зелёные
            for P in tx.split('|'):  # «|» — где кончается строка; слишком длинная переносится сама
                m = i + len(P.split())
                fr = min(free, s.room(out(tm[i][0]), out(tm[m - 1][1]) + .3, cap) * 4 - cap * .4) / s.C.get('squeeze', 1) if s.C.get('fit', 1) else free  # место до головы + пара букв; squeeze .8 — строка может стать мельче до 0,8, лишь бы фраза не рвалась
                for q in fraza.wrap(W[i:m], F, sp, fr): L.append([out(tm[i][0]), out(max(tm[i + len(q) - 1][1], tm[i][0] + .1)), ' '.join(w for w, _ in q), [col(w, k) for w, k in q], 'cyan' in [k for _, k in q]]); i += len(q)
        slot = 0; G = []
        for n, l in enumerate(L):
            if n and (l[4] != L[n - 1][4] or l[0] - L[n - 1][1] > .7): slot = 0  # пауза или заговорил другой — снова с верхней строки
            G.append(slot); slot ^= 1
        lh = cap * (spec[2] if len(spec) > 2 else 1.5); yc = s.C.get('y', .3) * s.PH; left = s.anchor() if s.C.get('side') == 'right' else s.C.get('left', 40); end = (starts[-1] + len(s.M[-1])) / s.fps
        for n, (b, e, tx, C, who) in enumerate(L):
            q, o, pad, wd = fraza.render(tx.replace(' ', '|') if len(set(C)) > 1 else tx, C if len(set(C)) > 1 else C[0], cap, spec, 9999); z = 1.
            if s.C.get('lefts'): left = [v for u, v in s.C['lefts'] if u <= max(b, 0)][-1]  # lefts [[сек ролика, отступ], ...] — место текста меняется по ходу
            if (s.C.get('side') == 'right' or s.C.get('front')) and wd > s.C.get('right', s.OW - 12) - left: z = (s.C.get('right', s.OW - 12) - left) / wd; q = cv2.resize(q, None, fx=z, fy=z, interpolation=cv2.INTER_AREA); o = cv2.resize(o, q.shape[1::-1]); pad *= z  # слово длиннее места — чуть мельче
            ti = b - .14; di = float(np.clip((e - b) * .8, .3, .9))
            nx = next((L[k][0] - .14 for k in range(n + 1, len(L)) if G[k] == G[n]), 99); ch = next((L[k][0] - .14 for k in range(n + 1, len(L)) if L[k][4] != who), 99)
            nx = min(nx, ch); do = .25; to = max(min(nx - .36, max(e, L[n + 1][1] if n + 1 < len(L) and L[n + 1][0] - e < .6 else e) + .7), ti + di + .12)
            s.P.append((ti, di, to, do, q, o, cap, left - pad, yc + (G[n] - .5) * lh - q.shape[0] / 2, None)); print(f'{ti:6.2f}-{to + do:6.2f} строка {G[n] + 1}: {tx}')
    def anchor(s):
        """side: right — где начинается текст: сразу за правым краем головы (камера держит этот край на месте), начало строки не прячется"""
        if not hasattr(s, 'ax'):
            yc = s.C.get('y', .3) * s.PH; e = []
            for M, (bx, by, S) in zip(s.M, s.box):
                for i in range(0, len(M), 6):
                    a, b = (max(0, int((by[i] + (yc + d) / S[i]) / s.k)) for d in (-70, 70)); q = M[i, a:b] > 128; h = q.any(1)
                    if h.any(): e.append((np.percentile(M.shape[2] - 1 - q[:, ::-1].argmax(1)[h], 80) * s.k - bx[i]) * S[i])
            print('край головы, px:', np.percentile(e, [5, 25, 50, 75, 90, 97]).astype(int)); s.ax = float(np.percentile(e, s.C.get('edge', 80))) + 16
        return s.ax
    def room(s, t0, t1, cap):
        """сколько места слева от головы, пока звучит строка (+ «tuck» — сколько может уйти за голову, около двух букв)"""
        if s.C.get('side') == 'right': return s.OW - 26 - s.anchor()
        yc = s.C.get('y', .3) * s.PH; e = []; o = 0
        for M, (bx, by, S) in zip(s.M, s.box):
            for i in range(max(0, int(t0 * s.fps) - o), min(len(M), int(t1 * s.fps) - o + 1), 4):
                a, b = (max(0, int((by[i] + (yc + d * cap) / S[i]) / s.k)) for d in (-1.3, 1.3)); q = M[i, a:b] > 128; h = q.any(1)
                if h.any(): e.append((np.median(q.argmax(1)[h]) * s.k - bx[i]) * S[i])
            o += len(M)
        return (np.percentile(e, 25) if e else s.OW) - s.C.get('left', 40) + s.C.get('tuck2', 1.7) * cap
    def text_phr(s, f, x, y, S, t):
        for ti, di, to, do, q, o, cap, px, py, A in s.P:
            if not ti - .05 < t < to + do + .4: continue
            r = s.fr.wave(q, o, cap, t, ti, di, to, do)
            if r is None: continue
            if A is None: k, dx, dy = 1, px, py
            else: X, Y, S0 = A; k = S / S0; dx, dy = (X + px / S0 - x) * S, (Y + py / S0 - y) * S
            r = cv2.warpAffine(r, np.float32([[k, 0, dx], [0, k, dy]]), (s.OW, s.PH), flags=cv2.INTER_LINEAR)
            if s.C.get('halo'):  # мягкая тень вокруг букв
                a = cv2.GaussianBlur(cv2.resize(r[..., 3], None, fx=.125, fy=.125, interpolation=cv2.INTER_AREA), (0, 0), cap * .07) / 255; f = f * (1 - s.C['halo'] * np.clip(cv2.resize(a, (s.OW, s.PH)) * 1.7, 0, 1))[..., None]
            f = r[..., :3] + f * (1 - r[..., 3:] / 255)
        return f
    def put(s, im, j, i, t, wave):
        PR = hasattr(s, 'P'); A = [] if PR else [q for q in s.T if q[0] <= t < q[1] - 1e-6]
        if not A and not PR: return im
        x, y, S = (q[i] for q in s.box[j]); f = im.astype(np.float32)
        if s.C.get('soft'): f = cv2.resize(cv2.GaussianBlur(cv2.resize(f, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA), (0, 0), s.C['soft'] / 4), (s.OW, s.PH), interpolation=cv2.INTER_CUBIC)  # комната чуть не в фокусе
        if s.C.get('dim'): f = f * (1 - s.C['dim'])  # комната темнее, стример прежний
        if PR: f = s.text_phr(f, x, y, S, t)
        for b, e, q, tx, cap, px, yc, (X, Y, S0) in A:
            q = wave(q, tx, t, b, e, cap); k = S / S0; h, w = q.shape[:2]  # текст «приклеен» к стене: едет вместе с комнатой
            r = cv2.warpAffine(q, np.float32([[k, 0, (X + px / S0 - x) * S], [0, k, (Y + (yc - h / 2) / S0 - y) * S]]), (s.OW, s.PH), flags=cv2.INTER_LINEAR); f = r[..., :3] + f * (1 - r[..., 3:] / 255)
        if s.C.get('front'): return np.clip(f, 0, 255).astype(np.uint8)  # текст поверх всего: сзади прохожие, маска цепляет и их
        m = cv2.warpAffine(s.M[j][i], np.float32([[S * s.k, 0, -x * S], [0, S * s.k, -y * S]]), (s.OW, s.PH), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)[..., None] / 255
        m = np.clip((m - .12) / .76, 0, 1); return np.clip(im * m + f * (1 - m), 0, 255).astype(np.uint8)
