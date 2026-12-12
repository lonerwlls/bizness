// Builder A — daylight Paris pieces for s2_tower and s3_crowd (part2 rules 22–28: lineless, flat, haze by value).
import { W, H, mulberry32, circle, ellipse, poly, rrect, framePlate, drawFramePlate, mix } from './lib.js';
import { drawTower } from './a_tower.js';

function cloud(c, x, y, w, top = '#F4F5F7', band = '#D5DCE6') {
  const h = w * 0.32, lobes = [[-0.32, 0, 0.2], [-0.1, -0.35, 0.26], [0.16, -0.2, 0.22], [0.36, 0.02, 0.16]];
  const sh = (dy, col) => { c.fillStyle = col; c.beginPath(); for (const [lx, ly, lr] of lobes) { c.moveTo(x + lx * w + lr * w, y + ly * h + dy); c.arc(x + lx * w, y + ly * h + dy, lr * w, 0, Math.PI * 2); } c.rect(x - 0.48 * w, y - 0.05 * h + dy, 0.96 * w, 0.2 * h); c.fill(); };
  c.save(); c.beginPath(); c.rect(x - w, y - 2 * h, 2 * w, 2 * h + 0.15 * h); c.clip(); sh(0, band); c.restore();
  c.save(); c.beginPath(); c.rect(x - w, y - 2 * h, 2 * w, 2 * h - 0.02 * h); c.clip(); sh(-0.12 * h, top); c.restore();
}
export function drawParisSky(ctx) {
  drawFramePlate(ctx, framePlate('a_parisSky', (c) => {
    const g = c.createLinearGradient(0, -64, 0, H + 64); g.addColorStop(0, '#8AA8CA'); g.addColorStop(1, '#9CB8D8');
    c.fillStyle = g; c.fillRect(-64, -64, W + 128, H + 128);
    cloud(c, 260, 260, 360); cloud(c, 1660, 170, 300); cloud(c, 1420, 520, 220); cloud(c, 520, 640, 240); cloud(c, 1780, 820, 280);
  }));
}
export function drawGlint(ctx, x, y, s, rot) {
  if (s <= 0.5) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.globalAlpha = 0.35; circle(ctx, 0, 0, s * 0.45, '#FFF8E6'); ctx.globalAlpha = 1;
  ctx.beginPath(); const k = 0.13;
  ctx.moveTo(0, -s); ctx.quadraticCurveTo(s * k, -s * k, s, 0); ctx.quadraticCurveTo(s * k, s * k, 0, s); ctx.quadraticCurveTo(-s * k, s * k, -s, 0); ctx.quadraticCurveTo(-s * k, -s * k, 0, -s);
  ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.restore();
}

