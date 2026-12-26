#!/usr/bin/env python3
"""Проверка идей на немецком: python3 scripts/yt_idea_check.py "запрос" … — 100 единиц API за запрос; показывает немецкие ролики >3 мин с просмотрами, подписчиками, датой"""
import sys, html, json, os, concurrent.futures as cf
exec(open('/home/user/bizness/scripts/yt_channels.py').read().split('names = set')[0])
def go(q):
    for a in range(3):
        try: ids = [i["id"]["videoId"] for i in api("search", part="id", q=q, type="video", maxResults=25, relevanceLanguage="de", regionCode="DE")["items"]]; break
        except Exception as e: er = str(e)[:60]; time.sleep(3)
    else: return q, "ОШИБКА " + er
    if not ids: return q, []
    V = api("videos", part="snippet,statistics,contentDetails", id=",".join(ids))["items"]; o = []
    for v in V:
        l = (v["snippet"].get("defaultAudioLanguage") or v["snippet"].get("defaultLanguage") or "?")[:2]
        if l not in ("de", "?") or dur(v["contentDetails"].get("duration")) < 181: continue
        o.append((int(v["statistics"].get("viewCount", 0)), v["snippet"]["publishedAt"][:7], v["snippet"]["channelTitle"][:18], html.unescape(v["snippet"]["title"])[:78]))
    return q, o
res = list(cf.ThreadPoolExecutor(4).map(go, sys.argv[1:]))
for q, o in res:
    print(f"\n## {q}"); 
    if isinstance(o, str): print(o); continue
    for a in o[:8]: print("  %9d %s %-18s %s" % a)
