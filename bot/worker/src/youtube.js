// Официальный доступ к YouTube: вход через Google и загрузка с докачкой (resumable upload).
const enc = o => new URLSearchParams(o).toString();
const SCOPE = 'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly';
const hosts = env => ({ auth: env.G_API || 'https://accounts.google.com', token: env.G_API || 'https://oauth2.googleapis.com', api: env.G_API || 'https://www.googleapis.com' });
// fatal — повторять бесполезно, нужен человек
export class YtError extends Error { constructor(m, fatal) { super(m); this.fatal = fatal; } }

export const loginUrl = (env, back, state) => `${hosts(env).auth}/o/oauth2/v2/auth?` + enc({ client_id: env.GOOGLE_CLIENT_ID, redirect_uri: back, response_type: 'code', scope: SCOPE, access_type: 'offline', prompt: 'consent', state });

async function tokens(env, body) {
  const r = await fetch(`${hosts(env).token}/token`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: enc({ client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, ...body }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new YtError(`вход Google: ${r.status} ${j.error || ''}`, ['invalid_grant', 'invalid_client', 'unauthorized_client'].includes(j.error));
  return j;
}
export const exchange = (env, code, back) => tokens(env, { grant_type: 'authorization_code', code, redirect_uri: back });
export const access = async (env, refresh) => (await tokens(env, { grant_type: 'refresh_token', refresh_token: refresh })).access_token;

async function fail(r, what) {
  const j = await r.json().catch(() => ({})), why = j.error?.errors?.[0]?.reason || '';
  return new YtError(`${what}: ${r.status} ${why} ${(j.error?.message || '').replace(/<[^>]+>/g, '').slice(0, 200)}`, [400, 401, 403].includes(r.status) && !['rateLimitExceeded', 'userRateLimitExceeded', 'backendError'].includes(why));
}
export async function channel(env, token) {
  const r = await fetch(`${hosts(env).api}/youtube/v3/channels?part=snippet&mine=true`, { headers: { Authorization: `Bearer ${token}` } });
  if (!r.ok) throw await fail(r, 'канал');
  const c = (await r.json()).items?.[0]; return c && { id: c.id, title: c.snippet.title };
}

// Просмотры последних 150 роликов любого открытого канала
export async function views(env, token, id) {
  const out = []; let page = '';
  const ask = async (path, q) => { const r = await fetch(`${hosts(env).api}/youtube/v3/${path}?${enc(q)}`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(30e3) }); if (!r.ok) throw await fail(r, 'просмотры'); return r.json(); };
  for (let i = 0; i < 3; i++) {
    const l = await ask('playlistItems', { part: 'contentDetails', playlistId: 'UU' + id.slice(2), maxResults: 50, ...(page ? { pageToken: page } : {}) }), ids = (l.items || []).map(x => x.contentDetails.videoId);
    if (ids.length) for (const v of (await ask('videos', { part: 'snippet,statistics', id: ids.join(','), maxResults: 50 })).items || []) out.push({ id: v.id, title: v.snippet.title, time: Date.parse(v.snippet.publishedAt), views: +(v.statistics?.viewCount || 0) });
    page = l.nextPageToken; if (!page) break;
  }
  return out;
}

// job: { title, session?, size? }; source(from) → ответ fetch с телом файла начиная с байта from; save(поля) запоминает ход загрузки.
// Адрес загрузки сохраняется до отправки: если связь оборвалась, сначала спрашиваем, дошёл ли ролик, — второй копии на канале не будет.
export async function upload(env, token, job, source, save) {
  let { session, size } = job, from = 0, src;
  if (session) {
    const r = await fetch(session, { method: 'PUT', headers: { Authorization: `Bearer ${token}`, 'Content-Range': `bytes */${size}` }, redirect: 'manual' });
    if (r.ok) return r.json();
    await r.body?.cancel();
    if (r.status === 308) from = +(r.headers.get('Range')?.split('-')[1] ?? -1) + 1;
    else if (r.status === 404 || r.status === 410) session = null;
    else throw new YtError(`докачка: ${r.status}`);
  }
  if (!session) {
    src = await source(0); size = +src.headers.get('Content-Length');
    if (!src.ok || !size) { await src.body?.cancel(); throw new YtError(`файл: ${src.status}, размер ${size}`); }
    const r = await fetch(`${hosts(env).api}/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status`, {
      method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Length': String(size), 'X-Upload-Content-Type': 'video/mp4' },
      body: JSON.stringify({ snippet: { title: job.title, description: '', categoryId: '24' }, status: { privacyStatus: 'public', selfDeclaredMadeForKids: false } }) });
    if (!r.ok) { await src.body.cancel(); throw await fail(r, 'загрузка'); }
    session = r.headers.get('Location'); await r.body?.cancel(); if (!session) { await src.body.cancel(); throw new YtError('нет адреса загрузки'); }
    await save({ session, size });
  } else {
    src = await source(from);
    if (!src.ok || (from && src.status !== 206)) { await src.body?.cancel(); throw new YtError(`файл с ${from}: ${src.status}`); }
  }
  const { readable, writable } = new FixedLengthStream(size - from), stop = new AbortController();
  const pump = src.body.pipeTo(writable, { signal: AbortSignal.timeout(env.UP_WAIT ? +env.UP_WAIT : 240e3) }).catch(e => { stop.abort(); throw new YtError('файл оборвался: ' + e.message); });
  const put = fetch(session, { method: 'PUT', body: readable, signal: AbortSignal.any([stop.signal, AbortSignal.timeout(env.UP_WAIT ? +env.UP_WAIT : 240e3)]), redirect: 'manual', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'video/mp4', ...(from ? { 'Content-Range': `bytes ${from}-${size - 1}/${size}` } : {}) } });
  const [r, p] = await Promise.allSettled([put, pump]);
  if (r.status === 'rejected') throw p.status === 'rejected' ? p.reason : new YtError('связь: ' + r.reason.message);
  if (!r.value.ok) throw r.value.status === 308 ? new YtError('дошло не всё') : await fail(r.value, 'загрузка');
  return r.value.json();
}
