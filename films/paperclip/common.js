// Shared helpers for the paperclip film.
import { W, H, FPS, applyLayerParallax, popOvershootScale, circle, ellipse, poly, rrect, shade, mix, rgba, mulberry32, clamp01 } from '../../kits/rover/engine/engine/lib.js';
import { drawPerson } from '../../kits/rover/engine/engine/b_char.js';

export const cam = (ctx, z = 1, tx = 0, ty = 0, depth = 1) => applyLayerParallax(ctx, { scale: z, tx, ty }, depth);

// Kyle: short brown hair, light-blue shirt over a navy tee look, jeans.
export const KYLE = { seed: 2005, skin: '#E6BA96', hair: '#5A3A26', hairStyle: 'short', iris: '#5E86AE', outfit: 'jacket', top: '#3E6E96', shirtC: '#E8E0D0',
  bottom: '#4A5A6E', shoes: '#3A2622', hat: 'none', moustache: false, beard: false, bag: false, collar: true, tie: null, vest: false, pocket: false };
export const drawKyle = (ctx, x, footY, h, o = {}) => drawPerson(ctx, x, footY, h, { ...KYLE, ...o });

// prop held in the right (screen-right) hand, drawn in pixel units at the wrist
export const inHand = (fn, side = 1) => (ctx, arms, L, o) => {
  const [wx, wy] = arms[side === 1 ? 1 : 0].pts[2];
  ctx.save(); ctx.translate(wx, wy); ctx.scale(o.px, o.px); fn(ctx); ctx.restore();
};

// blink helper: blink at given local frames
export function blinkAt(lf, starts) {
  for (const b of starts) { const d = lf - b; if (d >= 0 && d < 2) return 'closed1'; if (d >= 2 && d < 4) return 'closed2'; if (d === 4) return 'blank'; }
  return 'open';
}

// pop scale (0 before cue)
export const pop = (lf, cue, peak = 1.2) => (cue == null ? 1 : popOvershootScale(lf - cue, peak));

// white puff burst at swap (24 fps, 8 frames)
export function puff(ctx, x, y, r, d) {
  if (d < 0 || d > 9) return;
  const t = d / 9, rr = mulberry32(7);
  ctx.save(); ctx.globalAlpha = 1 - t;
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + rr(), dist = r * (0.3 + t * 0.9); circle(ctx, x + Math.cos(a) * dist, y + Math.sin(a) * dist * 0.8, r * (0.32 - t * 0.2) * (0.7 + rr() * 0.6), '#FFFFFF'); }
  ctx.restore();
}

// callout: lowercase Inter Bold + tapered arrow (kit style)
import { drawCalloutArrow } from '../../kits/rover/engine/engine/lib.js';
export function callout(ctx, word, tx, by, tip, { xh = 64, color = '#F2EDE6', bend = 1.3 } = {}) {
  const fs = Math.round(xh / 0.546);
  ctx.save(); ctx.font = `700 ${fs}px Inter`; ctx.letterSpacing = (-0.015 * fs).toFixed(2) + 'px';
  ctx.fillStyle = color; ctx.textBaseline = 'alphabetic'; ctx.fillText(word, tx, by);
  const tw = ctx.measureText(word).width; ctx.restore();
  if (tip) {
    const ax = tx + tw * 0.8, ay = by + 0.42 * xh;
    drawCalloutArrow(ctx, { x: ax, y: ay }, { x: ax, y: tip.y }, tip, { x: xh, color });
  }
}

// map pin (red teardrop) dropping in. d = frames since drop
export function mapPin(ctx, x, y, s, d) {
  if (d < 0) return;
  const k = popOvershootScale(d, 1.25), drop = Math.max(0, 1 - d / 5) * 60;
  ctx.save(); ctx.translate(x, y - drop); ctx.scale(k * s, k * s);
  ellipse(ctx, 0, 0, 9, 3.5, 'rgba(10,10,30,0.35)');
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-10, -16, -16, -24, -16, -34); ctx.arc(0, -34, 16, Math.PI, 0); ctx.bezierCurveTo(16, -24, 10, -16, 0, 0); ctx.fillStyle = '#E8382E'; ctx.fill();
  circle(ctx, 0, -34, 6.5, '#FFFFFF'); circle(ctx, -5, -40, 3, 'rgba(255,255,255,0.5)');
  ctx.restore();
}

