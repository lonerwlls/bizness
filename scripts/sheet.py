import glob,sys
from PIL import Image,ImageDraw
g=sorted(glob.glob(sys.argv[1]+'/*.png')); w,h=Image.open(g[0]).size; c=int(sys.argv[3]) if len(sys.argv)>3 else 2; s=Image.new('RGB',(w*c,h*-(-len(g)//c)))
for i,p in enumerate(g): s.paste(Image.open(p).convert('RGB'),(i%c*w,i//c*h)); ImageDraw.Draw(s).text((i%c*w+6,i//c*h+4),p[-8:-4],fill=(255,255,0))
s.save(sys.argv[2])
