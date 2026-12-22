# Фоны главы в Blender Cycles: SHOT=camp|fire|forest|edge|day|river. Модели и текстуры: Poly Haven (CC0). /opt/bl/v/bin/python camp.py out.png scale spp
import bpy, sys, math, random, os
from mathutils import Vector, noise
OUT, SCALE, SPP = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
A = '/opt/bl/assets/'
SHOT = os.environ.get('SHOT', 'camp'); CAMP = SHOT in ('camp', 'fire'); FLAME = os.environ.get('FLAME') == '1'
GORGE = SHOT in ('gorge', 'rock', 'chasm')
SEED = dict(deep=43, ground=52, gorge=61, rock=67, chasm=71, camp=7, fire=7, forest=11, edge=23, day=5, river=31)[SHOT]
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; C = S.collection; random.seed(SEED)
def load(aid, pick):
    p = f'{A}{aid}/{aid}.blend'
    with bpy.data.libraries.load(p) as (src, dst): dst.objects = [n for n in src.objects if pick(n)]
    r = sorted([o for o in dst.objects if o], key=lambda o: o.name); print('LOAD', aid, [o.name for o in r]); return r
def put(o, x, y, s=1, rz=None, dz=0, tilt=0):
    n = bpy.data.objects.new(o.name, o.data); C.objects.link(n)
    for m in o.modifiers:  # узлы геометрии (листья)
        k = n.modifiers.new(m.name, m.type)
        if m.type == 'NODES': k.node_group = m.node_group
    n.location = (x, y, h(x, y) + dz); n.scale = (s, s, s)
    n.rotation_euler = (random.uniform(-tilt, tilt), random.uniform(-tilt, tilt), random.uniform(0, 6.28) if rz is None else rz); return n
FIRE = Vector((2.75, 7.6))
river = lambda y: .3 + math.sin(y * .11 + .4) * 2.0 * min(1, y / 14)
def drop(x, y):  # 0 — твёрдая земля, 1 — пропасть
    if SHOT == 'chasm': return max(0, min(1, (1.55 + noise.noise(Vector((y * .4, 2, 0))) * .7 + y * .03 - abs(x - .25 - math.sin(y * .22) * .9)) / .45)) * max(0, min(1, (y - 2.0 - noise.noise(Vector((x * .9, 4, 0))) * 1.1 - abs(x - .25) * .5) / .6))
    e = (8.2 if SHOT == 'gorge' else 4.6) + noise.noise(Vector((x * .35, 1, 0))) * 1.3; return max(0, min(1, (y - e) / .9)) * max(0, min(1, (e + 15 - y) / 3))
def h(x, y):
    if GORGE:
        z = noise.fractal(Vector((x * .3, y * .3, SEED)), 1, 2, 5) * .12; return z - drop(x, y) * (15 + z * 8) + (max(0, y - 24) * .06 if SHOT != 'chasm' else 0)
    if SHOT == 'river':
        c = river(y); w_ = abs(x - c) - (2.3 + y * .012); b = max(0, min(1, (w_ + .5) / 1.9)); b = b * b * (3 - 2 * b)
        return -1.0 + b * 1.35 + max(0, w_ - 1.5) * .13 + noise.fractal(Vector((x * .3, y * .3, 3)), 1, 2, 4) * .16
    far = max(0, y - 12)
    z = noise.fractal(Vector((x * .13, y * .13, 3 + (0 if CAMP else SEED))), 1, 2, 5) * (.10 + min(1.1, far * .05)) + noise.noise(Vector((x * .9, y * .9, 0))) * .03
    return z + far * .035 + max(0, abs(x) - 6) * .06
