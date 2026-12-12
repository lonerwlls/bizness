// Shots 25–34: the bad trade, the director, the town, the house, recap, globe.
import { W, H, FPS, framePlate, drawFramePlate, circle, ellipse, poly, rrect, shade, rgba, mulberry32, clamp01, lerp, easeInOutSine, easeOutCubic, popOvershootScale, dollyScale, contactShadow, drawMotes, getShakeOffset } from '../../kits/rover/engine/engine/lib.js';
import { drawPerson } from '../../kits/rover/engine/engine/b_char.js';
import { glint, glintField, redEllipse, inkLines, goldBorder } from '../../kits/rover/engine/engine/c_docs.js';
import { drawGlobe, spaceSky, spaceNebula, spaceProps, PLACES } from './globe.js';
import { cam, drawKyle, inHand, blinkAt, puff, callout, mapPin, travelArc, studyWall, driftClouds, birds } from './common.js';
import { paperclip, farmhouse, prairieSky, flatCloud, fields, treeBlob, fishPen, faceKnob, campStove, generator, keg, neonSign, snowmobile, cubeVan, paperSheet, houseKey, snowGlobe, clapper, backstagePass, stampBox, townSign, calendar, RED } from './props.js';

const U = (lf, S) => lf / Math.max(1, S.dur - 1);

function townPlate(c) {
  prairieSky(c); flatCloud(c, 350, 150, 1.0); flatCloud(c, 1450, 120, 1.3);
  fields(c, 700);
  // grain elevator in the distance
  c.save(); c.translate(1640, 700); c.fillStyle = '#C2533E'; c.fillRect(-50, -300, 100, 300); c.fillStyle = '#A84634'; c.fillRect(20, -300, 30, 300); poly(c, [[-56, -300], [0, -350], [56, -300]], '#8E8E96'); c.fillRect(-24, -400, 48, 60); poly(c, [[-30, -400], [0, -428], [30, -400]], '#8E8E96'); c.restore();
  // wooden storefronts
  const fronts = [[-40, '#C99A62', '#B5864F'], [330, '#6E8FCB', '#5A7AB8'], [700, '#D8C8A8', '#C4B290'], [1070, '#9A5A6E', '#844A5C']];
  for (const [x, a, b] of fronts) { c.fillStyle = a; c.fillRect(x, 400, 360, 420); c.fillStyle = b; c.fillRect(x, 400, 360, 60); rrect(c, x + 40, 520, 120, 150, 4, '#F2EDE6'); c.fillStyle = '#8FBCE8'; c.fillRect(x + 50, 530, 100, 130); rrect(c, x + 210, 560, 100, 260, 4, shade(b, -0.2)); }
  c.fillStyle = '#B8A88A'; c.fillRect(-64, 820, W + 128, 400); c.fillStyle = '#A8987A'; c.fillRect(-64, 812, W + 128, 12);
}

// ---------------- s25: everyone says it's a bad trade ----------------
const FOLK = [
  { seed: 11, x: 900, h: 520, hairStyle: 'bald', moustache: true, outfit: 'shirt', top: '#8E3A3A' },
  { seed: 12, x: 1120, h: 500, hairStyle: 'bun', hair: '#A8A4A0', outfit: 'dress', top: '#5A6E8E' },
  { seed: 13, x: 1330, h: 540, hairStyle: 'short', hair: '#2A2220', outfit: 'jacket', top: '#5A7E4E', hat: 'cap', hatColor: '#3B3F4A' },
  { seed: 14, x: 1540, h: 360, child: true, hairStyle: 'pony', hair: '#8A5A32', outfit: 'tunic', top: '#C9A45A' },
  { seed: 15, x: 1720, h: 530, hairStyle: 'curly', hair: '#3A2A20', outfit: 'coat', top: '#6A4E7E' },
];
const s25_crowd = {
  vignette: 'bright',
  draw(ctx, lf, S) {
    const u = U(lf, S), bad = S.cue.bad ?? 32;
    ctx.save(); cam(ctx, 1.0 + 0.04 * u, -20 * u, 0); drawFramePlate(ctx, framePlate('c_town', townPlate)); driftClouds(ctx, lf, { seed: 25, n: 3, y0: 40, y1: 220 }); birds(ctx, lf, { seed: 25, y: 150 });
    drawKyle(ctx, 480, 940, 580, { lf, facing: 'right', mood: 'happy', armR: 'hold', gaze: { x: 0.5, y: 0 }, shadow: true, prop: inHand((c) => snowGlobe(c, 30, 30, 140, lf)) });
    for (const p of FOLK) {
      const d = lf - bad - (p.seed % 3) * 2, shake = d >= 0 && d < 18 ? (Math.floor(d / 4) % 2 ? 0.07 : -0.07) : 0;
      drawPerson(ctx, p.x, 940, p.h, { ...p, lf, facing: 'left', mood: lf >= bad ? 'angry' : 'deadpan', gaze: { x: -0.5, y: 0.1 }, headTilt: shake, shadow: true, arm: p.seed === 13 && lf >= bad ? undefined : undefined, armR: p.seed === 11 ? 'hips' : undefined, armL: p.seed === 11 ? 'hips' : undefined });
    }
    ctx.restore();
  },
};

