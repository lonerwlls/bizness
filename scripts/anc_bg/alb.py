# Фоны «Dein Stamm hält dich für tot» (Швабский Альб, осенняя тундра). SHOT=... /opt/bl/v/bin/python alb.py out.png scale spp   Poly Haven (CC0)
import bpy, sys, math, random, os
from mathutils import Vector, noise
OUT, SCALE, SPP = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); SHOT = os.environ['SHOT']; A = '/opt/bl/assets/'; T = '/opt/bl/tex/'
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a))))
DAY, STO, PNK, EVE, DWN, NGT = 'kloofendal_48d_partly_cloudy_puresky', 'overcast_soil_puresky', 'belfast_sunset_puresky', 'kloppenheim_06_puresky', 'qwantani_dawn_puresky', 'qwantani_night_puresky'
# st свет неба, vis (яркость, оттенок) видимого неба, rot поворот неба, sun (азимут вправо от камеры, высота, сила, цвет)
DAYS = dict(sky=DAY, st=.32, vis=(.40, (.96, 1, 1.04)), exp=-.1)
K = dict(
  abri=dict(sky=DWN, st=.42, vis=(.30, (.74, .86, 1.08)), rot=90, sun=(-74, 12, 1.5, (1, .80, .62)), exp=.45, seed=13, cam=(1.6, 90.4, 29)),
  abrinight=dict(sky=NGT, st=.05, vis=(.08, (.45, .7, 1.3)), rot=90, sun=(-50, 32, .10, (.40, .60, 1)), exp=1.0, seed=13, cam=(1.6, 90.4, 29)),
  edge=dict(DAYS, rot=60, sun=(-50, 34, 4.4, (1, .90, .76)), seed=5, cam=(2.0, 86.5, 28)),
  gully=dict(sky='kloofendal_overcast_puresky', st=.30, vis=(.36, (.80, .90, 1.06)), rot=90, sun=(-30, 50, .8, (.9, .95, 1)), exp=.15, seed=23, cam=(1.5, 92, 28)),
  gullynight=dict(sky=NGT, st=.13, vis=(.12, (.5, .72, 1.25)), rot=90, sun=(-60, 48, .42, (.42, .62, 1)), exp=1.0, seed=23, cam=(1.5, 92, 28)),
  valley=dict(sky=STO, st=.30, vis=(.30, (.80, .90, 1.08)), rot=120, sun=(-60, 26, 1.0, (1, .86, .72)), exp=.1, seed=33, cam=(2.4, 87.5, 29)),
  passs=dict(sky=STO, st=.34, vis=(.42, (.86, .95, 1.06)), rot=120, sun=(-60, 40, .3, (.85, .93, 1)), exp=.15, seed=71),
  mud=dict(sky=STO, st=.36, vis=(.30, (.80, .90, 1.08)), rot=120, sun=(-70, 24, 1.6, (1, .84, .68)), exp=.1, seed=44, cam=(2.3, 38, 30)),
)[SHOT]
ABR = SHOT.startswith('abri'); GUL = SHOT.startswith('gully'); PAS = SHOT == 'passs'; NIGHT = SHOT.endswith('night'); SEED = K['seed']; WHITE = PAS
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; C = S.collection; random.seed(SEED); FR = noise.fractal; rn = random.uniform; V = Vector
def fbm(x, y, f, o=5): return FR(V((x * f, y * f, SEED * 1.7)), 1, 2, o)
EDG = lambda y: 1.7 + fbm(3, y, .16) * 1.1 + fbm(8, y, .9, 3) * .18 + max(0, y - 9) * .05
def h(x, y):
    z = fbm(x, y, .08) * .30 + fbm(x, y, .45, 3) * .05 + max(0, y - 16) * .008
    if SHOT == 'edge': return z * .6 + sm(-3, -14, x) * 1.2 - 46 * sm(EDG(y) - .10, EDG(y) + 1.5, x) * (1 if y < 60 else 1) - 46 * sm(34, 60, y + x * .5) * (1 - sm(EDG(y) - .10, EDG(y) + 1.5, x))
    if GUL: return z + sm(6, 17, y) * 2.6 + sm(4, 10, abs(x + .3)) * 1.6 + fbm(x, y, .9, 4) * .10
    if SHOT == 'valley': return z - sm(12, 60, y) * 15 + sm(6, 26, abs(x + 1)) * sm(8, 30, y) * 4
    if PAS: a = abs(x - fbm(9, y, .035) * 3 - .5); w = 4.6 + max(0, 15 - y) * .5 + max(0, y - 22) * .35; return z + sm(w - 1.5, w + 5, a) * 3.0 + sm(10, 40, y) * 2.2
    return z
