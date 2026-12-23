# Проба Blender (Cycles): python proba.py out.png [ширина] [сэмплы]
import bpy, math, sys, time, random
from mathutils import Vector
out=sys.argv[1]; W=int(sys.argv[2]) if len(sys.argv)>2 else 1920; SP=int(sys.argv[3]) if len(sys.argv)>3 else 64
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]+[1]
MC={}
def mat(c,r=.45,coat=0,emit=0,sss=0,metal=0,fuzz=0,glass=0):
    k=(c,r,coat,emit,sss,metal,fuzz,glass)
    if k in MC: return MC[k]
    m=bpy.data.materials.new(c); m.use_nodes=True; b=m.node_tree.nodes.get('Principled BSDF') or m.node_tree.nodes.new('ShaderNodeBsdfPrincipled'); i=b.inputs
    i['Base Color'].default_value=lin(c); i['Roughness'].default_value=r; i['Coat Weight'].default_value=coat; i['Metallic'].default_value=metal
    if emit: i['Emission Color'].default_value=lin(c); i['Emission Strength'].default_value=emit
    if sss: i['Subsurface Weight'].default_value=sss; i['Subsurface Radius'].default_value=(.08,.03,.015)
    if glass: i['Transmission Weight'].default_value=glass
    if fuzz:
        i['Sheen Weight'].default_value=.5
        n=m.node_tree.nodes; t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=fuzz; bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.25; bp.inputs['Distance'].default_value=.01
        m.node_tree.links.new(t.outputs[0],bp.inputs['Height']); m.node_tree.links.new(bp.outputs[0],i['Normal'])
    MC[k]=m; return m
def fin(o,m,par=None,smooth=True):
    if m: o.data.materials.append(m)
    if smooth and hasattr(o.data,'polygons'):
        for p in o.data.polygons: p.use_smooth=True
    if par: o.parent=par
    return o
def empty(loc=(0,0,0),rot=(0,0,0),par=None):
    o=bpy.data.objects.new('e',None); sc.collection.objects.link(o); o.location=loc; o.rotation_euler=rot; o.parent=par; return o
def box(loc,s,m,r=.03,rot=(0,0,0),par=None,seg=6):
    bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object; o.scale=s; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.location=loc; o.rotation_euler=rot
    if r: b=o.modifiers.new('b','BEVEL'); b.width=min(r,min(s)*.49); b.segments=seg; b.limit_method='NONE'
    return fin(o,m,par)
def ball(loc,s,m,par=None,rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=24,radius=1); o=bpy.context.object; o.scale=s if hasattr(s,'__len__') else (s,)*3; o.location=loc; o.rotation_euler=rot; return fin(o,m,par)
def cyl(loc,r,h,m,par=None,rot=(0,0,0),r2=None,bev=.008):
    bpy.ops.mesh.primitive_cone_add(vertices=48,radius1=r,radius2=r if r2 is None else r2,depth=h); o=bpy.context.object; o.location=loc; o.rotation_euler=rot
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3; b.angle_limit=.6
    o=fin(o,m,par); return o
def tube(pts,r,m,par=None):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; c.use_fill_caps=True; s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
    for b,p in zip(s.bezier_points,pts): b.co=p; b.handle_left_type=b.handle_right_type='AUTO'
    o=bpy.data.objects.new('t',c); sc.collection.objects.link(o); c.materials.append(m); o.parent=par; return o
def lathe(prof,m,par,sy=.8):
    N=64; v=[]; f=[]
    for r,z in prof:
        for i in range(N): a=2*math.pi*i/N; v.append((r*math.cos(a),r*math.sin(a)*sy,z))
    for j in range(len(prof)-1):
        for i in range(N): f.append((j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i))
    f.append(tuple(range(N))[::-1]); f.append(tuple((len(prof)-1)*N+i for i in range(N)))
    me=bpy.data.meshes.new('l'); me.from_pydata(v,[],f); o=bpy.data.objects.new('l',me); sc.collection.objects.link(o); s=o.modifiers.new('s','SUBSURF'); s.levels=1; s.render_levels=2; return fin(o,m,par)
