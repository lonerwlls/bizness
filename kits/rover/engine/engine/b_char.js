// Builder B — lineless Tier-2 character rig (refs 10-16, 21-24; refs_study part1 rules 18-26, part2 rig rules 1-11).
// drawPerson(ctx, x, footY, heightPx, opts) — full-body rig, feet on (x, footY). Units inside are fractions of total height.
// opts: { seed, skin, hair, hairStyle: 'short'|'slick'|'curly'|'bob'|'long'|'bun'|'bald'|'pony', top, bottom, shoes,
//         hat: 'none'|'fedora'|'homburg'|'beret'|'cap', hatColor, facing: 'front'|'left'|'right'|'back',
//         mood: 'neutral'|'happy'|'surprised'|'smug'|'awe'|'deadpan', child, lf, arm: 'down'|'point'|'wave'|'camera'|'hold'|'chin'|'tip'|'hips',
//         shadow, walk (phase in cycles, undefined = standing), gaze {x,y} -1..1, blink 'open'|'closed1'|'closed2'|'blank',
//         light: 'day'|'warm'|'night'|'dusk', outfit: 'shirt'|'jacket'|'dress'|'suit'|'coat'|'tunic', moustache, scar, tie, vest,
//         pocket, beard, skirt, bag, mouth (override), headTilt (rad), armL/armR (custom arm specs) }
import { mulberry32, mix, shade, rgba, ellipse, circle } from './lib.js';

export const SKINS = ['#E6BA96', '#EAC2A2', '#D29E7A', '#DEA682', '#CE9A72', '#AE7A5A', '#F0C6A6', '#8E5E42', '#D5A887', '#C68E68'];
export const HAIRS = ['#3A2A20', '#5A3A26', '#2A2220', '#8A5A32', '#C9A15A', '#A8A4A0', '#6E3A22', '#1E1A1A', '#D8B878', '#4A3428'];
export const TOPS = ['#3E6E96', '#8E3A3A', '#5A7E4E', '#C9A45A', '#6A4E7E', '#E8E0D0', '#3B3F4A', '#B86A3A', '#4E7E86', '#7A2230', '#D8C8A8', '#9A5A6E', '#5A6E8E'];
export const BOTTOMS = ['#3A3A44', '#5A4A3A', '#2C2F38', '#6E6250', '#4A5A6E', '#8A7A62', '#3E4A3A'];
export const SHOES = ['#3A2622', '#523626', '#2A2424', '#4A3A30', '#5E3A2A'];
const STYLES = ['short', 'short', 'curly', 'bob', 'long', 'bun', 'slick', 'pony', 'bald', 'short'];
const SCLERA = { day: '#F6F2EE', warm: '#FADEBE', night: '#BCBAB4', dusk: '#EEDCD2' };
const MOUTHC = { day: '#221612', warm: '#221612', night: '#100908', dusk: '#1C1210' };

// ---------- tapered stroke helpers (lineless: all "lines" are filled ribbons) ----------
// quadratic ribbon p0 -> c -> p1, width profile w(t) = wEnd + (wMax - wEnd) * sin(pi t)
export function taper(ctx, p0, c, p1, wMax, color, wEnd = 0.25) {
  const L = [], R = [], N = 16;
  for (let i = 0; i <= N; i++) {
    const t = i / N, m = 1 - t;
    const px = m * m * p0[0] + 2 * m * t * c[0] + t * t * p1[0], py = m * m * p0[1] + 2 * m * t * c[1] + t * t * p1[1];
    const tx = 2 * m * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0]), ty = 2 * m * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1]);
    const l = Math.hypot(tx, ty) || 1, nx = -ty / l, ny = tx / l;
    const r = 0.5 * wMax * (wEnd + (1 - wEnd) * Math.sin(Math.PI * t));
    L.push([px + nx * r, py + ny * r]); R.push([px - nx * r, py - ny * r]);
  }
  ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i <= N; i++) ctx.lineTo(L[i][0], L[i][1]);
  for (let i = N; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
  ctx.closePath(); ctx.fillStyle = color; ctx.fill();
}
// brow: rounded inner end, pointed outer end (thick at inner third)
function brow(ctx, inner, c, outer, w, color) {
  const L = [], R = [], N = 14;
  for (let i = 0; i <= N; i++) {
    const t = i / N, m = 1 - t;
    const px = m * m * inner[0] + 2 * m * t * c[0] + t * t * outer[0], py = m * m * inner[1] + 2 * m * t * c[1] + t * t * outer[1];
    const tx = 2 * m * (c[0] - inner[0]) + 2 * t * (outer[0] - c[0]), ty = 2 * m * (c[1] - inner[1]) + 2 * t * (outer[1] - c[1]);
    const l = Math.hypot(tx, ty) || 1, nx = -ty / l, ny = tx / l;
    const r = 0.5 * w * (t < 0.3 ? 0.9 + 0.33 * t : 1 - 0.85 * ((t - 0.3) / 0.7) ** 1.6);
    L.push([px + nx * r, py + ny * r]); R.push([px - nx * r, py - ny * r]);
  }
  ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i <= N; i++) ctx.lineTo(L[i][0], L[i][1]);
  for (let i = N; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
  ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  circle(ctx, inner[0], inner[1], w * 0.4, color);
}
function capsule(ctx, pts, w, color) { // thick polyline with round joins (sleeves / legs / fingers)
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); ctx.restore();
}

