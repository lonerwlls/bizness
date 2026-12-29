import json,sys,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
S='/tmp/claude-0/s/264011592299/scratchpad/';L=json.load(open(S+'fn2/l.json'));lab=ImageFont.truetype(S+'fnt/Rubik.ttf',22);num=ImageFont.truetype(S+'fnt/Rubik.ttf',40);num.set_variation_by_axes([800])
n0=33;C=3;Rw=8;out=[]
def draw(d,x,y,t,f,c,sp):
    for w in t.split(): d.text((x,y),w,font=f,fill=c,anchor='ls'); x+=f.getlength(w)+sp
G=[]
for i,w,lic,fam in L:
    if i in('flow-block','fusion-kai-t','train-one','rampart-one','stick','reggae-one'): continue
    try:
        f=ImageFont.truetype(f'{S}fn2/{i}.ttf',50);miss=f.getmask('\U0010FFFF');ok=all(bytes(f.getmask(ch))!=bytes(miss) and f.getmask(ch).getbbox() for ch in 'НЕПРЖИВАЙвсёд')
        if ok: G.append((i,w,fam))
        else: print('без русских букв',i)
    except Exception as e: print(i,e)
names=[]
for p in range(0,len(G),C*Rw):
    Q=G[p:p+C*Rw];rows=-(-len(Q)//C);W,H=1560,rows*196+20;im=Image.new('RGB',(W,H),(20,20,25));gl=Image.new('RGB',(W,H));d=ImageDraw.Draw(im);g=ImageDraw.Draw(gl);J=[]
    for k,(i,w,fam) in enumerate(Q):
        x,y=16+k%C*512,14+k//C*196;d.rounded_rectangle((x,y,x+500,y+184),18,fill=(40,40,48));px=78
        while 1:
            f=ImageFont.truetype(f'{S}fn2/{i}.ttf',px);sp=px*.28;a=max(f.getlength('НЕ')+f.getlength('ПЕРЕЖИВАЙ')+sp,sum(map(f.getlength,('Всё','ещё','впереди')))+2*sp);b=f.getbbox('Н')
            if a<=462 and b[3]-b[1]<=46: break
            px-=1
        c=b[3]-b[1];d.text((x+14,y+4),str(n0+p+k),font=num,fill='white');d.text((x+(112 if n0+p+k>99 else 92),y+16),fam[:26],font=lab,fill=(165,165,178));names.append((n0+p+k,i,w))
        J+=[(x+18,y+104,'НЕ ПЕРЕЖИВАЙ',f,(245,75,200),sp),(x+18,y+104+max(50,c*1.5),'Всё ещё впереди',f,(248,249,252),sp)]
    for j in J: draw(g,*j)
    im=Image.fromarray(np.clip(np.asarray(im,float)+np.asarray(gl.filter(ImageFilter.GaussianBlur(9)),float)*.55,0,255).astype('uint8'));d=ImageDraw.Draw(im)
    for j in J: draw(d,*j)
    im.save(f'/home/user/bizness/shorts/viral/shrifty/shrifty_{3+p//(C*Rw)}.jpg',quality=93)
json.dump(names,open('/home/user/bizness/shorts/viral/shrifty/nomera_33.json','w'))
