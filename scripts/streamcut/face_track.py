# Слежение камерой за головой стримера (как в примерах пользователя): находим лицо (OpenCV Haar: анфас + профиль),
# сглаживаем путь (камера плывёт мягко, без дёрганий, с «мёртвой зоной»), режем окно 4:5 вокруг лица.
# track(src, start, dur, region=(x,y,w,h)) -> список центров (cx, cy, size) по кадрам 30 к/с в координатах исходника
# render_follow(src, start, dur, out_w, out_h, path, zoom=1.0, region=None) -> пишет поток кадров в ffmpeg (stdin) — см. pipe_frames
import subprocess, numpy as np, cv2, os

CASC = [cv2.CascadeClassifier(os.path.join(cv2.data.haarcascades, f)) for f in
        ('haarcascade_frontalface_default.xml', 'haarcascade_profileface.xml')]

def _read(src, start, dur, w, h, fps=30, scale=None):
    vf = f'fps={fps}' + (f',scale={scale[0]}:{scale[1]}' if scale else '')
    p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-ss', str(start), '-t', str(dur), '-i', src, '-vf', vf,
                          '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
    W, H = scale or (w, h); n = W * H * 3
    while True:
        b = p.stdout.read(n)
        if len(b) < n: break
        yield np.frombuffer(b, np.uint8).reshape(H, W, 3)

def probe(src):
    o = subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', src], text=True)
    return tuple(map(int, o.strip().split(',')[:2]))

_YN = None
def detect(img):  # нейросеть YuNet (29.12): видит лицо боком, в шапке, закрытое рукой; старый поиск — запасной
    global _YN; m = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'yunet.onnx')
    if not os.path.exists(m): return detect_old(img)
    if _YN is None: _YN = cv2.FaceDetectorYN.create(m, '', (img.shape[1], img.shape[0]), .55)
    _YN.setInputSize((img.shape[1], img.shape[0])); r = _YN.detect(img)[1]
    return None if r is None else max((tuple(x[:4]) + (x[14],) for x in r), key=lambda x: x[2] * x[3] * x[4])[:4]
def detect_old(img):
    g = cv2.equalizeHist(cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)); best = None
    for k, c in enumerate(CASC):
        for flip in ((False, True) if k == 1 else (False,)):
            gg = cv2.flip(g, 1) if flip else g
            fs = c.detectMultiScale(gg, 1.12, 5, minSize=(int(g.shape[0] * 0.08),) * 2)
            for (x, y, w, h) in fs:
                if flip: x = g.shape[1] - x - w
                if best is None or w * h > best[2] * best[3]: best = (x, y, w, h)
    return best

def track(src, start, dur, fps=30, every=2):
    W, H = probe(src); sw = 480; sh = int(H * sw / W) // 2 * 2; k = W / sw
    raw = []
    for i, fr in enumerate(_read(src, start, dur, W, H, fps, (sw, sh))):
        if i % every == 0:
            d = detect(fr); raw.append((i, None if d is None else ((d[0] + d[2] / 2) * k, (d[1] + d[3] / 2) * k, d[2] * k)))
        n = i + 1
    t = np.arange(n); pts = [(i, v) for i, v in raw if v]
    if not pts: return np.tile([W / 2, H / 2, H * 0.3], (n, 1)), 0.0
    xs = np.interp(t, [i for i, _ in pts], [v[0] for _, v in pts])
    ys = np.interp(t, [i for i, _ in pts], [v[1] for _, v in pts])
    ss = np.interp(t, [i for i, _ in pts], [v[2] for _, v in pts])
    # убрать выбросы (ложные «лица») медианой, затем мягко сгладить
    def med(a, r=7): p = np.pad(a, r, mode='edge'); return np.array([np.median(p[j:j + 2 * r + 1]) for j in range(len(a))])
    def smooth(a, r): p = np.pad(a, r, mode='edge'); kk = np.hanning(2 * r + 3)[1:-1]; kk /= kk.sum(); return np.convolve(p, kk, 'valid')
    xs, ys, ss = smooth(med(xs, 10), 30), smooth(med(ys, 10), 30), smooth(med(ss, 20), 60)
    # «операторская» плавность: мёртвая зона (мелкие покачивания головы камера не повторяет) + мягкая пружина
    def follow(a, dead, k=0.06):
        o = np.empty_like(a); c = a[0]; v = 0.0
        for j, x in enumerate(a):
            d = x - c; d = 0.0 if abs(d) < dead else d - np.sign(d) * dead
            v = 0.82 * v + k * d; c += v; o[j] = c
        return smooth(o, 12)
    xs, ys = follow(xs, H * 0.025), follow(ys, H * 0.02)
    return np.stack([xs, ys, ss], 1), len(pts) / max(len(raw), 1)

def windows(path, W, H, out_aspect=4 / 5, face_frac=0.36, eye_y=0.40):
    # окно вокруг лица: высота окна ≈ size/face_frac, лицо на ~40% от верха; не выходит за кадр
    res = []
    for cx, cy, s in path:
        h = min(H, max(s / face_frac, H * 0.45)); w = h * out_aspect
        if w > W: w = W; h = w / out_aspect
        x = np.clip(cx - w / 2, 0, W - w); y = np.clip(cy - eye_y * h, 0, H - h)
        res.append((x, y, w, h))
    return res

