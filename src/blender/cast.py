# Все персонажи ролика «Соседка» по одобренному образцу (grown.py). Имена деталей: <N>root/body/head/eyeL/pupL/shutL/browL/m_*/handL(_o,_g)
# Выгрузка: python src/blender/cast.py export [hero,alisa,…] → public/sosedka/3d/<имя>.glb | sheet out.png 1280 16 — все в ряд
import sys,os; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
from lib import *
import bmesh
O=bpy.data.objects
def kill(o):
    for c in list(o.children): kill(c)
    O.remove(o,do_unlink=True)
def mname(o): return o.data.materials[0].name if getattr(o,'data',None) and getattr(o.data,'materials',None) and len(o.data.materials) else ''
def real(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; bpy.ops.object.convert(target='MESH'); return bpy.context.object
def ring(rx,ry,z,m,par,r,n=24,cy=0): return lock([(math.cos(a)*rx,cy+math.sin(a)*ry,z,1) for a in [math.tau*i/n for i in range(n+1)]],m,par,r)
def named(n,par): e=empty((0,0,0),(0,0,0),par); e.name=n; return e
def lids(N,skin,k,f):
    for q in 'LR':
        e=O[N+'eye'+q]; L=real(ball((0,0,0),(.088,.0545,.0965),skin)); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); m=bmesh.new(); m.from_mesh(L.data); bmesh.ops.bisect_plane(m,geom=m.verts[:]+m.edges[:]+m.faces[:],plane_co=(0,0,k),plane_no=(0,0,1),clear_inner=True); m.to_mesh(L.data); m.free(); L.parent=e
        c=math.sqrt(1-(k/.0965)**2); p=[(math.cos(a)*.088*c*1.01,math.sin(a)*.0545*c*1.08,k,1) for a in [math.pi+math.pi*i/12 for i in range(13)]]; lock(p,BL if f else mat('#3a2217',.5),e,.0085 if f else .0055)
def base(N,girl,skin,hair,H,S,eye=None):
    g=person(N,skin,hair,YEL,WHT,girl=girl); bpy.context.view_layer.update()
    for c in list(g.children):
        if c.type!='EMPTY': kill(c)
    for q in 'LR': kill(O[N+'foot'+q])
    hn=O[N+'head']; hn.location=(0,0,H); hn.scale=(S,)*3; h=hn.children[0]
    for c in list(h.children):
        if mname(c) in('#ff7a86','#f4785f') or (c.type!='EMPTY' and mname(c)==hair.name): kill(c)
        elif c.type=='EMPTY' and any(mname(k)=='#ff6fae' for k in c.children): kill(c)
    LP=mat('#a83246',.3,.3) if girl else mat('#7a2a22',.4); o=empty((0,-.29,-.15),(0,0,0),h); o.name=N+'m_sad'; tube([(-.085,.004,-.025),(-.04,-.012,.008),(.04,-.012,.008),(.085,.004,-.025)],.0115,LP,o)
    if eye:
        for q in 'LR':
            for c in O[N+'pup'+q].children:
                if mname(c) in('#3f9c62','#6b3d1f'): c.data.materials.clear(); c.data.materials.append(mat(eye,.2,.8))
    return g,hn,h
def hands(N,g,skin,cuff,s=1,nails=None):
    for q,x,sd in (('L',-.47,1),('R',.47,-1)):
        P=empty((x,-.10,.6),(0,0,0),g); P.name=N+'hand'+q; P.scale=(s,)*3
        for k in (0,1):
            H=hand(P,(0,0,0),(0,0,0),skin,cuff,sd,k); H.name=P.name+('_g' if k else '_o')
            if nails and not k:
                for i in range(4): ball((-.048+i*.032,-.012,.135+(.09-abs(i-1.5)*.012)*.52),(.0105,.010,.017),nails,H)
