# Зимние фоны «Руна» в Blender Cycles. SHOT=... /opt/bl/v/bin/python snow.py out.png scale spp   Модели, текстуры, небо: Poly Haven (CC0)
import bpy, sys, math, random, os
from mathutils import Vector, noise
OUT, SCALE, SPP = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); SHOT = os.environ['SHOT']; A = '/opt/bl/assets/'; T = '/opt/bl/tex/'
# небо, поворот, яркость, солнце(азимут от камеры вправо, высота, сила, цвет), экспозиция, камера(z, наклон, мм)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a))))
K = dict(  # st свет неба, vis (яркость, оттенок) видимого неба
  camp=dict(sky='snow_field_2_puresky', st=.32, vis=(.62, (.62, .84, 1.15)), sun=(-68, 13, 4.2, (1, .80, .56)), exp=.0, seed=3),
  campnight=dict(sky='qwantani_night_puresky', st=.045, vis=(.05, (.45, .7, 1.3)), sun=(-50, 32, .10, (.40, .60, 1)), exp=1.0, seed=3),
  plain=dict(sky='snow_field_2_puresky', st=.32, vis=(.62, (.62, .84, 1.15)), sun=(-66, 11, 4.4, (1, .78, .54)), exp=.05, seed=9),
  home=dict(sky='qwantani_dusk_2_puresky', st=.15, vis=(.42, (1.05, .85, .9)), sun=(52, 8, 5.5, (1, .46, .20)), exp=.35, seed=61),
  mound=dict(sky='kloofendal_overcast_puresky', st=.035, vis=(.03, (.5, .75, 1.3)), sun=(-50, 40, .12, (.40, .60, 1)), exp=1.0, seed=57),
  ridge=dict(sky='kloofendal_overcast_puresky', st=.36, vis=(.42, (.72, .88, 1.1)), sun=(-72, 14, 2.0, (1, .86, .70)), exp=-.35, seed=15),
  river=dict(sky='snow_field_2_puresky', st=.32, vis=(.62, (.62, .84, 1.15)), sun=(-62, 13, 4.0, (1, .80, .56)), exp=.0, seed=21, cam=(1.9, 84, 31)),
  icelow=dict(sky='qwantani_dusk_2_puresky', st=.17, vis=(.42, (1.05, .85, .9)), sun=(34, 7, 5.0, (1, .46, .20)), exp=.35, seed=21, cam=(1.0, 86, 31)),
  edge=dict(sky='kloofendal_overcast_puresky', st=.40, vis=(.42, (.72, .88, 1.1)), sun=(-60, 28, 1.3, (.9, .95, 1)), exp=-.25, seed=33, cam=(2.1, 80, 28)),
  wall=dict(sky='kloofendal_overcast_puresky', st=.42, vis=(.4, (.72, .88, 1.1)), sun=(-140, 45, 1.2, (.85, .93, 1)), exp=.1, seed=35, cam=(1.0, 90, 31)),
  gorge=dict(sky='kloofendal_overcast_puresky', st=.42, vis=(.5, (.62, .82, 1.15)), sun=(-60, 60, .15, (.7, .85, 1)), exp=.1, seed=41),
  gorgedawn=dict(sky='qwantani_sunrise_puresky', st=.42, vis=(.8, (1.05, .95, .9)), sun=(7, 27, 4.6, (1, .70, .40)), exp=-.35, seed=41),
  hole=dict(sky='kloofendal_overcast_puresky', st=.02, vis=(.02, (.5, .75, 1.3)), sun=(0, 60, .0, (1, 1, 1)), exp=.35, seed=51, cam=(1.0, 88, 28)))[SHOT]
CAMPS = SHOT in ('camp', 'campnight'); RIV = SHOT in ('river', 'icelow'); GOR = SHOT in ('gorge', 'gorgedawn'); SEED = K['seed']
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; C = S.collection; random.seed(SEED); FR = noise.fractal
def fbm(x, y, f, o=5): return FR(Vector((x * f, y * f, SEED * 1.7)), 1, 2, o)
def drift(x, y):  # заструги: вытянутые ветром гребни
    u = x * .9 + y * .25; v = y - x * .22
    return (1 - abs(noise.noise(Vector((u * .16, v * .62, SEED))))) ** 3 * .13 + (1 - abs(noise.noise(Vector((u * .5, v * 1.7, SEED + 5))))) ** 4 * .035
def h(x, y):
    z = fbm(x, y, .07) * .28 + drift(x, y) + max(0, y - 14) * .012
    if RIV: # река поперёк кадра
        near = 4.3 + math.sin(x * .22) * .45 if SHOT == 'river' else -30; far = 21 + math.sin(x * .13 + 1) * 1.8
        b = max(1 - sm(near - 1.2, near + .5, y), sm(far - .6, far + 2.2, y)); return -.55 + b * (.75 + z)
    if SHOT == 'mound': return z + 1.25 * math.exp(-((x + .3) ** 2 / 3.2 + (y - 11) ** 2 / 2.4)) 
    if SHOT == 'ridge': return z + sm(16, 58, y) * (11 + fbm(x, 0, .03) * 5) + sm(2, 9, abs(x)) * .3
    if SHOT == 'edge': # плато справа, обрыв слева
        d = y - EDGE(x); k = sm(-.12, .16, d); return z + .14 * (1 - sm(.1, 1.3, d))
    if GOR:
        w = 7.2 + fbm(3, y, .10) * 2.6 + max(0, y - 22) * -.05; a = abs(x - fbm(9, y, .035) * 4); return z + sm(w - 3.6, w + .8, a) * 2.0
    return z
