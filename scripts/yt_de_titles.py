import sys,time,html
src=open('/home/user/bizness/scripts/yt_gap.py').read().split('topics =')[0];exec(src)
seen={}
for q in sys.argv[1:]:
    for a in range(2):
        try:
            r=api("search",part="snippet",q=q,type="video",maxResults=40,relevanceLanguage="de",regionCode="DE")["items"];break
        except Exception as e: r=None;time.sleep(5)
    print("##",q,"| ответов","ОШИБКА" if r is None else len(r),flush=True)
    for x in r or []:
        i=x["id"]["videoId"];t=html.unescape(x["snippet"]["title"])
        if i not in seen: seen[i]=t; print("  ",i,x["snippet"]["channelTitle"][:18],"|",t[:105],flush=True)
    time.sleep(2)
