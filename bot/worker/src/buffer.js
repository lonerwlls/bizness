// Buffer (buffer.com) — сервис, которому TikTok и YouTube официально разрешили публиковать за владельца аккаунта.
import { YtError } from './youtube.js';
const hosts = env => ({ api: env.BUF_API || 'https://api.buffer.com', up: env.BUF_API || 'https://uploads.buffer.com' });
const auth = env => ({ Authorization: `Bearer ${env.BUFFER_API_KEY}` });

export async function gql(env, query, variables = {}) {
  const r = await fetch(hosts(env).api, { method: 'POST', headers: { ...auth(env), 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables }), signal: AbortSignal.timeout(60e3) });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 || r.status === 403) throw new YtError('Buffer не принял ключ', true);
  if (!r.ok || !j.data) throw new YtError(`Buffer: ${r.status} ${j.errors?.[0]?.message || ''}`.slice(0, 300));
  return j.data;
}
export async function channels(env) {
  const orgs = (await gql(env, 'query { account { organizations { id } } }')).account.organizations, all = [];
  for (const o of orgs) for (const c of (await gql(env, 'query($o: OrganizationId!) { channels(input: { organizationId: $o }) { id name displayName externalLink serviceId service isDisconnected isLocked isQueuePaused } }', { o: o.id })).channels) all.push({ ...c, org: o.id });
  return all;
}
// Файл по открытой ссылке Buffer скачивает сам
export async function byUrl(env, org, url, filename) {
  const r = await fetch(`${hosts(env).up}/uploads/url`, { method: 'POST', headers: { ...auth(env), 'Content-Type': 'application/json', Prefer: 'wait=50' }, body: JSON.stringify({ url, metadata: { filename, organizationId: org } }), signal: AbortSignal.timeout(90e3) });
  return asset(r);
}
// Файл владельца из Telegram пересылаем сами: в ссылке Telegram есть ключ бота, её никому не отдаём
export async function byFile(env, org, src, filename) {
  const size = +src.headers.get('Content-Length'); if (!src.ok || !size) { await src.body?.cancel(); throw new YtError(`файл: ${src.status}`); }
  const { readable, writable } = new FixedLengthStream(size), wait = AbortSignal.timeout(200e3), pump = src.body.pipeTo(writable, { signal: wait }).catch(() => {});
  const r = await fetch(`${hosts(env).up}/uploads`, { method: 'POST', body: readable, signal: wait, headers: { ...auth(env), 'Tus-Resumable': '1.0.0', 'Content-Type': 'application/offset+octet-stream', 'Upload-Length': String(size), 'Upload-Metadata': `filename ${btoa(filename)},organizationId ${btoa(org)}` } });
  await pump; return asset(r);
}
async function asset(r) {
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.id) throw new YtError(`Buffer, файл: ${r.status} ${typeof j.error === 'string' ? j.error : ''}`.slice(0, 300), r.status === 403);
  return { id: j.id, status: j.status };
}
export async function assetStatus(env, org, id) {
  const e = (await gql(env, 'query($o: OrganizationId!, $i: [AssetId!]!) { assets(input: { organizationId: $o, ids: $i }) { edges { node { id status } } } }', { o: org, i: [id] })).assets.edges;
  return e[0]?.node.status || 'failed';
}
export async function createPost(env, j, assetId, dueAt) {
  const input = { channelId: j.ch, text: j.text, schedulingType: 'automatic', assets: [{ video: { id: assetId } }], ...(dueAt ? { mode: 'customScheduled', dueAt } : { mode: 'shareNow' }) };
  if (j.service === 'youtube') input.metadata = { youtube: { title: j.text, categoryId: '24', privacy: 'public', madeForKids: false, type: 'short' } };
  const p = (await gql(env, 'mutation($i: CreatePostInput!) { createPost(input: $i) { __typename ... on PostActionSuccess { post { id } } ... on MutationError { message } } }', { i: input })).createPost;
  if (!p.post) throw new YtError(`Buffer: ${p.message}`, ['InvalidInputError', 'UnauthorizedError', 'NotFoundError'].includes(p.__typename));
  return p.post.id;
}
// Ответ на создание мог потеряться: ищем публикацию с этим файлом, чтобы не выложить второй раз
export async function findPost(env, j, assetId) {
  const e = (await gql(env, 'query($o: OrganizationId!, $c: [ChannelId!]) { posts(first: 30, input: { organizationId: $o, sort: [{ field: createdAt, direction: desc }], filter: { channelIds: $c } }) { edges { node { id status assets { id } } } } }', { o: j.org, c: [j.ch] })).posts.edges;
  return e.find(x => x.node.status !== 'draft' && x.node.assets.some(a => a.id === assetId))?.node.id;
}
export async function postStates(env, ids) {   // все публикации одним запросом: число запросов на бесплатном тарифе ограничено
  const d = await gql(env, `query { ${ids.map((id, i) => `p${i}: post(input: { id: ${JSON.stringify(id)} }) { id status externalLink error { message } }`).join(' ')} }`);
  return Object.fromEntries(Object.values(d).filter(Boolean).map(p => [p.id, p]));
}
export const deletePost = (env, id) => gql(env, 'mutation($i: DeletePostInput!) { deletePost(input: $i) { __typename ... on MutationError { message } } }', { i: { id } });
