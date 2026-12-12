// Shots 14–24: the trading chain.
import { W, H, FPS, framePlate, drawFramePlate, circle, ellipse, poly, rrect, shade, rgba, mulberry32, clamp01, lerp, easeInOutSine, easeOutCubic, popOvershootScale, contactShadow, drawMotes, getShakeOffset } from '../../kits/rover/engine/engine/lib.js';
import { drawPerson } from '../../kits/rover/engine/engine/b_char.js';
import { glint, rosette, goldBorder, inkLines } from '../../kits/rover/engine/engine/c_docs.js';
import { drawGlobe, spaceSky, spaceNebula, spaceProps, PLACES } from './globe.js';
import { cam, drawKyle, inHand, blinkAt, pop, puff, callout, mapPin, travelArc, studyWall, driftClouds, birds } from './common.js';
import { paperclip, fishPen, faceKnob, campStove, generator, keg, neonSign, snowmobile, cubeVan, paperSheet, houseKey, snowGlobe, backstagePass, guitar, stampBox, prairieSky, flatCloud, treeBlob, woodTop, skyline, RED } from './props.js';

const U = (lf, S) => lf / Math.max(1, S.dur - 1);
const scaled = (k, fn) => (c) => { c.save(); c.scale(k, k); fn(c); c.restore(); };

// generic trade shot: Kyle holds the old item; at `swap` a puff and the new item pops (held or on the ground)
function trade({ plate, vignette = 'standard', kx: kx0 = 760, fy = 930, kh = 600, oldHeld, newHeld, ground, moodAfter = 'happy', light = 'day', extraBack, extraFront, z1 = 0.05, pan = -30, facing = 'front', sky = null, walkFrom = -1 }) {
  return {
    vignette,
    draw(ctx, lf, S) {
      const u = U(lf, S), sw = S.cue.swap ?? 20, after = lf >= sw;
      const sh = getShakeOffset(lf, sw, { amp: 4, hz: 9, decay: 7, seed: 5 });
      ctx.save(); cam(ctx, 1.0 + z1 * u, pan * u + sh.dx, sh.dy);
      drawFramePlate(ctx, framePlate('t_' + S.id, plate));
      extraBack && extraBack(ctx, lf, S);
      const WALK = 20, wu = Math.min(1, lf / WALK), walking = lf < WALK;
      const kx = kx0 + walkFrom * 360 * (1 - wu);
      sky && sky(ctx, lf);
      const k = popOvershootScale(lf - sw, 1.25);
      let held = null;
      if (!after && oldHeld) held = oldHeld; else if (after && newHeld) held = scaled(k, newHeld);
      const hx0 = kx + kh * 0.12, hy0 = fy - kh * 0.45;
      puff(ctx, ground && !newHeld ? ground.px ?? hx0 + 300 : hx0, ground && !newHeld ? ground.py ?? hy0 : hy0, 70, lf - sw);
      if (ground && after) ground(ctx, lf, k);
      drawKyle(ctx, kx, fy, kh, { lf, light, facing: walking ? (walkFrom < 0 ? 'right' : 'left') : facing, walk: walking ? (lf / 12) % 1 : null, mood: after ? moodAfter : 'neutral', armR: held ? 'hold' : 'down', gaze: held ? { x: 0.4, y: 0.45 } : (ground ? { x: 0.5, y: 0.2 } : { x: 0, y: 0 }), blink: blinkAt(lf, [Math.max(20, S.dur - 16)]), shadow: true, prop: held ? inHand(held) : null });
      extraFront && extraFront(ctx, lf, S);
      ctx.restore();
    },
  };
}

