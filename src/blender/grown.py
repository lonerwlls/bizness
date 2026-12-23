# ТЕ ЖЕ герои из пробы (lib.person: голова, глаза, рот — без изменений) + взрослые детали. Имена деталей прежние, годятся для движка.
# python src/blender/grown.py out.png 1920 40 [face|both]
import sys,os; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
OUT,W,SP=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); VIEW=sys.argv[4] if len(sys.argv)>4 else 'both'
sys.argv=['kitchen.py','set']; exec(open(os.path.join(HERE,'kitchen.py')).read())
import bmesh
O=bpy.data.objects; WH=mat('#f7f7f4',.75,fuzz=110)
def kill(o):
    for c in list(o.children): kill(c)
    O.remove(o,do_unlink=True)
def mname(o): return o.data.materials[0].name if getattr(o,'data',None) and getattr(o.data,'materials',None) and len(o.data.materials) else ''
def real(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; bpy.ops.object.convert(target='MESH'); return bpy.context.object
def lids(N,h,skin,k,f):  # лёгкое верхнее веко — взгляд взрослее
    for q in 'LR':
        e=O[N+'eye'+q]; L=real(ball((0,0,0),(.088,.0545,.0965),skin)); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); m=bmesh.new(); m.from_mesh(L.data); bmesh.ops.bisect_plane(m,geom=m.verts[:]+m.edges[:]+m.faces[:],plane_co=(0,0,k),plane_no=(0,0,1),clear_inner=True); m.to_mesh(L.data); m.free(); L.parent=e
        c=math.sqrt(1-(k/.0965)**2); p=[(math.cos(a)*.088*c*1.01,math.sin(a)*.0545*c*1.08,k,1) for a in [math.pi+math.pi*i/12 for i in range(13)]]; lock(p,BL if f else mat('#3a2216',.5),e,.0085 if f else .0055)
def base(N,girl,loc,ry,mouth,H,S):
    g=person(N,SK2 if girl else SK,HA2 if girl else HA,YEL,WHT,girl=girl); R=O[N+'root']; R.location=loc; R.rotation_euler=(0,0,ry); bpy.context.view_layer.update()
    for c in list(g.children):
        if c.type!='EMPTY': kill(c)
    hn=O[N+'head']; hn.location=(0,0,H); hn.scale=(S,)*3; h=hn.children[0]
    for c in list(h.children):
        if mname(c) in('#ff7a86','#f4785f'): kill(c)
    for m in ('smile','smirk','flat','o','open'):
        if m!=mouth:
            for c in O[N+'m_'+m].children: c.hide_render=True
    for q in 'LR':
        for c in O[N+'shut'+q].children: c.hide_render=True
    return g,R,hn,h
def feet(N,x,y):  # без обуви: только туловище (решение пользователя)
    for q in 'LR': kill(O[N+'foot'+q])