// ---------------- s26: the ledger, red circle + BAD TRADE stamp ----------------
const s26_bad = {
  vignette: 'standard',
  draw(ctx, lf, S) {
    const u = U(lf, S), very = S.cue.very ?? 11, bad = S.cue.bad ?? 22;
    const sh = getShakeOffset(lf, bad + 1, { amp: 9, hz: 8, decay: 5.5, seed: 26 });
    ctx.save(); cam(ctx, 1.02 + 0.05 * u, -10 * u + sh.dx, sh.dy); drawFramePlate(ctx, framePlate('c_study', studyWall));
    ctx.save(); ctx.translate(960, 540); ctx.rotate(-0.02); ctx.translate(-960, -540);
    paperSheet(ctx, 420, 90, 1080, 900);
    ctx.fillStyle = '#3A3440'; ctx.textAlign = 'center'; ctx.font = '900 72px "Playfair Display"'; ctx.fillText('ОБМЕН № 11', 960, 230);
    ctx.fillStyle = '#C9B48E'; ctx.fillRect(520, 270, 880, 4);
    ctx.textAlign = 'left'; ctx.fillStyle = '#7A6E7E'; ctx.font = 'italic 400 46px "PT Serif"'; ctx.fillText('Отдал:', 540, 400); ctx.fillText('Получил:', 540, 600);
    ctx.fillStyle = '#3A3440'; ctx.font = '700 58px "PT Serif"'; ctx.fillText('год жилья в Фениксе', 800, 400); ctx.fillText('снежный шар', 800, 600);
    inkLines(ctx, 540, 720, 840, 3, { pitch: 46, th: 8, color: '#B5A8B8', seed: 6, lastFrac: 0.5 });
    if (lf >= very) redEllipse(ctx, 990, 582, 230, 70, popOvershootScale(lf - very, 1.2));
    ctx.restore();
    stampBox(ctx, 1180, 820, 'ПЛОХОЙ ОБМЕН', lf - bad, { size: 66, rot: 0.11 });
    ctx.restore();
  },
};