// ---------- backgrounds ----------
function doorPlate(c) {
  c.fillStyle = '#8FA6BE'; c.fillRect(-64, -64, W + 128, H + 128);
  c.fillStyle = 'rgba(0,0,0,0.06)'; for (let y = -64; y < 900; y += 40) c.fillRect(-64, y, W + 128, 5);
  // door + frame
  c.fillStyle = '#F2EDE6'; c.fillRect(1060, 200, 420, 720); rrect(c, 1100, 240, 340, 680, 4, '#2E6E4A'); c.fillStyle = '#285F40'; c.fillRect(1130, 280, 120, 260); c.fillRect(1290, 280, 120, 260); c.fillRect(1130, 590, 120, 280); c.fillRect(1290, 590, 120, 280);
  circle(c, 1400, 600, 18, '#C9A45A');
  // window + lamp
  c.fillStyle = '#F2EDE6'; c.fillRect(300, 260, 380, 360); c.fillStyle = '#B9D3F0'; c.fillRect(320, 280, 340, 320); c.fillStyle = '#F2EDE6'; c.fillRect(484, 280, 12, 320); c.fillRect(320, 434, 340, 12);
  rrect(c, 1560, 380, 60, 90, 10, '#2A2A30'); ellipse(c, 1590, 425, 22, 30, '#FFE7A8');
  // porch floor
  c.fillStyle = '#A07050'; c.fillRect(-64, 920, W + 128, 300); c.fillStyle = '#8A6044'; for (let x = -64; x < W + 64; x += 140) c.fillRect(x, 920, 5, 300);
  c.fillStyle = '#7A5038'; c.fillRect(-64, 912, W + 128, 12);
  rrect(c, 1120, 925, 300, 40, 6, '#B23A34');
}
function campPlate(c) {
  const g = c.createLinearGradient(0, -64, 0, 800); g.addColorStop(0, '#4A3E78'); g.addColorStop(0.6, '#C87A8A'); g.addColorStop(1, '#F6B27A'); c.fillStyle = g; c.fillRect(-64, -64, W + 128, H + 128);
  const pines = (y, col, s, seed) => { const r = mulberry32(seed); for (let x = -64; x < W + 64; x += 70 * s + r() * 40) { const h = (180 + r() * 140) * s; poly(c, [[x - 50 * s, y], [x, y - h], [x + 50 * s, y]], col); } };
  pines(760, '#6E5A86', 0.8, 3); pines(830, '#4A3E66', 1.1, 7);
  c.fillStyle = '#3E4A3A'; c.fillRect(-64, 820, W + 128, 400); c.fillStyle = '#46543F'; c.fillRect(-64, 820, W + 128, 16);
  // tent
  poly(c, [[1260, 900], [1500, 600], [1740, 900]], '#E08A3A'); poly(c, [[1500, 600], [1740, 900], [1620, 900]], '#C2702A'); poly(c, [[1440, 900], [1500, 760], [1560, 900]], '#3A2E2A');
  for (let i = 0; i < 40; i++) { const r = mulberry32(i + 70); circle(c, r() * W, r() * 380, 1 + r() * 1.6, 'rgba(255,255,255,0.7)'); }
}
function garagePlate(c) {
  c.fillStyle = '#9A9AA2'; c.fillRect(-64, -64, W + 128, H + 128);
  c.fillStyle = '#8E8E96'; for (let y = -64; y < 860; y += 90) c.fillRect(-64, y, W + 128, 6);
  rrect(c, 260, 200, 700, 380, 6, '#C9A26E'); c.fillStyle = '#B58E5A'; for (let y = 220; y < 570; y += 30) for (let x = 280; x < 950; x += 30) circle(c, x, y, 3, '#8E6E44');
  // tools on pegboard
  c.fillStyle = '#C24A3A'; c.fillRect(330, 260, 20, 160); rrect(c, 300, 240, 80, 40, 6, '#5A5A64');
  c.fillStyle = '#5A5A64'; c.fillRect(470, 250, 14, 200); circle(c, 477, 250, 26, '#5A5A64'); circle(c, 477, 250, 12, '#C9A26E');
  c.fillStyle = '#E0B440'; rrect(c, 580, 300, 160, 70, 10, '#E0B440'); c.fillStyle = '#2A2A30'; c.fillRect(740, 320, 60, 30);
  c.fillStyle = '#3E6E96'; for (let i = 0; i < 5; i++) c.fillRect(830 + i * 20, 250, 10, 120 - i * 14);
  // shelf + cans
  c.fillStyle = '#7A5A3A'; c.fillRect(1240, 420, 520, 18); for (let i = 0; i < 5; i++) rrect(c, 1270 + i * 95, 330, 70, 90, 6, ['#3E7A4E', '#C24A3A', '#E0B440', '#3E6E96', '#8E3A3A'][i]);
  c.fillStyle = '#6E6E76'; c.fillRect(-64, 860, W + 128, 400); c.fillStyle = '#62626A'; c.fillRect(-64, 852, W + 128, 12); ellipse(c, 1300, 1000, 260, 30, 'rgba(40,40,50,0.25)');
  c.fillStyle = '#2A2A30'; c.fillRect(1400, -64, 4, 180);
}
function barPlate(c) {
  c.fillStyle = '#3A2E4A'; c.fillRect(-64, -64, W + 128, H + 128);
  c.fillStyle = '#433556'; for (let x = -64; x < W + 64; x += 160) c.fillRect(x, -64, 80, 900);
  // string lights
  for (let i = 0; i < 24; i++) { const x = -40 + i * 86, y = 110 + Math.sin(i * 0.7) * 26 + (i % 6) * 0; c.fillStyle = '#2A2230'; c.fillRect(x, y - 30, 2, 30); circle(c, x, y, 11, ['#FFD45A', '#FF8FB8', '#8FE0FF'][i % 3]); circle(c, x, y, 26, 'rgba(255,220,140,0.12)'); }
  c.fillStyle = '#5A3E2E'; c.fillRect(-64, 860, W + 128, 400); c.fillStyle = '#4A3226'; c.fillRect(-64, 852, W + 128, 12);
  // couch
  rrect(c, 120, 640, 560, 230, 30, '#8E3A5A'); rrect(c, 120, 600, 560, 120, 30, '#A84A6E'); rrect(c, 90, 680, 90, 190, 26, '#7A2E4E'); rrect(c, 620, 680, 90, 190, 26, '#7A2E4E');
}
function snowPlate(c) {
  const g = c.createLinearGradient(0, -64, 0, 760); g.addColorStop(0, '#8FB4DE'); g.addColorStop(1, '#E2EEF8'); c.fillStyle = g; c.fillRect(-64, -64, W + 128, H + 128);
  flatCloud(c, 500, 180, 1.2, '#F4F8FC'); flatCloud(c, 1500, 130, 0.9, '#F4F8FC');
  poly(c, [[-64, 760], [300, 420], [620, 700], [900, 380], [1300, 720], [1600, 460], [1984, 760]], '#C2D2E6');
  poly(c, [[300, 420], [380, 494], [340, 500], [300, 470], [260, 500], [230, 484]], '#F4F8FC'); poly(c, [[900, 380], [990, 470], [940, 474], [900, 440], [860, 476], [820, 452]], '#F4F8FC');
  const r = mulberry32(12); for (let x = -40; x < W + 40; x += 90 + r() * 80) { const s = 0.7 + r() * 0.6, y = 780; poly(c, [[x - 46 * s, y], [x, y - 190 * s], [x + 46 * s, y]], '#3E6E5A'); poly(c, [[x - 30 * s, y - 100 * s], [x, y - 190 * s], [x + 30 * s, y - 100 * s]], '#F4F8FC'); }
  c.fillStyle = '#F4F8FC'; c.fillRect(-64, 780, W + 128, 400); c.fillStyle = '#DCE6F2'; for (let i = 0; i < 6; i++) ellipse(c, 200 + i * 330, 900 + (i % 2) * 60, 160, 16, '#E2EAF4');
}
function roadPlate(c) {
  prairieSky(c, { top: '#7FAEE0', bot: '#D6EAF6' });
  flatCloud(c, 300, 160, 1); flatCloud(c, 1300, 220, 1.3);
  poly(c, [[-64, 700], [260, 330], [520, 560], [820, 260], [1150, 600], [1450, 300], [1984, 700]], '#7E8CA8');
  for (const [x, y] of [[260, 330], [820, 260], [1450, 300]]) poly(c, [[x, y], [x + 70, y + 80], [x + 30, y + 70], [x, y + 90], [x - 40, y + 66], [x - 70, y + 80]], '#F4F8FC');
  const r = mulberry32(4); for (let x = -40; x < W + 40; x += 60 + r() * 50) { const s = 0.6 + r() * 0.5; poly(c, [[x - 30 * s, 760], [x, 760 - 150 * s], [x + 30 * s, 760]], '#3E6E4A'); }
  c.fillStyle = '#7AA15A'; c.fillRect(-64, 740, W + 128, 400);
  c.fillStyle = '#5A5A64'; c.fillRect(-64, 860, W + 128, 150); c.fillStyle = '#F2EDE6'; for (let x = -64; x < W + 64; x += 200) c.fillRect(x, 930, 110, 10);
  c.fillStyle = '#6E6E78'; c.fillRect(-64, 852, W + 128, 10);
}
function desertPlate(c) {
  const g = c.createLinearGradient(0, -64, 0, 760); g.addColorStop(0, '#F28A5A'); g.addColorStop(1, '#FCD9A0'); c.fillStyle = g; c.fillRect(-64, -64, W + 128, H + 128);
  circle(c, 1500, 260, 110, '#FFF0C0');
  poly(c, [[-64, 760], [-64, 520], [200, 520], [240, 470], [520, 470], [560, 520], [700, 760]], '#C7704A'); poly(c, [[1200, 760], [1300, 560], [1600, 560], [1660, 500], [1900, 500], [1984, 600], [1984, 760]], '#B8603E');
  c.fillStyle = '#E8B07A'; c.fillRect(-64, 740, W + 128, 400); c.fillStyle = '#DCA06A'; for (let i = 0; i < 8; i++) ellipse(c, 120 + i * 260, 900 + (i % 2) * 70, 90, 10, '#DCA06A');
  // adobe house
  rrect(c, 1180, 470, 520, 300, 8, '#E8C29A'); c.fillStyle = '#D8AE84'; c.fillRect(1560, 470, 140, 300);
  c.fillStyle = '#8E5A3A'; for (let i = 0; i < 6; i++) c.fillRect(1200 + i * 80, 500, 30, 14);
  rrect(c, 1380, 600, 110, 170, [55, 55, 0, 0], '#6E8FCB'); rrect(c, 1240, 560, 90, 90, 6, '#4A6E9A'); rrect(c, 1560, 560, 90, 90, 6, '#4A6E9A');
  // cacti
  const cactus = (x, y, s) => { c.fillStyle = '#4E8E5A'; rrect(c, x - 18 * s, y - 220 * s, 36 * s, 220 * s, 18 * s, '#4E8E5A'); rrect(c, x - 70 * s, y - 160 * s, 28 * s, 90 * s, 14 * s, '#4E8E5A'); c.fillRect(x - 60 * s, y - 90 * s, 50 * s, 22 * s); rrect(c, x + 40 * s, y - 190 * s, 28 * s, 90 * s, 14 * s, '#4E8E5A'); c.fillRect(x + 12 * s, y - 120 * s, 50 * s, 22 * s); c.fillStyle = '#3E7A4E'; c.fillRect(x + 6 * s, y - 210 * s, 8 * s, 200 * s); };
  cactus(260, 800, 1.2); cactus(1000, 780, 0.8); cactus(1820, 820, 1.0);
}
function stagePlate(c) {
  c.fillStyle = '#1E1A2A'; c.fillRect(-64, -64, W + 128, H + 128);
  c.fillStyle = '#6E2234'; for (let x = -64; x < W + 64; x += 90) { c.fillRect(x, -64, 60, 860); } c.fillStyle = '#5A1A2A'; for (let x = -4; x < W + 64; x += 90) c.fillRect(x, -64, 30, 860);
  c.fillStyle = '#2A2434'; c.fillRect(-64, 840, W + 128, 400); c.fillStyle = '#3A3244'; c.fillRect(-64, 832, W + 128, 14);
  // amp + mic stand
  rrect(c, 1320, 560, 300, 280, 10, '#2A2A30'); rrect(c, 1340, 580, 260, 200, 8, '#3A3A42'); for (let y = 600; y < 770; y += 16) c.fillStyle = '#2E2E36', c.fillRect(1350, y, 240, 6); c.fillStyle = '#C9A45A'; c.fillText && 0;
  c.fillStyle = '#9EA4AE'; c.fillRect(1050, 480, 8, 360); ellipse(c, 1054, 840, 60, 10, '#6E747E'); rrect(c, 1040, 450, 30, 50, 12, '#2A2A30');
}
// spotlight cones (drawn over)
function spots(ctx, lf) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const [x, a, col] of [[400, 0.25, 'rgba(255,200,240,0.10)'], [1000, -0.15, 'rgba(255,240,200,0.12)'], [1600, -0.3, 'rgba(200,220,255,0.10)']]) {
    const sway = Math.sin(lf * 0.05 + x) * 0.06; ctx.save(); ctx.translate(x, -40); ctx.rotate(a + sway); ctx.fillStyle = col; poly(ctx, [[-30, 0], [30, 0], [260, 1100], [-260, 1100]]); ctx.fill(); ctx.restore();
  }
  ctx.restore();
}

