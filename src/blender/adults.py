# Взрослые герои (20 лет, студенты): python src/blender/adults.py out.png 1920 64 [face|both]
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
OUT,W,SP=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); VIEW=sys.argv[4] if len(sys.argv)>4 else 'both'
sys.argv=['kitchen.py','set']; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'kitchen.py')).read())
from mathutils import Matrix, Quaternion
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
def limb(a,b,r0,r1,m,par=None,mid=None):
    a,b=Vector(a),Vector(b); L=(b-a).length; o=loft([(-r0*.9,r0*.35,r0*.35,r0*.35,0,1),(-r0*.5,r0*.85,r0*.85,r0*.85,0,1),(0,r0,r0,r0,0,1),(L*.45,(mid or (r0+r1)/2),)+((mid or (r0+r1)/2),)*2+(0,1),(L,r1,r1,r1,0,1),(L+r1*.5,r1*.85,r1*.85,r1*.85,0,1),(L+r1*.9,r1*.35,r1*.35,r1*.35,0,1)],m)
    o.location=a; o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler(); o.parent=par; return o
def ik(a,c,l1,l2,pole):
    a,c=Vector(a),Vector(c); d=c-a; L=min(d.length,l1+l2-.002); d.normalize(); x=(l1*l1-l2*l2+L*L)/(2*L); h=math.sqrt(max(0,l1*l1-x*x)); p=Vector(pole); p=(p-d*p.dot(d)).normalized(); return a+d*x+p*h
def shoe(par,x,y,ang,m,sole,acc):
    e=empty((x,y,0),(0,0,ang),par); fuse([B((0,-.045,.05),(.046,.10,.036)),B((0,.055,.065),(.042,.05,.055)),B((0,-.10,.045),(.044,.055,.03)),box((0,.05,.10),(.075,.08,.06),None,.025)],m,e,.006,5); s=loft([(0,.048,.165,.105,0,.85),(.028,.05,.168,.108,0,.85)],sole,e)
    for i in range(4): tube([(-.022,-.03-.022*i+.02,.098-.006*i),(0,-.036-.022*i+.02,.104-.006*i),(.022,-.03-.022*i+.02,.098-.006*i)],.0045,sole,e)
def hnd(par,M,skin,side,kind):  # кисть: ладонь + пальцы из трёх фаланг. М — матрица; пальцы вдоль +z, ладонь смотрит в −y
    e=empty((0,0,0),(0,0,0),par); e.matrix_local=M; P=[box((0,0,.045),(.074,.03,.085),None,.014),B((side*.03,-.006,.03),(.018,.017,.032)),B((0,.002,.0),(.027,.021,.03))]
    bend={'relax':(.35,.5,.4),'grip':(1.35,1.35,.9),'open':(.06,.1,.08),'cover':(.15,.3,.25)}[kind]
    for i in range(4):
        p=Vector((-side*.029*0+(-.029+.0193*i),0,.085)); a=0; ln=(.034,.024,.019); k=(.86,.98,1,.9)[::1 if side<0 else -1][i]; sp=(i-1.5)*(.09 if kind=='open' else .03)
        for j in range(3):
            a+=bend[j]*(1+.06*abs(i-1.5)); q=p+Vector((math.sin(sp),-math.sin(a),math.cos(a)))*ln[j]*k; P.append(limb(p,q,.0098-.0007*j,.0093-.0007*j,None)); p=q
    s=side; a={'grip':((s*.034,-.005,.03),(s*.046,-.03,.055),(s*.022,-.05,.066),(0,-.054,.07)),'open':((s*.034,-.004,.025),(s*.055,-.012,.048),(s*.068,-.016,.07),(s*.075,-.018,.085))}.get(kind,((s*.034,-.005,.025),(s*.048,-.018,.05),(s*.05,-.028,.072),(s*.047,-.035,.086)))
    for u,v in zip(a,a[1:]): P.append(limb(u,v,.0115,.0105,None))
    fuse(P,skin,e,.0032,3); return e
def surf(o,x,z,d=0):  # точка на коже спереди
    h=o.ray_cast(Vector((x,-1,z)),Vector((0,1,0))); return Vector((x,(h[1].y if h[0] else -.1)-d,z))
