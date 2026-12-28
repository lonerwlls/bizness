// Быстрая часть бота: Cloudflare Worker. Telegram присылает сообщения сразу сюда (webhook), раз в минуту — проверка графика.
// Просмотры собирает GitHub (bot/bot.py) и кладёт в ветку bot-state, здесь они только показываются.
// Секреты: TELEGRAM_BOT_TOKEN, OWNER_ID, HOOK_SECRET — ставит .github/workflows/worker.yml.
import { DurableObject } from 'cloudflare:workers';
import { access, channel, exchange, loginUrl, upload, YtError } from './youtube.js';

const MIN = 60e3, MSK = 3 * 60 * MIN, EARLY = 10 * MIN, LATE = 180 * MIN, LIMIT = 49e6;
export const SLOTS = ['12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:30', '20:00', '21:00', '22:00'];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const short = s => { s = s.split(/\s+/).filter(w => !w.startsWith('#') && !w.startsWith('twitch:')).join(' '); return esc(s.length > 48 ? s.slice(0, 48) + '…' : s) || 'без подписи'; };
// '2026-12-31 18:00' по Москве ↔ миллисекунды
export const ms = at => Date.parse(at.replace(' ', 'T') + ':00Z') - MSK;
export const at = t => new Date(t + MSK).toISOString().slice(0, 16).replace('T', ' ');
export const nice = a => `${a.slice(8, 10)}.${a.slice(5, 7)} ${a.slice(11)}`;
const p2 = n => String(n).padStart(2, '0');

// Подпись к своему видео: «18:00 текст», «31.12 18:00 текст» или просто текст → ближайшее свободное время
export function parseOwn(cap, now, busy) {
  const today = at(now).slice(0, 10), q = cap.match(/^(?:(\d{1,2})\.(\d{1,2})\s+)?(\d{1,2}):(\d{2})(?!\d)\s*/);
  if (!q) {
    for (let d = 0; d < 60; d++) for (const s of SLOTS) {
      const a = at(ms(`${today} 12:00`) + d * 1440 * MIN).slice(0, 10) + ' ' + s;
      if (ms(a) > now && !busy.has(a)) return { at: a, text: cap };
    }
    return null;
  }
  const [all, day, mon, h, m] = q; if (+h > 23 || +m > 59) return null;
  const hm = `${p2(h)}:${m}`; let a = `${today} ${hm}`;
  if (day) {
    const md = `${p2(mon)}-${p2(day)}`; let y = +today.slice(0, 4);
    if (Date.parse(`${y}-${md}T12:00Z`) < now - 180 * 1440 * MIN) y++;
    a = `${y}-${md} ${hm}`;
    if (isNaN(ms(a)) || at(ms(a)) !== a || ms(a) < now) return null;
  } else if (ms(a) < now) a = at(ms(a) + 1440 * MIN);
  return { at: a, text: cap.slice(all.length) };
}

// Постоянное описание: общее или для отдельного стримера
const WHO = { злой: 'злой', злого: 'злой', лева: 'лёва', левы: 'лёва', эвелон: 'эвелон', эвелона: 'эвелон', мокривский: 'мокривский', мокривского: 'мокривский',
  zloy: 'злой', zloyn: 'злой', leva2k: 'лёва', evelone: 'эвелон', evelone2004: 'эвелон', mokrivskyi: 'мокривский', mellstroy: 'меллстрой', меллстрой: 'меллстрой' };