// ---------- shots ----------
const s14_knob = trade({ plate: doorPlate, vignette: 'standard', kx: 760, oldHeld: (c) => fishPen(c, 20, -10, 150, -0.2), newHeld: (c) => faceKnob(c, 60, 20, 100) });
const s15_stove = trade({ plate: campPlate, vignette: 'standard', light: 'warm', kx: 700, walkFrom: 1, oldHeld: (c) => faceKnob(c, 60, 20, 100),
  ground: Object.assign((ctx, lf, k) => { ctx.save(); ctx.translate(1080, 930); ctx.scale(k, k); campStove(ctx, 0, 0, 230, lf); ctx.restore(); }, { px: 1080, py: 840 }),
  extraFront: (ctx, lf) => { const r = mulberry32(3); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(1080, 830, 0, 1080, 830, 260); g.addColorStop(0, 'rgba(120,180,255,0.18)'); g.addColorStop(1, 'rgba(120,180,255,0)'); ctx.fillStyle = g; ctx.fillRect(800, 560, 560, 560); ctx.restore(); } });
const s16_gen = trade({ plate: garagePlate, vignette: 'standard', kx: 640, oldHeld: (c) => campStove(c, 0, 20, 150, 0, { flame: false }),
  ground: Object.assign((ctx, lf, k) => { ctx.save(); ctx.translate(1180, 960); ctx.scale(k, k); generator(ctx, 0, 0, 380); ctx.restore(); }, { px: 1180, py: 820 }),
  extraBack: (ctx, lf, S) => { const on = lf >= (S.cue.swap ?? 18) + 4; ctx.fillStyle = '#2A2A30'; ctx.fillRect(1400, 110, 4, 20); circle(ctx, 1402, 150, 26, on ? '#FFF2B8' : '#D8D2C4'); if (on) { const g = ctx.createRadialGradient(1402, 150, 0, 1402, 150, 520); g.addColorStop(0, 'rgba(255,240,180,0.45)'); g.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = g; ctx.fillRect(880, -100, 1040, 900); } } });
