// Builder C shared helpers: document macros (wallpaper, wood, parchment, gold borders, seals, stamp, red ellipse, checkmark, glints).
import { W, H, OVERSCAN, plate, mulberry32, clamp01, mix, shade, rgba, poly, rrect, ellipse, circle } from './lib.js';

export const P = OVERSCAN;
// Supersampled full-frame plate (keeps text crisp under a slow push-in). draw(x) gets frame-space coords.
export function superPlate(key, draw, k = 1.25, pad = P + 16) {
  const c = plate(key, Math.ceil((W + pad * 2) * k), Math.ceil((H + pad * 2) * k), (x) => { x.scale(k, k); x.translate(pad, pad); draw(x); });
  return { c, k, pad };
}
export function drawSuper(ctx, sp) {
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.scale(1 / sp.k, 1 / sp.k); ctx.drawImage(sp.c, -sp.pad * sp.k, -sp.pad * sp.k); ctx.restore();
}
// camera: scale s about frame centre + translation (tx, ty)
export function applyCam(ctx, s, tx = 0, ty = 0) {
  ctx.translate(W / 2 + tx, H / 2 + ty); ctx.scale(s, s); ctx.translate(-W / 2, -H / 2);
}

// ---------- set dressing ----------
// Wall with lighter diamond wallpaper (+6 % luma), optional warm back-glow
export function wallpaper(x, x0, y0, w, h, { base = '#533D32', step = [170, 150], dw = 22, dh = 44, seed = 3 } = {}) {
  x.fillStyle = base; x.fillRect(x0, y0, w, h);
  const lite = shade(base, 0.07);
  x.fillStyle = lite;
  let row = 0;
  for (let y = y0 - dh; y < y0 + h + dh; y += step[1], row++) {
    for (let xx = x0 - step[0] + (row % 2) * step[0] / 2; xx < x0 + w + step[0]; xx += step[0]) {
      poly(x, [[xx, y - dh / 2], [xx + dw / 2, y], [xx, y + dh / 2], [xx - dw / 2, y]], lite);
    }
  }
}
export function glow(x, cx, cy, r, color, a) {
  const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, rgba(color, a)); g.addColorStop(0.55, rgba(color, a * 0.45)); g.addColorStop(1, rgba(color, 0));
  x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2);
}
// Wood board with vertical plank seams
export function woodBoard(x, bx, by, bw, bh, { base = '#865C3D', r = 26, planks = 6 } = {}) {
  rrect(x, bx, by, bw, bh, r, base);
  x.save(); x.beginPath(); x.roundRect(bx, by, bw, bh, r); x.clip();
  const g = x.createLinearGradient(bx, by, bx + bw, by + bh);
  g.addColorStop(0, rgba('#FFD9A0', 0.10)); g.addColorStop(0.5, rgba('#FFD9A0', 0.04)); g.addColorStop(1, rgba('#000000', 0.10));
  x.fillStyle = g; x.fillRect(bx, by, bw, bh);
  x.fillStyle = shade(base, -0.10);
  for (let i = 1; i < planks; i++) x.fillRect(bx + (bw * i) / planks - 1.5, by, 3, bh);
  // lower lip shade
  x.fillStyle = shade(base, -0.18); x.fillRect(bx, by + bh - 14, bw, 14);
  x.restore();
}
// Wainscot band: chair rail + panels
export function wainscot(x, y, h, { base = '#4A362C' } = {}) {
  x.fillStyle = base; x.fillRect(-P - 20, y, W + 2 * P + 40, h);
  x.fillStyle = shade(base, 0.12); x.fillRect(-P - 20, y, W + 2 * P + 40, 16);
  x.fillStyle = shade(base, -0.2); x.fillRect(-P - 20, y + 16, W + 2 * P + 40, 5);
  for (let px = -P; px < W + P; px += 300) {
    rrect(x, px + 30, y + 50, 240, h - 80, 6, shade(base, -0.06));
    x.fillStyle = shade(base, 0.05); x.fillRect(px + 30, y + h - 32, 240, 2);
  }
}
// Cuckoo/pendulum wall clock (flat-faceted)
export function wallClock(x, cx, cy, s = 1, hourA = -1.2, minA = 0.0) {
  x.save(); x.translate(cx, cy); x.scale(s, s);
  poly(x, [[-62, -40], [0, -105], [62, -40], [62, 120], [-62, 120]], '#6E4B33');
  poly(x, [[0, -105], [62, -40], [62, 120], [20, 120], [20, -40]], '#5C3E2A');
  circle(x, 0, 20, 52, '#E7B54B'); circle(x, 0, 20, 44, '#FBF3E3');
  x.fillStyle = '#3A302C';
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; x.save(); x.translate(Math.sin(a) * 36, 20 - Math.cos(a) * 36); x.rotate(a); x.fillRect(-2, -5, 4, 10); x.restore(); }
  x.strokeStyle = '#2C2422'; x.lineCap = 'round';
  x.lineWidth = 6; x.beginPath(); x.moveTo(0, 20); x.lineTo(Math.sin(hourA) * 22, 20 - Math.cos(hourA) * 22); x.stroke();
  x.lineWidth = 4; x.beginPath(); x.moveTo(0, 20); x.lineTo(Math.sin(minA) * 34, 20 - Math.cos(minA) * 34); x.stroke();
  circle(x, 0, 20, 5, '#2C2422');
  x.restore();
}
export function pendulum(x, cx, topY, len, ang, s = 1) {
  x.save(); x.translate(cx, topY); x.rotate(ang);
  x.fillStyle = '#D9A63E'; x.fillRect(-3 * s, 0, 6 * s, len);
  circle(x, 0, len, 19 * s, '#E6B548'); circle(x, -5 * s, len - 5 * s, 6 * s, '#F7D27A');
  x.restore();
}
// Framed picture: kind 'night' (moon + pines) | 'tower' (simple tower silhouette at dusk)
export function framedPicture(x, fx, fy, fw, fh, kind = 'night') {
  rrect(x, fx, fy, fw, fh, 4, '#B98A2E');
  poly(x, [[fx + fw, fy], [fx + fw, fy + fh], [fx, fy + fh], [fx + 14, fy + fh - 14], [fx + fw - 14, fy + fh - 14], [fx + fw - 14, fy + 14]], '#8A6125');
  const ix = fx + 18, iy = fy + 18, iw = fw - 36, ih = fh - 36;
  x.save(); x.beginPath(); x.rect(ix, iy, iw, ih); x.clip();
  if (kind === 'night') {
    x.fillStyle = '#23463E'; x.fillRect(ix, iy, iw, ih);
    circle(x, ix + iw * 0.3, iy + ih * 0.28, iw * 0.16, '#D9DCCF');
    for (let i = 0; i < 4; i++) { const px = ix + iw * (0.1 + i * 0.28), ph = ih * (0.3 + (i % 2) * 0.12); poly(x, [[px - iw * 0.2, iy + ih], [px, iy + ih - ph - ih * 0.35], [px + iw * 0.2, iy + ih]], i % 2 ? '#1A332D' : '#152B26'); }
  } else {
    const g = x.createLinearGradient(0, iy, 0, iy + ih); g.addColorStop(0, '#E9A86A'); g.addColorStop(1, '#F6D39A');
    x.fillStyle = g; x.fillRect(ix, iy, iw, ih);
    circle(x, ix + iw * 0.72, iy + ih * 0.62, iw * 0.12, '#FBE7B8');
    x.fillStyle = '#7C8A6A'; x.fillRect(ix, iy + ih * 0.84, iw, ih * 0.16);
    const cx = ix + iw * 0.45, by = iy + ih * 0.86, th = ih * 0.72;
    x.fillStyle = '#5A3E36';
    poly(x, [[cx - iw * 0.2, by], [cx - iw * 0.035, by - th * 0.45], [cx - iw * 0.012, by - th], [cx + iw * 0.012, by - th], [cx + iw * 0.035, by - th * 0.45], [cx + iw * 0.2, by]], '#5A3E36');
    x.fillStyle = '#E9A86A'; x.beginPath(); x.ellipse(cx, by, iw * 0.09, th * 0.16, 0, Math.PI, 0); x.fill();
    x.fillStyle = '#5A3E36'; x.fillRect(cx - iw * 0.13, by - th * 0.2, iw * 0.26, th * 0.035); x.fillRect(cx - iw * 0.06, by - th * 0.47, iw * 0.12, th * 0.03);
  }
  x.restore();
}
// Pinned note card with ink lines
export function noteCard(x, nx, ny, nw, nh, rot = 0, pin = '#F6B44B', seed = 5) {
  const r = mulberry32(seed);
  x.save(); x.translate(nx + nw / 2, ny + nh / 2); x.rotate(rot); x.translate(-nw / 2, -nh / 2);
  x.fillStyle = 'rgba(30,20,15,0.22)'; x.fillRect(6, 8, nw, nh);
  x.fillStyle = '#F7E9D2'; x.fillRect(0, 0, nw, nh);
  x.fillStyle = '#3C3E5A';
  for (let y = nh * 0.3; y < nh - 14; y += 22) x.fillRect(nw * 0.12, y, nw * (0.45 + r() * 0.38), 5);
  circle(x, nw * 0.5, 14, 9, pin);
  x.restore();
}
// Green banker's lamp head (upper-left intrusion) + soft cone
export function bankersLamp(x, cx, cy, s = 1, rot = 0.42) {
  x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(s, s);
  // short knuckle on top of the shade
  x.fillStyle = '#D9A63E'; x.fillRect(-8, -100, 16, 40);
  circle(x, 0, -100, 14, '#E8B64A');
  // shade: faceted dome
  poly(x, [[-210, 40], [-176, -24], [-118, -74], [118, -74], [176, -24], [210, 40]], '#5FA96F');
  poly(x, [[-176, -24], [-118, -74], [118, -74], [176, -24]], '#72BD82');
  poly(x, [[-150, -16], [-100, -58], [10, -58], [-30, -16]], '#8DD39B');
  x.fillStyle = '#F0B347'; x.fillRect(-212, 34, 424, 18);
  x.fillStyle = '#C98F2E'; x.fillRect(-212, 48, 424, 6);
  // bulb
  ellipse(x, 0, 62, 70, 32, '#FCE9BC');
  ellipse(x, -10, 56, 40, 16, '#FFF6DE');
  x.restore();
}
export function lampCone(x, ox, oy, ang, spread, len, a = 0.12, color = '#FCEBBD') {
  x.save(); x.translate(ox, oy); x.rotate(ang);
  const g = x.createLinearGradient(0, 0, len, 0);
  g.addColorStop(0, rgba(color, a * 1.4)); g.addColorStop(0.6, rgba(color, a * 0.6)); g.addColorStop(1, rgba(color, 0));
  x.fillStyle = g; x.filter = 'blur(30px)';
  x.beginPath(); x.moveTo(0, -40); x.lineTo(len, -Math.tan(spread) * len); x.lineTo(len, Math.tan(spread) * len); x.lineTo(0, 40); x.closePath(); x.fill();
  x.filter = 'none'; x.restore();
}
// Books stack + inkwell + quill (lower-right props)
export function booksQuill(x, bx, by, s = 1) {
  x.save(); x.translate(bx, by); x.scale(s, s);
  const books = [['#2E4A6E', '#3B5C86', 260, 54], ['#8E2F34', '#A53B40', 240, 48], ['#2E5E48', '#3B7459', 270, 52]];
  let y = 0;
  for (const [d, l, w, h] of books) { rrect(x, -w / 2, y - h, w, h, 6, d); x.fillStyle = l; x.fillRect(-w / 2, y - h, w, 10); x.fillStyle = '#E7B54B'; x.fillRect(w / 2 - 70, y - h + 18, 40, 6); x.fillRect(w / 2 - 70, y - h + 30, 40, 6); y -= h + 2; }
  // inkwell
  rrect(x, -190, -96, 92, 96, 10, '#1E2433'); rrect(x, -170, -120, 52, 26, 6, '#2A3145'); rrect(x, -176, -58, 64, 30, 3, '#E9E1CF');
  x.fillStyle = '#3B3F55'; x.fillRect(-168, -48, 48, 4); x.fillRect(-168, -40, 36, 4);
  // quill feather
  x.save(); x.translate(-144, -120); x.rotate(0.38);
  x.fillStyle = '#8E8A84'; x.fillRect(-2, -380, 4, 380);
  poly(x, [[0, -400], [26, -350], [40, -270], [34, -180], [14, -110], [0, -100]], '#F1EEE8');
  poly(x, [[0, -400], [-20, -340], [-26, -250], [-16, -160], [0, -100]], '#D8D3CC');
  x.fillStyle = 'rgba(150,140,130,0.5)'; for (let i = 0; i < 6; i++) x.fillRect(4, -360 + i * 40, 26 - Math.abs(i - 2) * 3, 3);
  x.restore();
  x.restore();
}
export function mug(x, mx, my, s = 1) {
  x.save(); x.translate(mx, my); x.scale(s, s);
  rrect(x, -50, -78, 100, 78, 8, '#A8343A'); x.fillStyle = '#C9454A'; x.fillRect(-50, -78, 100, 12);
  x.strokeStyle = '#8E2B31'; x.lineWidth = 12; x.beginPath(); x.arc(56, -40, 20, -1.3, 1.3); x.stroke();
  x.fillStyle = '#F1E4CB'; x.fillRect(-36, -50, 30, 22);
  x.restore();
}
// Steam wisps: 2 grey S-curves, animated at 24 fps
export function steam(ctx, sx, sy, lf, { h = 170, a = 0.45 } = {}) {
  ctx.save(); ctx.lineCap = 'round';
  for (let k = 0; k < 2; k++) {
    ctx.strokeStyle = `rgba(214,214,214,${a})`; ctx.lineWidth = 7 - k * 2;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const t = i / 24, y = sy - t * h, wob = Math.sin(t * 7 + lf * 0.22 + k * 2.2) * (10 + t * 16) * (k ? -1 : 1);
      if (i === 0) ctx.moveTo(sx + k * 14 + wob, y); else ctx.lineTo(sx + k * 14 + wob, y);
    }
    ctx.globalAlpha = 1; ctx.stroke();
  }
  ctx.restore();
}