def head(par,g,skin,hairM,loc,rot,gaze,mouth,lid,browup,browin):
    h=empty(loc,rot,par); h.scale=(1.13,)*3; f=g=='f'
    if f: Q=[(.030,.018,.092,.0),(.036,.031,.101,.03),(.052,.047,.106,.055),(.078,.065,.107,.080),(.108,.081,.107,.098),(.140,.0925,.108,.112),(.175,.098,.109,.123),(.215,.100,.107,.130),(.258,.095,.096,.124),(.293,.073,.070,.098),(.314,.042,.038,.062),(.322,.012,.01,.02)]
    else: Q=[(.024,.026,.094,.0),(.031,.043,.104,.03),(.050,.064,.109,.060),(.078,.080,.109,.084),(.108,.089,.108,.100),(.140,.0955,.109,.114),(.175,.100,.110,.125),(.215,.102,.108,.131),(.258,.097,.097,.125),(.293,.075,.071,.099),(.314,.043,.039,.063),(.322,.012,.01,.02)]
    P=[loft([(z,w,a,max(b,.004),0,.93) for z,w,a,b in Q])]
    for s in (-1,1): P+=[B((s*.103,.014,.150),(.011,.024,.034),(0,0,s*.35))]
    P+=[limb((0,-.101,.172),(0,-.119 if f else -.124,.128),.0085 if f else .0115,.0105 if f else .0135,None),B((0,-.122 if f else -.128,.124),(.0125 if f else .0155,.0125,.0105 if f else .0125))]
    for s in (-1,1): P.append(B((s*(.0115 if f else .015),-.111,.1205),(.008 if f else .0098,.011,.0078)))
    P.append(limb((0,.02,-.09),(0,.014,.09),.043 if f else .059,.042 if f else .056,None))
    F=fuse(P,skin,h,.0036,7)
    ir=mat('#3c8f5c' if f else '#6a4326',.25,.6)
    for s in (-1,1):
        ex,ez=s*.0425,.160; R=.0345 if f else .0315; c=Vector((ex,surf(F,ex,ez).y+R*.60,ez)); e=empty(c,(gaze[1],0,gaze[0]),h); ball((0,0,0),R,mat('#fbf8f4',.18,.6),e)
        ball((0,-R*.52,0),(R*.60,R*.52,R*.60),mat('#1c2a20' if f else '#22150d',.2,.6),e); ball((0,-R*.56,0),(R*.54,R*.50,R*.54),ir,e); ball((0,-R*.66,0),(R*.28,R*.42,R*.28),mat('#050505',.1,1),e); ball((-R*.2,-R*1.03,R*.24),(R*.12,R*.05,R*.12),mat('#ffffff',.2,emit=3),e)
        def cap(up,ang,m,k):  # веко: половинка сферы
            bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=32,radius=R*k); o=bpy.context.object
            import bmesh; b=bmesh.new(); b.from_mesh(o.data); bmesh.ops.delete(b,geom=[v for v in b.verts if (v.co.z<-1e-4 if up else v.co.z>1e-4)],context='VERTS'); b.to_mesh(o.data); b.free(); q=o.modifiers.new('t','SOLIDIFY'); q.thickness=.0025; o.location=c; o.rotation_euler=(ang,s*.10*(1 if up else -1),0); return fin(o,m,h)
        A=-math.radians(lid); L=cap(True,A,skin,1.075);
        # линия ресниц по краю века
        pts=[]; M=Matrix.Rotation(s*.10,3,'Y')@Matrix.Rotation(A,3,'X')
        from mathutils import Euler; M=Euler((A,s*.10,0)).to_matrix()
        for i in range(9): a=math.radians(200+140*i/8); pts.append(c+M@Vector((math.cos(a)*R*1.10,math.sin(a)*R*1.10,0)))
        if s>0: pts=pts
        lock([(*p,(.5+.9*(i/8 if s>0 else 1-i/8)) if f else .7) for i,p in enumerate(pts)],BL if f else mat('#3a241a',.6),h,.0024 if f else .0016)
        if f:
            for d in range(5):
                a=math.radians((318+d*7) if s>0 else (222-d*7)); u=c+M@Vector((math.cos(a)*R*1.09,math.sin(a)*R*1.09,0)); n=(u-c).normalized(); lock([(*u,1),(*(u+n*.006+Vector((s*.002,0,.003))),.7),(*(u+n*.0095+Vector((s*.004,0,.0095))),.12)],BL,h,.0014)
        # бровь по коже
        br=[]
        for i in range(6):
            t=i/5; x=s*(.019+.057*t); z=.2085+browup+(.0085*math.sin(t*2.3) if f else .006*math.sin(t*2.5))-(browin*(1-t))+(.0 if f else -.004); p=surf(F,x,z,.001); br.append((*p,(1-.75*t) if t>.15 else .8))
        lock(br,hairM[1],h,.0046 if f else .0068)
    # рот
    LP=mat('#c25a5c' if f else '#b5705c',.35,.25); mz=.085
    def lip(fn,rad,m,n=11,w=.03):
        p=[]
        for i in range(n): t=-1+2*i/(n-1); z=mz+fn(t); v=surf(F,t*w,z,-.001); p.append((*v,max(.18,1-abs(t)**2.2*.85)))
        return lock(p,m,h,rad)
    if mouth=='smile':
        w=.037; g0=lambda t:.0145*t*t-.006+.003*t; lip(lambda t:g0(t)+.0032-.0018*math.exp(-(t/.16)**2),.0036 if f else .003,LP,w=w); lip(lambda t:g0(t)-.0048*(1-t*t),.0044 if f else .0036,LP,w=w); lip(lambda t:g0(t),.0013,mat('#5a2226',.6),w=w*1.12)
    else:
        for a,b in ((.0,0),): 
            v=surf(F,0,mz-.006); ball((0,v.y+.010,mz-.007),(.022,.014,.0135),mat('#3a0f14',.5),h); box((0,v.y+.004,mz+.0015),(.028,.01,.006),mat('#ffffff',.2,.5),.0025,par=h); ball((0,v.y+.006,mz-.015),(.013,.008,.005),mat('#d9626a',.4,.3),h)
        ring=[]
        for i in range(17): a=math.tau*i/16; v=surf(F,math.cos(a)*.0225,mz-.007+math.sin(a)*.0138,.0005); ring.append((*v,1))
        lock(ring,LP,h,.0036)
    return h,F