def link(n, d): o = bpy.data.objects.new(n, d); C.objects.link(o); return o
def lin(a, b, n): return [a + (b - a) * i / (n - 1) for i in range(n)]
def grid(name, xs, ys, f, uvs=1 / 2.6):
    nx, ny = len(xs), len(ys); vs = [f(x, y) for y in ys for x in xs]; me = bpy.data.meshes.new(name); me.from_pydata(vs, [], [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)])
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); uv = me.uv_layers.new(); co = [0.0] * (len(me.loops) * 2)
    for l in me.loops: q = vs[l.vertex_index]; co[l.index * 2] = q[0] * uvs; co[l.index * 2 + 1] = q[1] * uvs
    uv.data.foreach_set('uv', co); return link(name, me)
# --- материалы
class N:
    def __init__(s, name): s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree; s.t.nodes.clear(); s.o = s.t.nodes.new('ShaderNodeOutputMaterial')
    def n(s, k, **kw):
        q = s.t.nodes.new('ShaderNode' + k)
        for a, b in kw.items(): setattr(q, a, b)
        return q
    def l(s, a, b): s.t.links.new(a, b)
    def pos(s): return s.n('NewGeometry').outputs['Position']
    def noi(s, sc, de=6, vec=None, ro=.6): q = s.n('TexNoise'); q.inputs['Scale'].default_value = sc; q.inputs['Detail'].default_value = de; q.inputs['Roughness'].default_value = ro; s.l(vec or s.pos(), q.inputs['Vector']); return q.outputs[0]
    def rng(s, v, a, b, c=0, d=1): q = s.n('MapRange'); q.interpolation_type = 'SMOOTHSTEP'; [setattr(q.inputs[i + 1], 'default_value', k) for i, k in enumerate((a, b, c, d))]; s.l(v, q.inputs[0]); return q.outputs[0]
    def ma(s, op, a, b):
        q = s.n('Math', operation=op)
        for i, v in enumerate((a, b)):
            if isinstance(v, (int, float)): q.inputs[i].default_value = v
            else: s.l(v, q.inputs[i])
        return q.outputs[0]
    def mix(s, f, a, b, mode='MIX'):
        q = s.n('Mix', data_type='RGBA', blend_type=mode)
        for i, v in ((0, f), (6, a), (7, b)):
            if isinstance(v, (int, float)): q.inputs[i].default_value = v
            elif isinstance(v, tuple): q.inputs[i].default_value = (*v, 1)
            else: s.l(v, q.inputs[i])
        return q.outputs[2]
    def im(s, f, data=False): q = s.n('TexImage'); q.image = bpy.data.images.load(T + f, check_existing=True); q.image.colorspace_settings.name = 'Non-Color' if data else 'sRGB'; return q.outputs[0]
    def bsdf(s, col, rough=.85, normal=None, spec=.25):
        p = s.n('BsdfPrincipled'); p.inputs['Roughness'].default_value = rough; p.inputs['Specular IOR Level'].default_value = spec
        if isinstance(col, tuple): p.inputs[0].default_value = (*col, 1)
        else: s.l(col, p.inputs[0])
        if normal: s.l(normal, p.inputs['Normal'])
        return p
    def bump(s, ht, st=.5, di=.02, nrm=None):
        b = s.n('Bump'); b.inputs['Strength'].default_value = st; b.inputs['Distance'].default_value = di; s.l(ht, b.inputs['Height'])
        if nrm: s.l(nrm, b.inputs['Normal'])
        return b.outputs[0]
    def nmap(s, f, k=1.0): q = s.n('NormalMap'); q.inputs[0].default_value = k; s.l(s.im(f, True), q.inputs['Color']); return q.outputs[0]
    def out(s, sh): s.l(sh.outputs[0], s.o.inputs[0]); return s.m
def snowb(q): p = q.bsdf((.80, .83, .88), .6, q.bump(q.noi(45, 5), .5, .012, q.bump(q.noi(5, 5), .4, .05))); p.inputs['Subsurface Weight'].default_value = .3; p.inputs['Subsurface Radius'].default_value = (.35, .6, 1); p.inputs['Subsurface Scale'].default_value = .04; return p
def snowon(q, sh, amt, sc=3.5, lo=.35, hi=.6):  # снег/град сверху
    sp = q.n('SeparateXYZ'); q.l(q.n('NewGeometry').outputs['Normal'], sp.inputs[0]); a = q.ma('ADD', q.ma('MULTIPLY', q.noi(sc, 7), .9), sp.outputs[2]); r = q.ma('MULTIPLY', q.rng(a, lo + .45, hi + .45), amt); m = q.n('MixShader'); q.l(r, m.inputs[0]); q.l(sh.outputs[0], m.inputs[1]); q.l(snowb(q).outputs[0], m.inputs[2]); return m