const s17_keg = {
  vignette: 'dramatic',
  draw(ctx, lf, S) {
    const u = U(lf, S), sw = S.cue.swap ?? 35, ne = S.cue.neon ?? 66;
    ctx.save(); cam(ctx, 1.0 + 0.05 * u, -20 * u, 0); drawFramePlate(ctx, framePlate('t_bar', barPlate));
    // neon sign on the wall: flickers on at `neon`
    const dn = lf - ne, on = dn < 0 ? 0 : dn < 2 ? 1 : dn < 4 ? 0 : 1;
    neonSign(ctx, 1300, 380, 420, on);
    if (on) { const g = ctx.createRadialGradient(1300, 380, 0, 1300, 380, 520); g.addColorStop(0, 'rgba(255,110,180,0.25)'); g.addColorStop(1, 'rgba(255,110,180,0)'); ctx.fillStyle = g; ctx.fillRect(700, -100, 1200, 1000); }
    const k = popOvershootScale(lf - sw, 1.25);
    puff(ctx, 1180, 830, 70, lf - sw);
    if (lf >= sw) { ctx.save(); ctx.translate(1180, 950); ctx.scale(k, k); keg(ctx, 0, 0, 260); ctx.restore(); }
    drawKyle(ctx, 820, 950, 600, { lf, light: 'night', mood: lf >= ne ? 'awe' : lf >= sw ? 'happy' : 'neutral', gaze: lf >= ne ? { x: 0.5, y: -0.5 } : { x: 0.5, y: 0.3 }, shadow: true, blink: blinkAt(lf, [20]) });
    ctx.restore();
  },
};
const s18_snow = trade({ plate: snowPlate, vignette: 'bright', kx: 560, oldHeld: null, moodAfter: 'awe', sky: (ctx, lf) => { driftClouds(ctx, lf, { seed: 18, n: 3, y0: 100, y1: 260, col: '#F4F8FC' }); birds(ctx, lf, { seed: 18, y: 200 }); },
  ground: Object.assign((ctx, lf, k) => { const d = clamp01((lf - 18) / 10); ctx.save(); ctx.translate(1180 + (1 - easeOutCubic(d)) * 500, 960); ctx.scale(k, k); snowmobile(ctx, 0, 0, 640); ctx.restore(); }, { px: 1180, py: 800 }) });
