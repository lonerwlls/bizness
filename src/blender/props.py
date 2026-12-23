# Предметы, которые двигаются или берутся в руки: python src/blender/props.py → public/sosedka/3d/props.glb (каждый предмет — узел p_<имя>, начало координат: место хвата или низ)
# python src/blender/props.py sheet out.png
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
ALL=[]
def P(n): e=empty(); e.name='p_'+n; ALL.append(e); return e
W=mat('#ffffff',.2,.6); PK=mat('#ff4f86',.2,.8); GO=mat('#ffc94d',.18,metal=1); ST=mat('#dfe5ee',.2,metal=1); DK=mat('#26262e',.4); WD=mat('#c98545',.45,.3); WD2=mat('#a9673a',.5,.3); PP=mat('#fffdf4',.8)
X90=(math.pi/2,0,0); Y90=(0,math.pi/2,0)
p=P('brush'); box((-.13,0,0),(.34,.02,.026),mat('#38b6c8',.25,.6),.009,par=p); box((-.29,0,0),(.07,.022,.02),W,.006,par=p); box((-.29,0,.022),(.065,.02,.03),mat('#e9f7ff',.6),.005,par=p)
p=P('foam')
for x,y,z,r in ((-.05,0,.0,.03),(-.015,-.012,-.018,.034),(.03,-.005,-.004,.03),(.06,.004,.014,.02),(-.08,.01,.016,.02),(.01,-.004,-.045,.026),(-.03,0,-.055,.022),(.03,.0,-.06,.02),(0,.0,-.085,.018)): ball((x,y,z),r,W,p)
p=P('keys'); bpy.ops.mesh.primitive_torus_add(major_radius=.05,minor_radius=.0055); fin(bpy.context.object,GO,p).rotation_euler=X90; O=bpy.data.objects
for q,G in ((-.4,GO),(.0,ST),(.42,None)):
    k=empty((math.sin(q)*.05,-.012*q-.004,-math.cos(q)*.05),(0,-q*.7,0),p)
    if G is None: box((0,0,-.07),(.08,.022,.10),PK,.015,par=k); continue
    cyl((0,0,-.028),.032,.011,G,k,rot=X90); box((0,0,-.1),(.015,.011,.1),G,.003,par=k)
    for z in (-.12,-.142): box((.016,0,z),(.022,.01,.011),G,.002,par=k)
p=P('case'); box((0,.05,.39),(.42,.25,.60),PK,.068,par=p)
for i in range(6): box((-.152+i*.061,-.073,.39),(.021,.019,.49),PK,.0085,par=p)
box((0,.05,.39),(.433,.028,.61),mat('#3b2230',.5),.01,par=p)
for s in (-1,1): cyl((s*.10,.02,.80),.0095,.30,ST,p); ball((s*.155,-.03,.045),(.02,.045,.045),DK,p); ball((s*.155,.13,.045),(.02,.045,.045),DK,p)
box((0,-.008,.955),(.26,.042,.038),DK,.017,par=p)
for x,z,c0 in ((-.11,.54,'#ffd23f'),(.09,.32,'#38d0c0'),(.10,.55,'#ffffff')): cyl((x,-.086,z),.045,.008,mat(c0,.35,.5),p,rot=X90,bev=.002)
# чемодан открытый, лежит
p=P('caseopen'); box((0,0,.07),(.62,.44,.13),PK,.05,par=p); box((0,0,.125),(.55,.37,.03),mat('#7a3550',.8),.02,par=p); l=empty((0,.23,.13),(1.35,0,0),p); box((0,.22,.03),(.62,.44,.08),PK,.035,par=l); box((0,.22,.0),(.55,.37,.03),mat('#7a3550',.8),.01,par=l)
for x,y,c in ((-.17,.05,'#ffcb1f'),(.05,.07,'#4fd0b4'),(-.1,-.09,'#7a5cd6'),(.17,-.04,'#ffffff')): box((x,y,.165),(.2,.15,.06),mat(c,.85),.025,par=p)
def cake(n,hole):
    p=P(n); cyl((0,0,.01),.21,.02,W,p); cyl((0,0,.09),.17,.14,mat('#f2a35e',.6),p,bev=.02); cyl((0,0,.10),.173,.03,mat('#fff3df',.4),p); 
    if hole: 
        lathe([(.172,.15),(.178,.175),(.165,.19),(.09,.16),(.05,.12)],mat('#ff9fc0',.3,.5),p,1)
        for i in range(12): a=i*2.4; ball((math.cos(a)*(.17+.03*(i%3)),math.sin(a)*(.17+.03*(i%2)),.12+.05*(i%2)),(.03,.03,.022),mat('#ff9fc0',.3,.5),p)
    else: cyl((0,0,.17),.178,.05,mat('#ff9fc0',.3,.5),p,bev=.02)
    for i in range(8):
        a=i*math.tau/8
        if hole and i%2: continue
        ball((math.cos(a)*.13,math.sin(a)*.13,.21),(.026,.026,.03),mat('#e2283f',.2,.8),p)
        ball((math.cos(a+.39)*.165,math.sin(a+.39)*.165,.135-.02*(i%2)),(.022,.022,.045),mat('#ff9fc0',.3,.5),p)