// ---------- hand: 4 capsule fingers + separated thumb + palm crease, 0 px outline ----------
// (x,y) wrist, ang = direction the fingers point (rad), size = hand length, side = +1 right hand / -1 left (thumb side), kind: 'open'|'fist'|'point'|'hold'|'wave'
export function drawHand(ctx, x, y, size, ang, skin, { side = 1, kind = 'open', spread = 1, px = 1 } = {}) {
  const spx = size / px; // hand size in screen px
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang - Math.PI / 2); // local: fingers point +y
  const s = size, pw = 0.62 * s, ph = 0.5 * s, dark = shade(skin, -0.22);
  const fw = 0.2 * s;
  // palm
  ctx.beginPath(); ctx.roundRect(-pw / 2, 0, pw, ph, pw * 0.38); ctx.fillStyle = skin; ctx.fill();
  if (kind === 'fist' || kind === 'hold') {
    for (let i = 0; i < 4; i++) { const fx = -pw / 2 + fw * 0.55 + i * (pw - fw * 1.1) / 3; circle(ctx, fx, ph * 0.98, fw * 0.6, skin); }
    if (kind === 'fist') for (let i = 1; i < 4; i++) { const fx = -pw / 2 + i * pw / 4; ctx.fillStyle = dark; ctx.fillRect(fx - s * 0.012, ph * 0.75, s * 0.024, ph * 0.38); }
    capsule(ctx, [[side * pw * 0.42, ph * 0.25], [side * pw * 0.2, ph * 0.72]], fw * 0.95, skin);
  } else {
    const lens = kind === 'point' ? [0.5, 0.2, 0.18, 0.16] : kind === 'grip' ? [0.4, 0.46, 0.43, 0.34] : [0.44, 0.5, 0.47, 0.38];
    if (kind === 'grip') spread = 0.75;
    for (let i = 0; i < 4; i++) {
      const fx = side * (-pw / 2 + fw * 0.55 + i * (pw - fw * 1.1) / 3) * -1; // index nearest thumb
      const a = (i - 1.5) * 0.09 * spread * -side;
      const L = lens[i] * s;
      capsule(ctx, [[fx, ph * 0.8], [fx + Math.sin(a) * L, ph * 0.8 + Math.cos(a) * L]], fw, skin);
    }
    if (spx > 22 && kind !== 'point') for (let i = 0; i < 3; i++) { // 2-3 px finger-separation seams (lineless, internal)
      const f0 = side * (-pw / 2 + fw * 0.55 + (i + 0.5) * (pw - fw * 1.1) / 3) * -1, a = (i - 1) * 0.09 * spread * -side, L = Math.min(lens[i], lens[i + 1]) * s * 0.85;
      taper(ctx, [f0, ph * 0.95], [f0 + Math.sin(a) * L * 0.5, ph * 0.95 + Math.cos(a) * L * 0.5], [f0 + Math.sin(a) * L, ph * 0.8 + Math.cos(a) * L], Math.max(2 * px, s * 0.03), dark, 0.3);
    }
    // thumb: separated, angled out
    const ta = side * 0.75 * spread;
    capsule(ctx, [[side * pw * 0.38, ph * 0.3], [side * pw * 0.38 + Math.sin(ta) * 0.36 * s, ph * 0.3 + Math.cos(ta) * 0.36 * s]], fw * 1.05, skin);
    if (spx > 30) taper(ctx, [-side * pw * 0.25, ph * 0.62], [0, ph * 0.5], [side * pw * 0.2, ph * 0.38], Math.max(1.5 * px, s * 0.025), dark, 0.2);
  }
  ctx.restore();
}

// ---------- eyes ----------
function eyesAndBrows(ctx, cx, ey, FW, o) {
  const k = o.eyeScale || 1, r = 0.215 * FW * k, gap = 0.006 * FW;
  const ex = [cx - r + gap * 0.5 + o.fx * FW, cx + r - gap * 0.5 + o.fx * FW];
  const sclera = o.sclera, skin = o.skinFill || o.skinC, crease = o.creaseC, px = o.px;
  const irisR = r * (o.child ? 0.44 : 0.34) * (o.mood === 'surprised' ? 0.82 : 1), gx = (o.gaze?.x || 0) * r * 0.42, gy = (o.gaze?.y || 0) * r * 0.42;
  const creaseW = Math.max(1.6 * px, 0.018 * FW);
  const blink = o.blink || 'open';
  const clipEyes = () => { ctx.beginPath(); ctx.arc(ex[0], ey, r, 0, 7); ctx.moveTo(ex[1] + r, ey); ctx.arc(ex[1], ey, r, 0, 7); ctx.clip(); };
  if (blink === 'closed1' || blink === 'closed2') {
    // whites removed: flat skin + two thin darker-skin ∩ arcs near the eye midline
    const yy = ey + r * (blink === 'closed1' ? 0.05 : 0.15);
    for (const x of ex) taper(ctx, [x - r * 0.62, yy + r * 0.08], [x, yy - r * 0.22], [x + r * 0.62, yy + r * 0.08], Math.max(2 * px, 0.014 * FW), crease, 0.3);
  } else {
    ctx.save(); clipEyes();
    ctx.fillStyle = sclera; ctx.fillRect(ex[0] - r, ey - r, 4 * r, 2 * r);
    if (blink !== 'blank') {
      for (const x of ex) {
        const ix = x + gx, iy = ey + gy + r * 0.04;
        circle(ctx, ix, iy, irisR, o.iris);
        if (irisR > 6 * px) { ctx.save(); ctx.beginPath(); ctx.arc(ix, iy, irisR, 0, 7); ctx.lineWidth = Math.max(1.5 * px, irisR * 0.08); ctx.strokeStyle = shade(o.iris, -0.3); ctx.stroke(); ctx.restore(); }
        circle(ctx, ix, iy, irisR * 0.49, '#1A1612');
        circle(ctx, ix - irisR * 0.29 * 1.3, iy - irisR * 0.33 * 1.3, Math.max(0.8 * px, irisR * 0.2), '#F5F5F2');
      }
    }
    // lower lid skin arc (hides bottom 30-40 %) — rises a little in the middle; happy rises further
    const low = o.mood === 'happy' ? 0.5 : o.mood === 'surprised' ? 0.26 : o.mood === 'smug' || o.mood === 'deadpan' ? 0.22 : 0.32, lowY = ey + r - 2 * r * low;
    ctx.fillStyle = skin;
    for (const x of ex) { ctx.beginPath(); ctx.moveTo(x - r * 1.2, ey + r * 1.2); ctx.lineTo(x - r * 1.2, lowY + r * 0.06); ctx.quadraticCurveTo(x, lowY - r * (o.mood === 'happy' ? 0.3 : 0.12), x + r * 1.2, lowY + r * 0.06); ctx.lineTo(x + r * 1.2, ey + r * 1.2); ctx.fill(); }
    // upper lid slab
    let slab = null;
    const m = o.mood;
    if (m === 'smug' || m === 'deadpan') { const sy = ey + gy * 0.3 - r * (m === 'smug' ? 0.2 : 0.1) + (o.lidDrop || 0) * r; slab = { l: sy, r: sy }; }
    else if (m === 'angry') slab = { l: ey - r * 0.55, r: ey - r * 0.2, v: true };
    else if (m === 'sad') slab = { l: ey - r * 0.25, r: ey - r * 0.6, v: true };
    if (blink === 'blank' && !slab) slab = null;
    if (slab) {
      ctx.fillStyle = skin; ctx.beginPath();
      if (!slab.v) { ctx.rect(ex[0] - r * 1.2, ey - r * 1.3, 4.4 * r, slab.l - (ey - r * 1.3)); }
      else for (const [i, x] of ex.entries()) { const inner = i === 0 ? x + r : x - r, outer = i === 0 ? x - r * 1.2 : x + r * 1.2; ctx.moveTo(outer, ey - r * 1.3); ctx.lineTo(inner, ey - r * 1.3); ctx.lineTo(inner, slab.r); ctx.lineTo(outer, slab.l); ctx.closePath(); }
      ctx.fill();
    }
    ctx.restore();
    // lower crease (always): arc just under the cut, tapered
    for (const x of ex) taper(ctx, [x - r * 0.7, lowY + r * 0.2], [x, lowY + r * (o.mood === 'happy' ? -0.14 : 0.06)], [x + r * 0.7, lowY + r * 0.2], creaseW * 0.9, crease, 0.25);
    // upper crease
    if (slab && !slab.v) {
      const sy = slab.l; taper(ctx, [ex[0] - r * 0.97, sy + creaseW * 0.2], [cx + o.fx * FW, sy - creaseW * 0.2], [ex[1] + r * 0.97, sy + creaseW * 0.2], creaseW * 1.3, crease, 0.55);
    } else if (slab) {
      for (const [i, x] of ex.entries()) { const inner = i === 0 ? x + r * 0.95 : x - r * 0.95, outer = i === 0 ? x - r * 1.05 : x + r * 1.05; taper(ctx, [outer, slab.l], [(inner + outer) / 2, (slab.l + slab.r) / 2], [inner, slab.r], creaseW * 1.2, crease, 0.4); }
    } else if (blink === 'open' || blink === 'blank') {
      for (const x of ex) taper(ctx, [x - r * 0.42, ey - r * 1.04], [x, ey - r * 1.2], [x + r * 0.42, ey - r * 1.04], creaseW * 0.85, crease, 0.2);
    }
  }
  // brows: tapered crescents 0.35 FW long, 0.045 FW thick, rounded inner end
  const bw = 0.052 * FW, bc = o.browC, lift = o.mood === 'surprised' || o.mood === 'awe' ? 0.08 * FW : o.mood === 'smug' ? -0.01 * FW : 0;
  const by = ey - r * 1.24 - lift;
  for (const [i, x] of ex.entries()) {
    const sgn = i === 0 ? -1 : 1, inX = x - sgn * r * 0.62, outX = x + sgn * r * 0.78;
    let inY = by, outY = by - 0.01 * FW;
    if (o.mood === 'angry') { inY += 0.07 * FW; }
    if (o.mood === 'sad') { inY -= 0.04 * FW; outY += 0.03 * FW; }
    if (o.mood === 'smug' && i === (o.browUp ?? 1)) { inY -= 0.035 * FW; outY -= 0.05 * FW; }
    taper(ctx, [inX, inY], [(inX + outX) / 2, Math.min(inY, outY) - 0.045 * FW], [outX, outY], bw, bc, 0.5);
  }
}