EDGE = lambda x: 6.9 - x * .30 + fbm(x, 0, .35) * .8 + fbm(x, 4, 1.1) * .16
def link(n, d): o = bpy.data.objects.new(n, d); C.objects.link(o); return o
def grid(name, xs, ys, f, uvs=1 / 3.2):
    nx, ny = len(xs), len(ys); vs = [f(x, y) for y in ys for x in xs]; me = bpy.data.meshes.new(name); me.from_pydata(vs, [], [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)])
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); uv = me.uv_layers.new(); co = [0.0] * (len(me.loops) * 2)
    for l in me.loops: q = vs[l.vertex_index]; co[l.index * 2] = q[0] * uvs; co[l.index * 2 + 1] = q[1] * uvs
    uv.data.foreach_set('uv', co); return link(name, me)
def nodes(name): m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); return m, t, t.nodes.new('ShaderNodeOutputMaterial')
def img(t, f, data=False): n = t.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(T + f, check_existing=True); n.image.colorspace_settings.name = 'Non-Color' if data else 'sRGB'; return n
def snowbsdf(t, vec=None, tint=(.90, .94, 1.0)):
    L = t.links.new; p = t.nodes.new('ShaderNodeBsdfPrincipled'); p.inputs['Base Color'].default_value = (*[c * .88 for c in tint], 1); p.inputs['Roughness'].default_value = .62; p.inputs['Specular IOR Level'].default_value = .25
    p.inputs['Subsurface Weight'].default_value = .35; p.inputs['Subsurface Radius'].default_value = (.35, .6, 1.0); p.inputs['Subsurface Scale'].default_value = .05
    ge = t.nodes.new('ShaderNodeNewGeometry'); prev = None
    for sc, st, di in ((1.3, .35, .16), (7, .35, .035), (55, .4, .006)):
        n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = 5; n.inputs['Roughness'].default_value = .6; L(ge.outputs['Position'], n.inputs['Vector'])
        b = t.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = st; b.inputs['Distance'].default_value = di; L(n.outputs[0], b.inputs['Height'])
        if prev: L(prev.outputs[0], b.inputs['Normal'])
        prev = b
    L(prev.outputs[0], p.inputs['Normal']); return p
def snowmat():
    m, t, o = nodes('snow'); p = snowbsdf(t); t.links.new(p.outputs[0], o.inputs[0]); return m
SNOW = snowmat()
def cap(t, out, lo=.35, hi=.62):  # снег на верхних гранях
    if not out.inputs[0].links: return
    L = t.links.new; src = out.inputs[0].links[0].from_socket; ge = t.nodes.new('ShaderNodeNewGeometry'); sp = t.nodes.new('ShaderNodeSeparateXYZ'); L(ge.outputs['Normal'], sp.inputs[0]); n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 3.5; n.inputs['Detail'].default_value = 7; L(ge.outputs['Position'], n.inputs['Vector'])
    a = t.nodes.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; L(n.outputs[0], a.inputs[0]); a.inputs[1].default_value = .9; L(sp.outputs[2], a.inputs[2]); r = t.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value = lo + .45; r.inputs[2].default_value = hi + .45; L(a.outputs[0], r.inputs[0])
    mx = t.nodes.new('ShaderNodeMixShader'); L(r.outputs[0], mx.inputs[0]); L(src, mx.inputs[1]); L(snowbsdf(t).outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0])
def load(aid, pick):
    with bpy.data.libraries.load(f'{A}{aid}/{aid}.blend') as (s, d): d.objects = [n for n in s.objects if pick(n)]
    r = sorted([o for o in d.objects if o and o.type == 'MESH'], key=lambda o: o.name)
    for m in {m for o in r for m in o.data.materials if m}:
        if m.name.startswith(('grass',)): continue
        q = [n for n in m.node_tree.nodes if n.type == 'OUTPUT_MATERIAL']
        if q:
            nt = m.node_tree
            for pr in [n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED']:
                if pr.inputs[0].links: hs = nt.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = .28; hs.inputs['Value'].default_value = .5; nt.links.new(pr.inputs[0].links[0].from_socket, hs.inputs['Color']); nt.links.new(hs.outputs[0], pr.inputs[0])
            cap(nt, q[0])
    return r
def put(o, x, y, s=1, rz=None, dz=0, tilt=0, z=None):
    n = link(o.name, o.data)
    for m in o.modifiers:
        k = n.modifiers.new(m.name, m.type)
        if m.type == 'NODES': k.node_group = m.node_group
    n.location = (x, y, (h(x, y) if z is None else z) + dz); n.scale = (s, s, s) if isinstance(s, (int, float)) else s
    n.rotation_euler = (random.uniform(-tilt, tilt), random.uniform(-tilt, tilt), random.uniform(0, 6.28) if rz is None else rz); return n
lod = lambda k: (lambda n: n.endswith(k))
bo = load('namaqualand_boulder_02', lod('LOD1')) + load('namaqualand_boulder_05', lod('LOD0')); small = load('namaqualand_boulders_01', lod('LOD1'))
def flat(name, col, rough=.8, bump=None):
    m, t, o = nodes(name); p = t.nodes.new('ShaderNodeBsdfPrincipled'); p.inputs['Roughness'].default_value = rough; L = t.links.new
    ge = t.nodes.new('ShaderNodeNewGeometry'); n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = bump or 6; n.inputs['Detail'].default_value = 7; L(ge.outputs['Position'], n.inputs['Vector']); r = t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .7
    r.color_ramp.elements[0].color = (*[c * .5 for c in col], 1); r.color_ramp.elements[1].color = (*[min(1, c * 1.35) for c in col], 1); L(n.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Base Color']); b = t.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .5; b.inputs['Distance'].default_value = .02; L(n.outputs[0], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal']); L(p.outputs[0], o.inputs[0]); return m, t, o
