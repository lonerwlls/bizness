# Герои в ПРЕЖНЕМ стиле (без ног и рук, летающие кисти, гладкие крупные формы), но выглядят на 20 лет.
# python src/blender/students.py out.png 1920 40 [face|both]
import sys,os; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
OUT,W,SP=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); VIEW=sys.argv[4] if len(sys.argv)>4 else 'both'
sys.argv=['kitchen.py','set']; exec(open(os.path.join(HERE,'kitchen.py')).read())
import bmesh
def real(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; bpy.ops.object.convert(target='MESH'); return bpy.context.object
def student(g,loc,ry,HL,HR,tilt,gaze,mouth,lid):
    f=g=='f'; R=empty(loc,(0,0,ry)); skin=SK2 if f else SK; top=mat('#ffc21f',.8,fuzz=95) if f else mat('#5aa9f0',.85,fuzz=110); low=mat('#33589c',.8,fuzz=140) if f else mat('#4a5164',.85,fuzz=120)
    k=.70
    S=[(0,.185),(.02,.20),(.2,.212),(.42,.238),(.52,.236),(.72,.183),(.88,.205),(1.0,.212),(1.07,.185),(1.12,.115),(1.15,.07)] if f else [(0,.20),(.02,.215),(.2,.225),(.45,.236),(.7,.252),(.9,.286),(1.02,.296),(1.10,.268),(1.16,.17),(1.19,.09)]
    cutz=.44 if f else .36
    def wd(z):
        for (z0,a),(z1,b) in zip(S,S[1:]):
            if z0<=z<=z1: return a+(b-a)*(z-z0)/(z1-z0)
    loft([(z,w,w*k*1.04,w*k*1.04,0,.92) for z,w in S if z<cutz]+[(cutz+.03,wd(cutz)*.97,wd(cutz)*k,wd(cutz)*k,0,.92)],low,R)
    up=[(cutz,wd(cutz)+.012)]+[(z,w+.006) for z,w in S if z>cutz+.03]; T=[loft([(z,w,w*k*1.04,w*k*1.04,0,.92) for z,w in up])]
    if f: T+=[B((s*.082,-.106,.905),(.080,.072,.078)) for s in (-1,1)]
    T=fuse(T,top,R,.011,10 if f else 5); w=wd(cutz)+.006
    lock([(math.cos(a)*(w-.008),math.sin(a)*(w-.008)*k*1.03,cutz+.016,1) for a in [math.tau*i/32 for i in range(33)]],top,R,.014)
    n=.098 if f else .125; lock([(math.cos(a)*n,math.sin(a)*n*.8,(1.125 if f else 1.165),1) for a in [math.tau*i/20 for i in range(21)]],top if f else mat('#ffffff',.7),R,.030 if f else .022)
    cyl((0,0,1.17 if f else 1.2),.075 if f else .098,.16,skin,R,bev=0)
    if not f: tee_print(T,R,os.path.abspath(D+'dino.png'),.56,.90,.40)
    for s in (-1,1):
        q=empty((s*.10,-.175,.045),(0,0,s*.14),R); q.scale=(.86,.92,.9); box((0,0,.035),(.15,.25,.1),mat('#ffffff' if f else '#f6f6f2',.4,.2),.045,par=q); box((0,-.005,-.02),(.16,.265,.045),mat('#ff7a9c' if f else '#dfe4ee',.5),.02,par=q)
        for i in range(3): box((0,-.03-i*.032,.083-i*.008),(.075,.012,.012),mat('#e2445c' if not f else '#ff9ab8',.5),.005,par=q)
    # ---- голова: тот же скруглённый кубик, но вытянутый и с подбородком
    h=empty((0,-.005,1.44 if f else 1.485),tilt,R); hd=real(box((0,0,0),(.47 if f else .49,.44,.54 if f else .55),skin,.165,seg=14))
    for v in hd.data.vertices:
        t=max(0,min(1,(.04-v.co.z)/.31)); u=t*t*(3-2*t); v.co.x*=1-u*(.30 if f else .17); v.co.y*=1-u*.10*(1 if v.co.y>0 else .35)
    hd.parent=h; hd.location=(0,0,0)
    def fc(x,z,d=0): return surf(hd,x,z,d)
    ir=mat('#3f9c62' if f else '#6b3d1f',.2,.8)
    for s in (-1,1):
        ball((s*.243,.02,-.02),(.03,.05,.066),skin,h,(0,0,0)); ex,ez=s*.102,.035; a,b=(.063,.066) if f else (.059,.058); e=empty((ex,fc(ex,ez).y+.012,ez),(0,0,0),h)
        ball((0,0,0),(a,.040,b),mat('#ffffff',.12,.6),e); p=empty((gaze[0]*a*.42,-.0325+abs(gaze[0])*.004,gaze[1]*b*.4),(0,0,gaze[0]*.35),e)
        ball((0,0,0),(a*.63,.0125,a*.67),ir,p); ball((0,-.0055,0),(a*.38,.0095,a*.42),mat('#050505',.1,1),p); ball((-a*.2,-.0135,a*.26),(a*.16,.0035,a*.18),mat('#ffffff',.2,emit=2),p); ball((a*.2,-.0125,-a*.22),(a*.075,.003,a*.08),mat('#ffffff',.2,emit=2),p)
        # верхнее веко — взрослый взгляд
        L=real(ball((0,0,0),(a*1.07,.046,b*1.07),skin)); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); m=bmesh.new(); m.from_mesh(L.data); cz=lambda x:b*(lid+.10*(x*s/a if f else 0)-.28*(x/a)**2)
        bmesh.ops.bisect_plane(m,geom=m.verts[:]+m.edges[:]+m.faces[:],plane_co=(0,0,b*(lid-.1)),plane_no=(0,0,1),clear_inner=True); m.to_mesh(L.data); m.free(); L.parent=e
        zc=b*(lid-.1); X=a*1.07*math.sqrt(max(0,1-(zc/(b*1.07))**2)); Y=.046*math.sqrt(max(0,1-(zc/(b*1.07))**2)); ed=[]
        for i in range(11): q=math.pi+math.pi*i/10; ed.append((math.cos(q)*X*1.01,math.sin(q)*Y*1.06,zc,(.45+.9*(i/10 if s>0 else 1-i/10)) if f else .6))
        lock(ed,BL if f else mat('#3a2216',.5),e,.0078 if f else .005)
        if f:
            for d in range(3): q=math.radians((322+d*13) if s>0 else (218-d*13)); u=(math.cos(q)*X,math.sin(q)*Y*1.05,zc); lock([(*u,1),(u[0]+s*(.012+.004*d),u[1]-.010,zc+.010,.8),(u[0]+s*(.024+.005*d),u[1]-.012,zc+.030-.004*d,.15)],BL,e,.0062)
        br=[]
        for i in range(6): t=i/5; x=s*(.042+.128*t); z=(.128 if f else .122)+(.026*math.sin(t*2.1)+.010*(1-t) if f else .018*math.sin(t*2.1)+.012*(1-t)); br.append((*fc(x,z,.003),1-.72*t if t>.1 else .85))
        lock(br,mat('#8a3212',.5) if f else hairM,h,.0105 if f else .0185)
    c=fc(0,-.035); lock([(0,c.y+.004,.045,.45),(0,c.y-.012,-.0,.75),(0,c.y-.024,-.036,1.05)],skin,h,.020 if f else .026); ball((0,c.y-.022,-.042),(.025 if f else .033,.024,.021 if f else .026),skin,h)
    LP=mat('#c9485a',.3,.35) if f else mat('#8d3a2e',.45); mz=-.128
    if mouth=='smile':
        g0=lambda t:.020*t*t-.008+.010*t; q=lambda fn,r,m,w: lock([(*fc(-w+2*w*i/12,mz+fn(-1+i/6),.0005),max(.15,1-abs(-1+i/6)**2.4*.88)) for i in range(13)],m,h,r)
        q(lambda t:g0(t)+.006-.004*math.exp(-(t/.17)**2),.0095,LP,.076); q(lambda t:g0(t)-.010*(1-t*t),.0118,LP,.074); q(g0,.0032,mat('#5a1520',.6),.084)
    else:
        c=fc(0,mz-.01); ball((0,c.y+.012,mz-.012),(.052,.024,.036),mat('#4a101a',.4),h); box((0,c.y-.004,mz+.012),(.066,.014,.014),mat('#ffffff',.2,.5),.006,par=h); ball((0,c.y-.002,mz-.032),(.028,.012,.012),mat('#ef6674',.35,.4),h)
        for x,z,r in ((.045,-.150,.014),(.062,-.158,.017),(.052,-.172,.012),(.074,-.166,.010)): c=fc(x,z); ball((x,c.y-.004,z),r,mat('#ffffff',.35,.4),h)
    # ---- волосы: крупные гладкие пряди, как раньше
    if f:
        H1,H2=HA2,mat('#d2561f',.48,.15); fuse([box((0,.075,.135),(.53,.40,.36),None,.15),box((0,.15,-.13),(.50,.20,.52),None,.09)],H1,h,.012,5)
        for s in (-1,1):
            for i in range(5):  # бока до груди
                t=i/4; y=-.165+.33*t; lock([(.05,-.12+.25*t,.302,.45),(s*(.17+.01*t)+.02,y,.275,1),(s*.255,y+.01,.11,1.1),(s*.258,y+.025,-.10,1.08),(s*(.250+.012*math.sin(t*3)),y+.05-.03*t,-.28,1.1),(s*(.250),y+.115-.08*t,-.42,.95),(s*(.205),y+.135-.09*t,-.54-.02*t,.2)],(H1,H2)[i%2],h,.056)
        lock([(.055,-.125,.305,.5),(-.03,-.235,.262,1.05),(-.145,-.247,.18,1.1),(-.236,-.195,.05,.95),(-.266,-.155,-.09,.6),(-.262,-.13,-.19,.12)],H2,h,.046)
        lock([(.050,-.125,.305,.5),(.115,-.232,.262,1),(.195,-.232,.165,1),(.250,-.190,.04,.85),(.268,-.155,-.07,.55),(.264,-.13,-.16,.12)],H1,h,.042)
        for i in range(6): x=-.2+i*.08; lock([(x*.8,.18,.25,.7),(x,.262,.08,1.1),(x*1.04,.262,-.18,1.1),(x*1.06,.245,-.42,1),(x,.22,-.62,.12)],(H1,H2)[i%2],h,.055)
        for s in (-1,1): bpy.ops.mesh.primitive_torus_add(major_radius=.026,minor_radius=.0045); o=fin(bpy.context.object,mat('#ffc94d',.18,metal=1),h); o.location=(s*.236,-.055,-.115); o.rotation_euler=(math.pi/2,0,.8)
    else:
        H1,H2=HA,mat('#4a2c1c',.5,.12); fuse([box((0,.075,.16),(.505,.36,.26),None,.12),box((0,.12,.02),(.495,.25,.30),None,.08)],H1,h,.011,4)
        for s in (-1,1): box((s*.234,-.02,.125),(.036,.20,.19),H1,.017,par=h); box((s*.236,-.048,.035),(.022,.06,.10),H1,.010,par=h)
        for r in range(3):  # объём сверху: пряди назад
            for i in range(6): x=-.19+i*.076; lock([(x,-.12+.10*r,.262,.7),(x+.012,-.06+.10*r,.335-.35*x*x-.012*r,1.1),(x+.02,.04+.09*r,.315-.35*x*x-.035*r,.95),(x+.02,.13+.06*r,.235-.03*r,.25)],(H1,H2)[(i+r)%2],h,.046)
        for i in range(6):  # чёлка вверх и набок
            x=-.185+i*.072; lock([(x-.012,-.165,.205-.25*x*x,.5),(x,-.238+.5*x*x,.248-.3*x*x,1.0),(x+.035,-.228+.5*x*x,.330-.45*x*x+.012*(i%2),1.15),(x+.075,-.13,.372-.55*x*x,.95),(x+.10,-.03,.352-.5*x*x,.2)],(H1,H2)[i%2],h,.043)
    out=[]
    for (p,r0,grip),s in ((HL,1),(HR,-1)):
        o=hand(R,p,r0,skin,top if f else skin,s,grip); o.scale=(.80,.80,.86); out.append(o)
    return R,h,out
