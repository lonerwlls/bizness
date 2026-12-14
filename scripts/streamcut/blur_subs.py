# Размыть вшитые субтитры чужого ролика (белый мелкий текст в любом месте кадра).
# python3 blur_subs.py <src> <start> <dur> <out.mp4> [мин_выс=14] [макс_выс=48]
# Ищем строки почти белого текста: после горизонтального «склеивания» — полоса высотой 14–48 px и шириной ≥3 высот.
import sys, subprocess, numpy as np, cv2
src, a, d, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
hmin = int(sys.argv[5]) if len(sys.argv) > 5 else 14; hmax = int(sys.argv[6]) if len(sys.argv) > 6 else 48
W, H = map(int, subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', src], text=True).split(',')[:2])
fps = subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', src], text=True).strip()
rd = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', str(a), '-t', str(d), '-i', src, '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
wr = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', fps, '-i', '-',
                       '-ss', str(a), '-t', str(d), '-i', src, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-crf', '10', '-preset', 'fast',
                       '-c:a', 'copy', '-shortest', out], stdin=subprocess.PIPE)
n = W * H * 3; prev = []; k = 0
while True:
    b = rd.stdout.read(n)
    if len(b) < n: break
    f = np.frombuffer(b, np.uint8).reshape(H, W, 3).copy()
    g = cv2.cvtColor(f, cv2.COLOR_BGR2HSV)
    m = ((g[..., 2] > 215) & (g[..., 1] < 40)).astype(np.uint8) * 255
    # белые буквы тонкие: убираем крупные белые пятна (рубашки, небо) — оставляем только «тонкое» (открытие с большим ядром убирает текст)
    big = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)); thin = cv2.subtract(m, big)
    line = cv2.morphologyEx(thin, cv2.MORPH_CLOSE, np.ones((5, 25), np.uint8))
    nb, lab, st, _ = cv2.connectedComponentsWithStats(line)
    boxes = []
    for i in range(1, nb):
        x, y, w, h, area = st[i]
        dens = thin[y:y + h, x:x + w].mean() / 255
        if hmin <= h <= hmax and w >= 3 * h and 0.08 < dens < 0.6: boxes.append((x, y, w, h))
    cur = boxes + [bx for bx, age in prev]  # держим рамку ещё 6 кадров (буквы мигают/входят)
    for x, y, w, h in cur:
        p = 8; x0, y0 = max(0, x - p), max(0, y - p); x1, y1 = min(W, x + w + p), min(H, y + h + p)
        # закрашиваем сами буквы по соседним пикселям (inpaint) — без серых плашек; маска — все светлые пиксели в рамке
        roi = f[y0:y1, x0:x1]; hv = cv2.cvtColor(roi, cv2.COLOR_BGR2HSV)
        mm = ((hv[..., 2] > 150) & (hv[..., 1] < 70)).astype(np.uint8) * 255
        mm = cv2.dilate(mm, np.ones((5, 5), np.uint8))
        f[y0:y1, x0:x1] = cv2.inpaint(roi, mm, 5, cv2.INPAINT_TELEA)
    prev = [(bx, age + 1) for bx, age in prev if age < 6] + [(bx, 0) for bx in boxes]
    wr.stdin.write(f.tobytes()); k += 1
wr.stdin.close(); wr.wait(); print('frames', k)