_NET = None
def _esrgan():
    global _NET
    if _NET is None:
        import torch
        code = open(os.path.join(os.path.dirname(__file__), 'upscale.py')).read()
        code = code[code.index('class SRVGG'):code.index('torch.set_num_threads')]
        ns = {'nn': torch.nn, 'F': torch.nn.functional, 'torch': torch}; exec(code, ns)
        net = ns['SRVGG'](); sd = torch.load('/home/user/models/realesr-general-x4v3.pth', map_location='cpu')
        net.load_state_dict(sd.get('params', sd)); net.eval(); torch.set_grad_enabled(False); torch.set_num_threads(os.cpu_count()); _NET = net
    return _NET

def enhance(crop, out_w, out_h, mix=0.75):
    """Против «пикселей»: лёгкое шумоподавление → Real-ESRGAN ×4 с ~2/3 размера → в размер кадра;
    смешиваем с обычным увеличением (mix — доля нейросети), чтобы кожа не была «пластиковой»."""
    import torch
    net = _esrgan(); iw, ih = int(out_w * 0.375) // 2 * 2, int(out_h * 0.375) // 2 * 2
    dn = cv2.fastNlMeansDenoisingColored(crop, None, 3, 3, 5, 15)
    small = cv2.resize(dn, (iw, ih), interpolation=cv2.INTER_AREA)
    t = torch.from_numpy(small[..., ::-1].copy()).permute(2, 0, 1)[None].float() / 255
    e = (net(t).clamp(0, 1)[0].permute(1, 2, 0).numpy()[..., ::-1] * 255).astype(np.float32)
    e = cv2.resize(e, (out_w, out_h), interpolation=cv2.INTER_AREA)
    l = cv2.resize(crop, (out_w, out_h), interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
    return np.clip(e * mix + l * (1 - mix), 0, 255).astype(np.uint8)

def windows_native(path, W, H, out_w, out_h, win=None):
    """Без растягивания: окно ровно размером выходной картинки (1 пиксель трансляции = 1 пиксель ролика),
    камера плывёт за головой по горизонтали и чуть по вертикали в пределах кадра."""
    ww, wh = win or (out_w, out_h)  # win — размер окна в трансляции, если форма не помещается 1:1 по высоте
    res = []
    for cx, cy, s in path:
        x = np.clip(cx - ww / 2, 0, W - ww); y = np.clip(cy - 0.40 * wh, 0, H - wh)
        res.append((x, y, ww, wh))
    return res

def enhance_full(crop, out_w, out_h, mix=0.5):
    """19.12 (выбрано пользователем, вариант 3): нейросеть по кадру в ПОЛНОМ размере окна (без уменьшения —
    поэтому кожа не восковая), ×4 → в размер кадра, смесь 50/50 с обычным увеличением. Возвращает (кадр, слой деталей)."""
    import torch
    net = _esrgan()
    t = torch.from_numpy(crop[..., ::-1].copy()).permute(2, 0, 1)[None].float() / 255
    # 22.12: bf16 + channels_last — в ~4 раза быстрее, разница с fp32 ~0,16 из 255
    net.to(memory_format=torch.channels_last); t = t.to(memory_format=torch.channels_last)
    with torch.autocast('cpu', dtype=torch.bfloat16): r = net(t).float()
    e = (r.clamp(0, 1)[0].permute(1, 2, 0).numpy()[..., ::-1] * 255).astype(np.float32)
    e = cv2.resize(e, (out_w, out_h), interpolation=cv2.INTER_AREA)
    l = cv2.resize(crop, (out_w, out_h), interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
    d = (e - l) * mix
    return np.clip(l + d, 0, 255).astype(np.uint8), d

def pipe_frames(src, start, dur, out_w, out_h, wins, stdin, fps=30, hq=False):
    W, H = probe(src); det = None
    for i, fr in enumerate(_read(src, start, dur, W, H, fps)):
        x, y, w, h = wins[min(i, len(wins) - 1)]
        # субпиксельный кроп через аффинное преобразование — камера плывёт без ступенек
        if hq == 'full':  # нейросеть на каждом 2-м кадре, на остальных — тот же слой деталей поверх обычного увеличения
            cw, ch = int(round(w)), int(round(h))
            M = np.array([[1, 0, -x], [0, 1, -y]], np.float32)
            crop = cv2.warpAffine(fr, M, (cw, ch), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
            if i % 2 == 0 or det is None: o, det = enhance_full(crop, out_w, out_h)
            else:
                l = cv2.resize(crop, (out_w, out_h), interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
                o = np.clip(l + det, 0, 255).astype(np.uint8)
        elif hq:  # вырезаем окно в исходном разрешении (субпиксельно), затем увеличиваем нейросетью
            cw, ch = int(round(w)), int(round(h))
            M = np.array([[1, 0, -x], [0, 1, -y]], np.float32)
            crop = cv2.warpAffine(fr, M, (cw, ch), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
            o = enhance(crop, out_w, out_h)
        else:
            M = np.array([[out_w / w, 0, -x * out_w / w], [0, out_h / h, -y * out_h / h]], np.float32)
            o = cv2.warpAffine(fr, M, (out_w, out_h), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT)
        stdin.write(o.tobytes())