def ground():
    q = N('ground'); d1, d2 = q.im('withered_grass_diff.jpg'), q.im('dry_ground_rocks_diff.jpg'); big = q.noi(.22, 6); k = q.rng(big, .44, .60); c = q.mix(k, q.mix(1, d1, (.80, .82, .50), 'MULTIPLY'), q.mix(1, d2, (.80, .78, .70), 'MULTIPLY')); c = q.mix(.75, c, q.mix(q.rng(q.noi(.9, 6), .35, .65), (.72, .66, .55), (1.25, 1.15, .95)), 'MULTIPLY')
    if SHOT == 'mud': c = q.mix(q.rng(q.noi(.8, 6), .30, .50), c, q.mix(q.rng(q.noi(6, 9), .3, .7), (.10, .072, .048), (.235, .175, .115)))
    nz = q.n('SeparateXYZ'); q.l(q.n('NewGeometry').outputs['Normal'], nz.inputs[0]); c = q.mix(q.rng(nz.outputs[2], .55, .80, 1, 0), c, q.mix(q.rng(q.noi(1.2, 9), .35, .65), (.20, .185, .16), (.50, .47, .41)))
    p = q.bsdf(c, .92, q.bump(q.noi(9, 8), .55, .05, q.nmap('withered_grass_nor.jpg', .9)))
    if PAS: return q.out(snowon(q, p, 1, .8, .10, .34))
    return q.out(p)
def flat(name, col, rough=.85, sc=6, sss=0):
    q = N(name); n = q.noi(sc, 7); p = q.bsdf(q.mix(q.rng(n, .3, .7), tuple(c * .5 for c in col), tuple(min(1, c * 1.35) for c in col)), rough, q.bump(n, .5, .02)); return q.out(p)
def grassmat(name, a, b, tip):  # цвет по высоте травинки + случайный оттенок кочки
    q = N(name); uv = q.n('UVMap'); sp = q.n('SeparateXYZ'); q.l(uv.outputs[0], sp.inputs[0]); rnd = q.n('ObjectInfo').outputs['Random']; c = q.mix(sp.outputs[1], a, b); c = q.mix(q.rng(sp.outputs[1], .7, 1), c, tip); c = q.mix(1, c, q.mix(rnd, (.72, .70, .62), (1.22, 1.12, 1.0)), 'MULTIPLY')
    if WHITE: c = q.mix(q.ma('MULTIPLY', q.rng(q.noi(26, 3), .40, .62), .85), c, (.78, .82, .88))
    p = q.bsdf(c, .7); tr = q.n('BsdfTranslucent'); q.l(c, tr.inputs[0]); m = q.n('MixShader'); m.inputs[0].default_value = .38; q.l(p.outputs[0], m.inputs[1]); q.l(tr.outputs[0], m.inputs[2]); return q.out(m)
ICHU = grassmat('ichu', (.17, .15, .055), (.50, .41, .16), (.82, .68, .38)); TURF = grassmat('turf', (.13, .13, .045), (.36, .34, .12), (.62, .54, .26))
STONE = flat('stone', (.20, .175, .15), .9, 9); WOOD = flat('wood', (.17, .11, .07), .8, 14); HIDE = flat('hide', (.30, .19, .11), .9, 2.2); ASH = flat('ash', (.05, .042, .038), .95, 9)
def blades(name, n, rad, hmin, hmax, wd, droop, mat, seed):  # пучок отдельных травинок
    R = random.Random(seed); vs, fc, uvs = [], [], []
    for i in range(n):
        a = R.uniform(0, 6.2832); r0 = rad * R.random() ** .6; out = V((math.cos(a), math.sin(a), 0)); a2 = a + R.gauss(0, .7); d = V((math.cos(a2), math.sin(a2), 0)); L = R.uniform(hmin, hmax); b = droop * R.uniform(.3, 1.3) * (.4 + r0 / rad); w = V((-d.y, d.x, 0)) * wd * R.uniform(.6, 1.2); wind = V((.22 * L, .04 * L, 0)); st = len(vs); q = 5
        for k in range(q):
            t = k / (q - 1); p = out * r0 * .6 + d * (b * L * t * t) + wind * t * t + V((0, 0, L * (t - .32 * b * t * t))); ww = w * (1 - t) ** .6; vs += [p - ww, p + ww]; uvs += [t, t]
        fc += [(st + 2 * k, st + 2 * k + 1, st + 2 * k + 3, st + 2 * k + 2) for k in range(q - 1)]
    me = bpy.data.meshes.new(name); me.from_pydata([v[:] for v in vs], [], fc); uv = me.uv_layers.new()
    for l in me.loops: uv.data[l.index].uv = (.5, uvs[l.vertex_index])
    me.materials.append(mat); return bpy.data.objects.new(name, me)
