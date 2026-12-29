"""Маска человека для «субтитров за спиной» (30.12): нейросеть RobustVideoMatting (rvm_mobilenetv3_fp32.onnx, GitHub PeterL1n).
matte.run(src, a, b, fps, out) → файл .npy uint8 [кадры, 540, 960]; лежит во временной папке, в git не кладём."""
import os, sys, subprocess, numpy as np
MODEL = '/home/user/models/rvm_mobilenetv3_fp32.onnx'; URL = 'https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx'
def run(src, a, b, fps, out, w=960, h=540, thr=4, ds=.375):
    import onnxruntime as ort
    if not os.path.exists(MODEL): os.makedirs(os.path.dirname(MODEL), exist_ok=True); subprocess.run(['curl', '-sSfL', '-o', MODEL, URL], check=True)
    o = ort.SessionOptions(); o.intra_op_num_threads = thr; N = ort.InferenceSession(MODEL, o)
    pre = min(a, .4)  # разгон: сети нужно несколько кадров, чтобы «узнать» человека
    P = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', str(a - pre), '-t', str(b - a + pre + .1), '-i', src, '-vf', f'fps={fps},scale={w}:{h}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    r = [np.zeros((1, 1, 1, 1), np.float32)] * 4; n = int(round((b - a) * fps)); sk = int(round(pre * fps)); M = np.zeros((n, h, w), np.uint8); i = -sk
    while i < n:
        q = P.stdout.read(w * h * 3)
        if len(q) < w * h * 3: break
        x = np.frombuffer(q, np.uint8).reshape(h, w, 3).astype(np.float32).transpose(2, 0, 1)[None] / 255
        _, pha, *r = N.run(None, {'src': x, 'r1i': r[0], 'r2i': r[1], 'r3i': r[2], 'r4i': r[3], 'downsample_ratio': np.float32([ds])})
        if i >= 0: M[i] = (pha[0, 0] * 255).astype(np.uint8)
        i += 1
    P.kill()
    if 0 < i < n: M[i:] = M[i - 1]
    np.save(out, M); return M
if __name__ == '__main__': run(sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), int(sys.argv[4]), sys.argv[5], thr=int(sys.argv[6]) if len(sys.argv) > 6 else 4)
