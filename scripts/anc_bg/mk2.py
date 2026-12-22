# Фоны главы 2 из scene.py: SHOT=deep|ground|gorge|rock|chasm  →  scene2.py
s=open('scene.py').read()
def R(a,b,n=1):
    global s
    assert a in s,a[:70]; s=s.replace(a,b,n)
R("SEED = dict(","GORGE = SHOT in ('gorge', 'rock', 'chasm')\nSEED = dict(deep=43, ground=52, gorge=61, rock=67, chasm=71, ")
R("def h(x, y):\n",'''def drop(x, y):  # 0 — твёрдая земля, 1 — пропасть
    if SHOT == 'chasm': return max(0, min(1, (1.55 + noise.noise(Vector((y * .4, 2, 0))) * .7 + y * .03 - abs(x - .25 - math.sin(y * .22) * .9)) / .45)) * max(0, min(1, (y - 2.0 - noise.noise(Vector((x * .9, 4, 0))) * 1.1 - abs(x - .25) * .5) / .6))
    e = (8.2 if SHOT == 'gorge' else 4.6) + noise.noise(Vector((x * .35, 1, 0))) * 1.3; return max(0, min(1, (y - e) / .9)) * max(0, min(1, (e + 15 - y) / 3))
def h(x, y):
    if GORGE:
        z = noise.fractal(Vector((x * .3, y * .3, SEED)), 1, 2, 5) * .12; return z - drop(x, y) * (15 + z * 8) + (max(0, y - 24) * .06 if SHOT != 'chasm' else 0)
''')
R("        if SHOT == 'forest': return","        if SHOT == 'deep': return y < 6 or abs(x + .9 - math.sin(y * .2) * 1.6) < .9 + max(0, y - 16) * .03 or (y < 10 and abs(x) < 2.2)\n        if SHOT == 'ground': return y < 9.5 or abs(x) < 1\n        if SHOT == 'chasm': return y < 9 or abs(x) < 5.2\n        if GORGE: return y < 27 and not (y < 8 and abs(x) > 7)\n        if SHOT == 'forest': return")
R("fixed = dict(","fixed = dict(deep=[(-3.3, 6.6, 1.9, 1), (3.7, 7.2, 1.8, 0), (5.8, 10, 1.9, 1), (-5.6, 10.4, 1.8, 0), (1.9, 12.2, 1.7, 1), (-2.9, 15, 1.8, 0)], ground=[(-3.4, 9.8, 1.8, 0), (3.2, 10.6, 1.8, 1)], gorge=[(-6.4, 7.0, 1.9, 0), (7.6, 7.6, 1.7, 1)], rock=[], chasm=[(-6.2, 9.5, 1.7, 1), (6.4, 10.5, 1.8, 0)], ")
R("while k < dict(","while k < dict(deep=120, ground=60, gorge=46, rock=40, chasm=50, ")
R("        if bad(x, y) and not (SHOT == 'forest'","        if GORGE and drop(x, y) > 0: continue\n        if bad(x, y) and not (SHOT == 'forest'")
R("    B = dict(","    B = dict(deep=[(-1.9, 6.3, .7, 1, .5), (2.7, 9.2, 1.0, 0, 1.2)], ground=[(-2.5, 6.4, .8, 0, .4), (2.9, 7.4, 1.0, 1, 2)], gorge=[(-3.9, 7.2, 1.2, 0, .4), (4.4, 6.9, 1.1, 1, 2), (-2.2, 7.7, .7, 1, 1)], rock=[(.15, 3.1, .85, 0, 2.6), (-2.8, 4.2, .8, 1, .4), (2.9, 4.0, .9, 1, 2.2)], chasm=[(-2.7, 3.6, 1.1, 0, .3), (2.9, 4.2, 1.2, 1, 1.2), (3.0, 7.0, 1.3, 0, 2), (-3.1, 7.6, 1.2, 1, 2)], ")
R("    if SHOT != 'forest': put(cliff[0], 21","""    if GORGE:  # стены ущелья из скал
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
    elif SHOT not in ('forest', 'deep', 'ground'): put(cliff[0], 21""")