cake('cake',0); cake('cakeX',1)
p=P('cream')  # крем на ладони
for i in range(9): a=i*2.4; ball((math.cos(a)*.05,-.035,.03+math.sin(a)*.06),(.034,.026,.032),mat('#ff9fc0',.3,.5),p)
ball((.02,-.06,.05),(.024,.024,.026),mat('#e2283f',.2,.8),p)
def yog(p,loc=(0,0,0)):
    e=empty(loc,(0,0,0),p); cyl((0,0,.055),.036,.11,W,e,r2=.047,bev=.006); cyl((0,0,.052),.0405,.055,mat('#ff6f91',.3,.5),e,r2=.0465,bev=.002); cyl((0,0,.113),.05,.006,mat('#ff4f6e',.25,.6),e,bev=.002); ball((0,-.0435,.055),(.017,.006,.02),mat('#e2283f',.25,.6),e); ball((0,-.044,.076),(.012,.004,.006),mat('#2fae4e',.4),e)
yog(P('yog'))
p=P('spoon'); tube([(0,0,-.06),(0,-.005,.03),(0,0,.08)],.006,ST,p); ball((0,0,.105),(.02,.008,.03),ST,p)
p=P('mug'); cyl((0,0,.05),.045,.1,mat('#4fd0b4',.15,.8),p,bev=.012); cyl((0,0,.098),.038,.006,mat('#a5562a',.1,.8),p); tube([(.042,0,.08),(.082,0,.075),(.08,0,.03),(.042,0,.022)],.008,mat('#4fd0b4',.15,.8),p)
p=P('phone'); box((0,0,.06),(.085,.012,.17),DK,.006,par=p); box((0,-.0065,.06),(.074,.002,.152),mat('#bfe4ff',.2,emit=1.2),.001,par=p); box((0,.0065,.06),(.08,.002,.16),mat('#ff6f91',.3,.6),.001,par=p); cyl((-.022,.009,.118),.011,.006,DK,p,rot=X90)
p=P('remote'); box((0,0,.06),(.055,.026,.19),DK,.012,par=p)
for i in range(3):
    for j in range(5): cyl((-.015+i*.015,-.014,.0+j*.025),.0055,.004,mat(('#ff5a5a','#ffffff','#7fd6f2','#ffd23f','#ffffff')[j],.4),p,rot=X90,bev=0)