// dotted travel arc between two screen points, drawn up to progress p
export function travelArc(ctx, a, b, p, { lift = 0.35, color = '#FFFFFF', dot = 6, gap = 20 } = {}) {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - Math.hypot(b[0] - a[0], b[1] - a[1]) * lift;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.2, n = Math.max(2, Math.floor(L / gap));
  ctx.save();
  for (let i = 0; i <= n * clamp01(p); i++) { const t = i / n, u = 1 - t; const x = u * u * a[0] + 2 * u * t * mx + t * t * b[0], y = u * u * a[1] + 2 * u * t * my + t * t * b[1]; circle(ctx, x, y, dot, color); }
  ctx.restore();
  const t = clamp01(p), u = 1 - t; return [u * u * a[0] + 2 * u * t * mx + t * t * b[0], u * u * a[1] + 2 * u * t * my + t * t * b[1]];
}

// simple apartment interior plate (Montreal flat)
export function apartment(c, { dusk = false } = {}) {
  const wall = dusk ? '#C9A88E' : '#E2CDB2';
  c.fillStyle = wall; c.fillRect(-64, -64, W + 128, H + 128);
  c.fillStyle = shade(wall, -0.06); for (let x = -64; x < W + 64; x += 120) c.fillRect(x, -64, 60, 860);
  // window with city
  const wx = 1180, wy = 150, ww = 560, wh = 470;
  c.fillStyle = '#F2EDE6'; c.fillRect(wx - 24, wy - 24, ww + 48, wh + 48);
  const g = c.createLinearGradient(0, wy, 0, wy + wh); if (dusk) { g.addColorStop(0, '#6E5E9E'); g.addColorStop(1, '#F2A27A'); } else { g.addColorStop(0, '#8FBCE8'); g.addColorStop(1, '#D6EAF6'); }
  c.fillStyle = g; c.fillRect(wx, wy, ww, wh);
  c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip();
  const r = mulberry32(9); let x = wx - 20;
  while (x < wx + ww) { const w = 50 + r() * 80, h = 120 + r() * 230; c.fillStyle = dusk ? '#4A4468' : '#9AA8C2'; c.fillRect(x, wy + wh - h, w - 5, h);
    c.fillStyle = dusk ? '#F7D27A' : '#C7D2E4'; for (let yy = wy + wh - h + 16; yy < wy + wh - 10; yy += 30) for (let xx = x + 8; xx < x + w - 14; xx += 20) if (r() < 0.55) c.fillRect(xx, yy, 8, 12);
    x += w; }
  c.restore();
  c.fillStyle = '#F2EDE6'; c.fillRect(wx + ww / 2 - 8, wy, 16, wh); c.fillRect(wx, wy + wh / 2 - 8, ww, 16);
  c.fillStyle = '#E2DBD0'; c.fillRect(wx - 44, wy + wh + 20, ww + 88, 22);
  // floor
  c.fillStyle = '#9A6E4C'; c.fillRect(-64, 800, W + 128, 400); c.fillStyle = '#86603F'; for (let x = -64; x < W + 64; x += 180) c.fillRect(x, 800, 5, 400);
  c.fillStyle = '#6E4A32'; c.fillRect(-64, 790, W + 128, 14);
  // poster + shelf
  rrect(c, 260, 220, 260, 340, 6, '#3E6E96'); rrect(c, 280, 240, 220, 300, 4, '#F2C22E'); circle(c, 390, 360, 70, '#E23A2E');
  c.fillStyle = '#7A5038'; c.fillRect(640, 430, 300, 16); rrect(c, 660, 360, 40, 70, 3, '#8E3A3A'); rrect(c, 706, 370, 32, 60, 3, '#3E7A4E'); rrect(c, 744, 350, 36, 80, 3, '#C9A45A');
  // cardboard boxes (just moved in / renting)
  rrect(c, 80, 640, 260, 170, 6, '#C99A62'); c.fillStyle = '#B5864F'; c.fillRect(80, 640, 260, 30); c.fillStyle = '#E6D2A8'; c.fillRect(196, 640, 28, 170);
  rrect(c, 120, 520, 190, 130, 6, '#D4A86E'); c.fillStyle = '#E6D2A8'; c.fillRect(200, 520, 26, 130);
}

