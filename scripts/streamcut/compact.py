# compact.py tr.txt [от] [до] — расшифровка эфира сжато: метка времени раз в ~20 с, повторы убраны
import sys,re
a=float(sys.argv[2]) if len(sys.argv)>2 else 0; b=float(sys.argv[3]) if len(sys.argv)>3 else 1e9; last=-99; p=''
for l in open(sys.argv[1]):
    m=re.match(r'([\d.]+)\s+(.*)',l)
    if not m: continue
    t=float(m[1]); x=re.sub(r'(.)\1{4,}',r'\1',m[2])[:300]
    if t<a or t>b or x==p: continue
    p=x
    if t-last>20: print(f'\n{t:.0f}: ',end=''); last=t
    print(x,end=' ')
print()
