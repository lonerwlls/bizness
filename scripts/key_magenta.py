#!/usr/bin/env python3
"""Вырезает сплошное розовое (#FF00FF) небо: python3 scripts/key_magenta.py in.jpg out.png"""
import sys, numpy as np
from PIL import Image, ImageFilter
im = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(np.float32)
r, g, b = im[..., 0], im[..., 1], im[..., 2]
# «розовость»: r и b высокие, g низкий
m = np.clip((np.minimum(r, b) - g - 90) / 60, 0, 1)
a = 1 - m
# убрать розовую кайму: в полупрозрачных пикселях подтянуть r,b к g
fr = (a < 1) & (a > 0)
mx = np.maximum(g, np.minimum(r, b) * 0.0 + g)
for c in (0, 2): im[..., c] = np.where(fr | (m > 0), np.minimum(im[..., c], g + 40), im[..., c])
A = Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
out = Image.fromarray(im.clip(0, 255).astype(np.uint8)); out.putalpha(A); out.save(sys.argv[2])
