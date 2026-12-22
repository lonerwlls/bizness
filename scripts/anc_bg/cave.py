# Пещера и ущелье для глав 3–8: форма из объёмного поля (воздух < 0) → сетка, фототекстуры камня (Poly Haven, CC0).
# SHOT=… python cave.py OUTDIR SCALE SPP  → SHOT_cold.png (луна/полумрак), SHOT_warm.png (свет факела), SHOT_depth.png
import bpy, sys, math, os, random, numpy as np
from mathutils import Vector
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from skimage import measure
OUT, SCALE, SPP = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); SHOT = os.environ['SHOT']; A = '/opt/bl/assets/'; T = '/opt/bl/tex/'
clip = lambda a: np.clip(a, 0, 1)
def smin(a, b, k): h = clip(.5 + .5 * (b - a) / k); return b * (1 - h) + a * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def ell(X, Y, Z, c, r): return (np.sqrt(((X - c[0]) / r[0]) ** 2 + ((Y - c[1]) / r[1]) ** 2 + ((Z - c[2]) / r[2]) ** 2) - 1) * min(r)
def box(X, Y, Z, c, r, k=.15): q = [np.abs(X - c[0]) - r[0] + k, np.abs(Y - c[1]) - r[1] + k, np.abs(Z - c[2]) - r[2] + k]; return np.sqrt(sum(np.maximum(a, 0) ** 2 for a in q)) + np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0) - k
W = np.sin
# имя: границы, шаг, поле, камера (место, наклон°, поворот°, мм), тёплый свет, холодный свет, сила неровностей, вода
def slope(X, Y, Z): h = X * .42 - .5 + .10 * W(X * 3.1) ; return np.maximum(-Y + 5.0 + .45 * W(X * .7) - (Z - h) * .28, 0) * -1 * 0 + smax(h - Z, Y - 5.4 - .5 * W(X * .8 + 1) - (Z - h) * .22, .5)
def mouth(X, Y, Z):
    w = Y - 7.4 - .5 * W(X * .6 + 2) - Z * .22; hole = smax(np.sqrt(((X + .3) / .95) ** 2 + ((Z - .75) / 1.35) ** 2) * .95 - .95, 5 - Y, .2); return smax(-Z, smin(w, hole, .35), .15)
def gexit(X, Y, Z):
    w = Y - 7.0 - .7 * W(X * .5 + .4) - Z * .5 + 1.1 * np.exp(-((X - 2.6) / 1.2) ** 2 - (Z / 1.6) ** 2); hole = smax(np.sqrt(((X - .2 - Z * .12) / .62) ** 2 + ((Z - .7) / 1.5) ** 2) * .62 - .62, 4.5 - Y, .2); return smax(-Z - .05 * X, smin(w, hole, .3), .15)
def gallery(X, Y, Z): c = Y - 4.9 - .5 * W(X * .55 + 1.5); return smax(smax(-Z, Z - 3.1 - .35 * W(X * .8) + (Y - 2) * .12, .5), np.maximum(c + np.abs(Z - 1.3) * .22, -Y - 3.2), .45)
def rift(X, Y, Z):  # в стене — узкая щель
    s = smax(np.abs(X + .35 + .16 * W(Z * 2.3) + .1 * W(Z * 5)) - .36 * clip(1.18 - Z / 3.2), 3 - Y, .12); return np.minimum(gallery(X, Y, Z), smax(smax(s, Z - 2.75, .2), -Z, .1))