BIG = [blades(f'ichu{k}', 420, .17, .38, .88, .0036, .62, ICHU, k) for k in range(6)]; LOW = [blades(f'turf{k}', 110, .20, .05, .17, .0030, .9, TURF, 50 + k) for k in range(5)]
def load(aid, pick, tint=(1.0, .97, .90), val=1.25, sat=.42):
    with bpy.data.libraries.load(f'{A}{aid}/{aid}.blend') as (s, d): d.objects = [n for n in s.objects if pick(n)]
    r = sorted([o for o in d.objects if o and o.type == 'MESH'], key=lambda o: o.name)
    for m in {m for o in r for m in o.data.materials if m}:
        nt = m.node_tree; out = [n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL']
        for pr in [n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED']:
            if pr.inputs[0].links: mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; mx.inputs[7].default_value = (*[c * val for c in tint], 1); hs = nt.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = sat; nt.links.new(pr.inputs[0].links[0].from_socket, hs.inputs['Color']); nt.links.new(hs.outputs[0], mx.inputs[6]); nt.links.new(mx.outputs[2], pr.inputs[0])
        if WHITE and out and out[0].inputs[0].links:
            q = N.__new__(N); q.t = nt; src = out[0].inputs[0].links[0].from_node; nt.links.new(snowon(q, src, .95, 3.5, .30, .60).outputs[0], out[0].inputs[0])
    return r
def put(o, x, y, s=1, rz=None, dz=0, tilt=0, z=None):
    n = link(o.name, o.data); n.location = (x, y, (h(x, y) if z is None else z) + dz); n.scale = (s, s, s) if isinstance(s, (int, float)) else s; n.rotation_euler = (rn(-tilt, tilt), rn(-tilt, tilt), rn(0, 6.28) if rz is None else rz)
    for m in o.modifiers:
        k = n.modifiers.new(m.name, m.type)
        if m.type == 'NODES': k.node_group = m.node_group
    return n
lod = lambda k: (lambda n: n.endswith(k)); bo = load('namaqualand_boulder_02', lod('LOD1')) + load('namaqualand_boulder_05', lod('LOD0')); small = load('namaqualand_boulders_01', lod('LOD1'))
def rocks(L_): return [put(bo[i], x, y, s, r, dz=-.16 * (s if isinstance(s, (int, float)) else s[2])) for x, y, s, i, r in L_]
def pebbles(ok, n=90, y0=3, y1=30, a=.25, b=.9):
    for _ in range(n):
        y = y0 + (y1 - y0) * random.random() ** 1.5; x = rn(-1, 1) * (3 + y * .68)
        if ok(x, y): put(random.choice(small), x, y, rn(a, b), dz=-.05)
def grass(ok, nb=2600, nt=5200, y0=2.6, y1=75, low=lambda x, y: True, k=1.0):
    if os.environ.get('NOG'): return
    for _ in range(nb):
        y = y0 + (y1 - y0) * random.random() ** 1.7; x = rn(-1, 1) * (2.5 + y * .70)
        if ok(x, y) and fbm(x, y, .16) + rn(-.35, .35) > -.18: put(random.choice(BIG), x, y, rn(.55, 1.15) * k * (1 + y / 160), dz=-.04, tilt=.08)
    for _ in range(nt):
        y = 1.7 + 24 * random.random() ** 1.7; x = rn(-1, 1) * (2.2 + y * .70)
        if low(x, y): put(random.choice(LOW), x, y, rn(.7, 1.5), dz=-.015, tilt=.1)
def light(kind, loc, e, col, size=.2):
    d = bpy.data.lights.new('l', kind); d.energy = e; d.color = col; o = link('l', d); o.location = loc
    if kind == 'POINT': d.shadow_soft_size = size
    return o
def tubes(name, segs, mat):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 2
    for sg in segs:
        sp = cu.splines.new('POLY'); sp.points.add(len(sg) - 1)
        for p, (v, r) in zip(sp.points, sg): p.co = (*v, 1); p.radius = r
    cu.materials.append(mat); return cu
def rockmat(tex, tint=(1.0, .97, .9)):
    q = N('rock'); hs = q.n('HueSaturation'); hs.inputs['Saturation'].default_value = .34; hs.inputs['Value'].default_value = 1.55; q.l(q.im(tex + '_diff.jpg'), hs.inputs['Color']); c = q.mix(1, hs.outputs[0], tint, 'MULTIPLY'); c = q.mix(.7, c, q.mix(q.rng(q.noi(.5, 7), .35, .65), (.62, .56, .50), (1.25, 1.15, 1.0)), 'MULTIPLY'); p = q.bsdf(c, .88, q.nmap(tex + '_nor.jpg', 1.4)); return q.out(snowon(q, p, .9, 3.5, .30, .60) if WHITE else p)
def rockwall(name, base, tex, un, vn, ulen, vlen, uvsc=6.0, amp=.9, bg_=1.0, tint=(1.25, 1.21, 1.12)):
    im = bpy.data.images.load(T + tex + '_disp.jpg'); W_, H_ = im.size; px = im.pixels[:]; vs, uvs = [], []
    dsp = lambda a, b: px[(int((b % 1) * (H_ - 1)) * W_ + int((a % 1) * (W_ - 1))) * 4] - .5
    for j in range(vn):
        for i in range(un):
            u, v = i / (un - 1) * ulen, j / (vn - 1) * vlen; P, Nn = base(u, v); big = FR(V((u * .16, v * .10, SEED)), 1, 2, 4) * 1.5 * bg_; strat = (abs((v * .36 + FR(V((u * .13, v * .22, 8)), 1, 2, 4) * 2.2) % 1 - .5) * 2) ** 2 * .5
            vs.append((P + Nn * (big + strat + dsp(u / uvsc, v / uvsc) * amp + FR(V((u * .9, v * .9, SEED + 3)), 1, 2, 5) * .16))[:]); uvs.append((u / uvsc, v / uvsc))
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], [(j * un + i, j * un + i + 1, (j + 1) * un + i + 1, (j + 1) * un + i) for j in range(vn - 1) for i in range(un - 1)]); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); uv = me.uv_layers.new(); co = [0.0] * (len(me.loops) * 2)
    for l in me.loops: co[l.index * 2], co[l.index * 2 + 1] = uvs[l.vertex_index]
    uv.data.foreach_set('uv', co); me.materials.append(rockmat(tex, tint)); return link(name, me)