def beard(h,skin,dark):
    hd=real(next(c for c in h.children if c.type=='MESH' and mname(c)==skin.name and c.dimensions.z>.45)); ca=hd.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); c1,c2=lin(skin.name),lin(dark)
    for i,p in enumerate(hd.data.vertices):
        x,y,z=p.co; k=max(0,min(1,(-.055-z-.30*max(0,-y-.10)+.35*max(0,abs(x)-.17))/.07)) if y<.12 else 0
        if y<-.2 and abs(x)<.115 and -.215<z<-.10: k*=.35
        ca.data[i].color=[a+(b-a)*k for a,b in zip(c1,c2)]
    sm=skin.copy(); sm.name='st_'+skin.name; n=sm.node_tree.nodes; at=n.new('ShaderNodeVertexColor'); at.layer_name='Col'; sm.node_tree.links.new(at.outputs[0],n.get('Principled BSDF').inputs['Base Color']); hd.data.materials.clear(); hd.data.materials.append(sm)
def hair_m(kind,h,H1,H2):
    if kind!='bald': fuse([box((0,.11,.12),(.665,.42,.40),None,.13),box((0,.03,.265),(.655,.56,.16),None,.075)],H1,h,.014,5)
    for s in (-1,1): box((s*.318,-.075,.10),(.035,.13,.24),H1,.016,par=h)
    if kind=='quiff':
        for i in range(5):
            x=-.245+i*.122; y0=-.255+.25*x*x; lock([(x-.03,y0+.06,.262,.5),(x-.01,y0-.045,.322-.15*x*x,1.0),(x+.05,y0-.015,.415-.35*x*x,1.12),(x+.10,y0+.17,.445-.45*x*x,1.0),(x+.12,y0+.36,.385-.4*x*x,.45)],(H1,H2)[i%2],h,.072)
        for i in range(4): x=-.20+i*.13; lock([(x,-.05,.36,.6),(x+.02,.08,.405-.4*x*x,1),(x+.02,.24,.35-.4*x*x,.9),(x+.01,.33,.22,.3)],(H2,H1)[i%2],h,.07)
    elif kind=='slick':
        for i in range(6): x=-.25+i*.1; lock([(x,-.265,.27,.5),(x*1.02,-.18,.352,1),(x*1.02,.05,.385,1),(x*.95,.28,.30,.6)],(H1,H2)[i%2],h,.052)
    elif kind=='curly':
        random.seed(7)
        for i in range(5):
            for j in range(5): x=-.27+i*.135; y=-.24+j*.13; ball((x+random.uniform(-.02,.02),y,.34-.35*x*x+random.uniform(-.01,.03)-(.05 if j==0 else 0)),(.092,.088,.085),(H1,H2)[(i+j)%2],h)
    elif kind=='flop':  # чёлка вниз — грустный парень
        for i in range(6): x=-.26+i*.104; lock([(x*.8,.12,.37,.6),(x*.95,-.12,.375,1),(x*1.02,-.275,.30,1),(x*1.03+.02,-.305,.19+.03*(i%2),.35)],(H1,H2)[i%2],h,.062)
def hair_f(kind,h,H1,H2):
    hh=kind.endswith('h'); kind=kind[:-1] if hh else kind
    if kind in('long','bob'):
        d=.78 if kind=='long' else .46; zc=-.2 if kind=='long' else -.04
        box((0,.1,.13),(.72,.52,.48),H1,.19,par=h,seg=14); box((0,.2,zc),(.68,.28,d),H1,.13,par=h,seg=12)
        for s in (-1,1): L=.8 if kind=='long' else .52; box((s*.335,-.05,.23-L/2),(.12,.34,L),H1,.058,rot=(0,s*-.05,0),par=h,seg=12); box((s*.318,-.215,.2-L*.375),(.085,.1,L*.75),H1,.042,rot=(0,s*-.04,0),par=h,seg=10)
    else:
        fuse([box((0,.1,.13),(.70,.5,.46),None,.17),box((0,.06,.25),(.68,.56,.18),None,.08)],H1,h,.014,5)
        if kind=='bun' and not hh: ball((0,.16,.47),(.17,.17,.14),H1,h); ring(.12,.12,.375,H2,h,.03,16,.15)
        if kind=='pony': lock([(0,.33,.22,.5),(0,.46,.25,1),(0,.5,-.02,1.1),(.02,.46,-.3,.3)],H1,h,.10); ball((0,.34,.23),(.07,.05,.07),H2,h)
        for s in (-1,1): lock([(s*.2,-.24,.22,.6),(s*.31,-.23,.08,.9),(s*.335,-.2,-.08,.3)],H1,h,.045)
    if hh: return
    box((-.13,-.225,.262),(.46,.2,.17),H1,.08,rot=(-.12,.2,.05),par=h,seg=12); box((.17,-.225,.268),(.36,.2,.16),H1,.075,rot=(-.12,-.26,-.05),par=h,seg=12)
