"""Наброски фишек, 2-й набор (30.12): слово за спиной стримера, вопрос карточкой, рубрика с номером."""
import sys; sys.path.insert(0,'scripts/streamcut')
from fishka_mock import *
import cv2, onnxruntime as ort
import glob
SEG=ort.InferenceSession(sys.argv[1])
def mask(im,t,b):
    a=np.asarray(im)[t:b]; x=cv2.resize(a,(256,256)).astype(np.float32).transpose(2,0,1)[None]/255
    m=SEG.run(None,{'pixel_values':x})[0][0,0]; m=cv2.resize(m,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_CUBIC)
    g=cv2.cvtColor(a,cv2.COLOR_RGB2GRAY).astype(np.float32)/255
    r=16;B=lambda q:cv2.blur(q,(2*r+1,)*2); mi,mp=B(g),B(m); A=(B(g*m)-mi*mp)/(B(g*g)-mi*mi+1e-3); return np.clip((B(A)*g+B(mp-A*mi)-.25)/.5,0,1)
def behind(im,word,col):
    t,b=box(im); o=np.asarray(im).astype(np.float32); m=mask(im,t,b)[...,None]
    sz=60
    while ImageDraw.Draw(im).textlength(word,font=font(sz+4))<1030: sz+=4
    L=Image.new('L',(1080,b-t),0); d=ImageDraw.Draw(L); f=font(sz); q=d.textbbox((0,0),word,font=f); d.text(((1080-q[2]-q[0])/2,30-q[1]),word,font=f,fill=255)
    l=np.asarray(L).astype(np.float32)[...,None]/255; gl=np.asarray(L.filter(ImageFilter.GaussianBlur(22))).astype(np.float32)[...,None]/255
    p=o[t:b]; w=p*(1-gl*.45)+np.array(col)*gl*.45; w=w*(1-l)+(np.array(col)*.9+20)*l; o[t:b]=w*(1-m)+p*m
    return Image.fromarray(np.clip(o,0,255).astype('uint8'))
def card(im,who,text):
    t,b=box(im); o=im.copy().convert('RGBA'); f=font(60); g=font(38); d=ImageDraw.Draw(o); w=max(d.textlength(x,font=f) for x in text)+90; h=100+76*len(text)+20; x0=(1080-w)/2; y0=t-h*.62
    s=Image.new('RGBA',o.size); ds=ImageDraw.Draw(s); ds.rounded_rectangle((x0+4,y0+12,x0+w+4,y0+h+12),36,fill=(0,0,0,150)); o.alpha_composite(s.filter(ImageFilter.GaussianBlur(16)))
    d=ImageDraw.Draw(o); d.rounded_rectangle((x0,y0,x0+w,y0+h),36,fill=(250,250,252,255)); d.text((x0+45,y0+22),who,font=g,fill=(225,30,170))
    for i,x in enumerate(text): d.text((x0+45,y0+80+76*i),x,font=f,fill=(20,20,26))
    return o.convert('RGB')
def rub(im,a,n,col):
    t,b=box(im); o=im.copy(); d=ImageDraw.Draw(o); f=font(84); w=d.textlength(a+' ',font=f); W=w+d.textlength(n,font=f); x=(1080-W)/2; d.text((x,t-150),a,font=f,fill='white'); d.text((x+w,t-150),n,font=f,fill=col); return o
a=grab('shorts/viral/zloy_rasstal/zloy_rasstal.mp4',float(sys.argv[2])); P=(240,40,180)
I=[('1. Слово за спиной',behind(a,'РАССТАЛСЯ',P)),('2. Вопрос карточкой',card(a,'Вопрос из чата',['Расстался с девушкой.','Что делать?'])),('3. Рубрика с номером',rub(a,'ВОПРОС ЗЛОМУ','№1',P))]
W=Image.new('RGB',(len(I)*560+20,1060),(28,28,32));d=ImageDraw.Draw(W)
for i,(n,x) in enumerate(I): W.paste(x.resize((540,960),3),(20+i*560,80));d.text((24+i*560,14),n,font=font(38),fill='white')
W.save('shorts/viral/fishka/varianty2.jpg',quality=93)