# земля
N, W = (900, 60) if GORGE else (420, 90)
vs = [((i / N - .5) * W, (j / N) * W - 6) for j in range(N + 1) for i in range(N + 1)]
me = bpy.data.meshes.new('ground'); me.from_pydata([(x, y, h(x, y)) for x, y in vs], [], [(j * (N + 1) + i, j * (N + 1) + i + 1, (j + 1) * (N + 1) + i + 1, (j + 1) * (N + 1) + i) for j in range(N) for i in range(N)])
me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); uv = me.uv_layers.new(); 
co = [0.0] * (len(me.loops) * 2)
for l in me.loops: x, y = vs[l.vertex_index]; co[l.index * 2] = x / 2.6; co[l.index * 2 + 1] = y / 2.6
uv.data.foreach_set('uv', co); g = bpy.data.objects.new('ground', me); C.objects.link(g)
with bpy.data.libraries.load(A + 'forest_leaves_02/forest_leaves_02.blend') as (a, b): b.materials = [m for m in a.materials if 'forest' in m]
me.materials.append(b.materials[0])
lod = lambda k: (lambda n: n.endswith(k))
t1 = load('island_tree_01', lambda n: 'LOD' in n and not any(q in n for q in ('branch', 'leaves', 'twig')))
t2 = load('island_tree_02', lambda n: 'LOD' in n and not any(q in n for q in ('branch', 'leaves', 'twig')))
t3 = load('tree_small_02', lambda n: not any(q in n for q in ('leaves', 'branch', 'twig')))
trees = [t1[0], t2[0]] + [o for o in t3 if 'geometry' in o.name or 'LOD0' in o.name][:1]
bush = load('searsia_lucida', lod('LOD1')) ; roo = load('wild_rooibos_bush', lod('LOD1')); fern = load('fern_02', lambda n: True)
grass = load('grass_medium_01', lambda n: n.endswith('LOD1') and 'geo' not in n) or load('grass_medium_01', lod('LOD1'))
grass2 = load('grass_medium_02', lambda n: not n.endswith('geo') and 'nodes' not in n)
bo = load('namaqualand_boulder_02', lod('LOD1')) + load('namaqualand_boulder_05', lod('LOD0')); small = load('namaqualand_boulders_01', lod('LOD1'))
cliff = load('namaqualand_cliff_02', lod('LOD1')) + load('namaqualand_cliff_01', lod('LOD0')) ; trunk = load('dead_tree_trunk_02', lod('LOD1')); br = load('dry_branches_medium_01', lambda n: True)
def clear(x, y):  # поляна, где стоят люди
    return y < 10.5 and abs(x) < 5.6 + (y - 5) * .1
if CAMP:
    # лес рядами: ближние крупные по краям, дальше гуще
    for x, y, s, i in [(-6.3, 9.8, 1.75, 0), (8.6, 13.5, 1.8, 1), (-10, 15, 2.0, 0), (13, 19, 2.1, 0), (-7.5, 21, 1.9, 1), (8.5, 25, 1.9, 1), (3.6, 21, 1.25, 0)]: put(trees[i], x, y, s, tilt=.05)
    for k in range(75):
        y = 23 + 42 * random.random() ** .8; x = random.uniform(-1, 1) * (6 + y * .62)
        if abs(x + .6) < 1.2 + y * .085: continue
        put(random.choice(trees), x, y, random.uniform(1.3, 2.1), tilt=.06)
    for k in range(60):
        y = random.uniform(9, 30); x = random.uniform(-1, 1) * (4 + y * .6)
        if clear(x, y) or (abs(x) < 1.6 and y < 17): continue
        put(random.choice(bush), x, y, random.uniform(.5, 1.0), dz=-.05)
    for x, y, s, i, r in [(4.9, 9.4, 1.0, 0, .4), (-4.9, 8.0, .8, 0, 2.2), (5.6, 7.6, .9, 1, 1), (-5.6, 6.8, .9, 1, .3), (0.7, 12.6, 1.1, 0, .1)]: put(bo[i % len(bo)], x, y, s, r, dz=-.08)
    put(cliff[0], 17, 40, 1.7, .5, dz=-1.5); put(cliff[0], -21, 44, 1.9, 2.8, dz=-1.5)
    put(trunk[0], 3.2, 9.35, .75, .12, dz=.0)
    n = 0
    while n < 5200:
        y = 3.2 + 24 * random.random() ** 1.5; x = random.uniform(-1, 1) * (2.4 + y * .62)
        d = noise.noise(Vector((x * .55, y * .55, 9))) + (.0 if not clear(x, y) else -.42)
        if d < -.08 or (Vector((x, y)) - FIRE).length < 1.0: n += .2; continue
        put(random.choice(grass if random.random() < .5 else grass2), x, y, random.uniform(.8, 1.7), tilt=.15); n += 1
    for k in range(120):
        y = random.uniform(3.5, 20); x = random.uniform(-1, 1) * (2.4 + y * .6)
        if (Vector((x, y)) - FIRE).length < .9: continue
        put(random.choice(small), x, y, random.uniform(.12, .5), dz=-.03)
        if not clear(x, y): put(random.choice(fern + roo), x + .3, y + .5, random.uniform(.6, 1.1))
    for k in range(26):
        y = random.uniform(3.5, 14); x = random.uniform(-1, 1) * (2.4 + y * .6); b0 = (None if GORGE and drop(x, y) > 0 else put(random.choice(br), x, y, random.uniform(.5, 1.0), dz=.03)); 
    # костёр: круг камней, ветки шалашом, угли, пламя
    fz = h(*FIRE)
    for k in range(11):
        a = k / 11 * 6.28; put(small[k % len(small)], FIRE.x + math.cos(a) * .47, FIRE.y + math.sin(a) * .47, random.uniform(.36, .5), dz=.0)
    for k in range(9):
        a = k / 9 * 6.28 + .3; o = put(br[k % len(br)], FIRE.x + math.cos(a) * .3, FIRE.y + math.sin(a) * .3, .62, 0, dz=.02); d = Vector((-math.cos(a) * .32, -math.sin(a) * .32, .42)); o.rotation_euler = d.to_track_quat('Y', 'Z').to_euler()
