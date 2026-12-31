import cv2,numpy as np,subprocess
M='/home/user/stream_watch/m/src/';W=1080
def det(f):
  h=cv2.cvtColor(f,cv2.COLOR_BGR2HSV);H,Sa,V=h[...,0],h[...,1],h[...,2]
  g=((H>28)&(H<80)&(Sa>110)&(V>50)).astype(np.uint8);red=(((H<11)|(H>170))&(Sa>110)&(V>55)).astype(np.uint8)
  d=(V<72)&~((H>28)&(H<90)&(Sa>70));q=cv2.morphologyEx((d|(red>0)).astype(np.uint8),cv2.MORPH_OPEN,np.ones((7,7),np.uint8))
  n,L,st,_=cv2.connectedComponentsWithStats(q);o=[]
  for x,y,a,e,ar in st[1:]:
    if not(26<=a<=135 and 12<=e<=80 and ar>.45*a*e and a>e*1.1 and y<600):continue
    rs=red[y:y+e,x:x+a].sum()
    if rs<25 or (V[y:y+e,x:x+a]<72).mean()<.3:continue
    p=10;R=g[max(0,y-p):y+e+p,max(0,x-p):x+a+p];t=(R.sum()-g[y:y+e,x:x+a].sum())/max(1,R.size-a*e)
    if t>.42:o.append((int(x)-8,int(y)-8,int(a)+16,int(e)+16))
  return o
if __name__=='__main__':
  for t in (76.05,76.1,76.15,76.2,87.35,87.45,87.6,87.75,64,66,85,90,95):
    b=subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',M+'an_nochleg.mp4','-frames:v','1','-vf','crop=940:940:440:0,scale=1080:1080','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=-1).stdout
    print(t,det(np.frombuffer(b,np.uint8).reshape(W,W,3)))
