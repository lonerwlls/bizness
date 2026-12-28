#!/usr/bin/env python3
"""Телеграм-бот нарезок. Запускается по расписанию из GitHub Actions (.github/workflows/bot.yml).
За один запуск: 1) запоминает владельца (первый, кто написал боту) и отвечает на /plan и /stat;
2) присылает ролики из bot/plan.json, время которых подошло; 3) вечером — отчёт по просмотрам.
Ключ бота — только в секрете TELEGRAM_BOT_TOKEN. Память бота — файл state.json в ветке bot-state;
номер чата там зашифрован ключом бота, потому что репозиторий открытый."""
import base64, datetime as dt, hashlib, hmac, html, json, os, re, subprocess, sys, tempfile, time, urllib.error, urllib.parse, urllib.request, uuid

HERE = os.path.dirname(os.path.abspath(__file__))
TOKEN = os.environ.get('TELEGRAM_BOT_TOKEN', '').strip()
TG = os.environ.get('TG_API', 'https://api.telegram.org')
GH = os.environ.get('GITHUB_API_URL', 'https://api.github.com')
REPO = os.environ.get('GITHUB_REPOSITORY', 'lonerwlls/bizness')
VIDEO_REF = os.environ.get('VIDEO_REF', 'main')
STATE_REF = 'bot-state'
ZONE = dt.timezone(dt.timedelta(hours=5))   # Казахстан
EARLY = dt.timedelta(minutes=20)   # присылаем чуть заранее: GitHub запускает с задержкой
LATE = dt.timedelta(hours=3)       # старее этого не досылаем
LIMIT = 49_000_000                 # Telegram не берёт у ботов файлы больше 50 МБ


def now():
    v = os.environ.get('BOT_NOW')
    return dt.datetime.strptime(v, '%Y-%m-%d %H:%M').replace(tzinfo=ZONE) if v else dt.datetime.now(ZONE)


def load(name):
    with open(os.path.join(HERE, name), encoding='utf-8') as f:
        return json.load(f)


def when(x):
    return dt.datetime.strptime(x['at'], '%Y-%m-%d %H:%M').replace(tzinfo=ZONE)


# ---------- Telegram
class TgError(Exception):
    pass


def tg(method, fields=None, file=None):
    fields = {k: v if isinstance(v, str) else json.dumps(v) for k, v in (fields or {}).items()}
    if file:
        b = uuid.uuid4().hex; body = b''
        for k, v in fields.items():
            body += f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
        with open(file[1], 'rb') as f:
            body += f'--{b}\r\nContent-Disposition: form-data; name="{file[0]}"; filename="{file[2]}"\r\nContent-Type: video/mp4\r\n\r\n'.encode() + f.read() + f'\r\n--{b}--\r\n'.encode()
        head = {'Content-Type': 'multipart/form-data; boundary=' + b}
    else:
        body = urllib.parse.urlencode(fields).encode(); head = {}
    for i in range(3):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(f'{TG}/bot{TOKEN}/{method}', body, head), timeout=300))['result']
        except urllib.error.HTTPError as e:   # адрес с ключом в журнал не пишем
            r = json.loads(e.read() or b'{}')
            if e.code == 429 and i < 2:
                time.sleep(r.get('parameters', {}).get('retry_after', 5) + 1); continue
            raise TgError(f'{method}: {e.code} {r.get("description", "")}') from None
        except OSError as e:   # обрыв связи: ответ мог потеряться уже после отправки, повторяем только чтение
            if method == 'getUpdates' and i < 2:
                time.sleep(5); continue
            raise TgError(f'{method}: нет связи ({type(e).__name__})') from None


def say(chat, text):
    tg('sendMessage', {'chat_id': str(chat), 'text': text, 'parse_mode': 'HTML', 'disable_web_page_preview': 'true'})


# ---------- память
def _mask(n, salt):
    return bytes(a ^ b for a, b in zip(n, hmac.new(TOKEN.encode(), salt, hashlib.sha256).digest()))


def seal(chat):
    salt = os.urandom(12); raw = str(chat).encode().ljust(24)
    c = _mask(raw, salt); return base64.b64encode(salt + c + hmac.new(TOKEN.encode(), b'tag' + salt + c, hashlib.sha256).digest()[:8]).decode()


def unseal(s):
    b = base64.b64decode(s); salt, c, tag = b[:12], b[12:-8], b[-8:]
    if not hmac.compare_digest(tag, hmac.new(TOKEN.encode(), b'tag' + salt + c, hashlib.sha256).digest()[:8]):
        return None   # ключ бота сменили — владельца нужно узнать заново
    return int(_mask(c, salt).decode())