hairM=HA
H,hh,ho=student('m',(-.50,-.30,.03),.40,((-.385,-.08,.72),(.0,-.15,-.12),0),((.262,-.37,1.285),(0,0,.12),1),(0,0,.12),(.72,.0),'open',.80)
bpy.context.view_layer.update()
br=empty((0,-.07,.035),(0,.12,0),ho[1]); box((-.13,0,0),(.36,.02,.026),mat('#ff4f7b',.25,.6),.009,par=br); box((-.31,0,0),(.07,.022,.02),mat('#ffffff',.3,.5),.006,par=br); box((-.31,0,.022),(.065,.02,.03),mat('#7fe3ff',.6),.005,par=br)
A,ah,ao=student('f',(.44,-.30,.03),-.38,((-.40,-.22,.98),(0,.12,.10),0),((.46,-.02,.90),(0,0,0),1),(.02,.09,-.08),(-.72,.0),'smile',.66)
AU=mat('#ffc94d',.18,metal=1); AG=mat('#dfe5ee',.2,metal=1); rg=empty((-.016,-.02,.055),(0,0,0),ao[0]); bpy.ops.mesh.primitive_torus_add(major_radius=.045,minor_radius=.005); fin(bpy.context.object,AU,rg).rotation_euler=(math.pi/2,0,0); rg.location=(-.02,-.042,.10)
for q,G in ((-.4,AU),(.0,AG),(.42,None)):
    k=empty((math.sin(q)*.045,-.012*q-.004,-math.cos(q)*.045),(0,-q*.7,0),rg)
    if G is None: box((0,0,-.06),(.07,.02,.09),mat('#ff4f8b',.25,.7),.014,par=k); continue
    cyl((0,0,-.025),.028,.010,G,k,rot=(math.pi/2,0,0),bev=.002); box((0,0,-.085),(.013,.010,.085),G,.003,par=k)
    for z in (-.10,-.12): box((.014,0,z),(.02,.009,.009),G,.002,par=k)