else:
    def bad(x, y):  # где деревьям и кустам нельзя
        if SHOT == 'deep': return y < 6 or abs(x + .9 - math.sin(y * .2) * 1.6) < .9 + max(0, y - 16) * .03 or (y < 10 and abs(x) < 2.2)
        if SHOT == 'ground': return y < 9.5 or abs(x) < 1
        if SHOT == 'chasm': return y < 9 or abs(x) < 5.2
        if GORGE: return y < 27 and not (y < 8 and abs(x) > 7)
        if SHOT == 'forest': return y < 6.2 or abs(x - .5) < .8 + max(0, y - 16) * .03 or (y < 11 and abs(x) < 2.6)
        if SHOT == 'edge': return y < 13 or abs(x) < 1.25 + max(0, 17 - y) * .3
        if SHOT == 'day': return y < 9 or abs(x + 1.5) < 5.2 + y * .16
        return abs(x - river(y)) < 4.4 + (3 if y < 12 else 0)
    fixed = dict(deep=[(-3.3, 6.6, 1.9, 1), (3.7, 7.2, 1.8, 0), (5.8, 10, 1.9, 1), (-5.6, 10.4, 1.8, 0), (1.9, 12.2, 1.7, 1), (-2.9, 15, 1.8, 0)], ground=[(-3.4, 9.8, 1.8, 0), (3.2, 10.6, 1.8, 1)], gorge=[(-6.4, 7.0, 1.9, 0), (7.6, 7.6, 1.7, 1)], rock=[], chasm=[(-6.2, 9.5, 1.7, 1), (6.4, 10.5, 1.8, 0)], forest=[(-4.1, 7.4, 1.6, 0), (4.9, 8.4, 1.7, 1), (-2.6, 12.6, 1.6, 1), (3.1, 14, 1.7, 0), (-6.5, 11, 1.8, 0), (7.4, 12.5, 1.8, 0)], edge=[(-5.4, 13.4, 1.8, 0), (4.7, 14.2, 1.8, 1), (-2.9, 17.5, 1.7, 1), (3.2, 18.6, 1.8, 0), (-9, 14, 1.8, 1), (9, 14.5, 1.9, 0)], day=[(-8.6, 11.5, 1.8, 1), (7.0, 12.5, 1.8, 0), (10.6, 16, 2, 1)], river=[(-8.8, 14, 1.8, 0), (9.6, 15, 1.9, 1)])[SHOT]
    for x, y, s, i in fixed: put(trees[i], x, y, s, tilt=.05)
    k = 0
    while k < dict(deep=120, ground=60, gorge=46, rock=40, chasm=50, forest=95, edge=100, day=42, river=48)[SHOT]:
        y = 9 + 48 * random.random() ** .9; x = random.uniform(-1, 1) * (5 + y * .62)
        if bad(x, y): k += .02; continue
        put(random.choice(trees), x, y, random.uniform(1.25, 2.05), tilt=.06); k += 1
    for k in range(80):
        y = random.uniform(5.5, 28); x = random.uniform(-1, 1) * (4 + y * .6)
        if GORGE and drop(x, y) > 0: continue
        if bad(x, y) and not (SHOT == 'forest' and y > 5.5 and abs(x - .5) > 1.2): continue
        put(random.choice(bush), x, y, random.uniform(.4, .95), dz=-.05)
    B = dict(deep=[(-1.9, 6.3, .7, 1, .5), (2.7, 9.2, 1.0, 0, 1.2)], ground=[(-2.5, 6.4, .8, 0, .4), (2.9, 7.4, 1.0, 1, 2)], gorge=[(-3.9, 7.2, 1.2, 0, .4), (4.4, 6.9, 1.1, 1, 2), (-2.2, 7.7, .7, 1, 1)], rock=[(.15, 3.1, .85, 0, 2.6), (-2.8, 4.2, .8, 1, .4), (2.9, 4.0, .9, 1, 2.2)], chasm=[(-2.7, 3.6, 1.1, 0, .3), (2.9, 4.2, 1.2, 1, 1.2), (3.0, 7.0, 1.3, 0, 2), (-3.1, 7.6, 1.2, 1, 2)], forest=[(2.6, 7.2, .8, 0, .4), (-2.7, 9, .6, 1, 1)], edge=[(-3.6, 9.8, .9, 0, .4), (4.3, 11, 1.1, 0, 2), (3.4, 9.6, .8, 1, 2)], day=[(4.6, 9.6, 1.1, 0, .5), (-6.2, 9.2, .9, 0, 2.4), (5.6, 8.4, .9, 1, 1)], river=[(-2.6, 7, 1.3, 0, .6), (3.4, 9, 1.5, 0, 2), (-1.6, 13, 1.1, 0, .2), (2.2, 17, 1.4, 0, 1), (.5, 23, 1.3, 0, 1.4), (-3.4, 19, 1.5, 0, 2.2), (3.8, 5.6, 1.2, 1, 1), (-3.6, 5.2, 1.3, 1, 2)])[SHOT]
    for x, y, s, i, r in B: put(bo[i], x, y, s, r, dz=(.12 if SHOT == 'river' else -.08))
    if GORGE:  # стены ущелья из скал
        for k in range(4000):  # камни по кромке
            x = random.uniform(-9, 9); y = random.uniform(1.2, 11 if SHOT != 'chasm' else 16)
            if drop(x, y) == 0 and max(drop(x + q, y + p_) for q, p_ in ((.35, 0), (-.35, 0), (0, .35))) > 0 and random.random() < .3: put(random.choice(small), x, y, random.uniform(.5, 1.5), dz=-.06)
        dims = [c.dimensions.copy() for c in cliff]; print('CLIFF', dims)
        from mathutils import Matrix
        def wall(x, y, top, s, rz, i=0):  # центр скалы в (x, y), верх на высоте top
            o_ = cliff[i % len(cliff)]; n_ = put(o_, x, y, s, rz); bb = [Vector(b_) for b_ in o_.bound_box]; c_ = sum(bb, Vector()) / 8; r_ = Matrix.Rotation(rz, 3, 'Z') @ (c_ * s); n_.location = (x - r_.x, y - r_.y, top - max(b_.z for b_ in bb) * s)
        if SHOT == 'chasm':
            for k in range(7):
                y = 4.5 + k * 3.4; c_ = .25 + math.sin(y * .22) * .9
                for q in (-1, 1):
                    for lv in (0, 1): wall(c_ + q * (2.75 + y * .02 - lv * .35 + random.uniform(-.15, .2)), y + random.uniform(-.5, .5), .25 - lv * 3.4 + random.uniform(-.3, .2), .55 + .12 * (k % 3), (1.57 if q > 0 else -1.57) + random.uniform(-.3, .3), k + lv)
        else:
            y0 = 22.6 if SHOT == 'gorge' else 19.0
            for lv in range(3):
                for k in range(9): wall(-27 + k * 6.6 + lv * 2.4, y0 - lv * .9 + random.uniform(-.7, .9), .5 - lv * 4.6 + random.uniform(-.8, .7), 1.0 + random.uniform(-.12, .3), random.choice((0, 3.14)) + random.uniform(-.3, .3), k + lv)
    elif SHOT not in ('forest', 'deep', 'ground'): put(cliff[0], 21, 46, 1.8, .5, dz=-6.5); put(cliff[0], -24, 48, 2.0, 2.8, dz=-5)
    n = 0; path = lambda x, y: SHOT in ('forest', 'edge') and abs(x - (.5 if SHOT == 'forest' else 0)) < .75
    path = (lambda x, y: abs(x - .1) < .95) if SHOT == 'ground' else (lambda x, y: abs(x + .9 - math.sin(y * .2) * 1.6) < .8) if SHOT == 'deep' else path
    while n < (9000 if SHOT == 'day' else 5200):
        y = 3.0 + 26 * random.random() ** 1.5; x = random.uniform(-1, 1) * (2.4 + y * .62); d = noise.noise(Vector((x * .55, y * .55, 9)))
        if SHOT == 'river' and abs(x - river(y)) < 3.3: n += .1; continue
        if GORGE and drop(x, y) > 0: n += .05; continue
        if d < (-.45 if SHOT == 'day' else -.1) or (path(x, y) and random.random() < .9) or (SHOT == 'edge' and y < 10 and random.random() < .6): n += .1; continue
        put(random.choice(grass if random.random() < .5 else grass2), x, y, random.uniform(.8, 1.8), tilt=.15); n += 1
    for k in range(170):
        y = random.uniform(3.5, 22); x = random.uniform(-1, 1) * (2.4 + y * .6)
        if GORGE and drop(x, y) > 0: continue
        put(random.choice(small), x, y, random.uniform(.12, .6) * (1.7 if SHOT == 'river' else 1), dz=-.03)
        if not path(x, y) and (SHOT != 'river' or abs(x - river(y)) > 3.6): put(random.choice(fern + roo), x + .3, y + .5, random.uniform(.6, 1.2))
    for k in range(30):
        y = random.uniform(3.5, 14); x = random.uniform(-1, 1) * (2.4 + y * .6); put(random.choice(br), x, y, random.uniform(.5, 1.0), dz=.03)
