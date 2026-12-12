import { W, H } from '../../kits/rover/engine/engine/lib.js';
import { buildFilm } from './film.js';
const cv = document.getElementById('gl');
const ctx = cv.getContext('2d');
const FONTS = ['700 40px Montserrat', '900 40px Montserrat', '400 40px Inter', '700 40px Inter', '700 40px Caveat',
  '700 40px "Playfair Display"', '900 40px "Playfair Display"', '400 40px "PT Serif"', '700 40px "PT Serif"', 'italic 400 40px "PT Serif"'];
try {
  for (const f of FONTS) { await document.fonts.load(f, 'Aa Жж 12'); }
  await document.fonts.ready;
  window.fontStatus = [...document.fonts].map(f => f.family + ' ' + f.weight + ' ' + f.style + ' ' + f.status);
  const film = await buildFilm();
  window.filmInfo = film.info;
  window.__renderFrame = f => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); film.render(ctx, f); ctx.restore(); };
  const q = new URLSearchParams(location.search);
  window.__renderFrame(+(q.get('f') || 0));
  window.engineReady = true;
} catch (e) { window.engineError = String(e.stack || e); console.error(e); }
