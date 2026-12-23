# Запечённый свет → картинки для движка (своя цветокоррекция: сочные цвета, мягкие света). python src/blender/tone.py [яркость] [сочность]
import bpy,os,sys
import numpy as np
E=float(sys.argv[1]) if len(sys.argv)>1 else .33; SAT=float(sys.argv[2]) if len(sys.argv)>2 else 1.3
for k in ('shell','furn','props'):
    i=bpy.data.images.load(os.path.abspath(f'out/bake_{k}.exr')); i.colorspace_settings.name='Non-Color'; w,h=i.size
    a=np.empty(w*h*4,np.float32); i.pixels.foreach_get(a); a=a.reshape(-1,4); c=np.maximum(a[:,:3],0)
    print(k,'яркость p50/p95',np.percentile(c[c.max(1)>.001].max(1),(50,95)).round(2))
    if k=='shell': d=c.max(1)<.06; c[d]=(.46,.36,.72)  # торцы внутри стен чёрные: закрываем швы цветом стены
    c=c*E; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14)
    y=(c@np.array([.2126,.7152,.0722],np.float32))[:,None]; c=np.clip(y+(c-y)*SAT,0,1); c=np.where(c<.0031308,c*12.92,1.055*c**(1/2.4)-.055)
    o=bpy.data.images.new(k+'o',w,h,alpha=False); a[:,:3]=c; a[:,3]=1; o.pixels.foreach_set(a.ravel()); o.file_format='JPEG'; o.filepath_raw=os.path.abspath(f'public/sosedka/3d/{k}.jpg'); o.save(quality=93)
