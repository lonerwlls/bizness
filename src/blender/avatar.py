# Аватарка канала: он и Алиса крупно на фоне большого сердца. python src/blender/avatar.py out.png 1024 64
import sys,os; HERE=os.path.dirname(os.path.abspath(__file__)); A=sys.argv[1:4]
sys.argv=['grown.py',A[0],A[1],A[2],'face']; __file__=os.path.join(HERE,'grown.py'); N0=__name__; __name__='x'; exec(open(__file__).read())
def tree(o): return [o]+[q for c in o.children for q in tree(c)]
hR,aR=O['h_root'],O['a_root']; kill(br); kill(rg); kill(cs)
keep=set(tree(hR)+tree(aR)); [O.remove(o,do_unlink=True) for o in list(O) if o not in keep and o.type!='CAMERA']
for q in (hl,hr,al,ar): kill(q)
# позы: он смотрит на зрителя и краснеет, она хитро косится на него
hR.location=(-.315,-.28,0); hR.rotation_euler=(0,0,.10); aR.location=(.335,-.36,-.02); aR.rotation_euler=(0,0,-.30)
O['h_head'].rotation_euler=(0,-.07,.0); O['a_head'].rotation_euler=(0,-.12,-.10)
for q in 'LR': O['h_pup'+q].location=(.016,0,.004); O['a_pup'+q].location=(-.034,0,.0); O['h_brow'+q].location.z=.222; O['h_brow'+q].rotation_euler=(0,(-.16 if q=='L' else .16),0)
for m in ('smile','smirk','flat','o','open'):
    for c in O['h_m_'+m].children: c.hide_render=(m!='o')
bpy.context.view_layer.update()
for N,c,col in (('h_','#e9a679','#f0605e'),('a_',None,'#ff7f8e')):
    h=O[N+'head'].children[0]
    for s in (-1,1): ball((s*.205,-.262,-.085),(.066,.020,.042),mat(col,.7),h)
for q in 'LR':
    for c in list(O['h_eye'+q].children):
        if mname(c).split('.')[0] in ('#3a2216','#e9a679'): kill(c)
    O['h_eye'+q].scale=(1.08,1,1.12)
# сердце за спиной и фон
v=[]; n=96
for i in range(n): t=math.tau*i/n; v.append((16*math.sin(t)**3/16,0,(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))/16))
v=[tuple(sum(v[(i+j)%n][k] for j in range(-5,6))/11 for k in range(3)) for i in range(n)]
cu=bpy.data.curves.new('ht','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; sp=cu.splines.new('POLY'); sp.points.add(n-1); sp.use_cyclic_u=True
for i,(x,_,z) in enumerate(v): sp.points[i].co=(x,z,0,1)
cu.extrude=.05; cu.bevel_depth=.09; cu.bevel_resolution=8; ho=O.new('ht',cu); sc.collection.objects.link(ho); ho.location=(.02,.75,1.42); ho.rotation_euler=(math.pi/2,-.06,0); ho.scale=(.93,.93,1); ho.data.materials.append(mat('#ff1a62',.22,.9))
bpy.ops.mesh.primitive_plane_add(size=9,location=(0,2.2,1.2),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(mat('#8a1cf0',.9,emit=.7))
area((-1.3,-2.8,2.4),(0,-.3,1.15),1.3,62,'#fff0dc'); area((1.7,-2.2,1.5),(.2,-.3,1.1),1.2,22,'#ffe0ea'); area((1.9,.5,2.5),(.2,-.3,1.3),.7,60,'#8fe9ff'); area((-1.9,.5,2.5),(-.2,-.3,1.3),.7,50,'#ffd08a'); area((0,-1.6,3.2),(0,.8,1.3),1.2,30,'#ffffff')
cd=cam((0,-3.6,1.40),(0.015,-.30,1.345),75); cd.dof.use_dof=False
r.resolution_x=r.resolution_y=W; r.resolution_percentage=100; sc.view_settings.exposure=.15; r.filepath=os.path.abspath(A[0]); bpy.ops.render.render(write_still=True)
