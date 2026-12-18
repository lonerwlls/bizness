# Сжимает длинные паузы в озвучке Edge TTS и пересчитывает тайминги слов.
# python3 scripts/tighten_voice.py in.mp3 voice.ts out.mp3 out_voice.ts [макс_пауза=0.38]
import sys,json,re,subprocess
src,ts,out,ots=sys.argv[1:5]; mx=float(sys.argv[5]) if len(sys.argv)>5 else 0.38
txt=open(ts,encoding='utf8').read(); v=json.loads(re.search(r'\{.*\}',txt,re.S).group(0))
W=v['words']; segs=[]; cut=0.0; start=0.0
for i in range(len(W)-1):
    gap=W[i+1]['t']-W[i]['e']
    if gap>mx:
        a=W[i]['e']+mx/2; b=W[i+1]['t']-mx/2
        segs.append((start,a)); start=b
segs.append((start,v['dur']))
# сдвиги
shift=[];acc=0.0;prev_end=0.0
for k,(a,b) in enumerate(segs):
    acc+= a-prev_end if k>0 else a; shift.append((a,b,acc)); prev_end=b
def nt(t):
    for a,b,s in shift:
        if t<=b+1e-6: return max(0,t-s) if t>=a else a-s
    return t-shift[-1][2]
for w in W: w['t']=round(nt(w['t']),3); w['e']=round(nt(w['e']),3)
f=';'.join(f"[0]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={b-a-0.02:.3f}:d=0.02[s{k}]" for k,(a,b) in enumerate(segs))
f+=';'+''.join(f'[s{k}]' for k in range(len(segs)))+f'concat=n={len(segs)}:v=0:a=1[o]'
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',src,'-filter_complex',f,'-map','[o]','-b:a','160k',out],check=True)
d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',out]))
v['dur']=round(d,3); open(ots,'w',encoding='utf8').write('// Озвучка со сжатыми паузами (tighten_voice.py)\nexport const VOICE = '+json.dumps(v,ensure_ascii=False)+';\n')
print('dur',d)