TWIG = flat('twig', (.085, .055, .040))[0]; STRAW = flat('straw', (.42, .30, .15), .8, 2)[0]; WOOD = flat('wood', (.16, .10, .065), .8, 14)[0]
HIDE, ht, ho = flat('hide', (.25, .155, .09), .9, 2.2); cap(ht, ho, .55, .95)
def tubes(name, segs, mat):  # segs: списки (Vector, r)
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 1
    for sg in segs:
        sp = cu.splines.new('POLY'); sp.points.add(len(sg) - 1)
        for p, (v, r) in zip(sp.points, sg): p.co = (*v, 1); p.radius = r
    cu.materials.append(mat); return cu
def bushcurve(k):  # голая карликовая ива
    R = random.Random(k); segs = []
    def grow(p, d, r, n):
        sg = [(p, r)]
        for i in range(5):
            d = (d + Vector((R.gauss(0, .2), R.gauss(0, .2), R.gauss(.07, .1)))).normalized(); p = p + d * (.055 + .03 * n) ; r *= .82; sg.append((p, r))
            if n and R.random() < .62: grow(p, (d + Vector((R.gauss(0, .7), R.gauss(0, .7), .2))).normalized(), r * .75, n - 1)
        segs.append(sg)
    for i in range(R.randint(5, 8)): a = R.uniform(0, 6.28); grow(Vector((math.cos(a) * .05, math.sin(a) * .05, -.05)), Vector((math.cos(a) * .7, math.sin(a) * .7, 1)).normalized(), .013, 3)
    return tubes(f'bush{k}', segs, TWIG)
def tuft(k):
    R = random.Random(k); segs = []
    for i in range(46):
        a = R.uniform(0, 6.28); l = R.uniform(.12, .34); q = Vector((math.cos(a), math.sin(a), 0)); b = R.uniform(.1, .5); r0 = q * R.uniform(0, .05); segs.append([(r0 + q * b * l * t * t + Vector((l * .3 * t * t, 0, l * t * (1 - .25 * t))), .0028 * (1.05 - t)) for t in (0, .35, .7, 1)])
    return tubes(f'tuft{k}', segs, STRAW)
BU = [bpy.data.objects.new('b', bushcurve(k)) for k in range(5)]; TU = [bpy.data.objects.new('t', tuft(k)) for k in range(5)]
rn = random.uniform
def veg(ok, nb=70, nt=260, y0=4, y1=60):
    for k in range(nb):
        y = y0 + (y1 - y0) * random.random() ** 1.3; x = rn(-1, 1) * (4 + y * .66)
        if ok(x, y): put(random.choice(BU), x, y, rn(.8, 1.7), dz=-.05)
    for k in range(nt):
        y = y0 + (y1 * .6 - y0) * random.random() ** 1.6; x = rn(-1, 1) * (3 + y * .66)
        if ok(x, y) and fbm(x, y, .3) > -.1: put(random.choice(TU), x, y, rn(.7, 1.5), dz=-.05)
def rocks(L_): [put(bo[i], x, y, s, r, dz=-.14 * s) for x, y, s, i, r in L_]
def light(kind, loc, e, col, size=.2):
    d = bpy.data.lights.new('l', kind); d.energy = e; d.color = col; o = link('l', d); o.location = loc
    if kind == 'POINT': d.shadow_soft_size = size
    return o
def cliffmesh(name, pts, tex='rock_face_03', scale=5.0, amp=1.0):
    'pts(u,v)->(Vector, normal); u вдоль, v вверх'
    im = bpy.data.images.load(T + tex + '_disp.jpg'); W_, H_ = im.size; px = im.pixels[:]
    def dsp(a, b): i = int((a % 1) * (W_ - 1)); j = int((b % 1) * (H_ - 1)); return px[(j * W_ + i) * 4] - .5
    return dsp
