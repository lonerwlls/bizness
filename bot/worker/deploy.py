#!/usr/bin/env python3
"""Ставит быстрого бота на Cloudflare и переключает на него Telegram. Запускается из .github/workflows/worker.yml."""
import hashlib, hmac, json, os, subprocess, sys, tempfile, time, urllib.error, urllib.request
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import bot

CF = os.environ['CLOUDFLARE_API_TOKEN'].strip()


def cf(m, path, data=None):
    q = urllib.request.Request('https://api.cloudflare.com/client/v4' + path, json.dumps(data).encode() if data else None, method=m,
                               headers={'Authorization': 'Bearer ' + CF, 'Content-Type': 'application/json'})
    try: return json.load(urllib.request.urlopen(q, timeout=60))['result']
    except urllib.error.HTTPError as e:
        if e.code == 404: return None
        sys.exit(f'Cloudflare {m} {path.split("/")[-1]}: {e.code} ' + e.read().decode()[:400])


st = bot.State(); owner = bot.unseal(st.d['owner']) if st.d.get('owner') else None
if not owner: sys.exit('Хозяин ещё не написал боту /start')
acc = cf('GET', '/accounts')
if not acc: sys.exit('Ключ не видит ни одного аккаунта Cloudflare')
acc = acc[0]['id']; print(f'::add-mask::{acc}')
sub = (cf('GET', f'/accounts/{acc}/workers/subdomain') or {}).get('subdomain')
if not sub:   # у нового аккаунта адреса ещё нет
    sub = 'narezki-' + hashlib.sha256(acc.encode()).hexdigest()[:8]; cf('PUT', f'/accounts/{acc}/workers/subdomain', {'subdomain': sub}); time.sleep(5)
hook = hmac.new(bot.TOKEN.encode(), b'hook', hashlib.sha256).hexdigest(); print(f'::add-mask::{hook}')
extra = {'BUFFER_API_KEY': os.environ['BUFFER_API_KEY'].strip()} if os.environ.get('BUFFER_API_KEY', '').strip() else {}
print('Buffer:', 'ключ есть' if extra else 'ключа нет')
google = {k: os.environ.get(k, '').strip() for k in ('GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET')}
if not all(google.values()): google = {}; print('Доступ Google ещё не настроен')
with tempfile.NamedTemporaryFile('w', suffix='.json') as f:
    json.dump({'TELEGRAM_BOT_TOKEN': bot.TOKEN, 'OWNER_ID': str(owner), 'HOOK_SECRET': hook, **google, **extra}, f); f.flush()
    subprocess.run(['npx', '--yes', 'wrangler@4.177.0', 'deploy', '--var', f'SELF:https://narezki-bot.{sub}.workers.dev', '--secrets-file', f.name], check=True, cwd=os.path.dirname(os.path.abspath(__file__)),
                   env={**os.environ, 'CLOUDFLARE_API_TOKEN': CF, 'CLOUDFLARE_ACCOUNT_ID': acc})
url = f'https://narezki-bot.{sub}.workers.dev/'
for i in range(20):   # новый адрес начинает отвечать не сразу
    try:
        if urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'narezki-deploy'}), timeout=15).read() == b'ok': break
    except OSError: pass
    time.sleep(6)
else: sys.exit('Адрес бота не отвечает — Telegram не переключаю')
first = not bot.tg('getWebhookInfo').get('url')
bot.tg('setWebhook', {'url': url, 'secret_token': hook, 'allowed_updates': ['message'], 'max_connections': '5'})
bot.tg('setMyCommands', {'commands': [{'command': 'plan', 'description': 'Что дальше по графику'}, {'command': 'stat', 'description': 'Просмотры'}, {'command': 'text', 'description': 'Описание к каждому ролику'}, {'command': 'accounts', 'description': 'Выкладка без тебя: какие аккаунты подключены'}]})
if first: bot.say(owner, '⚡ Теперь отвечаю сразу. Попробуй /plan')
print('Готово')
