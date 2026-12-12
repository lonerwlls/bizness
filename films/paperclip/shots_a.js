// Shots 1–13: hook, rewind to Montreal, the listing, the fish pen.
import { W, H, FPS, framePlate, drawFramePlate, plate, circle, ellipse, poly, rrect, shade, rgba, mulberry32, clamp01, lerp, easeInOutSine, easeOutCubic, dollyScale, popOvershootScale, contactShadow, drawMotes } from '../../kits/rover/engine/engine/lib.js';
import { drawPerson, drawHand } from '../../kits/rover/engine/engine/b_char.js';
import { glint, glintField } from '../../kits/rover/engine/engine/c_docs.js';
import { drawGlobe, spaceSky, spaceNebula, spaceProps, PLACES } from './globe.js';
import { cam, KYLE, drawKyle, inHand, blinkAt, pop, puff, callout, mapPin, apartment, studyWall, driftClouds, birds, canadaFlag } from './common.js';
import { paperclip, farmhouse, prairieSky, flatCloud, fields, treeBlob, woodTop, wallet, calendar, laptop, fishPen, RED, skyline } from './props.js';

const U = (lf, S) => lf / Math.max(1, S.dur - 1);

// ---------------- s01: the paperclip on a desk ----------------
function deskPlate(c) {
  woodTop(c, -64, '#A06E46');
  // notebook + pencil at the edges
  c.save(); c.translate(1620, 180); c.rotate(0.18); rrect(c, -220, -160, 440, 320, 10, '#3E6E96'); c.fillStyle = '#E8E0D0'; c.fillRect(-200, -160, 12, 320); c.restore();
  c.save(); c.translate(320, 900); c.rotate(-0.4); rrect(c, -260, -16, 480, 32, 6, '#F2C22E'); poly(c, [[220, -16], [270, 0], [220, 16]], '#E8C9A0'); poly(c, [[255, -5], [270, 0], [255, 5]], '#2A2A30'); rrect(c, -290, -16, 40, 32, 6, '#E07A8A'); c.restore();
  c.save(); c.translate(260, 200); c.rotate(-0.1); rrect(c, -110, -110, 220, 220, 4, '#F7E07A'); c.fillStyle = '#E8CF5E'; c.fillRect(-110, -110, 220, 26); c.restore();
}
const s01_clip = {
  vignette: 'standard',
  draw(ctx, lf, S) {
    const u = U(lf, S), z = 1 + 0.07 * easeInOutSine(u);
    ctx.save(); cam(ctx, z, -20 * u, 10 * u); drawFramePlate(ctx, framePlate('p_desk', deskPlate));
    paperclip(ctx, 960, 560, 720, -0.42);
    ctx.restore();
    const d = lf - (S.cue.red ?? 30);
    if (d >= 0 && d < 12) glint(ctx, 1060, 300, 60 * Math.sin(Math.PI * d / 12), 1);
    drawMotes(ctx, lf, { seed: 11, n: 12, color: '#FFF1D6', alpha: 0.35 });
  },
};

// ---------------- s02: the farmhouse ----------------
function prairiePlate(c) {
  prairieSky(c);
  flatCloud(c, 300, 200, 1.1); flatCloud(c, 1500, 150, 1.4); flatCloud(c, 1000, 300, 0.7, '#F4F8FC');
  fields(c, 760);
  for (const [x, s] of [[150, 1.3], [260, 1.0], [1700, 1.4], [1820, 1.1], [520, 0.6], [1400, 0.6]]) treeBlob(c, x, 790, s, '#5E9A4E');
}
const s02_house = {
  vignette: 'bright',
  draw(ctx, lf, S) {
    const u = U(lf, S);
    ctx.save(); cam(ctx, 1.02 + 0.02 * u, 30 - 40 * u, 0, 0.6); drawFramePlate(ctx, framePlate('p_prairie', prairiePlate)); ctx.restore();
    ctx.save(); cam(ctx, 1.01 + 0.02 * u, 30 - 40 * u, 0, 0.6); driftClouds(ctx, lf, { seed: 2, n: 3, y0: 60, y1: 230, speed: 22 }); birds(ctx, lf, { seed: 2, y: 260 }); ctx.restore();
    ctx.save(); cam(ctx, 1.0 + 0.05 * u, 30 - 60 * u, 0);
    canadaFlag(ctx, 1500, 900, 520, lf);
    farmhouse(ctx, 960, 900, 760);
    // little fence
    ctx.fillStyle = '#F2EDE6'; for (let x = 200; x < 1760; x += 60) { if (x > 640 && x < 1280) continue; ctx.fillRect(x, 870, 12, 70); } ctx.fillRect(200, 890, 440, 10); ctx.fillRect(1280, 890, 480, 10);
    ctx.restore();
  },
};