def rockmat(tex, lo=.35, hi=.62):
    m, t, o = nodes('rock'); L = t.links.new; p = t.nodes.new('ShaderNodeBsdfPrincipled'); d = img(t, tex + '_diff.jpg'); hs = t.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = .5; hs.inputs['Value'].default_value = .75; L(d.outputs[0], hs.inputs['Color']); L(hs.outputs[0], p.inputs['Base Color']); n = img(t, tex + '_nor.jpg', True); nm = t.nodes.new('ShaderNodeNormalMap'); nm.inputs[0].default_value = 1.4; L(n.outputs[0], nm.inputs['Color']); L(nm.outputs[0], p.inputs['Normal']); p.inputs['Roughness'].default_value = .85; L(p.outputs[0], o.inputs[0]); cap(t, o, lo, hi); return m
def lin(a, b, n): return [a + (b - a) * i / (n - 1) for i in range(n)]
def rockwall(name, base, tex, un, vn, ulen, vlen, uvsc=6.0, amp=.9, lo=.35, hi=.62):
    'base(u,v)->(P,N): стена с крупными уступами + рельеф из карты высот'
    dsp = cliffmesh(name, None, tex); vs = []; uvs = []
    for j in range(vn):
        for i in range(un):
            u, v = i / (un - 1) * ulen, j / (vn - 1) * vlen; P, Nn = base(u, v)
            big = FR(Vector((u * .16, v * .10, SEED)), 1, 2, 4) * 1.5; strat = (abs((v * .36 + FR(Vector((u * .13, v * .22, 8)), 1, 2, 4) * 2.2) % 1 - .5) * 2) ** 2 * .5
            P = P + Nn * (big + strat + dsp(u / uvsc, v / uvsc) * amp + FR(Vector((u * .9, v * .9, SEED + 3)), 1, 2, 5) * .16); vs.append(P[:]); uvs.append((u / uvsc, v / uvsc))
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], [(j * un + i, j * un + i + 1, (j + 1) * un + i + 1, (j + 1) * un + i) for j in range(vn - 1) for i in range(un - 1)]); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); uv = me.uv_layers.new(); co = [0.0] * (len(me.loops) * 2)
    for l in me.loops: co[l.index * 2], co[l.index * 2 + 1] = uvs[l.vertex_index]
    uv.data.foreach_set('uv', co); me.materials.append(rockmat(tex, lo, hi)); return link(name, me)
# --- рельеф
if SHOT != 'hole' and SHOT != 'wall':
    ys = [-4 + 74 * (j / 520) ** 1.7 for j in range(521)]
    g = grid('ground', lin(-1, 1, 480), ys, lambda q, y: (lambda x: (x, y, h(x, y)))(q * (7 + max(0, y + 1) * .86))); g.data.materials.append(SNOW)
    if SHOT == 'edge':
        import bmesh; bm = bmesh.new(); bm.from_mesh(g.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y < EDGE(v.co.x) + .05], context='VERTS'); bm.to_mesh(g.data); bm.free()
        def lip(x, k):  # снежный карниз: выступает, закругляется и уходит под скалу
            a = k / 23; o = (.30 + fbm(x, 2, .8) * .22) ; e = EDGE(x); th = .42 + fbm(x, 7, .6) * .22
            if a < .3: y = e + .16 - (a / .3) * (.16 + o * .72); z = h(x, max(y, e)) - (a / .3) ** 2 * .05
            else: q = (a - .3) / .7 * 3.14159; y = e - o * .72 - math.sin(q) * o * .36 + (1 - math.cos(q)) * .5 * o * 1.7; z = h(x, e) - .05 - (1 - math.cos(q)) * .5 * th * 1.5 + noise.noise(Vector((x * 2.2, q * 1.3, 3))) * .05 * math.sin(q)
            return (x, y, z)
        grid('lip', lin(-14, 14, 700), list(range(24)), lip).data.materials.append(SNOW)
if not GOR and SHOT not in ('hole', 'wall'):  # дальние сопки
    far = lambda q, y: (lambda x: (x, y, (h(x * min(1, 70 / y), min(y, 70)) - .06) * (1 - sm(70, 170, y)) - 3 * sm(80, 200, y) * (SHOT != 'ridge') + (h(x * min(1, 70 / y), 70) * sm(70, 170, y) if SHOT == 'ridge' else 0) + sm(260, 1500, y) * (noise.ridged_multi_fractal(Vector((x * .0016, y * .0016, SEED)), 1, 2, 7, 1, 2) * 95 + 5) * (.75 if CAMPS else 1)))(q * y * 1.0)
    f = grid('far', lin(-1, 1, 420), [66 * (2600 / 66) ** (j / 260) for j in range(261)], far); m, t, o = nodes('farm'); p = t.nodes.new('ShaderNodeBsdfPrincipled'); p.inputs['Base Color'].default_value = (.16, .15, .16, 1); p.inputs['Roughness'].default_value = .9; t.links.new(p.outputs[0], o.inputs[0]); cap(t, o, .22, .40)
    # крупный шум для дальних склонов
    for n in t.nodes:
        if n.type == 'TEX_NOISE' and abs(n.inputs['Scale'].default_value - 3.5) < .01: n.inputs['Scale'].default_value = .03; n.inputs['Detail'].default_value = 12
    f.data.materials.append(m)