// ---------- Haussmann rooftop band (sits in front of the tower foot in s2) ----------
function haussmann(c, x, w, roofY, r, tone) {
  const fac = ['#DDD0B6', '#D6C8AC', '#E3D7BF'][tone % 3], facS = mix(fac, '#8C7E6A', 0.28);
  const mans = roofY + 70, bottom = H + 70;
  // facade
  c.fillStyle = fac; c.fillRect(x, mans, w, bottom - mans);
  c.fillStyle = facS; c.fillRect(x + w - w * 0.08, mans, w * 0.08, bottom - mans);
  // cornice + balcony rail
  c.fillStyle = '#EDE3CE'; c.fillRect(x - 4, mans - 6, w + 8, 10);
  c.fillStyle = '#3A3A40'; c.fillRect(x + 6, mans + 72, w - 12, 6);
  // windows (two storeys visible)
  const nw = Math.max(2, Math.round(w / 62)), gap = w / nw;
  for (let row = 0; row < 3; row++) for (let i = 0; i < nw; i++) {
    const wx = x + gap * i + gap * 0.28, wy = mans + 22 + row * 118, ww = gap * 0.44, wh = row ? 80 : 48;
    c.fillStyle = '#F2EADA'; c.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
    c.fillStyle = '#3E4A5A'; c.fillRect(wx, wy, ww, wh);
    c.fillStyle = '#F2EADA'; c.fillRect(wx + ww / 2 - 1.5, wy, 3, wh);
    if (row) { c.fillStyle = '#3A3A40'; c.fillRect(wx - 6, wy + wh - 18, ww + 12, 4); }
  }
  // zinc mansard
  poly(c, [[x - 2, mans], [x + w + 2, mans], [x + w - 18, roofY], [x + 18, roofY]], '#7D8796');
  poly(c, [[x + w * 0.62, mans], [x + w + 2, mans], [x + w - 18, roofY], [x + w * 0.62, roofY]], '#69737F');
  c.fillStyle = '#5E6874'; c.fillRect(x + 14, roofY - 5, w - 28, 6);
  // dormers
  for (let i = 0; i < nw; i++) {
    const dx = x + gap * i + gap * 0.3, dw = gap * 0.4;
    poly(c, [[dx - 4, mans - 6], [dx + dw + 4, mans - 6], [dx + dw + 4, mans - 46], [dx + dw / 2, mans - 64], [dx - 4, mans - 46]], '#E6DCC6');
    c.fillStyle = '#3E4A5A'; c.fillRect(dx + 3, mans - 44, dw - 6, 34);
  }
  // chimney stacks with terracotta pots
  for (const cxk of [0.18, 0.74]) {
    if (r() < 0.25) continue;
    const sx = x + w * cxk, sw = 46 + r() * 30, sh = 40 + r() * 26;
    c.fillStyle = '#CDBB9C'; c.fillRect(sx, roofY - sh, sw, sh + 4);
    c.fillStyle = '#B5A586'; c.fillRect(sx + sw * 0.7, roofY - sh, sw * 0.3, sh + 4);
    for (let k = 0; k < Math.floor(sw / 14); k++) { c.fillStyle = k % 2 ? '#B5654A' : '#C27354'; c.fillRect(sx + 4 + k * 14, roofY - sh - 14, 9, 14); }
  }
}
export function drawRooftops(ctx) {
  drawFramePlate(ctx, framePlate('a_roofs', (c) => {
    const r = mulberry32(808); let x = -70, i = 0;
    while (x < W + 70) { const w = 200 + r() * 150, ry = 860 + r() * 50; haussmann(c, x, w, ry, r, i++); x += w; }
  }));
}
function treeClump(c, x, y, rad, r, cols = ['#4A723E', '#5A8646', '#6E9662']) {
  const pts = []; for (let i = 0; i < 9; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * rad * 0.7; pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 0.75, rad * (0.35 + r() * 0.25)]); }
  for (const [px, py, pr] of pts) circle(c, px, py, pr, cols[0]);
  for (const [px, py, pr] of pts) circle(c, px - pr * 0.12, py - pr * 0.16, pr * 0.78, cols[1]);
  for (const [px, py, pr] of pts.slice(0, 5)) circle(c, px - pr * 0.3, py - pr * 0.34, pr * 0.42, cols[2]);
}
export function drawFGTrees(ctx) {
  drawFramePlate(ctx, framePlate('a_fgtrees', (c) => {
    const r = mulberry32(99);
    c.fillStyle = '#523A2A'; c.fillRect(150, 980, 34, 200); c.fillRect(1760, 1000, 34, 200);
    treeClump(c, 120, 930, 300, r); treeClump(c, 330, 1030, 200, r); treeClump(c, 1790, 950, 280, r); treeClump(c, 1600, 1060, 170, r);
  }));
}