const norm = s => s.toLowerCase().replace(/ё/g, 'е').replace(/[:,]$/, '');
export function streamer(text) {
  for (const [, a] of text.matchAll(/(?:#|twitch: ?)([\p{L}\p{N}_]+)/giu)) if (WHO[norm(a)]) return WHO[norm(a)];
}
// Подписи: base — bot/captions.json (метки для TikTok и YouTube, длинный текст для TikTok), tails — что владелец поменял командой /text.
// В нарезках названия нет (решение владельца); в его собственных видео его текст и хештеги сохраняем.
export function describe(text, base, tails, own) {
  const who = streamer(text), mine = (who && tails[who]) || tails.all, tt = mine || base.tiktok?.[who] || '', yt = mine || base.youtube?.[who] || '';
  if (!tt) return { tiktok: text, youtube: [...text].slice(0, 100).join('') };
  const words = own ? text.replace(/twitch: ?[\p{L}\p{N}_]+/giu, ' ').split(/\s+/).filter(w => w && !(w[0] === '#' && ((WHO[norm(w.slice(1))] && who !== 'меллстрой') || tt.toLowerCase().split(/\s+/).includes(w.toLowerCase())))) : [];
  let youtube = '';   // заголовок YouTube — до 100 знаков
  for (const w of [...words, ...yt.split(/\s+/)]) if ([...`${youtube} ${w}`].length <= 101) youtube += ` ${w}`; else break;
  return { tiktok: [words.join(' '), tt, !mine && who ? base.text : ''].filter(s => s).join('\n'), youtube: youtube.trim() };
}

const HELLO = `Привет! Ролики присылаю сюда по графику, а вечером — статистику.

/plan — что дальше по графику
/stat — просмотры
/text — описание к роликам
/youtube — выкладка на YouTube без тебя

Своё видео пришли сюда с подписью вроде <code>18:00 Заголовок #хештеги</code>. Если это нарезка стримера, добавь #злой, #лёва, #эвелон или #мокривский — описание вставлю сам. Время можно не писать, тогда поставлю на ближайшее свободное.`;
const BADTIME = 'Не понял время. Пришли видео ещё раз с подписью, например: <code>31.12 18:00 Мой заголовок #хештеги</code>';

export class Bot extends DurableObject {
  async get(k, d) { return (await this.ctx.storage.get(k)) ?? d; }
  async tg(method, body) {
    const form = !(body.stream), r = await fetch(`${this.env.TG_API || 'https://api.telegram.org'}/bot${this.env.TELEGRAM_BOT_TOKEN}/${method}`, form
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(60e3) }
      : { method: 'POST', headers: { 'Content-Type': body.type }, body: body.stream, signal: AbortSignal.timeout(240e3) });
    const j = await r.json().catch(() => ({}));
    if (!j.ok) throw new Error(`${method}: ${r.status} ${j.description || ''}`);
    return j.result;
  }
  say(text) { return this.tg('sendMessage', { chat_id: this.env.OWNER_ID, text, parse_mode: 'HTML', link_preview_options: { is_disabled: true } }); }
  async plan() {
    const r = await fetch(`${this.env.RAW}/${this.env.REF}/bot/plan.json`);
    if (r.ok) { const p = await r.json(); await this.ctx.storage.put('plan', p); return p; }
    return this.get('plan', []);   // GitHub не ответил — берём прошлую копию
  }
  async base() {
    const r = await fetch(`${this.env.RAW}/${this.env.REF}/bot/captions.json`);
    if (r.ok) { const p = await r.json(); await this.ctx.storage.put('base', p); return p; }
    return this.get('base', { tiktok: {}, youtube: {}, text: '' });
  }
  async stats() {
    const r = await fetch(`${this.env.RAW}/bot-state/stats.json?${Math.floor(Date.now() / MIN)}`);
    return r.ok ? r.json() : null;
  }

  async message(u) {
    if (u.update_id <= await this.get('last', 0)) return;   // Telegram повторил то же сообщение
    await this.ctx.storage.put('last', u.update_id);
    const m = u.message;
    if (!m || m.chat.type !== 'private' || String(m.chat.id) !== String(this.env.OWNER_ID)) return;
    const own = await this.get('own', []), text = (m.text || '').trim(), cmd = text.split(/[\s@]/)[0].toLowerCase(), now = Date.now();
    const kind = m.video ? 'video' : m.document?.mime_type?.startsWith('video/') ? 'document' : null;
    if (kind) {
      const x = parseOwn((m.caption || '').trim(), now, new Set([...await this.plan(), ...own].map(x => x.at)));
      if (!x) return this.say(BADTIME);
      own.push({ at: x.at, kind, file: m[kind].file_id, size: m[kind].file_size || 0, text: x.text.slice(0, 900) }); await this.ctx.storage.put('own', own);
      return this.say(`✅ Твоё видео встало в график: ${nice(x.at)}. Убрать его: <code>/del ${nice(x.at)}</code>`);
    }
    if (cmd === '/start') return this.say(HELLO);
    if (cmd === '/del') {
      const q = text.slice(4).trim(), i = own.findIndex(x => nice(x.at) === q);
      if (i < 0) return this.say('Не нашёл твоего видео на это время. Напиши так: <code>/del 31.12 18:00</code>');
      own.splice(i, 1); await this.ctx.storage.put('own', own); return this.say(`Убрал твоё видео на ${q}.`);
    }
    if (cmd === '/plan') {
      const xs = [...await this.plan(), ...own].filter(x => ms(x.at) > now).sort((a, b) => ms(a.at) - ms(b.at)).slice(0, 10);
      return this.say(xs.length ? '🗓 <b>Ближайшие ролики</b>\n' + xs.map(x => `${nice(x.at)} — ${x.file ? '🎬 твоё: ' : ''}${short(x.text)}`).join('\n') : 'В плане пусто: новых роликов пока нет.');
    }
    if (cmd === '/text') {
      const tails = await this.get('tails', {}), base = await this.base(); let body = (m.text || '').replace(/^\s*\/text(@\S+)?/i, '').trim(), who = 'all';
      const one = body.split(/\s+/)[0] || ''; if (WHO[norm(one)]) { who = WHO[norm(one)]; body = body.slice(one.length).trim(); }
      const name = who === 'all' ? 'для всех роликов' : `для роликов: ${who}`;
      if (!body) {
        const all = Object.entries(tails).map(([k, v]) => `<b>${k === 'all' ? 'Для всех' : k}:</b>\n${esc(v)}`).join('\n\n');
        return this.say((all ? all + '\n\n' : `<b>Сейчас стоят твои метки:</b>\n\n<b>TikTok</b> (и ещё длинный текст про твич-стримера)\n${Object.entries(base.tiktok).map(([k, v]) => `${k}: ${esc(v)}`).join('\n')}\n\n<b>YouTube</b>\n${Object.entries(base.youtube).map(([k, v]) => `${k}: ${esc(v)}`).join('\n')}\n\n`) + 'Заменить: <code>/text твой текст #хештеги</code>\nТолько для одного стримера: <code>/text злой твой текст</code>\nВернуть как было: <code>/text -</code>');
      }
      if (body === '-') delete tails[who]; else tails[who] = body.slice(0, 1500);
      await this.ctx.storage.put('tails', tails);
      return this.say(body === '-' ? `Вернул обычное описание ${name}.` : `✅ Запомнил описание ${name}. Подпись будет такая:\n\n<code>${esc(describe(`#${who === 'all' ? 'злой' : who}`, base, tails).tiktok)}</code>`);
    }
    if (cmd === '/youtube') return this.youtubeCmd(text.slice(8).trim().toLowerCase());
    if (cmd === '/skip') {
      const q = await this.get('ytq', []), wait = q.filter(j => !j.session && !j.busy); if (!wait.length) return this.say('Сейчас отменять нечего.');
      await this.ctx.storage.put('ytq', q.filter(j => !wait.includes(j)));
      return this.say(`Отменил. Сам на YouTube не выложу: ${wait.map(j => nice(j.at)).join(', ')}.`);
    }
    if (cmd === '/stat') { const s = await this.stats(); return this.say(s ? `${s.text}\n\n<i>Данные на ${nice(s.at)}</i>` : 'Статистика ещё не собрана, попробуй через час.'); }
    return this.say('Я понимаю команды /plan, /stat, /text и /youtube. Ещё можешь прислать своё видео с подписью вроде <code>18:00 Заголовок</code>.');
  }

  // ---------- YouTube ----------
  async channels() {
    const r = await fetch(`${this.env.RAW}/${this.env.REF}/bot/config.json`);
    if (r.ok) { const c = (await r.json()).youtube; await this.ctx.storage.put('ytc', c); return c; }
    return this.get('ytc', []);
  }
  // Канал для ролика: Меллстрой — на свой, остальные — на общий. null, если канал не подключён или выкладка выключена
  async target(text) {
    if (await this.get('ytoff')) return null;
    const mell = streamer(text || '') === 'меллстрой', c = (await this.channels()).find(c => (c.about === 'Меллстрой') === mell);
    return c && await this.get('yt ' + c.id) ? c : null;
  }
  async youtubeCmd(arg) {
    if (!this.env.GOOGLE_CLIENT_ID || !this.env.GOOGLE_CLIENT_SECRET) return this.say('Доступ Google ещё не настроен.');
    if (arg === 'выкл' || arg === 'off') { await this.ctx.storage.put({ ytoff: true, ytq: (await this.get('ytq', [])).filter(j => j.session || j.busy) }); return this.say('Выключил. На YouTube выкладываешь сам. Включить: <code>/youtube вкл</code>'); }
    if (arg === 'вкл' || arg === 'on') await this.ctx.storage.delete('ytoff');
    const key = crypto.randomUUID(); await this.ctx.storage.put('login', { key, till: Date.now() + 20 * MIN });
    const list = []; for (const c of await this.channels()) list.push(`${await this.get('yt ' + c.id) ? '✅' : '▫️'} @${esc(c.nick)} (${esc(c.about)})`);
    return this.say(`<b>YouTube</b>${await this.get('ytoff') ? ' — выключен, включить: <code>/youtube вкл</code>' : ''}\n${list.join('\n')}\n\n<a href="${this.env.SELF}/google/start?k=${key}">Подключить канал</a> (ссылка работает 20 минут)\n\nНе выкладывать ближайший ролик: /skip\nВыключить совсем: <code>/youtube выкл</code>`);
  }
  async login(path, q) {   // страницы входа; возвращает адрес перехода или текст
    const l = await this.get('login'), back = `${this.env.SELF}/google`;
    if (!l || l.till < Date.now() || (q.k || q.state) !== l.key) return { text: 'Ссылка устарела. Напиши боту /youtube и открой новую.' };
    if (path === '/google/start') return { go: loginUrl(this.env, back, l.key) };
    await this.ctx.storage.delete('login');
    if (!q.code) return { text: 'Доступ не выдан. Напиши боту /youtube и попробуй ещё раз.' };
    try {
      const t = await exchange(this.env, q.code, back), c = await channel(this.env, t.access_token), known = (await this.channels()).find(x => x.id === c?.id);
      if (!c) return { text: 'У этого аккаунта Google нет канала YouTube. Напиши боту /youtube и выбери другой.' };
      if (!known) return { text: `Это канал «${c.title}», его нет в списке. Напиши боту /youtube и выбери другой канал.` };
      if (!t.refresh_token || !(t.scope || '').includes('youtube.upload')) return { text: 'Не хватает разрешения. Напиши боту /youtube, пройди ещё раз и поставь все галочки.' };
      await this.ctx.storage.put('yt ' + c.id, { refresh: t.refresh_token });
      await this.say(`✅ Канал @${esc(known.nick)} подключён. Теперь выкладываю туда сам.`);
      return { text: `Готово, канал @${known.nick} подключён. Возвращайся в Telegram.` };
    } catch (e) { console.log('вход', String(e.message)); return { text: 'Не получилось: ' + e.message }; }
  }
  async enqueue(at, text, src, own) {   // ставит ролик в очередь YouTube; true — выложу сам
    const c = await this.target(text), title = describe(text, await this.base(), await this.get('tails', {}), own).youtube.replace(/[<>]/g, '');
    if (!c || !title || (src.file && !(src.size && src.size <= 20e6))) return false;   // большие файлы Telegram ботам не отдаёт
    const q = await this.get('ytq', []), id = `${at} ${src.clip || src.file}`;
    if (!q.some(j => j.id === id)) { q.push({ id, at, title, src, ch: c.id, nick: c.nick, tries: 0 }); await this.ctx.storage.put('ytq', q); }
    return true;
  }
  async patch(id, v) {
    const q = await this.get('ytq', []), i = q.findIndex(j => j.id === id); if (i < 0) return;
    if (v) Object.assign(q[i], v); else q.splice(i, 1);
    await this.ctx.storage.put('ytq', q);
  }
  async source(src, from) {
    const o = from ? { headers: { Range: `bytes=${from}-` } } : {};
    if (src.clip) return fetch(`${this.env.RAW}/${this.env.REF}/shorts/viral/${src.clip}/${src.clip}.mp4`, o);
    const f = await this.tg('getFile', { file_id: src.file });
    return fetch(`${this.env.TG_API || 'https://api.telegram.org'}/file/bot${this.env.TELEGRAM_BOT_TOKEN}/${f.file_path}`, o);
  }
  async youtube() {
    for (const { id } of (await this.get('ytq', [])).filter(j => ms(j.at) <= Date.now())) {
      const j = (await this.get('ytq', [])).find(x => x.id === id); if (!j) continue;   // успели отменить
      await this.patch(id, { tries: j.tries + 1, busy: true });
      try {
        const k = await this.get('yt ' + j.ch); if (!k) throw new YtError('канал не подключён', true);
        const v = await upload(this.env, await access(this.env, k.refresh), j, from => this.source(j.src, from), s => this.patch(id, s));
        await this.patch(id);
        const open = v.status?.privacyStatus === 'public';
        await this.say(`${open ? '✅ Выложил' : '⚠️ Загрузил, но ролик не открыт для всех'} на YouTube @${esc(j.nick)}: https://youtube.com/shorts/${v.id}`);
      } catch (e) {
        console.log('youtube', id, String(e.message));
        if (!e.fatal && j.tries < 7) { await this.patch(id, { busy: false }); continue; }
        await this.patch(id);
        await this.say(`⚠️ Не смог выложить на YouTube ролик на ${nice(j.at)}: ${esc(String(e.message))}\n\nВыложи его сам, заголовок:\n<code>${esc(j.title)}</code>${/invalid_grant|не подключён/.test(e.message) ? '\n\nНужно подключить канал заново: /youtube' : ''}`);
      }
    }
  }

  // Ролик идёт с GitHub в Telegram потоком, целиком в память не берём
  async sendClip(name, caption) {
    let r = await fetch(`${this.env.RAW}/${this.env.REF}/shorts/viral/${name}/${name}_tg.mp4`);   // облегчённая копия, если есть
    if (!r.ok) { await r.body?.cancel(); r = await fetch(`${this.env.RAW}/${this.env.REF}/shorts/viral/${name}/${name}.mp4`); }
    const size = +r.headers.get('Content-Length');
    if (!r.ok || !size || size > LIMIT) { await r.body?.cancel(); throw new Error(`ролик ${name}: ${r.status}, размер ${size}`); }
    const b = 'x' + crypto.randomUUID(), enc = new TextEncoder(); let h = '';
    for (const [k, v] of Object.entries({ chat_id: this.env.OWNER_ID, caption, supports_streaming: 'true', width: '1080', height: '1920' })) h += `--${b}\r\nContent-Disposition: form-data; name="${k}"\r\n\r\n${v}\r\n`;
    const head = enc.encode(h + `--${b}\r\nContent-Disposition: form-data; name="video"; filename="${name}.mp4"\r\nContent-Type: video/mp4\r\n\r\n`), tail = enc.encode(`\r\n--${b}--\r\n`);
    const { readable, writable } = new FixedLengthStream(head.length + size + tail.length);
    const pump = (async () => {
      let w = writable.getWriter(); await w.write(head); w.releaseLock();
      await r.body.pipeTo(writable, { preventClose: true });
      w = writable.getWriter(); await w.write(tail); await w.close();
    })();
    const [res] = await Promise.all([this.tg('sendVideo', { stream: readable, type: `multipart/form-data; boundary=${b}` }), pump]);
    return res;
  }
  async caption(text, where, own, auto) {   // auto — время, в которое бот сам выложит на YouTube
    const d = describe(text, await this.base(), await this.get('tails', {}), own);
    if (where !== 'YouTube' && d.tiktok) await this.say(`Подпись для <b>TikTok</b> (нажми, чтобы скопировать):\n<code>${esc(d.tiktok)}</code>`);
    if (auto) await this.say(`▶️ На YouTube выложу сам${auto <= at(Date.now()) ? ' прямо сейчас.' : ` в ${auto.slice(11)}. Отменить: /skip`}`);
    else if (where !== 'TikTok' && d.youtube) await this.say(`Заголовок для <b>YouTube</b>:\n<code>${esc(d.youtube)}</code>`);
  }

  async tick() {
    if (this.busy) return; this.busy = true;
    try { await this.work(); } finally { this.busy = false; }
  }
  async work() {
    if (!await this.get('init')) {   // первый запуск: забираем память прежнего бота, чтобы не прислать ролики дважды
      const r = await fetch(`${this.env.RAW}/bot-state/state.json?${Date.now()}`); if (!r.ok) throw new Error('state ' + r.status);
      const d = await r.json(); await this.ctx.storage.put({ init: true, sent: d.sent || [], own: [...await this.get('own', []), ...(d.own || [])], report: d.report || '' });
    }
    const now = Date.now(), plan = await this.plan(), sent = await this.get('sent', []), day = at(now - 240 * MIN).slice(0, 10);
    for (const x of plan.filter(x => ms(x.at) - EARLY <= now && now <= ms(x.at) + LATE)) {
      const two = x.youtube && x.youtube !== x.tiktok;
      for (const [name, where, text] of two ? [[x.tiktok, 'TikTok', x.text], [x.youtube, 'YouTube', x.text_youtube]] : [[x.tiktok, 'TikTok и YouTube', x.text]]) {
        const key = `${x.at} ${name}`; if (sent.includes(key)) continue;
        const tries = await this.get('try ' + key, 0); if (tries >= 5) continue;
        const auto = where !== 'TikTok' && (tries ? await this.get('auto ' + key, false) : await this.enqueue(x.at, text, { clip: name })) && x.at;
        await this.ctx.storage.put({ ['auto ' + key]: !!auto, ['try ' + key]: tries + 1 });
        try { await this.sendClip(name, `🕐 ${x.at.slice(11)} — ${where}`); }
        catch (e) {
          console.log('не отправлен', name, String(e.message));
          if (tries === 4) await this.say(`⚠️ Не получилось прислать ролик на ${nice(x.at)} (${short(text)}). Напиши Claude, он разберётся.`);
          continue;
        }
        sent.push(key); await this.ctx.storage.put('sent', sent.slice(-300)); await this.ctx.storage.delete(['try ' + key, 'auto ' + key]);
        await this.caption(text, where, false, auto);
      }
    }
    for (const x of (await this.get('own', [])).filter(x => ms(x.at) - EARLY <= now)) {
      try { await this.tg(x.kind === 'video' ? 'sendVideo' : 'sendDocument', { chat_id: this.env.OWNER_ID, [x.kind]: x.file, caption: `🕐 ${x.at.slice(11)} — твоё видео` }); }
      catch (e) { console.log('своё видео', String(e.message)); if (now < ms(x.at) + LATE) continue; await this.say(`⚠️ Не получилось прислать твоё видео на ${nice(x.at)}.`); }
      const auto = await this.enqueue(x.at, x.text, { file: x.file, size: x.size }, true) && x.at;
      await this.ctx.storage.put('own', (await this.get('own', [])).filter(y => y.file !== x.file || y.at !== x.at));
      await this.caption(x.text, 'всё', true, auto);
    }
    await this.youtube();   // после Telegram: долгая загрузка не задержит ролики
    const hm = at(now).slice(11);
    if ((hm >= '22:50' || hm < '04:00') && await this.get('report') !== day) {
      const s = await this.stats();
      if (s?.daily?.day === day) { await this.say(s.daily.text); await this.ctx.storage.put('report', day); }
    }
    const left = plan.filter(x => ms(x.at) > now).length;
    if (left < 5 && hm >= '12:00' && await this.get('low') !== day) { await this.ctx.storage.put('low', day); await this.say(`⚠️ В запасе осталось роликов: ${left}. Пора готовить новые.`); }
  }
}

const bot = env => env.BOT.get(env.BOT.idFromName('main'));
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (req.method === 'GET' && (u.pathname === '/google' || u.pathname === '/google/start') && env.GOOGLE_CLIENT_ID) {
      const a = await bot(env).login(u.pathname, Object.fromEntries(u.searchParams));
      if (a.go) return Response.redirect(a.go, 302);
      return new Response(`<!doctype html><html lang="ru"><meta name="viewport" content="width=device-width"><title>Бот нарезок</title><p style="font:20px sans-serif;margin:2em">${esc(a.text)}</p></html>`, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } });
    }
    if (req.method !== 'POST' || !env.HOOK_SECRET || req.headers.get('X-Telegram-Bot-Api-Secret-Token') !== env.HOOK_SECRET) return new Response('ok');
    try { await bot(env).message(await req.json()); } catch (e) { console.log('сообщение', String(e.message)); }
    return new Response('ok');
  },
  async scheduled(_, env) { await bot(env).tick(); },
};