def man(N,skin='#e9a679',hair=('#3a2216','#4b2d1d'),style='quiff',tee='#f7f7f4',jack=None,pants='#39465f',cuff=None,stub='#b98262',watch=False,eye=None,tie=None,stache=None,wide=1,fur=False,glasses=False):
    SKN=mat(skin,.5,.08); g,hn,h=base(N,False,SKN,mat('#3a2216',.5,.12),1.05,.90,eye); T=mat(tee,.75,fuzz=110)
    PB=[(r*wide,z) for r,z in ((.255,.0),(.27,.03),(.285,.2),(.30,.42),(.325,.62),(.352,.80),(.338,.91),(.26,1.0),(.12,1.05))]
    rad=lambda z:next(a+(b-a)*(z-z0)/(z1-z0) for (a,z0),(b,z1) in zip(PB,PB[1:]) if z0<=z<=z1)
    lathe(PB,T,g); lathe([(r+.006,z) for r,z in PB if z<.3]+[(rad(.34)+.007,.34),(rad(.35)-.01,.352)],mat(pants,.8,fuzz=150),g); ring(.145,.12,1.035,T,g,.022,20)
    def jacket(m,edge,par,th=.026,add=0,btn=True,fz=0):
        v=[];f=[];U=56; zs=[.27,.30,.42,.55,.68,.80,.88,.94,.99,1.02]
        for z in zs:
            op=.50+.10*(z-.27)-(.0 if z<.9 else (z-.9)*1.0)-(.22 if fz else 0); off=(.030 if z<.98 else .024)+add
            for i in range(U+1): a=-math.pi/2+op+(math.tau-2*op)*i/U; r0=rad(z)+off; v.append((r0*math.cos(a),r0*.8*math.sin(a),z))
        for j in range(len(zs)-1):
            for i in range(U): q=j*(U+1)+i; f.append((q,q+1,q+U+2,q+U+1))
        me=bpy.data.meshes.new('j'); me.from_pydata(v,[],f); o=O.new('j',me); sc.collection.objects.link(o); d=o.modifiers.new('d','SOLIDIFY'); d.thickness=th; d.offset=0; b=o.modifiers.new('b','SUBSURF'); b.levels=1; b.render_levels=2; fin(o,m,par)
        for s in (0,U): lock([(*v[j*(U+1)+s],1) for j in range(len(zs))],edge,par,.017 if not fz else .05)
        lock([(*v[i],1) for i in range(U+1)],edge,par,.016 if not fz else .05)
        for s in (-1,1): lock([(s*.19,.075,1.045,.8),(s*.205,-.03,1.03,1.1),(s*.165,-.150,1.0,1.2),(s*.135,-.235,.935,1.0),(s*.185,-.262,.90,.5)],edge,par,.034 if not fz else .085)
        if btn:
            for i in range(4): z=.40+i*.135; a=-math.pi/2+.50+.10*(z-.27)+.055; r0=rad(z)+.046; ball((r0*math.cos(a),r0*.8*math.sin(a),z),(.013,.008,.013),mat('#f1e6d0',.3,.5),par)
    if jack:
        J=named(N+'jacket',g); jacket(mat(jack[0],.8,fuzz=120),mat(jack[1],.8,fuzz=120),J)
    if fur:
        F=named(N+'fur',g); FM=mat('#7a4a2e',.95,fuzz=60); FE=mat('#94603d',.95,fuzz=60); jacket(FM,FE,F,.07,.055,False,1)
        random.seed(3)
        tufts([((rad(z)+.115)*math.cos(a),(rad(z)+.115)*.8*math.sin(a),z) for z,a in [(random.uniform(.3,.97),random.uniform(-math.pi/2+.45,1.5*math.pi-.45)) for i in range(480)]],F)
    if tie: lock([(0,-.235,1.0,.8),(0,-.29,.92,.55),(0,-.31,.7,1),(0,-.30,.5,1.35),(0,-.285,.44,.2)],mat(tie,.4,.2),g,.035)
    if stub: beard(h,SKN,stub)
    H1,H2=mat(hair[0],.5,.12),mat(hair[1],.5,.12); hair_m(style,h,H1,H2); lids(N,SKN,.056,False)
    for q in 'LR':
        b=O[N+'brow'+q]; b.location.z=.178; b.scale=(1.05,1,1.15)
        for c in b.children: c.data.materials.clear(); c.data.materials.append(H1)
    if stache:
        for s in (-1,1): lock([(0,-.31,-.098,1),(s*.06,-.312,-.105,1.1),(s*.125,-.29,-.075,.2)],mat(stache,.6),h,.024)
    if glasses: specs(h)
    hands(N,g,SKN,mat(cuff or (jack[0] if jack else tee),.81,fuzz=120))
    if watch:
        for H in O[N+'handL'].children: ring(.068,.052,-.052,mat('#2a2a30',.4,.3),H,.012,20); cyl((0,-.058,-.052),.034,.018,mat('#dfe5ee',.2,metal=1),H,rot=(math.pi/2,0,0),bev=.004); cyl((0,-.069,-.052),.027,.004,mat('#1c2433',.1,.9),H,rot=(math.pi/2,0,0),bev=0)
    return O[N+'root']
