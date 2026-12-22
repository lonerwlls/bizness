import json,sys,os,urllib.request,concurrent.futures as cf
H={'User-Agent':'asset-fetch'}
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=100).read()
def plan(i,res):
    j=json.loads(get('https://api.polyhaven.com/files/'+i)); out=[]
    if 'blend' in j:
        b=j['blend'].get(res) or j['blend'][min(j['blend'])]; b=b['blend']; out.append((i+'.blend',b['url'],b['size'])); out+=[(k,v['url'],v['size']) for k,v in b.get('include',{}).items()]
    elif 'hdri' in j: b=j['hdri'][res]['hdr']; out.append((i+'.hdr',b['url'],b['size']))
    return [(i+'/'+a,u,s) for a,u,s in out]
dry=sys.argv[1]=='dry'; ps=[]
with cf.ThreadPoolExecutor(8) as ex:
    def one(a):
        i,_,r=a.partition(':'); 
        try: p=plan(i,r or '1k')
        except Exception as e: return i,None,e
        if not dry:
            for f,u,s in p:
                q=os.path.normpath('/opt/bl/assets/'+f); assert q.startswith('/opt/bl/assets/')
                if os.path.exists(q) and os.path.getsize(q)==s: continue
                os.makedirs(os.path.dirname(q),exist_ok=True); open(q,'wb').write(get(u))
        return i,sum(s for *_,s in p)/1e6,len(p)
    for r in ex.map(one,sys.argv[2:]): print(*r)