# --- земля и далёкие хребты
G = 80; ys = [-4 + (G + 4) * (j / 560) ** 1.8 for j in range(561)]
if SHOT == 'dig': ys = sorted(set(ys) | {round(6 + .02 * k, 3) + .0003 for k in range(181)})
g = grid('ground', lin(-1, 1, 480), ys, lambda q, y: (lambda x: (x, y, h(x, y)))(q * (7 + max(0, y + 1) * .86))); g.data.materials.append(ground())
PK = dict(valley=1.0, passs=.8).get(SHOT, .22); HK = 2.2 if SHOT != 'edge' else 3.0
def hills(x, y): return HK * (FR(V((x * .004, y * .004, SEED + 9)), 1, 2, 7) * .5 + .5) * 38 * sm(260, 750, y) * (1 - .5 * sm(1200, 2400, y))
def peaks(x, y):  # снежные вершины: 3–14 км, высота до ~1.2 км, склоны как у настоящих гор
    w = V((x * .00026, y * .00026, SEED * 1.37)); q = w + V((noise.noise(w * 2.3), noise.noise(w * 2.3 + V((7, 3, 1))), 0)) * .22; r, am, pw = 0, 1, 1
    for k in range(8): n = max(0, 1 - abs(noise.noise(q * 2.03 ** k * 1.15 + V((k * 5.3, 1, 2)))) * 1.7) ** 1.5; r += n * am * pw; pw = .25 + .75 * min(1, n * 1.1); am *= .44
    mass = .55 + .75 * noise.noise(V((x * .00017, y * .00012, SEED + 4))); return sm(2600, 7200, y) * (max(0, r - .42) * 860 * PK * (.55 + mass * .7) + 60) + hills(x, y) * .6 - 40 * (1 - sm(2600, 3600, y))