// s19 — "a trip": globe with an arc Montreal -> Yahk (BC) and a little plane
const G19 = { cx: 960, cy: 640, R: 470, lon0: -95, lat0: 42 };
const s19_trip = {
  vignette: 'none',
  draw(ctx, lf, S) {
    const u = U(lf, S), sw = S.cue.swap ?? 20;
    ctx.save(); drawFramePlate(ctx, spaceSky('s19')); drawFramePlate(ctx, spaceNebula('s19')); drawFramePlate(ctx, spaceProps('s19')); ctx.restore();
    ctx.save(); cam(ctx, 1.05 + 0.05 * u, 0, 0);
    const pr = drawGlobe(ctx, G19);
    const a = pr(...PLACES.montreal), b = pr(...PLACES.yahk);
    mapPin(ctx, a[0], a[1], 1.1, lf);
    const p = easeInOutSine(clamp01((lf - sw) / 20));
    if (lf >= sw) {
      const [px, py] = travelArc(ctx, [a[0], a[1]], [b[0], b[1]], p, { lift: 0.3, dot: 5, gap: 18 });
      ctx.save(); ctx.translate(px, py - 4); ctx.rotate(-Math.PI / 2 - 0.6 + p * 1.4); ctx.fillStyle = '#FFFFFF';
      poly(ctx, [[0, -26], [5, -10], [24, 2], [24, 7], [5, 2], [4, 16], [10, 22], [10, 25], [0, 22], [-10, 25], [-10, 22], [-4, 16], [-5, 2], [-24, 7], [-24, 2], [-5, -10]]); ctx.fill(); ctx.restore();
      if (p >= 1) mapPin(ctx, b[0], b[1], 1.1, lf - sw - 20);
    }
    ctx.restore();
  },
};
const s20_van = trade({ plate: roadPlate, vignette: 'bright', kx: 540, fy: 940, oldHeld: null, sky: (ctx, lf) => { driftClouds(ctx, lf, { seed: 20, n: 3, y0: 80, y1: 240 }); birds(ctx, lf, { seed: 21, y: 180, dir: -1 }); },
  ground: Object.assign((ctx, lf, k) => { const d = clamp01((lf - 18) / 14); ctx.save(); ctx.translate(1250 - (1 - easeOutCubic(d)) * 1600, 990); cubeVan(ctx, 0, 0, 760, lf * (1 - d)); ctx.restore(); }, { px: 1250, py: 800 }) });
