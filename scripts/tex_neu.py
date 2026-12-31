# фактуры (бесшовные) для объёмных фонов: песок, бетон, ржавчина, снег, порода → public/schnitt/tex
import numpy as np
from PIL import Image
N=1024; r=np.random.default_rng(7); fx=np.fft.fftfreq(N)[None,:]*N; fy=np.fft.fftfreq(N)[:,None]*N
def rau(b,lo=1,hi=400,ax=1,ay=1):
    f=np.sqrt((fx*ax)**2+(fy*ay)**2); f[0,0]=1; a=np.where((f>=lo)&(f<=hi),f**-b,0)
    n=np.fft.ifft2(np.fft.fft2(r.standard_normal((N,N)))*a).real; return (n-n.mean())/n.std()
def licht(h,s): gx=np.roll(h,-1,1)-np.roll(h,1,1); gy=np.roll(h,-1,0)-np.roll(h,1,0); return -(gx+gy)*s
def aus(n,rgb): Image.fromarray(np.clip(rgb,0,255).astype('uint8')).save(f'public/schnitt/tex/{n}.jpg',quality=86)
def grau(n,h): aus(n,np.repeat((128+h)[:,:,None],3,2))
y,x=np.mgrid[0:N,0:N]/N
w=rau(2.2,1,20)*.035; rip=np.sin(2*np.pi*(18*y+w*18+.6*np.sin(2*np.pi*x)))
grau('sand',licht(rip*9+rau(1.2,2,60)*5,2.2)+rau(.2,90,500)*9)
grau('beton',rau(1.8,1,60)*13+licht(rau(1.3,8,300)*4,3)+rau(.1,120,500)*5)
grau('schnee',licht(rau(2.1,1,70)*30,2.4)*1.0+rau(.1,150,500)*4)
grau('fels',licht(rau(1.7,2,220)*34,1.7)+rau(1.6,1,14)*12)
a=np.clip(rau(1.6,2,200)*.5+.5,0,1)[:,:,None]; base=np.array([118,62,38.])*(1-a)+np.array([176,98,52.])*a
aus('rost',base+(licht(rau(1.4,4,300)*18,1.6)+rau(.1,100,500)*6)[:,:,None])
