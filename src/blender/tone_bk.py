# Запечённый свет мест → картинки: python src/blender/tone_bk.py [место …]
import bpy,os,sys,glob
import numpy as np
def ext(m,r,f):
    # максимум/минимум по квадрату (2r+1)
    for ax in (0,1):
        o=m.copy()
        for d in range(1,r+1):
            for s_ in (d,-d): o=f(o,np.roll(m,s_,ax))
        m=o
    return m
def heal(c,m,h,w):
    # тонкие чёрные швы на стыках развёртки → цвет соседей
    M=m.reshape(h,w); cl=ext(ext(M,3,np.maximum),3,np.minimum); bad=M<cl*.35; C=c.reshape(h,w,3).copy(); g=~bad; n=int(bad.sum())
    for _ in range(6):
        if g.all(): break
        s=np.zeros_like(C); k=np.zeros((h,w),np.float32)
        for dy in (-1,0,1):
            for dx in (-1,0,1): q=np.roll(g,(dy,dx),(0,1)); s+=np.roll(C,(dy,dx),(0,1))*q[...,None]; k+=q
        z=(~g)&(k>0); C[z]=s[z]/k[z][:,None]; g=g|z
    print('  швов',n,flush=True); return C.reshape(-1,3)
EX={'night':.62,'dark':.7,'day':.36}; ONE={'cabin_night':.47,'kitchen_eve_night':.36,'street_day':.42,'street_night':.62,'hall_night':.75,'fridge_day':.40}
for f in sorted(glob.glob('out/bk_*.exr')):
    n=os.path.basename(f)[3:-4]; pl,A,v=n.rsplit('_',2)
    if len(sys.argv)>1 and pl not in sys.argv[1:]: continue
    i=bpy.data.images.load(os.path.abspath(f)); i.colorspace_settings.name='Non-Color'; w,h=i.size; a=np.empty(w*h*4,np.float32); i.pixels.foreach_get(a); a=a.reshape(-1,4); c=np.maximum(a[:,:3],0); m=c.max(1); c=heal(c,m,h,w)
    E=ONE.get(pl+'_'+v,EX[v]); print(n,'p50/p95',np.percentile(m[m>.001],(50,95)).round(3),'E',E,flush=True)
    c=c*E; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); y=(c@np.array([.2126,.7152,.0722],np.float32))[:,None]; c=np.clip(y+(c-y)*(1.28 if v=='day' else 1.12),0,1); c=np.where(c<.0031308,c*12.92,1.055*c**(1/2.4)-.055)
    o=bpy.data.images.new(n+'o',w,h,alpha=False); a[:,:3]=c; a[:,3]=1; o.pixels.foreach_set(a.ravel()); o.file_format='JPEG'; o.filepath_raw=os.path.abspath(f'public/{"metel" if pl in ("cabin","mount","canteen","bus") else "sosedka"}/3d/{n}.jpg'); o.save(quality=92)