# ============ ОН ============
g,R,hn,h=base('h_',False,(-.57,-.30,.03),.42,'open',1.05,.90); feet('h_',.125,-.225)
PB=[(.255,.0),(.27,.03),(.285,.2),(.30,.42),(.325,.62),(.352,.80),(.338,.91),(.26,1.0),(.12,1.05)]
rad=lambda z:next(a+(b-a)*(z-z0)/(z1-z0) for (a,z0),(b,z1) in zip(PB,PB[1:]) if z0<=z<=z1)
lathe(PB,WH,g); lathe([(r+.006,z) for r,z in PB if z<.3]+[(rad(.34)+.007,.34),(rad(.35)-.01,.352)],mat('#39465f',.8,fuzz=150),g)
lock([(math.cos(a)*.145,math.sin(a)*.12,1.035,1) for a in [math.tau*i/20 for i in range(21)]],WH,g,.022)
def jacket(m,edge):  # расстёгнутая рубашка поверх футболки
    v=[];f=[];U=56; zs=[.27,.30,.42,.55,.68,.80,.88,.94,.99,1.02]
    for z in zs:
        op=.50+.10*(z-.27)-(.0 if z<.9 else (z-.9)*1.0); off=.030 if z<.98 else .024
        for i in range(U+1): a=-math.pi/2+op+(math.tau-2*op)*i/U; r0=rad(z)+off; v.append((r0*math.cos(a),r0*.8*math.sin(a)*(1.0),z))
    for j in range(len(zs)-1):
        for i in range(U): q=j*(U+1)+i; f.append((q,q+1,q+U+2,q+U+1))
    me=bpy.data.meshes.new('j'); me.from_pydata(v,[],f); o=O.new('j',me); sc.collection.objects.link(o); d=o.modifiers.new('d','SOLIDIFY'); d.thickness=.026; d.offset=0; b=o.modifiers.new('b','SUBSURF'); b.levels=1; b.render_levels=2; fin(o,m,g)
    for s in (0,U): lock([(*v[j*(U+1)+s],1) for j in range(len(zs))],edge,g,.017)
    lock([(*v[i],1) for i in range(U+1)],edge,g,.016)
    for s in (-1,1): c=[(s*.19,.075,1.045,.8),(s*.205,-.03,1.03,1.1),(s*.165,-.150,1.0,1.2),(s*.135,-.235,.935,1.0),(s*.185,-.262,.90,.5)]; lock(c,edge,g,.034)
    for i in range(4): z=.40+i*.135; a=-math.pi/2+.50+.10*(z-.27)+.055; r0=rad(z)+.046; ball((r0*math.cos(a),r0*.8*math.sin(a),z),(.013,.008,.013),mat('#f1e6d0',.3,.5),g)
    a=-math.pi/2-.86; z=.76; r0=rad(z)+.046; box((r0*math.cos(a),r0*.8*math.sin(a),z),(.13,.018,.13),edge,.012,rot=(0,0,a+math.pi/2-.16),par=g)
jacket(mat('#2f5fa8',.8,fuzz=120),mat('#294f8d',.8,fuzz=120))
# щетина: тёмнее кожа на челюсти (цвет по точкам — уйдёт и в движок)
hd=real(next(c for c in h.children if c.type=='MESH' and mname(c)=='#e9a679' and c.dimensions.z>.45)); ca=hd.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); c1,c2=lin('#e9a679'),lin('#b98262')
for i,p in enumerate(hd.data.vertices):
    x,y,z=p.co; k=max(0,min(1,(-.055-z-.30*max(0,-y-.10)*(1 if abs(x)>.16 else 1)+.35*max(0,abs(x)-.17))/.07)) if y<.12 else 0
    if y<-.2 and abs(x)<.115 and -.215<z<-.10: k*=.35
    ca.data[i].color=[a+(b-a)*k for a,b in zip(c1,c2)]
sm=SK.copy(); sm.name='skin_st'; n=sm.node_tree.nodes; at=n.new('ShaderNodeVertexColor'); at.layer_name='Col'; sm.node_tree.links.new(at.outputs[0],n.get('Principled BSDF').inputs['Base Color']); hd.data.materials.clear(); hd.data.materials.append(sm)
# причёска: те же крупные гладкие формы, но зачёс набок и вверх, короткие виски
for c in list(h.children):
    if mname(c)=='#3a2216' and c.type!='EMPTY': kill(c)
H1,H2=HA,mat('#4b2d1d',.5,.12)
fuse([box((0,.11,.12),(.665,.42,.40),None,.13),box((0,.03,.265),(.655,.56,.16),None,.075)],H1,h,.014,5)
for s in (-1,1): box((s*.318,-.075,.10),(.035,.13,.24),H1,.016,par=h)
for i in range(5):
    x=-.245+i*.122; y0=-.255+.25*x*x; lock([(x-.03,y0+.06,.262,.5),(x-.01,y0-.045,.322-.15*x*x,1.0),(x+.05,y0-.015,.415-.35*x*x,1.12),(x+.10,y0+.17,.445-.45*x*x,1.0),(x+.12,y0+.36,.385-.4*x*x,.45)],(H1,H2)[i%2],h,.072)
