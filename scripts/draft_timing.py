# Черновые тайминги слов без голоса (пока нет озвучки): python3 scripts/draft_timing.py script.txt out.voice.ts
import re, sys, json
txt = open(sys.argv[1], encoding='utf8').read(); t = .6; W = []
for par in txt.strip().split('\n\n'):
    for m in re.finditer(r"[\w-]+", par):
        w = m.group(0); a = par[m.end():m.end() + 2]; d = .09 + len(w) * .062
        end = bool(re.match(r"[.!?]", a)); pau = bool(re.match(r"[,:]", a)); W.append(dict(t=round(t, 3), e=round(t + d, 3), w=w, end=end, pause=pau)); t += d + (.55 if end else .22 if pau else .03)
    t += .45
open(sys.argv[2], 'w', encoding='utf8').write('export const VOICE = ' + json.dumps(dict(dur=round(t, 2), words=W), ensure_ascii=False) + ';\n'); print(len(W), round(t, 1))
