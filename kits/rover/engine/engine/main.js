import { W, H } from './lib.js';
import { buildFilm } from './film.js';

const cv = document.getElementById('gl');
const ctx = cv.getContext('2d');
const FONTS = ['700 40px Montserrat', '800 40px Montserrat', '600 40px Montserrat', '400 40px Inter', '700 40px Inter', '400 40px Cinzel', '700 40px Cinzel', '900 40px Cinzel',
  '700 40px "Playfair Display"', '900 40px "Playfair Display"', 'italic 400 40px "Playfair Display"', '700 40px "Libre Baskerville"', 'italic 400 40px "Libre Baskerville"', '700 40px Caveat'];
try {
  for (const f of FONTS) await document.fonts.load(f);
  await document.fonts.ready;
  // guide §6 trap: document.fonts.check() lies without @font-face; verify each FontFace really loaded
  const bad = [...document.fonts].filter(f => f.status !== 'loaded').map(f => f.family + ' ' + f.weight + ' ' + f.style);
  if (bad.length) console.warn('fonts not loaded: ' + bad.join(', '));
  window.fontStatus = [...document.fonts].map(f => f.family + ' ' + f.weight + ' ' + f.style + ' ' + f.status);
  const tl = await (await fetch('../audio/timeline.json')).json();
  const film = await buildFilm(tl);
  window.filmInfo = film.info;
  window.__renderFrame = f => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); film.render(ctx, f); ctx.restore(); };
  // preview: index.html?f=120 renders that frame; ?play plays in real time
  const q = new URLSearchParams(location.search);
  if (q.has('play')) { const t0 = performance.now(); const loop = () => { window.__renderFrame(Math.floor((performance.now() - t0) / 1000 * 24) % film.info.frames); requestAnimationFrame(loop); }; loop(); }
  else window.__renderFrame(+(q.get('f') || 0));
  window.engineReady = true;
} catch (e) { window.engineError = String(e.stack || e); console.error(e); }