// ---------------- s27: a film director really wants the snow globe ----------------
function setPlate(c) {
  c.fillStyle = '#3E3A4E'; c.fillRect(-64, -64, W + 128, H + 128);
  c.fillStyle = '#46425A'; for (let x = -64; x < W + 64; x += 220) c.fillRect(x, -64, 110, 900);
  // backdrop painted sky flat
  rrect(c, 160, 120, 1100, 600, 6, '#7FB2E6'); c.fillStyle = '#9CC26A'; c.fillRect(160, 560, 1100, 160); flatCloud(c, 500, 260, 1.0); flatCloud(c, 950, 220, 0.8);
  // light stands
  for (const x of [120, 1800]) { c.fillStyle = '#2A2A30'; c.fillRect(x - 4, 300, 8, 560); poly(c, [[x - 80, 900], [x, 840], [x + 80, 900]], '#2A2A30'); rrect(c, x - 70, 230, 140, 100, 14, '#2A2A30'); ellipse(c, x, 280, 52, 38, '#FFF2C8'); }
  // camera on tripod
  c.fillStyle = '#2A2A30'; poly(c, [[1560, 900], [1600, 640], [1640, 900]], '#2A2A30'); rrect(c, 1500, 520, 200, 120, 12, '#2A2A30'); circle(c, 1500, 580, 50, '#3A3A42'); circle(c, 1500, 580, 30, '#5A6E9A'); circle(c, 1560, 500, 40, '#2A2A30'); circle(c, 1650, 500, 40, '#2A2A30');
  c.fillStyle = '#4A3E36'; c.fillRect(-64, 880, W + 128, 400); c.fillStyle = '#3A302A'; c.fillRect(-64, 872, W + 128, 12);
}
const s27_director = {
  vignette: 'standard',
  draw(ctx, lf, S) {
    const u = U(lf, S), want = S.cue.wanted ?? 42, gl = S.cue.globe ?? 61;
    ctx.save(); cam(ctx, 1.0 + 0.06 * u, -30 * u, 0); drawFramePlate(ctx, framePlate('c_set', setPlate));
    drawKyle(ctx, 640, 960, 600, { lf, facing: 'right', mood: 'neutral', armR: 'hold', gaze: { x: 0.5, y: 0 }, shadow: true, blink: blinkAt(lf, [30]), prop: inHand((c) => snowGlobe(c, 30, 30, 150, lf)) });
    const lean = lf >= want ? 0.06 : 0;
    drawPerson(ctx, 1150, 960, 590, { seed: 99, lf, hairStyle: 'short', hair: '#2A2220', hat: 'beret', hatColor: '#2A2A30', moustache: true, outfit: 'shirt', top: '#2A2A30', bottom: '#3B3F4A', facing: 'left', mood: lf >= want ? 'awe' : 'neutral', gaze: { x: -0.6, y: 0.4 }, headTilt: -lean, shadow: true, armL: lf >= want ? 'point' : 'down', armSide: 'left' });
    ctx.restore();
    if (lf >= gl) glintField(ctx, lf - gl, [[790, 560], [880, 500], [760, 470], [850, 610]], { life: 10, period: 14, size: 30, seed: 3 });
  },
};

// ---------------- s28: he offers a role (clapperboard) ----------------
const s28_role = {
  vignette: 'dramatic',
  draw(ctx, lf, S) {
    const u = U(lf, S), role = S.cue.role ?? 18;
    const sh = getShakeOffset(lf, role, { amp: 8, hz: 9, decay: 6, seed: 28 });
    ctx.save(); cam(ctx, 1.0 + 0.06 * u, sh.dx, sh.dy);
    drawFramePlate(ctx, framePlate('c_dark', (c) => { c.fillStyle = '#26222E'; c.fillRect(-64, -64, W + 128, H + 128); const g = c.createRadialGradient(960, 500, 0, 960, 500, 800); g.addColorStop(0, 'rgba(255,236,200,0.28)'); g.addColorStop(1, 'rgba(255,236,200,0)'); c.fillStyle = g; c.fillRect(-64, -64, W + 128, H + 128); }));
    // script pages behind
    ctx.save(); ctx.translate(1340, 640); ctx.rotate(0.12); paperSheet(ctx, -260, -340, 520, 680); ctx.fillStyle = '#3A3440'; ctx.font = '900 44px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('СЦЕНАРИЙ', 0, -240); inkLines(ctx, -200, -160, 400, 8, { pitch: 44, th: 7, color: '#9E92A0', seed: 2 }); ctx.restore();
    const open = lf < role - 4 ? 1 : lf < role ? 1 - (lf - role + 4) / 4 : 0;
    clapper(ctx, 820, 560, 900, open);
    ctx.restore();
  },
};