if SHOT in ('home', 'mound'): veg(lambda x, y: (y > 13 or abs(x) > 5) if SHOT == 'home' else y > 14 or abs(x) > 5, 60, 420); rocks([(8.6, 15, 1.5, 0, 1.2), (-10.5, 19, 1.9, 0, .2)])
if SHOT == 'mound': 
    zz = h(-.3, 9.6) - .12; me = bpy.data.meshes.new('door'); n = 60; vs = [(-.3 + math.cos(i / n * 3.1416) * (.36 + noise.noise(Vector((i * .2, 1, 1))) * .05), 9.42 + math.sin(i / n * 3.1416) * .22, zz + math.sin(i / n * 3.1416) * (.62 + noise.noise(Vector((i * .2, 5, 1))) * .06)) for i in range(n + 1)]; me.from_pydata(vs, [], [tuple(range(n + 1))]); m, t, o = nodes('glow'); e = t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (1, .30, .07, 1); e.inputs[1].default_value = .38; t.links.new(e.outputs[0], o.inputs[0]); me.materials.append(m); link('door', me); light('POINT', (-.3, 9.0, zz + .35), 7, (1, .50, .18), .3)
if SHOT in ('plain', 'ridge'):
    veg(lambda x, y: not (y < 10 and abs(x) < 5)); rocks([(-7.4, 11.5, 1.3, 0, .4), (8.4, 14, 1.6, 0, 2.2), (6.6, 9.4, .7, 1, 1)] if SHOT == 'plain' else [(-6.2, 9.6, 1.2, 1, .4), (9, 17, 2, 0, 2.2), (-13, 26, 2.4, 0, 1)])
if CAMPS:
    def tent(x, y, s, rz, seed):
        R = random.Random(seed); n = 11; z0 = h(x, y) - .1; apex = Vector((0, 0, 2.55)); poles = []
        for i in range(n): a = i / n * 6.28 + R.uniform(-.06, .06); b = Vector((math.cos(a) * 1.75, math.sin(a) * 1.75, 0)); d = apex - b; poles.append([(b, .032), (b + d * (1.14 + R.uniform(0, .10)) , .02)])
        po = link('poles', tubes(f'poles{seed}', poles, WOOD)); vs = []; nu, nv = 528, 150; fc = []
        for j in range(nv + 1):
            v = j / nv * .95
            for i in range(nu):
                a = i / nu * 6.28; sag = abs(math.sin(a * n / 2)) ** .8 * .13 * math.sin(v * 3.14) ; r = 1.80 * (1 - v) + .0 - sag * 1.1 + FR(Vector((math.cos(a) * 2, math.sin(a) * 2, v * 4 + seed)), 1, 2, 4) * .035; vs.append((math.cos(a) * r, math.sin(a) * r, v * 2.55 + 0))
        door = lambda i, j: abs((i / nu * 6.28 - 4.71)) < .27 * (1 - j / nv * 1.05) and j < nv * .56
        fc = [(j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + (i + 1) % nu, (j + 1) * nu + i) for j in range(nv) for i in range(nu) if not door(i, j)]
        me = bpy.data.meshes.new('tent'); me.from_pydata(vs, [], fc); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(HIDE); te = link('tent', me); so = te.modifiers.new('s', 'SOLIDIFY'); so.thickness = .03
        for q in (po, te): q.location = (x, y, z0); q.scale = (s, s, s); q.rotation_euler = (0, 0, rz)
        for i in range(15): a = i / 15 * 6.28 + rz; 
        for i in range(17):
            a = i / 17 * 6.28 + .1
            if abs(((a + rz - 4.71 + 3.14) % 6.28) - 3.14) > .4: put(small[i % len(small)], x + math.cos(a) * 1.86 * s, y + math.sin(a) * 1.86 * s, R.uniform(.35, .6), dz=-.03)
        if SHOT == 'campnight': light('POINT', (x, y, z0 + .7), 60 * s, (1, .42, .12), .3)
    tent(-4.6, 11.6, 1.15, .25, 1); tent(4.9, 12.6, 1.2, -.3, 2); tent(.6, 17.5, 1.15, 0.05, 3); tent(-9.5, 18, 1.2, .3, 4); tent(10.5, 20, 1.2, -.2, 5)
    # сушилка для мяса: почти пустая
    rx, ry = -1.35, 10.6; z = h(rx, ry); V = Vector; sg = []
    for sx in (-1, 1): sg += [[(V((rx + sx * .95, ry - .35, z - .1)), .03), (V((rx + sx * .85, ry + .1, z + 1.65)), .022)], [(V((rx + sx * .95, ry + .4, z - .1)), .03), (V((rx + sx * .85, ry - .1, z + 1.65)), .022)]]
    sg += [[(V((rx - 1.2, ry, z + 1.52)), .026), (V((rx + 1.2, ry, z + 1.5)), .022)], [(V((rx - 1.05, ry + .1, z + .95)), .02), (V((rx + 1.05, ry + .1, z + .97)), .02)]]; link('rack', tubes('rack', sg, WOOD))
    MEAT = flat('meat', (.20, .045, .03), .5, 12)[0]
    for q in (-.5, -.28): 
        me = link('meat', tubes('meat', [[(V((rx + q, ry, z + 1.52)), .02), (V((rx + q + .02, ry, z + 1.35)), .05), (V((rx + q, ry, z + 1.1)), .035), (V((rx + q, ry, z + 1.0)), .008)]], MEAT))
    # костёр
    FX, FY = 2.35, 8.6; fz = h(FX, FY); br = load('dry_branches_medium_01', lambda n: True)
    ASH = flat('ash', (.05, .042, .038), .95, 9)[0]; bpy.ops.mesh.primitive_circle_add(vertices=40, radius=.62, fill_type='NGON', location=(FX, FY, fz + .05)); bpy.context.object.data.materials.append(ASH)
    for k in range(12): a = k / 12 * 6.28; put(small[k % len(small)], FX + math.cos(a) * .56, FY + math.sin(a) * .56, rn(.42, .6))
    link('logs', tubes('logs', [[(V((FX + math.cos(a) * .42, FY + math.sin(a) * .42, fz + .08)), .045), (V((FX - math.cos(a) * .06, FY - math.sin(a) * .06, fz + .42)), .032)] for a in (.2, 1.4, 2.5, 3.6, 4.7, 5.6)], WOOD))
    if SHOT == 'campnight': light('POINT', (FX, FY - .05, fz + .6), 260, (1, .38, .10), .18)
    else: light('POINT', (FX, FY - .05, fz + .5), 40, (1, .38, .10), .18)
    veg(lambda x, y: y > 14 and abs(x) > 2.5 or abs(x) > 9, 50, 160); rocks([(-7.2, 8.2, .9, 1, 1), (9.6, 10.2, 1.1, 0, 2)])
