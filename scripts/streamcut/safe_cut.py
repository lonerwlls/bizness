# ПРАВИЛО 23.12 (пользователь): слова не обрываются ни в начале, ни в конце фразы.
# Двигает края кусков в ближайшую тишину и оставляет запас; где тишины нет — предупреждает: резать надо в другом месте.
#   python3 scripts/streamcut/safe_cut.py spec.json   -> проверить склейки, ничего не меняя
import sys, json, subprocess, numpy as np
SR, H = 16000, 160  # шаг 10 мс
def level(src, a, b):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), '-t', str(b - a), '-i', src, '-af', 'highpass=f=90', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(r, np.float32); n = len(x) // H; e = (x[:n * H].reshape(n, H) ** 2).mean(1)
    return 10 * np.log10(np.convolve(np.pad(e, 1, mode='edge'), np.ones(3) / 3, 'valid') + 1e-10)
def fix(src, parts, back=.45, fwd=.6, pre=.08, post=.14, quiet=False):
    parts = [list(p) for p in parts]; out = []; bad = []
    for i, p in enumerate(parts):
        a, b = p[0], p[1]; t0 = max(0, a - back - .2); e = level(src, t0, b + fwd + .2); at = lambda t: int(round((t - t0) * 100)); n = len(e)
        thr = max(np.percentile(e[at(a):at(b)], 75) - 24, np.percentile(e, 3) + 4); q = e < thr
        lo = max([o[1] for j, o in enumerate(parts) if j != i and o[1] <= a + 1e-6 and a - o[1] < back] + [t0]); hi = min([o[0] for j, o in enumerate(parts) if j != i and o[0] >= b - 1e-6 and o[0] - b < fwd] + [b + fwd])
        k = at(a); stop = max(0, at(max(lo, a - back)))
        while k > stop and not q[max(0, k - 3):k + 1].all(): k -= 1
        ok = q[max(0, k - 3):k + 1].all(); g = k
        while g > 0 and k - g < 12 and e[g - 1] < thr + 6: g -= 1  # запас не заходит на предыдущее слово
        na = max(lo, min(a, t0 + k / 100 - (pre - .03)), min(a, t0 + g / 100 + .02)) if ok else a
        if not ok: bad.append((i, 'начало', a))
        k = min(at(b), n - 1); stop = min(n - 1, at(min(hi, b + fwd)))
        while k < stop and not q[k:k + 6].all(): k += 1
        ok = q[k:k + 6].all(); g = k
        while g < n - 1 and g - k < 40 and e[g + 1] < thr + 6: g += 1  # запас не заходит на следующее слово
        nb = min(hi, max(b, t0 + k / 100 + post), max(t0 + k / 100 + .03, t0 + g / 100 - .02)) if ok else b
        if not ok: bad.append((i, 'конец', b))
        out.append([round(float(na), 3), round(float(nb), 3)] + p[2:])
    if not quiet:
        for i, (p, o) in enumerate(zip(parts, out)):
            if abs(p[0] - o[0]) > .005 or abs(p[1] - o[1]) > .005: print(f'склейка {i}: {p[:2]} -> {o[:2]}')
        for i, w, t in bad: print(f'!!! кусок {i}: {w} {t} — рядом нет тишины, слово может оборваться: выбрать другое место')
    return out
if __name__ == '__main__': S = json.load(open(sys.argv[1])); fix(S['src'], S['parts'])