// ---------------- s29: a small Canadian town really wants the role ----------------
const s29_town = {
  vignette: 'bright',
  draw(ctx, lf, S) {
    const u = U(lf, S), want = S.cue.wanted ?? 50;
    ctx.save(); cam(ctx, 1.0 + 0.05 * u, 20 * u, 0); drawFramePlate(ctx, framePlate('c_town', townPlate)); driftClouds(ctx, lf, { seed: 29, n: 3, y0: 40, y1: 220 }); birds(ctx, lf, { seed: 29, y: 140, dir: -1 });
    townSign(ctx, 360, 900, 420, 'КИПЛИНГ', 'САСКАЧЕВАН, КАНАДА');
    const folk = [{ seed: 21, x: 820, h: 520, hairStyle: 'short', outfit: 'suit', top: '#3B3F4A', tie: '#7A2230', hat: 'none' }, { seed: 22, x: 1030, h: 500, hairStyle: 'long', outfit: 'dress', top: '#3E7A4E' }, { seed: 23, x: 1230, h: 350, child: true, hairStyle: 'curly', outfit: 'tunic', top: '#C24A3A' }, { seed: 24, x: 1420, h: 530, hairStyle: 'bald', beard: true, outfit: 'jacket', top: '#B86A3A' }, { seed: 25, x: 1640, h: 510, hairStyle: 'bob', outfit: 'shirt', top: '#4E7E86' }];
    for (const p of folk) {
      const hop = lf >= want ? -Math.abs(Math.sin((lf - want + p.seed) * 0.35)) * 14 : 0;
      drawPerson(ctx, p.x, 940 + hop, p.h, { ...p, lf, mood: lf >= want ? 'happy' : 'awe', gaze: { x: 0, y: -0.2 }, shadow: true, armR: lf >= want && p.seed % 2 ? 'wave' : 'down' });
    }
    ctx.restore();
  },
};

// ---------------- s30: so the town offers a house ----------------
const s30_house = {
  vignette: 'bright',
  draw(ctx, lf, S) {
    const u = U(lf, S), hs = S.cue.house ?? 32;
    ctx.save(); cam(ctx, 1.0 + 0.05 * u, 0, 0, 0.6); drawFramePlate(ctx, framePlate('c_prairie', (c) => { prairieSky(c); flatCloud(c, 300, 180, 1.1); flatCloud(c, 1600, 140, 1.3); fields(c, 760); })); ctx.restore();
    ctx.save(); cam(ctx, 1.0 + 0.05 * u, 0, 0, 0.6); driftClouds(ctx, lf, { seed: 30, n: 3, y0: 60, y1: 240 }); birds(ctx, lf, { seed: 30, y: 200 }); ctx.restore();
    ctx.save(); cam(ctx, 1.0 + 0.05 * u, 0, 0);
    farmhouse(ctx, 1240, 860, 640);
    const k = popOvershootScale(lf - hs, 1.25), has = lf >= hs;
    drawKyle(ctx, 520, 980, 560, { lf, facing: 'right', mood: has ? 'happy' : 'neutral', armR: has ? 'hold' : 'down', gaze: { x: 0.5, y: 0.1 }, shadow: true, prop: has ? inHand((c) => { c.save(); c.scale(k, k); houseKey(c, 30, 20, 170, -0.2); c.restore(); }) : null });
    drawPerson(ctx, 800, 980, 560, { seed: 21, lf, hairStyle: 'short', outfit: 'suit', top: '#3B3F4A', tie: '#7A2230', facing: 'left', mood: 'happy', gaze: { x: -0.5, y: 0.1 }, shadow: true, armL: !has ? 'hold' : 'down', prop: !has ? inHand((c) => houseKey(c, -30, 20, 170, 3.3), -1) : null });
    ctx.restore();
  },
};

