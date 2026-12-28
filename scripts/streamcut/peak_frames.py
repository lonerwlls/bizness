#!/usr/bin/env python3
# Стоп-кадр каждого сильного места (вывод peaks.py) одним листом: видно, крупная ли камера. peak_frames.py <pk.txt> <out.jpg> [сколько]
import sys, os, re, subprocess, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../stream_watch')
import hls_tools as H
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
L = [re.match(r'(\d+) (\d+)-(\d+) пик (\d+)', l).groups() for l in open(sys.argv[1]).read().splitlines()[:int(sys.argv[3]) if len(sys.argv) > 3 else 60]]
def pl(v):
    try: return v, H.playlist('https://www.twitch.tv/videos/' + v, '480p/360p/160p')
    except Exception as e: return v, None
with ThreadPoolExecutor(6) as ex: PL = dict(ex.map(pl, {l[0] for l in L}))
def one(l):
    t = int(l[3]) + 12
    try:
        d, t0 = H.grab_bytes(PL[l[0]], t, t + .5)
        with tempfile.NamedTemporaryFile(suffix='.mp4', delete=False) as f: f.write(d)
        o = f.name + '.jpg'; subprocess.run(['ffmpeg', '-loglevel', 'quiet', '-y', '-i', f.name, '-frames:v', '1', '-vf', 'scale=320:180', o]); im = Image.open(o).convert('RGB'); os.remove(o); os.remove(f.name)
    except Exception: im = Image.new('RGB', (320, 180), (60, 0, 0))
    d = ImageDraw.Draw(im); d.rectangle((0, 0, 150, 13), fill=(0, 0, 0)); d.text((3, 1), f'{l[0]} {l[3]}', fill=(255, 255, 0)); return im
with ThreadPoolExecutor(6) as ex: I = list(ex.map(one, L))
S = Image.new('RGB', (320 * 6, 180 * ((len(I) + 5) // 6)))
for j, im in enumerate(I): S.paste(im, (320 * (j % 6), 180 * (j // 6)))
S.save(sys.argv[2], quality=80)
