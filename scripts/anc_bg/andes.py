# Фоны «Охотник в маске» (Анды, пуна) в Blender Cycles. SHOT=... /opt/bl/v/bin/python andes.py out.png scale spp   Модели, текстуры, небо: Poly Haven (CC0)
import bpy, sys, math, random, os
from mathutils import Vector, noise
OUT, SCALE, SPP = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); SHOT = os.environ['SHOT']; A = '/opt/bl/assets/'; T = '/opt/bl/tex/'
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a))))
DAY, STO, PNK, EVE, DWN, NGT = 'kloofendal_48d_partly_cloudy_puresky', 'overcast_soil_puresky', 'belfast_sunset_puresky', 'kloppenheim_06_puresky', 'qwantani_dawn_puresky', 'qwantani_night_puresky'
# st свет неба, vis (яркость, оттенок) видимого неба, rot поворот неба, sun (азимут вправо от камеры, высота, сила, цвет)
K = dict(
  lake=dict(sky=DAY, st=.30, vis=(.42, (.95, 1, 1.05)), rot=60, sun=(-62, 34, 4.6, (1, .90, .74)), exp=-.1, seed=3, cam=(1.9, 88.4, 30)),
  herd=dict(sky=DAY, st=.30, vis=(.42, (.95, 1, 1.05)), rot=150, sun=(58, 36, 4.6, (1, .90, .74)), exp=-.1, seed=9),
  crag=dict(sky=DAY, st=.30, vis=(.42, (.95, 1, 1.05)), rot=230, sun=(-128, 40, 4.4, (1, .90, .76)), exp=-.1, seed=15, cam=(1.5, 97, 27)),
  bluedawn=dict(sky=DWN, st=.24, vis=(.055, (.42, .66, 1.25)), rot=90, sun=(-70, 24, 1.1, (.45, .66, 1)), exp=.8, seed=21),
  storm=dict(sky=STO, st=.20, vis=(.10, (.75, .88, 1.1)), rot=120, sun=(-60, 30, .5, (.8, .9, 1)), exp=.1, seed=33),
  hail=dict(sky=STO, st=.34, vis=(.42, (.86, .95, 1.06)), rot=120, sun=(-60, 40, .3, (.85, .93, 1)), exp=.15, seed=41, cam=(1.45, 92, 30)),
  dusk=dict(sky=EVE, st=.20, vis=(.36, (1.02, .96, .95)), rot=120, sun=(-66, 10, 5.0, (1, .56, .26)), exp=.1, seed=52),
  spring=dict(sky=NGT, st=.13, vis=(.13, (.5, .72, 1.25)), rot=90, sun=(-118, 42, .42, (.42, .62, 1)), exp=1.0, seed=61, cam=(1.7, 87, 28)),
  passdawn=dict(sky=PNK, st=.30, vis=(.55, (1.06, .92, .95)), rot=100, sun=(24, 9, 2.4, (1, .52, .40)), exp=.25, seed=71),
  passday=dict(sky=EVE, st=.24, vis=(.42, (1.04, .97, .9)), rot=100, sun=(24, 24, 5.2, (1, .74, .44)), exp=-.05, seed=71),
  grave=dict(sky='kloofendal_overcast_puresky', st=.34, vis=(.42, (.74, .88, 1.08)), rot=90, sun=(-70, 20, .7, (.85, .92, 1)), exp=.05, seed=81),
  campnight=dict(sky=NGT, st=.05, vis=(.08, (.45, .7, 1.3)), rot=90, sun=(-50, 32, .10, (.40, .60, 1)), exp=1.0, seed=13),
  camp=dict(sky=EVE, st=.26, vis=(.42, (1.0, .97, .95)), rot=200, sun=(-58, 20, 4.6, (1, .76, .48)), exp=-.05, seed=13),
  dig=dict(sky=DAY, st=.32, vis=(.42, (.95, 1, 1.05)), rot=300, sun=(-55, 46, 4.2, (1, .92, .80)), exp=-.15, seed=91, cam=(2.1, 80, 30)))[SHOT]
