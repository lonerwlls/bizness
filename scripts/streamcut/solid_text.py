# Стиль субтитров «solid» — по образцу канала itsnarezko (22.12): залитые узкие жирные буквы, один цвет на фразу,
# косые блики внутри, светлая кромка, мягкое свечение того же цвета, тень для читаемости, лёгкая перспектива.
# phrase(text, color, cap) → RGBA (cap — высота заглавной буквы в пикселях)
import os, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../shorts/fonts/Oswald.ttf')
# цвет: (тёмный тон, основной, светлый блик, свечение)
PAL = {'orange': ((255, 146, 0), (255, 180, 40), (255, 224, 125), (255, 122, 0)),
       'blue': ((10, 115, 255), (70, 178, 255), (170, 230, 255), (0, 95, 255)),
       'pink': ((225, 30, 170), (245, 75, 200), (255, 165, 235), (225, 0, 150)),
       'green': ((0, 185, 80), (40, 225, 115), (160, 255, 195), (0, 190, 75)),
       'purple': ((165, 35, 255), (195, 85, 255), (238, 185, 255), (165, 0, 255)),
       'violet': ((120, 60, 235), (155, 100, 255), (220, 195, 255), (110, 40, 235)),
       'sky': ((25, 130, 245), (70, 170, 255), (190, 228, 255), (15, 110, 245)),
       'cyan': ((0, 190, 205), (45, 225, 235), (180, 255, 255), (0, 175, 200)),
       'red': ((235, 20, 35), (255, 65, 65), (255, 165, 150), (230, 0, 20)),
       'yellow': ((255, 205, 0), (255, 226, 50), (255, 246, 160), (255, 190, 0)),
       'lime': ((150, 225, 0), (185, 245, 45), (228, 255, 155), (130, 215, 0)),
       'white': ((225, 228, 235), (248, 249, 252), (255, 255, 255), (150, 170, 210))}

def _font(px):
    f = ImageFont.truetype(FONT, px); f.set_variation_by_axes([700]); return f

def phrase(text, color='orange', cap=104, seed=3, persp=0.05, mkfont=None, SS=2):  # color — один цвет или список по буквам; mkfont(высота) — другой шрифт
    c = cap * SS
    if mkfont: f = mkfont(c)
    else: f = _font(1000); b = f.getbbox('Н'); f = _font(int(1000 * c / (b[3] - b[1])))
    tr = c * 0.045; pad = int(c * 0.9); x = pad; pos = []
    for ch in text.upper(): pos.append(x); x += f.getlength(ch) + (tr if ch != ' ' else 0)
    W, H = int(x + pad), int(c + 2 * pad)
    m = Image.new('L', (W, H)); d = ImageDraw.Draw(m)
    for ch, px in zip(text.upper(), pos): d.text((px, pad + c), ch, font=f, fill=255, anchor='ls')
    m = np.asarray(m, np.float32) / 255
    m = np.clip((cv2.GaussianBlur(m, (0, 0), c * 0.014) - 0.5) * 4 + 0.5, 0, 1)  # чуть скруглить углы
    if isinstance(color, str): dk, md, lt, gl = (np.array(v, np.float32) / 255 for v in PAL[color])
    else: ix = np.clip(np.searchsorted(np.array(pos), np.arange(W) + c * .2, 'right') - 1, 0, len(pos) - 1); dk, md, lt, gl = (np.array([PAL[k][j] for k in color], np.float32)[ix][None] / 255 for j in range(4))
    # косые полосы света разной ширины
    rng = np.random.default_rng(seed); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    u = xx + 0.45 * yy; n = rng.random(int((W + H) / (c * 0.28)) + 4).astype(np.float32)
    s = np.interp(u / (c * 0.28), np.arange(len(n)), n); n2 = rng.random(int((W + H) / (c * 0.9)) + 4)
    s = np.clip(0.5 * s + 0.5 * np.interp(u / (c * 0.9), np.arange(len(n2)), n2), 0, 1); s = np.clip((s - 0.32) / 0.36, 0, 1)[..., None]
    body = np.where(s < .5, dk + (md - dk) * s * 2, md + (lt - md) * (s * 2 - 1) * 0.75)
    inner = cv2.erode(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * int(c * .022) + 1,) * 2))
    edge = np.clip(m - cv2.GaussianBlur(inner, (0, 0), c * .012), 0, 1)[..., None]
    body = body + (lt - body) * edge * 0.75
    out = np.zeros((H, W, 3), np.float32); A = np.zeros((H, W, 1), np.float32)
    def over(rgb, a):
        nonlocal out, A
        a = a if a.ndim == 3 else a[..., None]; out = rgb * a + out * (1 - a); A = a + A * (1 - a)  # premultiplied
    sh = np.roll(cv2.GaussianBlur(m, (0, 0), c * .09), int(c * .05), 0); over(np.zeros(3, np.float32), np.clip(sh * 1.1, 0, .85))
    over(gl, np.clip(cv2.GaussianBlur(m, (0, 0), c * .22) * .5, 0, 1)); over(gl, np.clip(cv2.GaussianBlur(m, (0, 0), c * .06) * .8, 0, 1))
    over(body, m)
    im = np.dstack([out, A])
    gx, gy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))  # лёгкий изгиб строки
    im = cv2.remap(im, gx, gy + c * .05 * np.cos((gx / W - .5) * 2 * np.pi) - c * .025, cv2.INTER_LINEAR)
    k = persp * c  # лёгкая перспектива: края чуть крупнее центра справа/слева
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [W, 0], [W, H], [0, H]]), np.float32([[0, k], [W, 0], [W, H], [0, H - k]]))
    im = cv2.warpPerspective(im, M, (W, H), flags=cv2.INTER_LINEAR); im = cv2.resize(im, (W // SS, H // SS), interpolation=cv2.INTER_AREA)
    im[..., :3] /= np.maximum(im[..., 3:], 1e-4)
    return Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8), 'RGBA')