class State:
    def __init__(self):
        self.local = os.environ.get('BOT_STATE_FILE'); self.sha = None
        self.d = {}
        if self.local:
            if os.path.exists(self.local): self.d = json.load(open(self.local))
        else:
            try:
                r = self.gh('GET', f'contents/state.json?ref={STATE_REF}'); self.sha = r['sha']
                self.d = json.loads(base64.b64decode(r['content']))
            except urllib.error.HTTPError as e:
                if e.code != 404: raise   # не затираем память из-за временного сбоя
        for k, v in (('sent', []), ('offset', 0), ('views', {}), ('report', ''), ('own', [])): self.d.setdefault(k, v)

    def gh(self, m, path, data=None):
        q = urllib.request.Request(f'{GH}/repos/{REPO}/{path}', json.dumps(data).encode() if data else None, method=m,
                                   headers={'Authorization': 'Bearer ' + os.environ['GITHUB_TOKEN'], 'Accept': 'application/vnd.github+json'})
        return json.load(urllib.request.urlopen(q, timeout=60))

    def save(self):
        t = json.dumps(self.d, ensure_ascii=False, indent=1)
        if self.local:
            open(self.local, 'w').write(t); return
        try: self.gh('GET', f'git/ref/heads/{STATE_REF}')
        except urllib.error.HTTPError as e:
            if e.code != 404: raise
            self.gh('POST', 'git/refs', {'ref': f'refs/heads/{STATE_REF}', 'sha': os.environ['GITHUB_SHA']})
        d = {'message': 'память бота', 'branch': STATE_REF, 'content': base64.b64encode(t.encode()).decode()}
        if self.sha: d['sha'] = self.sha
        self.sha = self.gh('PUT', 'contents/state.json', d)['content']['sha']


# ---------- ролики
def fetch(name, d):
    p = os.path.join(d, name + '.mp4')
    src = os.environ.get('VIDEO_DIR')
    if src: return os.path.join(src, name, name + '.mp4')
    u = f'https://raw.githubusercontent.com/{REPO}/{VIDEO_REF}/shorts/viral/{name}/{name}.mp4'
    with urllib.request.urlopen(u, timeout=300) as r, open(p, 'wb') as f:
        while b := r.read(1 << 20): f.write(b)
    return p


