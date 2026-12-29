#!/usr/bin/env python3
# Размыть место в готовом ролике (сигарета, баннер): blur_fix.py ролик.mp4 "t0,t1,cx,cy,rx,ry; ..." — овал с мягким краем, файл заменяется
import sys, subprocess, os, tempfile
from PIL import Image, ImageDraw, ImageFilter
f = sys.argv[1]; R = [list(map(float, r.split(','))) for r in sys.argv[2].split(';') if r.strip()]; d = tempfile.mkdtemp(); inp = []; fc = f'[0:v]split={len(R) + 1}[v0]' + ''.join(f'[s{i}]' for i in range(len(R)))
for i, (a, b, x, y, rx, ry) in enumerate(R):
    p = 30; w, h = (int(2 * (r + p)) // 2 * 2 for r in (rx, ry)); im = Image.new('L', (w, h), 0); ImageDraw.Draw(im).ellipse((p, p, w - p, h - p), fill=255); im.filter(ImageFilter.GaussianBlur(12)).save(f'{d}/{i}.png'); inp += ['-loop', '1', '-i', f'{d}/{i}.png']
    X, Y = max(0, int(x - w / 2) // 2 * 2), max(0, int(y - h / 2) // 2 * 2)
    fc += f";[s{i}]crop={w}:{h}:{X}:{Y},gblur=sigma=26:steps=3[b{i}];[{i + 1}:v]format=gray[m{i}];[b{i}][m{i}]alphamerge[k{i}];[v{i}][k{i}]overlay={X}:{Y}:shortest=1:enable='between(t,{a},{b})'[v{i + 1}]"
o = f + '.fix.mp4'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, *inp, '-filter_complex', fc, '-map', f'[v{len(R)}]', '-map', '0:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-maxrate', '12M', '-bufsize', '24M', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', o], check=True); os.replace(o, f)