if RIV:
    ic = grid('ice', lin(-1, 1, 300), [-4 + 36 * (j / 300) ** 1.5 for j in range(301)], lambda q, y: (q * (8 + (y + 4) * .9), y, -.22 + noise.noise(Vector((q * 5, y * .3, 2))) * .015)); m, t, o = nodes('ice'); L = t.links.new
    p = t.nodes.new('ShaderNodeBsdfPrincipled'); p.inputs['Roughness'].default_value = .09; p.inputs['IOR'].default_value = 1.31; ge = t.nodes.new('ShaderNodeNewGeometry')
    dn = t.nodes.new('ShaderNodeTexNoise'); dn.inputs['Scale'].default_value = 1.1; dn.inputs['Detail'].default_value = 4; L(ge.outputs['Position'], dn.inputs['Vector']); ad = t.nodes.new('ShaderNodeVectorMath'); ad.operation = 'MULTIPLY_ADD'; L(dn.outputs[1], ad.inputs[0]); ad.inputs[1].default_value = (.9, .9, 0); L(ge.outputs['Position'], ad.inputs[2])
    def crack(sc, wd):
        v = t.nodes.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value = sc; L(ad.outputs[0], v.inputs['Vector']); r = t.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value = 0; r.inputs[2].default_value = wd; r.inputs[3].default_value = 1; r.inputs[4].default_value = 0; L(v.outputs[0], r.inputs[0]); return r.outputs[0]
    def M(op, a, b): q = t.nodes.new('ShaderNodeMath'); q.operation = op; [L(v, q.inputs[i]) if not isinstance(v, (int, float)) else setattr(q.inputs[i], 'default_value', v) for i, v in enumerate((a, b))]; return q.outputs[0]
    cr = M('MAXIMUM', M('MULTIPLY', crack(.33, .022), .85), M('MULTIPLY', crack(1.05, .02), .32)); cl = t.nodes.new('ShaderNodeTexNoise'); cl.inputs['Scale'].default_value = .5; cl.inputs['Detail'].default_value = 7; L(ge.outputs['Position'], cl.inputs['Vector'])
    ra = t.nodes.new('ShaderNodeValToRGB'); ra.color_ramp.elements[0].position = .35; ra.color_ramp.elements[1].position = .72; ra.color_ramp.elements[0].color = (.008, .035, .052, 1); ra.color_ramp.elements[1].color = (.07, .19, .24, 1); L(cl.outputs[0], ra.inputs[0])
    mx = t.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L(cr, mx.inputs[0]); L(ra.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (.62, .78, .84, 1); L(mx.outputs[2], p.inputs['Base Color']); L(M('ADD', M('MULTIPLY', cr, .5), .09), p.inputs['Roughness'])
    sn = t.nodes.new('ShaderNodeTexNoise'); sn.inputs['Scale'].default_value = 1; sn.inputs['Detail'].default_value = 9; sn.inputs['Roughness'].default_value = .6; mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.16, .5, 1); L(ge.outputs['Position'], mp.inputs[0]); L(mp.outputs[0], sn.inputs['Vector']); r = t.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value = .545; r.inputs[2].default_value = .66; L(sn.outputs[0], r.inputs[0])
    ms = t.nodes.new('ShaderNodeMixShader'); L(r.outputs[0], ms.inputs[0]); L(p.outputs[0], ms.inputs[1]); L(snowbsdf(t).outputs[0], ms.inputs[2]); L(ms.outputs[0], o.inputs[0]); ic.data.materials.append(m)
    veg(lambda x, y: y > 23 or (SHOT == 'river' and y < 3.6 and 2.1 < abs(x) < 3.5), 90, 260, 2.5 if SHOT == 'river' else 23); rocks([(-9, 23.4, 1.6, 0, .3), (6, 24, 1.3, 1, 2), (13, 22.6, 1.8, 0, 1)] + ([(-3.7, 3.6, .55, 1, 1), (4.3, 4.3, .7, 0, 2)] if SHOT == 'river' else []))
