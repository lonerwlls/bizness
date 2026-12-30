# python3 scripts/yt_stark.py "запрос|запрос2" "другая тема|…" — немецкие ролики по теме, все длины; *** = сильный (>30 тыс. за 2 года)
import json, os, sys, datetime, urllib.request, urllib.parse, re
from concurrent.futures import ThreadPoolExecutor
def api(ep, **p):
    p["key"] = os.environ["YOUTUBE_API_KEY"]
    with urllib.request.urlopen(f"https://www.googleapis.com/youtube/v3/{ep}?" + urllib.parse.urlencode(p), timeout=30) as r: return json.load(r)
alt = (datetime.date.today() - datetime.timedelta(730)).isoformat()
def tema(T):
    ids = {}
    for q in T.split("|"):
        for l in ("medium", "short", "long"):
            for i in api("search", part="id", q=q, type="video", maxResults=20, relevanceLanguage="de", regionCode="DE", videoDuration=l)["items"]: ids[i["id"]["videoId"]] = 1
    ids = list(ids); vs = [v for k in range(0, len(ids), 50) for v in api("videos", part="snippet,statistics,contentDetails", id=",".join(ids[k:k + 50]))["items"]]
    de = [v for v in vs if (v["snippet"].get("defaultAudioLanguage") or "").startswith("de") or re.search(r"\b(der|die|das|ein|eine|im|wie|warum|und|unter|auf|ist|von)\b", v["snippet"]["title"].lower())]
    o = [f"## {T}"]
    for v in sorted(de, key=lambda v: -int(v["statistics"].get("viewCount", 0)))[:11]:
        n, d = int(v["statistics"].get("viewCount", 0)), v["snippet"]["publishedAt"][:10]; o.append(f"{'***' if n > 30000 and d > alt else '   '} {n} {d} {v['contentDetails']['duration'][2:]} {v['id']} {v['snippet']['title'][:95]}")
    return "\n".join(o)
for r in ThreadPoolExecutor(4).map(tema, sys.argv[1:]): print(r)