function mouth(ctx, cx, my, FW, o) {
  const c = o.mouthC, w = 0.45 * FW, th = 0.024 * FW, sag = 0.1 * FW, x0 = cx + o.fx * FW * 0.85;
  const kind = o.mouth || ({ happy: 'smile', smug: 'smirk', surprised: 'o', awe: 'open', neutral: 'smile-s', sad: 'frown', angry: 'frown', deadpan: 'flat' })[o.mood] || 'smile-s';
  if (kind === 'smile') taper(ctx, [x0 - w / 2, my - sag * 0.5], [x0, my + sag * 1.2], [x0 + w / 2, my - sag * 0.5], th * 2, c, 0.35);
  else if (kind === 'smile-s') taper(ctx, [x0 - w * 0.38, my - sag * 0.2], [x0, my + sag * 0.6], [x0 + w * 0.38, my - sag * 0.2], th * 1.7, c, 0.35);
  else if (kind === 'smirk') taper(ctx, [x0 - w * 0.3, my + sag * 0.05], [x0 + w * 0.02, my + sag * 0.5], [x0 + w * 0.34, my - sag * 0.45], th * 1.65, c, 0.35);
  else if (kind === 'frown') taper(ctx, [x0 - w / 2, my + sag * 0.5], [x0, my - sag * 1.0], [x0 + w / 2, my + sag * 0.5], th * 2, c, 0.35);
  else if (kind === 'flat') taper(ctx, [x0 - w * 0.32, my], [x0, my + sag * 0.1], [x0 + w * 0.32, my], th * 1.6, c, 0.35);
  else if (kind === 'o') { ellipse(ctx, x0, my, w * 0.13, w * 0.17, '#36161A'); }
  else if (kind === 'open' || kind === 'grin') {
    const ww = kind === 'grin' ? w * 0.5 : w * 0.3, hh = kind === 'grin' ? w * 0.32 : w * 0.28;
    ctx.save(); ctx.beginPath(); ctx.moveTo(x0 - ww, my - hh * 0.2); ctx.quadraticCurveTo(x0, my - hh * 0.35, x0 + ww, my - hh * 0.2); ctx.quadraticCurveTo(x0 + ww * 0.9, my + hh, x0, my + hh); ctx.quadraticCurveTo(x0 - ww * 0.9, my + hh, x0 - ww, my - hh * 0.2); ctx.closePath();
    ctx.fillStyle = '#36161A'; ctx.fill(); ctx.clip();
    ctx.fillStyle = '#F9F2ED'; ctx.fillRect(x0 - ww, my - hh * 0.4, ww * 2, hh * 0.38);
    ellipse(ctx, x0, my + hh * 0.95, ww * 0.6, hh * 0.38, '#D8646E'); ctx.restore();
  }
}