// ---------------- s31: fourteen trades (recap strip) ----------------
const ITEMS = [
  (c) => paperclip(c, 0, 0, 200, -0.4), (c) => fishPen(c, 0, 0, 220, -0.3), (c) => faceKnob(c, 0, -20, 150), (c) => campStove(c, 0, 50, 200, 0),
  (c) => generator(c, 0, 70, 220), (c) => { keg(c, -40, 80, 150); neonSign(c, 60, -40, 120, 1); }, (c) => snowmobile(c, 0, 50, 260),
  (c) => { c.fillStyle = '#FFFFFF'; c.save(); c.rotate(-0.5); c.scale(4, 4); poly(c, [[0, -26], [5, -10], [24, 2], [24, 7], [5, 2], [4, 16], [10, 22], [10, 25], [0, 22], [-10, 25], [-10, 22], [-4, 16], [-5, 2], [-24, 7], [-24, 2], [-5, -10]]); c.fill(); c.restore(); },
  (c) => cubeVan(c, 0, 50, 260), (c) => { paperSheet(c, -70, -90, 140, 180); c.fillStyle = '#3A3440'; c.font = '900 20px Montserrat'; c.textAlign = 'center'; c.fillText('КОНТРАКТ', 0, -50); },
  (c) => houseKey(c, -60, 0, 200, 0), (c) => backstagePass(c, 0, 0, 120, 0), (c) => snowGlobe(c, 0, 90, 200, 0), (c) => clapper(c, 0, 0, 220, 0.3), (c) => farmhouse(c, 0, 90, 230),
];
const STEP = 400;
const s31_chain = {
  vignette: 'bright',
  draw(ctx, lf, S) {
    const u = easeInOutSine(U(lf, S));
    drawFramePlate(ctx, framePlate('c_cream', (c) => { c.fillStyle = '#E9DCC4'; c.fillRect(-64, -64, W + 128, H + 128); c.fillStyle = '#E2D3B8'; for (let y = -64; y < H + 64; y += 48) c.fillRect(-64, y, W + 128, 20); }));
    const total = STEP * (ITEMS.length - 1), x0 = 360 - u * (total - 1200);
    ctx.save();
    for (let i = 0; i < ITEMS.length; i++) {
      const x = x0 + i * STEP; if (x < -300 || x > W + 300) continue;
      circle(ctx, x, 560, 160, i === ITEMS.length - 1 ? '#F7D27A' : '#F6EFE2'); circle(ctx, x + 6, 570, 160, 'rgba(60,40,20,0.0)');
      ctx.save(); ctx.translate(x, 560); ctx.beginPath(); ctx.arc(0, 0, 150, 0, 7); ctx.clip(); ctx.fillStyle = i === 7 ? '#7FB2E6' : (i === ITEMS.length - 1 ? '#F7D27A' : '#F6EFE2'); ctx.fillRect(-160, -160, 320, 320); ITEMS[i](ctx); ctx.restore();
      if (i < ITEMS.length - 1) { const ax = x + 175; ctx.fillStyle = '#E23A2E'; ctx.fillRect(ax, 552, 40, 16); poly(ctx, [[ax + 40, 538], [ax + 60, 560], [ax + 40, 582]], '#E23A2E'); ctx.fillStyle = '#7A6E7E'; ctx.font = '800 34px Montserrat'; ctx.textAlign = 'center'; ctx.fillText(String(i + 1), ax + 28, 640); }
    }
    ctx.restore();
  },
};

// ---------------- s32: one year (months flip July 2005 -> July 2006) ----------------
const MONTHS = ['ИЮЛЬ', 'АВГУСТ', 'СЕНТЯБРЬ', 'ОКТЯБРЬ', 'НОЯБРЬ', 'ДЕКАБРЬ', 'ЯНВАРЬ', 'ФЕВРАЛЬ', 'МАРТ', 'АПРЕЛЬ', 'МАЙ', 'ИЮНЬ', 'ИЮЛЬ'];
const pageOf = (i) => ({ m: MONTHS[i], y: i >= 6 ? '2006' : '2005' });
const s32_year = {
  vignette: 'standard',
  draw(ctx, lf, S) {
    const u = U(lf, S), per = 2.2, i = Math.min(12, Math.floor(lf / per)), fl = i < 12 ? (lf - i * per) / per : 0;
    ctx.save(); cam(ctx, 1.0 + 0.04 * u, 0, 0); drawFramePlate(ctx, framePlate('c_study2', studyWall));
    calendar(ctx, 960, 560, 1.15, pageOf(i), { flip: i < 12 ? fl : 0, next: i < 12 ? pageOf(i + 1) : null });
    ctx.restore();
  },
};

