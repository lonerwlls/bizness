# Смайлик из открытого набора Microsoft Fluent Emoji 3D (MIT) → синий, как в стиле itsnarezko.
# python3 emoji_blue.py вход.png выход.png
import sys, cv2, numpy as np
a = cv2.imread(sys.argv[1], -1); h = cv2.cvtColor(a[..., :3], cv2.COLOR_BGR2HSV).astype(np.float32); H, S, V = h[..., 0], h[..., 1], h[..., 2]
m = ((H < 36) & (S > 60) & (V > 110)) | ((H > 165) & (S > 50) & (S < 185) & (V > 200))
m = cv2.GaussianBlur(m.astype(np.float32), (0, 0), .7)[..., None]
l = V / 255; t = np.clip((np.where(H > 90, 0, H) - 5) / 20, 0, 1)
b = np.dstack([150 + 105 * t, 45 + 85 * t ** 1.5, 5 + 45 * t ** 2]) * l[..., None]
cv2.imwrite(sys.argv[2], np.dstack([a[..., :3] * (1 - m) + b * m, a[..., 3]]).clip(0, 255).astype(np.uint8))