// warm brown study wall (documents backdrop)
export function studyWall(c) {
  c.fillStyle = '#5A4034'; c.fillRect(-64, -64, W + 128, H + 128);
  for (let y = -64; y < H + 64; y += 64) for (let x = -64 + ((y / 64) % 2 ? 0 : 20); x < W + 64; x += 40) poly(c, [[x, y], [x + 15, y + 30], [x, y + 60], [x - 15, y + 30]], '#614538');
}

export { W, H, FPS };

// ---- ambient life ----
import { flatCloud } from './props.js';
// slow drifting clouds (screen-wide, wraps). y0..y1 band
export function driftClouds(ctx, lf, { seed = 3, n = 4, y0 = 90, y1 = 300, speed = 14, col = '#FFFFFF', s0 = 0.6, s1 = 1.2 } = {}) {
  const r = mulberry32(seed), t = lf / FPS;
  for (let i = 0; i < n; i++) { const x0 = r() * (W + 600), y = y0 + r() * (y1 - y0), s = s0 + r() * (s1 - s0), sp = speed * (0.6 + r() * 0.8);
    const x = ((x0 + sp * t) % (W + 600)) - 300; flatCloud(ctx, x, y, s, col); }
}
// a few birds flapping across (24 fps wings on 2s)
export function birds(ctx, lf, { seed = 5, n = 3, y = 220, speed = 90, col = '#3A3A48', dir = 1 } = {}) {
  const r = mulberry32(seed), t = lf / FPS, flap = Math.floor(lf / 3) % 2;
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let i = 0; i < n; i++) { const x0 = r() * W, yy = y + r() * 80 + Math.sin(t * 2 + i) * 6, s = 0.7 + r() * 0.5;
    let x = ((x0 + dir * speed * t) % (W + 200) + W + 200) % (W + 200) - 100;
    ctx.beginPath(); ctx.moveTo(x - 16 * s, yy - (flap ? 8 : -4) * s); ctx.quadraticCurveTo(x - 6 * s, yy - 2 * s, x, yy); ctx.quadraticCurveTo(x + 6 * s, yy - 2 * s, x + 16 * s, yy - (flap ? 8 : -4) * s); ctx.stroke(); }
  ctx.restore();
}
// Canadian flag on a pole, waving. origin = pole base
export function canadaFlag(ctx, x, y, h, lf) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#C9CDD4'; ctx.fillRect(-5, -h, 10, h); circle(ctx, 0, -h, 9, '#E8C25A');
  const fw = h * 0.42, fh = fw * 0.5, N = 24, t = lf / FPS;
  for (let i = 0; i < N; i++) {
    const u = i / N, x0 = 5 + u * fw, wv = Math.sin(u * 6 - t * 6) * 10 * u, wv2 = Math.sin((u + 1 / N) * 6 - t * 6) * 10 * (u + 1 / N);
    const col = u < 0.25 || u >= 0.75 ? '#D52B1E' : '#F7F4EE';
    const shadeK = 0.92 + 0.08 * Math.cos(u * 6 - t * 6);
    ctx.fillStyle = shade(col, shadeK - 1);
    ctx.beginPath(); ctx.moveTo(x0, -h + 6 + wv); ctx.lineTo(x0 + fw / N + 1, -h + 6 + wv2); ctx.lineTo(x0 + fw / N + 1, -h + 6 + fh + wv2); ctx.lineTo(x0, -h + 6 + fh + wv); ctx.closePath(); ctx.fill();
  }
  // maple leaf (simplified) in the middle band
  const cx = 5 + fw * 0.5, cy = -h + 6 + fh * 0.5 + Math.sin(0.5 * 6 - t * 6) * 5, k = fh * 0.017;
  ctx.fillStyle = '#D52B1E'; ctx.beginPath();
  const L = [[0, -20], [4, -12], [9, -14], [7, -4], [15, -8], [13, -2], [18, 0], [10, 6], [11, 10], [2, 8], [2, 18], [-2, 18], [-2, 8], [-11, 10], [-10, 6], [-18, 0], [-13, -2], [-15, -8], [-7, -4], [-9, -14], [-4, -12]];
  L.forEach(([a, b], i) => (i ? ctx.lineTo(cx + a * k, cy + b * k) : ctx.moveTo(cx + a * k, cy + b * k))); ctx.closePath(); ctx.fill();
  ctx.restore();
}
