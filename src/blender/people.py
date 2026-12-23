# Герои для движка: python src/blender/people.py → public/sosedka/3d/{hero,alisa}.glb
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from lib import *
from PIL import Image, ImageDraw
D='public/sosedka/3d/'; os.makedirs(D,exist_ok=True)
# динозавр на футболке (со стёртыми местами: футболка старая)
S=1024; im=Image.new('RGBA',(S,int(S*.86)),(0,0,0,0)); d=ImageDraw.Draw(im); G=(58,176,92,255); K=(24,96,56,255)
for x,y,r in ((250,470,52),(330,395,56),(420,350,60),(515,330,56),(590,270,48)): d.polygon([(x-r,y+30),(x,y-r*1.5),(x+r,y+30)],fill=(255,150,60,255))
d.ellipse((260,360,660,730),fill=G); d.polygon([(90,560),(330,430),(420,690)],fill=G); d.polygon([(520,480),(560,220),(720,250),(650,560)],fill=G)
d.rounded_rectangle((545,140,850,345),80,fill=G); d.rounded_rectangle((330,640,430,810),34,fill=G); d.rounded_rectangle((500,640,600,810),34,fill=G)
d.ellipse((360,470,600,715),fill=(190,236,160,255)); d.rounded_rectangle((640,465,745,505),20,fill=G); d.rounded_rectangle((640,530,735,568),19,fill=G)
d.ellipse((655,175,725,245),fill=(255,255,255,255)); d.ellipse((682,192,716,228),fill=(20,20,20,255)); d.arc((700,220,850,320),20,150,fill=K,width=10); d.polygon([(760,318),(780,345),(800,314)],fill=(255,255,255,255))
import random as R; R.seed(2); px=im.load()
for _ in range(60):
    x,y,r=R.randint(100,860),R.randint(150,800),R.randint(3,9); d.ellipse((x-r,y-r*.6,x+r,y+r*.6),fill=(0,0,0,0))
p=os.path.abspath(D+'dino.png'); im.save(p)
SHIRT=mat('#5aa9f0',.85)
h=person('h_',SK,HA,SHIRT,mat('#ffffff',.7),tee=p)
g=bpy.data.objects['h_root']
for n,x,s in (('h_handL',-.5,1),('h_handR',.5,-1)):
    o=hand(g,(x,-.12,.5),(0,0,0),SK,mat('#e9a679',.5,.08),s,1 if s<0 else 0); o.name=n
br=empty((-0.0,-.07,.035),(0,0,0),bpy.data.objects['h_handR']); br.name='h_brush'
box((-.13,0,0),(.34,.02,.026),mat('#ff4f7b',.25,.6),.009,par=br); box((-.29,0,0),(.07,.022,.02),mat('#ffffff',.3,.5),.006,par=br)
box((-.29,0,.022),(.065,.02,.03),mat('#7fe3ff',.6),.005,par=br)
f=empty((0,-.32,-.15),(0,0,0),bpy.data.objects['h_eyeL'].parent); f.name='h_foam'
for i,(x,y,z,r) in enumerate(((-.05,0,.0,.03),(-.015,-.012,-.018,.034),(.03,-.005,-.004,.03),(.06,.004,.014,.02),(-.08,.01,.016,.02),(.01,-.004,-.045,.022),(-.03,0,-.05,.016))): ball((x,y,z),r,mat('#ffffff',.35,.4),f)
glb(g,D+'hero.glb')
a=person('a_',SK2,HA2,YEL,WHT,girl=True); g=bpy.data.objects['a_root']
for n,x,s in (('a_handL',-.5,1),('a_handR',.5,-1)):
    o=hand(g,(x,-.12,.5),(0,0,0),SK2,YEL,s,1 if s<0 else 0); o.name=n
# связка ключей: кольцо надето на палец, вращается вокруг него
rg=empty((-.016,0,.1),(0,0,0),bpy.data.objects['a_handL']); rg.name='a_keys'; AU=mat('#ffc94d',.18,metal=1); AG=mat('#dfe5ee',.2,metal=1)
r2=empty((0,0,-.045),(0,0,0),rg); bpy.ops.mesh.primitive_torus_add(major_radius=.052,minor_radius=.0055); fin(bpy.context.object,AU,r2).rotation_euler=(math.pi/2,0,0)
for q,G in ((-.4,AU),(.0,AG),(.42,None)):
    k=empty((math.sin(q)*.052,-.012*q,-math.cos(q)*.052),(0,-q,0),r2)
    if G is None: box((0,0,-.075),(.085,.022,.11),mat('#ff4f8b',.25,.7),.016,par=k); ball((0,-.012,-.075),(.022,.006,.022),mat('#ffffff',.3),k); continue
    cyl((0,0,-.03),.034,.011,G,k,rot=(math.pi/2,0,0)); box((0,0,-.105),(.015,.011,.1),G,.003,par=k)
    for z in (-.125,-.148): box((.016,0,z),(.022,.01,.011),G,.002,par=k)
glb(g,D+'alisa.glb')
# чемодан отдельно
cs=empty(); cs.name='case'; PK=mat('#ff4f86',.2,.8); box((0,0,.4),(.46,.26,.62),PK,.07,par=cs)
for i in range(6): box((-.17+i*.068,-.128,.4),(.022,.02,.5),PK,.009,par=cs)
box((0,0,.4),(.475,.03,.63),mat('#3b2230',.5),.01,par=cs)
for s in (-1,1): cyl((s*.11,.05,.82),.0095,.3,AG,cs); ball((s*.17,-.08,.045),(.02,.045,.045),mat('#22222a',.4),cs); ball((s*.17,.09,.045),(.02,.045,.045),mat('#22222a',.4),cs)
box((0,.05,.975),(.27,.045,.04),mat('#26262e',.4),.018,par=cs)
for (x,z,c) in ((-.12,.56,'#ffd23f'),(.1,.33,'#38d0c0'),(.11,.58,'#ffffff')): cyl((x,-.142,z),.05,.008,mat(c,.35,.5),cs,rot=(math.pi/2,0,0),bev=.002)
glb(cs,D+'case.glb'); print('ГОТОВО')
