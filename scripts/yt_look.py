#!/usr/bin/env python3
"""Канал или ролик: python3 scripts/yt_look.py @handle|videoId … — подписчики, последние ≤400 роликов, топ по просмотрам (почти без лимита API)"""
import sys, statistics, html
exec(open('/home/user/bizness/scripts/yt_channels.py').read().split('names = set')[0])
def look(cid=None, handle=None):
    c = api("channels", part="snippet,statistics,contentDetails", **({"forHandle": handle} if handle else {"id": cid})).get("items")
    if not c: print("НЕ НАЙДЕН", handle or cid); return
    c = c[0]; s = c["statistics"]; print(f"\n=== {c['snippet']['title']} | подписчиков {s.get('subscriberCount')} | роликов {s['videoCount']} | просмотров {s['viewCount']} | с {c['snippet']['publishedAt'][:10]}\n{c['snippet']['description'][:300]!r}")
    up = c["contentDetails"]["relatedPlaylists"]["uploads"]; ids = []; tok = None
    while len(ids) < 400:
        r = api("playlistItems", part="contentDetails", playlistId=up, maxResults=50, **({"pageToken": tok} if tok else {})); ids += [i["contentDetails"]["videoId"] for i in r["items"]]; tok = r.get("nextPageToken")
        if not tok: break
    v = []
    for i in range(0, len(ids), 50):
        for x in api("videos", part="snippet,statistics,contentDetails", id=",".join(ids[i:i+50]))["items"]: v.append((int(x["statistics"].get("viewCount", 0)), dur(x["contentDetails"].get("duration")), x["snippet"]["publishedAt"][:10], html.unescape(x["snippet"]["title"])))
    L = [x for x in v if x[1] > 180]
    print(f"взято {len(v)}, длинных {len(L)}, медиана просмотров длинных {statistics.median([x[0] for x in L]) if L else '-'}, медиана длины {statistics.median([x[1] for x in L])/60 if L else 0:.0f} мин")
    print("ТОП"); [print(f"{a:>10} {d//60:>3}:{d%60:02} {p} {t[:100]}") for a, d, p, t in sorted(L, reverse=True)[:16]]
    print("СВЕЖИЕ"); [print(f"{a:>10} {d//60:>3}:{d%60:02} {p} {t[:100]}") for a, d, p, t in L[:6]]
for a in sys.argv[1:]:
    if a.startswith("@"): look(handle=a)
    else:
        x = api("videos", part="snippet,statistics,contentDetails", id=a)["items"]
        if not x: print("ролик не найден", a); continue
        x = x[0]; print("\n### РОЛИК", x["snippet"]["title"], x["statistics"], x["contentDetails"]["duration"], x["snippet"]["publishedAt"][:10], "\n", x["snippet"]["description"][:900]); look(cid=x["snippet"]["channelId"])
