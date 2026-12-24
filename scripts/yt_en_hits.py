# Что залетает на английском: python3 scripts/yt_en_hits.py [с даты ГГГГ-ММ-ДД] "запрос" ... (1 поиск на запрос)
import sys,html,os
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"yt_gap.py")).read().split('topics =')[0];exec(src)
since,qs=sys.argv[1],sys.argv[2:];seen={}
for q in qs:
    try:
        ids=[x["id"]["videoId"] for x in api("search",part="id",q=q,type="video",maxResults=50,relevanceLanguage="en",regionCode="US",order="viewCount",publishedAfter=since+"T00:00:00Z")["items"]]
        for v in api("videos",part="snippet,statistics,contentDetails",id=",".join(ids))["items"]:
            s=v["snippet"];seen[v["id"]]=(int(v["statistics"].get("viewCount",0)),s["publishedAt"][:10],dur(v["contentDetails"]["duration"]),s["channelTitle"][:22],html.unescape(s["title"])[:100])
    except Exception as e: print("ОШИБКА",q,str(e)[:60])
for k,r in sorted(seen.items(),key=lambda z:-z[1][0]):
    if r[2]>150 and r[0]>60000: print(k,*r,sep=" | ")