// ---------- s3 crowd set ----------
function setBack(c) {
  const g = c.createLinearGradient(0, -64, 0, 720); g.addColorStop(0, '#8AA8CA'); g.addColorStop(1, '#A8C0DA');
  c.fillStyle = g; c.fillRect(-64, -64, W + 128, 800);
  cloud(c, 760, 430, 260, '#F2F4F6', '#D9E0E8'); cloud(c, 1210, 360, 210, '#F2F4F6', '#D9E0E8');
  // far skyline (Trocadéro-ish), hazed toward the sky
  const far = '#B9C3CE', far2 = '#AEB9C6', r = mulberry32(5);
  c.fillStyle = far; c.fillRect(-64, 610, W + 128, 110);
  for (let x = -64; x < W + 64; x += 90 + r() * 70) { const h = 40 + r() * 50; c.fillStyle = r() < 0.5 ? far : far2; c.fillRect(x, 610 - h, 80 + r() * 60, h + 4); }
  poly(c, [[860, 560], [900, 520], [1020, 520], [1060, 560]], far2); c.fillStyle = far2; c.fillRect(840, 556, 240, 60); // pavilion
  // tree line
  const tr = mulberry32(6);
  for (let x = -80; x < W + 80; x += 46) treeClump(c, x, 650 + tr() * 16, 60 + tr() * 30, tr, ['#7E9A80', '#89A588', '#97B193']);
}
function setGround(c) {
  const g = c.createLinearGradient(0, 700, 0, H + 64); g.addColorStop(0, '#DCCFB2'); g.addColorStop(1, '#C8B696');
  c.fillStyle = g; c.fillRect(-64, 696, W + 128, H + 64 - 696);
  const r = mulberry32(17);
  for (let i = 0; i < 2600; i++) {
    const y = 700 + Math.pow(r(), 0.8) * (H + 64 - 700), x = -64 + r() * (W + 128), s = 0.6 + (y - 700) / 380 * 2.2 * r();
    c.globalAlpha = 0.25 + r() * 0.35; ellipse(c, x, y, s * 1.4, s * 0.8, r() < 0.55 ? '#A8967A' : '#EEE4CE');
  }
  c.globalAlpha = 1;
  // a slightly darker trodden band and a kerb toward the lawn line at the back
  c.globalAlpha = 0.18; c.fillStyle = '#9C8A6C'; c.fillRect(-64, 905, W + 128, 70); c.globalAlpha = 1;
  c.fillStyle = '#BFB197'; c.fillRect(-64, 700, W + 128, 6);
}
function pier(ctx, x, y, w) {
  // dressed-stone pier where a leg meets the ground
  const h = w * 0.16;
  ctx.fillStyle = '#CFC6AE'; ctx.fillRect(x - w / 2, y - h, w, h + 6);
  ctx.fillStyle = '#BEB49A'; ctx.fillRect(x + w * 0.22, y - h, w * 0.28, h + 6);
  ctx.fillStyle = '#E4DDC8'; ctx.fillRect(x - w / 2 - 6, y - h - 10, w + 12, 12);
  ctx.fillStyle = '#B4AA90'; ctx.fillRect(x - w / 2, y - h * 0.45, w, 2);
}
export function drawCrowdSet(ctx, lf, pan) {
  ctx.save(); ctx.translate(pan * 0.25, 0); drawFramePlate(ctx, framePlate('a_crowdBack', setBack)); ctx.restore();
  const tx = 960 + pan * 0.6, tb = 706, th = 3400;
  drawTower(ctx, tx, tb, th, { grade: 'day', detail: 1 });
  pier(ctx, tx - 0.152 * th, tb, 0.085 * th); pier(ctx, tx + 0.152 * th, tb, 0.085 * th);
  ctx.save(); ctx.translate(pan, 0); drawFramePlate(ctx, framePlate('a_crowdGround', setGround)); ctx.restore();
}

