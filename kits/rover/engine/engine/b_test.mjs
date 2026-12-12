// node engine/b_test.mjs <out.jpg> <query>   e.g. node engine/b_test.mjs out/b/crowd.jpg "m=crowd&lf=0"
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { serve } from '../tools/serve.mjs';
const [out, qs] = process.argv.slice(2);
const PORT = 9300 + Math.floor(Date.now() % 300);
const srv = await serve(PORT);
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--window-size=1940,1100'] });
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080 });
page.on('console', m => { if (['error', 'warning'].includes(m.type())) console.log('[page]', m.text().slice(0, 400)); });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.goto(`http://localhost:${PORT}/engine/b_test.html?${qs || ''}`);
await page.waitForFunction('window.done', { timeout: 30000 }).catch(e => console.log('timeout'));
const url = await page.evaluate(() => document.getElementById('gl').toDataURL('image/jpeg', 0.92));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
await browser.close(); srv.close(); console.log('ok', out);