// ---------------- s03: paperclip -> house ----------------
function cardsPlate(c) {
  c.fillStyle = '#E9DCC4'; c.fillRect(-64, -64, W + 128, H + 128);
  c.fillStyle = '#E2D3B8'; for (let y = -64; y < H + 64; y += 48) c.fillRect(-64, y, W + 128, 20);
}
function polaroid(ctx, x, y, w, h, rot, inner) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.save(); ctx.shadowColor = 'rgba(40,25,10,0.3)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12; rrect(ctx, -w / 2, -h / 2, w, h, 8, '#FBF7F0'); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(-w / 2 + 30, -h / 2 + 30, w - 60, h - 130); ctx.clip(); ctx.translate(-w / 2 + 30, -h / 2 + 30); inner(ctx, w - 60, h - 130); ctx.restore();
  rrect(ctx, -30, -h / 2 - 18, 60, 36, 4, 'rgba(240,226,170,0.85)');
  ctx.restore();
}
const s03_vs = {
  vignette: 'bright',
  draw(ctx, lf, S) {
    const u = U(lf, S);
    ctx.save(); cam(ctx, 1.0 + 0.03 * u, 0, 0); drawFramePlate(ctx, framePlate('p_cards', cardsPlate));
    polaroid(ctx, 520, 560, 560, 640, -0.05, (c, w, h) => { c.fillStyle = '#B98A5E'; c.fillRect(0, 0, w, h); paperclip(c, w / 2, h / 2, 380, -0.35); });
    const k = pop(lf, 0);
    polaroid(ctx, 1400, 540, 560, 640, 0.04, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7FB2E6'); g.addColorStop(1, '#CFE6F5'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#9CC26A'; c.fillRect(0, h * 0.72, w, h); farmhouse(c, w / 2, h * 0.86, 330); });
    // arrow arcing from clip to house
    const d = lf - (S.cue.trade ?? 16);
    if (d >= 0) {
      const p = easeOutCubic(clamp01(d / 8));
      ctx.save(); ctx.strokeStyle = '#E23A2E'; ctx.lineWidth = 22; ctx.lineCap = 'round';
      const a = [760, 250], b = [1160, 250], m = [960, 120], N = 30;
      ctx.beginPath(); for (let i = 0; i <= N * p; i++) { const t = i / N, q = 1 - t; const x = q * q * a[0] + 2 * q * t * m[0] + t * t * b[0], y = q * q * a[1] + 2 * q * t * m[1] + t * t * b[1]; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
      if (p > 0.95) { ctx.fillStyle = '#E23A2E'; poly(ctx, [[1200, 280], [1120, 290], [1170, 215]]); ctx.fill(); }
      ctx.restore();
    }
    ctx.restore();
  },
};

// ---------------- s04: no money ----------------
const s04_nomoney = {
  vignette: 'standard',
  draw(ctx, lf, S) {
    const u = U(lf, S);
    ctx.save(); cam(ctx, 1.04 + 0.04 * u, 0, 0); drawFramePlate(ctx, framePlate('p_wood2', (c) => woodTop(c, -64, '#8E5E3C')));
    wallet(ctx, 960, 560, 1.25);
    // a moth flutters out
    const t = lf / FPS, mx = 960 + Math.sin(t * 5) * 60 + t * 160, my = 470 - t * 340, flap = Math.floor(lf / 2) % 2;
    ctx.save(); ctx.translate(mx, my); ellipse(ctx, 0, 0, 10, 26, '#8E8478');
    ellipse(ctx, -24, -6, 26, flap ? 10 : 22, '#B5AA9A', -0.4); ellipse(ctx, 24, -6, 26, flap ? 10 : 22, '#B5AA9A', 0.4); ctx.restore();
    ctx.restore();
  },
};

// ---------------- s05: one year ----------------
const s05_year = {
  vignette: 'standard',
  draw(ctx, lf, S) {
    const u = U(lf, S);
    ctx.save(); cam(ctx, 1.0 + 0.03 * u, 0, 0); drawFramePlate(ctx, framePlate('p_study', studyWall));
    const d = lf - (S.cue.year ?? 14);
    calendar(ctx, 960, 560, 1.15, { m: 'ИЮЛЬ', y: '2005' }, { flip: clamp01(d / 9), next: { m: 'ИЮЛЬ', y: '2006' } });
    ctx.restore();
  },
};

// ---------------- s06: how? ----------------
const s06_how = {
  vignette: 'standard',
  draw(ctx, lf, S) {
    const u = U(lf, S);
    ctx.save(); cam(ctx, 1.06 + 0.03 * u, 0, 0, 0.7); drawFramePlate(ctx, framePlate('p_flat_dusk', (c) => apartment(c, { dusk: true }), { blur: 2 })); ctx.restore();
    ctx.save(); cam(ctx, 1.0 + 0.05 * u, -20 * u, 0);
    drawKyle(ctx, 900, 1500, 1500, { lf, mood: lf > 14 ? 'surprised' : 'neutral', armR: 'hold', gaze: { x: 0.45, y: 0.55 }, headTilt: 0.05, light: 'warm', blink: blinkAt(lf, [30]),
      prop: inHand((c) => paperclip(c, 30, -60, 150, 0.3)) });
    ctx.restore();
  },
};

// ---------------- s07: pull back to the globe + Montreal pin ----------------
const G7 = { cx: 960, cy: 600, R: 430, lon0: -88, lat0: 40 };
const s07_pull = {
  vignette: 'none',
  draw(ctx, lf, S) {
    const u = U(lf, S);
    // slow push toward Montreal after the pull-back lands
    const z = 1 + 0.10 * easeInOutSine(clamp01((lf - 30) / (S.dur - 30)));
    ctx.save(); cam(ctx, 1 + (z - 1) * 0.2, 0, 0); drawFramePlate(ctx, spaceSky('s7')); drawFramePlate(ctx, spaceNebula('s7')); drawFramePlate(ctx, spaceProps('s7')); ctx.restore();
    ctx.save(); cam(ctx, z, -90 * (z - 1) * 10, 40 * (z - 1) * 10);
    const pr = drawGlobe(ctx, { ...G7, lon0: G7.lon0 + 40 * (1 - easeInOutSine(clamp01(lf / 60))) });
    const [mx, my] = pr(...PLACES.montreal);
    mapPin(ctx, mx, my, 1.3, lf - (S.cue.first ?? 62));
    ctx.restore();
    if (lf >= (S.cue.first ?? 62)) {
      const zz = 1 + (z - 1); const sx = (mx - 960) * zz + 960 - 90 * (z - 1) * 10, sy = (my - 540) * zz + 540 + 40 * (z - 1) * 10;
      callout(ctx, 'монреаль', sx + 36, sy - 70, null, { xh: 50 });
      if (lf >= (S.cue.year ?? 105)) callout(ctx, '2005', sx + 36, sy - 6, null, { xh: 42, color: '#F7D27A' });
    }
    // the previous scene shrinking into the globe (pull-back dolly, ~first 22 frames)
    if (lf < 26) {
      const src = framePlate('p_pull_src', (c) => { apartment(c, { dusk: true }); drawKyle(c, 900, 1500, 1500, { lf: 0, mood: 'surprised', armR: 'hold', gaze: { x: 0.45, y: 0.55 }, light: 'warm', prop: inHand((cc) => paperclip(cc, 30, -60, 150, 0.3)) }); });
      const k = dollyScale(lf, 1);
      ctx.save(); ctx.globalAlpha = clamp01(1.4 - lf / 18);
      ctx.translate(lerp(960, 760, clamp01(lf / 20)), lerp(540, 470, clamp01(lf / 20))); ctx.scale(k, k); ctx.translate(-960, -540);
      ctx.drawImage(src, -64, -64);
      ctx.restore();
    }
  },
};

// ---------------- s09: name close-up ----------------
const s09_name = {
  vignette: 'standard',
  draw(ctx, lf, S) {
    const u = U(lf, S), z = 1 + 0.025 * u, dx = -10 + 20 * u;
    ctx.save(); cam(ctx, 1 + (z - 1) * 0.6, dx * 0.4, 0); drawFramePlate(ctx, framePlate('p_flat_dusk_blur', (c) => apartment(c, { dusk: true }), { blur: 3 })); ctx.restore();
    { const g = ctx.createLinearGradient(0, 0, 1100, 0); g.addColorStop(0, 'rgba(30,20,30,0.62)'); g.addColorStop(1, 'rgba(30,20,30,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1100, H); }
    ctx.save(); cam(ctx, z, dx, 0);
    drawKyle(ctx, 1300, 1830, 1650, { lf, mood: 'neutral', gaze: lf < 30 ? { x: -0.2, y: 0.05 } : { x: 0.1, y: 0.05 }, blink: blinkAt(lf, [40]), light: 'warm' });
    ctx.restore();
    callout(ctx, 'кайл макдональд', 90, 330, { x: 1010, y: 470 }, { xh: 52 });
    if (lf >= (S.cue.age ?? 31)) { const k = popOvershootScale(lf - (S.cue.age ?? 31)); ctx.save(); ctx.translate(270, 640); ctx.scale(k, k); callout(ctx, '26 лет', -180, 0, null, { xh: 48, color: '#F7D27A' }); ctx.restore(); }
  },
};

// ---------------- s10: rented flat, no house ----------------
const s10_flat = {
  vignette: 'standard',
  draw(ctx, lf, S) {
    const u = U(lf, S), sad = lf >= (S.cue.nohome ?? 38);
    ctx.save(); cam(ctx, 1.0 + 0.05 * u, 30 * u, 0);
    drawFramePlate(ctx, framePlate('p_flat_day', (c) => apartment(c)));
    // mattress on the floor
    contactShadow(ctx, 1500, 880, 330, 30, 0.25); rrect(ctx, 1180, 800, 640, 80, 18, '#E8E0D0'); rrect(ctx, 1200, 770, 170, 50, 16, '#F7F2EA'); rrect(ctx, 1380, 790, 420, 40, 10, '#6E8FCB');
    const wu = Math.min(1, lf / 28), walking = lf < 28;
    drawKyle(ctx, 820 - 380 * (1 - wu), 900, 560, { lf, facing: walking ? 'right' : 'front', walk: walking ? (lf / 12) % 1 : null, mood: sad ? 'sad' : 'neutral', gaze: sad ? { x: 0, y: 0.4 } : { x: 0.3, y: 0 }, arm: sad ? 'down' : 'down', blink: blinkAt(lf, [20]), shadow: true, headTilt: sad ? 0.05 : 0 });
    ctx.restore();
  },
};

// ---------------- s11: Kyle shows his red paperclip (medium close-up) ----------------
const s11_hand = {
  vignette: 'standard',
  draw(ctx, lf, S) {
    const u = U(lf, S);
    ctx.save(); cam(ctx, 1.06 + 0.02 * u, 0, 0, 0.6); drawFramePlate(ctx, framePlate('p_flat_day_blur2', (c) => apartment(c), { blur: 5 })); ctx.restore();
    ctx.save(); cam(ctx, 1.0 + 0.04 * u, -10 * u, 0);
    drawKyle(ctx, 880, 1500, 1500, { lf, mood: 'happy', armR: 'hold', gaze: { x: 0.45, y: 0.5 }, headTilt: -0.04, blink: blinkAt(lf, [36]), prop: inHand((c) => paperclip(c, 50, -80, 210, 0.35)) });
    ctx.restore();
    const d = lf - (S.cue.clip ?? 29);
    if (d >= 0 && d < 12) glint(ctx, 1130, 400, 50 * Math.sin(Math.PI * d / 12), 1);
  },
};

// ---------------- s12: posting it online ----------------
function screenPage(c, w, h, st) {
  c.fillStyle = '#F4F6FA'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#3E6E96'; c.fillRect(0, 0, w, 62); c.fillStyle = '#FFFFFF'; c.font = '700 30px Inter'; c.textBaseline = 'middle'; c.fillText('объявления', 30, 32);
  circle(c, w - 40, 31, 14, '#F2C22E');
  if (st.posted < 0) { c.fillStyle = '#C9CFD8'; c.fillRect(40, 110, 300, 24); c.fillRect(40, 160, 500, 18); c.fillRect(40, 200, 440, 18); c.fillRect(40, 240, 480, 18); return; }
  rrect(c, 30, 90, 300, 300, 10, '#E8DCC8'); paperclip(c, 180, 240, 220, -0.35);
  c.fillStyle = '#1F2430'; c.font = '700 34px Inter'; c.textBaseline = 'alphabetic';
  const title = 'Обменяю красную скрепку'; c.fillText(title.slice(0, Math.min(title.length, Math.floor(st.posted * 1.6))), 360, 140);
  c.fillStyle = '#5A6070'; c.font = '400 26px Inter'; c.fillText('на что-нибудь побольше', 360, 190); c.fillText('или получше.', 360, 226);
  const pressed = st.click >= 0 && st.click < 4;
  rrect(c, 360, 300, 300, 70, 35, pressed ? '#C2402F' : RED); c.fillStyle = '#FFFFFF'; c.font = '700 28px Inter'; c.textAlign = 'center'; c.fillText(st.click >= 4 ? 'Опубликовано' : 'Опубликовать', 510, 345); c.textAlign = 'left';
  if (st.offer >= 0) { const k = popOvershootScale(st.offer); c.save(); c.translate(w - 170, 470); c.scale(k, k); rrect(c, -140, -36, 280, 72, 14, '#2E7A4E'); c.fillStyle = '#FFFFFF'; c.font = '700 24px Inter'; c.textAlign = 'center'; c.fillText('Новое предложение!', 0, 9); c.restore(); }
  // cursor
  if (st.cur) { const [cx, cy] = st.cur; c.fillStyle = '#1F2430'; poly(c, [[cx, cy], [cx, cy + 40], [cx + 11, cy + 30], [cx + 20, cy + 48], [cx + 27, cy + 44], [cx + 18, cy + 27], [cx + 32, cy + 27]]); c.fill(); }
}
const s12_laptop = {
  vignette: 'standard',
  draw(ctx, lf, S) {
    const u = U(lf, S), z = 1.0 + 0.16 * easeInOutSine(u);
    ctx.save(); cam(ctx, 1.02, 0, 0, 0.5); drawFramePlate(ctx, framePlate('p_flat_day_blur3', (c) => apartment(c), { blur: 4 })); ctx.restore();
    ctx.save(); cam(ctx, z, 0, 30 * u);
    ctx.fillStyle = '#9A6A44'; ctx.fillRect(-200, 880, W + 400, 400); ctx.fillStyle = '#86593A'; ctx.fillRect(-200, 880, W + 400, 14);
    const post = S.cue.post ?? 22, ask = S.cue.ask ?? 58, big = S.cue.bigger ?? 94;
    const tCur = clamp01((lf - post - 10) / Math.max(1, ask - post - 10));
    const st = { posted: lf - post, click: lf - ask, offer: lf - big, cur: lf >= post ? [lerp(820, 520, easeInOutSine(tCur)), lerp(470, 335, easeInOutSine(tCur))] : null };
    laptop(ctx, 960, 900, 1100, (c, w, h) => screenPage(c, w, h, st));
    mugSmall(ctx, 1620, 880);
    ctx.restore();
    ctx.save(); cam(ctx, 1.0 + 0.08 * u, -40 * u, 0, 1.25); drawKyle(ctx, 250, 1700, 1500, { lf, facing: 'back' }); ctx.restore();
  },
};
function mugSmall(ctx, x, y) { contactShadow(ctx, x, y, 70, 10, 0.25); rrect(ctx, x - 55, y - 120, 110, 120, 14, '#E23A2E'); ctx.strokeStyle = '#E23A2E'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(x + 58, y - 62, 28, -1.2, 1.2); ctx.stroke(); ellipse(ctx, x, y - 120, 55, 10, '#5A3424'); }

// ---------------- s13: two women trade a fish pen ----------------
function streetPlate(c) {
  prairieSky(c, { top: '#86B8E8', bot: '#DCEEF8' });
  flatCloud(c, 400, 160, 1.0); flatCloud(c, 1550, 220, 1.2);
  skyline(c, 620, { col: '#B4C4DA', seed: 21, h0: 120, h1: 330 });
  // brick shopfronts
  c.fillStyle = '#B5654E'; c.fillRect(-64, 300, W + 128, 520); c.fillStyle = '#A65A44'; for (let y = 310; y < 800; y += 36) for (let x = -64 + ((y / 36) % 2) * 40; x < W + 64; x += 80) c.fillRect(x, y, 74, 30);
  for (const x of [140, 620, 1100, 1580]) { rrect(c, x, 380, 300, 260, 6, '#F2EDE6'); c.fillStyle = '#8FBCE8'; c.fillRect(x + 16, 396, 268, 228); c.fillStyle = '#F2EDE6'; c.fillRect(x + 146, 396, 8, 228); }
  c.fillStyle = '#2E6E4A'; c.fillRect(-64, 300, W + 128, 40);
  c.fillStyle = '#B8B4AC'; c.fillRect(-64, 820, W + 128, 400); c.fillStyle = '#A8A49C'; for (let x = -64; x < W + 64; x += 160) c.fillRect(x, 820, 6, 400); c.fillStyle = '#9A968E'; c.fillRect(-64, 812, W + 128, 12);
}
const s13_women = {
  vignette: 'bright',
  draw(ctx, lf, S) {
    const u = U(lf, S), gave = S.cue.gave ?? 22, has = lf >= gave + 8;
    ctx.save(); cam(ctx, 1.0 + 0.04 * u, -20 * u, 0); drawFramePlate(ctx, framePlate('p_street', streetPlate)); driftClouds(ctx, lf, { seed: 13, n: 3, y0: 40, y1: 200, speed: 18 }); birds(ctx, lf, { seed: 13, y: 120 });
    const pen = (c) => fishPen(c, 20, -10, 150, -0.2);
    drawKyle(ctx, 620, 960, 600, { lf, mood: has ? 'happy' : 'neutral', facing: 'right', gaze: { x: 0.5, y: 0 }, armR: has ? 'hold' : 'down', shadow: true, prop: has ? inHand(pen) : null });
    drawPerson(ctx, 1180, 960, 560, { seed: 41, lf, hairStyle: 'long', hair: '#C9A15A', outfit: 'dress', top: '#9A5A6E', facing: 'left', gaze: { x: -0.5, y: 0 }, mood: 'happy', armL: !has ? 'hold' : 'down', shadow: true, prop: !has ? inHand(pen, -1) : null });
    drawPerson(ctx, 1460, 960, 540, { seed: 77, lf, hairStyle: 'bob', hair: '#2A2220', outfit: 'jacket', top: '#5A7E4E', shirtC: '#F2EDE4', facing: 'left', gaze: { x: -0.5, y: 0 }, mood: 'happy', armR: 'wave', shadow: true });
    ctx.restore();
  },
};

export const shots = { s01_clip, s02_house, s03_vs, s04_nomoney, s05_year, s06_how, s07_pull, s09_name, s10_flat, s11_hand, s12_laptop, s13_women };
