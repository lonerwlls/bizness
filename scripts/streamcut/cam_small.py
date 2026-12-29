# cam_small.py вход выход_без_расширения начало длит x,y,w,h(камера) x,y,w,h(экран) [ширина=720] [ai: "1.5-14,38-43" — секунды выхода, где вебку целиком улучшает нейросеть; all — везде]
# экран «-» — на экране ничего нет: вебка одна во всю ширину квадрата, сверху и снизу её размытие
# Вид Мокривского: сверху вебка поменьше на своём размытии, снизу то, на что он реагирует; слова (.json рядом) сдвигаются. ИИ — Real-ESRGAN на 100%, на лицо и всю комнату (решение пользователя 29.12)
import sys, os, json, subprocess
f, o, a, d, c, s = sys.argv[1:7]; a, d = float(a), float(d); W = int(sys.argv[7]) if len(sys.argv) > 7 else 720; ai = sys.argv[8] if len(sys.argv) > 8 else ''
DK = os.environ.get('DK', '1')  # яркость нижнего экрана: пёстрый или белый — 0.4–0.6, чтобы читались субтитры
x, y, w, h = map(int, c.split(',')); w -= w % 2; h -= h % 2; solo = s == '-'; W = 1080 if solo else W; sx, sy, sw, sh = (0, 0, 2, 2) if solo else map(int, s.split(',')); H = min(1080, round(W * h / w / 2) * 2); B = 1080 - H
cam = ['-ss', str(a), '-t', str(d), '-i', f]; src = f'[0:v]crop={w}:{h}:{x}:{y}'; tmp = o + '.cam.mkv'
if ai:
    import numpy as np, cv2, torch, openvino as ov, openvino.opset13 as op  # pip install openvino: в 7 раз быстрее torch
    sd = torch.load('/home/user/models/realesr-general-x4v3.pth', map_location='cpu'); sd = {k: v.float().numpy() for k, v in sd.get('params', sd).items()}
    P = op.parameter([1, 3, h, w], np.float32); q = P
    for i in sorted({int(k.split('.')[1]) for k in sd}):
        v = sd[f'body.{i}.weight']; q = op.add(op.convolution(q, op.constant(v), [1, 1], [1, 1], [1, 1], [1, 1]), op.constant(sd[f'body.{i}.bias'].reshape(1, -1, 1, 1))) if v.ndim == 4 else op.prelu(q, op.constant(v))
    net = ov.Core().compile_model(ov.Model([op.depth_to_space(q, 'depth_first', 4)], [P]), 'CPU', {'INFERENCE_NUM_THREADS': int(os.environ.get('T', 4)), 'INFERENCE_PRECISION_HINT': 'bf16'})
    sp = [(-1, 1e9)] if ai == 'all' else [tuple(map(float, p.split('-'))) for p in ai.split(',')]
    R = subprocess.Popen(['ffmpeg', '-v', 'error', *cam, '-vf', f'fps=60,crop={w}:{h}:{x}:{y}', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
    Q = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '60', '-i', '-', '-c:v', 'libx264', '-preset', 'ultrafast', '-qp', '4', tmp], stdin=subprocess.PIPE)
    i = n = 0; last = None; prev = None
    while True:
        b = R.stdout.read(w * h * 3)
        if len(b) < w * h * 3: break
        g = np.frombuffer(b, np.uint8).reshape(h, w, 3); t = i / 60
        if any(p <= t <= q for p, q in sp):
            # вебка 30 к/с: считаем каждый второй кадр
            if last is None or i % 2 == 0 and (prev is None or np.abs(g.astype(np.int16) - prev).mean() > .15):
                z = g[:, :, ::-1].transpose(2, 0, 1)[None].astype(np.float32) / 255; u = net(z)[0][0] + z[0].repeat(4, 1).repeat(4, 2); u = (u.clip(0, 1) * 255).round().astype(np.uint8).transpose(1, 2, 0)[:, :, ::-1]
                last = cv2.resize(u, (W, H), interpolation=cv2.INTER_AREA); prev = g.astype(np.int16); n += 1
                if n % 100 == 0: print(f'{o} ИИ {n} кадров, {t:.0f} с', flush=True)
            r = last
        else: last = prev = None; r = cv2.resize(g, (W, H), interpolation=cv2.INTER_LANCZOS4)
        Q.stdin.write(r.tobytes()); i += 1
    Q.stdin.close(); Q.wait()
top = '[1:v]null[t]' if ai else f'[a]scale={W}:{H}:flags=lanczos,cas=0.35[t]'
fc = (f'[0:v]fps=60,split={2 if ai else 3}' + ('' if ai else '[a0]') + '[g][b];' + ('' if ai else f'[a0]crop={w}:{h}:{x}:{y}[a];') + top + f';[g]crop={w}:{h}:{x}:{y},scale=108:-2,scale=1080:{H}:force_original_aspect_ratio=increase,crop=1080:{H},gblur=25,eq=brightness=-0.12[k];'
      f'[k][t]overlay=(W-w)/2:0[p];[b]crop={sw}:{sh}:{sx}:{sy},scale=1080:{B}:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:{B},colorchannelmixer=rr={DK}:gg={DK}:bb={DK}[u];[p][u]vstack,setsar=1,format=yuv420p[v]')
if solo: fc = f'[1:v]split[t][g];[g]scale=108:-2,scale=1080:1080:force_original_aspect_ratio=increase,crop=1080:1080,gblur=25,colorchannelmixer=rr=.45:gg=.45:bb=.45[k];[k][t]overlay=0:(H-h)/2,setsar=1,format=yuv420p[v]'  # только с ai
subprocess.run(['ffmpeg', '-v', 'error', '-y', *cam, *(['-i', tmp] if ai else []), '-filter_complex', fc, '-map', '[v]', '-map', '0:a', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '11', '-c:a', 'aac', '-b:a', '256k', '-shortest', o + '.mp4'], check=True)
if ai: os.remove(tmp)
json.dump([[t, p - a, q - a] for t, p, q in json.load(open(f[:-4] + '.json')) if p >= a and q <= a + d], open(o + '.json', 'w'), ensure_ascii=False)
