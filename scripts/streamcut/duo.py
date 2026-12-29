# duo.py вход выход_без_расширения начало длит x,y,w,h(верх) x,y,w,h(низ) — квадрат 1080 из двух окон 2:1 (созвон: сверху собеседник, снизу стример); слова сдвигаются
import sys, json, subprocess
f, o, a, d, t, b = sys.argv[1:7]; a, d = float(a), float(d)
c = lambda s: 'crop={2}:{3}:{0}:{1}'.format(*s.split(',')) + ',scale=1080:540:flags=lanczos'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-t', str(d), '-i', f, '-filter_complex', f'[0:v]split[a][b];[a]{c(t)}[t];[b]{c(b)}[u];[t][u]vstack,setsar=1,format=yuv420p[v]', '-map', '[v]', '-map', '0:a', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '11', '-c:a', 'aac', '-b:a', '256k', o + '.mp4'], check=True)
json.dump([[x, p - a, q - a] for x, p, q in json.load(open(f[:-4] + '.json')) if p >= a and q <= a + d], open(o + '.json', 'w'), ensure_ascii=False)
