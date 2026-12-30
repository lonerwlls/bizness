# python3 scripts/yt_covers.py en "запрос" ["запрос"…] — обложки соперников по просмотрам → out/cov/<язык>.jpg (в git не класть)
import json, os, sys, subprocess, urllib.request, urllib.parse
def api(ep, **p):
    p["key"] = os.environ["YOUTUBE_API_KEY"]
    with urllib.request.urlopen(f"https://www.googleapis.com/youtube/v3/{ep}?" + urllib.parse.urlencode(p), timeout=30) as r: return json.load(r)
la, ids = sys.argv[1], []
for q in sys.argv[2:]: ids += [i["id"]["videoId"] for i in api("search", part="snippet", q=q, type="video", maxResults=25, relevanceLanguage=la)["items"]]
vs = sorted(api("videos", part="snippet,statistics", id=",".join(dict.fromkeys(ids[:50])))["items"], key=lambda v: -int(v["statistics"].get("viewCount", 0)))[:16]; os.makedirs(f"out/cov/{la}", exist_ok=True)
for n, v in enumerate(vs):
    print(n + 1, v["statistics"].get("viewCount"), v["snippet"]["publishedAt"][:10], v["snippet"]["title"][:90]); urllib.request.urlretrieve(v["snippet"]["thumbnails"]["medium"]["url"], f"out/cov/{la}/{n:02d}.jpg")
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", f"out/cov/{la}/%02d.jpg", "-vf", "scale=320:180,tile=4x4", "-frames:v", "1", f"out/cov/{la}.jpg"])