// ---------- hair ----------
function hairBack(ctx, cx, top, h, FW, o) { // behind head (long / bob / bun / pony)
  const c = o.hairC, st = o.hairStyle;
  if (st === 'long') { ctx.beginPath(); ctx.roundRect(cx - FW * 0.6, top + h * 0.1, FW * 1.2, h * 0.98, FW * 0.3); ctx.fillStyle = c; ctx.fill(); }
  if (st === 'bob') { ctx.beginPath(); ctx.roundRect(cx - FW * 0.6, top + h * 0.06, FW * 1.2, h * 0.7, [FW * 0.5, FW * 0.5, FW * 0.12, FW * 0.12]); ctx.fillStyle = c; ctx.fill(); }
  if (st === 'bun') circle(ctx, cx + (o.facing === 'back' ? 0 : FW * 0.05), top + h * 0.02, FW * 0.2, c);
  if (st === 'pony') { ctx.save(); ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(cx + FW * 0.56, top + h * 0.45, FW * 0.13, h * 0.24, -0.25, 0, 7); ctx.fill(); ctx.restore(); }
}
function hairFront(ctx, cx, top, h, FW, o, headPath) {
  const c = o.hairC, dk = shade(c, -0.3), st = o.hairStyle, fx = o.fx * FW;
  if (st === 'bald') { ellipse(ctx, cx - FW * 0.18, top + h * 0.12, FW * 0.12, h * 0.04, rgba('#FFFFFF', 0.14), -0.3); return; }
  ctx.save(); ctx.fillStyle = c;
  if (o.facing === 'back') { ctx.beginPath(); headPath(); ctx.fill(); ctx.restore(); return; }
  const hl = top + h * 0.2; // hairline (sides come lower)
  ctx.beginPath();
  if (st === 'curly') {
    const rr = 0.15 * FW, R = mulberry32(o.seed * 7 + 3);
    for (let i = 0; i < 11; i++) { const a = Math.PI * (1.05 + i / 10 * 0.9); const x = cx + Math.cos(a) * FW * 0.47, y = top + h * 0.3 + Math.sin(a) * h * 0.26; ctx.moveTo(x + rr, y); ctx.arc(x, y, rr * (0.9 + R() * 0.25), 0, 7); }
    ctx.fill();
    for (let i = 0; i < 6; i++) { const a = Math.PI * (1.15 + i / 5 * 0.7), x = cx + Math.cos(a) * FW * 0.36, y = top + h * 0.26 + Math.sin(a) * h * 0.2; taper(ctx, [x - rr * 0.4, y + rr * 0.15], [x, y - rr * 0.3], [x + rr * 0.4, y + rr * 0.15], Math.max(1.5 * o.px, 0.02 * FW), dk, 0.3); }
    ctx.restore(); return;
  }
  // cap of hair: follows skull, fringe edge with a side part
  const sideY = st === 'long' || st === 'bob' ? top + h * 0.62 : st === 'slick' ? top + h * 0.4 : top + h * 0.44;
  // clip = everything above the hairline; fill = slightly enlarged skull (hair volume), so the crown is always covered
  ctx.moveTo(cx - FW, top - h * 0.4); ctx.lineTo(cx + FW, top - h * 0.4); ctx.lineTo(cx + FW, sideY);
  if (st === 'slick') { // swept back, high forehead, side part at the viewer's left (his right)
    const hs = top + h * 0.15;
    ctx.lineTo(cx + FW * 0.44, sideY); ctx.quadraticCurveTo(cx + FW * 0.4, hs + h * 0.02, cx + FW * 0.12 + fx, hs - h * 0.005);
    ctx.quadraticCurveTo(cx - FW * 0.2 + fx, hs - h * 0.02, cx - FW * 0.42, hs + h * 0.07); ctx.lineTo(cx - FW * 0.44, sideY);
  } else {
    ctx.lineTo(cx + FW * 0.44, sideY); ctx.quadraticCurveTo(cx + FW * 0.42, hl - h * 0.04, cx + FW * 0.2 + fx, hl - h * 0.03);
    ctx.quadraticCurveTo(cx - FW * 0.05 + fx, hl + h * 0.02, cx - FW * 0.18 + fx, hl - h * 0.06);
    ctx.quadraticCurveTo(cx - FW * 0.38, hl, cx - FW * 0.44, sideY);
  }
  ctx.lineTo(cx - FW, sideY); ctx.closePath(); ctx.clip();
  const vol = st === 'slick' ? 1.035 : st === 'bald' ? 1 : 1.07, pcy = top + h * 0.5;
  ctx.translate(cx, pcy); ctx.scale(vol, vol * 0.99); ctx.translate(-cx, -pcy - h * (vol - 1) * 0.3);
  ctx.beginPath(); headPath(); ctx.fill(); ctx.restore();
  // darker tapered arc strokes + sheen
  const sw = Math.max(1.5 * o.px, 0.022 * FW);
  if (st === 'slick') {
    taper(ctx, [cx - FW * 0.17 + fx, top + h * 0.03], [cx - FW * 0.22 + fx, top + h * 0.11], [cx - FW * 0.26 + fx, top + h * 0.19], sw * 1.1, dk, 0.2); // the part
    taper(ctx, [cx - FW * 0.12 + fx, top + h * 0.06], [cx + FW * 0.18, top + h * 0.02], [cx + FW * 0.38, top + h * 0.13], sw * 1.4, rgba('#FFFFFF', 0.16), 0.2); // sheen arc
    taper(ctx, [cx - FW * 0.05 + fx, top + h * 0.13], [cx + FW * 0.2, top + h * 0.1], [cx + FW * 0.4, top + h * 0.22], sw, dk, 0.2);
  } else {
    taper(ctx, [cx - FW * 0.25, top + h * 0.1], [cx + FW * 0.05, top + h * 0.03], [cx + FW * 0.3, top + h * 0.09], sw, dk, 0.2);
    taper(ctx, [cx - FW * 0.1 + fx, top + h * 0.17], [cx + FW * 0.15, top + h * 0.12], [cx + FW * 0.34, top + h * 0.19], sw, dk, 0.2);
  }
}

function drawHat(ctx, cx, top, h, FW, o) {
  const c = o.hatColor || ({ fedora: '#6E6A66', homburg: '#6E6E72', beret: '#8E3A3A', cap: '#5A6E8E' })[o.hat], dk = shade(c, -0.25), band = o.hatBand || '#2A2626';
  const ty = top + h * 0.2 - (o.hatLift || 0) * h, tl = o.hatTilt || 0;
  ctx.save(); ctx.translate(cx, ty); ctx.rotate(tl);
  if (o.hat === 'fedora' || o.hat === 'homburg') {
    const bw = FW * 0.72, cw = FW * 0.47, ch = h * 0.3;
    // crown (pinched top), band, brim (homburg: curled-up brim edge)
    ctx.beginPath(); ctx.moveTo(-cw, 0); ctx.lineTo(-cw * 0.9, -ch * 0.85); ctx.quadraticCurveTo(-cw * 0.6, -ch * 1.08, -cw * 0.15, -ch * 0.98); ctx.quadraticCurveTo(0, -ch * (o.hat === 'homburg' ? 0.9 : 0.82), cw * 0.15, -ch * 0.98);
    ctx.quadraticCurveTo(cw * 0.6, -ch * 1.08, cw * 0.9, -ch * 0.85); ctx.lineTo(cw, 0); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    ctx.fillStyle = band; ctx.fillRect(-cw * 0.99, -ch * 0.3, cw * 1.98, ch * 0.24);
    taper(ctx, [-cw * 0.2, -ch * 0.95], [0, -ch * 0.7], [cw * 0.2, -ch * 0.95], Math.max(1.5 * o.px, FW * 0.02), dk, 0.3); // dent
    ctx.beginPath(); ctx.ellipse(0, 0, bw, h * 0.07, 0, 0, 7); ctx.fillStyle = c; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, h * 0.012, bw, h * 0.05, 0, 0, Math.PI); ctx.fillStyle = dk; ctx.fill();
    if (o.hat === 'homburg') { ctx.beginPath(); ctx.ellipse(0, -h * 0.01, bw, h * 0.07, 0, Math.PI, 2 * Math.PI); ctx.lineWidth = Math.max(1.5 * o.px, h * 0.018); ctx.strokeStyle = shade(c, 0.12); ctx.stroke(); }
  } else if (o.hat === 'beret') {
    ellipse(ctx, FW * 0.06, -h * 0.02, FW * 0.56, h * 0.13, c, 0.08); ellipse(ctx, FW * 0.06, h * 0.05, FW * 0.5, h * 0.035, dk, 0.05); circle(ctx, FW * 0.06, -h * 0.15, FW * 0.04, dk);
  } else if (o.hat === 'cap') {
    ctx.beginPath(); ctx.ellipse(0, h * 0.02, FW * 0.52, h * 0.2, 0, Math.PI, 2 * Math.PI); ctx.fillStyle = c; ctx.fill();
    const dir = o.facing === 'left' ? -1 : 1; ctx.beginPath(); ctx.ellipse(dir * FW * 0.3, h * 0.03, FW * 0.42, h * 0.05, 0, 0, Math.PI); ctx.fillStyle = dk; ctx.fill();
    ctx.fillStyle = band; ctx.fillRect(-FW * 0.52, -h * 0.005, FW * 1.04, h * 0.035);
  }
  ctx.restore();
}

