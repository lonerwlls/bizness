// node films/paperclip/render.mjs video out/paperclip/picture.mp4 [from] [to]
// node films/paperclip/render.mjs stills out/paperclip/st/f_ 10,200,300   (or a-b/step)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.woff2': 'font/woff2' };
const srv = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(res);
});
const PORT = 8800 + Math.floor(Math.random() * 900);
await new Promise(r => srv.listen(PORT, r));
const [mode, out, a3, a4] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--disable-web-security'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
page.on('console', m => { if (['error', 'warning'].includes(m.type())) console.log('[page]', m.text().slice(0, 400)); });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.goto(`http://localhost:${PORT}/films/paperclip/index.html`);
await page.waitForFunction('window.engineReady || window.engineError', null, { timeout: 600000 });
const err = await page.evaluate('window.engineError');
if (err) { console.log('ENGINE ERROR', err); process.exit(1); }
const info = await page.evaluate('window.filmInfo');
if (info.errors.length) console.log('MODULE ERRORS', info.errors);
fs.mkdirSync(path.dirname(out), { recursive: true });
const grab = (f, q) => page.evaluate(([f, q]) => { window.__renderFrame(f); return document.getElementById('gl').toDataURL('image/jpeg', q); }, [f, q]);
if (mode === 'stills') {
  let frames;
  if (a3.includes('-')) { const [r, st] = a3.split('/'); const [a, b] = r.split('-').map(Number); frames = []; for (let f = a; f <= b; f += +(st || 1)) frames.push(f); }
  else frames = a3.split(',').map(Number);
  for (const f of frames) fs.writeFileSync(`${out}${String(f).padStart(4, '0')}.jpg`, Buffer.from((await grab(f, 0.9)).split(',')[1], 'base64'));
  console.log('stills', frames.length);
} else {
  const from = a3 ? +a3 : 0, to = a4 ? +a4 : info.frames - 1;
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '24', '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', '24', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = from; f <= to; f++) {
    const url = await grab(f, 0.95);
    if (!ff.stdin.write(Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 120 === 0) console.log(`frame ${f}/${to}  ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  console.log('done', out, ((Date.now() - t0) / 1000).toFixed(0), 's');
}
await browser.close(); srv.close();
