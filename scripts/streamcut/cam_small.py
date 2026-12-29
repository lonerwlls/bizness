# cam_small.py вход выход_без_расширения начало длит x,y,w,h(камера) x,y,w,h(экран) [ширина=720] — вид Мокривского: сверху вебка поменьше на своём размытии, снизу то, на что он реагирует; слова (.json рядом) сдвигаются
import sys, json, subprocess
f, o, a, d, c, s = sys.argv[1:7]; a, d = float(a), float(d); W = int(sys.argv[7]) if len(sys.argv) > 7 else 720
x, y, w, h = map(int, c.split(',')); sx, sy, sw, sh = map(int, s.split(','))
H = round(W * h / w / 2) * 2; B = 1080 - H
fc = (f"[0:v]split=3[a][g][b];[a]crop={w}:{h}:{x}:{y},scale={W}:{H}:flags=lanczos,cas=0.35[t];[g]crop={w}:{h}:{x}:{y},scale=108:-2,scale=1080:{H}:force_original_aspect_ratio=increase,crop=1080:{H},gblur=25,eq=brightness=-0.12[k];"
      f"[k][t]overlay=(W-w)/2:0[p];[b]crop={sw}:{sh}:{sx}:{sy},scale=1080:{B}:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:{B}[u];[p][u]vstack,setsar=1,format=yuv420p[v]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-t', str(d), '-i', f, '-filter_complex', fc, '-map', '[v]', '-map', '0:a', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '11', '-c:a', 'aac', '-b:a', '256k', o + '.mp4'], check=True)
json.dump([[t, p - a, q - a] for t, p, q in json.load(open(f[:-4] + '.json')) if p >= a and q <= a + d], open(o + '.json', 'w'), ensure_ascii=False)