def nodes(m): m.use_nodes = True; t = m.node_tree; t.nodes.clear(); return t, t.nodes.new('ShaderNodeOutputMaterial')
if CAMP:
    m = bpy.data.materials.new('coal'); t, o = nodes(m); e = t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (1, .16, .02, 1); e.inputs[1].default_value = 6; t.links.new(e.outputs[0], o.inputs[0])
    for k in range(40):
        bpy.ops.mesh.primitive_ico_sphere_add(radius=random.uniform(.012, .035), subdivisions=1, location=(FIRE.x + random.gauss(0, .12), FIRE.y + random.gauss(0, .12), fz + .03)); bpy.context.object.data.materials.append(m)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(FIRE.x, FIRE.y, fz + .62)); fl = bpy.context.object; fl.scale = (.8, .8, 1.2)
    m = bpy.data.materials.new('flame'); t, o = nodes(m); L = t.links.new; nn = t.nodes.new
    def math_(op, a, b=None, clamp=False):
        q = nn('ShaderNodeMath'); q.operation = op; q.use_clamp = clamp
        for i, v in enumerate((a, b)):
            if v is None: continue
            if isinstance(v, (int, float)): q.inputs[i].default_value = v
            else: L(v, q.inputs[i])
        return q.outputs[0]
    tc = nn('ShaderNodeTexCoord'); sp = nn('ShaderNodeSeparateXYZ'); L(tc.outputs['Generated'], sp.inputs[0])
    nz = nn('ShaderNodeTexNoise'); mp = nn('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (5.2, 5.2, 2.0); mp.inputs['Location'].default_value = (4, 1, 2); L(tc.outputs['Generated'], mp.inputs[0]); L(mp.outputs[0], nz.inputs['Vector']); nz.inputs['Detail'].default_value = 4; nz.inputs['Distortion'].default_value = .7
    z = sp.outputs[2]; wob = math_('MULTIPLY', math_('SUBTRACT', nz.outputs[0], .5), math_('ADD', math_('MULTIPLY', z, 1.0), .12))
    dx = math_('ADD', math_('SUBTRACT', sp.outputs[0], .5), wob); dy = math_('SUBTRACT', sp.outputs[1], .5)
    r = math_('SQRT', math_('ADD', math_('MULTIPLY', dx, dx), math_('MULTIPLY', dy, dy)))
    rad = math_('MULTIPLY', math_('POWER', math_('SUBTRACT', 1, z, True), 1.25), math_('ADD', math_('MULTIPLY', nz.outputs[0], .44), .05))
    den = math_('SMOOTH_MIN', math_('MULTIPLY', math_('SUBTRACT', rad, r, True), 9), 1)
    ramp = nn('ShaderNodeValToRGB'); L(den, ramp.inputs[0]); c = ramp.color_ramp; c.elements[0].color = (1, .10, .01, 1); c.elements[1].color = (1, .62, .20, 1); q = c.elements.new(.45); q.color = (1, .27, .035, 1)
    em = nn('ShaderNodeEmission'); L(ramp.outputs[0], em.inputs[0]); L(math_('MULTIPLY', den, 17), em.inputs[1]); L(em.outputs[0], o.inputs['Volume']); fl.data.materials.append(m); fl.hide_render = not FLAME
if GORGE:  # отвесные места земли — тёмный камень
    m = bpy.data.materials.new('rockwall'); t, o = nodes(m); p = t.nodes.new('ShaderNodeBsdfPrincipled'); p.inputs['Roughness'].default_value = .9; ge = t.nodes.new('ShaderNodeNewGeometry'); mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.9, .9, .5); nz = t.nodes.new('ShaderNodeTexNoise'); nz.inputs['Detail'].default_value = 12; nz.inputs['Roughness'].default_value = .7
    ra = t.nodes.new('ShaderNodeValToRGB'); ra.color_ramp.elements[0].position = .35; ra.color_ramp.elements[0].color = (.02, .018, .017, 1); ra.color_ramp.elements[1].position = .75; ra.color_ramp.elements[1].color = (.20, .17, .15, 1); bu = t.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 1; bu.inputs['Distance'].default_value = .5; L = t.links.new
    L(ge.outputs['Position'], mp.inputs[0]); L(mp.outputs[0], nz.inputs['Vector']); L(nz.outputs[0], ra.inputs[0]); L(nz.outputs[0], bu.inputs['Height']); L(ra.outputs[0], p.inputs['Base Color']); L(bu.outputs[0], p.inputs['Normal']); L(p.outputs[0], o.inputs[0]); me.materials.append(m)
    for f_ in me.polygons:
        if f_.normal.z < .55 or f_.center.z < -1.5: f_.material_index = 1