// ---------- tourists ----------
const SK = ['#E6BA96', '#D29E7A', '#AE7A5A', '#F2C6A6', '#CE9A72', '#8A5A3E', '#EAC2A2'];
const HR = ['#3A2A20', '#1E1A18', '#7A4A2A', '#C89A5A', '#5A3A2A', '#9A9A9A', '#2A2220'];
const TP = ['#C8553D', '#3A6EA5', '#E0B84A', '#5A8A5A', '#8A4A7A', '#F2EDE6', '#2F3A4A', '#D98C5F', '#863A46', '#4E7FA0'];
const BT = ['#3A4656', '#2C2F38', '#7A6A55', '#4A5A7A', '#5A4A3E', '#D6CEB6'];
function P(i, x, y, h, o) {
  return { x, y, h, walk: o.walk || 0, o: { seed: 300 + i, skin: SK[i % SK.length], hair: HR[(i * 3) % HR.length], top: TP[(i * 7) % TP.length], bottom: BT[(i * 5) % BT.length],
    shoes: '#3A2622', hat: 'none', facing: 'front', mood: 'awe', arm: 'down', child: false, shadow: false, ...o } };
}
export const CROWD = [
  // back row (by the piers)
  P(0, 250, 772, 200, { facing: 'back', arm: 'camera' }), P(1, 470, 768, 196, { facing: 'right', walk: 1.6, mood: 'happy' }), P(2, 700, 776, 204, { facing: 'back' }),
  P(3, 1150, 770, 198, { facing: 'back', arm: 'point' }), P(4, 1330, 774, 186, { facing: 'front', mood: 'happy', hat: 'cap' }), P(5, 1620, 772, 200, { facing: 'left', walk: -1.4 }),
  P(6, 1235, 776, 140, { facing: 'back', child: true }),
  // middle row
  P(7, 120, 872, 262, { facing: 'front', mood: 'awe', hat: 'beret' }), P(8, 560, 868, 258, { facing: 'back', arm: 'point' }), P(9, 880, 876, 266, { facing: 'right', walk: 2.0, mood: 'neutral' }),
  P(10, 1460, 870, 256, { facing: 'back', arm: 'camera' }), P(11, 1760, 874, 262, { facing: 'front', mood: 'happy', arm: 'wave' }), P(12, 650, 878, 182, { facing: 'front', child: true, mood: 'surprised', arm: 'point' }),
  // front row
  P(13, 400, 1000, 330, { facing: 'front', mood: 'awe', arm: 'point', hat: 'fedora' }), P(14, 1080, 1006, 340, { facing: 'back', arm: 'camera' }), P(15, 1330, 998, 236, { facing: 'front', child: true, mood: 'happy', arm: 'wave' }),
  P(16, 1640, 1004, 332, { facing: 'front', mood: 'smug' }),
].sort((a, b) => a.y - b.y);

export function drawPigeon(ctx, x, y, s, dir = 1, state = 'stand') {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  const body = '#848A94', wing = '#6E747E', head = '#7A808A';
  if (state === 'flyUp' || state === 'flyDown') {
    ellipse(ctx, 0, -s * 0.3, s * 0.5, s * 0.2, body);
    const wy = state === 'flyUp' ? -s * 0.9 : s * 0.25;
    poly(ctx, [[-s * 0.2, -s * 0.35], [s * 0.15, -s * 0.35], [-s * 0.15, wy]], wing);
    poly(ctx, [[-s * 0.5, -s * 0.3], [-s * 0.78, -s * 0.42], [-s * 0.74, -s * 0.18]], wing);
    circle(ctx, s * 0.52, -s * 0.4, s * 0.15, head); poly(ctx, [[s * 0.64, -s * 0.42], [s * 0.78, -s * 0.38], [s * 0.64, -s * 0.34]], '#D9A066');
  } else {
    const peck = state === 'peck';
    ctx.fillStyle = '#C98A7A'; ctx.fillRect(-s * 0.06, -s * 0.18, s * 0.05, s * 0.18); ctx.fillRect(s * 0.06, -s * 0.18, s * 0.05, s * 0.18);
    poly(ctx, [[-s * 0.45, -s * 0.42], [-s * 0.78, -s * 0.52], [-s * 0.7, -s * 0.32]], wing);
    ellipse(ctx, 0, -s * 0.4, s * 0.48, s * 0.25, body);
    ellipse(ctx, -s * 0.08, -s * 0.45, s * 0.3, s * 0.14, wing);
    const hx = peck ? s * 0.48 : s * 0.4, hy = peck ? -s * 0.16 : -s * 0.72;
    poly(ctx, [[s * 0.22, -s * 0.5], [s * 0.38, -s * 0.36], [hx, hy + s * 0.06], [hx - s * 0.12, hy]], '#6F8A7E');
    circle(ctx, hx, hy, s * 0.15, head);
    poly(ctx, [[hx + s * 0.12, hy - s * 0.02], [hx + s * 0.27, hy + (peck ? s * 0.1 : s * 0.03)], [hx + s * 0.12, hy + s * 0.06]], '#D9A066');
    circle(ctx, hx + s * 0.04, hy - s * 0.03, s * 0.035, '#1A1612');
  }
  ctx.restore();
}
