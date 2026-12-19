#!/usr/bin/env python3
"""Режет картинку персонажа (фон уже вырезан, *_k.png) на части для «куклы».
python3 scripts/anc_rig.py gosha
Выход: public/anc/rig/<name>/*.png + rig.json (рамки частей в координатах исходной картинки)."""
import sys, json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

CFG = {
    "gosha": dict(
        src="public/anc/chars/gosha_k.png", W=768, H=1376,
        skin_box=(368, 438, 400, 458),
        neck_cut=652, neck_fill=[(318, 590), (452, 590), (462, 668), (306, 668)],
        arm_l=[(300, 645), (70, 645), (70, 1065), (222, 1065), (226, 992), (258, 795), (276, 738)],
        arm_r=[(492, 655), (712, 640), (712, 1065), (560, 1065), (548, 1000), (522, 800), (504, 706)],
        sh_l=(262, 712, 34), sh_r=(506, 718, 30),
        leg_top=955, leg_row=1082, hip_split=384, legs_bottom=1300, torso_bottom=1078,
        brows=[(236, 361, 358, 404), (408, 361, 527, 404)],
        eyes=[(246, 400, 352, 500), (416, 400, 524, 500)],
        mouth=(316, 526, 462, 588),
        mouth_anchor=(388, 548),
        elbow_y=852,
    ),
    "kid": dict(
        src="public/anc/chars/kid_k.png", W=768, H=1376,
        skin_box=(370, 455, 395, 475),
        neck_cut=636, neck_fill=[(330, 600), (440, 600), (450, 680), (320, 680)],
        arm_l=[(290, 650), (55, 650), (55, 1060), (214, 1060), (218, 965), (242, 860), (258, 790), (276, 730)],
        arm_r=[(490, 650), (725, 650), (725, 1060), (560, 1060), (555, 965), (530, 860), (512, 800), (505, 740)],
        sh_l=(270, 722, 30), sh_r=(500, 722, 30),
        leg_top=990, leg_row=1110, hip_split=384, legs_bottom=1300, torso_bottom=1062, low=985,
        tunic="kid", arm_no_tunic=True, brow_largest=True, tun_dil=10,
        brows=[(240, 368, 352, 418), (418, 368, 528, 418)],
        eyes=[(248, 411, 349, 504), (421, 411, 522, 504)],
        erase=[(335, 380, 432, 425), (290, 515, 325, 575), (465, 515, 495, 575), (405, 470, 440, 500), (330, 470, 360, 500)],
        mouth=(312, 518, 480, 598),
        mouth_anchor=(395, 555),
        elbow_y=850,
    ),
}

def save(img, box, path):
    img.crop(box).save(path)

