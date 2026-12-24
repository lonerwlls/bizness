# Предметы «Метели»: python src/blender/metel_props.py [sheet out.png] → public/metel/3d/props.glb (узлы p_<имя>)
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
ALL=[]; O=bpy.data.objects
def P(n): e=empty(); e.name='p_'+n; ALL.append(e); return e
W=mat('#ffffff',.2,.6); GO=mat('#ffc94d',.18,metal=1); ST=mat('#dfe5ee',.2,metal=1); DK=mat('#26262e',.4); WD=mat('#c98545',.45,.3); WD2=mat('#a9673a',.5,.3); PP=mat('#fffdf4',.8); SN=mat('#f6f9ff',.8); IR=mat('#3b3f4d',.35,.4); PC=mat('#f0b35c',.6,.2); PC2=mat('#c97a30',.6,.2)
X90=(math.pi/2,0,0); Y90=(0,math.pi/2,0)
def grid(U,V,fn,ms,mi,p,th=0,n='g'):
    v=[fn(i/U,j/V) for j in range(V+1) for i in range(U+1)]; f=[(j*(U+1)+i,j*(U+1)+i+1,(j+1)*(U+1)+i+1,(j+1)*(U+1)+i) for j in range(V) for i in range(U)]
    me=bpy.data.meshes.new(n); me.from_pydata(v,[],f); o=O.new(n,me); sc.collection.objects.link(o); o.parent=p
    for m in ms: me.materials.append(m)
    for k,q in enumerate(me.polygons): q.material_index=mi(k%U,k//U); q.use_smooth=True
    if th: d=o.modifiers.new('d','SOLIDIFY'); d.thickness=th; d.offset=-1
    return o
# подушка в стене: стоит на длинном боку; центр — середина низа
for k,c in enumerate(('#ffffff','#ffd98a','#ffb3c7','#a9dcff','#c9f0d8','#e0ccff')):
    p=P('pil%d'%k); o=ball((0,0,.17),(.27,.115,.18),mat(c,.95,fuzz=70),p); o.modifiers.new('s','SUBSURF'); 
    for v in o.data.vertices: x,y,z=v.co; q=max(abs(x),abs(z)); s_=(abs(x)**4+abs(z)**4)**.25; r=math.hypot(x,z); 
    for v in o.data.vertices:
        x,y,z=v.co; r=math.hypot(x,z); s_=(abs(x)**5+abs(z)**5)**.2
        if s_>1e-4: v.co=(x*r/s_*1.02,y*(1-.25*(max(abs(x),abs(z)))**6),z*r/s_*1.02)
    for a in (-1,1):
        for b in (-1,1): ball((a*.265,0,.17+b*.175),(.018,.018,.018),mat(c,.95,fuzz=70),p)
# лоскутное одеяло на двоих: x — поперёк кровати, y — вдоль (к голове +), два холма
p=P('quilt'); CL=[mat(c,.95) for c in ('#e2584a','#ffd98a','#4fb3a0','#5a8fe0','#ff9fb6','#fff0dc')]
def qf(u,v):
    x=(u-.5)*2.14; y=(v-.5)*1.36; e=min(1,(1.07-abs(x))/.10); e=max(0,e); f=min(1,v/.075); m=max(math.exp(-((x-.54)/.43)**8),math.exp(-((x+.54)/.43)**8)); h=.06+.45*m*(.88+.12*v); z=h*min(1,e*1.9)*(.02+.98*f**.5)
    if e<.5: z-=(.5-e)*.38
    return (x,y,z+.010*math.sin(x*15+y*7)+.008*math.sin(y*17-x*4)*(m>.2))
grid(70,46,qf,CL,lambda i,j:((i//7)*2+(j//7)*3+(i//7)*(j//7))%5 if j<42 else 5,p,.035)
# на полу: одеяло на плечах двоих (сидят спиной к зрителю или лицом)
p=P('shawl')
def sf(u,v):
    a=math.pi*(u*1.36-.18); x=math.cos(a)*.88; y=math.sin(a)*.40; z=.80-.78*v; k=1-.10*(1-v)**2+.06*v; sag=.10*math.sin(u*math.pi)**2*(1-v)*0; mid=.05*math.exp(-(x/.16)**2)*(1-v)
    return (x*k+.012*math.sin(v*14+u*20),y*k-mid,z-sag-mid*1.3+.0)
grid(60,26,sf,CL,lambda i,j:((i//6)*2+(j//6)*3)%5 if j>2 else 5,p,.045)
# кухня
def mug(n,c,cocoa=True):
    p=P(n); lathe([(.040,0),(.046,.008),(.049,.10),(.046,.105),(.042,.10),(.040,.02)],mat(c,.15,.8),p,1); cyl((0,0,.088),.0425,.006,mat('#8a4a26',.2,.6),p,bev=0); tube([(.046,0,.084),(.088,0,.078),(.086,0,.03),(.045,0,.022)],.0085,mat(c,.15,.8),p)
    for i in range(5): a=i*1.3; ball((math.cos(a)*.022,math.sin(a)*.022,.094),(.010,.010,.007),W,p)
mug('mug','#e2445c')
p=P('pan'); lathe([(.15,0),(.165,.008),(.185,.045),(.178,.047),(.158,.014),(.02,.010)],IR,p,1); tube([(0,-.18,.035),(0,-.30,.05),(0,-.46,.06)],.016,WD2,p)
p=P('pancake'); lathe([(.10,0),(.142,.004),(.150,.011),(.142,.018),(.10,.020),(.01,.020)],PC,p,1)
for i in range(9): a=i*2.4; r=.03*math.sqrt(i)+.02; cyl((math.cos(a)*r,math.sin(a)*r,.0205),.018+.006*(i%3),.002,PC2,p,bev=0)
p=P('stain'); 
for i in range(7): a=i*.9; r=.05 if i else 0; ball((math.cos(a)*r,math.sin(a)*r,0),(.085,.085,.006),mat('#b9753f',.8),p)
p=P('pot'); lathe([(.12,0),(.135,.012),(.14,.16),(.145,.165),(.13,.165),(.125,.02)],mat('#4fb3a0',.2,.7),p,1); cyl((0,0,.145),.128,.01,mat('#ffe6ae',.5),p,bev=0); [tube([(s*.14,-.03,.13),(s*.18,0,.13),(s*.14,.03,.13)],.010,DK,p) for s in (-1,1)]
def pasta(p,z,r):
    random.seed(3); M=mat('#ffe09a',.45,.3)
    for i in range(16): a=i*2.4; q=r*math.sqrt(i/16); e=empty((math.cos(a)*q,math.sin(a)*q,z+.006*(i%4)+.018*(1-q/r)),(random.uniform(-.4,.4),1.4+random.uniform(-.3,.3),random.uniform(0,3)),p); tube([(-.0,-.012,-.030),(.008,.0,0),(0,-.012,.030)],.0095,M,e)
p=P('bowl'); lathe([(.045,0),(.05,.006),(.095,.045),(.105,.062),(.098,.062),(.085,.045),(.02,.012)],mat('#fff3df',.2,.7),p,1); pasta(p,.05,.08); ball((0,-.005,.088),(.045,.04,.018),mat('#c9243f',.12,.9),p); ball((.03,-.03,.076),(.025,.022,.014),mat('#c9243f',.12,.9),p)
p=P('jam'); cyl((0,0,.06),.048,.12,mat('#c9243f',.12,.9),p,bev=.012); cyl((0,0,.128),.050,.026,mat('#ffe28a',.5),p,bev=.004); box((0,-.047,.058),(.055,.006,.05),PP,.002,par=p)
p=P('cocoa'); box((0,0,.08),(.13,.09,.16),mat('#8a4a26',.4,.3),.012,par=p); cyl((0,0,.165),.05,.02,GO,p,bev=.004); box((0,-.046,.08),(.10,.004,.07),mat('#ffd98a',.5),.002,par=p)
p=P('ladle'); tube([(0,0,-.08),(0,0,.12)],.008,ST,p); ball((0,-.02,.14),(.03,.03,.02),ST,p)
# спички
p=P('mbox'); box((0,0,0),(.085,.055,.028),mat('#3f7fd6',.6),.003,par=p); box((0,-.0285,0),(.080,.002,.020),mat('#6a3f28',.9),0,par=p); box((0,0,.0145),(.05,.03,.001),mat('#ffd23f',.6),0,par=p)
p=P('match'); box((0,0,.05),(.006,.006,.12),mat('#f1d9a8',.7),0,par=p); ball((0,0,.112),(.0075,.0075,.011),mat('#e2283f',.5),p)
p=P('log'); cyl((0,0,0),.055,.42,mat('#a9673a',.85),p,rot=Y90,bev=.004); [cyl((s*.211,0,0),.046,.004,mat('#f1c98f',.8),p,rot=Y90,bev=0) for s in (-1,1)]
# рация: корпус на стене (спина в y=0), кнопка, решётка; огонёк рисуем живьём
p=P('radio'); GR_=mat('#5f7f5a',.4,.4); box((0,-.07,0),(.40,.14,.28),GR_,.03,par=p); box((-.09,-.142,.01),(.17,.01,.18),mat('#2f3f33',.6),.01,par=p)
for i in range(5): box((-.09,-.149,-.055+i*.032),(.15,.006,.010),mat('#8fae88',.4,.4),.002,par=p)
cyl((.10,-.15,.055),.034,.02,mat('#fff3df',.3,.5),p,rot=X90); box((.10,-.163,.07),(.006,.004,.022),mat('#e2283f',.4),0,par=p); cyl((.10,-.146,-.045),.022,.014,DK,p,rot=X90); cyl((.155,-.146,-.045),.016,.012,mat('#ffd23f',.3,.5),p,rot=X90); tube([(.16,-.06,.13),(.16,-.06,.40)],.007,ST,p); ball((.16,-.06,.41),.014,mat('#e2283f',.3,.5),p); box((-.225,-.06,.05),(.05,.06,.02),DK,.006,par=p)
p=P('hset'); box((0,0,0),(.062,.05,.17),DK,.022,par=p); box((0,-.026,.035),(.044,.006,.055),mat('#6b7488',.4),.004,par=p); [box((0,-.030,.02+i*.014),(.034,.003,.005),DK,0,par=p) for i in range(3)]; box((.034,0,.0),(.014,.03,.055),mat('#e2445c',.3,.5),.005,par=p)
# снеговик: два шара, угольки, морковка, ветки-руки, ведро
p=P('snowman'); ball((0,0,.26),(.33,.31,.29),SN,p); ball((.03,0,.70),(.245,.235,.235),SN,p,rot=(0,.12,0))
for s in (-1,1): ball((.03+s*.085,-.212,.755),(.026,.018,.030),DK,p)
cyl((.04,-.30,.69),.034,.20,mat('#ff8a2e',.6),p,rot=(math.pi/2+.1,0,.12),r2=.004,bev=0)
for i in range(6): a=-.9+i*.36; ball((.035+math.sin(a)*.105,-.222+.02*abs(a),.635-.045*math.cos(a)+.03),(.011,.010,.011),DK,p)
for s in (-1,1): tube([(s*.28,0,.38),(s*.44,-.02,.50),(s*.54,-.04,.62)],.014,WD2,p); tube([(s*.46,-.02,.52),(s*.55,-.03,.50)],.009,WD2,p)
for i in range(2): ball((0,-.305,.32-i*.12),(.022,.016,.022),DK,p)
cyl((.05,0,.985),.17,.20,mat('#5aa9f0',.3,.6),p,rot=(0,.14,0),r2=.12)
p=P('sscarf'); M=mat('#35c4b0',.95,fuzz=60)
for z,r in ((.505,.225),(.465,.235)): tube([(math.cos(a)*r,math.sin(a)*r*.96,z) for a in [math.tau*i/20 for i in range(21)]],.045,M,p)
tube([(.12,-.21,.49),(.16,-.29,.38),(.15,-.33,.22)],.045,M,p)
# тетрадь
def book(n,op):
    p=P(n); C=mat('#8a2f3f',.6,.2)
    if not op: box((0,0,0),(.24,.05,.32),C,.008,par=p); box((.008,0,0),(.235,.038,.305),PP,.002,par=p); box((0,-.026,.05),(.15,.004,.09),mat('#ffe28a',.6),.002,par=p); box((-.095,-.0265,0),(.02,.004,.32),GO,0,par=p)
    else:
        for s in (-1,1): e=empty((0,0,0),(0,0,s*.16),p); box((s*.125,.012,0),(.25,.012,.33),C,.004,par=e); box((s*.120,-.008,0),(.235,.026,.31),PP,.006,par=e)
book('book',0); book('bookopen',1)
p=P('shovel'); cyl((0,0,.0),.017,1.0,WD,p); tube([(-.06,0,.53),(0,0,.50),(.06,0,.53)],.012,DK,p); cyl((0,0,.555),.014,.14,DK,p,rot=Y90); box((0,-.01,-.62),(.27,.03,.32),mat('#e2584a',.3,.5),.03,rot=(.12,0,0),par=p)
p=P('thermos'); cyl((0,0,.0),.055,.24,mat('#3f7fd6',.3,.6),p,bev=.012); cyl((0,0,.15),.046,.07,ST,p,bev=.008); box((0,-.054,0),(.06,.006,.10),mat('#ffd23f',.5),.003,par=p)
p=P('pad'); box((0,0,.05),(.15,.016,.20),mat('#7a5cd6',.5,.3),.006,par=p); box((0,-.010,.05),(.138,.006,.188),PP,.002,par=p); [box((0,-.0135,.115-i*.02),(.11,.001,.004),mat('#5a6a9a',.8),0,par=p) for i in range(7)]; [cyl((-.055+i*.022,-.006,.152),.005,.03,ST,p,bev=0) for i in range(6)]
p=P('lantern'); cyl((0,0,.02),.085,.04,mat('#e2584a',.3,.5),p); cyl((0,0,.13),.060,.17,mat('#ffe9a8',.2,.6,emit=1.6),p,bev=.02); cyl((0,0,.235),.075,.045,mat('#e2584a',.3,.5),p,r2=.045); tube([(-.075,0,.05),(-.105,0,.16),(-.06,0,.32),(0,0,.36),(.06,0,.32),(.105,0,.16),(.075,0,.05)],.007,DK,p)
for a in range(4): q=a*1.571+.78; tube([(math.cos(q)*.068,math.sin(q)*.068,.04),(math.cos(q)*.075,math.sin(q)*.075,.13),(math.cos(q)*.062,math.sin(q)*.062,.22)],.005,DK,p)
p=P('pie'); cyl((0,0,.0),.21,.02,W,p); cyl((0,0,.045),.18,.075,mat('#e09a4a',.4,.4),p,bev=.03); [box((k*.06,0,.09),(.02,.28*math.sqrt(1-(k*.3)**2),.016),PC2,.006,par=p) for k in range(-2,3)]; [box((0,k*.06,.092),(.28*math.sqrt(1-(k*.3)**2),.02,.016),PC2,.006,par=p) for k in range(-2,3)]
p=P('slice'); me=bpy.data.meshes.new('sl'); me.from_pydata([(0,-.06,0),(.055,.06,0),(-.055,.06,0),(0,-.06,.045),(.055,.06,.05),(-.055,.06,.05)],[],[(0,2,1),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)]); o=O.new('sl',me); sc.collection.objects.link(o); fin(o,mat('#e09a4a',.4,.4),p,False); box((0,0,.026),(.05,.06,.016),mat('#c9243f',.2,.7),.004,par=p)
p=P('recv')  # приёмник в столовой
box((0,0,.16),(.56,.24,.32),WD2,.04,par=p); box((-.10,-.122,.17),(.28,.01,.22),mat('#f1d9a8',.9),.01,par=p); [cyl((-.21+i*.045,-.13,.17),.004,.20,WD2,p,bev=0) for i in range(6)]; cyl((.17,-.125,.10),.036,.02,GO,p,rot=X90); box((.17,-.125,.23),(.13,.01,.07),mat('#ffe9a8',.2,emit=1.4),.004,par=p); tube([(.2,.05,.32),(.3,.05,.70)],.006,ST,p)
p=P('bag'); fuse([box((0,0,.24),(.36,.24,.46),None,.10),box((0,-.12,.17),(.26,.10,.22),None,.05)],mat('#7a5cd6',.8,fuzz=80),p,.014,6); tube([(-.05,0,.47),(0,0,.53),(.05,0,.47)],.014,DK,p); box((0,-.185,.24),(.2,.012,.02),GO,.004,par=p)
# снегоход: едет вперёд по −y (к зрителю при r=0); сиденье на высоте .62
p=P('smob'); RD=mat('#e2283f',.2,.9); 
fuse([loft([(.34,.27,.80,.55,-.10,.8),(.46,.31,.86,.60,-.10,.8),(.60,.28,.78,.52,-.08,.8),(.72,.20,.55,.30,-.10,.85)])],RD,p,.016,6); box((0,-.62,.80),(.40,.05,.34),mat('#bfe6fa',.08,.9),.03,rot=(-.62,0,0),par=p)
box((0,.72,.36),(.42,1.35,.22),mat('#2a2f3a',.6),.09,par=p); box((0,.70,.55),(.40,1.30,.17),mat('#3a2f2a',.7),.075,par=p,seg=8); box((0,.70,.445),(.43,1.32,.05),W,.01,par=p); box((0,.65,.15),(.38,1.65,.26),DK,.12,par=p,seg=8)
for i in range(12): box((0,-.08+i*.135,.035),(.36,.03,.05),mat('#4a4f5c',.6),.006,par=p)
for s in (-1,1): lock([(s*.36,-1.18,.20,.9),(s*.36,-1.05,.06,1),(s*.36,-.6,.035,1),(s*.36,-.12,.035,.9)],mat('#ffd23f',.3,.5),p,.05); tube([(s*.36,-.62,.05),(s*.30,-.58,.25),(s*.20,-.5,.42)],.022,ST,p); tube([(0,-.30,.82),(s*.16,-.27,.90),(s*.33,-.18,.90)],.018,DK,p); cyl((s*.12,-.905,.52),.062,.03,mat('#fff3c8',.2,.6),p,rot=X90)
tube([(0,-.34,.52),(0,-.30,.84)],.030,DK,p); tube([(-.16,1.36,.62),(-.16,1.42,.86),(.16,1.42,.86),(.16,1.36,.62)],.016,ST,p)
if len(sys.argv)>2:
    for i,p in enumerate(ALL): p.location=((i%11)*.95-4.7,0,3.8-(i//11)*1.15)
    c=bpy.data.cameras.new('c'); co=O.new('c',c); sc.collection.objects.link(co); co.location=(0,-10,3.6); co.rotation_euler=(math.radians(82),0,0); c.lens=36; sc.camera=co; area((-3,-6,7),(0,0,2),4,1200,'#fff0dc'); w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.6,.65,.9,1); w.node_tree.nodes['Background'].inputs[1].default_value=.6
    r=sc.render; r.engine='CYCLES'; sc.cycles.samples=12; sc.cycles.use_denoising=True; r.resolution_x=1700; r.resolution_y=960; r.filepath=os.path.abspath(sys.argv[2]); bpy.ops.render.render(write_still=True)
else:
    bpy.ops.object.select_all(action='DESELECT')
    def sel(o):
        o.select_set(True)
        for c in o.children: sel(c)
    for p in ALL: sel(p)
    bpy.ops.export_scene.gltf(filepath='public/metel/3d/props.glb',use_selection=True,export_apply=True,export_yup=True,export_animations=False); print('ГОТОВО',os.path.getsize('public/metel/3d/props.glb')//1024,'КБ')
