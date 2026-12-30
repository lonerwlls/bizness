# python3 scripts/yt_kanal.py @handle [@handle…] — все ролики канала по просмотрам
import json, os, sys, re, urllib.request, urllib.parse
def api(ep, **p):
    p["key"] = os.environ["YOUTUBE_API_KEY"]
    with urllib.request.urlopen(f"https://www.googleapis.com/youtube/v3/{ep}?" + urllib.parse.urlencode(p), timeout=30) as r: return json.load(r)
def dur(s): m = re.match(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", s or ""); return sum(int(x or 0) * k for x, k in zip(m.groups(), (3600, 60, 1))) if m else 0
import signal; signal.signal(signal.SIGPIPE, signal.SIG_DFL)
for h in sys.argv[1:]:
    c = api("channels", part="snippet,statistics,contentDetails", forHandle=h)["items"][0]; ids, tok = [], None
    while len(ids) < 150:
        r = api("playlistItems", part="contentDetails", playlistId=c["contentDetails"]["relatedPlaylists"]["uploads"], maxResults=50, **({"pageToken": tok} if tok else {})); ids += [i["contentDetails"]["videoId"] for i in r["items"]]; tok = r.get("nextPageToken")
        if not tok: break
    vs = [v for i in range(0, len(ids), 50) for v in api("videos", part="snippet,statistics,contentDetails", id=",".join(ids[i:i + 50]))["items"]]
    print("##", h, c["statistics"].get("subscriberCount"), "роликов", len(vs))
    for v in sorted(vs, key=lambda v: -int(v["statistics"].get("viewCount", 0))): print(v["statistics"].get("viewCount"), v["snippet"]["publishedAt"][:10], f"{dur(v['contentDetails']['duration']) // 60}:{dur(v['contentDetails']['duration']) % 60:02d}", v["id"], v["snippet"]["title"][:110])