// s21 — recording contract document
const s21_contract = {
  vignette: 'standard',
  draw(ctx, lf, S) {
    const u = U(lf, S), sw = S.cue.swap ?? 32, sg = S.cue.sign ?? 50;
    ctx.save(); cam(ctx, 1.0 + 0.05 * u, 0, -10 * u); drawFramePlate(ctx, framePlate('t_study', studyWall));
    ctx.fillStyle = '#7A5038'; ctx.fillRect(-100, 900, W + 200, 300);
    // before the swap: photo of the van pinned; after: the contract slides in
    if (lf < sw) {
      ctx.save(); ctx.translate(960, 520); ctx.rotate(-0.03); ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 20; rrect(ctx, -380, -280, 760, 560, 8, '#FBF7F0'); ctx.shadowBlur = 0;
      const g = ctx.createLinearGradient(0, -250, 0, 180); g.addColorStop(0, '#7FAEE0'); g.addColorStop(1, '#D6EAF6'); ctx.fillStyle = g; ctx.fillRect(-350, -250, 700, 430); ctx.fillStyle = '#5A5A64'; ctx.fillRect(-350, 120, 700, 60);
      cubeVan(ctx, 0, 150, 440); ctx.restore();
    } else {
      const d = clamp01((lf - sw) / 8), y = lerp(1300, 110, easeOutCubic(d));
      ctx.save(); ctx.translate(0, y - 110);
      paperSheet(ctx, 560, 110, 800, 900);
      goldBorder(ctx, 590, 140, 740, 840, { outer: 6, inner: 2, gap: 20, pitch: 60, dot: 14, diamond: 8 });
      ctx.fillStyle = '#3A3440'; ctx.textAlign = 'center'; ctx.font = '900 84px "Playfair Display"'; ctx.fillText('КОНТРАКТ', 960, 300);
      ctx.font = 'italic 400 44px "PT Serif"'; ctx.fillStyle = '#5A5060'; ctx.fillText('на запись альбома', 960, 370);
      inkLines(ctx, 680, 450, 560, 7, { pitch: 44, th: 8, color: '#8E8290', seed: 4, lastFrac: 0.6 });
      ctx.fillStyle = '#8E8290'; ctx.fillRect(690, 850, 300, 4);
      // signature writes on (clip reveal)
      const p = clamp01((lf - sg) / 14);
      if (p > 0) { ctx.save(); ctx.beginPath(); ctx.rect(680, 760, 330 * p, 100); ctx.clip(); ctx.fillStyle = '#2E4A8A'; ctx.font = '700 72px Caveat'; ctx.textAlign = 'left'; ctx.fillText('K. MacDonald', 690, 840); ctx.restore(); }
      rosette(ctx, 1170, 830, 70);
      ctx.restore();
    }
    ctx.restore();
  },
};
const s22_rent = trade({ plate: desertPlate, vignette: 'bright', kx: 700, fy: 960, light: 'warm', moodAfter: 'happy', walkFrom: 1, sky: (ctx, lf) => birds(ctx, lf, { seed: 22, y: 160, col: '#6E3A3A' }),
  oldHeld: (c) => { c.save(); c.translate(60, 70); c.rotate(-0.15); paperSheet(c, -50, -140, 100, 130); c.fillStyle = '#3A3440'; c.font = '900 14px Montserrat'; c.textAlign = 'center'; c.fillText('КОНТРАКТ', 0, -110); c.restore(); },
  newHeld: (c) => houseKey(c, 30, 20, 170, -0.2),
  extraFront: (ctx, lf, S) => { const ph = S.cue.phoenix ?? 66; if (lf >= ph) { callout(ctx, 'феникс', 1320, 300, { x: 1420, y: 440 }, { xh: 56, color: '#FFFFFF' }); } } });