CAMP = SHOT in ('camp', 'campnight'); PAS = SHOT in ('passdawn', 'passday'); NIGHT = SHOT in ('bluedawn', 'spring', 'campnight'); SEED = K['seed']; WHITE = SHOT in ('hail', 'grave')
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; C = S.collection; random.seed(SEED); FR = noise.fractal; rn = random.uniform; V = Vector
def fbm(x, y, f, o=5): return FR(V((x * f, y * f, SEED * 1.7)), 1, 2, o)
def shore(x): return 17 + fbm(x, 0, .07) * 3 + x * .10
SPR = lambda x, y: ((x / 2.9) ** 2 + ((y - 7.3) / 1.75) ** 2) ** .5 + fbm(x, y, .55) * .16
PIT = (-1.9, 1.9, 6.2, 9.4)
def h(x, y):
    z = fbm(x, y, .08) * .30 + fbm(x, y, .45, 3) * .05 + max(0, y - 16) * .008
    if SHOT == 'lake': s = shore(x); return z * (1 - sm(s - 6, s, y)) + .25 * (1 - sm(s - 7, s + 1, y)) - .9 * sm(s - 1, s + 4, y) + 2.6 * sm(150, 235, y + x * .25 + fbm(x, 0, .02) * 30)
    if SHOT == 'herd': return z + 7.5 * math.exp(-(((x - 13) / 15) ** 2 + ((y - 44) / 13) ** 2)) + 2.0 * math.exp(-(((x + 22) / 14) ** 2 + ((y - 38) / 12) ** 2))
    if SHOT == 'bluedawn': return z + sm(14, 56, y) * (9 + fbm(x, 0, .035) * 6) 
    if SHOT == 'dusk': return z - max(0, y - 20) * .10 * sm(20, 60, y)  # плато обрывается, видно далеко
    if SHOT == 'storm': return z - .55 * math.exp(-(((x + 1.5) / 3.2) ** 2 + ((y - 6) / 1.5) ** 2))
    if SHOT == 'hail': return z + sm(9, 17, y) * 1.0 + sm(3.5, 9, abs(x - .5)) * .9
    if SHOT == 'crag': return z + sm(9, 26, y) * 3.2
    if SHOT == 'spring': r = SPR(x, y); return -.42 + sm(.72, 1.06, r) * .56 + z * sm(.9, 1.6, r) + sm(1.8, 3.4, r) * .5
    if PAS: a = abs(x - fbm(9, y, .035) * 3 - .5); w = 4.6 + max(0, 15 - y) * .5 + max(0, y - 22) * .35; return z + sm(w - 1.5, w + 5, a) * 3.0
    if SHOT == 'dig': a, b, c, d = PIT; e = min(x - a, b - x, y - c, d - y); return z * .4 - sm(-.03, .05, e + fbm(x, y, 2) * .03) * (.62 + fbm(x, y, 1.2) * .03)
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
    q = N('ground'); d1, d2 = q.im('withered_grass_diff.jpg'), q.im('dry_ground_rocks_diff.jpg'); big = q.noi(.22, 6); k = q.rng(big, .44, .60); c = q.mix(k, q.mix(1, d1, (1.10, .96, .66), 'MULTIPLY'), q.mix(1, d2, (.86, .80, .68), 'MULTIPLY')); c = q.mix(.75, c, q.mix(q.rng(q.noi(.9, 6), .35, .65), (.72, .66, .55), (1.25, 1.15, .95)), 'MULTIPLY')
    if SHOT == 'dig': # свежая земля в яме
        sp = q.n('SeparateXYZ'); q.l(q.pos(), sp.inputs[0]); c = q.mix(q.rng(sp.outputs[2], -.12, -.03, 1, 0), c, q.mix(q.rng(q.noi(7, 8), .3, .7), (.10, .058, .034), (.23, .145, .085)))
    p = q.bsdf(c, .92, q.bump(q.noi(9, 8), .55, .05, q.nmap('withered_grass_nor.jpg', .9)))
    if SHOT == 'hail': return q.out(snowon(q, p, .93, 1.6, .34, .72))
    if SHOT == 'grave': return q.out(snowon(q, p, 1, .8, .10, .34))
    if SHOT == 'lake': sp = q.n('SeparateXYZ'); q.l(q.pos(), sp.inputs[0]); w = q.rng(sp.outputs[2], -.18, .10, 1, 0); q.l(q.mix(w, c, q.mix(1, d2, (.42, .34, .26), 'MULTIPLY')), p.inputs[0])
    return q.out(p)