# ---- причёски
def hair_m(h,F,m):  # короткие виски, сверху пряди назад и набок
    cap=[B((0,.02,.212),(.1105,.127,.121)),B((0,.075,.14),(.088,.065,.075))]; o=fuse(cap,m[0],h,.005,3)
    import bmesh; b=bmesh.new(); b.from_mesh(o.data); bmesh.ops.delete(b,geom=[v for v in b.verts if (v.co.y<-.045 and v.co.z<.262) or (v.co.y<.02 and v.co.z<.165) or v.co.z<.075],context='VERTS'); b.to_mesh(o.data); b.free()
    R=random.Random(7)
    for i in range(10):  # чёлка вверх-вбок
        x=-.082+i*.0182; j=R.uniform(-.006,.006); lock([(x*.95,-.088+abs(x)*.32,.262-abs(x)*.22,.75),(x*.98-.012,-.122+abs(x)*.35,.300+j-abs(x)*.12,1.15),(x-.026,-.092+abs(x)*.2,.342+j-abs(x)*.25,1.05),(x-.036,-.03,.347+j-abs(x)*.3,.7),(x-.04,.03,.335-abs(x)*.3,.2)],m[i%2],h,.0165)
    for r in range(3):
        for i in range(9):
            x=-.088+i*.022; y=-.035+r*.045; lock([(x,y,.318-abs(x)**2*5-r*.004,.7),(x-.008,y+.04,.339-abs(x)**2*5.5-r*.012+R.uniform(-.004,.006),1.1),(x-.014,y+.085,.322-abs(x)**2*5-r*.026,.8),(x-.016,y+.12,.285-abs(x)**2*4-r*.045,.2)],m[(i+r)%2],h,.0155)
    for s in (-1,1):
        for i in range(9): y=-.048+i*.0185; e=.172 if i<2 else .182 if i<5 else .14; w=.1035-max(0,y-.03)*.28; lock([(s*(w-.008),y,.275,.6),(s*(w+.003),y+.004,.24,1),(s*(w+.002),y+.008,.205,.8),(s*(w-.003),y+.010,e,.25)],m[i%2],h,.0115)
    for i in range(9): x=-.08+i*.02; lock([(x,.128-abs(x)*.3,.25,.6),(x,.146-abs(x)*.45,.2,1.1),(x,.137-abs(x)*.45,.15+abs(x)*.5,.9),(x*.95,.118-abs(x)*.4,.10+abs(x)*.75,.2)],m[i%2],h,.0155)