const s23_alice = trade({ plate: stagePlate, vignette: 'dramatic', kx: 700, fy: 900, light: 'night', moodAfter: 'awe',
  oldHeld: (c) => houseKey(c, 30, 20, 170, -0.2), newHeld: (c) => backstagePass(c, 50, 110, 140, 0.08),
  extraBack: (ctx) => { guitar(ctx, 1240, 700, 300, 0.25); ctx.fillStyle = '#2A2A30'; ctx.fillRect(1180, 760, 8, 80); ctx.fillRect(1290, 760, 8, 80); },
  extraFront: (ctx, lf) => spots(ctx, lf) });
// s24 — the snow globe, close up on a table
const s24_globe = {
  vignette: 'standard',
  draw(ctx, lf, S) {
    const u = U(lf, S), sw = S.cue.swap ?? 44;
    ctx.save(); cam(ctx, 1.0 + 0.06 * u, 0, 0, 0.5); drawFramePlate(ctx, framePlate('t_globe_bg', (c) => { const g = c.createLinearGradient(0, -64, 0, 700); g.addColorStop(0, '#4A3E66'); g.addColorStop(1, '#7A5E86'); c.fillStyle = g; c.fillRect(-64, -64, W + 128, H + 128); }, { blur: 0 })); ctx.restore();
    ctx.save(); cam(ctx, 1.0 + 0.06 * u, 0, 0);
    woodTopBand(ctx);
    puff(ctx, 960, 560, 120, lf - sw);
    if (lf < sw) backstagePass(ctx, 960, 600, 300, -0.1);
    else { const k = popOvershootScale(lf - sw, 1.2); ctx.save(); ctx.translate(960, 820); ctx.scale(k, k); snowGlobe(ctx, 0, 0, 640, lf); ctx.restore(); }
    ctx.restore();
    const d = lf - sw - 8; if (d >= 0 && d < 12) glint(ctx, 800, 300, 60 * Math.sin(Math.PI * d / 12), 1);
    drawMotes(ctx, lf, { seed: 24, n: 14, color: '#FFFFFF', alpha: 0.4 });
  },
};
function woodTopBand(ctx) { ctx.fillStyle = '#8E5E3C'; ctx.fillRect(-200, 780, W + 400, 500); ctx.fillStyle = '#7A4E30'; ctx.fillRect(-200, 780, W + 400, 14); ctx.fillStyle = 'rgba(0,0,0,0.08)'; for (let i = 0; i < 5; i++) ctx.fillRect(-200, 830 + i * 60, W + 400, 4); }

export const shots = { s14_knob, s15_stove, s16_gen, s17_keg, s18_snow, s19_trip, s20_van, s21_contract, s22_rent, s23_alice, s24_globe };