def flat(name, col, rough=.85, sc=6, sss=0):
    q = N(name); n = q.noi(sc, 7); p = q.bsdf(q.mix(q.rng(n, .3, .7), tuple(c * .5 for c in col), tuple(min(1, c * 1.35) for c in col)), rough, q.bump(n, .5, .02)); return q.out(p)
def grassmat(name, a, b, tip):  # цвет по высоте травинки + случайный оттенок кочки
    q = N(name); uv = q.n('UVMap'); sp = q.n('SeparateXYZ'); q.l(uv.outputs[0], sp.inputs[0]); rnd = q.n('ObjectInfo').outputs['Random']; c = q.mix(sp.outputs[1], a, b); c = q.mix(q.rng(sp.outputs[1], .7, 1), c, tip); c = q.mix(1, c, q.mix(rnd, (.72, .70, .62), (1.22, 1.12, 1.0)), 'MULTIPLY')
    if WHITE: c = q.mix(q.ma('MULTIPLY', q.rng(q.noi(26, 3), .40, .62), .85 if SHOT == 'grave' else .55), c, (.78, .82, .88))
    p = q.bsdf(c, .7); tr = q.n('BsdfTranslucent'); q.l(c, tr.inputs[0]); m = q.n('MixShader'); m.inputs[0].default_value = .38; q.l(p.outputs[0], m.inputs[1]); q.l(tr.outputs[0], m.inputs[2]); return q.out(m)