def specs(h):
    M=mat('#7a3550',.25,.6)
    for s in (-1,1): bpy.ops.mesh.primitive_torus_add(major_radius=.105,minor_radius=.0105); o=fin(bpy.context.object,M,h); o.location=(s*.137,-.335,.04); o.rotation_euler=(math.pi/2,0,0); tube([(s*.24,-.325,.05),(s*.32,-.22,.05),(s*.335,.0,.03)],.0085,M,h)
    tube([(-.035,-.34,.05),(0,-.35,.062),(.035,-.34,.05)],.0095,M,h)
def woman(N,skin='#ffd0b0',hair=('#c2481a','#ffd23f'),style='long',top='#ffcb1f',low='#3566ad',lip='#d2304f',eye=None,cuff=None,wide=None,brow='#6a2410',lash=True,pearls=False,cardi=None,glasses=False,gold=True):
    SKN=mat(skin,.5,.08); H=1.02 if not wide else .98; g,hn,h=base(N,True,SKN,mat('#c2481a',.48,.15),H,.86,eye); TP=mat(top,.8); JN=mat(low,.8,fuzz=150)
    if not wide:
        B0=[(.0,.200,.165,.170),(.02,.215,.178,.182),(.15,.232,.186,.200),(.30,.268,.196,.236),(.42,.280,.196,.250),(.52,.258,.182,.222),(.62,.208,.158,.166),(.70,.200,.156,.158),(.80,.226,.172,.172),(.90,.246,.176,.178),(.965,.226,.150,.160),(1.01,.150,.110,.116),(1.035,.10,.085,.085)]
        fuse([loft([(z,w,a,b,0,.95) for z,w,a,b in B0 if z<=.52]+[(.545,.24,.170,.205,0,.95)])]+[B((s*.105,.150,.40),(.125,.108,.120)) for s in (-1,1)],JN,g,.012,8)
        fuse([loft([(z,w+.007,a+.007,b+.007,0,.95) for z,w,a,b in [(.50,.266,.188,.232)]+[q for q in B0 if q[0]>=.52]])]+[B((s*.090,-.112,.835),(.106,.088,.104)) for s in (-1,1)],TP,g,.011,16)
        lock([(math.cos(a)*.262,(.186 if math.sin(a)<0 else .226)*math.sin(a),.512,1) for a in [math.tau*i/32 for i in range(33)]],TP,g,.016); ring(.108,.092,1.02,TP,g,.032,20)
    else:  # полная фигура: юбка до пола, кофта
        S0=[(.0,.35,.29,.30),(.03,.365,.30,.31),(.2,.36,.29,.30),(.42,.355,.285,.29),(.5,.34,.275,.28)]; T0=[(.44,.365,.295,.30),(.58,.365,.30,.29),(.72,.36,.295,.27),(.84,.33,.25,.24),(.93,.26,.18,.19),(.98,.15,.12,.125),(1.0,.10,.09,.09)]
        fuse([loft([(z,w,a,b,0,.95) for z,w,a,b in S0])],JN,g,.013,6); fuse([loft([(z,w,a,b,0,.95) for z,w,a,b in T0])],TP,g,.013,8); ring(.105,.09,.985,TP,g,.03,20)
        random.seed(5)
        for i in range(46):
            z=random.uniform(.05,.40); a=random.uniform(0,math.tau); ball((math.cos(a)*.362,(.292 if math.sin(a)<0 else .302)*math.sin(a),z),(.022,.022,.022),mat(random.choice(('#ffd9e6','#ffe28a')),.7),g)
        if cardi:
            for i in range(4): ball((0,-.312+(abs(i-1.2)*.012),.52+i*.1),(.017,.012,.017),mat('#fff1d6',.3,.5),g)
    if pearls:
        for i in range(17): a=math.pi+math.pi*i/16; ball((math.cos(a)*.135,-.03+math.sin(a)*.145,1.0-.055*math.sin((a-math.pi))),.0165,mat('#fff6ea',.15,.9),g)
    H1,H2=mat(hair[0],.48,.15),mat(hair[1],.4,.3); hair_f(style,h,H1,H2)
    RL=mat(lip,.22,.5)
    for m in ('smile','smirk','flat','o','sad'):
        for c in O[N+'m_'+m].children:
            if mname(c)=='#a83246': c.data.materials.clear(); c.data.materials.append(RL); c.data.bevel_depth=.0145
    for q in 'LR':
        for c in O[N+'brow'+q].children: c.data.materials.clear(); c.data.materials.append(mat(brow,.5))
        O[N+'brow'+q].location.z=.190
    lids(N,SKN,.058,lash)
    if gold:
        for s in (-1,1): bpy.ops.mesh.primitive_torus_add(major_radius=.040,minor_radius=.0065); o=fin(bpy.context.object,mat('#ffc94d',.18,metal=1),h); o.location=(s*.300,-.262,-.165); o.rotation_euler=(math.pi/2,0,s*.5)
    if glasses: specs(h)
    hands(N,g,SKN,mat(cuff or top,.81),.9,RL if gold else None); return O[N+'root']