if SHOT == 'edge':
    # скала под плато и дальняя стена ущелья в дымке
    rockwall('cl', lambda u, v: (Vector((u - 20, EDGE(u - 20) + .30 - (22 - v) * .03, v - 22.02)), Vector((-.3, -1, 0)).normalized()), 'rock_face_03', 620, 420, 40, 22.0, 6, .9)
    veg(lambda x, y: y > EDGE(x) + 3.5, 60, 200); rocks([(6.2, 11.5, 1.0, 0, .4), (-8, 17, 1.6, 0, 2)])
if SHOT == 'wall':
    rockwall('w', lambda u, v: (Vector((u - 14, 7.2 - v * .05 + sm(0, 28, abs(u - 14)) * -1.5, v - 9)), Vector((0, -1, .12)).normalized()), 'rock_face_03', 520, 420, 28, 20, 6.5, 1.1, .30, .55)
if GOR:
    c = lambda y: fbm(9, y, .035) * 4; wd = lambda y: 7.2 + fbm(3, y, .10) * 2.6 - max(0, y - 22) * .05
    for sd, tx in ((-1, 'rock_face_03'), (1, 'rock_face_04')):
        rockwall('g%d' % sd, lambda u, v: (Vector((c(u + 1) + sd * (wd(u + 1) - .2 + v * .10), u + 1, v - .8)), Vector((-sd, 0, 0))), tx, 420, 210, 72, 21, 7, 1.0)
    rockwall('gb', lambda u, v: (Vector((u - 24, 62 - abs(u - 24) * .2, v - 1)), Vector((0, -1, 0))), 'rock_face_03', 160, 120, 48, 15, 9, 1.5)
    veg(lambda x, y: abs(x - c(y)) > wd(y) - 3.4 and abs(x - c(y)) < wd(y) - .8, 40, 130, 5, 45)
    for k in range(34):
        y = rn(5, 45); sd = random.choice((-1, 1)); put(random.choice(bo), c(y) + sd * (wd(y) - rn(.4, 2.2)), y, rn(.4, 1.5), dz=-.15)
if SHOT == 'hole':  # разрез снежной норы: свод, пол, лампа
    vs = []; nu, nv = 420, 240
    for j in range(nv):
        for i in range(nu):
            a = i / (nu - 1) * 6.28319; b = -.25 + j / (nv - 1) * (math.pi * .5 + .25); d = Vector((math.sin(a) * math.cos(b), math.cos(a) * math.cos(b), math.sin(b))); r = 1 + FR(d * 2.0 + Vector((3, 1, 5)), 1, 2, 3) * .07 + (1 - abs(noise.noise(Vector((d.x * 4 + d.y, d.z * 9, d.y * 4))))) ** 3 * .06
            vs.append((d.x * 3.1 * r, 2.2 + d.y * 3.4 * r, d.z * 1.95 * r))
    dv_ = Vector((-.62, .78, .05)); ent = Vector((-2.35, 3.9, .42))  # лаз наружу
    fc = [q for j in range(nv - 1) for i in range(nu - 1) for q in [(j * nu + i, (j + 1) * nu + i, (j + 1) * nu + i + 1, j * nu + i + 1)] if (lambda w: w.length > 1.9 or (w - dv_ * w.dot(dv_)).length > .60)(Vector(vs[q[0]]) - ent)]
    me = bpy.data.meshes.new('dome'); me.from_pydata(vs, [], fc); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(SNOW); link('dome', me)
    X = Vector((.78, .62, 0)); tv = []; n = 90
    for j in range(30):
        for i in range(n + 1): a = i / n * 6.28319; c0 = ent + dv_ * (j / 29 * 1.5 - .16); rr = .60 + FR(Vector((math.cos(a), math.sin(a), j * .1)), 1, 2, 3) * .06 + .12 * max(0, 1 - j / 5); q = c0 + X * math.cos(a) * rr + Vector((0, 0, math.sin(a) * rr)); tv.append(q[:])
    me = bpy.data.meshes.new('tun'); me.from_pydata(tv, [], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(29) for i in range(n)]); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(SNOW); link('tun', me)
    grid('fl', lin(-4, 4, 260), lin(-1, 6.6, 240), lambda x, y: (x, y, fbm(x, y, .7) * .07 - .02 + sm(1.6, 3.0, math.hypot(x, (y - 2.4) * .9)) * .32)).data.materials.append(SNOW)
    # каменная плошка с жиром
    BX, BY = .25, 4.05; bz = fbm(BX, BY, .7) * .07 - .02; pv = []; prof = [(0, .0), (.15, .0), (.21, .05), (.225, .11), (.20, .125), (.17, .10), (.12, .075), (0, .07)]; n = 60
    for r_, z_ in prof:
        for i in range(n): a = i / n * 6.28319; k = 1 + noise.noise(Vector((math.cos(a) * 1.6, math.sin(a) * 1.6, z_ * 6))) * .16; pv.append((BX + math.cos(a) * r_ * k * 1.15, BY + math.sin(a) * r_ * k, bz + z_))
    me = bpy.data.meshes.new('bowl'); me.from_pydata(pv, [], [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(prof) - 1) for i in range(n)]); me.materials.append(flat('stone', (.10, .095, .09), .8, 9)[0]); link('bowl', me)
    light('POINT', (BX, BY, bz + .30), 15, (1, .64, .36), .04); light('POINT', tuple(ent + dv_ * 1.3 + Vector((0, 0, .1))), 14, (.30, .52, 1), .3); light('POINT', (.8, .2, 1.3), 1.6, (.45, .62, 1), .6)