def light(kind, loc, e, col, size=.2):
    d = bpy.data.lights.new('l', kind); d.energy = e; d.color = col; ob = bpy.data.objects.new('l', d); ob.location = loc; C.objects.link(ob)
    if kind == 'POINT': d.shadow_soft_size = size
    return ob
if CAMP: light('POINT', (FIRE.x, FIRE.y - .05, fz + .55), 210, (1, .36, .09), .16)
if SHOT == 'edge': light('POINT', (3.6, -1.5, 1.4), 560, (1, .40, .12), .5)  # отсвет лагеря из-за спины зрителя
if SHOT == 'day':
    sun = light('SUN', (0, 0, 10), 3.1, (1, .80, .52)); sun.data.angle = .012; sun.rotation_euler = (math.radians(-42), math.radians(38), 0)
else:
    moon = light('SUN', (0, 0, 10), dict(deep=6.5, ground=5.5, gorge=5.2, rock=5.2, chasm=6, river=3.4, forest=6.5, edge=5).get(SHOT, 2.9), (.42, .63, 1)); moon.data.angle = .02; moon.rotation_euler = (math.radians(-50), math.radians(dict(forest=-12, deep=14, ground=-20, gorge=-34, rock=26, chasm=-22).get(SHOT, -30)), 0)  # луна сзади
    fill = light('SUN', (0, 0, 10), dict(deep=.35, ground=.45, gorge=.3, rock=.4, chasm=.4, forest=.35, edge=.22).get(SHOT, .10), (.45, .62, 1)); fill.rotation_euler = (math.radians(38), math.radians(15), 0); fill.data.angle = 1.2
