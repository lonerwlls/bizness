# udivi.py вход выход "0:x[:Exile|Lyoha],24:x:Lyoha" — квадрат 1080 для шоу «Удиви меня» (Эвелон, 08.12): сверху видео участника (x — сдвиг окна 0..240), снизу Эвелон и второй судья
import sys, subprocess
f, o, sch = sys.argv[1:4]; L = [(x + ':Exile').split(':')[:3] for x in sch.split(',')]; X = {'Exile': 775, 'Lyoha': 1365}; xs = L[0][1]
for a, x, w in L[1:]: xs = f'if(gte(t,{a}),{x},{xs})'
en = '+'.join(f"gte(t,{a})*lt(t,{L[i + 1][0] if i + 1 < len(L) else 999})" for i, (a, x, w) in enumerate(L) if w == 'Lyoha') or '0'
fc = (f"[0:v]split=4[a][b][c][d];[a]crop=980:628:'377+{xs}':38,scale=1080:692:flags=lanczos[t];[b]crop=372:267:105:710,scale=540:388:flags=lanczos[e];"
      f"[c]crop=372:267:{X['Exile']}:710,scale=540:388:flags=lanczos,eq=gamma=1.2[x];[d]crop=372:267:{X['Lyoha']}:710,scale=540:388:flags=lanczos[l];[x][l]overlay=0:0:enable='{en}'[r];[e][r]hstack[bt];[t][bt]vstack,format=yuv420p[v]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-filter_complex', fc, '-map', '[v]', '-map', '0:a', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '10', '-c:a', 'copy', o], check=True)
