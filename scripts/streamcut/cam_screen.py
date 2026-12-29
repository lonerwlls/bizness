# cam_screen.py вход выход_без_расширения начало длит x,y,w,h(камера) x,y(экран) [яркость экрана 0..1: белые страницы затемнять до 0.35, иначе субтитры не читаются] — квадрат 1080: сверху камера во всю ширину, снизу кусок экрана; слова (.json рядом) сдвигаются
import sys, json, subprocess
f, o, a, d, c, s = sys.argv[1:7]; g = float(sys.argv[7]) if len(sys.argv) > 7 else 1; a, d = float(a), float(d); x, y, w, h = map(int, c.split(',')); sx, sy = map(int, s.split(','))
H = round(1080 * h / w / 2) * 2; B = 1080 - H; sw = 774; sh = round(sw * B / 1080 / 2) * 2
fc = f"[0:v]split[a][b];[a]crop={w}:{h}:{x}:{y},scale=1080:{H}:flags=lanczos[t];[b]crop={sw}:{sh}:{sx}:{sy},scale=1080:{B}:flags=lanczos,colorchannelmixer=rr={g}:gg={g}:bb={g}[u];[t][u]vstack,setsar=1,format=yuv420p[v]"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-t', str(d), '-i', f, '-filter_complex', fc, '-map', '[v]', '-map', '0:a', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '11', '-c:a', 'aac', '-b:a', '256k', o + '.mp4'], check=True)
json.dump([[t, p - a, q - a] for t, p, q in json.load(open(f[:-4] + '.json')) if p >= a and q <= a + d], open(o + '.json', 'w'), ensure_ascii=False)