// ---------------- s33: dusk on the porch ----------------
function duskPlate(c) {
  const g = c.createLinearGradient(0, -64, 0, 780); g.addColorStop(0, '#4A3E78'); g.addColorStop(0.55, '#B8708E'); g.addColorStop(1, '#F6B27A'); c.fillStyle = g; c.fillRect(-64, -64, W + 128, H + 128);
  for (let i = 0; i < 30; i++) { const r = mulberry32(i + 300); circle(c, r() * W, r() * 300, 1 + r() * 1.5, 'rgba(255,255,255,0.75)'); }
  fields(c, 760, { colors: ['#6E7A5A', '#7E8460', '#64704E', '#8A7E5E'] });
}
const s33_porch = {
  vignette: 'dramatic',
  draw(ctx, lf, S) {
    const u = U(lf, S), nv = S.cue.never ?? 34;
    ctx.save(); cam(ctx, 1.0 + 0.04 * u, 0, 0, 0.6); drawFramePlate(ctx, framePlate('c_dusk', duskPlate)); ctx.restore();
    ctx.save(); cam(ctx, 1.02 + 0.06 * u, -20 * u, 0);
    farmhouse(ctx, 1150, 880, 760, { dusk: true, lit: true });
    drawKyle(ctx, 640, 980, 600, { lf, light: 'warm', mood: lf >= nv ? 'smug' : 'deadpan', gaze: { x: 0, y: 0.05 }, shadow: true, blink: blinkAt(lf, [22, 52]), armL: lf >= nv ? 'hips' : 'down', armR: lf >= nv ? 'hips' : 'down' });
    ctx.restore();
    drawMotes(ctx, lf, { seed: 33, n: 14, color: '#FFE6A8', alpha: 0.45, vy: -6 });
  },
};

// ---------------- s34: pull back to the globe, Montreal -> Kipling arc ----------------
const G34 = { cx: 960, cy: 620, R: 440, lon0: -90, lat0: 42 };
const s34_end = {
  vignette: 'none',
  draw(ctx, lf, S) {
    const u = U(lf, S);
    ctx.save(); drawFramePlate(ctx, spaceSky('s34')); drawFramePlate(ctx, spaceNebula('s34')); drawFramePlate(ctx, spaceProps('s34')); ctx.restore();
    ctx.save(); cam(ctx, 1.0 + 0.04 * u, 0, 0);
    const pr = drawGlobe(ctx, G34);
    const a = pr(...PLACES.montreal), b = pr(...PLACES.kipling);
    mapPin(ctx, a[0], a[1], 1.0, lf - 18);
    const p = easeInOutSine(clamp01((lf - 26) / 30));
    if (lf >= 26) travelArc(ctx, [a[0], a[1]], [b[0], b[1]], p, { lift: 0.35, dot: 5, gap: 18 });
    if (p >= 1) { mapPin(ctx, b[0], b[1], 1.3, lf - 56); }
    ctx.restore();
    if (lf >= 60) { const s = 1.0 + 0.04 * u; callout(ctx, 'киплинг', (b[0] - 960) * s + 960 - 400, (b[1] - 540) * s + 540 - 10, null, { xh: 46 }); }
    if (lf < 24) {
      const src = framePlate('c_pull34', (c) => { duskPlate(c); farmhouse(c, 1150, 880, 760, { dusk: true, lit: true }); drawKyle(c, 640, 980, 600, { lf: 0, light: 'warm', mood: 'smug', armL: 'hips', armR: 'hips', shadow: true }); });
      const k = dollyScale(lf, 1);
      ctx.save(); ctx.globalAlpha = clamp01(1.4 - lf / 16);
      ctx.translate(lerp(960, 820, clamp01(lf / 18)), lerp(540, 520, clamp01(lf / 18))); ctx.scale(k, k); ctx.translate(-960, -540); ctx.drawImage(src, -64, -64); ctx.restore();
    }
    // fade to black at the very end
    const fe = S.dur - lf; if (fe < 14) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(0,0,0,${(1 - fe / 14).toFixed(3)})`; ctx.fillRect(0, 0, W, H); }
  },
};

export const shots = { s25_crowd, s26_bad, s27_director, s28_role, s29_town, s30_house, s31_chain, s32_year, s33_porch, s34_end };