def slit(X, Y, Z): c = .35 * W(Y * .5) * clip((Y - 2) / 3); return smax(smax(np.abs(X - c + .12 * W(Z * 1.7 + 1)) - (.66 + .12 * W(Y * 1.3) + clip((1.6 - Y) / 1.6) * 1.2), -Z, .2), Z - 4.4, .8)
def out(X, Y, Z): r = 1.55 + .15 * W(Y * 1.1) + clip((2 - Y) / 2) * .8 - clip((Y - 5) / 3) * .35; return smax(np.minimum(np.sqrt((X / r) ** 2 + ((Z - 1.05) / (r * .95)) ** 2) * 1.2 - 1.2, 9.0 - Y), -Z, .15)
def pool(X, Y, Z): return smax(smax(-Z + .55 * clip(1.15 - np.sqrt(((X + .1) / 1.9) ** 2 + ((Y - 3.0) / 1.25) ** 2)) * -1.6, Z - 3.2, .3), Y - 5.6 - .4 * W(X), .5)
def ledge(X, Y, Z):
    f = 0 * X; sh = 1.75 * clip((X - .55 - .22 * W(Y * 1.2) + .1 * W(Y * 3.1)) / .22); return smax(smax(f + sh - Z, Z - 4.3 - .3 * W(Y), .4), np.abs(X - .2 - .5 * W(Y * .28)) - 2.9 + .3 * W(Y * 1.7) + np.abs(Z - 2) * .15, .5)
def chamber(X, Y, Z): e = ell(X, Y, Z, (0, 2.9, 1.0), (4.4, 4.0, 2.8)); p = .5 * clip(1.1 - np.sqrt(((X + 2.35) / 1.25) ** 2 + ((Y - 4.6) / .8) ** 2)) * 1.6; return smax(smin(e, np.sqrt((X - 3.2) ** 2 / .5 + (Z - .9) ** 2 / 1.7) * .8 - .8 + clip(2 - Y), .4), -Z - p, .15)
def den(X, Y, Z):
    e = ell(X, Y, Z, (0, 6.0, 1.2), (7.5, 5.6, 3.6)); h = [np.sqrt(((X - a) / r) ** 2 + ((Z - .7) / (r * 1.05)) ** 2) * r - r + clip(8 - Y) for a, r in ((-3.9, 1.0), (-.6, 1.25), (3.2, .95))]
    for q in h: e = smin(e, q, .3)
    return smax(e, -Z, .15)
def dawnslit(X, Y, Z): c = .22 * W(Y * .6) * clip((Y - 1) / 3); return smax(smax(smax(np.abs(X - c + .15 * W(Z * 1.5 + 2)) - (.5 + .1 * W(Y * 1.9) + clip((Y - 6) / 5) * .5 + clip((1.8 - Y) / 1.8) * 1.3), -Z - clip((Y - 3) / 5) * -.5, .15), Z - 2.7 - .2 * W(Y * 1.4), .5), Y - 40, .1)
def face(X, Y, Z): return smax(Y - 1.9 - .16 * W(X * 1.7) - .1 * W(Z * 2.2), -Z - .9, .2)
def stone(X, Y, Z): return -smax(ell(X, Y, Z, (0, 0, .62), (.95, .75, .72)), -Z + .02, .15)
def floor(X, Y, Z): return -Z + .03 * W(X * 2) * W(Y * 1.7)
CAM = dict(stone=((-1.6, 1.6), (-1.4, 1.4), (-.4, 1.9), .02, stone, ((0, -4.2, 1.0), 86, 0, 50), (-1.6, -2.0, 2.2), 'moon', .45, None),
  floor=((-5, 5), (.2, 12), (-.5, .7), .05, floor, ((0, .8, 1.7), 66, 0, 31), (.6, 3.0, 1.5), 'moon', .3, None),slope=((-6, 7.5), (-2, 7), (-4, 6.5), .055, slope, ((.3, -3.6, 1.7), 84, 0, 26), (.8, 1.2, 1.9), 'moon', 1, None),
  mouth=((-6.5, 6.5), (-1, 14), (-.6, 6.4), .06, mouth, ((0, -.2, 1.55), 91, 0, 28), (.4, 3.6, 1.8), 'moon', 1, None),
  gexit=((-6.5, 6.5), (-1, 13), (-.8, 7), .06, gexit, ((0, -.2, 1.5), 92, 0, 28), (0, 0, 9), 'dawn', 1, None),
  gallery=((-5.5, 5.5), (-2.6, 6.6), (-.5, 3.9), .045, gallery, ((0, -1.3, 1.45), 90, 0, 26), (.3, 1.4, 1.7), 'dim', 1, None),
  rift=((-5.5, 5.5), (-2.6, 9.5), (-.5, 3.9), .045, rift, ((0, -1.3, 1.45), 90, 0, 26), (.6, 1.4, 1.6), 'dim', 1, None),
  slit=((-2.6, 2.6), (-.6, 13), (-.5, 4.8), .04, slit, ((0, -.4, 1.5), 91, 0, 24), (.1, 4.3, 2.0), 'top', .5, None),
  out=((-3.2, 3.2), (-.8, 9.2), (-.5, 3.4), .045, out, ((0, -.6, 1.35), 90, 0, 26), (.2, 1.2, 1.3), 'mouthlight', .8, None),
  pool=((-4.5, 4.5), (-.6, 6.6), (-1.6, 3.6), .045, pool, ((0, -.2, 1.9), 66, 0, 28), (.6, 2.4, 1.3), 'dim', .8, -.12),
  ledge=((-4, 4), (-.6, 15), (-.5, 5), .05, ledge, ((.1, -.4, 2.75), 80, 4, 24), (1.7, 3.6, 3.0), 'far', 1, None),
  chamber=((-5, 5), (-1.4, 7.6), (-1.2, 4.2), .045, chamber, ((0, .5, 1.5), 86, 0, 22), (.4, 2.5, 1.9), 'dim', 1, -.08),
  den=((-8, 8), (-.2, 13), (-.5, 5.4), .065, den, ((0, .7, 1.6), 88, 0, 24), (.2, 3.0, 1.9), 'dim', 1, None),
  dawnslit=((-2.4, 2.4), (-.5, 12), (-.5, 3.4), .04, dawnslit, ((0, -.3, 1.45), 90, 0, 24), (.1, 2.0, 1.5), 'dawnend', .5, None),
  face=((-2.6, 2.6), (-.5, 2.8), (-1.2, 2.6), .025, face, ((0, -.3, .7), 90, 0, 30), (.6, .6, 1.5), 'moon', .5, None))