cs=empty((.475,-.08,-.0),(0,0,0),A); PK=mat('#ff4f86',.2,.8); hz=.925; box((0,.05,.37),(.40,.24,.56),PK,.065,par=cs)
for i in range(6): box((-.145+i*.058,-.069,.37),(.02,.018,.46),PK,.008,par=cs)
box((0,.05,.37),(.413,.026,.57),mat('#3b2230',.5),.01,par=cs)
for s in (-1,1): cyl((s*.10,.02,.78),.0095,.30,AG,cs); ball((s*.15,-.03,.04),(.02,.042,.042),mat('#22222a',.4),cs); ball((s*.15,.13,.04),(.02,.042,.042),mat('#22222a',.4),cs)
box((0,.02,hz),(.25,.04,.036),mat('#26262e',.4),.016,par=cs)
for x,z,c0 in ((-.10,.50,'#ffd23f'),(.09,.30,'#38d0c0'),(.10,.52,'#ffffff')): cyl((x,-.081,z),.042,.008,mat(c0,.35,.5),cs,rot=(math.pi/2,0,0),bev=.002)
area((-1.2,-2.6,2.3),(0,-.3,1.2),1.2,38,'#fff0dc'); area((1.9,1.1,2.4),(0,-.3,1.3),.8,45,'#ffd2a0'); area((-1.9,1.0,2.3),(-.3,-.3,1.3),.8,30,'#cfe0ff')
if VIEW=='face': cd=cam((0,-2.95,1.42),(0.01,-.30,1.32),47)
else: cd=cam((0,-3.8,1.32),(0.06,-.35,.98),32)
cd.dof.use_dof=True; cd.dof.focus_distance=2.35 if VIEW=='face' else 3.35; cd.dof.aperture_fstop=1.8
r.resolution_x=W; r.resolution_y=W*9//16; c.samples=SP; r.filepath=os.path.abspath(OUT); sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Punchy'; sc.view_settings.exposure=.4
t=time.time(); bpy.ops.render.render(write_still=True); print('RENDER',time.time()-t)
