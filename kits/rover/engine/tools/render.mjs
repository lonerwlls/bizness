// Deterministic frame-stepped render.
//   node tools/render.mjs video out/picture.mp4 [from] [to]
//   node tools/render.mjs stills out/stills/f_ 30,90,150   (or a-b/step)
//   node tools/render.mjs info out/info.json
import puppeteer from 'puppeteer-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { serve } from './serve.mjs';

const [mode, out, a3, a4] = process.argv.slice(2);
const PORT = 8800 + Math.floor(Date.now() % 400);
const srv = await serve(PORT);
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new',
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--window-size=1940,1100'], protocolTimeout: 1200000 });
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
page.on('console', m => { if (['error', 'warning'].includes(m.type())) console.log('[page]', m.type(), m.text().slice(0, 400)); });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.goto(`http://localhost:${PORT}/engine/index.html`);
await page.waitForFunction('window.engineReady || window.engineError', { timeout: 600000 });
const err = await page.evaluate('window.engineError');
if (err) { console.log('ENGINE ERROR', err); await browser.close(); srv.close(); process.exit(1); }
const info = await page.evaluate('window.filmInfo');
fs.mkdirSync(path.dirname(out), { recursive: true });
const grab = (f, q) => page.evaluate((f, q) => { window.__renderFrame(f); return document.getElementById('gl').toDataURL('image/jpeg', q); }, f, q);

if (mode === 'info') {
  fs.writeFileSync(out, JSON.stringify(info, null, 1));
  console.log('frames', info.frames);
} else if (mode === 'stills') {
  let frames;
  if (a3.includes('-')) { const [r, st] = a3.split('/'); const [a, b] = r.split('-').map(Number); frames = []; for (let f = a; f <= b; f += +(st || 1)) frames.push(f); }
  else frames = a3.split(',').map(Number);
  for (const f of frames) {
    const url = await grab(f, 0.92);
    fs.writeFileSync(`${out}${String(f).padStart(4, '0')}.jpg`, Buffer.from(url.split(',')[1], 'base64'));
  }
  console.log('stills', frames.length);
} else {
  const from = a3 ? +a3 : 0, to = a4 ? +a4 : info.frames - 1;
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '24', '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', '24', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = from; f <= to; f++) {
    const url = await grab(f, 0.97);
    const buf = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 60 === 0) console.log(`frame ${f}/${to}  ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  fs.writeFileSync(path.join(path.dirname(out), 'info.json'), JSON.stringify(info, null, 1));
  console.log('done', out, ((Date.now() - t0) / 1000).toFixed(0), 's');
}
await browser.close(); srv.close();
