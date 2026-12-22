import re
s=open('camp.py').read()
def R(a,b,n=1):
    global s
    assert a in s,a[:70]; s=s.replace(a,b,n)
R("# Фон «лагерь у леса ночью» в Blender Cycles.","# Фоны главы в Blender Cycles: SHOT=camp|fire|forest|edge|day|river.")
R("bpy.ops.wm.read_factory","SHOT = os.environ.get('SHOT', 'camp'); CAMP = SHOT in ('camp', 'fire'); FLAME = os.environ.get('FLAME') == '1'\nSEED = dict(camp=7, fire=7, forest=11, edge=23, day=5, river=31)[SHOT]\nbpy.ops.wm.read_factory")
R("random.seed(7)","random.seed(SEED)")
R("    far = max(0, y - 12)\n","    if SHOT == 'river':\n        c = river(y); w_ = abs(x - c) - (2.3 + y * .012); b = max(0, min(1, (w_ + .5) / 1.9)); b = b * b * (3 - 2 * b)\n        return -1.0 + b * 1.35 + max(0, w_ - 1.5) * .13 + noise.fractal(Vector((x * .3, y * .3, 3)), 1, 2, 4) * .16\n    far = max(0, y - 12)\n")
R("def h(x, y):","river = lambda y: .3 + math.sin(y * .11 + .4) * 2.0 * min(1, y / 14)\ndef h(x, y):")
R("Vector((x * .13, y * .13, 3))","Vector((x * .13, y * .13, 3 + (0 if CAMP else SEED)))")
i=s.index("# лес рядами"); j=s.index("def nodes(m)")
camp=s[i:j]
ind=lambda t:''.join('    '+l if l.strip() else l for l in t.splitlines(True))
other='''else:
    def bad(x, y):  # где деревьям и кустам нельзя
        if SHOT == 'forest': return y < 6.2 or abs(x - .5) < .8 + max(0, y - 16) * .03 or (y < 11 and abs(x) < 2.6)
        if SHOT == 'edge': return y < 13 or abs(x) < 1.25 + max(0, 17 - y) * .3
        if SHOT == 'day': return y < 9 or abs(x + 1.5) < 5.2 + y * .16
        return abs(x - river(y)) < 4.4 + (3 if y < 12 else 0)
    fixed = dict(forest=[(-4.1, 7.4, 1.6, 0), (4.9, 8.4, 1.7, 1), (-2.6, 12.6, 1.6, 1), (3.1, 14, 1.7, 0), (-6.5, 11, 1.8, 0), (7.4, 12.5, 1.8, 0)], edge=[(-5.4, 13.4, 1.8, 0), (4.7, 14.2, 1.8, 1), (-2.9, 17.5, 1.7, 1), (3.2, 18.6, 1.8, 0), (-9, 14, 1.8, 1), (9, 14.5, 1.9, 0)], day=[(-8.6, 11.5, 1.8, 1), (7.0, 12.5, 1.8, 0), (10.6, 16, 2, 1)], river=[(-8.8, 14, 1.8, 0), (9.6, 15, 1.9, 1)])[SHOT]
    for x, y, s, i in fixed: put(trees[i], x, y, s, tilt=.05)
    k = 0
    while k < dict(forest=95, edge=100, day=42, river=48)[SHOT]:
        y = 9 + 48 * random.random() ** .9; x = random.uniform(-1, 1) * (5 + y * .62)
        if bad(x, y): k += .02; continue
        put(random.choice(trees), x, y, random.uniform(1.25, 2.05), tilt=.06); k += 1
    for k in range(80):
        y = random.uniform(5.5, 28); x = random.uniform(-1, 1) * (4 + y * .6)
        if bad(x, y) and not (SHOT == 'forest' and y > 5.5 and abs(x - .5) > 1.2): continue
        put(random.choice(bush), x, y, random.uniform(.4, .95), dz=-.05)
    B = dict(forest=[(2.6, 7.2, .8, 0, .4), (-2.7, 9, .6, 1, 1)], edge=[(-3.6, 9.8, .9, 0, .4), (4.3, 11, 1.1, 0, 2), (3.4, 9.6, .8, 1, 2)], day=[(4.6, 9.6, 1.1, 0, .5), (-6.2, 9.2, .9, 0, 2.4), (5.6, 8.4, .9, 1, 1)], river=[(-2.6, 7, 1.3, 0, .6), (3.4, 9, 1.5, 0, 2), (-1.6, 13, 1.1, 0, .2), (2.2, 17, 1.4, 0, 1), (.5, 23, 1.3, 0, 1.4), (-3.4, 19, 1.5, 0, 2.2), (3.8, 5.6, 1.2, 1, 1), (-3.6, 5.2, 1.3, 1, 2)])[SHOT]
    for x, y, s, i, r in B: put(bo[i], x, y, s, r, dz=(.12 if SHOT == 'river' else -.08))
    if SHOT != 'forest': put(cliff[0], 21, 46, 1.8, .5, dz=-6.5); put(cliff[0], -24, 48, 2.0, 2.8, dz=-5)
    n = 0; path = lambda x, y: SHOT in ('forest', 'edge') and abs(x - (.5 if SHOT == 'forest' else 0)) < .75
    while n < (9000 if SHOT == 'day' else 5200):
        y = 3.0 + 26 * random.random() ** 1.5; x = random.uniform(-1, 1) * (2.4 + y * .62); d = noise.noise(Vector((x * .55, y * .55, 9)))
        if SHOT == 'river' and abs(x - river(y)) < 3.3: n += .1; continue
        if d < (-.45 if SHOT == 'day' else -.1) or (path(x, y) and random.random() < .9) or (SHOT == 'edge' and y < 10 and random.random() < .6): n += .1; continue
        put(random.choice(grass if random.random() < .5 else grass2), x, y, random.uniform(.8, 1.8), tilt=.15); n += 1
    for k in range(170):
        y = random.uniform(3.5, 22); x = random.uniform(-1, 1) * (2.4 + y * .6)
        put(random.choice(small), x, y, random.uniform(.12, .6) * (1.7 if SHOT == 'river' else 1), dz=-.03)
        if not path(x, y) and (SHOT != 'river' or abs(x - river(y)) > 3.6): put(random.choice(fern + roo), x + .3, y + .5, random.uniform(.6, 1.2))
    for k in range(30):
        y = random.uniform(3.5, 14); x = random.uniform(-1, 1) * (2.4 + y * .6); put(random.choice(br), x, y, random.uniform(.5, 1.0), dz=.03)
'''
s=s[:i]+"if CAMP:\n"+ind(camp)+other+s[j:]
i=s.index("m = bpy.data.materials.new('coal')"); j=s.index("def light(kind")
s=s[:i]+"if CAMP:\n"+ind(s[i:j])+s[j:]
R("fl.data.materials.append(m)\n","fl.data.materials.append(m); fl.hide_render = not FLAME\n")
i=s.index("light('POINT', (FIRE.x"); j=s.index("w = bpy.data.worlds")
s=s[:i]+'''if CAMP: light('POINT', (FIRE.x, FIRE.y - .05, fz + .55), 210, (1, .36, .09), .16)
if SHOT == 'edge': light('POINT', (3.6, -1.5, 1.4), 560, (1, .40, .12), .5)  # отсвет лагеря из-за спины зрителя
if SHOT == 'day':
    sun = light('SUN', (0, 0, 10), 3.1, (1, .80, .52)); sun.data.angle = .012; sun.rotation_euler = (math.radians(-42), math.radians(38), 0)
else:
    moon = light('SUN', (0, 0, 10), dict(river=3.4, forest=6.5, edge=5).get(SHOT, 2.9), (.42, .63, 1)); moon.data.angle = .02; moon.rotation_euler = (math.radians(-50), math.radians(-30 if SHOT != 'forest' else -12), 0)  # луна сзади
    fill = light('SUN', (0, 0, 10), dict(forest=.35, edge=.22).get(SHOT, .10), (.45, .62, 1)); fill.rotation_euler = (math.radians(38), math.radians(15), 0); fill.data.angle = 1.2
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
'''+s[j:]
R("(.50, .74, 1.25, 1)","((.50, .74, 1.25, 1) if SHOT != 'day' else (8, 11, 15, 1))")
R("cam.lens = 31; cam.dof.use_dof = True;","cam.lens = 31\nif SHOT == 'river': co_.location.z = 1.75; co_.rotation_euler[0] = math.radians(86)\nif SHOT == 'fire': co_.location = (FIRE.x - .55, FIRE.y - 2.3, fz + .95); co_.rotation_euler = (math.radians(80), 0, math.radians(-6))\ncam.dof.use_dof = True;")
R("cam.dof.focus_distance = 6.6","cam.dof.focus_distance = dict(fire=2.4, river=8, forest=9, edge=9).get(SHOT, 6.6)")
R("    for ob in list(S.objects):\n        if ob.type == 'LIGHT' or ob == fl:","    if SHOT == 'river':  # маска воды = красный канал отдельного кадра\n        pass\n    for ob in list(S.objects):\n        if ob.type == 'LIGHT' or ob.name.startswith('Cube'):")
s+='''    if SHOT == 'river':  # маска воды
        vl.material_override = None; wh = bpy.data.materials.new('wh'); t, o = nodes(wh); e = t.nodes.new('ShaderNodeEmission'); t.links.new(e.outputs[0], o.inputs[0]); bk = bpy.data.materials.new('bk'); t, o = nodes(bk); e = t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (0, 0, 0, 1); t.links.new(e.outputs[0], o.inputs[0])
        for me_ in {ob.data for ob in S.objects if ob.type == 'MESH'}:
            for i in range(len(me_.materials)): me_.materials[i] = wh if me_ == wm else bk
        bg.inputs[0].default_value = (0, 0, 0, 1); S.render.filepath = OUT.replace('.png', '_mask.png'); bpy.ops.render.render(write_still=True)
'''
s = s.replace('adaptive_threshold = .04', 'adaptive_threshold = .055')
open('scene.py','w').write(s)
