# Герой один на простом светлом фоне (образец для промтов). python src/blender/hero_ref.py out.png 1024 64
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
    for c in O['h_m_'+m].children: c.hide_render=(m!='smile')
bpy.context.view_layer.update()
for N,c,col in (('h_','#e9a679','#f0605e'),('a_',None,'#ff7f8e')):
    h=O[N+'head'].children[0]
    for s in (-1,1): ball((s*.205,-.262,-.085),(.066,.020,.042),mat(col,.7),h)
for q in 'LR':
    for c in list(O['h_eye'+q].children):
        if mname(c).split('.')[0] in ('#3a2216','#e9a679'): kill(c)
    O['h_eye'+q].scale=(1.08,1,1.12)
kill(aR)
hR.location=(0,-.28,0); hR.rotation_euler=(0,0,.06); O['h_head'].rotation_euler=(0,0,0)
for q in 'LR': O['h_pup'+q].location=(0,0,0); O['h_brow'+q].location.z=.205
bpy.ops.mesh.primitive_plane_add(size=9,location=(0,2.2,1.2),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(mat('#dfe8f5',.9,emit=.5))
area((-1.3,-2.8,2.4),(0,-.3,1.15),1.3,62,'#fff0dc'); area((1.7,-2.2,1.5),(.2,-.3,1.1),1.2,22,'#ffe0ea'); area((1.9,.5,2.5),(.2,-.3,1.3),.7,60,'#8fe9ff'); area((-1.9,.5,2.5),(-.2,-.3,1.3),.7,50,'#ffd08a'); area((0,-1.6,3.2),(0,.8,1.3),1.2,30,'#ffffff')
cd=cam((0,-3.6,1.15),(0,-.30,.90),56); cd.dof.use_dof=False
r.resolution_x=r.resolution_y=W; r.resolution_percentage=100; sc.view_settings.exposure=.1; r.filepath=os.path.abspath(A[0]); bpy.ops.render.render(write_still=True)
