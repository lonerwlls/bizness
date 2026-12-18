#!/usr/bin/env python3
"""Как yt_gap.py, но три языка: спрос на английском, конкуренция на русском и немецком.
python3 scripts/yt_gap3.py topics.json out.json   (topics: {name: [ru, de, en]})"""
import json, os, re, sys, urllib.request, urllib.parse
KEY = os.environ["YOUTUBE_API_KEY"]
def api(ep, **p):
    p["key"] = KEY
    with urllib.request.urlopen(f"https://www.googleapis.com/youtube/v3/{ep}?" + urllib.parse.urlencode(p), timeout=30) as r: return json.load(r)
def dur(s):
    m = re.match(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", s or ""); return sum(int(x or 0)*k for x,k in zip(m.groups(), (3600,60,1)))
DE = re.compile(r"[äöüß]|\b(der|die|das|und|wie|du|wenn|im|auf|mit|ein|eine|was|passiert|warum|wäre|haben|sind|ist)\b", re.I)
RU = re.compile(r"[а-яё]", re.I)
def look(q, lang, region):
    r = api("search", part="id", q=q, type="video", maxResults=25, relevanceLanguage=lang, regionCode=region, order="relevance")
    ids = [i["id"]["videoId"] for i in r.get("items", [])]
    if not ids: return []
    vs = api("videos", part="snippet,statistics,contentDetails", id=",".join(ids))["items"]
    return [dict(t=v["snippet"]["title"], ch=v["snippet"]["channelTitle"], v=int(v["statistics"].get("viewCount", 0)), sec=dur(v["contentDetails"]["duration"]), d=v["snippet"]["publishedAt"][:10]) for v in vs]
topics = json.load(open(sys.argv[1])); out = {}
for name, (qru, qde, qen) in topics.items():
    ru = sorted([x for x in look(qru, "ru", "RU") if x["sec"] >= 120 and RU.search(x["t"])], key=lambda x: -x["v"])
    de = sorted([x for x in look(qde, "de", "DE") if x["sec"] >= 120 and DE.search(x["t"])], key=lambda x: -x["v"])
    en = sorted([x for x in look(qen, "en", "US") if x["sec"] >= 120], key=lambda x: -x["v"])
    f = lambda l: sum(x["v"] for x in l[:5])
    out[name] = dict(ru_top=ru[:5], de_top=de[:5], en_top=en[:5], ru5=f(ru), de5=f(de), en5=f(en))
    print(f"{name:28s} EN5 {f(en):>12,} | RU5 {f(ru):>11,} ({len(ru)}) | DE5 {f(de):>11,} ({len(de)})", flush=True)
    json.dump(out, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