bx, by, bz, st, fn, camp, warm, cold, amp, water = CAM[SHOT]; SEED = sorted(CAM).index(SHOT) * 7 + 3; rng = np.random.default_rng(SEED); random.seed(SEED)
ax = [np.arange(a, b, st, dtype=np.float32) for a, b in (bx, by, bz)]; X, Y, Z = np.meshgrid(*ax, indexing='ij'); f = fn(X, Y, Z).astype(np.float32)
def vnoise(scale, sq=1):  # плавный объёмный шум
    sh = [max(4, int((a[-1] - a[0]) / (scale * (sq if i == 2 else 1))) + 4) for i, a in enumerate(ax)]; g = rng.standard_normal(sh).astype(np.float32)
    co = [(a - a[0]) / (scale * (sq if i == 2 else 1)) + 1 for i, a in enumerate(ax)]; return nd.map_coordinates(g, np.meshgrid(*co, indexing='ij'), order=3 if f.size < 6e6 else 2, mode='nearest')
near = np.abs(f) < .9; P = np.stack([X[near], Y[near], Z[near]], 1)
def cells(size, sq=1.0):  # грани и трещины
    lo, hi = P.min(0) - size, P.max(0) + size; n = np.ceil((hi - lo) / (size * np.array([1, 1, sq]))).astype(int); g = np.stack(np.meshgrid(*[np.arange(k) for k in n], indexing='ij'), -1).reshape(-1, 3)
    pt = lo + (g + rng.random(g.shape)) * size * np.array([1, 1, sq]); w = np.array([1, 1, 1 / sq]); d, i = cKDTree(pt * w).query(P * w, k=2, workers=-1); nrm = rng.standard_normal((len(pt), 3)); nrm /= np.linalg.norm(nrm, axis=1)[:, None]
    return ((P - pt[i[:, 0]]) * nrm[i[:, 0]]).sum(1) / size + rng.standard_normal(len(pt))[i[:, 0]] * .35, clip((d[:, 1] - d[:, 0]) / size * 5)
