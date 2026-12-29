#!/usr/bin/env python3
# Раскладка месяца: plan_fill.py [--write]. Берёт готовые ролики из research/month_ready.txt («id | название», порядок = очередь)
# и ставит в пустые места bot/plan.json с 2027-01-01: TikTok 14, 17, 19, 21, 23, YouTube 14, 19 и 00:00 (Казахстан). В один день музыка не повторяется,
# соседние ролики — разные стримеры, Мокривского на YouTube нет. Поставленное вручную не трогает, свои записи (auto) дальше чем через 2 дня перекладывает заново. Дни заполняются целиком.
import json, os, sys, datetime as D
R = os.path.dirname(os.path.abspath(__file__)) + '/../..'; os.chdir(R)
TAG = {'zloy': 'twitch:Zloyn #zloy #злой', 'leva': 'twitch:leva2k #leva2k #лёва', 'eve': 'twitch:evelone2004 #evelone2004 #эвелон', 'mokri': 'twitch:mokrivskyi #mokrivskyi #мокривский'}
P = json.load(open('bot/plan.json')); SOON = str(D.date.today() + D.timedelta(2)); P = [x for x in P if not (x.get('auto') and x['at'][:10] >= SOON and x['at'] != SOON + ' 00:00')]; used = {x.get(k) for x in P for k in ('tiktok', 'youtube')}
Q = [[y.strip() for y in l.split('|', 1)] for l in open('research/month_ready.txt') if '|' in l]
Q = [(i, t, i.split('_')[0], json.load(open(f'shorts/viral/{i}/spec.json')).get('melody', {}).get('file', '')) for i, t in Q if i not in used and os.path.exists(f'shorts/viral/{i}/{i}.mp4')]
ROT = [['zloy', 'leva', 'eve', 'mokri', 'leva'], ['leva', 'zloy', 'eve', 'mokri', 'zloy']]; H = (14, 17, 19, 21, 23); new = []
day = max(D.date(2027, 1, 1), D.date.today() + D.timedelta(2)); busy = {x['at'][:10] for x in P if not x['at'].endswith('00:00')}
while day <= D.date(2027, 1, 30):
    if str(day) in busy: day += D.timedelta(1); continue
    got = []; mus = set(); pool = list(Q)
    for n, w in enumerate(ROT[day.toordinal() % 2]):
        yt = H[n] in (14, 19); prev = got[-1][2] if got else None
        c = [q for q in pool if q[3] not in mus and not (yt and q[2] == 'mokri') and q[2] != prev]
        c = [q for q in c if q[2] == w] or sorted(c, key=lambda q: -sum(z[2] == q[2] for z in pool))
        if not c: break
        got.append(c[0]); pool.remove(c[0]); mus.add(c[0][3])
    if len(got) < 5: break
    Q = pool
    for h, q in zip(H, got):
        x = {'at': f'{day} {h}:00', 'tiktok': q[0], 'auto': 1, 'text': f'{q[1]} {TAG[q[2]]} #твич #нарезкистримов #твичмоменты'}
        if h in (14, 19): x['youtube'] = q[0]
        new.append(x)
    y = [q for h, q in zip(H, got) if h not in (14, 19) and q[2] != 'mokri'][-1]
    new.append({'at': f'{day + D.timedelta(1)} 00:00', 'youtube': y[0], 'auto': 1, 'text': f'{y[1]} {TAG[y[2]]} #твич #нарезкистримов #твичмоменты'}); day += D.timedelta(1)
for x in new: print(x['at'], x.get('tiktok', '—'), 'YT' if 'youtube' in x else '')
print('осталось в запасе:', [q[0] for q in Q])
if '--write' in sys.argv: open('bot/plan.json', 'w').write('[\n' + ',\n'.join('  ' + json.dumps(x, ensure_ascii=False) for x in P + new) + '\n]\n')