CAST={
 'hero':lambda N:man(N,jack=('#2f5fa8','#294f8d'),cuff='#2f5fa9',watch=True,fur=True),
 'alisa':lambda N:woman(N),
 'agent':lambda N:man(N,skin='#f2bd97',hair=('#20202a','#2e2e3a'),style='slick',tee='#e8f0ff',jack=('#5b3f86','#4a3270'),pants='#33283f',stub=None,tie='#ffb02e',stache='#20202a',wide=1.1),
 'baba':lambda N:woman(N,skin='#f7c9ac',hair=('#d9d6e2','#ff6f91'),style='bun',top='#8a4fb0',low='#c23a64',lip='#c8586a',eye='#4a86c8',wide=True,brow='#a9a4b8',lash=False,cardi=True,glasses=True,gold=False),
 'mama':lambda N:woman(N,hair=('#8a3214','#ffd23f'),style='bob',top='#2f9e8a',low='#40324f',lip='#b8283f',pearls=True),
 'sad':lambda N:man(N,skin='#f3c19c',hair=('#a8652c','#bd7a3c'),style='flop',tee='#4c9c72',jack=None,pants='#4b4038',stub=None,eye='#4a7fa8')}
# ---- «Метель»: зимняя одежда и новые люди
def hat(N,h,c,c2,pom=True):
    q=empty((0,0,0),(-.10,0,0),h); q.name=N+'hat'; M=mat(c,.95,fuzz=55); M2=mat(c2,.95,fuzz=55)
    fuse([box((0,.05,.325),(.77,.72,.26),None,.125),B((0,.06,.44),(.26,.25,.10))],M,q,.014,8); fuse([box((0,.05,.235),(.815,.765,.125),None,.055)],M2,q,.012,4)
    if pom: ball((0,.06,.60),(.105,.105,.10),M2,q)
