# comp.py вход выход "0:Вопрос,24:Юля" [нач длит] — квадрат 1080: Эвелон, под ним Злой и говорящий/вопрос
import sys,subprocess
f,o,sch=sys.argv[1:4];ss=sys.argv[4:6]
L=[(float(a),b) for a,b in (x.split(':') for x in sch.split(','))]
X={'Юля':773,'Макс':1146,'Костя':1521}
fc=("[0:v]split=8[a][b][c][d][p][k1][k2][k3];[a]crop=750:353:28:722,pad=750:750:0:394[bg];[b]crop=580:396:50:328[ev];"
"[c]crop=50:396:0:328,scale=88:396[l];[d]crop=50:396:0:328,hflip,scale=88:396[r];[bg][l]overlay=0:0[x1];[x1][r]overlay=662:0[x2];[x2][ev]overlay=85:0[v0];"
"[p]crop=1040:655:730:45,scale=370:239:flags=lanczos[q0];")
en={}
for i,(t,w) in enumerate(L):
    e=L[i+1][0] if i+1<len(L) else 999
    en.setdefault(w,[]).append(f'gte(t,{t})*lt(t,{e})')
for j,w in enumerate(X): fc+=f"[k{j+1}]crop=370:333:{X[w]}:745[q{j+1}];"
for j,w in enumerate(['Вопрос']+list(X)):
    y=422 if w=='Вопрос' else 417
    fc+=f"[v{j}][q{j}]overlay=374:{y}:enable='{'+'.join(en.get(w,['0']))}'[v{j+1}];"
fc+="[v4]drawbox=x=0:y=668:w=750:h=82:c=0x07160e:t=fill,scale=1080:1080:flags=lanczos,format=yuv420p[v]"
pre=['-ss',ss[0],'-t',ss[1]] if ss else []
subprocess.run(['ffmpeg','-v','error','-y']+pre+['-i',f,'-filter_complex',fc,'-map','[v]','-map','0:a','-c:v','libx264','-preset','veryfast','-crf','10','-c:a','copy',o],check=True)
