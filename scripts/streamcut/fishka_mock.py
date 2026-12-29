"""Наброски «фишки» канала ledyboi: кадр готовой нарезки + вариант оформления."""
import sys, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops
FT='public/towers/fonts/'
def font(sz):
    import glob
    p=[f for f in glob.glob('shorts/fonts/*')+glob.glob('scripts/streamcut/*.ttf') if 'swald' in f] or glob.glob('shorts/fonts/Uncage*')
    f=ImageFont.truetype(p[0],sz)
    try: f.set_variation_by_axes([700])
    except Exception: pass
    return f
def grab(p,t):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',p,'-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-'],capture_output=True).stdout
    return Image.frombytes('RGB',(1080,1920),r)
def box(im):
    a=np.asarray(im.convert('L')).astype(float).mean(1); ys=np.where(a>14)[0]
    m=a[540:1380].size; top=next(y for y in range(200,900) if a[y:y+6].min()>14); bot=next(y for y in range(1900,1000,-1) if a[y-6:y].min()>14)
    return top,bot
def glow(im,draw,col,power):
    L=Image.new('L',im.size,0); draw(ImageDraw.Draw(L))
    out=im
    for r,k in((70,1.0*power),(26,.9*power),(8,.8*power)):
        b=np.asarray(L.filter(ImageFilter.GaussianBlur(r))).astype(float)/255*k*(3 if r>50 else 1.7)
        out=ImageChops.add(out,Image.fromarray(np.clip(b[...,None]*np.array(col),0,255).astype('uint8')))
    core=np.asarray(L).astype(float)[...,None]/255; c=np.array(col)*(1-.65*power)+255*.65*power
    return Image.fromarray((np.asarray(out)*(1-core)+c*core).astype('uint8'))
def led(im,col,power):
    t,b=box(im); return glow(im,lambda d:d.rounded_rectangle((10,t-6,1069,b+6),26,outline=255,width=9),col,power)
def lines(im,col,power):
    t,b=box(im); return glow(im,lambda d:[d.rounded_rectangle((40,y-6,1039,y+6),6,fill=255) for y in(t-16,b+16)],col,power)
def tag(im,col,text):
    t,b=box(im); f=font(96); d=ImageDraw.Draw(im); w=d.textlength(text,font=f)
    return glow(im,lambda d:d.text(((1080-w)/2,t-175),text,font=f,fill=255),col,.75)