def fit(p, d):
    """Ролик больше 49 МБ пересжимаем под лимит Telegram."""
    if os.path.getsize(p) <= LIMIT: return p
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]))
    o = os.path.join(d, 'fit.mp4'); k = int(46_000_000 * 8 / dur / 1000) - 260
    c = ['ffmpeg', '-v', 'error', '-y', '-i', p, '-c:v', 'libx264', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-b:v', f'{k}k', '-passlogfile', os.path.join(d, 'x')]
    subprocess.run(c + ['-pass', '1', '-an', '-f', 'null', '-'], check=True)
    subprocess.run(c + ['-pass', '2', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', o], check=True)
    return o


def parts(x):
    """Площадка указана в плане: tiktok, youtube или обе сразу."""
    a, b = x.get('tiktok'), x.get('youtube')
    if a and a == b: return [(a, 'TikTok и YouTube', x['text'])]
    return [(a, 'TikTok', x['text'])] * bool(a) + [(b, 'YouTube', x.get('text_youtube') or x['text'])] * bool(b)


SLOTS = ['14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00']


def add_own(st, m):
    """Видео владельца: «18:00 текст», «31.12 18:00 текст» или просто текст — тогда ближайшее свободное время."""
    kind = 'video' if m.get('video') else 'document'; cap = (m.get('caption') or '').strip(); t = now()
    q = re.match(r'(?:(\d{1,2})\.(\d{1,2})\s+)?(\d{1,2}):(\d{2})(?!\d)\s*', cap)
    try:
        if q:
            day, mon, h, mi = q.groups(); at = t.replace(hour=int(h), minute=int(mi), second=0, microsecond=0)
            if day:
                at = at.replace(day=1).replace(month=int(mon)).replace(day=int(day))
                if at < t - dt.timedelta(days=180): at = at.replace(year=at.year + 1)
                if at < t: raise ValueError
            elif at < t: at += dt.timedelta(days=1)
            cap = cap[q.end():]
        else:
            busy = {x['at'] for x in load('plan.json') + st.d['own']}
            at = next(a for d in range(60) for s in SLOTS for a in [dt.datetime.strptime(f'{(t + dt.timedelta(days=d)).date()} {s}', '%Y-%m-%d %H:%M').replace(tzinfo=ZONE)]
                      if a > t and a.strftime('%Y-%m-%d %H:%M') not in busy)
    except ValueError: return 'Не понял время. Пришли видео ещё раз с подписью, например: <code>31.12 18:00 Мой заголовок #хештеги</code>'
    st.d['own'].append({'at': at.strftime('%Y-%m-%d %H:%M'), 'kind': kind, 'file': m[kind]['file_id'], 'text': cap[:900]})
    return f"✅ Твоё видео встало в график: {at.strftime('%d.%m %H:%M')}. Убрать его: <code>/del {at.strftime('%d.%m %H:%M')}</code>"


def del_own(st, text):
    q = text.split(maxsplit=1)[1].strip() if ' ' in text else ''
    for x in st.d['own']:
        if when(x).strftime('%d.%m %H:%M') == q: st.d['own'].remove(x); return f'Убрал твоё видео на {q}.'
    return 'Не нашёл твоего видео на это время. Напиши так: <code>/del 31.12 18:00</code>'


def send_own(st, chat):
    t = now(); bad = 0
    for x in sorted(st.d['own'], key=when):
        if when(x) - EARLY > t: continue
        try: tg('sendVideo' if x['kind'] == 'video' else 'sendDocument', {'chat_id': str(chat), x['kind']: x['file'], 'caption': f"🕐 {x['at'][11:]} — твоё видео"})
        except TgError as e: print('твоё видео не отправлено —', e); bad += 1; continue
        st.d['own'].remove(x); st.save()
        if x['text']: say(chat, f"Подпись (нажми, чтобы скопировать):\n<code>{html.escape(x['text'])}</code>")
    return bad


def send_due(st, chat):
    t = now(); bad = 0
    for x in sorted(load('plan.json'), key=when):
        for name, where, text in parts(x):
            key = f"{x['at']} {name}"
            if key in st.d['sent'] or not (when(x) - EARLY <= t <= when(x) + LATE): continue
            try:
                with tempfile.TemporaryDirectory() as d:
                    p = fit(fetch(name, d), d)
                    tg('sendVideo', {'chat_id': str(chat), 'caption': f"🕐 {x['at'][11:]} — {where}", 'supports_streaming': 'true', 'width': '1080', 'height': '1920'}, ('video', p, name + '.mp4'))
            except (TgError, subprocess.CalledProcessError, OSError) as e:
                print('не отправлен', name, '—', type(e).__name__, e if isinstance(e, TgError) else ''); bad += 1; continue
            st.d['sent'] = (st.d['sent'] + [key])[-300:]; st.save()   # сразу, чтобы не прислать дважды
            say(chat, f'Подпись (нажми, чтобы скопировать):\n<code>{html.escape(text)}</code>')
            print('отправлен', name)
    return bad


# ---------- статистика
def tiktok(a):
    r = subprocess.run(['yt-dlp', '--flat-playlist', '--playlist-end', '150', '-J', '--no-warnings', f"https://www.tiktok.com/@{a['nick']}"], capture_output=True, text=True, timeout=300)
    if r.returncode or not r.stdout.strip().startswith('{'): print('статистика не прочиталась:', r.stderr.strip()[-300:]); return None
    v = [{'id': str(e['id']), 'title': e.get('description') or e.get('title') or '', 'views': e['view_count'], 'time': int(e['id']) >> 32,   # дата зашита в номере ролика
          'url': f"https://www.tiktok.com/@{a['nick']}/video/{e['id']}"} for e in json.loads(r.stdout).get('entries') or [] if e and e.get('view_count') is not None]
    return v or None   # пустой список — просмотры не отдали, а не ноль роликов


def youtube(a):
    """Открытая лента канала: просмотры последних 15 роликов. Все ролики — после подключения официального доступа."""
    import xml.etree.ElementTree as ET
    try: x = ET.fromstring(urllib.request.urlopen('https://www.youtube.com/feeds/videos.xml?channel_id=' + a['id'], timeout=60).read())
    except (OSError, ET.ParseError) as e: print('лента YouTube не прочиталась:', e); return None
    n = {'a': 'http://www.w3.org/2005/Atom', 'm': 'http://search.yahoo.com/mrss/', 'y': 'http://www.youtube.com/xml/schemas/2015'}
    return [{'id': e.findtext('y:videoId', '', n), 'title': e.findtext('a:title', '', n), 'views': int(q.get('views')), 'time': dt.datetime.fromisoformat(e.findtext('a:published', '', n)).timestamp(),
             'url': 'https://youtube.com/shorts/' + e.findtext('y:videoId', '', n)} for e in x.findall('a:entry', n) if (q := e.find('.//m:statistics', n)) is not None] or None


def n(v): return f'{v:,}'.replace(',', ' ')
def short(s): s = ' '.join(w for w in s.split() if not w.startswith('#')); return html.escape(s[:48] + '…' if len(s) > 48 else s) or 'без подписи'


NAMES = (('злой', 'злой'), ('zloy', 'злой'), ('эвелон', 'эвелон'), ('evelon', 'эвелон'), ('лева', 'лёва'), ('leva2k', 'лёва'), ('мокрив', 'мокривский'), ('mokriv', 'мокривский'), ('mellstroy', 'меллстрой'), ('меллстрой', 'меллстрой'))


def who(title):
    t = title.lower().replace('ё', 'е')
    for k, v in NAMES:
        if re.search(r'(#|twitch: ?)' + k, t): return v


def label(v):
    """Название ролика; если в подписи только метки — стример и дата."""
    s = re.sub(r'twitch: ?\w+|#\S+', ' ', v['title'], flags=re.I).split('Твич-стример')[0]
    s = ' '.join(s.split()); d = dt.datetime.fromtimestamp(v['time'], ZONE).strftime('%d.%m %H:%M')
    s = (s[:40] + '…' if len(s) > 40 else s) if len(s) > 3 else f"{(who(v['title']) or 'ролик').capitalize()}, {d}"
    return f'<a href="{v["url"]}">{html.escape(s)}</a>'


def report(st, save):
    c = load('config.json'); out = ['📊 <b>Статистика</b>']; new = {}; got = False
    for site, key, read in (('TikTok', 'tiktok', tiktok), ('YouTube', 'youtube', youtube)):
        for a in c[key]:
            vids = read(a); out.append(f"\n<b>{site} @{html.escape(a['nick'])}</b> ({a['about']})")
            if vids is None: out.append('не удалось прочитать, попробую в следующий раз'); continue
            got = True; pre = f"{key}:{a['nick']}:"; old = st.d['views']; known = any(k.startswith(pre) for k in old); by = {}
            for v in vids:
                v['plus'] = max(0, v['views'] - old.get(pre + v['id'], 0)) if known else None
                new[pre + v['id']] = v['views']
                if w := who(v['title']): by.setdefault(w, []).append(v['views'])
            out.append(f"{'Последние ролики' if key == 'youtube' else 'Роликов'}: {len(vids)}, просмотров: {n(sum(v['views'] for v in vids))}" + (f", с прошлого отчёта: +{n(sum(v['plus'] for v in vids))}" if known else ''))
            for i, v in enumerate(sorted(vids, key=lambda v: (-(v['plus'] or 0), -v['views']))[:5], 1):
                out.append(f"{i}. {label(v)} — {n(v['views'])}" + (f" (+{n(v['plus'])})" if known else ''))
            if len(by) > 1: out.append('В среднем на ролик: ' + ', '.join(f'{w} {n(sum(q) // len(q))}' for w, q in sorted(by.items(), key=lambda q: -sum(q[1]) / len(q[1]))))
            for v in sorted(vids, key=lambda v: -v['views'])[:10]:
                p = c['payouts'].get(who(v['title']) or '') or []
                if key == 'youtube' and who(v['title']) == 'мокривский': continue   # за YouTube он не платит
                done = [q for q in p if v['views'] >= q[0]]; nxt = next((q for q in p if v['views'] < q[0]), None)
                if done: out.append(f"💰 {label(v)}: выплата {done[-1][1]}$" + (f", до {nxt[1]}$ ещё {n(nxt[0] - v['views'])}" if nxt else ''))
                elif nxt and v['views'] >= nxt[0] * .5: out.append(f"⏳ {label(v)}: до {nxt[1]}$ ещё {n(nxt[0] - v['views'])}")
    if not c['tiktok'] and not c['youtube']: out.append('Аккаунты ещё не подключены.')
    if save and got: st.d['views'].update(new)
    while len(re.sub('<[^>]+>', '', '\n'.join(out))) > 3900: out.pop()   # лимит Telegram
    return '\n'.join(out)


def plan_text(st):
    t = now(); xs = [x for x in sorted(load('plan.json') + st.d['own'], key=when) if when(x) > t][:10]
    return '🗓 <b>Ближайшие ролики</b>\n' + '\n'.join(f"{x['at'][8:10]}.{x['at'][5:7]} {x['at'][11:]} — {'🎬 твоё: ' if 'file' in x else ''}{short(x['text'])}" for x in xs) if xs else 'В плане пусто: новых роликов пока нет.'


def collect():
    """Быстрый бот на Cloudflare просмотры собрать не может — собираем здесь и кладём в stats.json ветки bot-state."""
    st = State(); t = now(); c = load('config.json'); day = str((t - dt.timedelta(hours=4)).date()); hm = t.strftime('%H:%M')
    if not (c['tiktok'] or c['youtube']): text, daily = 'Аккаунты ещё не подключены.', None
    else:
        ready = (hm >= c['report_from'] or hm < '04:00') and st.d['report'] != day
        text = report(st, ready); daily = {'day': day, 'text': text} if ready else st.d.get('daily')
        if ready: st.d['report'] = day; st.d['daily'] = daily; st.save()
    old = {}
    try: old = st.gh('GET', f'contents/stats.json?ref={STATE_REF}')
    except urllib.error.HTTPError as e:
        if e.code != 404: raise
    d = json.dumps({'at': t.strftime('%Y-%m-%d %H:%M'), 'text': text, 'daily': daily}, ensure_ascii=False)
    b = {'message': 'статистика', 'branch': STATE_REF, 'content': base64.b64encode(d.encode()).decode()}
    if old: b['sha'] = old['sha']
    st.gh('PUT', 'contents/stats.json', b); print('статистика собрана'); return 0


def main():
    if not TOKEN: print('Ключ бота ещё не добавлен (секрет TELEGRAM_BOT_TOKEN) — выхожу.'); return 0
    if tg('getWebhookInfo').get('url'): return collect()   # сообщения и график уже ведёт быстрый бот (bot/worker)
    st = State(); chat = unseal(st.d['owner']) if st.d.get('owner') else None; bad = 0; asked = []; replies = []
    for u in tg('getUpdates', {'offset': str(st.d['offset']), 'timeout': '0', 'allowed_updates': ['message']}):
        st.d['offset'] = u['update_id'] + 1; m = u.get('message') or {}
        if m.get('chat', {}).get('type') != 'private': continue
        if chat is None:
            chat = m['chat']['id']; st.d['owner'] = seal(chat)
            asked.append('start')
        elif m['chat']['id'] != chat: continue
        elif m.get('video') or m.get('document', {}).get('mime_type', '').startswith('video/'): replies.append(add_own(st, m))
        elif (m.get('text') or '').startswith('/del'): replies.append(del_own(st, m['text']))
        else: asked.append((m.get('text') or '').split('@')[0].strip().lower())
    if chat is None: print('Владелец ещё не написал боту /start.'); st.save(); return 0
    st.save()
    if 'start' in asked: say(chat, 'Привет! Теперь ролики буду присылать сюда по графику, а вечером — статистику.\n\n/plan — что дальше по графику\n/stat — просмотры\n\nСвоё видео пришли сюда с подписью вроде <code>18:00 Заголовок #хештеги</code>. Время можно не писать, тогда поставлю на ближайшее свободное.\n\nНа команды отвечаю не сразу, обычно в течение 15–30 минут.')
    for x in replies: say(chat, x)
    if '/plan' in asked: say(chat, plan_text(st))
    if '/stat' in asked: say(chat, report(st, False))
    bad += send_own(st, chat) + send_due(st, chat)
    t = now(); day = str((t - dt.timedelta(hours=4)).date()); hm = t.strftime('%H:%M'); c = load('config.json')
    if (hm >= c['report_from'] or hm < '04:00') and st.d['report'] != day and (c['tiktok'] or c['youtube']):
        text = report(st, True); say(chat, text); st.d['report'] = day; st.save()
    left = [x for x in load('plan.json') if when(x) > t]
    if len(left) < 5 and st.d.get('low') != day and t.hour >= 14:
        say(chat, f'⚠️ В запасе осталось роликов: {len(left)}. Пора готовить новые.'); st.d['low'] = day; st.save()
    return 1 if bad else 0


if __name__ == '__main__':
    try: sys.exit(main())
    except TgError as e: print('Ошибка Telegram:', e); sys.exit(1)