// ---------- head ----------
export function drawHead(ctx, cx, top, h, o) {
  const FW = 0.8 * h, skin = o.skinC, fx = o.facing === 'left' ? -0.11 : o.facing === 'right' ? 0.11 : 0;
  o.fx = fx;
  const wT = 0.78 * h, wJ = 0.82 * h, yT = top + 0.02 * h, yC = top + h;
  const headPath = () => {
    ctx.moveTo(cx, yT);
    ctx.bezierCurveTo(cx + wT * 0.4, yT, cx + wT / 2, yT + 0.1 * h, cx + wT / 2, yT + 0.32 * h);
    ctx.lineTo(cx + wJ / 2, top + 0.6 * h);
    ctx.bezierCurveTo(cx + wJ / 2, top + 0.9 * h, cx + wJ * 0.22, yC, cx, yC);
    ctx.bezierCurveTo(cx - wJ * 0.22, yC, cx - wJ / 2, top + 0.9 * h, cx - wJ / 2, top + 0.6 * h);
    ctx.lineTo(cx - wT / 2, yT + 0.32 * h);
    ctx.bezierCurveTo(cx - wT / 2, yT + 0.1 * h, cx - wT * 0.4, yT, cx, yT); ctx.closePath();
  };
  hairBack(ctx, cx, top, h, FW, o);
  // ears: C-shape, 0.14 h wide, with 0.01 h inner crease
  const earY = top + 0.55 * h, eDark = o.creaseC;
  for (const s of [-1, 1]) {
    if (o.facing === 'left' && s === -1 || o.facing === 'right' && s === 1) continue;
    const ex = cx + s * (wJ / 2 - 0.01 * h) - fx * FW * 0.6;
    ellipse(ctx, ex, earY, 0.075 * h, 0.095 * h, skin);
    taper(ctx, [ex + s * 0.005 * h, earY - 0.05 * h], [ex + s * 0.055 * h, earY], [ex + s * 0.005 * h, earY + 0.05 * h], Math.max(1.4 * o.px, 0.016 * h), eDark, 0.3);
  }
  ctx.beginPath(); headPath();
  // near-flat skin: ≤5 % gradient toward the key light + soft chin crescent
  const kl = o.keyLeft ? -1 : 1;
  const g = ctx.createLinearGradient(cx - kl * wJ / 2, 0, cx + kl * wJ / 2, 0);
  g.addColorStop(0, shade(skin, -0.04)); g.addColorStop(1, shade(skin, 0.03));
  ctx.fillStyle = g; ctx.fill(); o.skinFill = g;
  ctx.save(); ctx.beginPath(); headPath(); ctx.clip();
  if (o.sideShade) { ctx.fillStyle = rgba(shade(skin, -0.3), o.sideShade); ctx.fillRect(cx - kl * wJ / 2, top, kl * wJ * 0.16, h * 1.1); }
  if (o.rim) { ctx.fillStyle = o.rim; ctx.fillRect(cx + kl * wJ / 2, top, -kl * FW * 0.05, h * 1.1); }
  // lower face 4 % darker (soft crescent near the chin)
  ctx.fillStyle = rgba(shade(skin, -0.5), 0.07); ctx.beginPath(); ctx.ellipse(cx, yC + 0.02 * h, wJ * 0.42, 0.1 * h, 0, Math.PI, 2 * Math.PI); ctx.fill();
  ctx.restore();
  if (o.facing === 'back') { hairFront(ctx, cx, top, h, FW, o, headPath); if (o.hat && o.hat !== 'none') drawHat(ctx, cx, top, h, FW, o); return; }
  // scar (his left cheek = viewer's right): two short crossed seams
  if (o.scar) { const sx = cx + FW * 0.27 + fx * FW, sy = top + 0.7 * h, sl = 0.07 * FW, sc = mix(skin, '#F6E6DA', 0.55), sw = Math.max(2 * o.px, 0.012 * FW);
    taper(ctx, [sx - sl * 0.3, sy - sl], [sx, sy], [sx + sl * 0.3, sy + sl], sw, sc, 0.4); taper(ctx, [sx - sl * 0.55, sy - sl * 0.05], [sx, sy - sl * 0.2], [sx + sl * 0.5, sy + sl * 0.05], sw * 0.85, sc, 0.4); }
  if (o.stubble) { ctx.fillStyle = rgba(o.hairC, 0.25); ctx.beginPath(); ctx.ellipse(cx + fx * FW * 0.5, top + 0.86 * h, wJ * 0.42, 0.15 * h, 0, 0, Math.PI); ctx.fill(); }
  if (o.beard) { ctx.fillStyle = o.beardC || o.hairC; ctx.beginPath(); ctx.moveTo(cx - wJ / 2, top + 0.6 * h); ctx.quadraticCurveTo(cx - wJ * 0.1, top + 0.74 * h, cx + fx * FW, top + 0.73 * h); ctx.quadraticCurveTo(cx + wJ * 0.1, top + 0.74 * h, cx + wJ / 2, top + 0.6 * h); ctx.bezierCurveTo(cx + wJ / 2, top + 1.0 * h, cx + wJ * 0.25, top + 1.08 * h, cx, top + 1.08 * h); ctx.bezierCurveTo(cx - wJ * 0.25, top + 1.08 * h, cx - wJ / 2, top + 1.0 * h, cx - wJ / 2, top + 0.6 * h); ctx.fill(); }
  hairFront(ctx, cx, top, h, FW, o, headPath);
  const ey = top + 0.47 * h;
  eyesAndBrows(ctx, cx, ey, FW, o);
  const my = top + 0.815 * h;
  if (o.moustache) { // thin dark pencil moustache, two tapered wings
    const mc = shade(o.hairC, -0.1), mx = cx + fx * FW * 0.85, mty = my - 0.06 * h, mw = 0.16 * FW;
    taper(ctx, [mx - 0.008 * FW, mty], [mx - mw * 0.55, mty - 0.014 * h], [mx - mw, mty + 0.006 * h], 0.026 * FW, mc, 0.12);
    taper(ctx, [mx + 0.008 * FW, mty], [mx + mw * 0.55, mty - 0.014 * h], [mx + mw, mty + 0.006 * h], 0.026 * FW, mc, 0.12);
  }
  if (!o.beard || o.mood === 'surprised') mouth(ctx, cx, my, FW, o);
  if (o.hat && o.hat !== 'none') drawHat(ctx, cx, top, h, FW, o);
}

