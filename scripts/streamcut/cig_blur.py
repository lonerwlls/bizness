# Размыть сигарету/вейп в кадре (правило 11.12: запрещённое размываем, момент оставляем).
# python3 cig_blur.py <src> <start> <dur> <out.mp4> [x0,y0,x1,y1 — где искать] [--test кадр_сек ...]
# Ищем тонкую светлую «палочку»: почти белые пиксели, вытянутое пятно 25–200 px. Найденное место сильно размываем
# (с запасом), рамку держим ещё ~0,4 с, чтобы не мигало. Видео без потерь (crf 10), звук копируется.
import sys, subprocess, numpy as np, cv2
args = [a for a in sys.argv[1:] if not a.startswith('--')]
src, a, d, out = args[0], float(args[1]), float(args[2]), args[3]
roi = tuple(map(int, args[4].split(','))) if len(args) > 4 else None
W, H = map(int, subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', src], text=True).split(',')[:2])
fps_s = subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', src], text=True).strip()
fps = eval(fps_s); HOLD = int(0.4 * fps)
CASC = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'); FACE = [None]

def find(f, k=0):
    x0, y0, x1, y1 = roi or (0, 0, W, H)
    if k % 6 == 0:  # лицо: блики на лбу/глазах/бандане — не сигарета
        gr = cv2.cvtColor(cv2.resize(f, (W // 2, H // 2)), cv2.COLOR_BGR2GRAY)
        fs = CASC.detectMultiScale(gr, 1.1, 5, minSize=(60, 60))
        if len(fs): FACE[0] = max(fs, key=lambda r: r[2] * r[3]) * 2
    g = cv2.cvtColor(f[y0:y1, x0:x1], cv2.COLOR_BGR2HSV)
    m = ((g[..., 2] > 185) & (g[..., 1] < 55)).astype(np.uint8) * 255
    big = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((11, 11), np.uint8)); thin = cv2.subtract(m, big)
    nb, lab, st, _ = cv2.connectedComponentsWithStats(thin)
    out = []
    for i in range(1, nb):
        x, y, w, h, area = st[i]
        L = max(w, h)
        if area < 40 or L < 25 or L > 220: continue
        ys, xs = np.where(lab[y:y + h, x:x + w] == i)
        pts = np.stack([xs, ys], 1).astype(np.float32)
        (cx, cy), (rw, rh), ang = cv2.minAreaRect(pts)
        lo, sh = max(rw, rh), max(1.0, min(rw, rh))
        if lo / sh >= 4 and sh <= 14:
            gx, gy = x + x0 + w / 2, y + y0 + h / 2
            if FACE[0] is not None:
                fx, fy, fw, fh = FACE[0]
                if fx - 0.1 * fw <= gx <= fx + 1.1 * fw and fy - 0.35 * fh <= gy <= fy + 0.62 * fh: continue
            out.append((x + x0, y + y0, w, h))
    return out

if '--test' in sys.argv:
    ts = [float(t) for t in sys.argv[sys.argv.index('--test') + 1:]]
    for t in ts:
        f = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a + t), '-i', src, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
        f = np.frombuffer(f, np.uint8).reshape(H, W, 3).copy(); bs = find(f)
        for x, y, w, h in bs: cv2.rectangle(f, (x, y), (x + w, y + h), (0, 0, 255), 3)
        cv2.imwrite(f'{out}_{t:.1f}.jpg', cv2.resize(f, (W // 2, H // 2))); print(t, bs)
    sys.exit()

rd = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', str(a), '-t', str(d), '-i', src, '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
wr = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', fps_s, '-i', '-',
                       '-ss', str(a), '-t', str(d), '-i', src, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-crf', '10', '-preset', 'fast',
                       '-c:a', 'copy', '-shortest', out], stdin=subprocess.PIPE)
n = W * H * 3; prev = []; k = 0; hits = 0
while True:
    b = rd.stdout.read(n)
    if len(b) < n: break
    f = np.frombuffer(b, np.uint8).reshape(H, W, 3).copy()
    bs = find(f, k); hits += bool(bs)
    for x, y, w, h in bs + [bx for bx, age in prev]:
        p = 28; x0, y0 = max(0, x - p), max(0, y - p); x1, y1 = min(W, x + w + p), min(H, y + h + p)
        r = f[y0:y1, x0:x1]; bl = cv2.GaussianBlur(r, (0, 0), 14)
        msk = np.zeros(r.shape[:2], np.float32); cv2.rectangle(msk, (p // 2, p // 2), (r.shape[1] - p // 2, r.shape[0] - p // 2), 1, -1)
        msk = cv2.GaussianBlur(msk, (0, 0), 6)[..., None]  # мягкий край
        f[y0:y1, x0:x1] = (bl * msk + r * (1 - msk)).astype(np.uint8)
    prev = [(bx, age + 1) for bx, age in prev if age < HOLD] + [(bx, 0) for bx in bs]
    wr.stdin.write(f.tobytes()); k += 1
wr.stdin.close(); wr.wait(); print('frames', k, 'with cig', hits)