# ---------- герои ----------
BL=mat('#15110f',.35,.4)
def hand(par,loc,rot,skin,cuff,side=1,grip=0):
    h=empty(loc,rot,par); box((0,0,0),(.13,.07,.13),skin,.034,par=h)
    for i in range(4):
        x=-.048+i*.032; L=.09-abs(i-1.5)*.012
        if grip: box((x,-.045,.055),(.03,.075,.034),skin,.015,par=h); box((x,-.08,.028),(.03,.032,.06),skin,.015,par=h)
        else: box((x,0,.06+L/2),(.03,.036,L+.03),skin,.015,rot=(0,(i-1.5)*.09,0),par=h)
    box((side*.082,-.01,.02),(.034,.038,.09),skin,.017,rot=(0,side*.65,0),par=h)
    cyl((0,0,-.085),.062,.055,cuff,h,bev=.014); return h
def person(loc,ry,skin,hair,top,trim,girl=False,tilt=(0,0,0),gaze=(0,0),wide=False):
    g=empty(loc,(0,0,ry)); P=[(.27,.0),(.285,.03),(.30,.2),(.335,.5),(.355,.68),(.335,.8),(.25,.89),(.12,.93)]
    lathe(P,top,g)
    if girl:
        for z in (.42,.5):
            r=.30+(z-.2)*.117; tube([(math.cos(a)*(r+.004),math.sin(a)*(r+.004)*.8,z) for a in [math.pi*2*i/24 for i in range(25)]],.011,trim,g)
        t=tube([(math.cos(a)*.15,math.sin(a)*.125,.925) for a in [math.pi*2*i/16 for i in range(17)]],.035,top,g)
    else:
        box((0,-.262,.22),(.3,.05,.17),top,.022,rot=(.1,0,0),par=g)
        tube([(0,-.226,.04),(0,-.244,.2),(0,-.272,.5),(0,-.287,.68),(0,-.262,.82)],.009,mat('#dfe4ee',.3,metal=.6),g)
        for s in (-1,1): tube([(s*.075,-.25,.83),(s*.085,-.292,.74),(s*.08,-.284,.6)],.011,trim,g); box((s*.08,-.284,.585),(.026,.026,.05),trim,.012,par=g)
        for a in range(7):
            q=math.pi*(a/6); ball((math.cos(q)*.2,.05+math.sin(q)*.14,.9),(.085,.07,.06),top,g)
    for s in (-1,1):
        sh=empty((s*.13,-.27,.05),(0,0,s*.12),g); box((0,0,.035),(.15,.25,.1),mat('#ff9ab8' if girl else '#f6f6f2',.4,.2),.045,par=sh); box((0,-.005,-.02),(.16,.265,.045),mat('#ffffff',.5),.02,par=sh)
        for k in range(3): box((0,-.03-k*.032,.083-k*.008),(.075,.012,.012),mat('#e2445c',.5),.005,par=sh)
    h=empty((0,0,1.24),tilt,g); hd=box((0,0,0),(.64,.58,.62),skin,.2,par=h,seg=14)
    for s in (-1,1):
        ball((s*.325,.02,-.03),(.045,.065,.085),skin,h)
        ey=.108 if wide else .092; ball((s*.135,-.262,.045),(.084,.05,ey),mat('#ffffff',.12,.6),h)
        px=s*.135+gaze[0]*.03; pz=.045+gaze[1]*.03; ir=mat('#4aa36a' if girl else '#6b3d1f',.2,.8); k=.8 if wide else 1.05
        ball((px,-.300,pz),(.046*k,.014,.052*k),ir,h); ball((px,-.309,pz),(.028*k,.01,.032*k),mat('#050505',.1,1),h)
        ball((px-.016,-.319,pz+.022),(.0115,.005,.0135),mat('#ffffff',.2,emit=2),h)
        ball((s*.215,-.258,-.085),(.062,.03,.04),mat('#ff7a86' if girl else '#f4785f',.6,sss=.3),h,rot=(0,0,s*.4))
        if girl:
            tube([(s*.06,-.318,.112),(s*.135,-.325,.142),(s*.222,-.296,.112)],.0085,BL,h)
            for q in range(2): tube([(s*(.198+q*.022),-.304+q*.008,.128-q*.016),(s*(.235+q*.022),-.312+q*.01,.155-q*.02)],.0065,BL,h)
            tube([(s*.07,-.33,.2+(.02 if s>0 else 0)),(s*.14,-.342,.214+(.03 if s>0 else 0)),(s*.21,-.325,.178+(.02 if s>0 else 0))],.012,mat('#6a2410',.5),h)
        else: tube([(s*.065,-.3,.19),(s*.135,-.31,.215),(s*.21,-.285,.185)],.02,hair,h)
    ball((0,-.315,-.045),(.04,.038,.036),skin,h)
    if girl:
        tube([(-.085,-.29,-.135),(-.02,-.302,-.168),(.06,-.296,-.152),(.11,-.284,-.105)],.0115,mat('#a83246',.3,.3),h)
        ball((.122,-.278,-.1),(.016,.01,.016),mat('#ef9a86',.6),h)
    else:
        ball((0,-.272,-.155),(.085,.035,.062),mat('#5a1420',.4),h); box((0,-.302,-.118),(.115,.02,.026),mat('#ffffff',.2,.5),.01,par=h); ball((0,-.293,-.19),(.045,.018,.022),mat('#e8606c',.35,.4),h)
    # волосы: крупные гладкие пряди
    if girl:
        box((0,.1,.13),(.72,.52,.48),hair,.19,par=h,seg=14); box((0,.2,-.2),(.68,.28,.78),hair,.13,par=h,seg=12)
        for s in (-1,1): box((s*.335,-.05,-.17),(.12,.34,.8),hair,.058,rot=(0,s*-.05,0),par=h,seg=12); box((s*.318,-.215,-.1),(.085,.1,.6),hair,.042,rot=(0,s*-.04,0),par=h,seg=10)
        box((-.13,-.225,.262),(.46,.2,.17),hair,.08,rot=(-.12,.2,.05),par=h,seg=12); box((.17,-.225,.268),(.36,.2,.16),hair,.075,rot=(-.12,-.26,-.05),par=h,seg=12)
        fl=empty((-.375,-.2,.15),(math.pi/2,0,-.55),h)
        for i in range(5): a=i*math.tau/5; ball((math.cos(a)*.056,math.sin(a)*.056,0),(.046,.039,.016),mat('#ff6fae',.4,.3),fl,rot=(0,0,a))
        ball((0,0,.014),(.028,.028,.02),mat('#ffd95a',.4),fl)
    else:
        box((0,.15,.1),(.69,.4,.46),hair,.14,par=h,seg=12); box((0,-.02,.27),(.73,.68,.17),hair,.08,par=h,seg=12); box((.015,.0,.385),(.68,.62,.14),hair,.066,rot=(.02,.02,0),par=h,seg=12)
        box((-.27,-.2,.2),(.17,.2,.13),hair,.06,rot=(0,.35,0),par=h,seg=10); box((.27,-.2,.2),(.17,.2,.13),hair,.06,rot=(0,-.35,0),par=h,seg=10)
    return g
