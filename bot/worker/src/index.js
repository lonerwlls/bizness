// Быстрая часть бота: Cloudflare Worker. Telegram присылает сообщения сразу сюда (webhook), раз в минуту — проверка графика.
// Просмотры собирает GitHub (bot/bot.py) и кладёт в ветку bot-state, здесь они только показываются.
// Секреты: TELEGRAM_BOT_TOKEN, OWNER_ID, HOOK_SECRET — ставит .github/workflows/worker.yml.
import { DurableObject } from 'cloudflare:workers';
import * as buf from './buffer.js';
import { access, channel, exchange, loginUrl, upload, views, YtError } from './youtube.js';

const MIN = 60e3, ZONE = 5 * 60 * MIN, EARLY = 10 * MIN, LATE = 180 * MIN, LIMIT = 49e6;
export const SLOTS = ['14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const short = s => { s = s.split(/\s+/).filter(w => !w.startsWith('#') && !w.startsWith('twitch:')).join(' '); return esc(s.length > 48 ? s.slice(0, 48) + '…' : s) || 'без подписи'; };
// '2026-12-31 18:00' по Казахстану (UTC+5) ↔ миллисекунды
export const ms = at => Date.parse(at.replace(' ', 'T') + ':00Z') - ZONE;
export const at = t => new Date(t + ZONE).toISOString().slice(0, 16).replace('T', ' ');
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

// Раздел YouTube в статистике: vids — ролики канала, old — { t: когда был прошлый отчёт, v: просмотры тогда }, pay — выплаты по стримерам
const num = v => String(v).replace(/\B(?=(\d{3})+$)/g, ' ');
export function ytBlock(a, vids, old, pay) {
  const was = old.v || {}, known = vids.some(v => v.id in was), out = [`<b>YouTube @${esc(a.nick)}</b> (${a.about})`], by = {}, sum = l => l.reduce((s, v) => s + v, 0);
  const lab = v => { let t = v.title.replace(/twitch: ?[\p{L}\p{N}_]+|#\S+/giu, ' ').replace(/\s+/g, ' ').trim(); const w = streamer(v.title) || 'ролик'; t = t.length > 3 ? (t.length > 40 ? t.slice(0, 40) + '…' : t) : `${w[0].toUpperCase()}${w.slice(1)}, ${nice(at(v.time))}`; return `<a href="https://youtube.com/shorts/${v.id}">${esc(t)}</a>`; };
  vids = vids.map(v => ({ ...v, plus: !known || (!(v.id in was) && v.time < old.t) ? 0 : Math.max(0, v.views - (was[v.id] || 0)) }));
  for (const v of vids) { const w = streamer(v.title); if (w) (by[w] ||= []).push(v.views); }
  out.push(`Роликов: ${vids.length}, просмотров: ${num(sum(vids.map(v => v.views)))}${known ? `, с прошлого отчёта: +${num(sum(vids.map(v => v.plus)))}` : ''}`);
  [...vids].sort((x, y) => y.plus - x.plus || y.views - x.views).slice(0, 5).forEach((v, i) => out.push(`${i + 1}. ${lab(v)} — ${num(v.views)}${known ? ` (+${num(v.plus)})` : ''}`));
  const avg = Object.entries(by).map(([w, l]) => [w, Math.floor(sum(l) / l.length)]).sort((x, y) => y[1] - x[1]);
  if (avg.length > 1) out.push('В среднем на ролик: ' + avg.map(([w, v]) => `${w} ${num(v)}`).join(', '));
  for (const v of [...vids].sort((x, y) => y.views - x.views).slice(0, 10)) {
    const w = streamer(v.title), p = w === 'мокривский' ? [] : pay?.[w] || [], done = p.filter(q => v.views >= q[0]).pop(), next = p.find(q => v.views < q[0]);   // за YouTube Мокривский не платит
    if (done) out.push(`💰 ${lab(v)}: выплата ${done[1]}$${next ? `, до ${next[1]}$ ещё ${num(next[0] - v.views)}` : ''}`);
    else if (next && v.views >= next[0] / 2) out.push(`⏳ ${lab(v)}: до ${next[1]}$ ещё ${num(next[0] - v.views)}`);
  }
  return out.join('\n');
}
// Строка сверху: прирост по всем аккаунтам вместе
export function total(text) {
  const l = [...text.matchAll(/с прошлого отчёта: \+([\d ]+)/g)].map(m => +m[1].replace(/ /g, ''));
  return l.length ? text.replace('<b>Статистика</b>', `<b>Статистика</b>\nВсего с прошлого отчёта: <b>+${num(l.reduce((s, v) => s + v, 0))}</b> просмотров`) : text;
}
// Меняет в готовом тексте раздел этого канала на свежий
export function putBlock(text, a, block) {
  const l = text.split('\n\n'), i = l.findIndex(x => x.startsWith(`<b>YouTube @${esc(a.nick)}</b>`)); if (i < 0) l.push(block); else l[i] = block;
  const t = l.join('\n\n'); return t.replace(/<[^>]+>/g, '').length > 3900 ? text : t;
}

const name = t => `${t.service === 'tiktok' ? 'TikTok' : 'YouTube'} @${esc(t.nick)}`;
// TikTok принимает через Buffer не больше 5 хештегов: лишние убираем с конца
export function fewTags(s) {
  let n = (s.match(/#[\p{L}\p{N}_]+/gu) || []).length;
  while (n > 5) { s = s.replace(/^([\s\S]*)#[\p{L}\p{N}_]+ ?/u, '$1'); n--; }
  return s.replace(/ +$/gm, '').slice(0, 2200);
}

// Площадка указана в плане: tiktok, youtube или обе сразу (в YouTube роликов меньше)
export const parts = x => x.tiktok && x.tiktok === x.youtube ? [[x.tiktok, 'TikTok и YouTube', x.text]]
  : [x.tiktok && [x.tiktok, 'TikTok', x.text], x.youtube && [x.youtube, 'YouTube', x.text_youtube || x.text]].filter(Boolean);

const HELLO = `Привет! Ролики присылаю сюда по графику, а вечером — статистику.

/plan — что дальше по графику
/stat — просмотры
/text — описание к роликам
/accounts — выкладка без тебя

Своё видео пришли сюда с подписью вроде <code>18:00 Заголовок #хештеги</code>. Если это нарезка стримера, добавь #злой, #лёва, #эвелон или #мокривский — описание вставлю сам. Время пиши своё, по Казахстану. Можно не писать, тогда поставлю на ближайшее свободное.`;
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

  // Просмотры YouTube — через официальный доступ (открытая лента канала иногда отвечает 503). Не вышло — остаётся то, что собрал GitHub
  async withYt(text, save) {
    const c = await this.config(), keys = await this.ctx.storage.list({ prefix: 'yt ' }), k = [...keys.values()].find(x => x?.refresh); if (!k || !this.env.GOOGLE_CLIENT_ID) return text;
    let token; try { token = await access(this.env, k.refresh); } catch (e) { console.log('просмотры', String(e.message)); return text; }
    for (const a of c.youtube || []) try {
      const v = await views(this.env, token, a.id); if (!v.length) continue;
      text = putBlock(text, a, ytBlock(a, v, await this.get('ytviews ' + a.id) || await this.seed(a), c.payouts));
      if (save) await this.ctx.storage.put('ytviews ' + a.id, { t: Date.now(), v: Object.fromEntries(v.map(x => [x.id, x.views])) });
    } catch (e) { console.log('просмотры', a.nick, String(e.message)); }
    return total(text);
  }
  // Первый раз сравниваем с отчётом, который собирал GitHub
  async seed(a) {
    const r = await fetch(`${this.env.RAW}/bot-state/state.json`); if (!r.ok) return {};
    const d = await r.json(), pre = `youtube:${a.nick}:`, v = Object.fromEntries(Object.entries(d.views || {}).filter(([k]) => k.startsWith(pre)).map(([k, x]) => [k.slice(pre.length), x]));
    return { t: d.daily?.day ? ms(`${d.daily.day} 23:00`) : Date.now(), v };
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
      return this.say(xs.length ? '🗓 <b>Ближайшие ролики</b>\n' + xs.map(x => x.file ? `${nice(x.at)} — 🎬 твоё: ${short(x.text)}` : parts(x).map(([, where, t]) => `${nice(x.at)} — ${short(t)} (${where})`).join('\n')).join('\n') : 'В плане пусто: новых роликов пока нет.');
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
    if (cmd === '/accounts' || cmd === '/youtube') return this.accountsCmd(text.split(/\s+/)[1]?.toLowerCase());
    if (cmd === '/skip') {
      const q = await this.get('ytq', []), wait = q.filter(j => !j.session && !j.busy && ms(j.at) > now), gone = []; if (!wait.length) return this.say('Сейчас отменять нечего.');
      for (const j of wait) { try { if (j.post) await buf.deletePost(this.env, j.post); await this.patch(j.id); gone.push(j); } catch (e) { console.log('отмена', String(e.message)); } }
      return this.say(gone.length === wait.length ? `Отменил ${nice(wait[0].at)}: ${gone.map(name).join(', ')}.` : '⚠️ Не всё получилось отменить. Попробуй /skip ещё раз.');
    }
    if (cmd === '/stat') { const s = await this.stats(); return this.say(s ? `${await this.withYt(s.text)}\n\n<i>Данные на ${nice(s.at)}</i>` : 'Статистика ещё не собрана, попробуй через час.'); }
    return this.say('Я понимаю команды /plan, /stat, /text и /accounts. Ещё можешь прислать своё видео с подписью вроде <code>18:00 Заголовок</code>.');
  }

  // ---------- Выкладка без владельца: TikTok и YouTube через Buffer, YouTube ещё и напрямую через Google ----------
  async config() {
    const r = await fetch(`${this.env.RAW}/${this.env.REF}/bot/config.json`);
    if (r.ok) { const c = await r.json(); await this.ctx.storage.put('cfg', c); return c; }
    return this.get('cfg', { tiktok: [], youtube: [] });
  }
  // Аккаунты в Buffer; список обновляем раз в час, чтобы не тратить запросы
  async buffer(fresh) {
    if (!this.env.BUFFER_API_KEY) return [];
    const c = await this.get('buf'); if (c && !fresh && Date.now() - c.t < 60 * MIN) return c.list;
    try { const list = await buf.channels(this.env); await this.ctx.storage.put('buf', { t: Date.now(), list }); return list; }
    catch (e) { console.log('buffer', String(e.message)); if (fresh) throw e; return c?.list || []; }
  }
  // Куда идёт ролик: Меллстрой — на свои аккаунты, остальные — на общие. via пустой — выкладывает владелец
  async targets(mell, fresh) {
    const c = await this.config(), list = await this.buffer(fresh), out = [];
    for (const service of ['tiktok', 'youtube']) for (const a of c[service] || []) {
      if ((a.about === 'Меллстрой') !== mell) continue;
      const nick = a.nick.toLowerCase(), b = list.find(x => x.service === service && (x.serviceId === a.id || [x.name, x.displayName].some(n => (n || '').toLowerCase().replace(/^@/, '') === nick) || new RegExp(`@${nick}(?![\\w.])`, 'i').test(x.externalLink || '')));
      const ok = b && !b.isDisconnected && !b.isLocked && !b.isQueuePaused;
      // YouTube — только напрямую через Google: Buffer бесплатно туда больше не выкладывает (29.12)
      const yt = service === 'youtube', via = yt ? (await this.get('yt ' + a.id) ? 'google' : null) : ok ? 'buffer' : null;
      out.push({ service, nick: a.nick, about: a.about, id: a.id, bad: !yt && b && !ok, via, ch: via === 'buffer' ? b.id : a.id, org: b?.org });
    }
    return out;
  }
  async accountsCmd(arg) {
    if (arg === 'выкл' || arg === 'off') { await this.ctx.storage.put('ytoff', true); return this.say('Выключил: новые ролики сам не выкладываю. Те, что уже поставлены на ближайшее время, отменяет /skip. Включить: <code>/accounts вкл</code>'); }
    if (arg === 'вкл' || arg === 'on') await this.ctx.storage.delete('ytoff');
    let all; try { all = [...await this.targets(false, true), ...await this.targets(true)]; } catch (e) { return this.say(`⚠️ Не получилось спросить Buffer: ${esc(String(e.message))}`); }
    let link = '';
    if (this.env.GOOGLE_CLIENT_ID && this.env.GOOGLE_CLIENT_SECRET) {
      const key = crypto.randomUUID(); await this.ctx.storage.put('login', { key, till: Date.now() + 20 * MIN });
      link = `\n<a href="${this.env.SELF}/google/start?k=${key}">Подключить YouTube через Google</a> (ссылка работает 20 минут)`;
    }
    return this.say(`<b>Кто выкладывает</b>${await this.get('ytoff') ? ' — автовыкладка выключена, включить: <code>/accounts вкл</code>' : ''}\n${all.map(t => `${t.via ? '✅' : t.bad ? '⚠️' : '▫️'} ${name(t)} (${esc(t.about)}) — ${t.via ? 'выкладываю сам' : t.bad ? 'отключился, подключи заново в Buffer' : 'не подключён'}`).join('\n')}${link}\n\nНе выкладывать ближайший ролик: /skip\nВыключить совсем: <code>/accounts выкл</code>`);
  }
  async login(path, q) {   // страницы входа; возвращает адрес перехода или текст
    const l = await this.get('login'), back = `${this.env.SELF}/google`;
    if (!l || l.till < Date.now() || (q.k || q.state) !== l.key) return { text: 'Ссылка устарела. Напиши боту /accounts и открой новую.' };
    if (path === '/google/start') return { go: loginUrl(this.env, back, l.key) };
    await this.ctx.storage.delete('login');
    if (!q.code) return { text: 'Доступ не выдан. Напиши боту /accounts и попробуй ещё раз.' };
    try {
      const t = await exchange(this.env, q.code, back), c = await channel(this.env, t.access_token), known = (await this.config()).youtube.find(x => x.id === c?.id);
      if (!c) return { text: 'У этого аккаунта Google нет канала YouTube. Напиши боту /accounts и выбери другой.' };
      if (!known) return { text: `Это канал «${c.title}», его нет в списке. Напиши боту /accounts и выбери другой канал.` };
      if (!t.refresh_token || !(t.scope || '').includes('youtube.upload')) return { text: 'Не хватает разрешения. Напиши боту /accounts, пройди ещё раз и поставь все галочки.' };
      await this.ctx.storage.put('yt ' + c.id, { refresh: t.refresh_token });
      await this.say(`✅ Канал @${esc(known.nick)} подключён. Теперь выкладываю туда сам.`);
      return { text: `Готово, канал @${known.nick} подключён. Возвращайся в Telegram.` };
    } catch (e) { console.log('вход', String(e.message)); return { text: 'Не получилось: ' + e.message }; }
  }
  // Ставит ролик в очередь. where — 'TikTok', 'YouTube' или оба; возвращает, какие площадки бот берёт на себя
  async enqueue(at, text, src, where, own) {
    if (await this.get('ytoff') || (src.file && !(src.size && src.size <= 20e6))) return [];   // большие файлы Telegram ботам не отдаёт
    const d = describe(text, await this.base(), await this.get('tails', {}), own), took = [];
    for (const t of await this.targets(streamer(text || '') === 'меллстрой')) {
      const site = t.service === 'tiktok' ? 'TikTok' : 'YouTube', words = t.service === 'tiktok' ? fewTags(d.tiktok) : d.youtube.replace(/[<>]/g, '').trim();
      if (!t.via || !where.includes(site) || (t.service === 'youtube' && !words)) continue;
      const q = await this.get('ytq', []), id = `${at} ${src.clip || src.file} ${t.service}`;
      if (!q.some(j => j.id === id)) { q.push({ id, at, src, text: words, title: words, service: t.service, nick: t.nick, ch: t.ch, org: t.org, via: t.via, tries: 0 }); await this.ctx.storage.put('ytq', q); }
      took.push(site);
    }
    return took;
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
  // Файл в Buffer загружаем один раз на все площадки
  async asset(j) {
    const key = 'asset ' + (j.src.clip || j.src.file); let a = await this.get(key);
    if (a?.status === 'processing') a.status = await buf.assetStatus(this.env, j.org, a.id);
    if (!a || a.status === 'failed') a = j.src.clip ? await buf.byUrl(this.env, j.org, `${this.env.RAW}/${this.env.REF}/shorts/viral/${j.src.clip}/${j.src.clip}.mp4`, j.src.clip + '.mp4') : await buf.byFile(this.env, j.org, await this.source(j.src, 0), 'video.mp4');
    await this.ctx.storage.put(key, a);
    if (a.status !== 'ready') throw new YtError(`файл ещё обрабатывается (${a.status})`);
    return a.id;
  }
  async publish() {
    const now = Date.now(), open = (await this.get('ytq', [])).filter(j => j.post && ms(j.at) + MIN <= now && (j.next || 0) <= now);
    if (open.length) {
      let st = {}; try { st = await buf.postStates(this.env, open.map(j => j.post)); }
      catch (e) {   // одна удалённая публикация не должна мешать узнать про остальные
        console.log('состояние', String(e.message));
        if (open.length > 1) for (const j of open) try { Object.assign(st, await buf.postStates(this.env, [j.post])); } catch {}
      }
      for (const j of open) {
        const p = st[j.post];
        if (p?.status === 'sent') { await this.patch(j.id); await this.say(`✅ Выложил: ${name(j)}${p.externalLink ? ' ' + esc(p.externalLink) : ''}`); }
        else if (p?.status === 'error') await this.giveUp(j, p.error?.message || 'площадка не приняла');
        else if (now > ms(j.at) + LATE) await this.giveUp(j, 'Buffer так и не сообщил, вышел ли ролик. Проверь аккаунт, прежде чем выкладывать', true);
        else await this.patch(j.id, { next: now + 2 * MIN });
      }
    }
    for (const { id } of (await this.get('ytq', [])).filter(j => !j.post && (j.next || 0) <= now && (j.via === 'buffer' || ms(j.at) <= now))) {
      const j = (await this.get('ytq', [])).find(x => x.id === id); if (!j) continue;   // успели отменить
      await this.patch(id, { tries: j.tries + 1, busy: true });
      try {
        if (j.via === 'buffer') {
          const file = await this.asset(j); let post = j.creating && await buf.findPost(this.env, j, file);
          if (!post) { await this.patch(id, { creating: true }); post = await buf.createPost(this.env, j, file, ms(j.at) > Date.now() + MIN ? new Date(ms(j.at)).toISOString() : null); }
          await this.patch(id, { post, busy: false, next: 0 }); continue;
        }
        const k = await this.get('yt ' + j.ch); if (!k) throw new YtError('канал не подключён', true);
        const v = await upload(this.env, await access(this.env, k.refresh), j, from => this.source(j.src, from), s => this.patch(id, s));
        await this.patch(id);
        await this.say(`${v.status?.privacyStatus === 'public' ? '✅ Выложил' : '⚠️ Загрузил, но ролик не открыт для всех'}: ${name(j)} https://youtube.com/shorts/${v.id}`);
      } catch (e) {
        console.log('выкладка', id, String(e.message));
        if (!e.fatal && j.tries < 9) { await this.patch(id, { busy: false, next: Date.now() + [1, 1, 1, 2, 4, 8, 15, 15, 15][j.tries] * MIN - 5000 }); continue; }
        await this.giveUp(j, String(e.message));
      }
    }
  }
  async giveUp(j, why, check) {
    await this.patch(j.id);
    await this.say(`⚠️ Не вышло выложить ролик на ${nice(j.at)}: ${name(j)}.\nПричина: ${esc(why)}${check ? '' : `\n\nПодпись, если выложишь сам:\n<code>${esc(j.text)}</code>`}${/invalid_grant|не подключён|ключ/.test(why) ? '\n\nПохоже, пропал доступ. Проверь: /accounts' : ''}\n\nЕсли непонятно, перешли это Claude.`);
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
  async caption(text, where, own, took = []) {   // took — площадки, которые бот взял на себя
    const d = describe(text, await this.base(), await this.get('tails', {}), own);
    if (where.includes('TikTok') && !took.includes('TikTok') && d.tiktok) await this.say(`Подпись для <b>TikTok</b> (нажми, чтобы скопировать):\n<code>${esc(d.tiktok)}</code>`);
    if (where.includes('YouTube') && !took.includes('YouTube') && d.youtube) await this.say(`Заголовок для <b>YouTube</b>:\n<code>${esc(d.youtube)}</code>`);
  }
  soon(x, text, took) { return this.say(`▶️ ${ms(x.at) > Date.now() ? `В ${x.at.slice(11)} выложу сам` : 'Выкладываю сейчас'}: ${short(text)} — ${took.join(' и ')}.${ms(x.at) > Date.now() ? ' Отменить: /skip' : ''}`); }

  async tick() {
    if (this.busy) return; this.busy = true;
    try { await this.work(); } finally { this.busy = false; }
  }
  async work() {
    if (!await this.get('init')) {   // первый запуск: забираем память прежнего бота, чтобы не прислать ролики дважды
      const r = await fetch(`${this.env.RAW}/bot-state/state.json?${Date.now()}`); if (!r.ok) throw new Error('state ' + r.status);
      const d = await r.json(); await this.ctx.storage.put({ init: true, sent: d.sent || [], own: [...await this.get('own', []), ...(d.own || [])], report: d.report || '' });
    }
    if (!await this.get('zone')) {   // раньше время хранилось по Москве: сдвигаем то, что уже стояло в очереди
      const kz = l => l.map(x => ({ ...x, at: at(ms(x.at) + 120 * MIN) }));
      await this.ctx.storage.put({ zone: 5, own: kz(await this.get('own', [])), ytq: kz(await this.get('ytq', [])) });
    }
    const now = Date.now(), plan = await this.plan(), sent = await this.get('sent', []), day = at(now - 240 * MIN).slice(0, 10);
    for (const [k] of await this.ctx.storage.list({ prefix: 'asset ' })) if (!(await this.get('ytq', [])).some(j => k === 'asset ' + (j.src.clip || j.src.file))) await this.ctx.storage.delete(k);
    for (const x of plan.filter(x => ms(x.at) - EARLY <= now && now <= ms(x.at) + LATE)) {
      for (const [name, where, text] of parts(x)) {
        const key = `${x.at} ${name}`; if (sent.includes(key)) continue;
        const tries = await this.get('try ' + key, 0); if (tries >= 5) continue;
        const took = tries ? await this.get('auto ' + key, []) : await this.enqueue(x.at, text, { clip: name }, where);
        await this.ctx.storage.put({ ['auto ' + key]: took, ['try ' + key]: tries + 1 });
        const mine = where.split(' и ').every(s => took.includes(s));   // всё выложит бот — само видео владельцу не шлём, у него слабый интернет
        if (took.length && !tries) await this.soon(x, text, took);
        try { if (!mine) await this.sendClip(name, `🕐 ${x.at.slice(11)} — ${where.split(' и ').filter(s => !took.includes(s)).join(' и ')}`); }
        catch (e) {
          console.log('не отправлен', name, String(e.message));
          if (tries === 4) await this.say(`⚠️ Не получилось прислать ролик на ${nice(x.at)} (${short(text)}). Напиши Claude, он разберётся.`);
          continue;
        }
        sent.push(key); await this.ctx.storage.put('sent', sent.slice(-300)); await this.ctx.storage.delete(['try ' + key, 'auto ' + key]);
        await this.caption(text, where, false, took);
      }
    }
    for (const x of (await this.get('own', [])).filter(x => ms(x.at) - EARLY <= now)) {
      const id = `${x.at} ${x.file}`, took = await this.get('own ' + id) || await this.enqueue(x.at, x.text, { file: x.file, size: x.size }, 'TikTok и YouTube', true);
      await this.ctx.storage.put('own ' + id, took);
      try { if (took.length < 2) await this.tg(x.kind === 'video' ? 'sendVideo' : 'sendDocument', { chat_id: this.env.OWNER_ID, [x.kind]: x.file, caption: `🕐 ${x.at.slice(11)} — твоё видео` }); }
      catch (e) { console.log('своё видео', String(e.message)); if (now < ms(x.at) + LATE) continue; await this.say(`⚠️ Не получилось прислать твоё видео на ${nice(x.at)}.`); }
      await this.ctx.storage.put('own', (await this.get('own', [])).filter(y => y.file !== x.file || y.at !== x.at)); await this.ctx.storage.delete('own ' + id);
      if (took.length) await this.soon(x, x.text, took);
      await this.caption(x.text, 'TikTok и YouTube', true, took);
    }
    await this.publish();
    const hm = at(now).slice(11);
    if ((hm >= '23:00' || hm < '04:00') && await this.get('report') !== day) {
      const s = await this.stats(), fresh = s?.daily?.day === day, late = hm >= '23:40' || hm < '04:00';
      if (fresh || (late && s?.text)) { const t = await this.withYt(fresh ? s.daily.text : s.text, true); await this.say(fresh ? t : `${t}\n\n⚠️ Свежие просмотры сегодня не собрались, это данные на ${nice(s.at)}.`); await this.ctx.storage.put('report', day); }
    }
    const left = plan.filter(x => x.tiktok && ms(x.at) > now).length;
    if (left < 5 && hm >= '14:00' && await this.get('low') !== day) { await this.ctx.storage.put('low', day); await this.say(`⚠️ В запасе осталось роликов: ${left}. Пора готовить новые.`); }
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