def hair_f(h,F,m):  # длинные волнистые, пробор сбоку
    o=fuse([B((0,.022,.212),(.112,.128,.124)),B((0,.08,.13),(.094,.06,.1))],m[0],h,.005,3)
    import bmesh; b=bmesh.new(); b.from_mesh(o.data); bmesh.ops.delete(b,geom=[v for v in b.verts if (v.co.y<-.05 and v.co.z<.272) or (v.co.y<.03 and v.co.z<.19)],context='VERTS'); b.to_mesh(o.data); b.free()
    R=random.Random(3); px=.03
    for s in (-1,1):
        for i in range(13):  # от пробора вниз по бокам
            t=i/12; y=-.078+t*.2; tx=(px if s<0 else px); r1=R.uniform(-.006,.006); fr=1-t; wv=.013
            top=(tx,-.07+t*.165,.327-abs(t-.45)*.045,.55); sw=.10 if s<0 else .088
            p=[top,(tx+s*(.052 if s>0 else .066),y*.98-.012*fr,.312-.02*fr,1.05),(s*(.108+.008*t)+0*tx,y+.012,.235-.012*fr,1.15),(s*(.121+r1),y+.022+.02*t,.15,1.1),(s*(.115+wv+r1),y+.03+.012*t,.06,1.15),(s*(.118-wv*.6),y+.012+.016*t,-.04+r1,1.15),(s*(.125+wv*.7),y+.0+.02*t,-.13,1.0),(s*(.105+r1),y-.012+.03*t,-.215+t*.02+R.uniform(-.02,.02),.18)]
            lock(p,m[i%2 if i%5 else 2],h,.0165)
        for i in range(4): t=i/3; lock([(px+s*.004,-.052+.012*t,.329,.5),(px+s*(.030+.006*t),-.098+.014*t,.298+.004*t,1.0),(s*(.082-.004*(1-t))+(.012 if s>0 else 0),-.086+.02*t,.232+.006*t,1.05),(s*(.112+.002*t),-.052+.02*t,.165,.9),(s*(.122+.002*t),-.044+.02*t,.095,.6),(s*(.116),-.05+.02*t,.045-.012*i,.12)],m[(i+1)%3],h,.0125)
    for r in range(2):
        for i in range(11): x=-.1+i*.02; q=R.uniform(-.008,.008); lock([(x*.7+.01,.09,.315-r*.03,.5),(x,.148-abs(x)*.35-r*.01,.235,1.2),(x*1.08,.158-abs(x)*.35-r*.012,.12,1.2),(x*1.12+q,.146-abs(x)*.2-r*.01,.0,1.2),(x*1.1-q,.152-abs(x)*.2,-.12,1.1),(x*1.02,.142-abs(x)*.2,-.24+q,.2)],m[(i+r)%3],h,.0185)
SKM=mat('#dd9c74',.48,.05,sss=.12); SKF=mat('#f3c0a0',.46,.06,sss=.12)
HM=(mat('#3b2418',.6),mat('#4a2e1e',.6)); HF=(mat('#a63a16',.5),mat('#bd481b',.5),mat('#cf5a24',.5))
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
def Mx(p,z,y):  # кисть в точке p: пальцы вдоль z, ладонь смотрит в −y… y = куда смотрит ТЫЛ
    z=Vector(z).normalized(); y=Vector(y); y=(y-z*y.dot(z)).normalized(); x=y.cross(z); M=Matrix((x,y,z)).transposed().to_4x4(); M.translation=Vector(p); return M