// ---------- document pieces ----------
// Double gold border with diamonds between the rules + corner dots
export function goldBorder(x, bx, by, bw, bh, { outer = 8, inner = 3, gap = 27, pitch = 65, dot = 22, diamond = 11 } = {}) {
  x.strokeStyle = '#F9BC4F'; x.lineWidth = outer; x.strokeRect(bx, by, bw, bh);
  x.strokeStyle = '#F1BA68'; x.lineWidth = inner; x.strokeRect(bx + gap, by + gap, bw - 2 * gap, bh - 2 * gap);
  const m = gap / 2, dm = diamond / 2;
  const dia = (cx, cy) => poly(x, [[cx, cy - dm], [cx + dm, cy], [cx, cy + dm], [cx - dm, cy]], '#F5B945');
  const nx = Math.round((bw - 2 * m) / pitch), ny = Math.round((bh - 2 * m) / pitch);
  for (let i = 1; i < nx; i++) { const cx = bx + m + (bw - 2 * m) * i / nx; dia(cx, by + m); dia(cx, by + bh - m); }
  for (let i = 1; i < ny; i++) { const cy = by + m + (bh - 2 * m) * i / ny; dia(bx + m, cy); dia(bx + bw - m, cy); }
  for (const [cx, cy] of [[bx + gap + 34, by + gap + 34], [bx + bw - gap - 34, by + gap + 34], [bx + gap + 34, by + bh - gap - 34], [bx + bw - gap - 34, by + bh - gap - 34]]) circle(x, cx, cy, dot / 2, '#FBBB4F');
}
// Gold rosette seal with red ribbon tails
export function rosette(x, cx, cy, R, { ribbons = true, points = 12 } = {}) {
  if (ribbons) {
    const tail = (dx, ang, c1, c2) => {
      x.save(); x.translate(cx + dx * R * 0.35, cy + R * 0.3); x.rotate(ang);
      const w = R * 0.55, L = R * 2.3;
      poly(x, [[-w / 2, 0], [w / 2, 0], [w / 2, L], [0, L - w * 0.55], [-w / 2, L]], c1);
      poly(x, [[w * 0.05, 0], [w / 2, 0], [w / 2, L], [w * 0.05, L - w * 0.5]], c2);
      x.restore();
    };
    tail(-1, 0.32, '#9C2935', '#B32B36'); tail(1, -0.28, '#B32B36', '#9C2935');
  }
  x.beginPath();
  for (let i = 0; i < points * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / points, r = i % 2 ? R * 0.80 : R; const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r; i ? x.lineTo(px, py) : x.moveTo(px, py); }
  x.closePath(); x.fillStyle = '#E2B547'; x.lineJoin = 'round'; x.strokeStyle = '#E2B547'; x.lineWidth = R * 0.08; x.fill(); x.stroke();
  // lit facet half
  x.save(); x.clip(); x.fillStyle = 'rgba(255,236,160,0.22)'; x.fillRect(cx - R * 1.2, cy - R * 1.2, R * 1.2, R * 2.4); x.restore();
  circle(x, cx, cy, R * 0.64, '#C79233');
  x.strokeStyle = '#F3CF6A'; x.lineWidth = R * 0.07; x.beginPath(); x.arc(cx, cy, R * 0.50, 0, Math.PI * 2); x.stroke();
  circle(x, cx, cy, R * 0.40, '#D2A03C');
}
// Ink-line paragraph placeholder (body text). Returns bottom y.
export function inkLines(x, lx, ly, lw, n, { pitch = 30, th = 7, color = '#6E6268', seed = 9, lastFrac = 0.55 } = {}) {
  const r = mulberry32(seed); x.fillStyle = color;
  for (let i = 0; i < n; i++) {
    let px = lx; const end = lx + (i === n - 1 ? lw * lastFrac : lw * (0.9 + r() * 0.1));
    while (px < end - 20) { const w = Math.min(end - px, 30 + r() * 110); rrect(x, px, ly + i * pitch, w, th, th / 2, color); px += w + 12 + r() * 6; }
  }
  return ly + n * pitch;
}
// Fit-text helper: draw text at given font, compressing font size to maxW
export function fitText(x, s, cx, y, font, size, maxW, color, { align = 'center', tracking = 0 } = {}) {
  let sz = size;
  x.font = font.replace('{s}', sz); x.letterSpacing = tracking + 'px';
  while (x.measureText(s).width > maxW && sz > 8) { sz -= 1; x.font = font.replace('{s}', sz); }
  x.fillStyle = color; x.textAlign = align; x.textBaseline = 'alphabetic'; x.fillText(s, cx, y);
  x.letterSpacing = '0px';
  return sz;
}