base = lambda x, y: h(x, y) if y <= G else h(x * G / y, G)
if SHOT == 'edge': base = lambda x, y: h(x, y) if y <= G else -46
far = lambda q, y: (lambda x: (x, y, base(x, y) * (1 if SHOT in ('edge', 'valley') else 1 - sm(G, G * 3, y)) - .05 + hills(x, y)))(q * y * 1.0)
mt = grid('peaks', lin(-1, 1, 760), lin(2700, 14000, 560), lambda q, y: (q * y * .74, y, peaks(q * y * .74, y)))
f = grid('far', lin(-1, 1, 640), [(G * .97) * (3600 / G) ** (j / 520) for j in range(521)], far); q = N('farm')
sp = q.n('SeparateXYZ'); q.l(q.pos(), sp.inputs[0]); nz = q.n('SeparateXYZ'); q.l(q.n('NewGeometry').outputs['Normal'], nz.inputs[0]); hh = q.ma('ADD', sp.outputs[2], q.ma('MULTIPLY', q.noi(.0022, 11), 420)); sl = q.rng(nz.outputs[2], .45, .72)
low = q.mix(q.rng(q.noi(.02, 10), .35, .65), (.055, .070, .035), (.25, .215, .095)); rock = q.mix(q.rng(q.noi(.004, 13), .35, .65), (.075, .06, .055), (.19, .155, .135)); c = q.mix(q.rng(hh, 260, 420), q.mix(sl, rock, low), rock); sn = q.ma('MULTIPLY', q.rng(hh, 560, 760), q.rng(nz.outputs[2], .50, .78))
if WHITE: sn = q.ma('MAXIMUM', sn, q.rng(nz.outputs[2], .5, .9))
q.l(q.mix(sn, c, (.82, .85, .90)), (p := q.bsdf((1, 1, 1), .9, q.bump(q.noi(.012, 14), .9, 30))).inputs[0]); f.data.materials.append(q.out(p)); mt.data.materials.append(q.m)
def water(name, pts, deep, rip=.02, rough=.05, sc=1.4):
    w = N(name); mp = w.n('Mapping'); mp.inputs['Scale'].default_value = (.45, 1, 1); w.l(w.pos(), mp.inputs[0]); p = w.bsdf(deep, rough, w.bump(w.noi(sc, 5, mp.outputs[0]), .30, rip), .5); p.inputs['IOR'].default_value = 1.33; me = bpy.data.meshes.new(name); me.from_pydata(pts, [], [tuple(range(len(pts)))]); me.materials.append(w.out(p)); return link(name, me)
# --- сцены
TREES = load('fir_sapling_medium', lambda n: n in ('fir_sapling_medium_a_LOD1', 'fir_sapling_medium_b_LOD1', 'fir_sapling_medium_c_LOD1'), (1, 1, .95), .95, .8) + load('pine_sapling_small', lambda n: True, (1, 1, .95), .95, .8)
def trees(L_):
    for x, y, s_, i in L_: put(TREES[i % len(TREES)], x, y, s_, dz=-.06)
clear = lambda x, y: y > 9 or abs(x) > 2.2 + y * .28
FIRE = (0, 9.0)
def river(P, w, z):  # извилистая лента воды
    q = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
        for k in range(16):
            t = k / 16; q.append(tuple(.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3) for m in (0, 1)))
    L, R = [], []
    for i in range(1, len(q) - 1):
        dx, dy = q[i + 1][0] - q[i - 1][0], q[i + 1][1] - q[i - 1][1]; n = math.hypot(dx, dy) or 1; ww = w * (.8 + .5 * noise.noise(V((i * .21, 1, 1)))) ; L.append((q[i][0] - dy / n * ww, q[i][1] + dx / n * ww, z)); R.append((q[i][0] + dy / n * ww, q[i][1] - dx / n * ww, z))
    o = water('river', [L[0], L[1], R[1], R[0]], (.05, .11, .14), .05, .08, .3); me = bpy.data.meshes.new('riv'); m = len(L); me.from_pydata(L + R, [], [(i, i + 1, m + i + 1, m + i) for i in range(m - 1)]); me.materials.append(o.data.materials[0]); o.data = me
if ABR:
    def bw(u, v):
        x = -3.2 + u; top = 1.0 + 14 * sm(0, 9, u + fbm(u, 2, .3) * 1.4); y = 18.5 - sm(3, 13, x) * 7.5 - sm(3.2, 8.5, v) * 3.4 * sm(1, 6, u); z = min(v, top + (v - top) * .12)
        return V((x, y + max(0, v - top) * .7, z - .4)), V((-.18 * sm(3, 13, x), -1, .05)).normalized()
    rockwall('w', bw, 'rock_face_03', 560, 330, 30, 17, 7, .8, .5)
    FX, FY = FIRE; fz = h(FX, FY); bpy.ops.mesh.primitive_circle_add(vertices=40, radius=.75, fill_type='NGON', location=(FX, FY, fz + .05)); bpy.context.object.data.materials.append(flat('ash', (.17, .16, .155), .95, 9) if SHOT == 'abri' else ASH)
    for k in range(15): a = k / 15 * 6.28; put(small[k % len(small)], FX + math.cos(a) * .7, FY + math.sin(a) * .7, rn(.45, .65))
    if SHOT == 'abri':  # остывший костёр: горка золы, обгорелые концы
        q = grid('heap', lin(-.6, .6, 90), lin(8.4, 9.6, 90), lambda x, y: (x, y, fz + .04 + max(0, 1 - math.hypot(x, y - 9) / .56) ** 1.2 * (.17 + fbm(x, y, 5) * .07))); q.data.materials.append(flat('ash2', (.30, .29, .285), .95, 12))
        link('ends', tubes('ends', [[(V((FX + math.cos(a) * .62, FY + math.sin(a) * .5, fz + .09)), .042), (V((FX + math.cos(a) * .24, FY + math.sin(a) * .2, fz + .17)), .03)] for a in (.3, 1.7, 2.9, 3.9, 5.3)], flat('char', (.035, .032, .03), .9, 12)))
    else: link('logs', tubes('logs', [[(V((FX + math.cos(a) * .5, FY + math.sin(a) * .5, fz + .08)), .05), (V((FX - math.cos(a) * .06, FY - math.sin(a) * .06, fz + .5)), .035)] for a in (.2, 1.4, 2.5, 3.6, 4.7, 5.6)], WOOD)); light('POINT', (FX, FY - .05, fz + .7), 300, (1, .38, .10), .2)
    ok = lambda x, y: (y > 12 or abs(x) > 6.5) and (x < -2 or y < 9.5) and math.hypot(x, y - 9) > 2; grass(ok, 3200, 5200, low=lambda x, y: math.hypot(x, y - 9) > 1.5 and (x < 2 or y < 11)); pebbles(lambda x, y: x > 1 and y > 10 or abs(x) > 6, 260, 6, 18, .3, 1.1); rocks([(-7.6, 11.5, 1.2, 0, .4), (5.2, 11.6, 1.1, 1, 2)]); trees([(-6.5, 17, 1.6, 0), (-9.5, 21, 2.0, 1), (-12, 27, 2.3, 2), (-5.2, 26, 1.9, 3)])