SK=mat('#e9a679',.45,.12,sss=.18); SK2=mat('#ffd0b0',.45,.12,sss=.18)
HA=mat('#3a2216',.5,.12); HA2=mat('#c2481a',.48,.15)
BLU=mat('#1f5fd8',.75,fuzz=140); YEL=mat('#ffcb1f',.8,fuzz=95); WHT=mat('#f7f7fa',.6)
hero=person((-.62,.05,0),.32,SK,HA,BLU,WHT,tilt=(0,.05,.18),gaze=(.55,0),wide=True)
ali=person((.42,-.1,0),-.22,SK2,HA2,YEL,WHT,girl=True,tilt=(0,-.11,-.02),gaze=(-.5,.05))
# руки
hand(hero,(-.43,-.2,.72),(0,-.25,0),SK,WHT,1); mg=hand(hero,(.33,-.36,.6),(0,.05,-.1),SK,WHT,-1,1)
cyl((0,-.115,.03),.062,.15,mat('#ff5a5f',.18,.9),mg,bev=.012); cyl((0,-.115,.104),.053,.006,mat('#3a1d10',.15,.5),mg)
kh=hand(ali,(-.36,-.36,.78),(0,-.12,.1),SK2,YEL,1)
rg=empty((-.018,-.03,.2),(0,0,.4),kh); bpy.ops.mesh.primitive_torus_add(major_radius=.045,minor_radius=.005); fin(bpy.context.object,mat('#e8c15a',.18,metal=1),rg).rotation_euler=(math.pi/2,0,0)
for q in (-.25,.3):
    k=empty((math.sin(q)*.045,0,-.045),(0,q,0),rg); G=mat('#ffd36a' if q<0 else '#dfe5ee',.2,metal=1); cyl((0,0,-.03),.028,.009,G,k,rot=(math.pi/2,0,0)); box((0,0,-.095),(.013,.009,.09),G,.003,par=k)
    for z in (-.115,-.135): box((.013,0,z),(.018,.008,.01),G,.002,par=k)