// ---------- FX ----------
// Open red ellipse with an 18 px gap at 1-2 o'clock + 1 px ghost edges across the gap
export function redEllipse(ctx, cx, cy, rx, ry, s, { stroke = 14, color = '#F14E3E', tilt = -1.7 * Math.PI / 180, gapAng = -35 * Math.PI / 180, gapPx = 18 } = {}) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(tilt); ctx.scale(s, s);
  const sp = Math.hypot(rx * Math.sin(gapAng), ry * Math.cos(gapAng)); const half = (gapPx / sp) / 2;
  ctx.strokeStyle = color; ctx.lineWidth = stroke; ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, gapAng + half, gapAng - half + Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(120,70,50,0.12)'; ctx.lineWidth = 1.2;
  for (const d of [-stroke / 2, stroke / 2]) { ctx.beginPath(); ctx.ellipse(0, 0, rx + d, ry + d, 0, gapAng - half - 0.01, gapAng + half + 0.01); ctx.stroke(); }
  ctx.restore();
}
// Green checkmark: 120x104 box, 15 px stroke, butt caps, miter join. (cx, cy) = box centre; s = pop scale
export function checkmark(ctx, cx, cy, s, { color = '#669756', stroke = 15, size = 1 } = {}) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s * size, s * size);
  // short arm 49 px at 40 deg down-right, long arm 126 px at 53 deg up-right; box ~113x101 + stroke, centred
  const p0 = [-56.6, 18.8], vx = -19, vy = 50.3, p2 = [56.6, -50.3];
  ctx.strokeStyle = color; ctx.lineWidth = stroke; ctx.lineCap = 'butt'; ctx.lineJoin = 'miter'; ctx.miterLimit = 10;
  ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(vx, vy); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
  ctx.restore();
}
// 4-point star glint (concave arms), size = tip radius
export function glint(ctx, x, y, size, a = 1, color = '#FFF8E6') {
  if (size <= 0.5 || a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 0.9); g.addColorStop(0, rgba('#FFF4D0', 0.55)); g.addColorStop(1, rgba('#FFF4D0', 0));
  ctx.fillStyle = g; ctx.fillRect(-size, -size, size * 2, size * 2);
  ctx.fillStyle = color; ctx.beginPath();
  const w = size * 0.16;
  ctx.moveTo(0, -size); ctx.quadraticCurveTo(w, -w, size, 0); ctx.quadraticCurveTo(w, w, 0, size); ctx.quadraticCurveTo(-w, w, -size, 0); ctx.quadraticCurveTo(-w, -w, 0, -size);
  ctx.fill(); ctx.restore();
}
// Twinkling glint schedule: each glint lives `life` frames, peaks mid-life
export function glintField(ctx, lf, pts, { life = 10, period = 22, size = 26, seed = 11 } = {}) {
  const r = mulberry32(seed);
  for (const [x, y, sc = 1] of pts) {
    const off = Math.floor(r() * period), u = ((lf + off) % period) / life;
    if (u >= 1) continue;
    const env = Math.sin(Math.PI * u);
    glint(ctx, x, y, size * sc * (0.4 + 0.6 * env), env, r() < 0.5 ? '#FFFFFF' : '#FFF1C4');
  }
}
// Cream/white specks drifting at 24 fps in a region
export function specks(ctx, lf, n, region, seed = 21, colors = ['#FFF8EE', '#FFECB5']) {
  const r = mulberry32(seed), [rx, ry, rw, rh] = region;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const x0 = r() * rw, y0 = r() * rh, rad = 1.5 + r() * 1.5, ph = r() * 6.28, c = colors[i % colors.length];
    const x = rx + ((x0 + lf * 0.35 + Math.sin(lf * 0.05 + ph) * 6) % rw + rw) % rw, y = ry + ((y0 - lf * 0.5) % rh + rh) % rh;
    ctx.globalAlpha = 0.45 + 0.4 * Math.sin(lf * 0.12 + ph); circle(ctx, x, y, rad, c);
  }
  ctx.restore();
}
