# Занята ли тема на немецком: по запросу печатает только немецкие заголовки с просмотрами. python3 scripts/yt_de_short.py "запрос" ...
import sys,html,os
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"yt_gap.py")).read().split('topics =')[0];exec(src)
from concurrent.futures import ThreadPoolExecutor
def one(q):
    try:
        r=api("search",part="snippet",q=q,type="video",maxResults=30,relevanceLanguage="de",regionCode="DE")["items"]
        v=api("videos",part="snippet,statistics",id=",".join(x["id"]["videoId"] for x in r))["items"] if r else []
        return q,len(r),[(int(x["statistics"].get("viewCount",0)),html.unescape(x["snippet"]["title"])[:92]) for x in v if DE.search(x["snippet"]["title"])][:18]
    except Exception as e: return q,"ОШИБКА "+str(e)[:40],[]
with ThreadPoolExecutor(3) as ex:
    for q,n,l in ex.map(one,sys.argv[1:]):
        print("##",q,"| всего",n)
        for a,t in l: print("   ",a,t)