if SHOT == 'edge':
    rockwall('w', lambda u, v: (V((EDG(u - 2) + .15 + v * .10, u - 2, -v + .10)), V((1, -.1, .1)).normalized()), 'rock_face_03', 620, 300, 44, 22, 7, .32, .12); n_ = 0
    river([(-300, 420), (-60, 330), (90, 300), (170, 240), (120, 180), (60, 140), (90, 96), (190, 74), (330, 60)], 6, -45.75)
    grass(lambda x, y: x < EDG(y) - .15 and (y > 8 or x < -4), 3600, 6000, y1=32, low=lambda x, y: x < EDG(y) - .05); pebbles(lambda x, y: EDG(y) - 1.6 < x < EDG(y) - .1, 260, 4, 30, .2, .7); rocks([(-7.4, 11.5, 1.3, 0, .4), (-11, 17, 1.9, 1, 2)]); trees([(-8, 19, 1.7, 0), (-12.5, 24, 2.2, 1), (-6.5, 27, 1.8, 2)])
if GUL:
    rockwall('w', lambda u, v: (V((u - 24, 17.5 + v * .12 - sm(5, 20, abs(u - 24)) * 9, v + 1.6)), V((0, -1, .1)).normalized()), 'rock_face_04', 620, 330, 48, 18, 7, 1.0, .8)
    for _ in range(900):
        y = 4.5 + 13 * random.random() ** .8; x = rn(-1, 1) * (3 + y * .7)
        if y > 8.5 or abs(x) > 3.4: put(random.choice(small), x, y, rn(.4, 1.9) * (.5 + y / 20), dz=-.05, tilt=.5)
    rocks([(3.4, 10.4, (1.9, 1.5, 1.5), 0, .35), (-4.6, 10.8, 1.7, 1, 2), (6.8, 9.2, 1.9, 1, 4), (-7.8, 9.0, 2.0, 0, 1), (.6, 13.2, 1.8, 0, 3)]); grass(lambda x, y: False, 0, 1500, low=lambda x, y: y < 9 and fbm(x, y, .5) > 0)
if SHOT == 'valley':
    grass(clear, 4600, 6000, y1=60); pebbles(clear, 90); rocks([(-6.8, 10.5, 1.5, 0, .4), (8.8, 14, 2, 1, 2.2)]); river([(150, 60), (70, 84), (10, 92), (-16, 120), (14, 160), (60, 200), (30, 260), (-60, 330), (-160, 420)], 4.5, -14.35)
    for k in range(150):
        y = 20 + 75 * random.random() ** .8; x = rn(-1, 1) * y * .66
        if abs(x + 2) > 3 + y * .16 and fbm(x, y, .05, 3) > -.05: trees([(x, y, rn(.45, .95), k)])
if SHOT == 'mud': grass(lambda x, y: False, 0, 2600, low=lambda x, y: abs(x) > 1.3 + fbm(x, y, 1.1) * .5 or y > 4.6); pebbles(lambda x, y: True, 60, 1, 6, .05, .22)
if PAS:
    cx = lambda y: fbm(9, y, .035) * 3 + .5; wd = lambda y: 6.4 + max(0, 15 - y) * .5 + max(0, y - 22) * .35
    for sd, tx in ((-1, 'rock_face_04'), (1, 'rock_face_03')): rockwall('g%d' % sd, lambda u, v: (lambda y, top: (V((cx(y) + sd * (wd(y) + v * .30 + max(0, v - top) * 1.6), y, min(v, top + (v - top) * .25) + 1.0)), V((-sd * .95, -.2, .1)).normalized()))(u + 9, 7.5 * math.exp(-((u + 9 - 17) / 9) ** 2) + 2 + fbm(u, sd, .15) * 2), tx, 420, 200, 34, 15, 7, 1.0)
    grass(lambda x, y: clear(x, y) and abs(x - cx(y)) < wd(y) - .5 or y > 40, 900, 700); pebbles(lambda x, y: abs(x - cx(y)) > wd(y) - 3, 200, 6, 34, .4, 1.6)