def adult(g,loc,ry,feet,HL,HR,hd):
    f=g=='f'; R=empty(loc,(0,0,ry)); K=.945 if f else 1; R.scale=(K,)*3; skin=SKF if f else SKM
    top=mat('#f4b62c',.85,fuzz=140) if f else mat('#4f9be0',.88,fuzz=180); jn=mat('#3d5f94',.85,fuzz=220) if f else mat('#5d6473',.9,fuzz=160)
    sh=.165 if f else .205; hipx=.083 if f else .085
    if f:
        T=[loft([(.838,.166,.100,.122,.005,.9),(.842,.170,.104,.126,.005,.9),(.86,.170,.104,.126,.005,.9),(.92,.164,.098,.116,.005,.9),(1.0,.142,.088,.098,.004,.92),(1.09,.124,.084,.088,.002,.95),(1.18,.134,.094,.092,.002,.95),(1.27,.150,.100,.098,.004,.95),(1.36,.155,.082,.092,.008,.95),(1.415,.118,.06,.074,.012,1),(1.445,.066,.05,.056,.014,1)])]
        T+=[B((s*.063,-.066,1.245),(.063,.059,.062)) for s in (-1,1)]; T+=[B((s*.15,.008,1.372),(.05,.05,.048)) for s in (-1,1)]
    else:
        T=[loft([(.797,.154,.094,.104,0,.85),(.801,.158,.098,.108,0,.85),(.82,.158,.098,.108,0,.85),(.90,.156,.098,.108,0,.85),(1.02,.152,.098,.10,0,.85),(1.15,.164,.106,.104,0,.85),(1.29,.184,.114,.112,.002,.85),(1.385,.180,.095,.104,.008,.9),(1.43,.122,.066,.08,.012,1),(1.455,.074,.058,.064,.014,1)])]; T+=[B((s*.188,.006,1.378),(.06,.062,.056)) for s in (-1,1)]
    T=fuse(T,top,R,.0085,9 if f else 6)
    nk=[(math.cos(a)*(.056 if f else .072),.014+math.sin(a)*(.052 if f else .064)-.004*(1-math.sin(a)),(1.452 if f else 1.45)+.012*math.sin(a),1) for a in [math.tau*i/20 for i in range(21)]]; lock(nk,top if f else mat('#ffffff',.8),R,.015 if f else .0105)
    pel=loft([(.80,.144 if f else .146,.085,.105,.004,.9),(.88,.148 if f else .146,.086,.106,.004,.9),(.95,.146,.09,.10,.004,.9)],jn,R)
    if not f: lock([(math.cos(a)*.150,math.sin(a)*(.091 if math.sin(a)<0 else .101),.822,1) for a in [math.tau*i/28 for i in range(29)]],top,R,.0085)
    if f: lock([(math.cos(a)*.160,.006+math.sin(a)*(.096 if math.sin(a)<0 else .118),.866,1) for a in [math.tau*i/28 for i in range(29)]],top,R,.0125)
    for i,s in enumerate((-1,1)):
        fx,fy,an=feet[i]; A=(fx,fy+.045,.095); H=(s*hipx,.008,.86); k=ik(H,A,.405,.385,(s*.12,-1,0)); limb(H,k,.088 if f else .087,.057 if f else .062,jn,R); limb(k,(A[0],A[1],.085),.057 if f else .062,.045 if f else .052,jn,R,mid=.054 if f else .058); shoe(R,fx,fy,an,mat('#ffffff',.4,.2),mat('#f2f2f2',.5),None)
        lock([(A[0]+math.cos(a)*(.046 if f else .053),A[1]+math.sin(a)*(.046 if f else .053),.10,1) for a in [math.tau*i/20 for i in range(21)]],jn,R,.009)
        M,kind,pole=(HL,HR)[i]; w=M.translation; S=(s*sh,.008,1.372 if f else 1.378); l1,l2=(.265,.245) if f else (.285,.265); w0=Vector(w)-M.to_3x3()@Vector((0,0,.012)); e=ik(S,w0,l1,l2,pole)
        if f: limb(S,e,.047,.04,top,R); limb(e,w0+(e-w0).normalized()*.02,.04,.031,top,R); q=w0+(e-w0).normalized()*.02; limb(q+(e-q).normalized()*.03,q,.033,.032,top,R)
        else: d=(e-Vector(S)); limb(S,Vector(S)+d*.62,.062,.056,top,R); limb(Vector(S)+d*.3,e,.043,.037,skin,R); limb(e,w0,.037,.0255,skin,R,mid=.036)
        hnd(R,M,skin,-s,kind)
    h,F=head(R,g,skin,(HF if f else HM),(0,.006,1.475),*hd); (hair_f if f else hair_m)(h,F,HF if f else HM)
    if f:
        for s in (-1,1): bpy.ops.mesh.primitive_torus_add(major_radius=.013,minor_radius=.0018); o=fin(bpy.context.object,mat('#ffc94d',.18,metal=1),h); o.location=(s*.112,-.004,.098); o.rotation_euler=(math.pi/2,0,.9)
    return R,T,h