if SHOT == 'river':  # вода: волнистая сетка
    nx, ny = 200, 460; pv = []
    for j_ in range(ny + 1):
        for i_ in range(nx + 1):
            y = 1.2 + 44 * (j_ / ny) ** 1.5; x = river(y) + (i_ / nx - .5) * 11
            z = -.12 + noise.fractal(Vector((x * .9, y * .5, 1)), 1, 2, 5) * .17 + noise.ridged_multi_fractal(Vector((x * .7, y * .35, 5)), 1, 2, 4, 1, 2) * .055; pv.append((x, y, z))
    wm = bpy.data.meshes.new('water'); wm.from_pydata(pv, [], [(j_ * (nx + 1) + i_, j_ * (nx + 1) + i_ + 1, (j_ + 1) * (nx + 1) + i_ + 1, (j_ + 1) * (nx + 1) + i_) for j_ in range(ny) for i_ in range(nx)]); wm.polygons.foreach_set('use_smooth', [True] * len(wm.polygons)); water = bpy.data.objects.new('water', wm); C.objects.link(water)
    m = bpy.data.materials.new('water'); t, o = nodes(m); p = t.nodes.new('ShaderNodeBsdfPrincipled'); p.inputs['Base Color'].default_value = (.035, .06, .07, 1); p.inputs['Roughness'].default_value = .13; p.inputs['IOR'].default_value = 1.33
    ge = t.nodes.new('ShaderNodeNewGeometry'); mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (2.1, .8, 6); nz = t.nodes.new('ShaderNodeTexNoise'); nz.inputs['Detail'].default_value = 9; nz.inputs['Roughness'].default_value = .68; nz.inputs['Distortion'].default_value = 1.1
    ra = t.nodes.new('ShaderNodeValToRGB'); ra.color_ramp.elements[0].position = .55; ra.color_ramp.elements[1].position = .82; mx = t.nodes.new('ShaderNodeMixShader'); df = t.nodes.new('ShaderNodeBsdfDiffuse'); df.inputs[0].default_value = (.62, .70, .74, 1)
    bu = t.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .5; bu.inputs['Distance'].default_value = .06; L = t.links.new
    L(ge.outputs['Position'], mp.inputs[0]); L(mp.outputs[0], nz.inputs['Vector']); L(nz.outputs[0], ra.inputs[0]); L(nz.outputs[0], bu.inputs['Height']); L(bu.outputs[0], p.inputs['Normal']); L(ra.outputs[0], mx.inputs[0]); L(p.outputs[0], mx.inputs[1]); L(df.outputs[0], mx.inputs[2]); L(mx.outputs[0], o.inputs[0]); wm.materials.append(m)