def main(name):
    c = CFG[name]
    out = f"public/anc/rig/{name}"; os.makedirs(out, exist_ok=True)
    im = Image.open(c["src"]).convert("RGBA")
    A = np.asarray(im).copy()
    W, H = im.size
    rgb = A[..., :3].astype(int); al = A[..., 3]
    x0, y0, x1, y1 = c["skin_box"]
    skin = tuple(int(v) for v in np.median(rgb[y0:y1, x0:x1].reshape(-1, 3), axis=0))
    print("skin", skin)
    def polymask(pts):
        m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).polygon(pts, fill=255); return np.asarray(m) > 0
    yy, xx = np.mgrid[0:H, 0:W]
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    dark = (r < 115) & (g < 90)
    if c.get("tunic") == "kid":
        tunic = (b < 135) & (g > 120) & (r > 150) & (r - g < 60) & ~dark
        lab, n = ndimage.label(tunic); sz = ndimage.sum(tunic, lab, range(1, n + 1))
        tunic = lab == (int(np.argmax(sz)) + 1)
    else:
        tunic = (r > 110) & (g < 150) & (r - b > 45) & ~dark
    tunic = ndimage.binary_fill_holes(tunic | (dark & ndimage.binary_dilation(tunic, iterations=c.get("tun_dil", 4)))) & (al > 8)
    rig = {"W": W, "H": H, "skin": skin, "parts": {}}
    def part(key, mask, box=None):
        P = A.copy(); P[..., 3] = np.where(mask, P[..., 3], 0)
        ys, xs = np.where(P[..., 3] > 8)
        bx = box or (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
        Image.fromarray(P).crop(bx).save(f"{out}/{key}.png")
        rig["parts"][key] = bx
        return P
    # ── руки
    ml, mr = polymask(c["arm_l"]), polymask(c["arm_r"])
    ml &= yy >= c["neck_cut"] - 10; mr &= yy >= c["neck_cut"] - 10
    if c.get("arm_no_tunic"):
        tn = ndimage.binary_dilation(tunic, iterations=2); ml &= ~tn; mr &= ~tn
    part("arm_l", ml); part("arm_r", mr)
    ey = c["elbow_y"]
    for k, m in (("arm_l", ml), ("arm_r", mr)):
        part(k + "_up", m & (yy < ey + 16)); part(k + "_lo", m & (yy >= ey - 16))
    # ── ноги: ниже подола; вверх продлеваем «трубку» по строке leg_row
    L = A.copy()
    row = L[c["leg_row"]].copy()
    for y in range(c["leg_top"], c["leg_row"]):
        L[y] = row
    lm = (yy >= c["leg_top"]) & (yy < c["legs_bottom"])
    for side, key in ((0, "leg_l"), (1, "leg_r")):
        m = lm & ((xx < c["hip_split"]) if side == 0 else (xx >= c["hip_split"]))
        P = L.copy(); P[..., 3] = np.where(m, P[..., 3], 0)
        ys, xs = np.where(P[..., 3] > 8)
        bx = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
        Image.fromarray(P).crop(bx).save(f"{out}/{key}.png"); rig["parts"][key] = bx
    # ── тело: шея (залить кожей), туника, без рук; ниже подола — только туника и её контур
    T = A.copy()
    near_tunic = ndimage.binary_dilation(tunic, iterations=6)
    tm = (yy >= c["neck_cut"]) & (yy < c["torso_bottom"]) & ~ml & ~mr
    low = yy >= c.get("low", 995)
    if c.get("arm_no_tunic"):
        tan = (b < 130) & (r > 120) & ~dark & (r - g < 75) & (al > 8)
        hem = (tan | (dark & ndimage.binary_dilation(tan, iterations=10))) & (al > 8)
        tm &= ~low | hem
    else:
        tm &= ~low | tunic | (dark & near_tunic)
    T[..., 3] = np.where(tm, T[..., 3], 0)
    TI = Image.fromarray(T); d = ImageDraw.Draw(TI)
    d.polygon(c["neck_fill"], fill=skin + (255,))
    for (sx, sy, rr) in (c["sh_l"], c["sh_r"]):
        d.ellipse((sx - rr, sy - rr, sx + rr, sy + rr), fill=skin + (255,))
    # туника поверх залитых плеч/шеи — вернуть исходные пиксели туники и контура в верхней части
    TA = np.asarray(TI).copy()
    keep = tm & (al > 8) & (yy >= c["neck_cut"]) & (tunic | dark)
    TA[keep] = A[keep]
    ys, xs = np.where(TA[..., 3] > 8)
    bx = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    Image.fromarray(TA).crop(bx).save(f"{out}/torso.png"); rig["parts"]["torso"] = bx
    # ── голова: всё выше линии шеи; черты лица — отдельно, под ними кожа
    hm = yy < c["neck_cut"]
    Hd = A.copy(); Hd[..., 3] = np.where(hm, Hd[..., 3], 0)
    feat = {}
    for i, (bx0, by0, bx1, by1) in enumerate(c["brows"]):
        m = np.zeros((H, W), bool); m[by0:by1, bx0:bx1] = True
        m &= (rgb.sum(-1) < 330) & (al > 8)
        lab, n = ndimage.label(m)
        if n > 1:
            sizes = ndimage.sum(m, lab, range(1, n + 1))
            if c.get("brow_largest"): m = lab == (int(np.argmax(sizes)) + 1)
            else: m = np.isin(lab, [i + 1 for i, z in enumerate(sizes) if z > 50])
        feat[f"brow_{'lr'[i]}"] = m
    for i, (bx0, by0, bx1, by1) in enumerate(c["eyes"]):
        e = Image.new("L", (W, H), 0); ImageDraw.Draw(e).ellipse((bx0 - 3, by0 - 3, bx1 + 3, by1 + 3), fill=255)
        feat[f"eye_{'lr'[i]}"] = np.asarray(e) > 0
    mx0, my0, mx1, my1 = c["mouth"]
    m = np.zeros((H, W), bool); m[my0:my1, mx0:mx1] = True
    nonskin = np.abs(rgb - np.array(skin)).sum(-1) > 45
    m &= nonskin & (al > 8)
    feat["mouth0"] = m
    for k, m in feat.items():
        P = A.copy(); P[..., 3] = np.where(m, P[..., 3], 0)
        ys, xs = np.where(P[..., 3] > 8)
        bx = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
        Image.fromarray(P).crop(bx).save(f"{out}/{k}.png"); rig["parts"][k] = bx
        grow = ndimage.binary_dilation(m, iterations=6 if k.startswith("brow") else (5 if k.startswith("eye") else 4))
        if k.startswith("brow") and c.get("brow_largest"): grow &= yy >= rig["parts"][k][1] + 1
        Hd[grow & hm, :3] = skin
    # стереть мелкие остатки черт (морщинки, уголки рта), кроме носа и румянца
    for (ex0, ey0, ex1, ey1) in c.get("erase", []):
        m = np.zeros((H, W), bool); m[ey0:ey1, ex0:ex1] = True
        Hc = Hd[..., :3].astype(int)
        blush = (Hc[..., 0] > 220) & (Hc[..., 1] < 150) & (Hc[..., 2] > 110)
        m &= (np.abs(Hc - np.array(skin)).sum(-1) > 40) & ~blush
        Hd[m, :3] = skin
    ys, xs = np.where(Hd[..., 3] > 8)
    bx = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    Image.fromarray(Hd).crop(bx).save(f"{out}/head.png"); rig["parts"]["head"] = bx
    rig["mouth_anchor"] = c["mouth_anchor"]
    json.dump(rig, open(f"{out}/rig.json", "w"), indent=1)
    print("ok", list(rig["parts"]))

def mouths():
    """Рты: из листа частей и листа эмоций, каждый — отдельный png, центр = центр рта."""
    out = "public/anc/rig/mouths"; os.makedirs(out, exist_ok=True)
    P = Image.open("public/anc/chars/gosha_parts_k.png")
    E = Image.open("public/anc/chars/gosha_emo_k.png")
    boxes = {
        "line": (P, (76, 674, 178, 690), 1.25), "smile": (P, (233, 665, 341, 700), 1.25),
        "open": (P, (388, 657, 500, 719), 1.25), "wide": (P, (557, 655, 688, 717), 1.2),
        "o": (P, (759, 664, 827, 716), 1.1), "O": (P, (915, 655, 971, 720), 1.15),
        "teeth": (P, (1037, 658, 1170, 716), 1.15), "sad": (P, (1213, 671, 1320, 713), 1.2),
        "wavy": (E, (650, 440, 726, 464), 2.3), "grit": (E, (398, 670, 468, 706), 2.3),
    }
    info = {}
    for k, (img, bx, sc) in boxes.items():
        cr = img.crop(bx)
        cr = cr.resize((int(cr.width * sc), int(cr.height * sc)), Image.LANCZOS)
        cr.save(f"{out}/{k}.png"); info[k] = [cr.width, cr.height]
    json.dump(info, open(f"{out}/mouths.json", "w"))
    print("mouths", info)

if __name__ == "__main__":
    if sys.argv[1] == "mouths": mouths()
    else: main(sys.argv[1])
