# Запечённый свет мест → картинки: python src/blender/tone_bk.py [место …]
import bpy,os,sys,glob
import numpy as np
EX={'night':.62,'dark':1.5,'day':.36}; ONE={'kitchen_eve_night':.36,'street_day':.42,'street_night':.62,'hall_night':.75,'fridge_day':.40}
for f in sorted(glob.glob('out/bk_*.exr')):
    n=os.path.basename(f)[3:-4]; pl,A,v=n.rsplit('_',2)
    if len(sys.argv)>1 and pl not in sys.argv[1:]: continue
    i=bpy.data.images.load(os.path.abspath(f)); i.colorspace_settings.name='Non-Color'; w,h=i.size; a=np.empty(w*h*4,np.float32); i.pixels.foreach_get(a); a=a.reshape(-1,4); c=np.maximum(a[:,:3],0); m=c.max(1)
    E=ONE.get(pl+'_'+v,EX[v]); print(n,'p50/p95',np.percentile(m[m>.001],(50,95)).round(3),'E',E,flush=True)
    c=c*E; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); y=(c@np.array([.2126,.7152,.0722],np.float32))[:,None]; c=np.clip(y+(c-y)*(1.28 if v=='day' else 1.12),0,1); c=np.where(c<.0031308,c*12.92,1.055*c**(1/2.4)-.055)
    o=bpy.data.images.new(n+'o',w,h,alpha=False); a[:,:3]=c; a[:,3]=1; o.pixels.foreach_set(a.ravel()); o.file_format='JPEG'; o.filepath_raw=os.path.abspath(f'public/sosedka/3d/{n}.jpg'); o.save(quality=92)
