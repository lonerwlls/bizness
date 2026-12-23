import os,json,sys
src=open('scripts/yt_gap.py').read().split('topics =')[0];exec(src)
from concurrent.futures import ThreadPoolExecutor
T=json.load(open(sys.argv[1]))
def one(q):
    try:r=api("search",part="id",q=q,type="video",maxResults=25,relevanceLanguage="de",regionCode="DE")
    except Exception as e:return [("ERR",str(e))]
    ids=[i["id"]["videoId"] for i in r["items"]]
    if not ids:return []
    return [(int(v["statistics"].get("viewCount",0)),dur(v["contentDetails"]["duration"]),v["snippet"]["title"][:100],v["snippet"]["channelTitle"][:20],v["id"]) for v in api("videos",part="snippet,statistics,contentDetails",id=",".join(ids))["items"] if DE.search(v["snippet"]["title"])]
for n,qs in T.items():
    s={}
    with ThreadPoolExecutor(4) as p:
        for L in p.map(one,qs):
            for x in L:s[x[-1]]=x
    print("##",n)
    for x in sorted(s.values(),key=str) if any(x[0]=="ERR" for x in s.values()) else sorted(s.values(),reverse=True)[:22]:print("  ",x[:4])