for i in range(4): x=-.20+i*.13; lock([(x,-.05,.36,.6),(x+.02,.08,.405-.4*x*x,1),(x+.02,.24,.35-.4*x*x,.9),(x+.01,.33,.22,.3)],(H2,H1)[i%2],h,.07)
lids('h_',h,SK,.056,False)
hn.rotation_euler=(0,0,.12)
for q in 'LR': O['h_pup'+q].location=(.026,0,.0); O['h_brow'+q].location.z=.178; O['h_brow'+q].rotation_euler=(0,(-.10 if q=='L' else .10),0); O['h_brow'+q].scale=(1.05,1,1.15)
hl=hand(g,(-.47,-.10,.60),(0,-.12,-.1),SK,mat('#2f5fa8',.8,fuzz=120),1,0); hr=hand(g,(.335,-.42,1.155),(0,0,.10),SK,mat('#2f5fa8',.8,fuzz=120),-1,1)
lock([(math.cos(a)*.068,math.sin(a)*.052,-.052,1) for a in [math.tau*i/20 for i in range(21)]],mat('#2a2a30',.4,.3),hl,.012); cyl((0,-.058,-.052),.034,.018,mat('#dfe5ee',.2,metal=1),hl,rot=(math.pi/2,0,0),bev=.004); cyl((0,-.069,-.052),.027,.004,mat('#1c2433',.1,.9),hl,rot=(math.pi/2,0,0),bev=0)
br=empty((0,-.07,.035),(0,.10,0),hr); box((-.13,0,0),(.34,.02,.026),mat('#38b6c8',.25,.6),.009,par=br); box((-.29,0,0),(.07,.022,.02),mat('#ffffff',.3,.5),.006,par=br); box((-.29,0,.022),(.065,.02,.03),mat('#e9f7ff',.6),.005,par=br)
# ============ ОНА ============
g,R,hn,h=base('a_',True,(.50,-.30,.03),-.42,'smirk',1.02,.86); feet('a_',.105,-.205)
JN=mat('#3566ad',.8,fuzz=150)
#      z    шир  перёд  зад   — талия, бёдра, спина; без крайностей
B0=[(.0,.200,.165,.170),(.02,.215,.178,.182),(.15,.232,.186,.200),(.30,.268,.196,.236),(.42,.280,.196,.250),(.52,.258,.182,.222),(.62,.208,.158,.166),(.70,.200,.156,.158),(.80,.226,.172,.172),(.90,.246,.176,.178),(.965,.226,.150,.160),(1.01,.150,.110,.116),(1.035,.10,.085,.085)]
low=[(z,w,a,b,0,.95) for z,w,a,b in B0 if z<=.52]; fuse([loft(low+[(.545,.24,.170,.205,0,.95)])]+[B((s*.105,.150,.40),(.125,.108,.120)) for s in (-1,1)],JN,g,.012,8)
top=fuse([loft([(z,w+.007,a+.007,b+.007,0,.95) for z,w,a,b in [(.50,.266,.188,.232)]+[q for q in B0 if q[0]>=.52]])]+[B((s*.090,-.112,.835),(.106,.088,.104)) for s in (-1,1)],YEL,g,.011,16)
lock([(math.cos(a)*.262,(.186 if math.sin(a)<0 else .226)*math.sin(a),.512,1) for a in [math.tau*i/32 for i in range(33)]],YEL,g,.016)
lock([(math.cos(a)*.108,math.sin(a)*.092,1.02,1) for a in [math.tau*i/20 for i in range(21)]],YEL,g,.032)
# те же волосы, минус детский цветочек; плюс серьги, помада, ресницы
for c in list(h.children):
    if c.type=='EMPTY' and any(mname(k)=='#ff6fae' for k in c.children): kill(c)