p=P('shampoo'); cyl((0,0,.09),.042,.2,mat('#a86cf0',.2,.8),p,bev=.02); cyl((0,0,.215),.024,.05,W,p); box((0,-.043,.09),(.045,.004,.09),mat('#ffe28a',.4),.002,par=p)
p=P('plate'); lathe([(.05,0),(.06,.004),(.10,.018),(.135,.03),(.13,.034),(.09,.022),(.02,.014)],W,p,1); 
p=P('sponge'); box((0,0,0),(.12,.05,.075),mat('#ffd23f',.9),.016,par=p); box((0,.03,0),(.12,.016,.075),mat('#3cb89d',.9),.007,par=p)
p=P('iron'); box((0,0,.015),(.13,.25,.025),ST,.012,par=p); box((0,.01,.055),(.115,.21,.06),mat('#3f8cf0',.25,.7),.028,par=p); tube([(0,-.08,.075),(0,-.07,.14),(0,.06,.145),(0,.09,.08)],.016,W,p)
p=P('board'); box((0,0,.62),(1.0,.32,.035),mat('#7fd6f2',.9),.016,par=p)
for s in (-1,1): tube([(s*.32,-.1,0),(-s*.25,-.1,.6)],.013,ST,p); tube([(s*.32,.1,0),(-s*.25,.1,.6)],.013,ST,p)
box((-.1,0,.645),(.36,.27,.018),mat('#f7f7f4',.9),.008,par=p); box((-.1,0,.655),(.14,.30,.014),mat('#f7f7f4',.9),.006,par=p)
p=P('wcan'); cyl((0,0,.07),.065,.13,mat('#ffb02e',.25,.6),p,bev=.012); tube([(-.06,0,.04),(-.15,0,.11),(-.19,0,.15)],.012,mat('#ffb02e',.25,.6),p); tube([(.05,0,.13),(.12,0,.15),(.12,0,.05),(.06,0,.03)],.009,mat('#ffb02e',.25,.6),p); ball((-.195,0,.155),(.022,.022,.014),mat('#ffb02e',.25,.6),p)
p=P('cactus'); cyl((0,0,.06),.075,.12,mat('#ff8a4c',.4,.3),p,r2=.095); C=mat('#36b35a',.35,.5); ball((0,0,.24),(.07,.065,.14),C,p); tube([(.05,0,.2),(.13,0,.22),(.14,0,.32)],.028,C,p); tube([(-.05,0,.24),(-.12,0,.26),(-.13,0,.34)],.024,C,p); ball((0,0,.39),(.035,.035,.022),PK,p); box((0,-.088,.055),(.085,.005,.045),W,.002,par=p)
p=P('candle'); cyl((0,0,.01),.06,.018,GO,p); cyl((0,0,.09),.026,.15,mat('#fff3df',.4,.3),p,bev=.008); cyl((0,0,.172),.003,.02,DK,p,bev=0)
p=P('flame'); lathe([(.003,0),(.014,.012),(.017,.028),(.009,.055),(.001,.078)],mat('#ffb43a',.5,emit=9),p,1)
p=P('icecream'); lathe([(.075,0),(.085,.01),(.10,.13),(.106,.14),(.10,.145),(.09,.13)],mat('#7fd6f2',.25,.6),p,1)
for x,y,c in ((-.04,0,'#ff9fc0'),(.04,.02,'#fff3df'),(0,-.035,'#a5663a')): ball((x,y,.145),(.05,.05,.04),mat(c,.5,.3),p)
def bag(n,op):
    p=P(n); BM=mat('#c23a64',.8,fuzz=90); lathe([(.17,0),(.2,.02),(.225,.2),(.205,.36),(.17,.42)] if not op else [(.19,0),(.22,.02),(.25,.18),(.25,.28),(.23,.27),(.2,.05)],BM,p,.62)
    for i in range(6): a=i*math.tau/6+.3; ball((math.cos(a)*.218,math.sin(a)*.135,.2),(.028,.02,.028),mat('#ffd9e6',.8),p)
    if not op:
        for s in (-1,1): tube([(-.09,s*.05,.4),(-.07,s*.03,.56),(.07,s*.03,.56),(.09,s*.05,.4)],.012,WD2,p)
    else:
        random.seed(2)
        for i in range(7):
            e=empty((-.15+i*.05,.02*(i%3)-.02,.26+.035*(i%2)),(-.16+.09*(i%3),.10*(i%4-1.5),.3*(i%3-1)),p)
            for s in (-1,1): box((s*.09,0,0),(.022,.02,.26),(GO,WD,PK)[i%3],.006,par=e); box((0,0,s*.12),(.2,.02,.022),(GO,WD,PK)[i%3],.006,par=e)
bag('bag',0); bag('bagopen',1)
def frame(n,m):
    p=P(n)
    for s in (-1,1): box((s*.235,0,0),(.05,.035,.42),m,.012,par=p); box((0,0,s*.185),(.52,.035,.05),m,.012,par=p)
    box((0,.012,0),(.46,.008,.36),PP,0,par=p)
