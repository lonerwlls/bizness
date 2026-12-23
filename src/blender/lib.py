# Общий набор для Blender: материалы, формы, герои (детали лица с именами — их двигает движок)
import bpy, math, sys, time, random, os
from mathutils import Vector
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
        n=m.node_tree.nodes; t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=fuzz; ge=n.new('ShaderNodeNewGeometry'); m.node_tree.links.new(ge.outputs['Position'],t.inputs['Vector']); bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.25; bp.inputs['Distance'].default_value=.01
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
    return fin(o,m,par,bool(r))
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
def patch(P,tex,par):  # рисунок на груди: гнутая накладка по форме тела
    def rad(z):
        for (r0,z0),(r1,z1) in zip(P,P[1:]):
            if z0<=z<=z1: return r0+(r1-r0)*(z-z0)/(z1-z0)
    v=[];f=[];U=28;V=14
    for j in range(V+1):
        z=.3+.44*j/V
        for i in range(U+1): a=-math.pi/2+(i/U-.5)*1.5; r=rad(z)+.005; v.append((r*math.cos(a),r*math.sin(a)*.8,z))
    for j in range(V):
        for i in range(U): q=j*(U+1)+i; f.append((q,q+1,q+U+2,q+U+1))
    me=bpy.data.meshes.new('p'); me.from_pydata(v,[],f); uv=me.uv_layers.new(name='UVMap')
    for l in me.loops: uv.data[l.index].uv=((l.vertex_index%(U+1))/U,(l.vertex_index//(U+1))/V)
    m=bpy.data.materials.new('dino'); m.use_nodes=True; n=m.node_tree.nodes; b=n.get('Principled BSDF'); t=n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(tex); m.node_tree.links.new(t.outputs[0],b.inputs['Base Color']); m.node_tree.links.new(t.outputs[1],b.inputs['Alpha']); b.inputs['Roughness'].default_value=.7
    o=bpy.data.objects.new('p',me); sc.collection.objects.link(o); fin(o,m,par)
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
def person(N,skin,hair,top,trim,girl=False,tee=None):
    g=empty(); g.name=N+'body'; R=empty(); R.name=N+'root'; g.parent=R; P=[(.27,.0),(.285,.03),(.30,.2),(.335,.5),(.355,.68),(.335,.8),(.25,.89),(.12,.93)]
    lathe(P,top,g)
    if girl:
        for z in (.42,.5):
            r=.30+(z-.2)*.117; tube([(math.cos(a)*(r+.004),math.sin(a)*(r+.004)*.8,z) for a in [math.pi*2*i/24 for i in range(25)]],.011,trim,g)
        t=tube([(math.cos(a)*.15,math.sin(a)*.125,.925) for a in [math.pi*2*i/16 for i in range(17)]],.035,top,g)
    elif tee:
        t=tube([(math.cos(a)*.15,math.sin(a)*.125,.925) for a in [math.pi*2*i/16 for i in range(17)]],.03,trim,g); patch(P,tee,g)
    else:
        box((0,-.262,.22),(.3,.05,.17),top,.022,rot=(.1,0,0),par=g)
        tube([(0,-.226,.04),(0,-.244,.2),(0,-.272,.5),(0,-.287,.68),(0,-.262,.82)],.009,mat('#dfe4ee',.3,metal=.6),g)
        for s in (-1,1): tube([(s*.075,-.25,.83),(s*.085,-.292,.74),(s*.08,-.284,.6)],.011,trim,g); box((s*.08,-.284,.585),(.026,.026,.05),trim,.012,par=g)
        for a in range(7):
            q=math.pi*(a/6); ball((math.cos(q)*.2,.05+math.sin(q)*.14,.9),(.085,.07,.06),top,g)
    for s in (-1,1):
        sh=empty((s*.13,-.27,.05),(0,0,s*.12),R); sh.name=N+'foot'+('L' if s<0 else 'R'); box((0,0,.035),(.15,.25,.1),mat('#ff9ab8' if girl else '#f6f6f2',.4,.2),.045,par=sh); box((0,-.005,-.02),(.16,.265,.045),mat('#ffffff',.5),.02,par=sh)
        for k in range(3): box((0,-.03-k*.032,.083-k*.008),(.075,.012,.012),mat('#e2445c',.5),.005,par=sh)
    h=empty((0,0,.93),(0,0,0),g); h.name=N+'head'; H0=h; h=empty((0,0,.31),(0,0,0),h); hd=box((0,0,0),(.64,.58,.62),skin,.2,par=h,seg=14)
    for s,q in ((-1,'L'),(1,'R')):
        ball((s*.325,.02,-.03),(.045,.065,.085),skin,h)
        e=empty((s*.135,-.262,.045),(0,0,0),h); e.name=N+'eye'+q
        ball((0,0,0),(.084,.05,.092),mat('#ffffff',.12,.6),e)
        p=empty((0,0,0),(0,0,0),e); p.name=N+'pup'+q; ir=mat('#3f9c62' if girl else '#6b3d1f',.2,.8)
        ball((0,-.040,0),(.049,.013,.055),ir,p); ball((0,-.047,0),(.031,.010,.036),mat('#050505',.1,1),p); ball((-.016,-.056,.022),(.013,.004,.015),mat('#ffffff',.2,emit=2),p); ball((.014,-.055,-.018),(.006,.003,.007),mat('#ffffff',.2,emit=2),p)
        z=empty((s*.135,-.262,.045),(0,0,0),h); z.name=N+'shut'+q; tube([(-.075,-.038,.012),(0,-.052,-.018),(.075,-.038,.012)],.0105,BL,z)
        if girl:
            for d in (0,1): tube([(s*(.055+d*.02),-.043+d*.01,.0+d*.012),(s*(.095+d*.018),-.05+d*.012,-.018+d*.02)],.0065,BL,z)
            tube([(s*-.078,-.048,.067),(0,-.062,.098),(s*.088,-.038,.064)],.0095,BL,e)
            for d in range(3): tube([(s*(.05+d*.02),-.054+d*.007,.09-d*.013),(s*(.082+d*.026),-.064+d*.008,.122-d*.02)],.0065,BL,e)
        ball((s*.215,-.258,-.085),(.062,.03,.04),mat('#ff7a86' if girl else '#f4785f',.6),h,rot=(0,0,s*.4))
        w=empty((s*.14,-.3,.2),(0,0,0),h); w.name=N+'brow'+q
        if girl: tube([(s*-.07,-.03,.0),(0,-.042,.022),(s*.07,-.02,-.012)],.012,mat('#6a2410',.5),w)
        else: tube([(s*-.075,-.005,0),(0,-.018,.022),(s*.075,.01,-.006)],.02,hair,w)
    ball((0,-.315,-.045),(.04,.038,.036),skin,h)
    LP=mat('#a83246',.3,.3) if girl else mat('#7a2a22',.4); DK=mat('#4a101a',.4); TG=mat('#ef6674',.35,.4); TE=mat('#ffffff',.2,.5)
    def mo(n): o=empty((0,-.29,-.15),(0,0,0),h); o.name=N+'m_'+n; return o
    o=mo('smile'); tube([(-.1,.004,.02),(-.045,-.012,-.018),(.045,-.012,-.018),(.1,.004,.02)],.0115,LP,o)
    o=mo('smirk'); tube([(-.075,0,.004),(-.01,-.012,-.018),(.065,-.004,.0),(.112,.01,.045)],.0115,LP,o)
    o=mo('flat'); tube([(-.05,-.006,0),(0,-.01,.004),(.05,-.006,0)],.0115,LP,o)
    o=mo('o'); ball((0,.004,0),(.036,.02,.044),DK,o); tube([(math.cos(a)*.038,-.012,math.sin(a)*.046) for a in [math.tau*i/16 for i in range(17)]],.009,LP,o)
    o=mo('open'); ball((0,.012,-.01),(.09,.032,.066),DK,o); box((0,-.014,.03),(.12,.02,.026),TE,.01,par=o); ball((0,-.008,-.048),(.048,.018,.022),TG,o)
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
def wood(c1,c2,plank):
    m=bpy.data.materials.new('w'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n.get('Principled BSDF'); ge=n.new('ShaderNodeNewGeometry'); br=n.new('ShaderNodeTexBrick'); mp=n.new('ShaderNodeMapping')
    br.inputs['Color1'].default_value=lin(c1); br.inputs['Color2'].default_value=lin(c2); br.inputs['Mortar'].default_value=lin('#2b140a'); br.inputs['Scale'].default_value=1; br.inputs['Mortar Size'].default_value=.004; br.inputs['Brick Width'].default_value=1.4; br.inputs['Row Height'].default_value=plank
    nz=n.new('ShaderNodeTexNoise'); mp.inputs['Scale'].default_value=(1.2,22,1); nz.inputs['Scale'].default_value=3; nz.inputs['Detail'].default_value=6; mx=n.new('ShaderNodeMixRGB'); mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=.55
    l.new(ge.outputs['Position'],br.inputs['Vector']); l.new(ge.outputs['Position'],mp.inputs[0]); l.new(mp.outputs[0],nz.inputs['Vector']); l.new(br.outputs[0],mx.inputs[1]); l.new(nz.outputs[0],mx.inputs[2]); l.new(mx.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.28; b.inputs['Coat Weight'].default_value=.3; return m
def area(loc,to,s,e,c):
    d=bpy.data.lights.new('a','AREA'); d.size=s; d.energy=e; d.color=lin(c)[:3]; o=bpy.data.objects.new('a',d); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o); o.visible_camera=False; return o

SK=mat('#e9a679',.5,.08); SK2=mat('#ffd0b0',.5,.08); HA=mat('#3a2216',.5,.12); HA2=mat('#c2481a',.48,.15)
BLU=mat('#1f5fd8',.75); YEL=mat('#ffcb1f',.8); WHT=mat('#f7f7fa',.6)
def glb(root,path):
    bpy.ops.object.select_all(action='DESELECT')
    def sel(o):
        o.select_set(True)
        for c in o.children: sel(c)
    sel(root); bpy.ops.export_scene.gltf(filepath=path,use_selection=True,export_apply=True,export_yup=True,export_animations=False)

# ---- мягкие формы (слияние, сечения, пряди, рисунок на ткани)
def fuse(parts,m,par,vox=.006,it=6,name='fused'):  # слить формы в одну мягкую
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active=parts[0]; bpy.ops.object.convert(target='MESH'); bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); bpy.ops.object.join(); o=bpy.context.object
    r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=vox; r.use_smooth_shade=True; q=o.modifiers.new('q','SMOOTH'); q.factor=.5; q.iterations=it; bpy.ops.object.convert(target='MESH'); o=bpy.context.object
    o.data.materials.clear(); o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth=True; p.material_index=0
    o.name=name; o.parent=par; return o
def B(l,s,rot=(0,0,0)): return ball(l,s,None,None,rot)
def loft(sec,m=None,par=None,n=48):  # сечения: z, полуширина, вперёд, назад, сдвиг y, квадратность
    v=[];f=[]
    for z,w,fr,bk,y,e in sec:
        for i in range(n):
            a=2*math.pi*i/n; c,s=math.cos(a),math.sin(a); v.append((w*math.copysign(abs(c)**e,c),y+(bk if s>0 else fr)*math.copysign(abs(s)**e,s),z))
    for j in range(len(sec)-1):
        for i in range(n): f.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    f.append(tuple(range(n))[::-1]); f.append(tuple((len(sec)-1)*n+i for i in range(n)))
    me=bpy.data.meshes.new('l'); me.from_pydata(v,[],f); o=bpy.data.objects.new('l',me); sc.collection.objects.link(o); s=o.modifiers.new('s','SUBSURF'); s.levels=2; s.render_levels=2; return fin(o,m,par)
def lock(pts,m,par,r=.02,flat=1):  # прядь с сужением: точки (x,y,z,толщина 0..1)
    c=bpy.data.curves.new('h','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=5; c.use_fill_caps=True; s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
    for b,p in zip(s.bezier_points,pts): b.co=p[:3]; b.radius=p[3]; b.handle_left_type=b.handle_right_type='AUTO'
    o=bpy.data.objects.new('h',c); sc.collection.objects.link(o); c.materials.append(m); o.parent=par; return o
def surf(o,x,z,d=0):  # точка на коже спереди
    h=o.ray_cast(Vector((x,-1,z)),Vector((0,1,0))); return Vector((x,(h[1].y if h[0] else -.1)-d,z))
def tee_print(T,par,tex,z0,z1,w):
    U,V=36,30; v=[];f=[]
    for j in range(V+1):
        for i in range(U+1): v.append(tuple(surf(T,(i/U-.5)*w,z0+(z1-z0)*j/V,.0022)))
    for j in range(V):
        for i in range(U): q=j*(U+1)+i; f.append((q,q+1,q+U+2,q+U+1))
    me=bpy.data.meshes.new('p'); me.from_pydata(v,[],f); uv=me.uv_layers.new(name='UVMap')
    for l in me.loops: uv.data[l.index].uv=((l.vertex_index%(U+1))/U,(l.vertex_index//(U+1))/V)
    m=bpy.data.materials.new('dino'); m.use_nodes=True; n=m.node_tree.nodes; b=n.get('Principled BSDF'); t=n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(tex); m.node_tree.links.new(t.outputs[0],b.inputs['Base Color']); m.node_tree.links.new(t.outputs[1],b.inputs['Alpha']); b.inputs['Roughness'].default_value=.8
    o=bpy.data.objects.new('p',me); sc.collection.objects.link(o); fin(o,m,par)

def tufts(pts,par):  # мех: много лёгких клочков одной сеткой, два тона
    ico=[(0,0,-1.5)]+[(math.cos(a)*.9,math.sin(a)*.9,-.2) for a in [math.tau*i/6 for i in range(6)]]+[(math.cos(a)*.6,math.sin(a)*.6,.7) for a in [math.tau*(i+.5)/6 for i in range(6)]]+[(0,0,1)]
    F=[(0,1+(i+1)%6,1+i) for i in range(6)]+[(1+i,1+(i+1)%6,7+i) for i in range(6)]+[(7+i,1+(i+1)%6,7+(i+1)%6) for i in range(6)]+[(13,7+i,7+(i+1)%6) for i in range(6)]
    v=[];f=[]
    for x,y,z in pts:
        r=random.uniform(.030,.044); n=len(v); v+=[(x+a*r,y+b*r,z+c*r*1.2) for a,b,c in ico]; f+=[tuple(n+i for i in q) for q in F]
    me=bpy.data.meshes.new('fur'); me.from_pydata(v,[],f)
    for c in ('#7a4a2e','#94603d','#66391f'): me.materials.append(mat(c,.95))
    o=bpy.data.objects.new('fur',me); sc.collection.objects.link(o); o.parent=par
    for i,p in enumerate(me.polygons): p.material_index=(i//24)%3; p.use_smooth=True
    return o
