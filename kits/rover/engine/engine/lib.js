// Shared primitives for the rover-explains engine (guide §8 + helpers). Pure Canvas 2D, deterministic.
export const FPS = 24, W = 1920, H = 1080;
export const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const mulberry32 = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// Dual cadence: camera/FX on 1s (24 fps), puppet poses on 2s (12 fps)
export const getDualClock = (frame) => ({ smoothF: frame, tSec: frame / FPS, poseF: Math.floor(frame / 2) * 2, poseIdx: Math.floor(frame / 2) });
export const pose = (f) => Math.floor(f / 2) * 2; // quantise a local frame for character acting

// Easing
export const easeOutCubic = (t) => 1 - (1 - clamp01(t)) ** 3;
export const easeInOutQuad = (t) => { const u = clamp01(t); return u < 0.5 ? 2 * u * u : 1 - ((-2 * u + 2) ** 2) / 2; };
export const easeInOutSine = (t) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(t));
export const easeOutExpo = (t, k = 3.72) => { const u = clamp01(t); return u <= 0 ? 0 : u >= 1 ? 1 : (1 - Math.exp(-k * u)) / (1 - Math.exp(-k)); };
export const easeOutBack = (t, s = 1.70158) => { const u = clamp01(t) - 1; return t <= 0 ? 0 : t >= 1 ? 1 : 1 + (s + 1) * u ** 3 + s * u ** 2; };
// Red-circle / UI pop, measured (part4 rule 6): f0..4 = 1.257*smoothstep((f+1)/5), then 1.200, 1.057, 1.000. Visible from f0.
export function popOvershootScale(f, peak = 1.257) {
  if (f < 0) return 0;
  if (f <= 4) { const u = (f + 1) / 5; return peak * u * u * (3 - 2 * u); }
  if (f >= 7) return 1;
  const k = (peak - 1) / 0.257; return 1 + [0.200, 0.057][f - 5] * k;
}
// Pull-back dolly (part4 rule 1): D(f) = 1 + 0.2272 f - 0.00128 f^2; layer scale = k/(k + D - 1); k=1 hero, 1.2-1.3 near BG, ~32 sky.
export const dollyD = (f) => 1 + 0.2272 * f - 0.00128 * f * f;
export const dollyScale = (f, k = 1) => k / (k + dollyD(Math.max(0, f)) - 1);

// Blink (4f closed + 1f reopen) & 15f symmetric dip-to-white
export function getBlinkState(frame, starts) {
  for (const b of starts) { const d = frame - b; if (d >= 0 && d < 4) return 'closed'; if (d === 4) return 'reopen'; }
  return 'open';
}
// Dip-to-white (part4 rule 5): alpha = cos(pi/2 * |f-7|/8) for f = 0..14; HARD CUT on the apex frame f7.
export function whiteFlashAlpha(localF) {
  if (localF < 0 || localF > 14) return 0;
  return Math.cos(Math.PI / 2 * Math.abs(localF - 7) / 8);
}

// Camera + parallax + shake
export function getCamera(tSec, durSec, { z0 = 1, z1 = 1.04, x0 = 0, x1 = 0, y0 = 0, y1 = 0, ease = (u) => u } = {}) {
  const e = ease(clamp01(durSec > 0 ? tSec / durSec : 0));
  return { scale: z0 + (z1 - z0) * e, tx: x0 + (x1 - x0) * e, ty: y0 + (y1 - y0) * e };
}
// Apply camera to ctx for a layer at parallax depth (0 = sky, 1 = hero, >1 = foreground). Call inside save/restore.
export function applyLayerParallax(ctx, cam, depth = 1.0, shake = { dx: 0, dy: 0 }) {
  const s = Math.max(0.01, cam.scale) ** depth;
  ctx.translate(W * 0.5 + (cam.tx + shake.dx) * depth, H * 0.5 + (cam.ty + shake.dy) * depth);
  ctx.scale(s, s); ctx.translate(-W * 0.5, -H * 0.5);
}
export function getShakeOffset(frame, start, { amp = 10, hz = 8, decay = 5.5, seed = 1337 } = {}) {
  const df = frame - start; if (df < 0) return { dx: 0, dy: 0 };
  const dt = df / FPS, env = Math.exp(-decay * dt); if (env < 0.01) return { dx: 0, dy: 0 };
  const r = mulberry32((seed ^ Math.imul(df + 1, 2654435761)) >>> 0);
  return { dx: amp * env * Math.sin(2 * Math.PI * hz * dt + r() * 0.4), dy: amp * env * Math.cos(2 * Math.PI * hz * 1.13 * dt + r() * 0.4) };
}
export const OVERSCAN = 64; // draw every moving layer at least this far past the frame edge