d = np.zeros_like(f); d += vnoise(1.1) * .13 + vnoise(.45, .7) * .055 + vnoise(.17) * .016
c1, e1 = cells(.85, .6); c2, e2 = cells(.3, .7); q = c1 * .17 + c2 * .045 + (1 - e1) * -.05 + (1 - e2) * -.015
flat = clip((Z - fl_ if False else Z) / .35) if SHOT not in ('slope', 'ledge', 'face', 'stone', 'floor') else np.ones_like(Z)  # пол ровнее стен
if SHOT == 'ledge': flat = clip(np.minimum(np.abs(Z), np.abs(Z - 1.75)) / .3)
if SHOT == 'slope': flat = clip(np.abs(Z - (X * .42 - .5)) / .5)
flat = .13 + .87 * flat; d[near] += q; f = f + d * flat * amp
lb, nl = nd.label(f > 0)  # висящие в воздухе осколки убираем
if nl > 1:
    sz = np.bincount(lb.ravel()); sz[0] = 0; big = sz > (sz.max() * .5 if SHOT == 'stone' else 9e3); f[(f > 0) & ~big[lb]] = -st
if SHOT == 'stone': f = nd.gaussian_filter(f, 1.6)
v, fc, _, _ = measure.marching_cubes(np.pad(f, 1, constant_values=5 if SHOT != 'stone' else -5) if SHOT not in ('slope', 'mouth', 'gexit', 'face', 'out', 'dawnslit', 'pool', 'gallery', 'rift', 'floor') else f, 0); 
if SHOT in ('slit', 'ledge', 'chamber', 'den', 'stone'): v -= 1
v = v * st + np.array([a[0] for a in ax]); print('MESH', len(v), len(fc))
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; C = S.collection
me = bpy.data.meshes.new('rock'); me.from_pydata(v.tolist(), [], fc.tolist()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); ob = bpy.data.objects.new('rock', me); C.objects.link(ob)
def nodes(m): m.use_nodes = True; t = m.node_tree; [t.nodes.remove(n) for n in list(t.nodes)]; return t, t.nodes.new('ShaderNodeOutputMaterial')
m = bpy.data.materials.new('rock'); t, o = nodes(m); L = t.links.new; nn = t.nodes.new; ge = nn('ShaderNodeNewGeometry')
def tex(name, sc, kind='diff', cs=None):
    mp = nn('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (sc,) * 3; mp.inputs['Rotation'].default_value = (0, 0, .3); L(ge.outputs['Position'], mp.inputs[0]); i = nn('ShaderNodeTexImage'); i.image = bpy.data.images.load(f'{T}{name}_{kind}.jpg'); i.projection = 'BOX'; i.projection_blend = .35
    if kind != 'diff': i.image.colorspace_settings.name = 'Non-Color'
    L(mp.outputs[0], i.inputs[0]); return i.outputs[0]
def mixc(fac, a, b, bl='MIX'):
    x = nn('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = bl
    if isinstance(fac, (int, float)): x.inputs[0].default_value = fac
    else: L(fac, x.inputs[0])
    for k, q in ((6, a), (7, b)):
        if isinstance(q, tuple): x.inputs[k].default_value = q
        else: L(q, x.inputs[k])
    return x.outputs[2]
def mth(op, a, b=0., cl=False):
    n = nn('ShaderNodeMath'); n.operation = op; n.use_clamp = cl
    for i, q in enumerate((a, b)):
        if isinstance(q, (int, float)): n.inputs[i].default_value = q
        else: L(q, n.inputs[i])
    return n.outputs[0]
sep = nn('ShaderNodeSeparateXYZ'); L(ge.outputs['Normal'], sep.inputs[0]); up = mth('MULTIPLY', mth('SUBTRACT', sep.outputs[2], .72), 6, True)
nz = nn('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .9; nz.inputs['Detail'].default_value = 6; L(ge.outputs['Position'], nz.inputs['Vector'])
wall = mixc(mth('MULTIPLY', mth('SUBTRACT', nz.outputs[0], .42), 5, True), tex('rock_face_03', .42), tex('rock_08', .5)); wall = mixc(.45, wall, tex('rock_boulder_dry', .33), 'MULTIPLY'); wall = mixc(.0, wall, (.5, .5, .5, 1))
hs = nn('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = .62; hs.inputs['Value'].default_value = 1.5; L(wall, hs.inputs['Color']); col = mixc(up, hs.outputs[0], tex('rocky_trail', .55))
hgt = mixc(up, mixc(.5, tex('rock_face_03', .42, 'disp'), tex('rock_boulder_dry', .33, 'disp')), tex('rocky_trail', .55, 'disp')); bu = nn('ShaderNodeBump'); bu.inputs['Strength'].default_value = .9; bu.inputs['Distance'].default_value = .055; L(hgt, bu.inputs['Height'])
p = nn('ShaderNodeBsdfPrincipled'); wet = SHOT in ('pool', 'slit', 'chamber', 'ledge'); p.inputs['Roughness'].default_value = .5 if wet else .85; L(col, p.inputs['Base Color']); L(bu.outputs[0], p.inputs['Normal']); L(p.outputs[0], o.inputs[0]); me.materials.append(m)
from bpy_extras import object_utils
S.view_layers[0].update(); deps = bpy.context.evaluated_depsgraph_get()
def ground(x, y, z0=2.2):
    ok, loc, n, *_ = S.ray_cast(deps, Vector((x, y, z0)), Vector((0, 0, -1))); return (loc.z, abs(n.z)) if ok else (None, 0)
def load(aid, pick):
    with bpy.data.libraries.load(f'{A}{aid}/{aid}.blend') as (src, dst): dst.objects = [n for n in src.objects if pick(n)]
    return sorted([o_ for o_ in dst.objects if o_], key=lambda o_: o_.name)
def put(o_, x, y, s, rz=None, dz=0, z0=2.2, tilt=0):
    g, nzz = ground(x, y, z0)
    if g is None or nzz < .5: return
    n = bpy.data.objects.new(o_.name, o_.data); C.objects.link(n); n.location = (x, y, g + dz); n.scale = (s,) * 3; n.rotation_euler = (random.uniform(-tilt, tilt), random.uniform(-tilt, tilt), random.uniform(0, 6.28) if rz is None else rz); return n
small = load('namaqualand_boulders_01', lambda n: n.endswith('LOD1')); bo = load('namaqualand_boulder_02', lambda n: n.endswith('LOD1')) + load('namaqualand_boulder_05', lambda n: n.endswith('LOD0'))
z0 = 6 if SHOT in ('slope', 'mouth', 'gexit') else 2.4; mid = dict(slit=.45, dawnslit=.4, out=.8).get(SHOT, 1.2)
if SHOT not in ('face', 'stone'):
    for k in range(420 if SHOT == 'floor' else 260 if SHOT in ('mouth', 'gexit', 'slope', 'den') else 120):
        y = random.uniform(.6, by[1] - .5); x = random.uniform(bx[0], bx[1])
        if SHOT == 'pool' and abs(x + .1) < 1.7 and abs(y - 3) < 1.1: continue
        put(random.choice(small), x, y, random.uniform(.06, .28) if random.random() < .85 else random.uniform(.3, .55), dz=-.02, z0=z0)
if SHOT in ('mouth', 'gexit'):
    for x, y, s in ((-3.6, 6.2, 1.0), (2.6, 6.6, .9), (4.6, 5.0, 1.0), (-5.2, 4.6, .9), (1.7, 7.0, .5)): put(random.choice(bo), x, y, s, dz=-.12, z0=z0)
    gr = load('grass_medium_01', lambda n: n.endswith('LOD1') and 'geo' not in n) or load('grass_medium_01', lambda n: n.endswith('LOD1')); bu_ = load('searsia_lucida', lambda n: n.endswith('LOD1'))
    for k in range(420 if SHOT == 'gexit' else 160):
        x, y = random.uniform(-6, 6), random.uniform(1.5, 6.8)
        if abs(x - .1) < 1.1 or nd is None: continue
        put(random.choice(gr), x, y, random.uniform(.5, 1.2), z0=z0, tilt=.15)
    for x, y, s in ((-4.6, 6.4, .8), (5.4, 6.0, .9)): put(random.choice(bu_), x, y, s, z0=z0)
if SHOT == 'den' or SHOT == 'rift':
    br = load('dry_branches_medium_01', lambda n: True); print('BR', [(b.name, tuple(round(q, 2) for q in b.dimensions), b.type) for b in br])
    if SHOT == 'rift':
        for k in range(26): put(random.choice(br), random.uniform(-1.25, .7), random.uniform(3.5, 4.5), random.uniform(.5, .95), dz=.02 + random.random() * .42, tilt=.5)
if SHOT == 'den':  # кости
    bm = bpy.data.materials.new('bone'); t2, o2 = nodes(bm); p2 = t2.nodes.new('ShaderNodeBsdfPrincipled'); p2.inputs['Base Color'].default_value = (.62, .54, .40, 1); p2.inputs['Roughness'].default_value = .7; t2.links.new(p2.outputs[0], o2.inputs[0])
    for k in range(70):
        x, y = random.gauss(random.choice((-3, 2.4, .5)), 1.1), random.uniform(2.6, 8.5); g, _n = ground(x, y)
        if g is None: continue
        le, r_, a = random.uniform(.15, .42), random.uniform(.014, .03), random.uniform(0, 3.14); dx, dy = math.cos(a) * le / 2, math.sin(a) * le / 2
        bpy.ops.mesh.primitive_cylinder_add(radius=r_, depth=le, location=(x, y, g + r_), rotation=(math.pi / 2, 0, a + math.pi / 2)); parts = [bpy.context.object]
        for q in (-1, 1):
            for w_ in (-1, 1): bpy.ops.mesh.primitive_uv_sphere_add(radius=r_ * 1.5, location=(x + dx * q - dy / le * w_ * r_ * 2, y + dy * q + dx / le * w_ * r_ * 2, g + r_), segments=12, ring_count=8); parts.append(bpy.context.object)
        for b_ in parts: b_.data.materials.append(bm)
if water is not None:
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=2, y_subdivisions=2, size=14, location=(0, 5, water)); w_ = bpy.context.object; wm = bpy.data.materials.new('water'); t3, o3 = nodes(wm); p3 = t3.nodes.new('ShaderNodeBsdfPrincipled'); p3.inputs['Base Color'].default_value = (.012, .022, .028, 1); p3.inputs['Roughness'].default_value = .04
    n3 = t3.nodes.new('ShaderNodeTexNoise'); n3.inputs['Scale'].default_value = 5; g3 = t3.nodes.new('ShaderNodeNewGeometry'); b3 = t3.nodes.new('ShaderNodeBump'); b3.inputs['Strength'].default_value = .12; b3.inputs['Distance'].default_value = .05; t3.links.new(g3.outputs['Position'], n3.inputs['Vector']); t3.links.new(n3.outputs[0], b3.inputs['Height']); t3.links.new(b3.outputs[0], p3.inputs['Normal']); t3.links.new(p3.outputs[0], o3.inputs[0]); w_.data.materials.append(wm)
groups = {'cold': [], 'warm': []}
def light(g, kind, loc, e, col, size=.2, rot=None):
    l = bpy.data.lights.new('l', kind); l.energy = e; l.color = col; o_ = bpy.data.objects.new('l', l); o_.location = loc; C.objects.link(o_); groups[g].append(o_)
    if kind == 'POINT': l.shadow_soft_size = size
    if kind == 'AREA': l.size = size
    if kind == 'SUN': l.angle = size
    if rot: o_.rotation_euler = [math.radians(a) for a in rot]
    return o_
cx, cy, cz = camp[0]; BL = (.42, .63, 1)
light('warm', 'POINT', warm, dict(den=260, slit=70, dawnslit=60, out=80, ledge=130, face=26, pool=60, mouth=230, slope=300, stone=150, floor=60).get(SHOT, 120), (1, .46, .16), .12); light('warm', 'POINT', (cx, cy + .2, cz + .6), dict(den=60, slope=90, mouth=70, face=3).get(SHOT, 12), (1, .5, .22), .4)
if cold == 'moon': light('cold', 'SUN', (0, 0, 9), 2.3, BL, .03, (38, -34, 0)); light('cold', 'SUN', (0, 0, 9), (.8 if SHOT == 'stone' else .12), BL, 1.2, (62, 20, 0))
if cold == 'dawn': light('cold', 'SUN', (0, 0, 9), 2.6, (1, .58, .28), .03, (62, 0, -52)); light('cold', 'SUN', (0, 0, 9), .35, (.62, .74, 1), 1.4, (30, 20, 0))
if cold == 'dim': light('cold', 'AREA', dict(den=(-3.5, 4.5, 3.6), chamber=(-1.8, 3.2, 3.0), pool=(-2.6, 3, 2.7)).get(SHOT, (-3.8, 2.2, 2.4)), dict(den=190, chamber=80, pool=60).get(SHOT, 80), BL, 1.0, (0, -35, 0)); light('cold', 'POINT', (cx + 1.2, cy + .4, cz + .9), 9 if SHOT != 'den' else 60, BL, .8)
if cold == 'top': light('cold', 'AREA', (.2, 6.5, 4.2), 90, BL, .8, (0, 0, 0)); light('cold', 'POINT', (.1, 11, 1.6), 60, BL, .5); light('cold', 'POINT', (0, -.2, 2.4), 6, BL, .5)
if cold == 'far': light('cold', 'POINT', (-.6, 12.5, 1.9), 210, BL, .5); light('cold', 'POINT', (-.4, 1.2, 3.8), 22, BL, .8)
if cold == 'mouthlight': light('cold', 'AREA', (0, 10.5, 2.6), 420, BL, 2.4, (-72, 0, 0)); light('cold', 'POINT', (0, 0, 1.9), 5, BL, .6)
if cold == 'dawnend': light('cold', 'AREA', (0, 12.6, 1.9), 640, (1, .74, .46), 2.4, (-88, 0, 0)); light('cold', 'POINT', (0, .1, 2), 5, BL, .5)
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; bg = [n for n in w.node_tree.nodes if n.type == 'BACKGROUND'][0]; amb = {'moon': (.018, .03, .06), 'dawn': (.12, .15, .24), 'mouthlight': (.0, .0, .0)}.get(cold, (.006, .010, .018)); bg.inputs[0].default_value = (*amb, 1)
cam = bpy.data.cameras.new('c'); co_ = bpy.data.objects.new('c', cam); C.objects.link(co_); S.camera = co_; print('CAMRAY', S.ray_cast(deps, Vector(camp[0]), Vector((0, 1, 0)))[1]); co_.location = camp[0]; co_.rotation_euler = (math.radians(camp[1]), 0, math.radians(camp[2])); cam.lens = camp[3]; cam.clip_start = .02
S.render.engine = 'CYCLES'; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.max_bounces = 4; S.cycles.sample_clamp_indirect = 3; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .05; S.render.film_transparent = True; S.render.use_persistent_data = True
S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = 1920, 1080, SCALE; S.view_settings.view_transform = 'AgX'; S.view_settings.exposure = float(os.environ.get('EXP', 1.0)); S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_depth = '16'; S.render.image_settings.color_mode = 'RGBA'
for g in ('cold', 'warm'):
    if g == 'warm' and SHOT == 'gexit': continue
    for k, ls in groups.items():
        for l in ls: l.hide_render = k != g
    bg.inputs[1].default_value = 1 if g == 'cold' else 0; S.render.filepath = f'{OUT}/{SHOT}_{g}.png'; bpy.ops.render.render(write_still=True); print('DONE', g)
for ls in groups.values():
    for l in ls: l.hide_render = True
dm = bpy.data.materials.new('depth'); t, o = nodes(dm); cd = t.nodes.new('ShaderNodeCameraData'); dv = t.nodes.new('ShaderNodeMath'); dv.operation = 'DIVIDE'; dv.inputs[1].default_value = 16; t.links.new(cd.outputs['View Z Depth'], dv.inputs[0]); e = t.nodes.new('ShaderNodeEmission'); t.links.new(dv.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], o.inputs[0])
S.view_layers[0].material_override = dm; S.render.film_transparent = False; bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = 1; S.view_settings.view_transform = 'Raw'; S.view_settings.exposure = 0; S.cycles.samples = 8; S.cycles.use_denoising = False; S.cycles.max_bounces = 0; S.render.filepath = f'{OUT}/{SHOT}_depth.png'; bpy.ops.render.render(write_still=True); print('DEPTH')
