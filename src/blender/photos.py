# Фото пар для коридора: python src/blender/photos.py <0..5> <ширина> <сэмплы> → public/sosedka/photo<N>.jpg. У края каждого снимка — Тамара Павловна с сумками.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); A=sys.argv[:]; sys.argv=['x','lib']
from cast import *
i,Wd,SP=int(A[1]),int(A[2]),int(A[3])
if i<5: m,w=PAIRS[i]; man('m_',**m); woman('w_',**w)
else: CAST['hero']('m_'); woman('w_'); 
if i==5:
    def hid(o):
        o.hide_render=True
        for c in o.children: hid(c)
CAST['baba']('b_')
O['m_root'].location=(-.31,-.1,0); O['w_root'].location=(.33,-.05,0); O['m_root'].rotation_euler=(0,0,.22); O['w_root'].rotation_euler=(0,0,-.25)
O['m_head'].rotation_euler=(0,.07,.05); O['w_head'].rotation_euler=(0,-.10,-.05)
MO=[('open','smile'),('smile','open'),('smile','smirk'),('open','open'),('smirk','smile'),('smile','open')][i]
pose('m_',MO[0],(.2,0)); pose('w_',MO[1],(-.2,0),shut=i in(1,3)); pose('b_','smile',(0,0),grip='LR')
if i==5: hid(O['m_fur'])
# обнимаются: её рука у него на плече, его — у неё; вторые руки — жест
O['m_handR'].location=(.86,.05,.80); O['m_handR'].rotation_euler=(.3,1.2,0)
O['w_handL'].location=(-.80,-.20,.62) ; O['w_handL'].rotation_euler=(.2,1.2,.3)
O['m_handL'].location=(-.52,-.22,.95 if i%2 else .60); O['w_handR'].location=(.45,-.22,.95 if i%2==0 else .58)
if i==5:
    pose('m_','open',(.2,0),grip='L'); hid(O['m_fur']); O['m_handL'].location=(-.33,-.47,1.155); br=empty((0,-.07,.035),(0,0,0),O['m_handL'])
    box((.13,0,0),(.34,.02,.026),mat('#38b6c8',.25,.6),.009,par=br); box((.29,0,0),(.07,.022,.02),mat('#ffffff',.3,.5),.006,par=br); box((.29,0,.022),(.065,.02,.03),mat('#e9f7ff',.6),.005,par=br)
s=1 if i%2==0 else -1; b=O['b_root']; b.location=(s*2.12,3.0,0); b.rotation_euler=(0,0,-s*.45); BM=mat('#c23a64',.8,fuzz=90)
for q,k in (('L',-1),('R',1)):
    H=O['b_hand'+q]; H.location=(k*.50,-.18,.62); g=empty((0,-.045,-.50),(0,0,0),H); lathe([(.17,0),(.2,.02),(.225,.2),(.205,.36),(.17,.42)],BM,g,.62)
    for t in (-1,1): tube([(-.09,t*.05,.4),(-.05,t*.03,.54),(.05,t*.03,.54),(.09,t*.05,.4)],.012,mat('#a9673a',.5),g)
# фон: парк / море / город / осень / зима / коридор
gc,bc,tc=[('#7cc96a','#9fd8ff','#54c96b'),('#ffe0a0','#7fd0ff','#4fd0b4'),('#cfc6dd','#ffd9b8','#ff9d7a'),('#e8a24a','#ffe2b0','#ff8a3c'),('#f4f8ff','#bfd8ff','#e6f0ff'),('#e0a060','#ffb48a','#ffc39c')][i]
box((0,3,-.05),(14,12,.1),mat(gc,.9),0); box((0,8,3),(20,.1,10),mat(bc,.9),0); random.seed(i)
for k in range(9):
    x=-5+k*1.25; y=random.uniform(4,6.5); r=random.uniform(.6,1.0)
    if i in(0,3,4): cyl((x,y,.6),.09,1.3,mat('#a9673a',.6)); ball((x,y,1.5+r*.5),(r*.8,r*.8,r),mat(tc,.8))
    if i==2: box((x,y,1.3+r),(1.1,.6,2.6+2*r),mat(random.choice((tc,'#8fc7ff','#ffd98a')),.8),.04)
if i==1: box((0,6.5,.1),(14,3,.2),mat('#2f9fd8',.2,.6),0); cyl((-2.6,4,1),.04,2,mat('#ffffff',.4)); cyl((-2.6,4,2),1.0,.4,mat('#ff6f91',.6),r2=.05)
area((-2,-3,3.2),(0,0,.9),1.6,230,'#fff0dc'); area((2.4,-1.5,2.4),(0,0,.9),1.2,90,'#ffd2a0'); area((0,3.2,4),(0,1.2,.6),2,200,'#fff2dc')
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; n=w.node_tree.nodes['Background']; n.inputs[0].default_value=(.7,.75,.95,1); n.inputs[1].default_value=.6
c=bpy.data.cameras.new('c'); co=O.new('c',c); sc.collection.objects.link(co); co.location=(.12*s,-3.3,1.15); co.rotation_euler=(Vector((.16*s,0,.93))-Vector((.12*s,-3.3,1.15))).to_track_quat('-Z','Y').to_euler(); c.lens=43; sc.camera=co; c.dof.use_dof=True; c.dof.focus_distance=3.3; c.dof.aperture_fstop=2.2
r=sc.render; r.engine='CYCLES'; sc.cycles.samples=SP; sc.cycles.use_denoising=True; r.resolution_x=Wd; r.resolution_y=Wd*36//46; r.image_settings.file_format='JPEG'; r.image_settings.quality=93; r.filepath=os.path.abspath(f'public/sosedka/photo{i}.jpg'); sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Punchy'; sc.view_settings.exposure=.2; bpy.ops.render.render(write_still=True); print('ФОТО',i)