# --- свет, небо, камера
az, el, e, col = K['sun']
if e: d = Vector((math.sin(math.radians(az)) * math.cos(math.radians(el)), math.cos(math.radians(az)) * math.cos(math.radians(el)), math.sin(math.radians(el)))); s = light('SUN', (0, 0, 10), e, col); s.data.angle = .012; s.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; t = w.node_tree; bg = [n for n in t.nodes if n.type == 'BACKGROUND'][0]; env = t.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(f"{A}{K['sky']}/{K['sky']}.hdr"); mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value[2] = math.radians(K.get('rot', 90)); tc = t.nodes.new('ShaderNodeTexCoord'); t.links.new(tc.outputs['Generated'], mp.inputs[0]); t.links.new(mp.outputs[0], env.inputs[0]); 
vb, vt = K['vis']; mv = t.nodes.new('ShaderNodeMix'); mv.data_type = 'RGBA'; mv.blend_type = 'MULTIPLY'; mv.inputs[0].default_value = 1; mv.inputs[7].default_value = (*vt, 1); t.links.new(env.outputs[0], mv.inputs[6]); b2 = t.nodes.new('ShaderNodeBackground'); t.links.new(mv.outputs[2], b2.inputs[0]); b2.inputs[1].default_value = vb
lp = t.nodes.new('ShaderNodeLightPath'); ms = t.nodes.new('ShaderNodeMixShader'); wo = [n for n in t.nodes if n.type == 'OUTPUT_WORLD'][0]; t.links.new(lp.outputs['Is Camera Ray'], ms.inputs[0]); t.links.new(bg.outputs[0], ms.inputs[1]); t.links.new(b2.outputs[0], ms.inputs[2]); t.links.new(ms.outputs[0], wo.inputs[0])
fi = t.nodes.new('ShaderNodeMix'); fi.data_type = 'RGBA'; fi.blend_type = 'MULTIPLY'; fi.inputs[0].default_value = 1; fi.inputs[7].default_value = (.62, .84, 1.22, 1); t.links.new(env.outputs[0], fi.inputs[6]); t.links.new(fi.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = K['st']
cz, ct, cl_ = K.get('cam', (1.55, 90.4, 31)); cam = bpy.data.cameras.new('c'); co_ = link('c', cam); S.camera = co_; co_.location = (0, 0, cz + (0 if RIV or SHOT in ('hole', 'wall') else 0 if SHOT == 'edge' else h(0, 0))); co_.rotation_euler = (math.radians(ct), 0, 0); cam.lens = cl_; cam.clip_end = 5000
cam.dof.use_dof = SHOT not in ('hole',); cam.dof.focus_distance = 7; cam.dof.aperture_fstop = 2.8
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.max_bounces = 5; S.cycles.sample_clamp_indirect = 4; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .05
S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = 1920, 1080, SCALE; S.view_settings.view_transform = 'AgX'; S.view_settings.exposure = K['exp'] + float(os.environ.get('EXP', 0)); S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_depth = '16'; S.render.filepath = OUT; S.render.threads_mode = 'FIXED'; S.render.threads = int(os.environ.get('TH', 4))
bpy.ops.render.render(write_still=True); print('DONE', SHOT)
# глубина (0..1 = 0..200 м, небо = 1) для метели, тумана и слоёв
for ob in S.objects:
    if ob.type == 'LIGHT': ob.hide_render = True
cam.dof.use_dof = False; dm, t, o = nodes('depth'); cd = t.nodes.new('ShaderNodeCameraData'); dv = t.nodes.new('ShaderNodeMath'); dv.operation = 'DIVIDE'; dv.inputs[1].default_value = 200; t.links.new(cd.outputs['View Distance'], dv.inputs[0]); e = t.nodes.new('ShaderNodeEmission'); t.links.new(dv.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], o.inputs[0]); S.view_layers[0].material_override = dm
w.node_tree.links.new(bg.outputs[0], wo.inputs[0]); [w.node_tree.links.remove(l) for l in list(bg.inputs[0].links)]; bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = 1; S.view_settings.view_transform = 'Raw'; S.view_settings.exposure = 0; S.cycles.samples = 10; S.cycles.use_denoising = False; S.cycles.max_bounces = 0; S.render.filepath = OUT.replace('.png', '_depth.png'); bpy.ops.render.render(write_still=True)