# --- свет, небо, камера
az, el, e, col = K['sun']; d = V((math.sin(math.radians(az)) * math.cos(math.radians(el)), math.cos(math.radians(az)) * math.cos(math.radians(el)), math.sin(math.radians(el)))); s = light('SUN', (0, 0, 10), e, col); s.data.angle = .012; s.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; t = w.node_tree; bg = [n for n in t.nodes if n.type == 'BACKGROUND'][0]; env = t.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(f"{A}{K['sky']}/{K['sky']}.hdr"); mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value[2] = math.radians(K['rot']); tc = t.nodes.new('ShaderNodeTexCoord'); L = t.links.new; L(tc.outputs['Generated'], mp.inputs[0]); L(mp.outputs[0], env.inputs[0])
vb, vt = K['vis']; mv = t.nodes.new('ShaderNodeMix'); mv.data_type = 'RGBA'; mv.blend_type = 'MULTIPLY'; mv.inputs[0].default_value = 1; mv.inputs[7].default_value = (*vt, 1); L(env.outputs[0], mv.inputs[6]); b2 = t.nodes.new('ShaderNodeBackground'); L(mv.outputs[2], b2.inputs[0]); b2.inputs[1].default_value = vb; cl = t.nodes.new('ShaderNodeMix'); cl.data_type = 'RGBA'; cl.blend_type = 'DARKEN'; cl.inputs[0].default_value = 1; cl.inputs[7].default_value = (12, 12, 12, 1); L(env.outputs[0], cl.inputs[6]); tn = t.nodes.new('ShaderNodeMix'); tn.data_type = 'RGBA'; tn.blend_type = 'MULTIPLY'; tn.inputs[0].default_value = 1; tn.inputs[7].default_value = (*((.34, .60, 1.25) if NIGHT else (1, 1, 1)), 1); L(cl.outputs[2], tn.inputs[6]); L(tn.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = K['st']
lp = t.nodes.new('ShaderNodeLightPath'); ms = t.nodes.new('ShaderNodeMixShader'); wo = [n for n in t.nodes if n.type == 'OUTPUT_WORLD'][0]; L(lp.outputs['Is Camera Ray'], ms.inputs[0]); L(bg.outputs[0], ms.inputs[1]); L(b2.outputs[0], ms.inputs[2]); L(ms.outputs[0], wo.inputs[0])
cz, ct, cl_ = K.get('cam', (1.55, 90.4, 31)); cam = bpy.data.cameras.new('c'); co_ = link('c', cam); S.camera = co_; co_.location = (0, 0, cz + h(0, 0)); co_.rotation_euler = (math.radians(ct), 0, 0); cam.lens = cl_; cam.clip_end = 30000; cam.dof.use_dof = True; cam.dof.focus_distance = 8; cam.dof.aperture_fstop = 5.6
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.max_bounces = 5; S.cycles.sample_clamp_indirect = 4; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .05
S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = 1920, 1080, SCALE; S.view_settings.view_transform = 'AgX'; S.view_settings.exposure = K['exp'] + float(os.environ.get('EXP', 0)); S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_depth = '16'; S.render.filepath = OUT; S.render.threads_mode = 'FIXED'; S.render.threads = int(os.environ.get('TH', 4))
bpy.ops.render.render(write_still=True); print('DONE', SHOT)
# глубина D = d / (d + 60 м), небо = 1 для тумана и слоёв
for ob in S.objects:
    if ob.type == 'LIGHT': ob.hide_render = True
cam.dof.use_dof = False; q = N('depth'); vd = q.n('CameraData').outputs['View Distance']; q.l(q.ma('DIVIDE', vd, q.ma('ADD', vd, 60)), (e := q.n('Emission')).inputs[0]); S.view_layers[0].material_override = q.out(e)
L(bg.outputs[0], wo.inputs[0]); [t.links.remove(l) for l in list(bg.inputs[0].links)]; bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = 1; S.view_settings.view_transform = 'Raw'; S.view_settings.exposure = 0; S.cycles.samples = 10; S.cycles.use_denoising = False; S.cycles.max_bounces = 0; S.render.filepath = OUT.replace('.png', '_depth.png'); bpy.ops.render.render(write_still=True)