for i,c in enumerate((GO,mat('#ff6f91',.35,.4),WD,mat('#4fd0b4',.3,.5),mat('#7a5cd6',.35,.4),mat('#e2283f',.3,.5))): frame('frame%d'%i,c)
p=P('razor'); tube([(0,0,-.07),(0,-.008,0),(0,0,.06)],.010,mat('#3f8cf0',.3,.6),p); box((0,-.008,.075),(.055,.02,.028),ST,.006,par=p)
p=P('marker'); cyl((0,0,0),.012,.13,mat('#e2283f',.3,.5),p,bev=.004); cyl((0,0,.075),.005,.022,DK,p,r2=.002,bev=0)
p=P('parcel'); box((0,0,.17),(.46,.36,.34),mat('#d6a16a',.85),.012,par=p); box((0,0,.342),(.07,.362,.006),mat('#f1d9a8',.5),0,par=p); box((0,-.182,.25),(.07,.004,.18),mat('#f1d9a8',.5),0,par=p)
p=P('boxopen'); 
for s in (-1,1): box((s*.23,0,.16),(.015,.36,.32),mat('#d6a16a',.85),.004,par=p); box((0,s*.18,.16),(.46,.015,.32),mat('#d6a16a',.85),.004,par=p); box((s*.30,0,.335),(.16,.35,.012),mat('#c98f58',.85),.004,rot=(0,s*.5,0),par=p)
box((0,0,.01),(.46,.36,.02),mat('#d6a16a',.85),0,par=p)
p=P('plaidfold')
for i in range(3): box((0,0,.03+i*.05),(.34,.26,.052),mat(('#e2445c','#f1f1ee','#e2445c')[i],.95,fuzz=60),.024,par=p)
p=P('plaid')  # плед на двоих: мягкий холм, прикрывает низ сидящих
v=[];f=[];U,V=60,30
for j in range(V+1):
    for i in range(U+1):
        x=(i/U-.5)*1.75; y=(j/V-.5)*1.0; e=min(1,(0.875-abs(x))/.24)*min(1,(.5-y)/.10 if y>0 else (.5+y)/.42); e=max(0,e); h=.30*(e*e*(3-2*e))*(1+.10*math.cos(x*7.2)); v.append((x+.02*math.sin(y*9),y+.02*math.sin(x*11),h+.012+.010*math.sin(x*21+y*9)))
for j in range(V):
    for i in range(U): q=j*(U+1)+i; f.append((q,q+1,q+U+2,q+U+1))
me=bpy.data.meshes.new('pl'); me.from_pydata(v,[],f)
for k in range(3): me.materials.append(mat(('#e2445c','#f1f1ee','#a02c48')[k],.95))
o=O.new('pl',me); sc.collection.objects.link(o); o.parent=p; 
for i,q in enumerate(me.polygons): a,b=i%U//5,i//U//5; q.material_index=0 if (a%2==0 and b%2==0) else (2 if (a%2 and b%2) else 1); q.use_smooth=True
d=o.modifiers.new('d','SOLIDIFY'); d.thickness=.03; d.offset=-1
p=P('blanket')  # одеяло лежащего: x вдоль тела 0…1.25
v=[];f=[];U,V=40,32
for j in range(V+1):
    for i in range(U+1):
        x=i/U*1.3; y=(j/V-.5)*1.0; r=abs(y)/.5; h=.36*math.sqrt(max(0,1-(min(1,r/.86))**2.4))*(1-.25*(x/1.3)**2)*min(1,(1.3-x)/.12+.12); v.append((x,y,h+.02+.008*math.sin(x*13+y*8)))
for j in range(V):
    for i in range(U): q=j*(U+1)+i; f.append((q,q+1,q+U+2,q+U+1))