R("put(cliff[0], -24, 48, 2.0, 2.8, dz=-5)","put(cliff[0], -24, 48, 2.0, 2.8, dz=-5)",1)
R("    while n < (9000","    path = (lambda x, y: abs(x - .1) < .95) if SHOT == 'ground' else (lambda x, y: abs(x + .9 - math.sin(y * .2) * 1.6) < .8) if SHOT == 'deep' else path\n    while n < (9000")
R("        if SHOT == 'river' and abs(x - river(y)) < 3.3: n += .1; continue","        if SHOT == 'river' and abs(x - river(y)) < 3.3: n += .1; continue\n        if GORGE and drop(x, y) > 0: n += .05; continue")
R("        put(random.choice(small), x, y, random.uniform(.12, .6)","        if GORGE and drop(x, y) > 0: continue\n        put(random.choice(small), x, y, random.uniform(.12, .6)")
R("put(random.choice(br), x, y, random.uniform(.5, 1.0), dz=.03)","(None if GORGE and drop(x, y) > 0 else put(random.choice(br), x, y, random.uniform(.5, 1.0), dz=.03))")
R("dict(river=3.4,","dict(deep=6.5, ground=5.5, gorge=5.2, rock=5.2, chasm=6, river=3.4,")
R("-30 if SHOT != 'forest' else -12","dict(forest=-12, deep=14, ground=-20, gorge=-34, rock=26, chasm=-22).get(SHOT, -30)")
R("dict(forest=.35,","dict(deep=.35, ground=.45, gorge=.3, rock=.4, chasm=.4, forest=.35,")
R("cam.dof.use_dof = True;","""if SHOT == 'ground': co_.location = (0, .8, 1.7); co_.rotation_euler = (math.radians(66), 0, 0)
if SHOT == 'gorge': co_.location = (0, -.6, 3.7); co_.rotation_euler = (math.radians(76), 0, 0)
if SHOT == 'rock': co_.location = (0, .3, 1.75); co_.rotation_euler = (math.radians(70), 0, 0)
if SHOT == 'chasm': co_.location = (.1, -.2, 2.9); co_.rotation_euler = (math.radians(54), 0, 0); cam.lens = 26
cam.dof.use_dof = True;""")
R("dict(fire=2.4,","dict(ground=4, rock=3, chasm=8, gorge=8, deep=8, fire=2.4,")
R("def light(kind","""if GORGE:  # отвесные места земли — тёмный камень
    m = bpy.data.materials.new('rockwall'); t, o = nodes(m); p = t.nodes.new('ShaderNodeBsdfPrincipled'); p.inputs['Roughness'].default_value = .9; ge = t.nodes.new('ShaderNodeNewGeometry'); mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.9, .9, .5); nz = t.nodes.new('ShaderNodeTexNoise'); nz.inputs['Detail'].default_value = 12; nz.inputs['Roughness'].default_value = .7
    ra = t.nodes.new('ShaderNodeValToRGB'); ra.color_ramp.elements[0].position = .35; ra.color_ramp.elements[0].color = (.02, .018, .017, 1); ra.color_ramp.elements[1].position = .75; ra.color_ramp.elements[1].color = (.20, .17, .15, 1); bu = t.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 1; bu.inputs['Distance'].default_value = .5; L = t.links.new
    L(ge.outputs['Position'], mp.inputs[0]); L(mp.outputs[0], nz.inputs['Vector']); L(nz.outputs[0], ra.inputs[0]); L(nz.outputs[0], bu.inputs['Height']); L(ra.outputs[0], p.inputs['Base Color']); L(bu.outputs[0], p.inputs['Normal']); L(p.outputs[0], o.inputs[0]); me.materials.append(m)
    for f_ in me.polygons:
        if f_.normal.z < .55 or f_.center.z < -1.5: f_.material_index = 1
def light(kind""")
R('N, W = 420, 90','N, W = (900, 60) if GORGE else (420, 90)')
open('scene2.py','w').write(s)