def ushanka(N,h):
    # кожаный верх + гладкий светлый мех: отворот спереди, короткие уши по бокам, тёмные завязки
    q=empty((0,0,0),(-.08,0,0),h); q.name=N+'hat'; M=mat('#5b3a2a',.75,fuzz=40); F=mat('#c9a57c',.95,fuzz=90); D=mat('#3a2519',.8)
    fuse([box((0,.05,.42),(.80,.74,.30),None,.14),B((0,.05,.56),(.30,.28,.10))],M,q,.016,8)
    fuse([box((0,.05,.30),(.87,.81,.13),None,.06),box((0,-.375,.385),(.62,.11,.27),None,.055)],F,q,.014,6)
    for s_ in (-1,1): fuse([box((s_*.425,.05,.13),(.115,.36,.42),None,.055)],F,q,.014,6); ball((s_*.43,.05,-.12),(.03,.03,.06),D,q)
    ball((0,-.44,.40),(.05,.02,.05),mat('#ffc94d',.2,metal=1),q)
def scarf(N,g,c,z=1.0,r=.17,tail=True):
    q=empty((0,0,0),(0,0,0),g); q.name=N+'scarf'; M=mat(c,.95,fuzz=60); ring(r+.03,r*.95,z,M,q,.066,26); ring(r+.055,r+.01,z-.05,M,q,.055,26)
    if tail: lock([(.10,-r-.07,z-.02,1),(.13,-r-.125,z-.16,1.1),(.12,-r-.13,z-.36,1.2),(.12,-r-.12,z-.42,1.0)],M,q,.05)
def winter(kind,N,hatc,sc_,**k):
    k.setdefault('style','bald' if kind=='m' else 'longh'); R=(man if kind=='m' else woman)(N,**k); h=O[N+'head'].children[0]; hat(N,h,*hatc); scarf(N,O[N+'body'],sc_,1.0 if kind=='m' else .985,.17 if kind=='m' else .13); return R
def mih(N):
    R=man(N,skin='#e8a07c',hair=('#8f8a90','#a8a4aa'),style='bald',tee='#8a5a3a',jack=('#4a7a4f','#3b6541'),pants='#3a3f4c',stub=None,eye='#4a86c8',wide=1.16); h=O[N+'head'].children[0]; ushanka(N,h); S=mat('#a39ea6',.7)
    for s_ in (-1,1): lock([(0,-.33,-.085,1.1),(s_*.08,-.345,-.095,1.5),(s_*.17,-.315,-.10,1.25),(s_*.235,-.28,-.045,.3)],S,h,.034); [setattr(c.data,'bevel_depth',.03) for c in O[N+'brow'+('L' if s_<0 else 'R')].children]
    return R
