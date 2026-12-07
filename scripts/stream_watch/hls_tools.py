# Работа с записью эфира Twitch по кускам плейлиста (и старые .ts, и новые fMP4 с init-*.mp4).
#   python3 hls_tools.py scan <vod_url> <папка> [шаг=120] [нач=0] [кон=всё]   → листы стоп-кадров (низкое качество)
#   python3 hls_tools.py cut  <vod_url> <нач_сек> <длит> <out.mp4> [качество=1080p60]  → кусок без перекодирования
#   python3 hls_tools.py audio <vod_url> <out.m4a>  → весь звук эфира (Audio_Only)
import sys, os, re, subprocess, urllib.request, tempfile
from urllib.parse import urljoin
from concurrent.futures import ThreadPoolExecutor

UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'}
def _get(u, timeout=60): return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=timeout).read()

def playlist(url, q):
    u = subprocess.check_output(['yt-dlp', '--no-warnings', '-f', q, '-g', url], text=True).strip().splitlines()[0]
    base = u.rsplit('/', 1)[0] + '/'; txt = _get(u).decode()
    segs = []; t = 0.0; init = None
    lines = txt.splitlines()
    for i, l in enumerate(lines):
        m = re.match(r'#EXT-X-MAP:URI="([^"]+)"', l)
        if m: init = m.group(1)
        if l.startswith('#EXTINF:'):
            d = float(l[8:].split(',')[0]); name = lines[i + 1]
            segs.append((t, d, urljoin(u, name), urljoin(u, init) if init else None)); t += d
    return segs

def fetch(u, tries=4):
    for k in range(tries):
        try: return _get(u)
        except Exception:
            if '-muted' not in u and u.endswith('.mp4') is False: pass
            if k == tries - 1:
                alt = re.sub(r'(\d+)\.(ts|mp4)$', r'\1-muted.\2', u)  # заглушённые куски
                if alt != u: return _get(alt)
                raise

def grab_bytes(segs, a, b):
    sel = [s for s in segs if s[0] + s[1] > a and s[0] < b]
    with ThreadPoolExecutor(8) as ex: parts = list(ex.map(lambda s: fetch(s[2]), sel))
    out = b''; cur_init = None
    for s, p in zip(sel, parts):
        if s[3] and s[3] != cur_init: out += fetch(s[3]); cur_init = s[3]
        out += p
    return out, (sel[0][0] if sel else a)

if __name__ == '__main__':
    cmd, url = sys.argv[1], sys.argv[2]
    if cmd == 'scan':
        out = sys.argv[3]; step = int(sys.argv[4]) if len(sys.argv) > 4 else 120
        segs = playlist(url, '360p/480p/160p'); dur = segs[-1][0] + segs[-1][1]
        a = int(sys.argv[5]) if len(sys.argv) > 5 else 0; b = int(sys.argv[6]) if len(sys.argv) > 6 else int(dur)
        os.makedirs(f'{out}/f', exist_ok=True)
        def one(t):
            o = f'{out}/f/{t:06d}.jpg'
            if os.path.exists(o): return
            try:
                data, t0 = grab_bytes(segs, t, t + 0.5)
                with tempfile.NamedTemporaryFile(suffix='.mp4', delete=False) as f: f.write(data); tf = f.name
                subprocess.run(['ffmpeg', '-loglevel', 'quiet', '-y', '-ss', str(max(0, t - t0)), '-i', tf, '-frames:v', '1', '-vf', 'scale=320:-1', o]); os.remove(tf)
            except Exception as e: print('fail', t, e)
        with ThreadPoolExecutor(6) as ex: list(ex.map(one, range(a, b, step)))
        from PIL import Image, ImageDraw
        fs = sorted(os.listdir(f'{out}/f')); per = 48
        for k in range(0, len(fs), per):
            ch = fs[k:k + per]; sheet = Image.new('RGB', (320 * 6, 180 * 8))
            for j, n in enumerate(ch):
                im = Image.open(f'{out}/f/{n}').resize((320, 180)); d = ImageDraw.Draw(im); t = int(n[:6])
                d.rectangle((0, 0, 92, 20), fill=(0, 0, 0)); d.text((4, 4), f'{t // 3600}:{t % 3600 // 60:02d}:{t % 60:02d}', fill=(255, 255, 0))
                sheet.paste(im, (320 * (j % 6), 180 * (j // 6)))
            sheet.save(f'{out}/sheet_{k // per:02d}.jpg', quality=85)
        print('ok', len(fs))
    elif cmd == 'cut':
        a, d, o = float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]; q = sys.argv[6] if len(sys.argv) > 6 else '1080p60/best'
        segs = playlist(url, q); data, t0 = grab_bytes(segs, a, a + d)
        with tempfile.NamedTemporaryFile(suffix='.mp4', delete=False) as f: f.write(data); tf = f.name
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', f'{a - t0:.3f}', '-i', tf, '-t', str(d), '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-c:a', 'aac', '-b:a', '192k', o], check=True); os.remove(tf)
        print('ok', o)
    elif cmd == 'copy':  # copy <url> <нач> <длит> <out.mp4> — без перекодирования (лучшее качество); печатает, с какой секунды эфира начинается файл
        a, d, o = float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]; q = sys.argv[6] if len(sys.argv) > 6 else '1080p60/best'
        segs = playlist(url, q); data, t0 = grab_bytes(segs, a, a + d)
        with tempfile.NamedTemporaryFile(suffix='.mp4', delete=False) as f: f.write(data); tf = f.name
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', tf, '-c', 'copy', '-movflags', '+faststart', o], check=True); os.remove(tf)
        print('ok', o, 'start', t0)
    elif cmd == 'audio':  # audio <url> <out.wav> [нач] [кон] → wav 16 кГц моно (для поиска громких мест и расшифровки)
        o = sys.argv[3]; segs = playlist(url, 'Audio_Only/160p/360p'); dur = segs[-1][0] + segs[-1][1]
        a0 = float(sys.argv[4]) if len(sys.argv) > 4 else 0; b0 = float(sys.argv[5]) if len(sys.argv) > 5 else dur
        parts = []
        for a in range(int(a0), int(b0), 600):
            b = min(a + 600, b0); data, t0 = grab_bytes(segs, a, b)
            with tempfile.NamedTemporaryFile(suffix='.mp4', delete=False) as f: f.write(data); tf = f.name
            pw = f'{o}.{a}.wav'
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', f'{a - t0:.3f}', '-i', tf, '-t', f'{b - a:.3f}', '-vn', '-ac', '1', '-ar', '16000', pw], check=True); os.remove(tf); parts.append(pw)
            print('chunk', a, flush=True)
        lst = o + '.txt'; open(lst, 'w').write(''.join(f"file '{os.path.abspath(x)}'\n" for x in parts))
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', o], check=True)
        for x in parts: os.remove(x)
        os.remove(lst); print('ok', o, a0)