box((.03,0,-.13),(.075,.02,.1),mat('#ff5d8f',.3,.6),.01,rot=(0,.5,0),par=rg)
hand(ali,(.47,.2,.965),(.0,.0,-.15),SK2,YEL,-1,1)
# ---------- чемодан ----------
cs=empty((1.02,.0,0),(0,0,-.35)); PK=mat('#ff5f8a',.22,.7); box((0,0,.4),(.46,.26,.62),PK,.07,par=cs)
for i in range(6): box((-.17+i*.068,-.128,.4),(.022,.02,.5),PK,.009,par=cs)
box((0,-.0,.4),(.475,.03,.63),mat('#3b2230',.5),.01,par=cs)
for s in (-1,1): cyl((s*.11,.05,.82),.0095,.3,mat('#d9dde6',.18,metal=1),cs); ball((s*.17,-.08,.045),(.02,.045,.045),mat('#22222a',.4),cs); ball((s*.17,.09,.045),(.02,.045,.045),mat('#22222a',.4),cs)
box((0,.05,.975),(.27,.045,.04),mat('#26262e',.4),.018,par=cs)
for (x,z,c) in ((-.12,.56,'#ffd23f'),(.1,.33,'#38d0c0'),(.11,.58,'#ffffff')): cyl((x,-.142,z),.05,.008,mat(c,.35,.5),cs,rot=(math.pi/2,0,0),bev=.002)
# ---------- комната ----------
def wood(c1,c2,plank):
    m=bpy.data.materials.new('w'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n.get('Principled BSDF'); tc=n.new('ShaderNodeTexCoord'); br=n.new('ShaderNodeTexBrick'); mp=n.new('ShaderNodeMapping')
    br.inputs['Color1'].default_value=lin(c1); br.inputs['Color2'].default_value=lin(c2); br.inputs['Mortar'].default_value=lin('#2b140a'); br.inputs['Scale'].default_value=1; br.inputs['Mortar Size'].default_value=.004; br.inputs['Brick Width'].default_value=1.4; br.inputs['Row Height'].default_value=plank
    nz=n.new('ShaderNodeTexNoise'); mp.inputs['Scale'].default_value=(1.2,22,1); nz.inputs['Scale'].default_value=3; nz.inputs['Detail'].default_value=6; mx=n.new('ShaderNodeMixRGB'); mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=.55
    l.new(tc.outputs['Object'],br.inputs['Vector']); l.new(tc.outputs['Object'],mp.inputs[0]); l.new(mp.outputs[0],nz.inputs['Vector']); l.new(br.outputs[0],mx.inputs[1]); l.new(nz.outputs[0],mx.inputs[2]); l.new(mx.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.28; b.inputs['Coat Weight'].default_value=.3; return m
fl=box((0,0,-.05),(9,8,.1),wood('#d08a4c','#b26a34',.16),0)
WL=mat('#a06be0',.8); box((0,2.6,1.6),(9,.1,3.4),WL,0); box((0,2.53,.09),(9,.05,.18),mat('#f3e6ff',.4),.01); box((-3.4,0,1.6),(.1,8,3.4),mat('#9060cc',.8),0)
cyl((-.05,.1,.012),1.55,.024,mat('#ff8fb0',.95,fuzz=60)); cyl((-.05,.1,.018),1.25,.026,mat('#fff0e2',.95,fuzz=60)); 
# окно
box((1.75,2.53,1.72),(1.5,.03,1.5),mat('#1c2f7c',.4,emit=.9),0); F=mat('#fff6ea',.35,.3)
for x in (1.0,1.75,2.5): box((x,2.48,1.72),(.07,.09,1.57),F,.012)
for z in (.96,2.48): box((1.75,2.48,z),(1.6,.12 if z>1 else .24,.08),F,.012)
ball((2.1,2.5,2.08),(.17,.01,.17),mat('#fff4cf',.5,emit=7))
for i in range(9):
    x=1.1+i*.16; hh=.25+random.random()*.4; box((x,2.508,1.0+hh/2),(.14,.012,hh),mat('#14205a',.6,emit=.25),0)
    for j in range(5):
        if random.random()<.75: box((x+random.choice((-.03,.03)),2.498,1.04+random.random()*(hh-.06)),(.022,.006,.03),mat('#ffd36a',.5,emit=9),0)
for s,x in ((-1,.86),(1,2.66)):
    for i in range(6): cyl((x+s*i*.05-.0,2.4+.03*(i%2),1.6),.042,2.2,mat('#ff6f91',.85),bev=0)
cyl((1.75,2.4,2.72),.022,2.3,mat('#e8c15a',.2,metal=1),rot=(0,math.pi/2,0))
# диван
SF=mat('#16a3a0',.85,fuzz=110); sf=empty((-1.55,1.75,0),(0,0,.12)); box((0,0,.3),(2.0,.85,.3),SF,.09,par=sf); box((0,.36,.65),(2.0,.26,.75),SF,.11,par=sf)
for s in (-1,1): box((s*1.0,0,.45),(.25,.9,.58),SF,.11,par=sf); box((s*.44,-.05,.5),(.86,.76,.2),SF,.085,par=sf)
for x,c,a in ((-.62,'#ffc22e',.25),(-.2,'#ff6f91',-.2),(.6,'#ffffff',.2)): box((x,.13,.78),(.42,.16,.42),mat(c,.85,fuzz=90),.078,rot=(-.25,a,0),par=sf)
# лампа, растение, полка, книги
cyl((-2.75,2.05,.02),.16,.04,mat('#e8c15a',.2,metal=1)); cyl((-2.75,2.05,.85),.016,1.7,mat('#e8c15a',.2,metal=1)); cyl((-2.75,2.05,1.78),.27,.36,mat('#ffdf9e',.6,emit=5),r2=.17,bev=0)
cyl((.35,2.1,.2),.16,.4,mat('#ffffff',.2,.7),r2=.21,bev=.02)
for i in range(16):
    a=i*2.4; r=.16+.022*i; z=.95-.022*i+.25*(i%3)/2; c=(.35+math.cos(a)*r*1.15,2.05+math.sin(a)*r*.7,z); tube([(.35,2.1,.38),(.35+math.cos(a)*r*.5,2.1+math.sin(a)*r*.35,z*.85),c],.009,mat('#2c8a3c',.4)); ball(c,(.15,.085,.012),mat(random.choice(('#2fae4e','#23934a','#4cc45c')),.3,.4),rot=(random.uniform(-.5,.5),.5,a))
SH=mat('#fff1df',.4,.2); box((-1.5,2.42,1.75),(1.7,.24,.05),SH,.012)
x=-2.25
for i in range(11): hh=random.uniform(.22,.34); w=random.uniform(.045,.075); x+=w+.004; box((x-w/2,2.42,1.775+hh/2),(w,.18,hh),mat(random.choice(('#ff5a5f','#ffc22e','#2ec4b6','#3a6ff0','#ff8fb0','#f7f7fa')),.5,.2),.008)
cyl((-1.2,2.4,1.86),.07,.16,mat('#ff9f43',.25,.6),bev=.01); ball((-1.2,2.4,2.02),(.12,.12,.13),mat('#39b85a',.5)); box((-.88,2.45,1.95),(.26,.03,.34),mat('#e8c15a',.25,metal=.8),.008); box((-.88,2.43,1.95),(.21,.012,.29),mat('#8fd3ff',.3,.5),0)
# гирлянда
L=[]; 
for i in range(31): u=i/30; X=-3.2+u*4.0; L.append((X,2.45,2.72-.2*math.sin(u*math.pi*3)**2))
tube(L,.006,mat('#2a1a2e',.6)); 
for i,p in enumerate(L[::2]): ball((p[0],p[1]-.02,p[2]-.04),.03,mat('#ffcf73',.4,emit=22))
# коробки
for (x,y,z,s,a) in ((2.2,1.35,.24,.48,.3),(2.15,1.38,.63,.32,-.2),(2.55,.6,.18,.36,.5)):
    b=empty((x,y,z),(0,0,a)); box((0,0,0),(s*1.15,s,s*.98),mat('#c98a52',.75),.012,par=b); box((0,-.001,.002),(.07,s+.006,s*.985),mat('#f0d6a0',.35,.3),.004,par=b)
# ---------- свет и камера ----------
def area(loc,to,s,e,c):
    d=bpy.data.lights.new('a','AREA'); d.size=s; d.energy=e; d.color=lin(c)[:3]; o=bpy.data.objects.new('a',d); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
area((-2.6,-3.4,3.1),(0,0,1),1.8,150,'#fff0dc'); area((3.2,-2.6,1.8),(0,0,1),2.4,45,'#ffc2dc'); area((-2.4,1.5,2.7),(-.5,0,1),.8,95,'#ff9a4a'); area((2.4,1.6,2.6),(.3,0,1),.8,120,'#7a8cff'); area((0,.6,3.2),(0,1.5,0),2.5,45,'#ffd9b0')
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes[0]; bg.inputs[0].default_value=lin('#8a70c8'); bg.inputs[1].default_value=.5
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); co.location=(.14,-4.35,1.5); co.rotation_euler=(Vector((.12,0,.93))-co.location).to_track_quat('-Z','Y').to_euler(); cam.lens=42; cam.dof.use_dof=True; cam.dof.focus_distance=4.15; cam.dof.aperture_fstop=1.6; sc.camera=co
r=sc.render; r.engine='CYCLES'; r.resolution_x=W; r.resolution_y=W*9//16; r.filepath=out; r.threads_mode='AUTO'; c=sc.cycles; c.device='CPU'; c.samples=SP; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.max_bounces=5; c.use_denoising=True
try: c.denoiser='OPENIMAGEDENOISE'
except Exception as e: print(e)
sc.view_settings.view_transform='AgX'
try: sc.view_settings.look='AgX - Punchy'
except Exception as e: print(e)
sc.view_settings.exposure=.8
t=time.time(); bpy.ops.render.render(write_still=True); print('RENDER',round(time.time()-t,1),'c')
