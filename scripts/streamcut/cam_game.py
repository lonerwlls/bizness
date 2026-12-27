# cam_game.py вход выход [-ss ..] — квадрат 1080 для эфира с маленькой вебкой: сверху лицо стримера и гость (или радар), снизу игра. Координаты под эфир Эвелона 27.12
import sys,subprocess
f,o=sys.argv[1:3]; pre=sys.argv[3:]
fc=("[0:v]split=3[a][b][c];[a]crop=398:284:0:406,scale=540:386:flags=lanczos[e];[b]crop=370:264:1547:373,scale=540:386:flags=lanczos,eq=gamma=1.35[s];"
"[c]crop=1144:736:400:170,scale=1080:694:flags=lanczos[g];[e][s]hstack[t];[t][g]vstack,format=yuv420p[v]")
subprocess.run(['ffmpeg','-v','error','-y']+pre+['-i',f,'-filter_complex',fc,'-map','[v]','-map','0:a','-c:v','libx264','-preset','veryfast','-crf','10','-c:a','copy',o],check=True)