// ---------- arms ----------
// returns [shoulder, elbow, wrist] + hand angle for a named pose; side -1 = screen-left arm, +1 = screen-right arm
function armPose(name, side, L, lf, wave) {
  const sx = side * L.shW, sy = L.shY, up = L.armLen;
  const P = (ex, ey, wx, wy, ha, kind = 'open') => ({ pts: [[sx, sy], [sx + side * ex, sy + ey], [sx + side * wx, sy + wy]], ha: ha, kind });
  const down = P(0.02, up * 0.5, 0.03, up, Math.PI / 2 - side * 0.08);
  switch (name) {
    case 'down': return down;
    case 'hips': return P(0.08, up * 0.45, 0.02, up * 0.82, Math.PI / 2 + side * 1.2, 'fist');
    case 'point': return P(0.13, -up * 0.2, 0.28, -up * 0.42, -Math.PI / 2 + side * 0.85, 'point');
    case 'wave': { const k = wave ? (Math.floor(lf / 4) % 2) : 0; return P(0.11, -up * 0.05, 0.1 + k * 0.035, -up * 0.5, -Math.PI / 2 + side * (0.25 + k * 0.25)); }
    case 'camera': return P(0.03, up * 0.42, -0.07, up * 0.05, -Math.PI / 2 - side * 0.3, 'hold');
    case 'hold': return P(0.06, up * 0.5, -0.03, up * 0.12, -Math.PI / 2 - side * 0.2, 'hold');
    case 'chin': return P(0.05, up * 0.45, -0.09, -up * 0.02, -Math.PI / 2 - side * 0.45, 'fist');
    case 'tip': return P(0.1, -up * 0.05, 0.02, -up * 0.85, -Math.PI / 2 - side * 0.3, 'hold');
    case 'behind': return P(0.01, up * 0.5, -0.03, up * 0.8, Math.PI / 2, 'fist');
    default: return down;
  }
}

// ---------- full body ----------
export function personDefaults(opts = {}) {
  const R = mulberry32((Math.imul((opts.seed ?? 1) + 0x9E37, 2654435761) ^ 0x5bd1e995) >>> 0); R(); R(); R(); const pick = (a) => a[Math.floor(R() * a.length)];
  const d = { skin: pick(SKINS), hair: pick(HAIRS), hairStyle: pick(STYLES), top: pick(TOPS), bottom: pick(BOTTOMS), shoes: pick(SHOES), iris: pick(['#764E32', '#8A5636', '#769EC2', '#5E86AE', '#8A7646', '#764E32']) };
  d.outfit = pick(['shirt', 'jacket', 'dress', 'coat', 'shirt', 'jacket', 'tunic']);
  if (d.hairStyle === 'long' || d.hairStyle === 'bun' || d.hairStyle === 'pony' || d.hairStyle === 'bob') d.outfit = R() < 0.6 ? 'dress' : d.outfit;
  d.hat = R() < 0.3 ? pick(['fedora', 'beret', 'cap', 'fedora']) : 'none';
  d.hatColor = pick(['#6E6A66', '#4A4A52', '#8E3A3A', '#5A4A3A', '#D8C8A8', '#3B3F4A']);
  d.moustache = d.hairStyle !== 'long' && d.hairStyle !== 'bun' && d.hairStyle !== 'pony' && d.outfit !== 'dress' && R() < 0.18;
  d.beard = !d.moustache && d.outfit !== 'dress' && d.hairStyle !== 'bun' && R() < 0.07;
  d.bag = R() < 0.2; d.shirtC = pick(['#F2EDE4', '#E8E0D0', '#DCE4EC']); d.collar = R() < 0.5;
  d.blinkPhase = Math.floor(R() * 60); d.walkPhase = R();
  if (d.hairStyle === 'bald' && d.hat === 'none') d.hairStyle = R() < 0.5 ? 'short' : 'bald';
  return { ...d, ...Object.fromEntries(Object.entries(opts).filter(([, v]) => v !== undefined)) };
}