ICHU = grassmat('ichu', (.26, .17, .06), (.74, .52, .19), (.95, .78, .42)); TURF = grassmat('turf', (.20, .145, .06), (.56, .42, .17), (.74, .59, .30))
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
def load(aid, pick, tint=(1.0, .90, .78), val=1.0):
    with bpy.data.libraries.load(f'{A}{aid}/{aid}.blend') as (s, d): d.objects = [n for n in s.objects if pick(n)]
    r = sorted([o for o in d.objects if o and o.type == 'MESH'], key=lambda o: o.name)
    for m in {m for o in r for m in o.data.materials if m}:
        nt = m.node_tree; out = [n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL']
        for pr in [n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED']:
            if pr.inputs[0].links: mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; mx.inputs[7].default_value = (*[c * val for c in tint], 1); nt.links.new(pr.inputs[0].links[0].from_socket, mx.inputs[6]); nt.links.new(mx.outputs[2], pr.inputs[0])
        if WHITE and out and out[0].inputs[0].links:
            q = N.__new__(N); q.t = nt; src = out[0].inputs[0].links[0].from_node; nt.links.new(snowon(q, src, .95 if SHOT == 'grave' else .85, 3.5, .30, .60).outputs[0], out[0].inputs[0])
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
def rockmat(tex, tint=(1.0, .86, .72)):
    q = N('rock'); c = q.mix(1, q.im(tex + '_diff.jpg'), tint, 'MULTIPLY'); c = q.mix(.7, c, q.mix(q.rng(q.noi(.5, 7), .35, .65), (.62, .56, .50), (1.25, 1.15, 1.0)), 'MULTIPLY'); p = q.bsdf(c, .88, q.nmap(tex + '_nor.jpg', 1.4)); return q.out(snowon(q, p, .9, 3.5, .30, .60) if WHITE else p)
def rockwall(name, base, tex, un, vn, ulen, vlen, uvsc=6.0, amp=.9, bg_=1.0, tint=(1.25, 1.06, .88)):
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
G = 240 if SHOT == 'lake' else 80; ys = [-4 + (G + 4) * (j / 560) ** 1.8 for j in range(561)]
if SHOT == 'dig': ys = sorted(set(ys) | {round(6 + .02 * k, 3) + .0003 for k in range(181)})
g = grid('ground', lin(-1, 1, 480), ys, lambda q, y: (lambda x: (x, y, h(x, y)))(q * (7 + max(0, y + 1) * .86))); g.data.materials.append(ground())
def hills(x, y): return (FR(V((x * .004, y * .004, SEED + 9)), 1, 2, 7) * .5 + .5) * 38 * sm(260, 750, y) * (1 - .5 * sm(1200, 2400, y))
def peaks(x, y):  # снежные вершины: 3–14 км, высота до ~1.2 км, склоны как у настоящих гор
    w = V((x * .00026, y * .00026, SEED * 1.37)); q = w + V((noise.noise(w * 2.3), noise.noise(w * 2.3 + V((7, 3, 1))), 0)) * .22; r, am, pw = 0, 1, 1
    for k in range(8): n = max(0, 1 - abs(noise.noise(q * 2.03 ** k * 1.15 + V((k * 5.3, 1, 2)))) * 1.7) ** 1.5; r += n * am * pw; pw = .25 + .75 * min(1, n * 1.1); am *= .44
    mass = .55 + .75 * noise.noise(V((x * .00017, y * .00012, SEED + 4))); return sm(2600, 7200, y) * (max(0, r - .42) * 860 * (.55 + mass * .7) + 60) + hills(x, y) * .6 - 40 * (1 - sm(2600, 3600, y))
base = lambda x, y: h(x, y) if y <= G else h(x * G / y, G)
far = lambda q, y: (lambda x: (x, y, base(x, y) * (1 - sm(G, G * 3, y)) - .05 + hills(x, y)))(q * y * 1.0)
mt = grid('peaks', lin(-1, 1, 760), lin(2700, 14000, 560), lambda q, y: (q * y * .74, y, peaks(q * y * .74, y)))
f = grid('far', lin(-1, 1, 640), [(G * .97) * (3600 / G) ** (j / 520) for j in range(521)], far); q = N('farm')
sp = q.n('SeparateXYZ'); q.l(q.pos(), sp.inputs[0]); nz = q.n('SeparateXYZ'); q.l(q.n('NewGeometry').outputs['Normal'], nz.inputs[0]); hh = q.ma('ADD', sp.outputs[2], q.ma('MULTIPLY', q.noi(.0022, 11), 420)); sl = q.rng(nz.outputs[2], .45, .72)
low = q.mix(q.rng(q.noi(.02, 10), .35, .65), (.17, .115, .05), (.33, .235, .105)); rock = q.mix(q.rng(q.noi(.004, 13), .35, .65), (.075, .06, .055), (.19, .155, .135)); c = q.mix(q.rng(hh, 260, 420), q.mix(sl, rock, low), rock); sn = q.ma('MULTIPLY', q.rng(hh, 560, 760), q.rng(nz.outputs[2], .50, .78))
if WHITE: sn = q.ma('MAXIMUM', sn, q.rng(nz.outputs[2], .5, .9))
q.l(q.mix(sn, c, (.82, .85, .90)), (p := q.bsdf((1, 1, 1), .9, q.bump(q.noi(.012, 14), .9, 30))).inputs[0]); f.data.materials.append(q.out(p)); mt.data.materials.append(q.m)
def water(name, pts, deep, rip=.02, rough=.05, sc=1.4):
    w = N(name); mp = w.n('Mapping'); mp.inputs['Scale'].default_value = (.45, 1, 1); w.l(w.pos(), mp.inputs[0]); p = w.bsdf(deep, rough, w.bump(w.noi(sc, 5, mp.outputs[0]), .30, rip), .5); p.inputs['IOR'].default_value = 1.33; me = bpy.data.meshes.new(name); me.from_pydata(pts, [], [tuple(range(len(pts)))]); me.materials.append(w.out(p)); return link(name, me)
# --- сцены
clear = lambda x, y: y > 9 or abs(x) > 2.2 + y * .28  # место, где стоят герои
if SHOT == 'lake':
    water('lake', [(-400, 12, -.12), (400, 12, -.12), (400, 420, -.12), (-400, 420, -.12)], (.012, .045, .075), .05, .06, .8); grass(lambda x, y: clear(x, y) and h(x, y) > .05 and y < shore(x) - 1 and abs(x + 1) > 3.5 + fbm(x, y, .3) * 3, 1500, 5200, y1=22, low=lambda x, y: h(x, y) > .02); pebbles(lambda x, y: y > shore(x) - 4 and y < shore(x) + 2, 700, 9, 26); rocks([(-7.6, 10.5, 1.2, 0, .4), (9.2, 13, 1.7, 1, 2.2), (-4.2, 17, .8, 1, 1), (5.5, 18.8, 1.0, 0, 3)])
if SHOT == 'herd': grass(clear, 5200, 5200); pebbles(clear, 60); rocks([(-8, 12, 1.4, 1, .4), (15.5, 41, 2.2, 0, 2.2), (-14, 27, 1.8, 0, 1)])
if SHOT == 'bluedawn': grass(clear, 4600, 5200); pebbles(clear, 70); rocks([(-6.2, 10, 1.3, 1, .4), (9, 17, 2, 0, 2.2), (-13, 26, 2.4, 0, 1), (3, 35, 1.8, 1, .3)])
if SHOT == 'crag':
    rockwall('w1', lambda u, v: (V((u - 26, 21 + abs(u - 20) * .16 + v * .16 + sm(0, 1, max(0, v - 8 - fbm(u, 1, .12) * 8) / 4) * 12, v + 1)), V((0, -1, .1)).normalized()), 'rock_face_03', 620, 300, 52, 17, 7, .8, .45, (1.22, 1.10, .98)); grass(lambda x, y: clear(x, y) and y < 21, 2800, 5200, y1=22); pebbles(clear, 160, 6, 22, .5, 1.8); rocks([(-6.5, 11, 1.6, 0, .4), (7.4, 13, 2.0, 1, 2.2), (2.5, 18, 2.2, 0, 4)])
if SHOT == 'storm': grass(lambda x, y: clear(x, y) and not (-4 < x < 2 and 4.5 < y < 8), 4800, 5200); pebbles(clear, 60); rocks([(5.0, 10.6, (2.9, 2.5, 2.1), 0, .9), (6.7, 11.4, 1.6, 1, 2.2), (-9, 15, 1.4, 1, 1), (3.6, 9.4, .7, 1, 1)])
if SHOT == 'hail': grass(clear, 3000, 3600, y1=40); pebbles(clear, 120); rocks([(3.7, 10.2, (3.3, 2.5, 3.7), 0, .35), (5.9, 11.5, (2.6, 2.2, 3.0), 1, 2.2), (.9, 11.2, 1.5, 1, 1), (-6.6, 11, 2.2, 0, 2), (-9.5, 16, 3, 1, 0), (9.6, 9.6, 1.9, 0, 5)])
if SHOT == 'dusk': grass(clear, 4400, 5600, y1=42); pebbles(clear, 60); rocks([(-6.2, 9.8, 1.7, 0, .4), (8.6, 14, 1.9, 1, 2.2), (-8.6, 11.6, 1.2, 1, 3)])
if SHOT == 'spring':
    n = 90; water('pool', [(math.cos(i / n * 6.2832) * 3.5, 7.3 + math.sin(i / n * 6.2832) * 2.3, -.10) for i in range(n)], (.010, .10, .105), .015, .04, 2.2)
    for k in range(64):
        a = k / 64 * 6.2832 + rn(-.05, .05); x, y = math.cos(a) * 3.12, 7.3 + math.sin(a) * 1.95
        if math.sin(a) < -.55 and abs(math.cos(a)) < .62: put(random.choice(small), x, y - .1, rn(.35, .7), dz=-.08)
        else: put(random.choice(small + bo[:1]), x * rn(1, 1.08), y, rn(.5, 1.0) if k % 4 else rn(.35, .5), dz=-.08)
    rocks([(-5.6, 9.2, 2.3, 0, .4), (5.4, 9.8, 2.5, 1, 2.2), (2.6, 11.2, 1.7, 0, 1), (-2.4, 11.8, 2.1, 1, 4), (-9, 12, 3, 0, 5), (9.4, 13, 3.2, 0, 3), (.2, 13.5, 1.8, 1, 0)])
    grass(lambda x, y: SPR(x, y) > 1.5 and (y > 9 or abs(x) > 3.8), 2600, 3200, y1=40, low=lambda x, y: SPR(x, y) > 1.25); light('POINT', (0, 7.6, 1.3), 34, (.35, .85, 1), 1.2)
if PAS:
    cx = lambda y: fbm(9, y, .035) * 3 + .5; wd = lambda y: 6.4 + max(0, 15 - y) * .5 + max(0, y - 22) * .35
    for sd, tx in ((-1, 'rock_face_04'), (1, 'rock_face_03')): rockwall('g%d' % sd, lambda u, v: (lambda y, top: (V((cx(y) + sd * (wd(y) + v * .30 + max(0, v - top) * 1.6), y, min(v, top + (v - top) * .25) + 1.0)), V((-sd * .95, -.2, .1)).normalized()))(u + 9, 7.5 * math.exp(-((u + 9 - 17) / 9) ** 2) + 2 + fbm(u, sd, .15) * 2), tx, 420, 200, 34, 15, 7, 1.0)
    grass(lambda x, y: clear(x, y) and abs(x - cx(y)) < wd(y) - .5 or y > 40, 4600, 5200); pebbles(lambda x, y: abs(x - cx(y)) > wd(y) - 3, 240, 6, 34, .4, 1.6); rocks([(3.7, 7.6, 1.25, 0, .5)])
if SHOT == 'grave':
    grass(clear, 1700, 1500, y1=45); rocks([(-8.4, 12, 1.5, 0, .4), (9.4, 16, 1.8, 1, 2.2)])
    for k in range(230):  # холмик из камней
        a, r = rn(0, 6.2832), random.random() ** .5; x, y = 1.9 + math.cos(a) * r * 1.55, 9.4 + math.sin(a) * r * .8; put(random.choice(small), x, y, rn(.45, .95), dz=(1 - r ** 1.6) * .62 - .05, tilt=.5)
if SHOT == 'dig':
    a, b, c, d = PIT; ROPE = flat('rope', (.75, .72, .64), .8, 30); WB = flat('board', (.42, .29, .17), .8, 5); st = []
    for x, y in ((a - .35, c - .35), (b + .35, c - .35), (b + .35, d + .35), (a - .35, d + .35)): st.append((x, y, h(x, y))); link('peg', tubes('peg', [[(V((x, y, h(x, y) - .1)), .022), (V((x, y, h(x, y) + .34)), .022)]], WB))
    link('rope', tubes('rope', [[(V((*st[i][:2], st[i][2] + .29)), .005), (V((*st[(i + 1) % 4][:2], st[(i + 1) % 4][2] + .29)), .005)] for i in range(4)], ROPE))
    for k in range(90): t = random.random(); put(random.choice(small), 4.2 + rn(-1.3, 1.3) * (1 - t), 10.4 + rn(-1, 1) * (1 - t), rn(.12, .4), dz=t * .7)
    q = grid('spoil', lin(2.2, 6.6, 160), lin(8.4, 12.6, 160), lambda x, y: (x, y, h(x, y) - .05 + max(0, 1 - math.hypot((x - 4.4) / 1.9, (y - 10.5) / 1.6)) * (1.15 + fbm(x, y, 1.6) * .35))); q.data.materials.append(flat('soil', (.17, .105, .062), .95, 9))
    out_ = lambda x, y: not (a - .8 < x < b + .8 and c - 1 < y < d + .8) and math.hypot(x - 4.4, y - 10.5) > 2; grass(lambda x, y: out_(x, y) and (y > 11 or abs(x) > 4.5), 3600, 5200, low=out_); rocks([(-8.4, 14, 1.5, 0, .4)])
if CAMP:
    def tent(x, y, s, rz, seed):
        R = random.Random(seed); n = 11; z0 = h(x, y) - .1; apex = V((0, 0, 2.35)); poles = []
        for i in range(n): a = i / n * 6.28 + R.uniform(-.06, .06); b = V((math.cos(a) * 1.75, math.sin(a) * 1.75, 0)); d = apex - b; poles.append([(b, .032), (b + d * (1.12 + R.uniform(0, .10)), .02)])
        po = link('poles', tubes(f'poles{seed}', poles, WOOD)); vs = []; nu, nv = 480, 140
        for j in range(nv + 1):
            v = j / nv * .95
            for i in range(nu): a = i / nu * 6.28; sag = abs(math.sin(a * n / 2)) ** .8 * .13 * math.sin(v * 3.14); r = 1.8 * (1 - v) - sag * 1.1 + FR(V((math.cos(a) * 2, math.sin(a) * 2, v * 4 + seed)), 1, 2, 4) * .035; vs.append((math.cos(a) * r, math.sin(a) * r, v * 2.35))
        door = lambda i, j: abs(i / nu * 6.28 - 4.71) < .27 * (1 - j / nv * 1.05) and j < nv * .56
        me = bpy.data.meshes.new('tent'); me.from_pydata(vs, [], [(j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + (i + 1) % nu, (j + 1) * nu + i) for j in range(nv) for i in range(nu) if not door(i, j)]); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(HIDE); te = link('tent', me); so = te.modifiers.new('s', 'SOLIDIFY'); so.thickness = .03
        for q in (po, te): q.location = (x, y, z0); q.scale = (s, s, s); q.rotation_euler = (0, 0, rz)
        for i in range(17):
            a = i / 17 * 6.28 + .1
            if abs(((a + rz - 4.71 + 3.14) % 6.28) - 3.14) > .4: put(small[i % len(small)], x + math.cos(a) * 1.86 * s, y + math.sin(a) * 1.86 * s, R.uniform(.35, .6), dz=-.03)
        if SHOT == 'campnight': light('POINT', (x, y, z0 + .7), 45 * s, (1, .42, .12), .3)
    TT = [(-5.0, 11.8, 1.15, .25), (5.4, 12.6, 1.2, -.3), (1.0, 18, 1.15, .05), (-10.4, 18, 1.2, .3), (11.5, 20, 1.2, -.2)]
    for i, (x, y, s, rz) in enumerate(TT): tent(x, y, s, rz, i + 1)
    FX, FY = 0, 9.0; fz = h(FX, FY); bpy.ops.mesh.primitive_circle_add(vertices=40, radius=.75, fill_type='NGON', location=(FX, FY, fz + .06)); bpy.context.object.data.materials.append(ASH)
    for k in range(15): a = k / 15 * 6.28; put(small[k % len(small)], FX + math.cos(a) * .7, FY + math.sin(a) * .7, rn(.45, .65))
    link('logs', tubes('logs', [[(V((FX + math.cos(a) * .5, FY + math.sin(a) * .5, fz + .08)), .05), (V((FX - math.cos(a) * .06, FY - math.sin(a) * .06, fz + .5)), .035)] for a in (.2, 1.4, 2.5, 3.6, 4.7, 5.6)], WOOD))
    light('POINT', (FX, FY - .05, fz + .7), 240 if SHOT == 'campnight' else 30, (1, .38, .10), .2)
    far_ = lambda x, y: (y > 13.5 or abs(x) > 7.5) and all(math.hypot(x - a, y - b) > 2.7 for a, b, *_ in TT); grass(far_, 3600, 4200, low=lambda x, y: math.hypot(x, y - 9) > 1.6 and all(math.hypot(x - a, y - b) > 2.4 for a, b, *_ in TT)); rocks([(-8.4, 9.2, 1.0, 1, 1), (9.6, 10.2, 1.2, 0, 2)]); pebbles(far_, 60)
# --- свет, небо, камера
az, el, e, col = K['sun']; d = V((math.sin(math.radians(az)) * math.cos(math.radians(el)), math.cos(math.radians(az)) * math.cos(math.radians(el)), math.sin(math.radians(el)))); s = light('SUN', (0, 0, 10), e, col); s.data.angle = .012; s.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; t = w.node_tree; bg = [n for n in t.nodes if n.type == 'BACKGROUND'][0]; env = t.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(f"{A}{K['sky']}/{K['sky']}.hdr"); mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value[2] = math.radians(K['rot']); tc = t.nodes.new('ShaderNodeTexCoord'); L = t.links.new; L(tc.outputs['Generated'], mp.inputs[0]); L(mp.outputs[0], env.inputs[0])
vb, vt = K['vis']; mv = t.nodes.new('ShaderNodeMix'); mv.data_type = 'RGBA'; mv.blend_type = 'MULTIPLY'; mv.inputs[0].default_value = 1; mv.inputs[7].default_value = (*vt, 1); L(env.outputs[0], mv.inputs[6]); b2 = t.nodes.new('ShaderNodeBackground'); L(mv.outputs[2], b2.inputs[0]); b2.inputs[1].default_value = vb; cl = t.nodes.new('ShaderNodeMix'); cl.data_type = 'RGBA'; cl.blend_type = 'DARKEN'; cl.inputs[0].default_value = 1; cl.inputs[7].default_value = (12, 12, 12, 1); L(env.outputs[0], cl.inputs[6]); tn = t.nodes.new('ShaderNodeMix'); tn.data_type = 'RGBA'; tn.blend_type = 'MULTIPLY'; tn.inputs[0].default_value = 1; tn.inputs[7].default_value = (*((.34, .60, 1.25) if NIGHT else (1, 1, 1)), 1); L(cl.outputs[2], tn.inputs[6]); L(tn.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = K['st']
lp = t.nodes.new('ShaderNodeLightPath'); ms = t.nodes.new('ShaderNodeMixShader'); wo = [n for n in t.nodes if n.type == 'OUTPUT_WORLD'][0]; L(lp.outputs['Is Camera Ray'], ms.inputs[0]); L(bg.outputs[0], ms.inputs[1]); L(b2.outputs[0], ms.inputs[2]); L(ms.outputs[0], wo.inputs[0])
cz, ct, cl_ = K.get('cam', (1.55, 90.4, 31)); cam = bpy.data.cameras.new('c'); co_ = link('c', cam); S.camera = co_; co_.location = (0, 0, cz + (0 if SHOT == 'spring' else h(0, 0))); co_.rotation_euler = (math.radians(ct), 0, 0); cam.lens = cl_; cam.clip_end = 30000; cam.dof.use_dof = True; cam.dof.focus_distance = 8; cam.dof.aperture_fstop = 5.6
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.max_bounces = 5; S.cycles.sample_clamp_indirect = 4; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .05
S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = 1920, 1080, SCALE; S.view_settings.view_transform = 'AgX'; S.view_settings.exposure = K['exp'] + float(os.environ.get('EXP', 0)); S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_depth = '16'; S.render.filepath = OUT; S.render.threads_mode = 'FIXED'; S.render.threads = int(os.environ.get('TH', 4))
bpy.ops.render.render(write_still=True); print('DONE', SHOT)
# глубина D = d / (d + 60 м), небо = 1 для тумана и слоёв
for ob in S.objects:
    if ob.type == 'LIGHT': ob.hide_render = True
cam.dof.use_dof = False; q = N('depth'); vd = q.n('CameraData').outputs['View Distance']; q.l(q.ma('DIVIDE', vd, q.ma('ADD', vd, 60)), (e := q.n('Emission')).inputs[0]); S.view_layers[0].material_override = q.out(e)
L(bg.outputs[0], wo.inputs[0]); [t.links.remove(l) for l in list(bg.inputs[0].links)]; bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = 1; S.view_settings.view_transform = 'Raw'; S.view_settings.exposure = 0; S.cycles.samples = 10; S.cycles.use_denoising = False; S.cycles.max_bounces = 0; S.render.filepath = OUT.replace('.png', '_depth.png'); bpy.ops.render.render(write_still=True)
