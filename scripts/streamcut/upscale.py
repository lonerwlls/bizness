# Апскейл куска видео нейросетью Real-ESRGAN (realesr-general-x4v3, лёгкая модель, работает на процессоре).
# python3 upscale.py <in.mp4> <start> <dur> <x> <y> <w> <h> <out.mkv> [fps=30]
# Вырезает прямоугольник (x,y,w,h) из видео, увеличивает в 4 раза, пишет без потерь (ffv1).
import sys, subprocess, numpy as np, torch, torch.nn as nn, torch.nn.functional as F, time, os
src, st, du = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
x, y, w, h = map(int, sys.argv[4:8]); w -= w % 2; h -= h % 2; out = sys.argv[8]; fps = sys.argv[9] if len(sys.argv) > 9 else '30'
W = os.environ.get('ESRGAN_W', '/home/user/models/realesr-general-x4v3.pth')

class SRVGG(nn.Module):
    def __init__(s, nf=64, nc=32, up=4):
        super().__init__(); s.up = up
        b = [nn.Conv2d(3, nf, 3, 1, 1), nn.PReLU(nf)]
        for _ in range(nc): b += [nn.Conv2d(nf, nf, 3, 1, 1), nn.PReLU(nf)]
        b += [nn.Conv2d(nf, 3 * up * up, 3, 1, 1)]; s.body = nn.ModuleList(b); s.ps = nn.PixelShuffle(up)
    def forward(s, t):
        o = t
        for m in s.body: o = m(o)
        return s.ps(o) + F.interpolate(t, scale_factor=s.up, mode='nearest')

torch.set_num_threads(os.cpu_count()); torch.set_grad_enabled(False)
net = SRVGG(); sd = torch.load(W, map_location='cpu'); net.load_state_dict(sd.get('params', sd)); net.eval()
dec = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-ss', str(st), '-i', src, '-t', str(du), '-vf', f'crop={w}:{h}:{x}:{y},fps={fps}',
                        '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w * 4}x{h * 4}', '-r', fps, '-i', '-',
                        '-c:v', 'ffv1', '-pix_fmt', 'yuv444p', out], stdin=subprocess.PIPE)
n = 0; t0 = time.time(); fs = w * h * 3
while True:
    buf = dec.stdout.read(fs)
    if len(buf) < fs: break
    a = torch.from_numpy(np.frombuffer(buf, np.uint8).reshape(h, w, 3).copy()).permute(2, 0, 1)[None].float() / 255
    o = net(a).clamp(0, 1)[0].permute(1, 2, 0).mul(255).round().byte().numpy()
    enc.stdin.write(o.tobytes()); n += 1
    if n % 100 == 0: print(f'{n} кадров, {(time.time() - t0) / n:.2f} с/кадр', flush=True)
enc.stdin.close(); enc.wait(); print('ok', out, n, 'кадров')
