# кадр 940x940 из эфира → 1080, логотип букмекера на зелёной куртке размыт; wl.py вход выход нач дл [вставка Лёвы: a b]
import cv2,numpy as np,subprocess,sys,json,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from dt import det
M='/home/user/stream_watch/m/src/';I,O,A,D=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]);W=1080
ins=[float(v) for v in sys.argv[5:7]]
vf='[0:v]split[a][b];[a]crop=940:940:440:0,scale=1080:1080:flags=lanczos[m]'
if ins: vf+=f";[b]crop=536:300:1384:780[i];[m][i]overlay=544:780:enable='between(t,{ins[0]-A},{ins[1]-A})'"
else: vf+=';[b]nullsink;[m]null'
def rd(): return subprocess.Popen(['ffmpeg','-v','error','-ss',str(A),'-t',str(D),'-i',M+I+'.mp4','-filter_complex',vf+',fps=60','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=-1)
r=rd();B=[]
while True:
  b=r.stdout.read(W*W*3)
  if len(b)<W*W*3:break
  f=np.frombuffer(b,np.uint8).reshape(W,W,3);T_=len(B)/60;bx=[] if any(a<=T_<=b for a,b in json.loads(os.environ.get('BAN','[]'))) else det(f);h=cv2.cvtColor(f,cv2.COLOR_BGR2HSV);H,Sa,V=h[...,0],h[...,1],h[...,2]
  if ins and ins[0]<=A+len(B)/60<=ins[1]:
    r2=(((H<14)|(H>172))&(Sa>120)&(V>120)).astype(np.uint8);r2[:920]=0;r2[:,:560]=0;r2[:,760:]=0
    n,L,st,_=cv2.connectedComponentsWithStats(cv2.dilate(r2,np.ones((9,9),np.uint8)))
    bx+=[(x-4,y-4,a+8,e+8) for x,y,a,e,ar in st[1:] if 30<a<120 and 12<e<70]
  B.append(bx)
J=[[] for _ in B];mx=int(os.environ.get('MX','26'));SP=4
for i,L in enumerate(B):
  if i and ins and A+i/60>=ins[0]:continue
  for b in L:
    if b[1]>560:continue
    c=(b[0]+b[2]/2,b[1]+b[3]/2)
    for j in range(i+1,min(len(B),i+mx)):
      k=[q for q in B[j] if q[1]<560 and np.hypot(q[0]+q[2]/2-c[0],q[1]+q[3]/2-c[1])<30+(j-i)*4]
      if k:
        q=k[0]
        for m in range(i+1,j):
          u=(m-i)/(j-i);z=[int(v*(1-u)+w_*u) for v,w_ in zip(b,q)];g_=min(1,min(m-i,j-m)/15);J[m].append((int(z[0]-14*g_),int(z[1]-58*g_),int(z[2]+28*g_),int(z[3]+70*g_)))
        break
B=[a+b for a,b in zip(B,J)]
for a,b,*k in json.loads(os.environ.get('MAN','[]')):
  for i in range(int(a*60),min(len(B),int(b*60)+1)):B[i]=B[i]+[tuple(k)]
r=rd();w=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {W}x{W} -r 60 -i - -ss {A} -t {D} -i {M}{I}.mp4 -map 0:v -map 1:a -c:v libx264 -preset veryfast -crf 13 -pix_fmt yuv420p -c:a aac -b:a 256k {M}{O}.mp4'.split(),stdin=-1)
for i in range(len(B)):
  f=np.frombuffer(r.stdout.read(W*W*3),np.uint8).reshape(W,W,3).copy()
  for L in B[max(0,i-SP):i+SP+1]:
    for x,y,a,e in L:
      x0,y0=max(0,x),max(0,y);z=f[y0:y+e,x0:x+a]
      if z.size:f[y0:y+e,x0:x+a]=cv2.GaussianBlur(z,(0,0),11)
  w.stdin.write(f.tobytes())
w.stdin.close();w.wait();print(O,len(B),sum(map(bool,B)))
