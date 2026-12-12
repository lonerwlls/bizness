"""Tile labelled stills into a contact sheet: python tools/sheet.py <dir> <out.jpg> [cols]"""
import glob, os, subprocess, sys
d, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 5
fs = sorted(glob.glob(os.path.join(d, 'f_*.jpg')))
args = []
for f in fs: args += ['-i', f]
font = "C\\:/Windows/Fonts/arial.ttf"
fc = ''.join(f"[{i}:v]scale=480:270,drawtext=fontfile='{font}':text='{os.path.basename(fs[i])[2:6]}':x=8:y=8:fontsize=22:fontcolor=yellow:box=1:boxcolor=black[v{i}];" for i in range(len(fs)))
layout = '|'.join(f'{(i % cols) * 480}_{(i // cols) * 270}' for i in range(len(fs)))
fc += ''.join(f'[v{i}]' for i in range(len(fs))) + f'xstack=inputs={len(fs)}:layout={layout}:fill=black[o]'
subprocess.run(['ffmpeg', '-v', 'error', '-y', *args, '-filter_complex', fc, '-map', '[o]', '-frames:v', '1', out], check=True)
print('sheet', out, len(fs))