def zina(N):
    R=woman(N,skin='#f7c9ac',hair=('#b9a8b4','#ff6f91'),style='bunh',top='#2f8f9e',low='#5a3f78',lip='#c8586a',eye='#6b4a2f',wide=True,brow='#8f8492',lash=False,cardi=True,gold=False); h=O[N+'head'].children[0]; q=empty((0,0,0),(0,0,0),h); q.name=N+'specs'; specs(q)
    k=empty((0,0,0),(0,0,0),h); k.name=N+'hat'; M=mat('#e2445c',.9,fuzz=60); fuse([box((0,.10,.16),(.80,.62,.60),None,.2),B((0,.2,.46),(.2,.2,.13)),box((0,.12,-.16),(.72,.50,.36),None,.12)],M,k,.016,6)
    for s_ in (-1,1): lock([(s_*.38,-.06,.12,.8),(s_*.365,-.16,-.12,1),(s_*.22,-.23,-.30,1),(0,-.27,-.335,.9)],M,k,.05)
    lock([(0,-.28,-.33,1),(.05,-.33,-.42,1.2),(.08,-.32,-.50,.4)],M,k,.04); lock([(0,-.28,-.33,1),(-.05,-.33,-.41,1.2),(-.09,-.32,-.48,.4)],M,k,.04)
    random.seed(4)
    for i in range(26): a=random.uniform(0,math.pi); z=random.uniform(-.05,.42); ball((math.cos(a)*.405,.10+math.sin(a)*.315,z),(.022,.022,.022),mat('#fff3df',.7),k)
    return R
CAST.update({'herow':lambda N:winter('m',N,('#26324f','#ffffff'),'#35c4b0',jack=('#f07a2a','#d9651c'),cuff='#f07b2a',pants='#2f3a52',watch=True),
 'alisaw':lambda N:winter('w',N,('#ff7fa6','#ffffff'),'#ffd0df',top='#f3f1fa'),
 'mih':mih,'zina':zina,
 'ma':lambda N:winter('m',N,('#ffd23f','#ff8a4c'),'#ff8a4c',skin='#c98a5e',hair=('#191318','#2a2028'),style='bald',tee='#ffb02e',jack=('#2f7d5a','#25664a')),
 'mb':lambda N:winter('m',N,('#5a4fb0','#ffd23f'),'#ffd23f',skin='#f5cba8',hair=('#d9a441','#e8bb5c'),style='bald',tee='#5aa9f0',stub=None,jack=('#3f7fd6','#3269b8'),glasses=True),
 'fa':lambda N:winter('w',N,('#ffffff','#7a5cd6'),'#7a5cd6',hair=('#3a2216','#ffffff'),style='longh',top='#e2445c',low='#33283f'),
 'fb':lambda N:winter('w',N,('#4fd0b4','#ffffff'),'#ffffff',skin='#a06a48',hair=('#1c1210','#ffd23f'),style='longh',top='#ffb02e',low='#3a4a6a',brow='#1c1210')})
NPRE={'hero':'h_','alisa':'a_','sad':'s_','agent':'g_','herow':'hw_','alisaw':'aw_','mih':'k_','zina':'z_','ma':'ma_','mb':'mb_','fa':'fa_','fb':'fb_'}; WNEW=('herow','alisaw','mih','zina','ma','mb','fa','fb')
PAIRS=[(dict(skin='#c98a5e',hair=('#191318','#2a2028'),style='curly',tee='#ffb02e',jack=('#2f7d5a','#25664a')),dict(skin='#e2a87e',hair=('#2a1712','#ff6f91'),style='pony',top='#ff6f91')),
 (dict(skin='#f5cba8',hair=('#d9a441','#e8bb5c'),style='flop',tee='#5aa9f0',stub=None),dict(hair=('#3a2216','#ffffff'),style='bob',top='#ffffff',low='#c23a64')),
 (dict(skin='#e9a679',hair=('#20202a','#2e2e3a'),style='slick',tee='#f7f7f4',jack=('#8a2f3f','#6f2433'),glasses=True),dict(hair=('#e6b94a','#ff6f91'),style='longh',top='#7a5cd6')),
 (dict(skin='#8a5a3c',hair=('#140f10','#241a1a'),style='curly',tee='#ff6f5c',stub=None),dict(skin='#a06a48',hair=('#1c1210','#ffd23f'),style='bunh',top='#ffd23f',low='#2f7d5a',brow='#1c1210')),
 (dict(skin='#f2bd97',hair=('#b5481e','#c95c2c'),style='quiff',tee='#dfe4ee',jack=('#4a4f5c','#3b3f4a')),dict(hair=('#6b4a8f','#ffffff'),style='bob',top='#4fd0b4',brow='#4a3270'))]