me=bpy.data.meshes.new('bl'); me.from_pydata(v,[],f); me.materials.append(mat('#3f6fd0',.95)); me.materials.append(mat('#f7f7fa',.95)); o=O.new('bl',me); sc.collection.objects.link(o); o.parent=p
for i,q in enumerate(me.polygons): q.material_index=1 if i%U<4 else 0; q.use_smooth=True
d=o.modifiers.new('d','SOLIDIFY'); d.thickness=.035; d.offset=-1
p=P('cat'); CM=mat('#f0953a',.8); CW=mat('#fff3df',.8); ball((0,.03,.14),(.11,.13,.15),CM,p); ball((0,-.06,.12),(.07,.06,.10),CW,p); hh=empty((0,-.05,.33),(0,0,0),p); hh.name='p_cathead'; box((0,0,0),(.24,.20,.19),CM,.075,par=hh)
for s in (-1,1): cyl((s*.075,0,.115),.045,.075,CM,hh,r2=.008,bev=.004); ball((s*.052,-.098,.018),(.028,.014,.032),mat('#d8f26a',.1,.8),hh); ball((s*.052,-.111,.018),(.010,.006,.024),mat('#111111',.1,1),hh); box((s*.05,-.09,.02),(.06,.17,.045),CM,.02,par=p)
ball((0,-.104,-.028),(.014,.010,.010),PK,hh); tube([(-.03,-.10,-.055),(0,-.108,-.042),(.03,-.10,-.055)],.004,DK,hh); tube([(.06,.13,.04),(.2,.16,.05),(.24,.06,.09),(.22,.02,.17)],.026,CM,p)
p=P('coat')  # шуба на вешалке
lathe([(.30,0),(.31,.02),(.28,.35),(.26,.65),(.24,.80),(.12,.90),(.05,.93)],mat('#7a4a2e',.95),p,.55); random.seed(6)
tufts([(math.cos(a)*(.30-.06*z-max(0,z-.75)*.9),math.sin(a)*(.30-.06*z-max(0,z-.75)*.9)*.55,z) for z,a in [(random.uniform(.02,.86),random.uniform(0,math.tau)) for i in range(520)]],p)
tube([(0,0,.92),(0,0,1.0),(.03,0,1.04),(0,0,1.07),(-.03,0,1.04)],.007,ST,p)
p=P('dust')
p=P('pillow'); box((0,0,.06),(.62,.40,.13),mat('#f7f7fa',.95),.062,par=p,seg=10)
p=P('brick'); box((0,0,.035),(.2,.1,.07),mat('#d9694f',.9),.006,par=p)
p=P('ham'); cyl((0,0,0),.014,.5,WD,p); box((0,0,.26),(.2,.09,.09),mat('#4a4f5c',.3,metal=.8),.012,par=p)
p=P('mic'); cyl((0,0,0),.018,.14,DK,p,r2=.024); ball((0,0,.10),.04,ST,p)
p=P('tears')
for s in (-1,1): lathe([(.001,.045),(.010,.022),(.015,.004),(.010,-.010),(.001,-.015)],mat('#9fe0ff',.05,.9),empty((s*.135,-.335,-.03),(0,0,0),p),1)
box((0,0,-5),(.01,.01,.01),W,0,par=O['p_dust'])
if len(sys.argv)>2:
    for i,p in enumerate(ALL): p.location=((i%11)*.9-4.5,0,3.6-(i//11)*1.05)
    c=bpy.data.cameras.new('c'); co=O.new('c',c); sc.collection.objects.link(co); co.location=(0,-10,3.4); co.rotation_euler=(math.radians(83),0,0); c.lens=37; sc.camera=co; area((-3,-6,7),(0,0,2),4,1200,'#fff0dc'); w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.6,.65,.9,1); w.node_tree.nodes['Background'].inputs[1].default_value=.6
    r=sc.render; r.engine='CYCLES'; sc.cycles.samples=12; sc.cycles.use_denoising=True; r.resolution_x=1500; r.resolution_y=840; r.filepath=os.path.abspath(sys.argv[2]); bpy.ops.render.render(write_still=True)
else:
    bpy.ops.object.select_all(action='DESELECT')
    def sel(o):
        o.select_set(True)
        for c in o.children: sel(c)
    for p in ALL: sel(p)
    bpy.ops.export_scene.gltf(filepath='public/sosedka/3d/props.glb',use_selection=True,export_apply=True,export_yup=True,export_animations=False); print('ГОТОВО',os.path.getsize('public/sosedka/3d/props.glb')//1024,'КБ')
