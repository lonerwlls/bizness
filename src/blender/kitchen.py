# Кухня: python src/blender/kitchen.py still out.png 960 24 | bake 4096 96  → public/sosedka/3d/kitchen.glb + env.hdr
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from lib import *
mode=sys.argv[1]; D='public/sosedka/3d/'
G={'shell':[],'furn':[],'props':[]}; seen=set()
def grp(n):
    for o in list(sc.collection.all_objects):
        if o.name not in seen: seen.add(o.name); G[n].append(o)
CR=mat('#fff3df',.35,.4); MI=mat('#4fd0b4',.28,.5); MI2=mat('#3cb89d',.28,.5); GO=mat('#f2b84b',.22,metal=1); WD=wood('#e0a060','#c98545',.22); PNK=mat('#ff6f91',.4,.4); ST=mat('#cfd6e2',.22,metal=1)
# ---- коробка комнаты: проём двери x −2.55…−1.65, окно x .55…2.05
box((0,-.6,-.05),(6.4,6.4,.1),wood('#f0b27a','#dc9560',.17),0); WL=mat('#c3b5ff',.8); LO=mat('#ff9f7a',.75)
def wall(x0,x1,z0,z1,m,y=2.65): box(((x0+x1)/2,y,(z0+z1)/2),(x1-x0,.1,z1-z0),m,0)
wall(-3.2,-2.55,0,2.9,WL); wall(-2.55,-1.65,2.1,2.9,WL); wall(-1.65,.55,0,2.9,WL); wall(.55,2.05,0,1.15,WL); wall(.55,2.05,2.35,2.9,WL); wall(2.05,3.2,0,2.9,WL)
box((-3.2,-.6,1.45),(.1,6.4,2.9),mat('#b5a6fa',.8),0); box((3.2,-.6,1.45),(.1,6.4,2.9),mat('#b5a6fa',.8),0); box((0,-.6,2.95),(6.4,6.4,.1),mat('#fff6e6',.9),0)
for x0,x1 in ((-3.2,-2.6),(-1.6,3.2)): box(((x0+x1)/2,2.58,.08),(x1-x0,.05,.16),CR,.012)
box((-3.13,-.6,.08),(.05,6.4,.16),CR,.012)
# ванная за дверью: плитка
TL=bpy.data.materials.new('tile'); TL.use_nodes=True; n=TL.node_tree.nodes; l=TL.node_tree.links; b=n.get('Principled BSDF'); ge=n.new('ShaderNodeNewGeometry'); br=n.new('ShaderNodeTexBrick'); mp=n.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(math.pi/2,0,0)
for k,v in (('Color1','#7fd6f2'),('Color2','#a5e6fa'),('Mortar','#ffffff')): br.inputs[k].default_value=lin(v)
br.offset=0; br.inputs['Scale'].default_value=1; br.inputs['Mortar Size'].default_value=.008; br.inputs['Brick Width'].default_value=.2; br.inputs['Row Height'].default_value=.2
l.new(ge.outputs['Position'],mp.inputs[0]); l.new(mp.outputs[0],br.inputs['Vector']); l.new(br.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.15
box((-2.1,4.3,1.3),(2.2,.1,2.9),TL,0); box((-3.15,3.5,1.3),(.1,1.6,2.9),mat('#8fdcf4',.3),0); box((-1.05,3.5,1.3),(.1,1.6,2.9),mat('#8fdcf4',.3),0); box((-2.1,3.5,-.05),(2.2,1.7,.1),mat('#eafaff',.2,.4),0); box((-2.1,3.5,2.6),(2.2,1.7,.1),mat('#ffffff',.8),0)
grp('shell')
# двор за окном: крыши, деревья
for i,(xx,yy,z,c) in enumerate(((-1.5,9,1.2,'#ff9d7a'),(1.2,10,1.9,'#ffd98a'),(4.4,9.5,1.4,'#ff8fa8'))): box((xx,yy,z-2),(2.5,.6,4),mat(c,.8),.05); cyl((xx,yy,z+.35),1.9,.75,mat('#d9574a',.7),rot=(0,0,math.pi/4),r2=.4)
for xx,yy,z,k in ((-.4,7,.5,.95),(2.9,7.2,.7,1.1),(5,7.5,.6,.9)): ball((xx,yy,z),(k,k,k*.95),mat('#54c96b',.8)); ball((xx+.6*k,yy-.2,z-.3),(k*.7,k*.7,k*.65),mat('#3fb45a',.8))
# наличник, дверь (открыта в ванную у стены), раковина с зеркалом
for x in (-2.6,-1.6): box((x,2.58,1.05),(.11,.08,2.14),CR,.018)
box((-2.1,2.58,2.14),(1.12,.08,.12),CR,.018)
dr=empty((-1.66,2.72,0),(0,0,math.radians(98))); box((.42,0,1.03),(.84,.05,2.04),mat('#ff8a5c',.4,.4),.014,par=dr)
box((-2.35,4.02,.8),(.6,.42,.16),mat('#ffffff',.12,.8),.06); cyl((-2.35,4.05,.38),.08,.74,mat('#ffffff',.12,.8)); box((-2.35,4.23,1.62),(.62,.03,.8),mat('#d9f4ff',.05,metal=.6),.02); box((-2.35,4.24,1.62),(.7,.03,.88),PNK,.03)
# нижние шкафы, столешница, мойка, плита
x=-.05
for i,w in enumerate((.62,.62,.62,.62,.62)):
    c=x+w/2; stove=i==0
    box((c,2.27,.47),(w-.012,.6,.78),CR if stove else MI,.02)
    if stove:
        box((c,1.955,.42),(.5,.03,.46),mat('#2a2f3a',.1,.9),.03); tube([(c-.2,1.92,.7),(c+.2,1.92,.7)],.013,ST)
        for k in range(4): cyl((c-.2+k*.133,1.955,.8),.026,.03,PNK,rot=(math.pi/2,0,0))
    elif i==3:
        for z in (.24,.47,.7): box((c,1.96,z),(w-.07,.03,.2),MI2,.02); tube([(c-.08,1.92,z+.04),(c+.08,1.92,z+.04)],.011,GO)
    else:
        for s in (-1,1): box((c+s*(w/4-.004),1.96,.47),(w/2-.035,.03,.7),MI2,.022); tube([(c+s*.05,1.925,.6),(c+s*.05,1.925,.74)],.011,GO)
    x+=w
box((1.5,2.24,.9),(3.14,.7,.07),WD,.022); box((1.5,2.27,.05),(3.1,.5,.1),mat('#4a3a34',.6),.01)
box((1.5,2.585,1.03),(3.14,.03,.2),mat('#ffffff',.2,.5),.01)
for k in range(2): 
    for q in range(2): cyl((.12+k*.28,2.12+q*.26,.94),.1,.018,mat('#2a2f3a',.4))
box((1.3,2.2,.925),(.62,.44,.05),mat('#f7fbff',.15,.7),.03); box((1.3,2.2,.945),(.5,.32,.03),mat('#9fb0c4',.3),.03); tube([(1.3,2.47,.93),(1.3,2.47,1.2),(1.3,2.36,1.29),(1.3,2.25,1.2)],.02,ST)
# холодильник: ретро, круглый
box((-.72,2.2,.98),(.86,.74,1.86),mat('#ff6f7d',.2,.9),.13,seg=12); box((-.72,1.83,.66),(.8,.05,1.12),mat('#ff7f8b',.2,.9),.06,seg=8); box((-.72,1.83,1.55),(.8,.05,.58),mat('#ff7f8b',.2,.9),.06,seg=8)
tube([(-.41,1.79,1.36),(-.41,1.755,1.42),(-.41,1.755,1.6),(-.41,1.79,1.66)],.019,ST); tube([(-.41,1.79,.8),(-.41,1.755,.86),(-.41,1.755,1.08),(-.41,1.79,1.14)],.019,ST)
# окно
for xx in (.55,1.3,2.05): box((xx,2.63,1.75),(.07,.13,1.28),CR,.014)
for z in (1.14,2.36): box((1.3,2.6 if z<2 else 2.63,z),(1.64,.24 if z<2 else .13,.08),CR,.018)
# верхние шкафы и полки
for xx in (.0,2.62): box((xx+.18 if xx<1 else xx,2.45,1.98),(.62 if xx<1 else .78,.36,.7),MI,.03); 
for xx,w in ((.18,.62),(2.62,.78)):
    for s in (-1,1): box((xx+s*w/4,2.262,1.98),(w/2-.03,.025,.63),MI2,.02); tube([(xx+s*.045,2.23,1.72),(xx+s*.045,2.23,1.86)],.01,GO)
# стол и стулья справа спереди
tb=empty((2.05,.75,0)); cyl((0,0,.74),.56,.05,WD,tb,bev=.02); cyl((0,0,.37),.05,.72,CR,tb); cyl((0,0,.03),.27,.05,CR,tb,bev=.02)
for a,r in ((2.75,.72),(.5,.72)):
    q=empty((math.cos(a)*r,math.sin(a)*r,0),(0,0,a+math.pi/2),tb); cyl((0,0,.46),.2,.07,PNK,q,bev=.03); box((0,-.17 if False else -.18,.8),(.36,.05,.36),PNK,.024,par=q)
    for sx in (-1,1):
        for sy in (-1,1): cyl((sx*.12,sy*.12,.22),.016,.44,WD,q)
        tube([(sx*.13,-.17,.45),(sx*.13,-.18,.7)],.016,WD,q)
cyl((-.25,.0,.012),1.25,.024,mat('#ffffff',.95,fuzz=60)); cyl((-.25,.0,.018),1.02,.026,mat('#ff9fb6',.95,fuzz=60)); cyl((-.25,.0,.024),.72,.027,mat('#fff0e2',.95,fuzz=60))
grp('furn')
# ---- мелочи
kt=empty((.12,2.12,.95)); lathe([(.105,0),(.12,.03),(.115,.1),(.075,.16),(.03,.175)],mat('#ff4f5e',.12,.9),kt,1); ball((0,0,.19),.02,mat('#222222',.3),kt); tube([(-.1,0,.12),(-.09,0,.24),(.0,0,.28),(.09,0,.24),(.1,0,.12)],.012,mat('#222222',.3),kt); tube([(.1,0,.07),(.16,0,.12),(.18,0,.17)],.017,mat('#ff4f5e',.12,.9),kt)
cyl((.72,2.33,1.07),.06,.26,mat('#ffd23f',.25,.6)); 
for i,c in enumerate(('#c98545','#e0a060','#ff6f91')): tube([(.7+i*.02,2.33,1.15),(.68+i*.04,2.33,1.36)],.009,mat(c,.4)); ball((.675+i*.045,2.33,1.39),(.03,.012,.045),mat(c,.4))
for i,(c,h) in enumerate((('#ffffff',.2),('#ff8fa8',.16),('#7fd6f2',.13))): cyl((2.28+i*.2,2.38,.94+h/2),.075,h,mat(c,.2,.7),bev=.015); cyl((2.28+i*.2,2.38,.95+h),.08,.03,WD,bev=.01)
# кактус (пластиковый!) на подоконнике
cyl((1.75,2.5,1.24),.075,.12,mat('#ff8a4c',.4,.3),r2=.095); cac=mat('#36b35a',.35,.5); ball((1.75,2.5,1.42),(.07,.065,.14),cac); tube([(1.8,2.5,1.38),(1.88,2.5,1.4),(1.89,2.5,1.5)],.028,cac); tube([(1.7,2.5,1.42),(1.63,2.5,1.44),(1.62,2.5,1.52)],.024,cac); ball((1.75,2.5,1.57),(.035,.035,.022),PNK)
cyl((.85,2.5,1.22),.055,.09,mat('#7fd6f2',.2,.7),r2=.065)
for i in range(9): a=i*2.4; tube([(.85,2.5,1.26),(.85+math.cos(a)*.05,2.5+math.sin(a)*.03,1.36),(.85+math.cos(a)*.13,2.5+math.sin(a)*.05,1.38+.03*(i%3))],.013,mat('#4cc45c',.35,.3))
# на столе
cyl((1.95,.62,.8),.05,.09,mat('#ffffff',.15,.8),bev=.012); tube([(1.9,.62,.83),(1.865,.62,.82),(1.87,.62,.775),(1.905,.62,.77)],.009,mat('#ffffff',.15,.8)); cyl((2.2,.8,.775),.15,.016,mat('#7fd6f2',.15,.8),bev=.007)
for i,(dx,dy) in enumerate(((-.05,0),(.055,.03),(0,-.05))): ball((2.2+dx,.8+dy,.82+.012*i),(.055,.055,.032),mat('#e59a4a',.5,.2)); ball((2.2+dx,.8+dy,.838+.012*i),(.045,.045,.022),PNK)
# магниты, листок, часы, рамки
for xx,z,c in ((-.95,1.7,'#ffd23f'),(-.62,1.45,'#4fd0b4'),(-.98,1.05,'#ffffff')): cyl((xx,1.8,z),.032,.014,mat(c,.3,.5),rot=(math.pi/2,0,0))
box((-.86,1.8,1.55),(.17,.006,.21),mat('#ffffff',.7),0)
cyl((-1.32,2.585,2.2),.2,.05,PNK,rot=(math.pi/2,0,0)); cyl((-1.32,2.555,2.2),.165,.02,mat('#ffffff',.4),rot=(math.pi/2,0,0)); box((-1.32-.03,2.54,2.165),(.09,.008,.016),mat('#222222',.4),.003,rot=(0,-.85,0)); box((-1.32,2.538,2.27),(.012,.008,.13),mat('#222222',.4),.003)
box((-1.36,2.575,1.45),(.34,.03,.42),GO,.012); box((-1.36,2.555,1.45),(.27,.012,.35),mat('#7fd6f2',.5),0); ball((-1.36,2.548,1.4),(.08,.005,.1),mat('#ff6f91',.6)); ball((-1.36,2.548,1.53),(.05,.005,.05),mat('#ffd98a',.6))
# подвесные лампы, полотенце, шторки
for xx,yy in ((2.05,.75),(-.25,.4)): tube([(xx,yy,2.9),(xx,yy,2.55)],.008,mat('#333333',.5)); lathe([(.04,.2),(.07,.18),(.15,.07),(.19,0)],mat('#ff8a5c',.25,.7),empty((xx,yy,2.35)),1); ball((xx,yy,2.39),.06,mat('#fff2cc',.5,emit=6))
for i in range(6): cyl((.6+i*.045,2.52+.018*(i%2),2.12),.032,.56,mat('#ff8fa8',.85),bev=0); cyl((2.0-i*.045,2.52+.018*(i%2),2.12),.032,.56,mat('#ff8fa8',.85),bev=0)
cyl((1.3,2.52,2.42),.016,1.7,GO,rot=(0,math.pi/2,0)); box((.26,1.905,.6),(.17,.02,.26),mat('#7fd6f2',.9,fuzz=80),.008)
cyl((-2.95,.9,.17),.17,.34,mat('#ffffff',.2,.7),r2=.21,bev=.02)
for i in range(18):
    a=i*2.4; r=.15+.018*i; z=1.25-.035*i+.18*(i%3)/2; c=(max(-3.05,-2.9+math.cos(a)*r),.9+math.sin(a)*r,z); tube([(-2.95,.9,.33),(-2.95+(c[0]+2.95)*.5,.9+math.sin(a)*r*.5,z*.85),c],.01,mat('#2c8a3c',.4)); ball(c,(.15,.085,.012),mat(random.choice(('#2fae4e','#23934a','#4cc45c')),.3,.4),rot=(random.uniform(-.5,.5),.5,a))
grp('props')
# ---- свет: утреннее солнце в окно
d=bpy.data.lights.new('sun','SUN'); d.energy=24; d.angle=.03; d.color=lin('#ffd9a0')[:3]; o=bpy.data.objects.new('sun',d); o.rotation_euler=Vector((-.62,-1,-.62)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
area((0,-3.2,2.4),(0,1.5,1),2.6,95,'#fff2e2'); area((0,-.2,2.85),(0,-.2,0),3,45,'#ffeedd'); area((-2.1,3.4,2.5),(-2.1,3.4,0),.9,28,'#e8fbff')
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; n=w.node_tree.nodes; l=w.node_tree.links; bg=n.get('Background') or n[0]; tc=n.new('ShaderNodeTexCoord'); sp=n.new('ShaderNodeSeparateXYZ'); cr=n.new('ShaderNodeValToRGB'); l.new(tc.outputs['Generated'],sp.inputs[0]); l.new(sp.outputs[2],cr.inputs[0]); l.new(cr.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=1.1
cr.color_ramp.elements[0].color=lin('#ffd9b8'); cr.color_ramp.elements[1].color=lin('#5fb4ff'); cr.color_ramp.elements[1].position=.45
r=sc.render; r.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.max_bounces=6; c.sample_clamp_indirect=4; c.use_denoising=True
def cam(loc,to,lens):
    cd=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cd); sc.collection.objects.link(co); co.location=loc; co.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); cd.lens=lens; sc.camera=co; return cd
if mode=='still':
    cam((0,-3.6,1.55),(0,1.5,1.1),26); W=int(sys.argv[3]); r.resolution_x=W; r.resolution_y=W*9//16; c.samples=int(sys.argv[4]); r.filepath=sys.argv[2]; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Punchy'; sc.view_settings.exposure=.3
    t=time.time(); bpy.ops.render.render(write_still=True); print('RENDER',time.time()-t)
elif mode=='bake':
    R=int(sys.argv[2]); SP=int(sys.argv[3]); only=sys.argv[4].split(',') if len(sys.argv)>4 else ['env','shell','furn','props']; sc.view_settings.view_transform='Standard'
    if 'env' in only:
        cd=cam((0,.0,1.2),(0,5,1.2),20); cd.type='PANO'
        try: cd.panorama_type='EQUIRECTANGULAR'
        except Exception: cd.cycles.panorama_type='EQUIRECTANGULAR'
        r.resolution_x=512; r.resolution_y=256; c.samples=128; r.image_settings.file_format='HDR'; r.filepath=D+'env.hdr'; bpy.ops.render.render(write_still=True)
    J={}
    for k,ob in G.items():
        ms=[o for o in ob if o.type in('MESH','CURVE')]; bpy.ops.object.select_all(action='DESELECT')
        for o in ms: o.select_set(True)
        bpy.context.view_layer.objects.active=ms[0]; bpy.ops.object.convert(target='MESH'); bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
        bpy.context.view_layer.objects.active=next(o for o in bpy.context.selected_objects if o.type=='MESH'); bpy.ops.object.join(); o=bpy.context.object; o.name=k; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); J[k]=o
        while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
        o.data.uv_layers.new(name='UVMap'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.0012); bpy.ops.object.mode_set(mode='OBJECT')
    c.samples=SP
    for k,o in J.items():
        if k not in only: continue
        t=time.time(); im=bpy.data.images.new(k,R,R,float_buffer=True,alpha=False)
        for s in o.material_slots:
            n=s.material.node_tree.nodes; q=n.new('ShaderNodeTexImage'); q.image=im; n.active=q
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
        bpy.ops.object.bake(type='COMBINED',margin=10,use_clear=True); im.filepath_raw=os.path.abspath('out/bake_'+k+'.exr'); im.file_format='OPEN_EXR'; im.save(); print('ЗАПЕЧЕНО',k,round(time.time()-t))
    for k,o in J.items():
        o.data.materials.clear(); o.data.materials.append(mat('#ffffff')); 
        for p in o.data.polygons: p.material_index=0
    bpy.ops.object.select_all(action='DESELECT')
    for o in J.values(): o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=D+'kitchen.glb',use_selection=True,export_yup=True,export_animations=False); print('ГОТОВО')