export function drawPerson(ctx, x, footY, heightPx, opts = {}) {
  const o = personDefaults(opts);
  const child = !!o.child, Hp = heightPx;
  const light = o.light || 'day';
  o.skinC = o.skin; o.hairC = o.hair; o.px = 1 / Hp;
  o.sclera = o.scleraC || SCLERA[light] || SCLERA.day; o.mouthC = MOUTHC[light] || MOUTHC.day;
  o.creaseC = o.creaseC || mix(o.skin, light === 'night' ? '#2A1E18' : '#4A2E20', 0.38);
  o.browC = o.browC || (o.hairStyle === 'bald' || o.hair === '#A8A4A0' ? shade(o.hair, -0.35) : shade(o.hair, -0.35));
  o.mood = o.mood || 'neutral'; o.facing = o.facing || 'front';
  const lf = o.lf ?? 0, pf = Math.floor(lf / 2) * 2;
  // layout (fractions of total height)
  const L = child ? { headH: 0.45, torsoTop: -0.56, legTop: -0.19, shoeH: 0.05 } : { headH: 0.40, torsoTop: -0.60, legTop: -0.32, shoeH: 0.05 };
  const h = L.headH, FW = 0.8 * h;
  L.shW = FW * (child ? 0.42 : 0.47); L.shY = L.torsoTop + 0.05; L.armLen = child ? 0.29 : 0.27;
  // walk: smooth slide by caller + hop-bob ±10 px + waddle tilt (per frame, 24 fps)
  let bob = 0, tilt = 0, legA = 0;
  if (o.walk !== undefined && o.walk !== null) {
    const ph = o.walk * Math.PI * 2;
    bob = -Math.abs(Math.sin(ph)) * Math.min(10, Hp * 0.035); tilt = Math.sin(ph) * 0.045; legA = Math.sin(ph);
  }
  const dir = o.facing === 'left' ? -1 : o.facing === 'right' ? 1 : 0;
  ctx.save(); ctx.translate(x, footY);
  if (o.shadow) { // soft AO strip under the soles (lamp-lit/night only per study; caller decides)
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, Hp * 0.17); g.addColorStop(0, 'rgba(10,8,12,0.32)'); g.addColorStop(1, 'rgba(10,8,12,0)');
    ctx.save(); ctx.scale(1, 0.16); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, Hp * 0.17, 0, 7); ctx.fill(); ctx.restore();
  }
  ctx.translate(0, bob); ctx.rotate(tilt * 0.6); ctx.scale(Hp, Hp);
  const back = o.facing === 'back';
  const legW = child ? 0.075 : 0.085, legX = child ? 0.045 : 0.05;
  const shoeW = 0.45 * FW * 0.5, shoeH = L.shoeH;
  const legC = o.outfit === 'dress' || o.outfit === 'tunic' && child ? (o.legC || mix(o.skin, '#3A3A44', 0.3)) : o.bottom;
  // legs + shoes (far arm drawn later over torso)
  for (const s of [-1, 1]) {
    const lift = o.walk != null ? Math.max(0, s * legA) * 0.035 : 0, sw = o.walk != null ? s * legA * dir * 0.02 : 0;
    const lx = s * legX + sw;
    ctx.fillStyle = legC; ctx.beginPath(); ctx.roundRect(lx - legW / 2, L.legTop - 0.02, legW, -L.legTop - shoeH * 0.6 + 0.02 - lift, [0, 0, legW * 0.2, legW * 0.2]); ctx.fill();
    // seam
    if (Hp > 120 && o.outfit === 'suit') { ctx.fillStyle = shade(legC, -0.18); ctx.fillRect(lx - legW * 0.06 + s * legW * 0.12, L.legTop + 0.02, 1.6 / Hp + 0.002, -L.legTop - 0.08); }
    // half-dome shoe, toe out a little (or toward facing direction)
    const toe = dir !== 0 ? dir * shoeW * 0.35 : s * shoeW * 0.18;
    const sx = lx + toe, sy = -lift;
    ctx.beginPath(); ctx.ellipse(sx, sy, shoeW, shoeH * 1.05, 0, Math.PI, 2 * Math.PI); ctx.closePath(); ctx.fillStyle = o.shoes; ctx.fill();
    ctx.beginPath(); ctx.ellipse(sx - shoeW * 0.15, sy - shoeH * 0.62, shoeW * 0.45, shoeH * 0.2, 0, 0, 7); ctx.fillStyle = rgba('#FFFFFF', 0.14); ctx.fill();
  }
  // torso
  const tT = L.torsoTop, tB = L.legTop + (o.outfit === 'dress' ? 0.12 : o.outfit === 'coat' ? 0.1 : child && o.outfit === 'tunic' ? 0.06 : 0.035);
  const wTop = L.shW * 2 * 0.86, wBot = (o.outfit === 'dress' ? 1.3 : o.outfit === 'coat' ? 1.06 : 0.95) * wTop;
  const torso = () => { ctx.beginPath(); ctx.moveTo(-wTop / 2, tT + 0.03); ctx.quadraticCurveTo(-wTop / 2, tT, -wTop / 2 + 0.04, tT); ctx.lineTo(wTop / 2 - 0.04, tT); ctx.quadraticCurveTo(wTop / 2, tT, wTop / 2, tT + 0.03); ctx.lineTo(wBot / 2, tB); ctx.lineTo(-wBot / 2, tB); ctx.closePath(); };
  const topC = o.top, seam = shade(topC, -0.2), sp = Math.max(2 / Hp, 0.006);
  if (o.outfit === 'dress' || o.outfit === 'skirt') { torso(); ctx.fillStyle = topC; ctx.fill(); }
  else {
    // trousers top / belt zone
    ctx.fillStyle = o.bottom; ctx.fillRect(-wTop * 0.47, L.legTop - 0.05, wTop * 0.94, 0.07);
    torso(); ctx.fillStyle = (o.outfit === 'shirt' || o.outfit === 'tunic') ? topC : topC; ctx.fill();
  }
  ctx.save(); torso(); ctx.clip();
  if (!back) {
    if (o.outfit === 'suit' || o.outfit === 'jacket' || o.outfit === 'coat') {
      // shirt V + tie + lapels + vest
      const vy = tT + (o.outfit === 'coat' ? 0.12 : 0.15);
      ctx.fillStyle = o.shirtC; ctx.beginPath(); ctx.moveTo(-wTop * 0.22, tT); ctx.lineTo(wTop * 0.22, tT); ctx.lineTo(0, vy); ctx.closePath(); ctx.fill();
      if (o.vest) { ctx.fillStyle = o.vestC || shade(topC, -0.1); ctx.beginPath(); ctx.moveTo(-wTop * 0.17, tT + 0.02); ctx.lineTo(0, vy + 0.0); ctx.lineTo(wTop * 0.17, tT + 0.02); ctx.lineTo(wTop * 0.2, tB); ctx.lineTo(-wTop * 0.2, tB); ctx.closePath(); ctx.fill();
        for (let i = 0; i < 3; i++) circle(ctx, 0, vy + 0.025 + i * 0.03, Math.max(1.2 / Hp, 0.0045), shade(topC, -0.35)); }
      if (o.tie) { ctx.fillStyle = o.tie; ctx.beginPath(); ctx.moveTo(-0.012, tT + 0.008); ctx.lineTo(0.012, tT + 0.008); ctx.lineTo(0.017, vy - 0.005); ctx.lineTo(0, vy + 0.012); ctx.lineTo(-0.017, vy - 0.005); ctx.closePath(); ctx.fill();
        ctx.fillStyle = shade(o.tie, -0.2); ctx.beginPath(); ctx.moveTo(-0.014, tT + 0.004); ctx.lineTo(0.014, tT + 0.004); ctx.lineTo(0.008, tT + 0.022); ctx.lineTo(-0.008, tT + 0.022); ctx.closePath(); ctx.fill(); }
      // collar points
      ctx.fillStyle = shade(o.shirtC, -0.06);
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 0.002, tT + 0.0); ctx.lineTo(s * wTop * 0.19, tT); ctx.lineTo(s * wTop * 0.1, tT + 0.04); ctx.closePath(); ctx.fill(); }
      // lapels: darker seam + lapel shapes
      for (const s of [-1, 1]) {
        ctx.fillStyle = shade(topC, -0.08); ctx.beginPath(); ctx.moveTo(s * wTop * 0.22, tT); ctx.lineTo(s * wTop * 0.32, tT + 0.05); ctx.lineTo(s * wTop * 0.2, tT + 0.07); ctx.lineTo(s * 0.006, vy + 0.03); ctx.lineTo(s * wTop * 0.17, tT + 0.0); ctx.closePath(); ctx.fill();
        taper(ctx, [s * wTop * 0.22, tT], [s * wTop * 0.12, (tT + vy) / 2 + 0.02], [s * 0.004, vy + 0.035], sp * 1.1, seam, 0.6);
      }
      if (o.outfit !== 'coat' || true) { ctx.fillStyle = seam; ctx.fillRect(-sp / 2, vy + 0.03, sp, tB - vy); }
      if (o.pocket) { ctx.fillStyle = '#F4F0EA'; ctx.beginPath(); ctx.moveTo(-wTop * 0.38, tT + 0.085); ctx.lineTo(-wTop * 0.36, tT + 0.068); ctx.lineTo(-wTop * 0.32, tT + 0.078); ctx.lineTo(-wTop * 0.28, tT + 0.066); ctx.lineTo(-wTop * 0.25, tT + 0.085); ctx.closePath(); ctx.fill();
        ctx.fillStyle = seam; ctx.fillRect(-wTop * 0.4, tT + 0.085, wTop * 0.17, sp); }
      ctx.fillStyle = seam; for (const s of [-1, 1]) ctx.fillRect(s * wTop * 0.3 - wTop * 0.09, tT + 0.2, wTop * 0.18, sp); // hip pocket flaps
      if (o.outfit === 'jacket' || o.outfit === 'suit') for (let i = 0; i < 2; i++) circle(ctx, sp * 2.5, vy + 0.05 + i * 0.05, Math.max(1.3 / Hp, 0.005), shade(topC, -0.35));
    } else if (o.outfit === 'dress') {
      ctx.fillStyle = seam; ctx.fillRect(-wBot, tT + 0.12, wBot * 2, sp * 1.2); // waist seam
      ctx.fillStyle = shade(topC, 0.08); ctx.beginPath(); ctx.ellipse(0, tT, wTop * 0.2, 0.03, 0, 0, Math.PI); ctx.fill();
      taper(ctx, [-wTop * 0.2, tT + 0.16], [-wTop * 0.26, tB - 0.06], [-wTop * 0.34, tB], sp * 1.4, seam, 0.3);
      taper(ctx, [wTop * 0.18, tT + 0.16], [wTop * 0.24, tB - 0.06], [wTop * 0.3, tB], sp * 1.4, seam, 0.3);
    } else { // shirt / tunic / polo
      ctx.fillStyle = shade(topC, 0.1);
      if (o.collar) for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, tT + 0.045); ctx.lineTo(s * wTop * 0.24, tT - 0.002); ctx.lineTo(s * wTop * 0.13, tT + 0.04); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = seam; ctx.fillRect(-sp / 2, tT + 0.04, sp, 0.1); // placket
      circle(ctx, sp * 2.5, tT + 0.07, Math.max(1.2 / Hp, 0.0045), seam);
      if (o.outfit === 'tunic' || child) { ctx.fillStyle = o.belt || '#5A3A26'; ctx.fillRect(-wBot / 2, tB - 0.065, wBot, 0.022); ctx.fillStyle = '#D8A83A'; ctx.fillRect(-0.016, tB - 0.068, 0.032, 0.028); ctx.fillStyle = o.belt || '#5A3A26'; ctx.fillRect(-0.008, tB - 0.06, 0.016, 0.012); }
      else { ctx.fillStyle = seam; ctx.fillRect(-wBot / 2, tB - sp * 1.5, wBot, sp * 1.5); }
    }
  } else { ctx.fillStyle = seam; ctx.fillRect(-sp / 2, tT + 0.03, sp, tB - tT); }
  // body side shade (strong-light sets)
  if (o.bodyShade) { ctx.fillStyle = rgba('#000000', o.bodyShade); ctx.fillRect(o.keyLeft ? wTop * 0.32 : -wBot, tT, wBot * 0.25, 1); }
  ctx.restore();
  // bag strap
  if (o.bag && !back) { taper(ctx, [-wTop * 0.42, tT + 0.005], [0, tT + 0.12], [wTop * 0.45, tB - 0.03], Math.max(3 / Hp, 0.014), '#5A3A26', 0.9); ctx.fillStyle = '#6E4A30'; ctx.beginPath(); ctx.roundRect(wTop * 0.36, tB - 0.06, 0.07, 0.06, 0.01); ctx.fill(); }
  // arms (sleeves = round capsules in top colour; cuffs; 5-finger hands)
  const sleeve = o.outfit === 'dress' && !o.sleeveC ? shade(topC, -0.04) : (o.sleeveC || topC);
  const armW = child ? 0.06 : 0.068;
  const armNames = [o.armL || (o.arm === 'point' || o.arm === 'wave' || o.arm === 'tip' || o.arm === 'chin' ? (o.armSide === 'left' ? o.arm : 'down') : o.arm === 'camera' || o.arm === 'hold' || o.arm === 'hips' ? o.arm : 'down'),
                    o.armR || (o.arm === 'point' || o.arm === 'wave' || o.arm === 'tip' || o.arm === 'chin' ? (o.armSide === 'left' ? 'down' : o.arm) : o.arm === 'camera' || o.arm === 'hold' || o.arm === 'hips' ? o.arm : 'down')];
  const arms = [-1, 1].map((s, i) => typeof armNames[i] === 'object' ? armNames[i] : armPose(armNames[i], s, L, pf, true));
  const handS = (child ? 0.33 * h : 0.3 * h);
  // draw the raised arms last so they read over the torso
  const order = [0, 1].sort((a, b) => (arms[a].pts[2][1] < L.shY ? 1 : 0) - (arms[b].pts[2][1] < L.shY ? 1 : 0));
  // head first if arms go over face (chin/hold): draw head before arms
  const head = () => {
    const ht = -1, hcx = 0;
    ctx.save();
    if (o.headTilt) { ctx.translate(0, tT); ctx.rotate(o.headTilt); ctx.translate(0, -tT); }
    // collar under chin
    drawHead(ctx, hcx + (dir * 0.006), ht, h, o);
    ctx.restore();
  };
  head();
  for (const i of order) {
    const a = arms[i], s = i === 0 ? -1 : 1;
    const [sh, el, wr] = a.pts;
    capsule(ctx, [sh, el, wr], armW, sleeve);
    // fold seam at elbow + cuff
    const cuffC = o.outfit === 'suit' || o.outfit === 'jacket' ? o.shirtC : shade(sleeve, -0.12);
    const dx = wr[0] - el[0], dy = wr[1] - el[1], dl = Math.hypot(dx, dy) || 1;
    capsule(ctx, [[wr[0] - dx / dl * 0.012, wr[1] - dy / dl * 0.012], [wr[0], wr[1]]], armW * 0.96, cuffC);
    if (Hp > 140) taper(ctx, [el[0] - s * armW * 0.3, el[1] - 0.01], [el[0], el[1] + 0.004], [el[0] + s * armW * 0.25, el[1] - 0.004], Math.max(2 / Hp, 0.005), shade(sleeve, -0.22), 0.3);
    const ang = a.ha ?? Math.atan2(dy, dx);
    drawHand(ctx, wr[0] + dx / dl * 0.008, wr[1] + dy / dl * 0.008, handS, ang, o.skin, { side: -s * (a.ha !== undefined && Math.sin(a.ha) < 0 ? -1 : 1), kind: a.kind || 'open', px: o.px });
  }
  if (o.arm === 'camera' && !back) { // period box camera held at the chest
    const cxm = (arms[0].pts[2][0] + arms[1].pts[2][0]) / 2, cym = (arms[0].pts[2][1] + arms[1].pts[2][1]) / 2 - 0.035;
    ctx.beginPath(); ctx.roundRect(cxm - 0.06, cym - 0.035, 0.12, 0.075, 0.008); ctx.fillStyle = '#2E2A2C'; ctx.fill();
    ctx.fillStyle = '#46403E'; ctx.fillRect(cxm - 0.06, cym - 0.035, 0.12, 0.016);
    circle(ctx, cxm, cym + 0.008, 0.024, '#5A5458'); circle(ctx, cxm, cym + 0.008, 0.015, '#1A1A22'); circle(ctx, cxm - 0.005, cym + 0.003, 0.004, '#C8D0E0');
  }
  if (o.prop) o.prop(ctx, arms, L, o);
  ctx.restore();
}

// Lustig preset (SHOTS.md character design)
export const LUSTIG = {
  seed: 1890, skin: '#E2B08E', hair: '#3A2A20', hairStyle: 'slick', iris: '#5E4A3A', outfit: 'suit', vest: true, vestC: '#2C2F38',
  top: '#3B3F4A', bottom: '#2C2F38', shoes: '#2A2222', shirtC: '#F2EDE4', tie: '#7A2230', pocket: true, moustache: true, scar: true,
  hat: 'homburg', hatColor: '#6A6A70', hatBand: '#26242A', mood: 'smug', bag: false, beard: false, collar: true,
};
export function drawLustig(ctx, x, footY, heightPx, opts = {}) { return drawPerson(ctx, x, footY, heightPx, { ...LUSTIG, ...opts }); }