def pose(N,mouth='smile',gaze=(0,0),grip=(),shut=False):
    for m in ('smile','smirk','flat','o','open','sad'):
        for c in O[N+'m_'+m].children: c.hide_render=m!=mouth
    for q in 'LR':
        for c in O[N+'shut'+q].children: c.hide_render=not shut
        def hid(o):
            o.hide_render=shut
            for c in o.children: hid(c)
        hid(O[N+'eye'+q]); O[N+'pup'+q].location=(gaze[0]*.03,0,gaze[1]*.03)
        for k in 'og':
            def vis(o,v):
                o.hide_render=v
                for c in o.children: vis(c,v)
            vis(O[N+'hand'+q+'_'+k],(k=='g')!=(q in grip))
if __name__=='__main__' and sys.argv[1]=='export':
    for n in (sys.argv[2].split(',') if len(sys.argv)>2 else CAST):
        R=CAST[n](NPRE.get(n,n[0]+'_')); p='public/'+('metel' if n in WNEW else 'sosedka')+'/3d/'+n+'.glb'; glb(R,p); print(n,os.path.getsize(p)//1024,'КБ'); 
if __name__=='__main__' and sys.argv[1]=='sheet':
    for i,(n,f) in enumerate(CAST.items()): f('p%d_'%i).location=(-2.5+i,0,0); pose('p%d_'%i,('smile','smirk','open','smile','flat','sad')[i],grip='R')
    O['p0_fur'].hide_render=True
    for c in O['p0_fur'].children: c.hide_render=True
    box((0,0,-.05),(20,20,.1),mat('#e8dcff',.8),0); box((0,3,2),(20,.1,8),mat('#c3b5ff',.8),0)
    area((-2,-3,3),(0,0,.8),2,260,'#fff0dc'); area((3,-2,2.5),(0,0,.8),1.5,120,'#ffd2a0'); w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.6,.65,.9,1); w.node_tree.nodes['Background'].inputs[1].default_value=.4
    c=bpy.data.cameras.new('c'); co=O.new('c',c); sc.collection.objects.link(co); co.location=(0,-6.4,1.5); co.rotation_euler=(Vector((0,0,.82))-Vector((0,-6.4,1.5))).to_track_quat('-Z','Y').to_euler(); c.lens=37; sc.camera=co
    r=sc.render; r.engine='CYCLES'; sc.cycles.samples=int(sys.argv[4]); sc.cycles.use_denoising=True; r.resolution_x=int(sys.argv[3]); r.resolution_y=r.resolution_x*42//100; r.filepath=os.path.abspath(sys.argv[2]); sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Punchy'; bpy.ops.render.render(write_still=True)

if __name__=='__main__' and sys.argv[1]=='msheet':
    for i,n in enumerate(WNEW): CAST[n]('p%d_'%i).location=(-3.5+i,0,0); pose('p%d_'%i,('smile','smile','open','smirk','flat','o','smile','smile')[i])
    box((0,0,-.05),(20,20,.1),mat('#e8dcff',.8),0); box((0,3,2),(20,.1,8),mat('#a3c5ff',.8),0)
    area((-2,-3,3),(0,0,.8),2,260,'#fff0dc'); area((3,-2,2.5),(0,0,.8),1.5,120,'#ffd2a0'); w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.6,.65,.9,1); w.node_tree.nodes['Background'].inputs[1].default_value=.4
    c=bpy.data.cameras.new('c'); co=O.new('c',c); sc.collection.objects.link(co); co.location=(0,-7.6,1.5); co.rotation_euler=(Vector((0,0,.9))-Vector((0,-7.6,1.5))).to_track_quat('-Z','Y').to_euler(); c.lens=33; sc.camera=co
    r=sc.render; r.engine='CYCLES'; sc.cycles.samples=16; sc.cycles.use_denoising=True; r.resolution_x=1600; r.resolution_y=480; r.filepath=os.path.abspath(sys.argv[2]); sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Punchy'; bpy.ops.render.render(write_still=True)
