"""ElevenLabs per-line VO with character timestamps -> audio/lines/<id>.mp3 + <id>.json (word timings)
usage: python tools/vo_el.py [--force]"""
import base64, json, pathlib, re, sys, time, requests
ROOT = pathlib.Path(__file__).resolve().parent.parent
import os
KEY = os.environ.get('ELEVENLABS_API_KEY') or re.search(r'ELEVENLABS_API_KEY\s*=\s*"?([^"\n]+)', (ROOT.parent / 'video-creator/.env').read_text()).group(1).strip()
S = json.loads((ROOT / 'script.json').read_text(encoding='utf-8'))
force = '--force' in sys.argv
for ln in S['lines']:
    if ln['who'] == 'card': continue
    out = ROOT / 'audio/lines' / f"{ln['id']}.mp3"
    if out.exists() and not force: continue
    vid = S['voices'][ln['who']]['id']
    body = {'text': ln['text'], 'model_id': 'eleven_v4'}
    for a in range(4):
        r = requests.post(f'https://api.elevenlabs.io/v1/text-to-speech/{vid}/with-timestamps', headers={'xi-api-key': KEY}, json=body, timeout=120)
        if r.status_code == 200: break
        print(ln['id'], r.status_code, r.text[:300]); time.sleep(3 * (a + 1))
    j = r.json()
    out.write_bytes(base64.b64decode(j['audio_base64']))
    al = j.get('normalized_alignment') or j['alignment']
    ch, st, en = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
    words, cur = [], None
    for c, s, e in zip(ch, st, en):
        if c.isspace():
            if cur: words.append(cur); cur = None
            continue
        if cur is None: cur = {'w': '', 'start': s, 'end': e}
        cur['w'] += c; cur['end'] = e
    if cur: words.append(cur)
    (ROOT / 'audio/lines' / f"{ln['id']}.json").write_text(json.dumps(words, indent=1))
    print(ln['id'], len(words), 'words', round(words[-1]['end'], 2), 's')