# ===== сцена-фото =====
# он: правая рука со щёткой у рта, левая придерживает футболку
hR=Mx((.165,-.235,1.505),(-.35,-.25,1),(.75,-.4,.3)); hR=Mx((.17,-.25,1.49),(-.25,.05,1),(1,-.35,.25)); hL=Mx((-.27,-.02,.86),(-.02,-.1,-1),(-1,.15,0))
H,TT,hh=adult('m',(-.46,-.35,.03),.42,((-.11,-.02,-.12),(.12,-.05,.2)),(hL,'relax',(-.6,.9,0)),(hR,'grip',(.75,.1,-1)),((0,0,.10),(.30,-.02),'open',41,.006,-.002))
tee_print(TT,H,os.path.abspath(D+'dino.png'),1.0,1.27,.27)
ph=hR@Vector((0,-.031,.075)); mo=Vector((.03,-.150,1.568)); d=(mo-ph).normalized(); br=empty(ph,(0,0,0),H); br.rotation_euler=d.to_track_quat('X','Z').to_euler(); L=(mo-ph).length
box((L/2-.03,0,0),(L+.08,.009,.011),mat('#ff4f7b',.25,.6),.004,par=br); box((L-.004,0,.0),(.03,.011,.011),mat('#ffffff',.3),.003,par=br); box((L-.004,0,.011),(.026,.01,.014),mat('#7fe3ff',.6),.002,par=br)
# она: одна рука на чемодане, другая показывает ключи
kL=Mx((-.29,-.24,1.30),(-.12,-.15,1),(.1,1,.2)); kR=Mx((.33,.0,.985),(.0,-.35,-1),(.25,.2,1)); kR=Mx((.335,.045,.99),(0,-1,-.15),(0,-.1,1))
A,AT,ah=adult('f',(.42,-.35,.03),-.40,((-.085,-.03,-.1),(.10,.0,.22)),(kL,'relax',(-.5,.5,-1)),(kR,'grip',(.6,.9,-.1)),((.04,.06,-.08),(-.28,-.02),'smile',35,.007,-.006))
tip=kL@Vector((0,-.036,.128)); AU=mat('#ffc94d',.18,metal=1); AG=mat('#dfe5ee',.2,metal=1); rg=empty(tip+Vector((0,0,-.024)),(0,0,.3),A); bpy.ops.mesh.primitive_torus_add(major_radius=.024,minor_radius=.0022); fin(bpy.context.object,AU,rg).rotation_euler=(math.pi/2,0,0)
for q,G in ((-.45,AU),(.05,AG),(.5,None)):
    k=empty((math.sin(q)*.024,-.006*q,-math.cos(q)*.024),(0,-q*.6,0),rg)
    if G is None: box((0,0,-.034),(.034,.009,.046),mat('#ff4f8b',.25,.7),.006,par=k); continue
    cyl((0,0,-.012),.014,.004,G,k,rot=(math.pi/2,0,0),bev=.001); box((0,0,-.045),(.006,.004,.045),G,.001,par=k)
    for z in (-.055,-.064): box((.006,0,z),(.009,.004,.004),G,.0008,par=k)
gp=kR@Vector((0,-.032,.092)); cs=empty((gp.x,gp.y-.0,-.0),(0,0,.0),A); PK=mat('#f0457c',.28,.6); hz=gp.z
box((0,.05,.36),(.40,.23,.56),PK,.05,par=cs)
for i in range(6): box((-.145+i*.058,-.063,.36),(.018,.015,.46),PK,.007,par=cs)
box((0,.05,.36),(.41,.014,.568),mat('#3b2230',.5),.006,par=cs)
for s in (-1,1): tube([(s*.085,0,.62),(s*.085,0,hz)],.0075,AG,cs); ball((s*.15,-.02,.035),(.016,.034,.034),mat('#22222a',.4),cs); ball((s*.15,.12,.035),(.016,.034,.034),mat('#22222a',.4),cs)
box((0,0,hz),(.20,.026,.024),mat('#26262e',.4),.01,par=cs)
area((-1.2,-2.6,2.3),(0,-.3,1.3),1.2,38,'#fff0dc'); area((1.9,1.1,2.4),(0,-.3,1.4),.8,45,'#ffd2a0'); area((-1.9,1.0,2.3),(-.3,-.3,1.4),.8,30,'#cfe0ff')
if VIEW=='face': cd=cam((0,-2.45,1.56),(0.02,-.35,1.50),52)
else: cd=cam((0,-3.75,1.30),(0.06,-.35,.96),31)
cd.dof.use_dof=True; cd.dof.focus_distance=2.0 if VIEW=='face' else 3.4; cd.dof.aperture_fstop=1.6
r.resolution_x=W; r.resolution_y=W*9//16; c.samples=SP; r.filepath=os.path.abspath(OUT); sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Punchy'; sc.view_settings.exposure=.4
t=time.time(); bpy.ops.render.render(write_still=True); print('RENDER',time.time()-t)
