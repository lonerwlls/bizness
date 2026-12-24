# Места ролика «Соседка». python src/blender/places.py <место> still out.png [day|night] 800 16 [ракурс x,y,z,tx,ty,tz,lens]
#                         python src/blender/places.py <место> bake [размер] [сэмплы] → public/sosedka/3d/<место>.glb, out/bk_<место>_<A|B>_<свет>.exr
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
NAME,MODE=sys.argv[1],sys.argv[2]
G={}; ATL={}; seen=set(); GLOW=[]; VAR={}
def grp(n,atlas='B'):
    G.setdefault(n,[]); ATL[n]=atlas
    for o in list(sc.collection.all_objects):
        if o.name not in seen: seen.add(o.name); G[n].append(o)
def glow(c,day,night,tag=''):  # светится по-разному днём и ночью
    m=mat(c,.5,emit=1.0001+len(GLOW)*.0001); GLOW.append((m,day,night)); return m
CR=mat('#fff3df',.35,.4); GO=mat('#f2b84b',.22,metal=1); PNK=mat('#ff6f91',.4,.4); ST=mat('#cfd6e2',.22,metal=1); W=mat('#ffffff',.2,.6); DK=mat('#2a2f3a',.4); MI=mat('#4fd0b4',.28,.5); X90=(math.pi/2,0,0); Y90=(0,math.pi/2,0)
WD=wood('#e0a060','#c98545',.22); FL=wood('#f0b27a','#dc9560',.17); BRN=mat('#a9673a',.45,.3); LEAF=[mat(c,.35,.3) for c in ('#2fae4e','#23934a','#4cc45c')]
def tile(c1,c2,mort,s,rot=X90,rough=.15):
    m=bpy.data.materials.new('tile'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n.get('Principled BSDF'); ge=n.new('ShaderNodeNewGeometry'); br=n.new('ShaderNodeTexBrick'); mp=n.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=rot
    for k,v in (('Color1',c1),('Color2',c2),('Mortar',mort)): br.inputs[k].default_value=lin(v)
    br.offset=0; br.inputs['Scale'].default_value=1; br.inputs['Mortar Size'].default_value=.008; br.inputs['Brick Width'].default_value=s; br.inputs['Row Height'].default_value=s; l.new(ge.outputs['Position'],mp.inputs[0]); l.new(mp.outputs[0],br.inputs['Vector']); l.new(br.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=rough; return m
def stripes(c1,c2,w,ax='X'):  # обои в полоску
    m=bpy.data.materials.new('str'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n.get('Principled BSDF'); ge=n.new('ShaderNodeNewGeometry'); sp=n.new('ShaderNodeSeparateXYZ'); md=n.new('ShaderNodeMath'); md.operation='PINGPONG'; md.inputs[1].default_value=w; gt=n.new('ShaderNodeMath'); gt.operation='GREATER_THAN'; gt.inputs[1].default_value=w/2; mx=n.new('ShaderNodeMixRGB'); mx.inputs[1].default_value=lin(c1); mx.inputs[2].default_value=lin(c2)
    l.new(ge.outputs['Position'],sp.inputs[0]); l.new(sp.outputs[ax],md.inputs[0]); l.new(md.outputs[0],gt.inputs[0]); l.new(gt.outputs[0],mx.inputs[0]); l.new(mx.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.85; return m
def wall(x0,x1,z0,z1,m,y,th=.1): box(((x0+x1)/2,y+th/2,(z0+z1)/2),(x1-x0,th,z1-z0),m,0)
def wally(y0,y1,z0,z1,m,x,th=.1): box((x,(y0+y1)/2,(z0+z1)/2),(th,y1-y0,z1-z0),m,0)
def room(x0,x1,y0,y1,h,wm,fm,wl=None,ceil='#fff6e6',back=True,left=True,right=True):
    box(((x0+x1)/2,(y0+y1)/2,-.05),(x1-x0,y1-y0,.1),fm,0); box(((x0+x1)/2,(y0+y1)/2,h+.05),(x1-x0,y1-y0,.1),mat(ceil,.9),0)
    if back: wall(x0,x1,0,h,wm,y1); box(((x0+x1)/2,y1-.02,.07),(x1-x0,.05,.14),CR,.012)
    if left: wally(y0,y1,0,h,wl or wm,x0-.05); box((x0+.02,(y0+y1)/2,.07),(.05,y1-y0,.14),CR,.012)
    if right: wally(y0,y1,0,h,wl or wm,x1+.05); box((x1-.02,(y0+y1)/2,.07),(.05,y1-y0,.14),CR,.012)
def casing(x,y,w,h,m=CR):  # наличник на задней стене
    for s in (-1,1): box((x+s*(w/2+.05),y-.02,h/2),(.11,.08,h+.08),m,.018)
    box((x,y-.02,h+.05),(w+.22,.08,.12),m,.018)
def leaf(x,y,w,h,m,hs=1,num=None):  # полотно двери (петли слева)
    box((x,y,h/2+.005),(w,.05,h-.01),m,.012)
    for z,hh in ((h*.28,h*.36),(h*.73,h*.38)): box((x,y-.027,z),(w-.24,.014,hh),m,.006); 
    ball((x+hs*(w/2-.08),y-.075,h*.48),.035,GO); cyl((x+hs*(w/2-.08),y-.045,h*.48),.014,.05,GO,rot=X90)
    if num: cyl((x,y-.03,h*.8),.05,.012,GO,rot=X90)
def window(x,y,w,z0,z1,out='#8fd0ff',curt=None,glass=None):
    zc=(z0+z1)/2; 
    for s in (-1,0,1): box((x+s*w/2,y-.02,zc),(.07 if s else .045,.12,z1-z0+.06),CR,.014)
    for z in (z0,z1): box((x,y-.02-(.06 if z==z0 else 0),z),(w+.14,.12+(.12 if z==z0 else 0),.07),CR,.018)
    box((x,y-.01,z0+(z1-z0)*.68),(w,.05,.04),CR,.01)
    if curt:
        C=mat(curt,.85)
        for s in (-1,1):
            for i in range(7): cyl((x+s*(w/2+.09-i*.045),y-.10+.02*(i%2),(z1+.12+z0-.35)/2),.034,z1-z0+.47,C,bev=0)
        cyl((x,y-.10,z1+.14),.016,w+.5,GO,rot=Y90)
def hole(x0,x1,z0,z1,y,m,X0,X1,H,th=.1):  # стена с окном
    wall(X0,x0,0,H,m,y,th); wall(x1,X1,0,H,m,y,th); wall(x0,x1,0,z0,m,y,th); wall(x0,x1,z1,H,m,y,th)
def plant(x,y,s=1,z=0,pot='#ffffff'):
    cyl((x,y,z+.17*s),.17*s,.34*s,mat(pot,.2,.7),r2=.21*s,bev=.02)
    for i in range(15):
        a=i*2.4; r=(.13+.016*i)*s; h=z+(1.15-.045*i+.09*(i%3))*s; c=(x+math.cos(a)*r,y+math.sin(a)*r*.7,h); tube([(x,y,z+.33*s),(x+(c[0]-x)*.5,y+(c[1]-y)*.5,z+(h-z)*.85),c],.009*s,LEAF[1]); ball(c,(.14*s,.08*s,.012),LEAF[i%3],rot=(random.uniform(-.5,.5),.5,a))
def lamp(x,y,z,c,h=2.7,day=.2,night=14):
    tube([(x,y,h),(x,y,z+.2)],.008,DK); lathe([(.04,.2),(.07,.18),(.16,.07),(.20,0)],mat(c,.25,.7),empty((x,y,z)),1); ball((x,y,z+.03),.06,glow('#ffe7b0',day,night))
def books(x,y,z,n,ax=0):
    random.seed(n+int(x*10))
    for i in range(n): h=random.uniform(.17,.25); t=random.uniform(.025,.045); c=mat(random.choice(('#ff6f91','#ffd23f','#4fd0b4','#7a5cd6','#5aa9f0','#ff8a5c','#fff3df')),.6); box((x,y,z+h/2),(t,.15,h),c,.004); x+=t+.004
    return x
def night_sky(day,night):
    return day,night
def skyw(c0,c1,s):
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; n=w.node_tree.nodes; l=w.node_tree.links; bg=n.get('Background') or n[0]; tc=n.new('ShaderNodeTexCoord'); sp=n.new('ShaderNodeSeparateXYZ'); cr=n.new('ShaderNodeValToRGB'); l.new(tc.outputs['Generated'],sp.inputs[0]); l.new(sp.outputs[2],cr.inputs[0]); l.new(cr.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=s
    cr.color_ramp.elements[0].color=lin(c0); cr.color_ramp.elements[1].color=lin(c1); cr.color_ramp.elements[1].position=.45
def sun(dr,e,c,ang=.03):
    d=bpy.data.lights.new('sun','SUN'); d.energy=e; d.angle=ang; d.color=lin(c)[:3]; o=bpy.data.objects.new('sun',d); o.rotation_euler=Vector(dr).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
def pt(loc,e,c,r=.06):
    d=bpy.data.lights.new('p','POINT'); d.energy=e; d.shadow_soft_size=r; d.color=lin(c)[:3]; o=bpy.data.objects.new('p',d); o.visible_camera=False; o.location=loc; sc.collection.objects.link(o)
def yard(y,z=0):
    for i,(xx,h,c) in enumerate(((-5,1.6,'#ff9d7a'),(-1.8,2.2,'#ffd98a'),(1.6,1.7,'#ff8fa8'),(4.8,2.3,'#8fc7ff'))): box((xx,y+4,z+h-2),(2.5,.6,4),mat(c,.8),.05); cyl((xx,y+4,z+h+.35),1.9,.75,mat('#d9574a',.7),rot=(0,0,math.pi/4),r2=.4)
    for xx,h,k in ((-3.4,.5,.95),(.2,.4,1.0),(3.3,.6,1.0)): ball((xx,y+2.4,z+h),(k,k,k*.95),mat('#54c96b',.8)); ball((xx+.6*k,y+2.2,z+h-.3),(k*.7,k*.7,k*.65),mat('#3fb45a',.8))
CAM=(0,-4.2,1.5,0,1,1.1,26)
# ======================= КОРИДОР =======================
if NAME=='hall':
    WL=stripes('#ffb48a','#ffc39c',.16); H=2.75; Y=1.0; box((0,-1.0,-.05),(7.4,4.0,.1),FL,0); box((0,-1.0,H+.05),(7.4,4.0,.1),mat('#fff6e6',.9),0)
    for a,b,z in ((-3.7,-2.95,0),(-2.05,2.05,0),(2.95,3.7,0),(-2.95,-2.05,2.08),(2.05,2.95,2.08)): wall(a,b,z,H,WL,Y)
    for a,b in ((-3.7,-3.0),(-2.0,2.0),(3.0,3.7)): box(((a+b)/2,Y-.02,.42),(b-a,.04,.84),mat('#fff0dc',.45,.3),.006); box(((a+b)/2,Y-.035,.86),(b-a,.06,.05),CR,.015); box(((a+b)/2,Y-.04,.07),(b-a,.06,.14),CR,.012)
    for i in range(7): box((-1.7+i*.567,Y-.045,.46),(.44,.014,.52),mat('#fff0dc',.45,.3),.006)
    wally(-3,1,0,H,mat('#ff9f7a',.85),-3.75); wally(-3,-.9,0,H,mat('#ff9f7a',.85),3.75); wally(.5,1.0,0,H,mat('#ff9f7a',.85),3.75); wally(-.9,.5,2.15,H,mat('#ff9f7a',.85),3.75)
    # кухня видна в проёме справа
    box((5.0,-.2,-.05),(2.5,3,.1),FL,0); wally(-2,1.6,0,H,mat('#c3b5ff',.8),6.0); wall(3.8,6,0,H,mat('#c3b5ff',.8),1.3); box((5,-.2,H+.05),(2.5,3,.1),mat('#fff6e6',.9),0); box((5.6,.3,.45),(.6,1.6,.9),MI,.03); box((5.6,.3,.92),(.66,1.7,.05),WD,.02); box((5.7,.3,1.95),(.4,1.4,.7),MI,.03)
    # комнаты за дверями
    for x,c in ((-2.5,'#7fb8f0'),(2.5,'#d9a6f5')): box((x,2.2,-.05),(2.0,2.3,.1),FL,0); box((x,3.3,1.3),(2.0,.1,2.7),mat(c,.85),0); box((x-1,2.2,1.3),(.1,2.3,2.7),mat(c,.85),0); box((x+1,2.2,1.3),(.1,2.3,2.7),mat(c,.85),0); box((x,2.2,2.65),(2,2.3,.1),mat('#ffffff',.9),0); box((x+.3,2.9,.3),(1.2,.7,.45),mat('#f7f7fa',.9),.1)
    grp('shell','A')
    for x in (-2.5,2.5): casing(x,Y,.9,2.08)
    # тумба, зеркало, лампа, вешалка, зонты, входная дверь на левой стене
    box((-3.35,.55,.42),(.5,.7,.06),WD,.02); box((-3.35,.55,.22),(.46,.64,.34),mat('#4fd0b4',.35,.5),.03); cyl((-3.4,.6,.5),.07,.1,mat('#7a5cd6',.2,.8),bev=.02); lathe([(.09,.18),(.15,0)],glow('#ffd98a',.5,5),empty((-3.4,.6,.56)),1); cyl((-3.4,.6,.58),.012,.1,GO)
    box((-3.685,-.55,1.03),(.05,.95,2.06),mat('#e2584a',.4,.4),.012)
    for z in (.55,1.5): box((-3.655,-.55,z),(.014,.68,.72),mat('#d14a3e',.4,.4),.006)
    ball((-3.62,-.2,1.0),.035,GO); 
    for yy in (-1.08,-.02): box((-3.68,yy,1.05),(.08,.11,2.14),CR,.018)
    box((-3.68,-.55,2.14),(.08,1.17,.12),CR,.018)
    for yy in (-.95,.55): box((3.68,yy,1.07),(.10,.11,2.2),CR,.018)
    box((3.68,-.2,2.18),(.10,1.6,.12),CR,.018)
    box((3.3,Y-.05,1.62),(.55,.04,.10),WD,.015)
    for i,c in enumerate(('#5aa9f0','#ffd23f')): cyl((3.15+i*.28,Y-.09,1.6),.012,.09,GO,rot=X90); lathe([(.13,0),(.15,.02),(.12,.4),(.10,.62),(.03,.72)],mat(c,.9,fuzz=80),empty((3.15+i*.28,Y-.16,.86)),.55)
    cyl((-1.78,.72,.2),.11,.4,mat('#5aa9f0',.3,.6),r2=.13,bev=.02)
    for i,c in enumerate(('#ff4f86','#ffd23f')): tube([(-1.80+i*.05,.72,.1),(-1.83+i*.1,.72,.78),(-1.80+i*.1,.72,.86),(-1.75+i*.1,.72,.82)],.013,BRN); cyl((-1.825+i*.09,.72,.52),.015,.42,mat(c,.7),r2=.04,rot=(0,(-.05+i*.12),0))
    box((0,-.35,.008),(3.6,1.05,.018),mat('#c23a64',.95,fuzz=70),.008); box((0,-.35,.014),(3.3,.8,.018),mat('#ff9fb6',.95,fuzz=70),.008); box((0,-.35,.018),(3.05,.55,.018),mat('#fff0e2',.95,fuzz=70),.008)
    for x in (-1.6,1.6): lamp(x,-.3,2.12,'#4fd0b4',H,1.2,14)
    plant(3.38,.35,.6,0,'#ffd23f')
    grp('furn')
    leaf(-2.5,Y+.03,.88,2.06,mat('#4f8fe0',.4,.4),1); grp('doorL')
    leaf(2.5,Y+.03,.88,2.06,mat('#b98cf0',.4,.4),-1); grp('doorR')
    def day(): skyw('#ffe2c4','#ffd9b8',.5); area((0,-3.4,2.3),(0,1,1),3,170,'#fff2e2'); area((0,-1,2.7),(0,-1,0),3.4,60,'#ffeedd'); area((5,.0,2.5),(5,0,0),1.4,70,'#fff0d0'); area((-2.5,2.4,2.5),(-2.5,2.4,0),1,28,'#ffffff'); area((2.5,2.4,2.5),(2.5,2.4,0),1,28,'#ffffff')
    def night(): skyw('#2a3568','#1c2550',.10); area((0,-3.4,2.3),(0,1,1),3,9,'#6f8cff'); area((5.6,-.8,2.3),(3,0,.5),1,12,'#7f9cff'); pt((0,-.62,.36),13,'#ff9a3c',.05); pt((0,-.3,.55),6,'#ffb460',.12)
    VAR={'day':(day,0),'night':(night,2)}; CAM=(0,-4.6,1.45,0,1,1.15,27)
# ======================= ДВЕ КОМНАТЫ =======================
if NAME=='rooms':
    H=2.75; Y=1.9; WH=stripes('#5b93e0','#6aa0ea',.14); WA=stripes('#f3a6c4','#f7b5cf',.14); CH=mat('#4f86d6',.85); CA=mat('#ee9abb',.85)
    for s,wm,ws in ((-1,WH,CH),(1,WA,CA)):
        box((s*2.12,-.4,-.05),(4.24,4.6,.1),FL if s<0 else wood('#e8b98c','#d9a273',.17),0); box((s*2.12,-.4,H+.05),(4.24,4.6,.1),mat('#fff6e6',.9),0)
        a,b=sorted((s*.04,s*4.2)); w0,w1=sorted((s*.55,s*1.75)); hole(w0,w1,1.18,2.2,Y,wm,a,b,H); box((s*2.12,Y-.02,.07),(4.16,.05,.14),CR,.012)
        # боковая стена с дверью: y −1.2…−.3
        X=s*4.25; wally(-.3,Y,0,H,ws,X); wally(-2.7,-1.2,0,H,ws,X); wally(-1.2,-.3,2.08,H,ws,X); 
        box((s*5.2,-.75,-.05),(1.9,1.8,.1),FL,0); wally(-1.6,.2,0,H,mat('#ffb48a',.85),s*6.1); wall(*sorted((s*4.3,s*6.1)),0,H,mat('#ffb48a',.85),.1); box((s*5.2,-.75,H),(1.9,1.8,.1),mat('#ffffff',.9),0)
    yard(4.6,.2); grp('shell','A')
    wally(-2.7,Y,0,H,mat('#fff0dc',.85),0,.08); box((0,-.4,.07),(.13,4.6,.14),CR,.012); box((0,-2.7,H/2),(.10,.03,H),mat('#e9d6bd',.8),0); grp('wall')
    for s in (-1,1):
        window(s*1.15,Y,1.2,1.18,2.2,curt='#ffd23f' if s<0 else '#a978e8')
        for yy in (-1.25,-.25): box((s*4.19,yy,1.05),(.08,.11,2.14),CR,.018)
        box((s*4.19,-.75,2.14),(.08,1.1,.12),CR,.018)
        # кровать: изголовье к тонкой стенке
        F=mat('#ff8a5c' if s<0 else '#ffffff',.35,.5); SH=mat('#e9f0ff' if s<0 else '#ffe3ee',.95,fuzz=60); box((s*1.18,1.22,.2),(2.1,1.12,.22),F,.05); box((s*.13,1.22,.45),(.09,1.16,.9),F,.045,seg=10); box((s*2.22,1.22,.3),(.08,1.16,.5),F,.04); box((s*1.18,1.22,.38),(2.0,1.04,.2),SH,.08,seg=10)
        for a in (.2,2.15):
            for b in (.72,1.72): cyl((s*a,b,.05),.035,.1,BRN)
        # тумбочка с лампой
        box((s*2.52,1.62,.26),(.42,.44,.46),WD,.03); box((s*2.52,1.39,.3),(.34,.02,.2),mat('#c98545',.4,.3),.01); ball((s*2.52,1.365,.3),.02,GO); cyl((s*2.52,1.62,.58),.055,.16,mat('#4fd0b4' if s<0 else '#ff6f91',.2,.8),bev=.02); lathe([(.09,.2),(.16,0)],glow('#ffd98a',.5,5.5),empty((s*2.52,1.62,.68)),1)
        cyl((s*1.9,-.55,.012),.95,.024,mat('#ffd98a' if s<0 else '#ffffff',.95,fuzz=60)); cyl((s*1.9,-.55,.018),.75,.026,mat('#ff9f7a' if s<0 else '#d9b0ff',.95,fuzz=60)); lamp(s*2.1,-.5,2.15,'#ffd23f' if s<0 else '#ff6f91',H,.4,3)
    # его: шкаф (пустой, двери отдельно), стол с ноутбуком, плакат, гитара
    CB=mat('#e8935a',.4,.35); x0,x1,y0,y1=-4.12,-2.86,1.14,1.86
    for x in (x0,x1): box((x,(y0+y1)/2,1.08),(.05,.72,2.1),CB,.012)
    for z in (.06,2.12): box(((x0+x1)/2,(y0+y1)/2,z),(x1-x0+.06,.74,.07),CB,.014)
    box(((x0+x1)/2,y1-.01,1.08),(x1-x0,.03,2.1),mat('#8a4c2a',.7),0); cyl(((x0+x1)/2,1.52,1.94),.016,1.2,ST,rot=Y90)
    box((-3.86,-2.02,.72),(.66,1.1,.05),WD,.02)
    for yy in (-2.5,-1.54): box((-3.86,yy,.35),(.6,.05,.7),CR,.012)
    lp=empty((-3.88,-2.02,.75),(0,0,math.pi/2)); box((0,0,.01),(.42,.28,.02),ST,.008,par=lp); l2=empty((0,.14,.02),(-.25,0,0),lp); box((0,0,.14),(.42,.015,.28),DK,.008,par=l2); box((0,-.01,.14),(.38,.004,.24),glow('#7fc4ff',.8,1.5),0,par=l2)
    box((-2.25,Y-.015,1.75),(.55,.02,.75),mat('#ffd23f',.6),.004); ball((-2.25,Y-.028,1.83),(.17,.006,.17),mat('#ff6f5c',.6)); box((-2.25,Y-.028,1.52),(.4,.006,.06),mat('#2f5fa8',.6),0)
    gt=empty((-3.98,.55,.0),(-.16,0,math.pi/2)); ball((0,0,.3),(.2,.055,.2),mat('#d9803a',.2,.8),gt); ball((0,0,.55),(.15,.055,.15),mat('#d9803a',.2,.8),gt); cyl((0,-.052,.42),.055,.012,DK,gt,rot=X90); box((0,-.02,.9),(.05,.03,.6),BRN,.008,par=gt); box((0,-.02,1.24),(.075,.03,.12),BRN,.01,par=gt)
    # её: комод с зеркалом, полка, гирлянда, картины, цветы
    box((3.45,1.62,.45),(1.2,.5,.8),mat('#fff3df',.35,.5),.04)
    for i in range(3):
        for k in (-1,1): box((3.45+k*.29,1.36,.2+i*.24),(.54,.02,.2),mat('#ffd9e6',.35,.5),.012); ball((3.45+k*.29,1.34,.2+i*.24),.018,GO)
    cyl((3.45,1.87,1.42),.36,.03,GO,rot=X90); cyl((3.45,1.85,1.42),.32,.03,mat('#dff2ff',.04,metal=.7),rot=X90)
    for i,(c,h) in enumerate((('#ff6f91',.12),('#7a5cd6',.16),('#ffd23f',.09))): cyl((3.08+i*.12,1.58,.85+h/2),.035,h,mat(c,.2,.8),bev=.01)
    cyl((3.85,1.6,.92),.05,.14,mat('#7fd6f2',.2,.8),r2=.065)
    for i in range(6): a=i*1.1; tube([(3.85,1.6,.95),(3.85+math.cos(a)*.09,1.6+math.sin(a)*.05,1.2)],.006,LEAF[1]); ball((3.85+math.cos(a)*.09,1.6+math.sin(a)*.05,1.22),(.045,.045,.035),mat(('#ff6fae','#ffffff','#ffd95a')[i%3],.5))
    box((2.45,Y-.09,1.62),(.7,.18,.035),WD,.012); books(2.16,Y-.1,1.64,8)
    for i in range(15): u=i/14; ball((.35+u*3.6,Y-.05,2.42-.16*math.sin(u*math.pi*3)**2),.024,glow(('#ffe28a','#ffb0d0','#a8e8ff')[i%3],1.2,7))
    plant(3.85,.6,.9,0,'#ffd98a')
    grp('furn')
    XM=(x0+x1)/2
    for s,n in ((-1,'wdL'),(1,'wdR')):
        c=XM+s*(x1-x0)/4; box((c,y0-.03,1.08),((x1-x0)/2-.01,.04,2.0),CB,.012); box((c,y0-.055,1.55),((x1-x0)/2-.14,.014,.85),mat('#f2a66e',.4,.35),.006); box((c,y0-.055,.56),((x1-x0)/2-.14,.014,.8),mat('#f2a66e',.4,.35),.006); ball((XM+s*.055,y0-.075,1.05),.022,GO); grp(n)
    for s,n,c in ((-1,'doorL','#4f8fe0'),(1,'doorR','#b98cf0')):
        box((s*4.24,-.75,1.035),(.05,.88,2.05),mat(c,.4,.4),.012)
        for z in (.55,1.5): box((s*4.212,-.75,z),(.014,.62,.72),mat(c,.4,.4),.006)
        ball((s*4.17,-.42,1.0),.035,GO); grp(n)
    def day(): skyw('#ffd9b8','#5fb4ff',1.1); sun((-.35,-1,-.62),20,'#ffd9a0'); area((-2.1,-2.9,2.3),(-2.1,1.5,1),2.4,95,'#fff2e2'); area((2.1,-2.9,2.3),(2.1,1.5,1),2.4,95,'#fff2e2'); area((-2.1,-.3,2.7),(-2.1,-.3,0),2.6,34,'#ffeedd'); area((2.1,-.3,2.7),(2.1,-.3,0),2.6,34,'#ffeedd'); area((-5.2,-.7,2.6),(-5.2,-.7,0),1,30,'#ffeedd'); area((5.2,-.7,2.6),(5.2,-.7,0),1,30,'#ffeedd'); area((-3.5,.4,1.6),(-3.5,1.8,1.2),.7,7,'#ffffff')
    def night(): skyw('#3a4a90','#141c48',.16); sun((-.30,-1,-.75),1.7,'#8fb0ff'); area((-2.1,-2.9,2.3),(-2.1,1.5,1),2.4,7,'#7f9cff'); area((2.1,-2.9,2.3),(2.1,1.5,1),2.4,7,'#9a8cff'); pt((-2.52,1.5,.74),14,'#ffb060',.09); pt((2.52,1.5,.74),14,'#ffb080',.09); area((-5.2,-.7,2.6),(-5.2,-.7,0),1,12,'#ffcf90'); area((5.2,-.7,2.6),(5.2,-.7,0),1,12,'#ffcf90')
    def dark(): skyw('#3a4a90','#141c48',.22); sun((-.30,-1,-.75),2.2,'#8fb0ff'); area((-2.1,-2.9,2.3),(-2.1,1.5,1),2.4,13,'#7f9cff'); area((2.1,-2.9,2.3),(2.1,1.5,1),2.4,13,'#9a8cff')
    VAR={'day':(day,0),'night':(night,1),'dark':(dark,2)}; CAM=(0,-6.6,1.6,0,1,1.25,27)
# ======================= ВАННАЯ =======================
if NAME=='bath':
    H=2.7; Y=1.6; T=tile('#7fd6f2','#a5e6fa','#ffffff',.2); room(-2,2.1,-2.6,Y,H,T,tile('#fff3df','#ffd9e6','#ffffff',.3,(0,0,0),.2),mat('#8fdcf4',.3)); grp('shell','A')
    # ванна: чаша
    EN=mat('#ffffff',.1,.9); fuse_r=[(-.55,.06),(.62,.06)]
    lathe([(.60,.10),(.78,.14),(.92,.35),(.98,.56),(1.02,.60),(.99,.62),(.93,.60),(.88,.5),(.80,.30),(.55,.24)],EN,empty((-.85,1.08,0)),.44)
    for x in (-1.45,-.25):
        for y in (.85,1.3): ball((x,y,.06),(.05,.05,.07),GO)
    tube([(-1.75,1.5,1.0),(-1.75,1.5,2.2),(-1.70,1.42,2.32),(-1.5,1.2,2.34)],.018,ST); lathe([(.11,0),(.10,.02),(.03,.06)],ST,empty((-1.42,1.12,2.27)),1); tube([(-1.75,1.5,1.0),(-1.75,1.36,1.0)],.02,ST); ball((-1.75,1.5,1.0),.05,ST)
    # раковина, зеркало, полка
    box((1.15,1.32,.84),(.72,.5,.16),EN,.07); cyl((1.15,1.4,.4),.09,.78,EN); tube([(1.15,1.52,.9),(1.15,1.52,1.08),(1.15,1.42,1.12),(1.15,1.36,1.06)],.018,ST); box((1.15,Y-.02,1.72),(.78,.03,.86),PNK,.06); box((1.15,Y-.04,1.72),(.68,.02,.76),mat('#d9f4ff',.05,metal=.6),.04); box((1.15,Y-.09,1.22),(.7,.16,.03),W,.01)
    cyl((.93,Y-.09,1.3),.035,.12,mat('#ffd23f',.2,.7)); 
    # стиралка, корзина, полотенце, коврик, уточка, дверь справа
    box((1.78,.35,.42),(.58,.6,.82),EN,.04); cyl((1.478,.35,.42),.2,.03,ST,rot=Y90); cyl((1.47,.35,.42),.155,.03,mat('#4a7fa8',.05,.9),rot=Y90); box((1.48,.35,.77),(.01,.5,.1),mat('#cfe0ff',.3),.004)
    for i in range(3): box((1.78,.35,.87+i*.06),(.42,.34,.055),mat(('#ff9fb6','#fff0e2','#4fd0b4')[i],.95,fuzz=80),.022)
    cyl((-.75,.1,.012),.55,.024,mat('#ffffff',.95,fuzz=60)); cyl((-.75,.1,.018),.4,.026,mat('#ffb0d0',.95,fuzz=60))
    tube([(.18,Y-.07,1.35),(.55,Y-.07,1.35)],.012,ST); box((.36,Y-.075,1.1),(.3,.03,.5),mat('#ff6f91',.95,fuzz=80),.012); box((.36,Y-.095,.92),(.3,.01,.04),W,.004)
    dk=mat('#ffd23f',.3,.6); ball((.02,1.3,.665),(.07,.05,.045),dk); ball((-.045,1.3,.725),.036,dk); ball((-.085,1.3,.72),(.018,.014,.007),mat('#ff8a3c',.4))
    lamp(.3,.0,2.2,'#ffffff',H,2,12); window_z=0
    box((2.04,-.95,1.03),(.05,.9,2.06),mat('#ff8a5c',.4,.4),.012); ball((1.99,-.6,1.0),.035,GO)
    for yy in (-1.48,-.42): box((2.05,yy,1.05),(.08,.11,2.14),CR,.018)
    box((2.05,-.95,2.14),(.08,1.17,.12),CR,.018); grp('furn')
    # короткая шторка на штанге (видно голову)
    cyl((-.85,.54,1.33),.014,2.05,ST,rot=Y90); C1,C2=mat('#fff3df',.6),mat('#ff8fa8',.6)
    for i in range(26): x=-1.84+i*.079; cyl((x,.53+.022*(1 if i%2 else -1),.90),.046,.84,(C1,C2)[(i//2)%2],bev=0)
    for i in range(9): bpy.ops.mesh.primitive_torus_add(major_radius=.03,minor_radius=.005); fin(bpy.context.object,GO).location=(-1.8+i*.24,.54,1.33); bpy.context.object.rotation_euler=Y90
    grp('curtain')
    def day(): skyw('#e8fbff','#cfeeff',.7); area((0,-2.9,2.2),(0,1.4,1),2.4,110,'#fff6ec'); area((0,-.4,2.6),(0,-.4,0),2.4,55,'#ffffff')
    VAR={'day':(day,0)}; CAM=(0,-3.9,1.45,0,1,1.1,26)
# ======================= ЛЕСТНИЦА =======================
if NAME=='stairs':
    H=3.0; Y=1.1; WL=mat('#8fd6b8',.85); LW=mat('#4aa98c',.5,.3); CN=mat('#d8d3e0',.7); S0=-.55; N=9; RI,RU=.165,.30
    wall(-4.4,-2.9,-1.9,H,WL,Y); wall(-2.9,-1.7,-1.9,1.25,WL,Y); wall(-2.9,-1.7,2.4,H,WL,Y); wall(-1.7,.65,-1.9,H,WL,Y); wall(.65,1.55,2.08,H,WL,Y); wall(1.55,3.3,-1.9,H,WL,Y); wally(-2.4,Y,-1.9,H,mat('#7fcbab',.85),3.35); wally(-2.4,Y,-1.9,H,mat('#7fcbab',.85),-4.45)
    box((1.42,-.55,-.06),(3.95,3.5,.12),tile('#f2e6d8','#d98a6a','#ffffff',.4,(0,0,0),.3),0); box((-.5,-.6,H+.05),(8,3.8,.1),mat('#ffffff',.9),0)
    for i in range(N): x=S0-RU*(i+.5); z=-RI*(i+1); box((x,.35,z-.09),(RU+.02,1.42,.18),CN,.012); box((x,.35,z-.02),(RU+.05,1.44,.045),mat('#f1edf6',.5,.2),.015)
    zb=-RI*(N+1); box((S0-RU*N-.7,-.55,zb-.06),(1.7,3.5,.12),tile('#f2e6d8','#d98a6a','#ffffff',.4,(0,0,0),.3),0)
    box((1.42,Y-.012,.55),(3.76,.02,1.1),LW,0) if False else None
    for a,b in ((-.5,.6),(1.6,3.3)): box(((a+b)/2,Y-.012,.55),(b-a,.02,1.1),LW,.004)
    box((1.1,1.7,-.05),(1.6,1.2,.1),FL,0); wall(.2,2,0,2.6,mat('#ffb48a',.85),2.3); wally(1.2,2.3,0,2.6,mat('#ffb48a',.85),.3); wally(1.2,2.3,0,2.6,mat('#ffb48a',.85),1.95); box((1.1,1.75,2.6),(1.7,1.2,.1),mat('#fff6e6',.9),0)
    yard(4.4,.6); grp('shell','A')
    window(-2.3,Y,1.2,1.25,2.4); casing(1.1,Y,.9,2.08,mat('#a9673a',.4,.3)); box((1.1,.65,.012),(.8,.5,.022),mat('#5a6b4a',.95,fuzz=60),.008)
    # перила со стороны зрителя
    RR=mat('#e2584a',.3,.6); 
    for i in range(N+1): x=S0-RU*i; cyl((x,-.42,-RI*i+.42),.016,.86,mat('#2f7d6a',.4,.4))
    tube([(S0+.02,-.42,.86),(S0-RU*N*.5,-.42,.86-RI*N*.5),(S0-RU*N,-.42,.86-RI*N)],.034,RR); cyl((S0+.03,-.42,.46),.045,.92,RR); ball((S0+.03,-.42,.97),.065,GO)
    for i in range(5): cyl((S0+.03,-.72-i*.3,.42),.016,.86,mat('#2f7d6a',.4,.4))
    tube([(S0+.03,-.42,.86),(S0+.03,-1.2,.86),(S0+.03,-2.3,.86)],.034,RR)
    for i in range(3):
        for k in range(2): box((2.05+i*.30,Y-.06,1.52+k*.24),(.27,.1,.21),mat(('#5aa9f0','#ffd23f','#ff8a5c')[(i+k)%3],.35,.5),.015); box((2.05+i*.30,Y-.115,1.56+k*.24),(.16,.006,.02),DK,0)
    plant(2.95,.6,.95,0,'#ff8a5c'); cyl((1.75,Y-.015,1.35),.035,.03,W,rot=X90); cyl((1.75,Y-.033,1.35),.018,.02,mat('#e2283f',.3),rot=X90); cyl((.42,Y-.03,1.75),.10,.03,W,rot=X90)
    ball((.9,.3,2.92),(.2,.2,.07),glow('#fff2cc',2.5,8)); grp('furn')
    leaf(1.1,Y+.03,.88,2.06,mat('#e2584a',.4,.4),-1,1); grp('doorL')
    def day(): skyw('#ffd9b8','#5fb4ff',1.0); sun((.55,-1,-.62),16,'#ffd9a0'); area((0,-3.2,2.4),(0,1,.6),3,150,'#fff2e2'); area((0,-.6,2.95),(0,-.6,0),3,45,'#ffeedd'); area((1.1,1.8,2.5),(1.1,1.8,0),.8,22,'#fff0d0')
    VAR={'day':(day,0)}; CAM=(-.6,-5.2,1.4,-.6,1,.75,27)
# ======================= ИНСТИТУТ =======================
if NAME=='uni':
    H=3.0; Y=2.4; WL=mat('#ffe2a8',.85); box((0,-.4,-.05),(7,5.6,.1),wood('#d9a273','#c98f5e',.2),0); box((0,-.4,H+.05),(7,5.6,.1),mat('#ffffff',.9),0); wall(-3.5,3.5,0,H,WL,Y); wally(-3.2,Y,0,H,mat('#ffd48a',.85),3.55); wally(-3.2,-1.4,0,H,mat('#ffd48a',.85),-3.55); wally(-1.4,1.6,0,.95,mat('#ffd48a',.85),-3.55); wally(-1.4,1.6,2.4,H,mat('#ffd48a',.85),-3.55); wally(1.6,Y,0,H,mat('#ffd48a',.85),-3.55); yard(5,0); box((-7,0,.4),(1,6,3),mat('#54c96b',.8),.4); grp('shell','A')
    box((0,Y-.03,1.75),(3.3,.05,1.25),WD,.02); box((0,Y-.06,1.75),(3.1,.03,1.08),mat('#2f7d5a',.7),.01); box((0,Y-.12,1.1),(3.0,.12,.04),WD,.01)
    CH=mat('#f4fff8',.9)
    tube([(-1.2,Y-.08,1.55),(-1.0,Y-.08,2.0),(-.8,Y-.08,1.55)],.011,CH); tube([(-1.1,Y-.08,1.72),(-.9,Y-.08,1.72)],.011,CH); tube([(-.5,Y-.08,1.8),(-.3,Y-.08,1.8)],.011,CH); tube([(-.4,Y-.08,1.7),(-.4,Y-.08,1.9)],.011,CH); tube([(.05,Y-.08,1.62),(.05,Y-.08,1.98),(.22,Y-.08,1.9),(.05,Y-.08,1.8),(.25,Y-.08,1.7),(.05,Y-.08,1.62)],.011,CH); tube([(.55,Y-.08,1.84),(.8,Y-.08,1.84)],.011,CH); tube([(.55,Y-.08,1.74),(.8,Y-.08,1.74)],.011,CH); tube([(1.2,Y-.08,1.6),(1.0,Y-.08,1.85),(1.1,Y-.08,1.97),(1.2,Y-.08,1.86),(1.3,Y-.08,1.97),(1.4,Y-.08,1.85),(1.2,Y-.08,1.6)],.011,CH)
    for yy in (-1.4,.1,1.6): box((-3.5,yy,1.68),(.12,.07,1.5),CR,.014)
    for z in (.95,2.4): box((-3.48,.1,z),(.16,3.1,.07),CR,.014)
    for yy in (1.1,-.55):
        for x in (-1.55,1.55): box((x,yy,.72),(2.3,.5,.05),WD,.02); box((x,yy-.2,.42),(2.2,.03,.5),mat('#7fc4ff',.4,.4),.01); [box((x+s*1.05,yy,.36),(.05,.42,.7),CR,.012) for s in (-1,1)]
    books(1.9,1.1,.75,4); box((-1.1,1.1,.76),(.3,.22,.03),mat('#ff6f91',.6),.006,rot=(0,0,.2)); box((-2.1,-.55,.76),(.3,.22,.03),mat('#4fd0b4',.6),.006,rot=(0,0,-.2)); cyl((3.0,Y-.02,2.3),.2,.05,PNK,rot=X90); cyl((3.0,Y-.05,2.3),.165,.02,W,rot=X90); box((3.0,Y-.065,2.35),(.012,.008,.12),DK,0); plant(3.1,1.9,1.1,0,'#7a5cd6'); grp('furn')
    def day(): skyw('#ffd9b8','#5fb4ff',1.2); sun((1,-.25,-.55),16,'#ffdca8'); area((0,-3.4,2.6),(0,1.5,1),3,150,'#fff2e2'); area((0,0,2.95),(0,0,0),3.4,60,'#ffffff')
    VAR={'day':(day,0)}; CAM=(0,-4.6,1.6,0,2,1.2,26)
# ======================= МАГАЗИН =======================
if NAME=='shop':
    H=3.0; Y=2.0; room(-3.3,3.3,-2.8,Y,H,mat('#ffe9c9',.85),tile('#ffffff','#ffe2ea','#e8d9e8',.45,(0,0,0),.15),mat('#ffd98a',.85)); grp('shell','A'); random.seed(9)
    for bx in (-2.1,-.2):
        box((bx,1.72,1.1),(1.75,.46,2.2),mat('#5aa9f0',.4,.4),.02)
        for k in range(4):
            z=.32+k*.5; box((bx,1.46,z-.03),(1.68,.34,.04),W,.008); x=bx-.76
            while x<bx+.74:
                c=random.choice(('#ff4f5e','#ffd23f','#4fd0b4','#7a5cd6','#ff8a5c','#ff6f91','#54c96b')); w=random.uniform(.09,.15); h=random.uniform(.17,.32)
                if random.random()<.5: box((x+w/2,1.42,z+h/2),(w,.12,h),mat(c,.35,.4),.012); box((x+w/2,1.357,z+h*.5),(w*.7,.004,h*.35),W,0)
                else: cyl((x+w/2,1.42,z+h/2),w/2,h,mat(c,.3,.5),bev=.012); cyl((x+w/2,1.42,z+h/2),w/2+.002,h*.4,W,bev=0)
                x+=w+.02
    box((2.05,.2,.45),(1.5,.7,.9),mat('#ff6f5c',.35,.5),.05); box((2.05,.2,.92),(1.6,.8,.05),WD,.02); box((2.45,.3,1.07),(.36,.3,.24),DK,.03,rot=(-.2,0,0)); box((2.45,.45,1.32),(.34,.04,.24),glow('#bfe4ff',1.4,1.4),.01,rot=(-.2,0,0)); box((1.6,.05,.96),(.16,.12,.05),DK,.012)
    box((2.1,Y-.03,2.0),(1.7,.05,.5),mat('#e2283f',.4,.4),.03); box((2.1,Y-.06,2.0),(1.2,.02,.12),W,.01); lamp(2.0,.2,2.2,'#ff6f91',H,3,8); lamp(-1.1,.1,2.2,'#4fd0b4',H,3,8)
    cyl((-2.9,.4,.3),.22,.6,mat('#54c96b',.4,.4),r2=.26); [ball((-2.9+.13*math.cos(i*1.3),.4+.13*math.sin(i*1.3),.63+.03*(i%2)),.085,mat(('#ff8a3c','#e2283f','#ffd23f')[i%3],.3,.5)) for i in range(7)]; grp('furn')
    def day(): skyw('#ffffff','#e8f4ff',.6); area((0,-3.2,2.6),(0,1.5,1),3,150,'#fff6ec'); area((0,0,2.95),(0,0,0),3.4,80,'#ffffff')
    VAR={'day':(day,0)}; CAM=(0,-4.4,1.5,0,2,1.15,26)
# ======================= ОФИС АГЕНТА =======================
if NAME=='office':
    H=2.8; Y=1.6; WL=mat('#3f4f9a',.85); box((0,-.6,-.05),(5.4,4.4,.1),mat('#6a4a8a',.9,fuzz=60),0); box((0,-.6,H+.05),(5.4,4.4,.1),mat('#ffffff',.9),0); hole(-2.1,-.5,1.0,2.2,Y,WL,-2.7,2.7,H); wally(-2.8,Y,0,H,mat('#36448a',.85),-2.75); wally(-2.8,Y,0,H,mat('#36448a',.85),2.75); yard(4.5,.2); grp('shell','A')
    window(-1.3,Y,1.6,1.0,2.2); box((.0,.2,.74),(2.1,.8,.06),WD,.025); box((0,-.12,.38),(1.95,.05,.7),mat('#c98545',.4,.3),.02); [box((s*.98,.2,.36),(.06,.7,.72),mat('#c98545',.4,.3),.015) for s in (-1,1)]
    box((.65,.3,1.02),(.5,.04,.34),DK,.02,rot=(0,0,-.35)); cyl((.65,.32,.82),.02,.12,DK); cyl((.65,.32,.775),.1,.02,DK); [box((-.72,.15,.785+i*.02),(.24,.32,.018),mat(c,.8),.002,rot=(0,0,.12*i)) for i,c in enumerate(('#ffffff','#ffd98a','#ffffff','#ff9fb6'))]; box((-.2,-.08,.80),(.3,.05,.07),GO,.01)
    # щит с ключами и картинки домов
    box((1.3,Y-.03,1.65),(1.5,.05,1.0),WD,.02); box((1.3,Y-.06,1.65),(1.38,.02,.88),mat('#fff3df',.8),.005)
    for i in range(6):
        for k in range(3): x=.78+i*.21; z=1.98-k*.28; ball((x,Y-.09,z),.012,GO); cyl((x,Y-.08,z-.045),.022,.008,(GO,ST)[(i+k)%2],rot=X90,bev=0); box((x,Y-.08,z-.1),(.01,.008,.08),(GO,ST)[(i+k)%2],0); box((x+.028,Y-.08,z-.07),(.035,.006,.05),mat(('#ff6f91','#4fd0b4','#ffd23f')[(i*2+k)%3],.4),.003)
    plant(2.3,.9,1.0,0,'#ffb02e'); box((-2.4,1.2,.65),(.5,.6,1.3),mat('#8a9ad8',.4,.4),.03); [box((-2.4,.89,.25+i*.4),(.42,.02,.34),mat('#a0b0ea',.4,.4),.01) for i in range(3)]; lamp(0,.2,2.15,'#ffb02e',H,2,10); grp('furn')
    def day(): skyw('#ffd9b8','#5fb4ff',1.1); sun((.5,-1,-.6),14,'#ffd9a0'); area((0,-3.0,2.3),(0,1,1),2.4,110,'#fff2e2'); area((0,-.4,2.75),(0,-.4,0),2.6,40,'#ffeedd')
    VAR={'day':(day,0)}; CAM=(0,-3.4,1.4,0,1,1.15,27)
# ======================= УЛИЦА =======================
if NAME=='street':
    gr=mat('#7cc96a',.9); box((0,0,-.1),(60,40,.2),gr,0); box((0,-2.2,.0),(60,2.6,.06),mat('#6b6880',.9),0); box((0,-.5,.02),(60,.9,.12),mat('#e0d6cf',.8),.02)
    BW=tile('#f0906a','#e88460','#ffd2b0',.35); box((0,3,4.6),(7.4,3.4,9.2),BW,0); box((0,3,9.3),(7.8,3.8,.35),CR,.05); box((0,1.32,.5),(7.42,.1,1.0),mat('#9a8fb0',.8),.02); cyl((-2.2,3,9.8),.3,1.0,mat('#c95a48',.7)); cyl((2.0,3.4,9.8),.3,1.2,mat('#c95a48',.7))
    for s in (-1,1): 
        for k in range(5): box((s*3.72,1.3,.9+k*1.8),(.2,.2,.9),CR,.03)
    for k in range(1,5): box((0,1.28,.55+k*1.72),(7.4,.08,.09),CR,.02)
    for i in range(-3,4):
        for k,(xx,h,c) in enumerate(()): pass
    for xx,w,h,c in ((-9,6.5,6.5,'#ffd98a'),(9.2,6.5,7.6,'#8fc7ff'),(-16.5,6,8.5,'#ff9fb6'),(16.8,6,6,'#b9a6f0')):
        box((xx,6,h/2),(w,4,h),mat(c,.85),.05); box((xx,6,h+.12),(w+.4,4.4,.25),CR,.04)
    grp('shell','A')
    WG=[]
    for k in range(5):
        for i in range(5):
            x=-2.7+i*1.35; z=1.35+k*1.72
            if k==0 and i==2: continue
            box((x,1.26,z),(.86,.1,1.1),CR,.02); box((x,1.17,z-.6),(1.0,.22,.07),CR,.015)
            if (i+k)%3==0: box((x,1.13,z-.48),(.8,.16,.16),mat('#c95a48',.7),.02); [ball((x-.3+j*.15,1.12,z-.36),(.09,.08,.08),mat(('#ff6fae','#ffd95a','#4cc45c')[j%3],.6)) for j in range(5)]
    box((0,1.22,1.05),(1.1,.14,2.1),CR,.03); box((0,1.13,1.02),(.84,.06,1.96),mat('#2f7d5a',.4,.4),.02); ball((.3,1.07,1.0),.04,GO); box((0,.85,2.28),(1.7,.9,.1),mat('#d9574a',.6),.03); [box((0,.75-j*.25,.05+.0*j+(2-j)*.07),(1.5,.3+.0,.12+(2-j)*.14),mat('#e0d6cf',.8),.015) for j in range(2)]
    for x,s in ((-5.2,1.1),(5.3,1.2),(-7.6,.9),(7.9,.9)): cyl((x,.5,.9*s),.13*s,1.8*s,BRN,r2=.09*s); ball((x,.5,2.5*s),(1.0*s,1.0*s,.95*s),mat('#54c96b',.8)); ball((x+.6*s,.2,2.1*s),(.7*s,.7*s,.6*s),mat('#3fb45a',.8)); ball((x-.55*s,.3,2.2*s),(.65*s,.65*s,.6*s),mat('#6cd67f',.8))
    for x in (-3.9,3.9): cyl((x,-.7,1.6),.05,3.2,DK); ball((x,-.7,3.3),(.17,.17,.2),glow('#ffe7a8',.8,0 if False else 9)); cyl((x,-.7,3.5),.14,.05,DK)
    box((-2.2,-.45,.42),(1.3,.35,.06),WD,.02); box((-2.2,-.28,.68),(1.3,.05,.28),WD,.02); [box((-2.2+s*.5,-.45,.2),(.06,.3,.4),DK,.01) for s in (-1,1)]
    for xx,w,h,c in ((-9,6.5,6.5,0),(9.2,6.5,7.6,0)): [box((xx-2+i*1.35,3.96,1.2+k*1.6),(.72,.06,.95),CR,.01) for i in range(4) for k in range(int(h//1.6))]
    grp('furn')
    for k in range(5):
        for i in range(5):
            if k==0 and i==2: continue
            x=-2.7+i*1.35; z=1.35+k*1.72; [box((x+s*.2,1.2,z),(.35,.03,.94),glow('#ffcf7a',.35,3.2) if (i*3+k*5)%4!=0 else mat('#7fb4e0',.1,.8),.008) for s in (-1,1)]
    for xx,h in ((-9,6.5),(9.2,7.6)): [box((xx-2+i*1.35,3.92,1.2+k*1.6),(.6,.03,.82),glow('#ffcf7a',.35,2.6) if (i+k*2)%3 else mat('#7fb4e0',.1,.8),0) for i in range(4) for k in range(int(h//1.6))]
    grp('win')
    def day(): skyw('#ffe2c4','#5fb4ff',1.3); sun((.45,.8,-.62),5.5,'#ffe2b8',.02)
    def night(): skyw('#3d3a86','#10163c',.30); sun((-.5,.7,-.7),.35,'#8fb0ff',.05); [pt((x,-1.0,3.2),110,'#ffc070',.15) for x in (-3.9,3.9)]
    VAR={'day':(day,0),'night':(night,1)}; CAM=(0,-15,3.4,0,3,4.4,30)
# ======================= ХОЛОДИЛЬНИК ВНУТРИ =======================
if NAME=='fridge':
    IN=mat('#eaf6ff',.25,.4); RD=mat('#ff6f7d',.2,.9); wall(-3,3,0,3,mat('#c3b5ff',.8),.95); box((0,0,-.05),(6,4,.1),FL,0); grp('shell','A')
    for s in (-1,1): box((s*.47,.35,.98),(.08,.74,1.86),RD,.035)
    for z in (.09,1.88): box((0,.35,z),(1.0,.74,.09),RD,.035)
    box((0,.68,.98),(.88,.04,1.8),IN,0); [box((s*.425,.34,.98),(.012,.66,1.74),IN,0) for s in (-1,1)]; box((0,.34,1.832),(.86,.66,.012),IN,0); box((0,.34,.142),(.86,.66,.012),IN,0)
    for z in (.62,1.0,1.38): box((0,.36,z),(.84,.58,.022),mat('#bfe6fa',.1,.8),.006); box((0,.07,z),(.84,.018,.034),W,.006)
    box((0,.3,.34),(.80,.5,.34),mat('#d5efff',.15,.8),.03); box((0,.05,.42),(.3,.02,.04),W,.008); box((0,.5,1.80),(.3,.1,.03),glow('#ffffff',6,6),.01)
    dr=empty((-.51,-.02,0),(0,0,-1.95)); box((.49,0,.98),(.98,.10,1.86),RD,.045,par=dr); box((.49,.055,.98),(.86,.03,1.74),IN,.012,par=dr)
    for z in (.5,.95,1.4): box((.49,.12,z),(.80,.12,.02),W,.006,par=dr); box((.49,.18,z+.05),(.80,.012,.10),mat('#bfe6fa',.1,.8),.005,par=dr)
    for i,(c,h) in enumerate((('#54c96b',.26),('#ffb02e',.22),('#e2283f',.2),('#fff3df',.28))): cyl((.2+i*.18,.12,.51+h/2),.045,h,mat(c,.25,.6),dr,bev=.012); cyl((.2+i*.18,.12,.53+h),.022,.05,W,dr)
    for i in range(5): ball((.24+i*.12,.12,1.0),(.04,.04,.05),mat('#fff0dc',.5),dr)
    grp('furn')
    def day(): skyw('#ffe2c4','#cfe0ff',.45); area((0,-3.0,2.2),(0,.5,1),2.2,70,'#fff2e2'); area((0,.10,1.78),(0,.5,.6),.5,9,'#eaf6ff')
    VAR={'day':(day,0)}; CAM=(0,-2.4,1.15,0,1,1.0,32)
# ======================= КУХНЯ ВЕЧЕРОМ =======================
if NAME=='kitchen_eve':
    a=sys.argv; sys.argv=['kitchen.py','set']; src=open('src/blender/kitchen.py').read(); src=src[src.index("CR=mat("):src.index("# ---- свет")]; 
    _g=grp; grp=lambda n:_g({'shell':'shell','furn':'furn','props':'props'}[n],{'shell':'A','furn':'B','props':'C'}[n]); NS=dict(globals()); NS['grp']=grp; exec(src,NS); sys.argv=a
    def night(): skyw('#ff9a78','#4a3f98',.35); sun((-.62,-1,-.30),3.2,'#ff9a5c'); pt((2.05,.75,2.28),75,'#ffc880',.10); pt((-.25,.4,2.28),75,'#ffc880',.10); area((0,-3.2,2.4),(0,1.5,1),2.6,30,'#ffd2b0'); area((-2.1,3.4,2.5),(-2.1,3.4,0),.9,10,'#ffe8c8'); area((.8,2.2,1.55),(.8,2.2,.9),.6,8,'#ffd9a0')
    VAR={'night':(night,0)}; CAM=(0,-3.6,1.55,0,1.5,1.1,26)
METEL=NAME in ('cabin','mount','canteen','bus')
if METEL: exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'metel_places.py')).read())
# ======================= РЕНДЕР / ЗАПЕКАНИЕ =======================
r=sc.render; r.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.max_bounces=6; c.sample_clamp_indirect=4; c.use_denoising=True
def light(v):
    for o in list(sc.collection.all_objects):
        if o.type=='LIGHT': bpy.data.objects.remove(o,do_unlink=True)
    f,gi=VAR[v]; f()
    for m,d,n in GLOW: m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=d if gi==0 else n if gi==1 else 0
def cam(loc,to,lens):
    cd=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cd); sc.collection.objects.link(co); co.location=loc; co.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); cd.lens=lens; sc.camera=co; return cd
if MODE=='still':
    out,v,Wd,SP=sys.argv[3],sys.argv[4],int(sys.argv[5]),int(sys.argv[6]); q=[float(x) for x in sys.argv[7].split(',')] if len(sys.argv)>7 else CAM
    light(v); cam(q[:3],q[3:6],q[6]); r.resolution_x=Wd; r.resolution_y=Wd*9//16; c.samples=SP; r.filepath=os.path.abspath(out); sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Punchy'; sc.view_settings.exposure=.3 if v=='day' else .9; t=time.time(); bpy.ops.render.render(write_still=True); print('RENDER',NAME,v,round(time.time()-t))
else:
    R=int(sys.argv[3]) if len(sys.argv)>3 else 2048; SP=int(sys.argv[4]) if len(sys.argv)>4 else 40; D='public/metel/3d/' if METEL else 'public/sosedka/3d/'; sc.view_settings.view_transform='Standard'; J={}
    for k,ob in G.items():
        ms=[o for o in ob if o.type in('MESH','CURVE')]; bpy.ops.object.select_all(action='DESELECT')
        for o in ms: o.select_set(True)
        bpy.context.view_layer.objects.active=ms[0]; bpy.ops.object.convert(target='MESH'); bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
        bpy.context.view_layer.objects.active=next(o for o in bpy.context.selected_objects if o.type=='MESH'); bpy.ops.object.join(); o=bpy.context.object; o.name=k; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); J[k]=o
        while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
        o.data.uv_layers.new(name='UVMap')
    AT={}
    for k,o in J.items(): AT.setdefault(ATL[k],[]).append(o)
    def pick(os_):
        bpy.ops.object.select_all(action='DESELECT')
        for o in os_: o.select_set(True)
        bpy.context.view_layer.objects.active=os_[0]
    for A,os_ in AT.items(): pick(os_); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.0012); bpy.ops.object.mode_set(mode='OBJECT')
    c.samples=SP; img={}; ms={A:{s.material for o in os_ for s in o.material_slots} for A,os_ in AT.items()}
    for k in ('drift','snowdoor'):
        if k in J: J[k].visible_shadow=J[k].visible_diffuse=J[k].visible_glossy=False  # убираемый снег не затемняет то, что под ним
    for v in VAR:
        light(v)
        for A,os_ in AT.items():
            t=time.time(); im=bpy.data.images.new(A+v,R,R,float_buffer=True,alpha=False)
            for m in ms[A]: n=m.node_tree.nodes; q=n.get('BAKE') or n.new('ShaderNodeTexImage'); q.name='BAKE'; q.image=im; n.active=q
            pick(os_); bpy.ops.object.bake(type='COMBINED',margin=10,use_clear=True); im.filepath_raw=os.path.abspath(f'out/bk_{NAME}_{A}_{v}.exr'); im.file_format='OPEN_EXR'; im.save(); print('ЗАПЕЧЕНО',NAME,A,v,round(time.time()-t),flush=True)
    for k,o in J.items():
        o.data.materials.clear(); o.data.materials.append(mat('#ffffff'))
        for p in o.data.polygons: p.material_index=0
    pick(list(J.values())); bpy.ops.export_scene.gltf(filepath=D+NAME+'.glb',use_selection=True,export_yup=True,export_animations=False); print('ГОТОВО',NAME,os.path.getsize(D+NAME+'.glb')//1024,'КБ',flush=True)
