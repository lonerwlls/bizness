#!/usr/bin/env python3
"""Проверка Buffer без публикации: каналы, загрузка ролика по ссылке, черновик, который сразу удаляется. Ключ не печатаем."""
import json, os, sys, time, urllib.error, urllib.request
KEY = os.environ.get('BUFFER_API_KEY', '').strip()
if not KEY: sys.exit('Ключа нет')
RAW = f"https://raw.githubusercontent.com/{os.environ['GITHUB_REPOSITORY']}/{os.environ['GITHUB_REF_NAME']}"


def post(url, data, **h):
    q = urllib.request.Request(url, json.dumps(data).encode(), {'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json', 'User-Agent': 'narezki-bot', **h})
    try: return json.load(urllib.request.urlopen(q, timeout=90))
    except urllib.error.HTTPError as e: sys.exit(f'{url}: {e.code} ' + e.read().decode()[:400])


def gql(q, **v):
    r = post('https://api.buffer.com', {'query': q, 'variables': v})
    if r.get('errors'): sys.exit('Ошибка: ' + json.dumps(r['errors'], ensure_ascii=False)[:600])
    return r['data']


clip = json.load(open('bot/plan.json'))[0]['tiktok']
for o in gql('query { account { organizations { id } } }')['account']['organizations']:
    chans = gql('query($o: OrganizationId!) { channels(input: { organizationId: $o }) { id name displayName service isDisconnected isLocked isQueuePaused } }', o=o['id'])['channels']
    for c in chans: print('канал', {k: v for k, v in c.items() if k != 'id'})
    if not chans: continue
    a = post('https://uploads.buffer.com/uploads/url', {'url': f'{RAW}/shorts/viral/{clip}/{clip}.mp4', 'metadata': {'filename': clip + '.mp4', 'organizationId': o['id']}}, Prefer='wait=50')
    s = a['status']; print('ролик', s)
    for w in (5, 10, 20, 40):
        if s == 'ready': break
        time.sleep(w); s = gql('query($o: OrganizationId!, $i: [AssetId!]!) { assets(input: { organizationId: $o, ids: $i }) { edges { node { status } } } }', o=o['id'], i=[a['id']])['assets']['edges'][0]['node']['status']; print('ролик', s)
    for c in chans:
        i = {'channelId': c['id'], 'text': 'проверка', 'schedulingType': 'automatic', 'mode': 'addToQueue', 'saveToDraft': True, 'assets': [{'video': {'id': a['id']}}]}
        if c['service'] == 'youtube': i['metadata'] = {'youtube': {'title': 'проверка', 'categoryId': '24', 'privacy': 'public', 'madeForKids': False, 'type': 'short'}}
        p = gql('mutation($i: CreatePostInput!) { createPost(input: $i) { __typename ... on PostActionSuccess { post { id status } } ... on MutationError { message } } }', i=i)['createPost']
        print(c['service'], 'черновик:', p['post']['status'] if p.get('post') else p)
        if p.get('post'): print(c['service'], 'удалён:', gql('mutation($i: DeletePostInput!) { deletePost(input: $i) { __typename ... on MutationError { message } } }', i={'id': p['post']['id']})['deletePost'])