// Lowercase callout arrow, measured (part1 rules): tapered quadratic, thickest at the bend, flat-cut tail,
// straight-based triangle head (length 0.9x, base 0.62x). x = callout x-height in px (59-91 typical).
// p0 tail (≈0.42x below baseline), p1 bend control, p2 tip (just short of the face).
export function drawCalloutArrow(ctx, p0, p1, p2, { color = '#F2EDE6', x = 72, wTail = 0.13, wBend = 0.25, wHead = 0.17, headLen = 0.9, headBase = 0.62 } = {}) {
  const head = headLen * x, ang = Math.atan2(p2.y - p1.y, p2.x - p1.x);
  const bp = { x: p2.x - Math.cos(ang) * head * 0.92, y: p2.y - Math.sin(ang) * head * 0.92 };
  const L = [], R = [], N = 24;
  for (let i = 0; i <= N; i++) {
    const t = i / N, m = 1 - t;
    const wt = t < 0.5 ? wTail + (wBend - wTail) * Math.sin(Math.PI * t) : wHead + (wBend - wHead) * Math.sin(Math.PI * t);
    const r = 0.5 * wt * x;
    const px = m * m * p0.x + 2 * m * t * p1.x + t * t * bp.x, py = m * m * p0.y + 2 * m * t * p1.y + t * t * bp.y;
    const tx = 2 * m * (p1.x - p0.x) + 2 * t * (bp.x - p1.x), ty = 2 * m * (p1.y - p0.y) + 2 * t * (bp.y - p1.y);
    const len = Math.hypot(tx, ty) || 1, nx = -ty / len, ny = tx / len;
    L.push([px + nx * r, py + ny * r]); R.push([px - nx * r, py - ny * r]);
  }
  ctx.save(); ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < L.length; i++) ctx.lineTo(L[i][0], L[i][1]);
  for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
  ctx.closePath(); ctx.fill();
  const hb = headBase * x * 0.5, bx = p2.x - Math.cos(ang) * head, by = p2.y - Math.sin(ang) * head, nx = -Math.sin(ang), ny = Math.cos(ang);
  ctx.beginPath(); ctx.moveTo(p2.x, p2.y); ctx.lineTo(bx + nx * hb, by + ny * hb); ctx.lineTo(bx - nx * hb, by - ny * hb); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// Vignette, calibrated to the measured refs (same-surface edge/centre): space/cutaways 'none';
// daylight exteriors/documents 'bright' (corners ~0.94); interiors & close-ups 'standard' (~0.86); night/bunker 'dramatic' (~0.80).
export function drawVignette(ctx, mode = 'standard') {
  if (!mode || mode === 'none') return;
  const hd = Math.hypot(W * 0.5, H * 0.5);
  const c = mode === 'dramatic' ? { r0: 0.40 * hd, r1: 1.0 * hd, a: 0.22 } : mode === 'bright' ? { r0: 0.55 * hd, r1: 1.05 * hd, a: 0.07 } : { r0: 0.48 * hd, r1: 1.02 * hd, a: 0.15 };
  const g = ctx.createRadialGradient(W * 0.5, H * 0.5, c.r0, W * 0.5, H * 0.5, c.r1);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, `rgba(0,0,0,${(c.a * 0.35).toFixed(4)})`); g.addColorStop(1, `rgba(0,0,0,${c.a.toFixed(4)})`);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}