RL=mat('#d2304f',.22,.5)
for c in O['a_m_smirk'].children: c.data.materials.clear(); c.data.materials.append(RL); c.data.bevel_depth=.0155
lock([(-.070,-.003,.010,.3),(-.028,-.013,.004,1.0),(.004,-.014,-.003,.75),(.040,-.012,.008,1.0),(.100,.004,.040,.25)],RL,O['a_m_smirk'],.0125)
lids('a_',h,SK2,.058,True)
for s in (-1,1): bpy.ops.mesh.primitive_torus_add(major_radius=.040,minor_radius=.0065); o=fin(bpy.context.object,mat('#ffc94d',.18,metal=1),h); o.location=(s*.300,-.262,-.165); o.rotation_euler=(math.pi/2,0,s*.5)
hn.rotation_euler=(.02,.07,-.08)
for q in 'LR': O['a_pup'+q].location=(-.024,0,0); O['a_brow'+q].location.z=.190
al=hand(g,(-.40,-.26,.86),(0,.12,.10),SK2,YEL,1,0); ar=hand(g,(.535,-.02,.925),(0,0,0),SK2,YEL,-1,1)
for H0 in (al,ar): H0.scale=(.88,.88,.92)
for i in range(4): ball((-.048+i*.032,-.012,.135+(.09-abs(i-1.5)*.012)*.52),(.0105,.010,.017),RL,al)
AU=mat('#ffc94d',.18,metal=1); AG=mat('#dfe5ee',.2,metal=1); rg=empty((-.016,-.045,.10),(0,0,0),al); bpy.ops.mesh.primitive_torus_add(major_radius=.05,minor_radius=.0055); fin(bpy.context.object,AU,rg).rotation_euler=(math.pi/2,0,0)
for q,G in ((-.4,AU),(.0,AG),(.42,None)):
    k=empty((math.sin(q)*.05,-.012*q-.004,-math.cos(q)*.05),(0,-q*.7,0),rg)
    if G is None: box((0,0,-.07),(.08,.022,.10),mat('#ff4f8b',.25,.7),.015,par=k); continue
    cyl((0,0,-.028),.032,.011,G,k,rot=(math.pi/2,0,0)); box((0,0,-.1),(.015,.011,.1),G,.003,par=k)
    for z in (-.12,-.142): box((.016,0,z),(.022,.01,.011),G,.002,par=k)
cs=empty((.56,-.08,0),(0,0,0),R); PK=mat('#ff4f86',.2,.8); box((0,.05,.39),(.42,.25,.60),PK,.068,par=cs)
for i in range(6): box((-.152+i*.061,-.073,.39),(.021,.019,.49),PK,.0085,par=cs)
box((0,.05,.39),(.433,.028,.61),mat('#3b2230',.5),.01,par=cs)
for s in (-1,1): cyl((s*.10,.02,.80),.0095,.30,AG,cs); ball((s*.155,-.03,.045),(.02,.045,.045),mat('#22222a',.4),cs); ball((s*.155,.13,.045),(.02,.045,.045),mat('#22222a',.4),cs)
box((0,-.008,.955),(.26,.042,.038),mat('#26262e',.4),.017,par=cs)
for x,z,c0 in ((-.11,.54,'#ffd23f'),(.09,.32,'#38d0c0'),(.10,.55,'#ffffff')): cyl((x,-.086,z),.045,.008,mat(c0,.35,.5),cs,rot=(math.pi/2,0,0),bev=.002)
area((-1.2,-2.6,2.3),(0,-.3,1.1),1.2,38,'#fff0dc'); area((1.9,1.1,2.4),(0,-.3,1.2),.8,45,'#ffd2a0'); area((-1.9,1.0,2.3),(-.3,-.3,1.2),.8,30,'#cfe0ff')
if VIEW=='face': cd=cam((0,-2.95,1.32),(0.0,-.30,1.17),40)
else: cd=cam((0,-3.8,1.25),(0.10,-.35,.88),33)
cd.dof.use_dof=True; cd.dof.focus_distance=2.35 if VIEW=='face' else 3.3; cd.dof.aperture_fstop=2.0
r=sc.render; sc.cycles.samples=SP; r.resolution_x=W; r.resolution_y=W*9//16; r.filepath=os.path.abspath(OUT); sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Punchy'; sc.view_settings.exposure=.4
if __name__=='__main__':
    t=time.time(); bpy.ops.render.render(write_still=True); print('RENDER',time.time()-t)
