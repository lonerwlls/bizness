# Фон «лагерь у леса ночью» в Blender Cycles. Модели и текстуры: Poly Haven (CC0). /opt/bl/v/bin/python camp.py out.png scale spp
import bpy, sys, math, random, os
from mathutils import Vector, noise
OUT, SCALE, SPP = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
A = '/opt/bl/assets/'
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; C = S.collection; random.seed(7)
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
def h(x, y):
    far = max(0, y - 12)
    z = noise.fractal(Vector((x * .13, y * .13, 3)), 1, 2, 5) * (.10 + min(1.1, far * .05)) + noise.noise(Vector((x * .9, y * .9, 0))) * .03
    return z + far * .035 + max(0, abs(x) - 6) * .06
# земля
N, W = 420, 90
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
    y = random.uniform(3.5, 14); x = random.uniform(-1, 1) * (2.4 + y * .6); b0 = put(random.choice(br), x, y, random.uniform(.5, 1.0), dz=.03); 
# костёр: круг камней, ветки шалашом, угли, пламя
fz = h(*FIRE)
for k in range(11):
    a = k / 11 * 6.28; put(small[k % len(small)], FIRE.x + math.cos(a) * .47, FIRE.y + math.sin(a) * .47, random.uniform(.36, .5), dz=.0)
for k in range(9):
    a = k / 9 * 6.28 + .3; o = put(br[k % len(br)], FIRE.x + math.cos(a) * .3, FIRE.y + math.sin(a) * .3, .62, 0, dz=.02); d = Vector((-math.cos(a) * .32, -math.sin(a) * .32, .42)); o.rotation_euler = d.to_track_quat('Y', 'Z').to_euler()
def nodes(m): m.use_nodes = True; t = m.node_tree; t.nodes.clear(); return t, t.nodes.new('ShaderNodeOutputMaterial')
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
em = nn('ShaderNodeEmission'); L(ramp.outputs[0], em.inputs[0]); L(math_('MULTIPLY', den, 17), em.inputs[1]); L(em.outputs[0], o.inputs['Volume']); fl.data.materials.append(m)
def light(kind, loc, e, col, size=.2):
    d = bpy.data.lights.new('l', kind); d.energy = e; d.color = col; ob = bpy.data.objects.new('l', d); ob.location = loc; C.objects.link(ob)
    if kind == 'POINT': d.shadow_soft_size = size
    return ob
light('POINT', (FIRE.x, FIRE.y - .05, fz + .55), 210, (1, .36, .09), .16)
moon = light('SUN', (0, 0, 10), 2.9, (.42, .63, 1)); moon.data.angle = .02; moon.rotation_euler = (math.radians(-50), math.radians(-30), 0)  # луна сзади-слева
fill = light('SUN', (0, 0, 10), .10, (.45, .62, 1)); fill.rotation_euler = (math.radians(38), math.radians(15), 0); fill.data.angle = 1.2
w = bpy.data.worlds.new('w'); S.world = w; t = w.node_tree if w.node_tree else None; w.use_nodes = True; t = w.node_tree
bg = [n for n in t.nodes if n.type == 'BACKGROUND'][0]; env = t.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(A + 'satara_night_no_lamps/satara_night_no_lamps.hdr'); mx = t.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; mx.inputs[7].default_value = (.50, .74, 1.25, 1); t.links.new(env.outputs[0], mx.inputs[6]); t.links.new(mx.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = float(os.environ.get('SKY', 2.2))
cam = bpy.data.cameras.new('c'); co_ = bpy.data.objects.new('c', cam); C.objects.link(co_); S.camera = co_; co_.location = (0, 0, 1.55 + h(0, 0)); co_.rotation_euler = (math.radians(90.8), 0, 0); cam.lens = 31; cam.dof.use_dof = True; cam.dof.focus_distance = 6.6; cam.dof.aperture_fstop = 1.6
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.max_bounces = 5; S.cycles.transparent_max_bounces = 24; S.cycles.volume_bounces = 0; S.cycles.sample_clamp_indirect = 4; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .04; S.render.film_transparent = True
S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = 1920, 1080, SCALE
S.view_settings.view_transform = 'Raw'; S.render.image_settings.file_format = 'OPEN_EXR_MULTILAYER' if hasattr(S.render.image_settings, 'media_type') is False else 'OPEN_EXR'
vl = S.view_layers[0]; S.render.filepath = OUT
S.view_settings.view_transform = 'AgX'; S.view_settings.exposure = float(os.environ.get('EXP', 1.0)); S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_depth = '16'; S.render.image_settings.color_mode = 'RGBA'
bpy.ops.render.render(write_still=True); print('DONE')
if os.environ.get('DEPTH'):  # карта глубины для тумана и рисованных стилей
    for ob in list(S.objects):
        if ob.type == 'LIGHT' or ob == fl: ob.hide_render = True
    cam.dof.use_dof = False
    dm = bpy.data.materials.new('depth'); t, o = nodes(dm); cd = t.nodes.new('ShaderNodeCameraData'); dv = t.nodes.new('ShaderNodeMath'); dv.operation = 'DIVIDE'; dv.inputs[1].default_value = 70; t.links.new(cd.outputs['View Distance'], dv.inputs[0]); e = t.nodes.new('ShaderNodeEmission'); t.links.new(dv.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], o.inputs[0])
    vl.material_override = dm; t = w.node_tree; bg.inputs[1].default_value = 1
    for l in list(bg.inputs[0].links): t.links.remove(l)
    bg.inputs[0].default_value = (1, 1, 1, 1); S.render.film_transparent = False; S.view_settings.view_transform = 'Raw'; S.view_settings.exposure = 0; S.cycles.samples = 12; S.cycles.use_denoising = False; S.cycles.max_bounces = 0
    S.render.filepath = OUT.replace('.png', '_depth.png'); bpy.ops.render.render(write_still=True); print('DEPTH')
