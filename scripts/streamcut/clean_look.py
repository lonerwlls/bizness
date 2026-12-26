# «Чистый вид» (выбран пользователем 26.12, как у @trendsetter2k): цвета стрима, чуть контраста и резкости, кожа без лишней красноты.
# Без фильтра, пыли, бликов, виньетки. Картинка из трансляции 1:1, без растягивания.
import numpy as np, cv2
X = np.arange(256) / 255
def _lut(p): return (np.interp(X, *zip(*p)) * 255).round().astype(np.uint8)
def make(o=None):
    o = o or {}; L = _lut(o.get('curve', [[0, 0], [.1, .055], [.25, .185], [.5, .475], [.75, .765], [1, .99]])); red = o.get('red', .14); sh = o.get('sharp', .5); cl = o.get('clarity', .1); gain = o.get('gain', 1.)
    if gain != 1: L = cv2.LUT(np.clip(np.arange(256) * gain, 0, 255).astype(np.uint8).reshape(1, 256), L).ravel()
    def f(im):
        im = cv2.LUT(im, L); h, w = im.shape[:2]
        s = cv2.resize(im, (w // 4, h // 4), interpolation=cv2.INTER_AREA); c = cv2.cvtColor(s, cv2.COLOR_BGR2HSV).astype(np.float32); H = c[..., 0] * 2; S = c[..., 1] / 255
        k = np.clip(1 - np.minimum(H, 360 - H) / 28, 0, 1) * (S < .75) * (S > .12); k = cv2.GaussianBlur(k.astype(np.float32), (0, 0), 3) * red
        lo = cv2.GaussianBlur(s, (0, 0), 3.5)
        lo = cv2.resize(lo, (w, h), interpolation=cv2.INTER_LINEAR); k = cv2.resize(k, (w, h))[..., None]
        x = im.astype(np.float32); x = x + sh * (x - cv2.GaussianBlur(im, (0, 0), 1.1)) + cl * (x - lo)
        g = (x @ np.float32([.114, .587, .299]))[..., None]; x += (g - x) * k
        return np.clip(x, 0, 255).astype(np.uint8)
    return f