// ---------- helpers ----------
export function hex2rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
export function rgb2hex([r, g, b]) { return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
export const mix = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((v, i) => v + (B[i] - v) * t)); };
export const shade = (c, k) => mix(c, k < 0 ? '#000000' : '#ffffff', Math.abs(k)); // k in -1..1
export const rgba = (c, a) => { const [r, g, b] = hex2rgb(c); return `rgba(${r},${g},${b},${a})`; };

export function poly(ctx, pts, fill) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } }
export function rrect(ctx, x, y, w, h, r, fill) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } }
export function ellipse(ctx, x, y, rx, ry, fill, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } }
export function circle(ctx, x, y, r, fill) { ellipse(ctx, x, y, r, r, fill); }

// Soft floor contact shadow (lineless grounding)
export function contactShadow(ctx, x, y, rx, ry, a = 0.26) {
  ctx.save(); const g = ctx.createRadialGradient(x, y, 0, x, y, rx);
  g.addColorStop(0, `rgba(20,18,15,${a})`); g.addColorStop(0.7, `rgba(20,18,15,${a * 0.8})`); g.addColorStop(1, 'rgba(20,18,15,0)');
  ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.translate(-x, -y); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rx, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}

// Offscreen plate cache: build once, reuse every frame (big perf win). draw(ctx2, w, h)
const _plates = new Map();
export function plate(key, w, h, draw, { blur = 0 } = {}) {
  if (_plates.has(key)) return _plates.get(key);
  let c = new OffscreenCanvas(w, h); const x = c.getContext('2d'); draw(x, w, h);
  if (blur > 0) { const b = new OffscreenCanvas(w, h), bx = b.getContext('2d'); bx.filter = `blur(${blur}px)`; bx.drawImage(c, 0, 0); c = b; }
  _plates.set(key, c); return c;
}
// Draw a full-frame layer into an overscanned plate: draw(ctx2) receives a ctx whose origin is the frame's (0,0)
export function framePlate(key, draw, { pad = OVERSCAN, blur = 0 } = {}) {
  return plate(key, W + pad * 2, H + pad * 2, (x) => { x.translate(pad, pad); draw(x); }, { blur });
}
export function drawFramePlate(ctx, p, pad = OVERSCAN) { ctx.drawImage(p, -pad, -pad); }

// Seeded ambient dust motes / embers / snow at 24 fps. Draw in screen space after the scene.
export function drawMotes(ctx, f, { seed = 7, n = 26, color = '#FFF4DC', alpha = 0.55, rMin = 1.5, rMax = 3.5, vx = 6, vy = -10, region = [0, 0, W, H], twinkle = true } = {}) {
  const r = mulberry32(seed); const [rx, ry, rw, rh] = region; const t = f / FPS;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const x0 = r() * rw, y0 = r() * rh, rad = rMin + r() * (rMax - rMin), ph = r() * 6.28, sp = 0.6 + r() * 0.8;
    const x = rx + ((x0 + vx * sp * t + Math.sin(t * 0.9 + ph) * 12) % rw + rw) % rw;
    const y = ry + ((y0 + vy * sp * t) % rh + rh) % rh;
    const a = alpha * (twinkle ? 0.55 + 0.45 * Math.sin(t * 2.1 + ph) : 1);
    ctx.globalAlpha = Math.max(0, a); circle(ctx, x, y, rad, color);
  }
  ctx.restore();
}

// Bare text helper (callouts: lowercase, no box/outline/shadow)
export function text(ctx, s, x, y, { font = '700 96px Montserrat', color = '#F2EDE6', align = 'left', baseline = 'alphabetic', tracking = 0 } = {}) {
  ctx.save(); ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = baseline;
  if (tracking) ctx.letterSpacing = tracking + 'px';
  ctx.fillText(s, x, y); ctx.restore();
}