w = bpy.data.worlds.new('w'); S.world = w; t = w.node_tree if w.node_tree else None; w.use_nodes = True; t = w.node_tree
bg = [n for n in t.nodes if n.type == 'BACKGROUND'][0]; env = t.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(A + 'satara_night_no_lamps/satara_night_no_lamps.hdr'); mx = t.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; mx.inputs[7].default_value = ((.50, .74, 1.25, 1) if SHOT != 'day' else (8, 11, 15, 1)); t.links.new(env.outputs[0], mx.inputs[6]); t.links.new(mx.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = float(os.environ.get('SKY', 2.2))
cam = bpy.data.cameras.new('c'); co_ = bpy.data.objects.new('c', cam); C.objects.link(co_); S.camera = co_; co_.location = (0, 0, 1.55 + h(0, 0)); co_.rotation_euler = (math.radians(90.8), 0, 0); cam.lens = 31
if SHOT == 'river': co_.location.z = 1.75; co_.rotation_euler[0] = math.radians(86)
if SHOT == 'fire': co_.location = (FIRE.x - .55, FIRE.y - 2.3, fz + .95); co_.rotation_euler = (math.radians(80), 0, math.radians(-6))
if SHOT == 'ground': co_.location = (0, .8, 1.7); co_.rotation_euler = (math.radians(66), 0, 0)
if SHOT == 'gorge': co_.location = (0, -.6, 3.7); co_.rotation_euler = (math.radians(76), 0, 0)
if SHOT == 'rock': co_.location = (0, .3, 1.75); co_.rotation_euler = (math.radians(70), 0, 0)
if SHOT == 'chasm': co_.location = (.1, -.2, 2.9); co_.rotation_euler = (math.radians(54), 0, 0); cam.lens = 26
cam.dof.use_dof = True; cam.dof.focus_distance = dict(ground=4, rock=3, chasm=8, gorge=8, deep=8, fire=2.4, river=8, forest=9, edge=9).get(SHOT, 6.6); cam.dof.aperture_fstop = 1.6
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.max_bounces = 5; S.cycles.transparent_max_bounces = 24; S.cycles.volume_bounces = 0; S.cycles.sample_clamp_indirect = 4; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .055; S.render.film_transparent = True
S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = 1920, 1080, SCALE
S.view_settings.view_transform = 'Raw'; S.render.image_settings.file_format = 'OPEN_EXR_MULTILAYER' if hasattr(S.render.image_settings, 'media_type') is False else 'OPEN_EXR'
vl = S.view_layers[0]; S.render.filepath = OUT
S.view_settings.view_transform = 'AgX'; S.view_settings.exposure = float(os.environ.get('EXP', 1.0)); S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_depth = '16'; S.render.image_settings.color_mode = 'RGBA'
bpy.ops.render.render(write_still=True); print('DONE')
if os.environ.get('DEPTH'):  # карта глубины для тумана и рисованных стилей
    if SHOT == 'river':  # маска воды = красный канал отдельного кадра
        pass
    for ob in list(S.objects):
        if ob.type == 'LIGHT' or ob.name.startswith('Cube'): ob.hide_render = True
    cam.dof.use_dof = False
    dm = bpy.data.materials.new('depth'); t, o = nodes(dm); cd = t.nodes.new('ShaderNodeCameraData'); dv = t.nodes.new('ShaderNodeMath'); dv.operation = 'DIVIDE'; dv.inputs[1].default_value = 70; t.links.new(cd.outputs['View Distance'], dv.inputs[0]); e = t.nodes.new('ShaderNodeEmission'); t.links.new(dv.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], o.inputs[0])
    vl.material_override = dm; t = w.node_tree; bg.inputs[1].default_value = 1
    for l in list(bg.inputs[0].links): t.links.remove(l)
    bg.inputs[0].default_value = (1, 1, 1, 1); S.render.film_transparent = False; S.view_settings.view_transform = 'Raw'; S.view_settings.exposure = 0; S.cycles.samples = 12; S.cycles.use_denoising = False; S.cycles.max_bounces = 0
    S.render.filepath = OUT.replace('.png', '_depth.png'); bpy.ops.render.render(write_still=True); print('DEPTH')
    if SHOT == 'river':  # маска воды
        vl.material_override = None; wh = bpy.data.materials.new('wh'); t, o = nodes(wh); e = t.nodes.new('ShaderNodeEmission'); t.links.new(e.outputs[0], o.inputs[0]); bk = bpy.data.materials.new('bk'); t, o = nodes(bk); e = t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (0, 0, 0, 1); t.links.new(e.outputs[0], o.inputs[0])
        for me_ in {ob.data for ob in S.objects if ob.type == 'MESH'}:
            for i in range(len(me_.materials)): me_.materials[i] = wh if me_ == wm else bk
        bg.inputs[0].default_value = (0, 0, 0, 1); S.render.filepath = OUT.replace('.png', '_mask.png'); bpy.ops.render.render(write_still=True)
