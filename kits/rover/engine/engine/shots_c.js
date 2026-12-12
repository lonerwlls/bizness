// Builder C: s4_stamp (certificate + SOLD stamp), s7_owner (register macro + red ellipse), s9_letter (forged letterhead + checks)
import { W, H, FPS, clamp01, lerp, mulberry32, easeInOutSine, popOvershootScale, getShakeOffset, mix, shade, rgba, poly, rrect, ellipse, circle } from './lib.js';
import {
  P, superPlate, drawSuper, applyCam, wallpaper, glow, woodBoard, wainscot, wallClock, pendulum, framedPicture, noteCard, bankersLamp, lampCone,
  booksQuill, mug, steam, goldBorder, rosette, inkLines, fitText, redEllipse, checkmark, glintField, specks,
} from './c_docs.js';

const INK_DARK = '#584D48', INK_GOLD = '#AC8B69', RULE = '#A18364';

// =====================================================================================
// s4_stamp — ref 38: warm wood-panel office, certificate of sale, SOLD stamp slam
// =====================================================================================
const S4 = { pX: 425, pY: 168, pW: 1025, pH: 862, rot: -0.0058 };
const S4_CX = S4.pX + S4.pW / 2;
const S4_STAMP = { x: S4_CX - 6, y: 498, rot: 6.3 * Math.PI / 180 };

function s4Back(x) {
  wallpaper(x, -P - 20, -P - 20, W + 2 * P + 40, H + 2 * P + 40, { base: '#533D32' });
  glow(x, 950, 230, 1050, '#E89A5C', 0.30);
  wainscot(x, 760, 420, { base: '#4B372D' });
  // left: framed night picture (cut by frame edge) + clock
  framedPicture(x, -60, 108, 200, 340, 'night');
  wallClock(x, 236, 248, 1.0, -1.0, 0.0);
  // right: framed tower picture + pinned notes
  framedPicture(x, 1556, 156, 286, 358, 'tower');
  noteCard(x, 1494, 284, 74, 120, 0.02, '#F6B44B', 4);
  noteCard(x, 1500, 408, 76, 116, -0.03, '#C8363A', 8);
  // board + second sheet
  x.save(); x.fillStyle = 'rgba(25,15,10,0.35)'; x.filter = 'blur(14px)'; x.fillRect(395, 96, 1125, 985); x.filter = 'none'; x.restore();
  woodBoard(x, 385, 80, 1125, 1000, { base: '#865C3D', r: 30, planks: 6 });
  // desk top
  x.fillStyle = '#5A3E2C'; x.fillRect(-P - 20, 1046, W + 2 * P + 40, 120);
  x.fillStyle = '#6B4A34'; x.fillRect(-P - 20, 1046, W + 2 * P + 40, 8);
}
function s4Paper(x) {
  const { pX, pY, pW, pH, rot } = S4;
  x.save(); x.translate(S4_CX, pY + pH / 2); x.rotate(rot); x.translate(-S4_CX, -(pY + pH / 2));
  // second sheet peeking behind
  x.save(); x.translate(pX + pW / 2 + 30, pY + pH / 2 - 6); x.rotate(0.012); x.fillStyle = 'rgba(30,18,10,0.25)'; x.fillRect(-pW / 2 + 8, -pH / 2 + 10, pW, pH); x.fillStyle = '#FDD7B0'; x.fillRect(-pW / 2, -pH / 2 - 4, pW - 40, pH + 2); x.restore();
  x.fillStyle = 'rgba(30,18,10,0.28)'; x.fillRect(pX + 8, pY + 12, pW, pH);
  const pg = x.createLinearGradient(pX, pY, pX + pW, pY + pH); pg.addColorStop(0, '#FCE0C2'); pg.addColorStop(0.5, '#FADCBD'); pg.addColorStop(1, '#F6D5B4');
  x.fillStyle = pg; x.fillRect(pX, pY, pW, pH);
  goldBorder(x, pX + 40, pY + 70, pW - 80, pH - 128, { outer: 8, inner: 3, gap: 27, pitch: 66, dot: 22, diamond: 11 });
  const cx = S4_CX;
  fitText(x, 'CERTIFICATE OF SALE', cx, 312, '700 {s}px "Libre Baskerville"', 30, 600, INK_GOLD, { tracking: 2 });
  fitText(x, 'THE EIFFEL TOWER', cx, 446, '900 {s}px "Playfair Display"', 118, 800, INK_DARK, { tracking: 1 });
  fitText(x, 'PARIS · CHAMP DE MARS', cx, 528, '900 {s}px "Playfair Display"', 54, 560, INK_DARK, { tracking: 2 });
  x.fillStyle = RULE; x.fillRect(cx - 285, 566, 570, 3);
  fitText(x, '7,300 TONNES OF IRON', cx, 618, '700 {s}px "Libre Baskerville"', 22, 420, INK_GOLD, { tracking: 2 });
  fitText(x, 'Sold for Scrap Metal', cx, 712, 'italic 400 {s}px "Playfair Display"', 76, 640, '#63555C');
  x.fillStyle = RULE; x.fillRect(cx - 245, 748, 490, 3);
  // signature (left) + date (centre-ish)
  fitText(x, 'V. Lustig', cx - 222, 868, '600 {s}px Caveat', 50, 300, '#9E826B', { align: 'center' });
  x.fillStyle = '#8E7C70'; x.fillRect(cx - 366, 882, 290, 3);
  fitText(x, 'DEPUTY DIRECTOR-GENERAL', cx - 221, 910, '700 {s}px "Libre Baskerville"', 15, 280, INK_GOLD, { tracking: 1 });
  fitText(x, 'PARIS, 1925', cx + 20, 910, '700 {s}px "Libre Baskerville"', 15, 200, INK_GOLD, { tracking: 1 });
  // rosette seal + ribbons hanging past the border
  rosette(x, pX + pW - 168, 840, 74);
  x.restore();
}
function s4Front(x) {
  // banker's lamp intruding upper-left + its cone over the board
  lampCone(x, 210, 610, 0.36, 0.42, 1150, 0.13);
  bankersLamp(x, 120, 520, 1.0, 0.42);
  glow(x, 200, 600, 140, '#FFE9B8', 0.35);
  // lamp stand rod down to desk
  x.fillStyle = '#D9A63E'; x.fillRect(42, 590, 10, 120); circle(x, 47, 716, 12, '#E8B64A');
  booksQuill(x, 1795, 1080, 1.0);
  mug(x, 232, 1078, 1.0);
}

function drawStamp(ctx, d, sc) {
  // boxed SOLD stamp, opaque #F73E3E, 15 px border, heavy sans caps, +6.3 deg
  if (d < 1) return;
  const p = d === 1 ? 0.24 : 1;
  let s = lerp(2.1, 1.0, p);
  if (d === 3) s = 0.982; else if (d === 4) s = 1.008;
  const a = d === 1 ? 0.24 : 1;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(S4_STAMP.x, S4_STAMP.y); ctx.rotate(S4_STAMP.rot); ctx.scale(s, s);
  ctx.font = '900 156px Montserrat'; ctx.letterSpacing = '4px';
  const tw = ctx.measureText('SOLD').width;
  const bw = tw + 84, bh = 172;
  // slightly trapezoidal box (perspective) with a doubled left edge
  ctx.strokeStyle = '#F73E3E'; ctx.lineWidth = 15; ctx.lineJoin = 'miter';
  ctx.beginPath(); ctx.moveTo(-bw / 2, -bh / 2 + 3); ctx.lineTo(bw / 2, -bh / 2); ctx.lineTo(bw / 2 + 4, bh / 2); ctx.lineTo(-bw / 2 - 2, bh / 2 + 2); ctx.closePath(); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-bw / 2 - 13, -bh / 2 + 12); ctx.lineTo(-bw / 2 - 14, bh / 2 + 10); ctx.lineTo(-bw / 2 + 30, bh / 2 + 12); ctx.stroke();
  ctx.fillStyle = '#F73E3E'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillText('SOLD', 2, 56);
  ctx.restore();
}
const S4_DOTS = [[-330, -150, 13], [-352, -104, 6], [132, -96, 7], [352, -62, 8], [-342, 92, 9], [-150, 124, 7], [362, 146, 7], [336, 186, 14], [384, 42, 4]];

const s4_stamp = {
  vignette: 'standard',
  draw(ctx, lf, S) {
    const u = lf / Math.max(1, S.dur - 1);
    const sold = S.cue.sold ?? 32, d = lf - sold;
    const sh = getShakeOffset(lf, sold + 2, { amp: 10, hz: 8, decay: 5.5, seed: 4049 });
    const s = 1.0 + 0.06 * u, tx = -14 * u + sh.dx, ty = 10 * u + sh.dy;
    const back = superPlate('c_s4_back', (x) => { s4Back(x); s4Paper(x); }, 1.15);
    const front = superPlate('c_s4_front', s4Front, 1.0);
    ctx.save(); applyCam(ctx, s, tx, ty);
    drawSuper(ctx, back);
    // pendulum swing (prop, 24 fps)
    pendulum(ctx, 236, 360, 200, Math.sin(lf * 2 * Math.PI / 30 + 0.4) * 0.16, 1);
    // stamp locked to paper
    ctx.save(); ctx.translate(S4_CX, S4.pY + S4.pH / 2); ctx.rotate(S4.rot); ctx.translate(-S4_CX, -(S4.pY + S4.pH / 2));
    drawStamp(ctx, d, s);
    if (d >= 2) for (const [dx, dy, r] of S4_DOTS) circle(ctx, S4_STAMP.x + dx, S4_STAMP.y + dy, r / 2, '#F74F48');
    ctx.restore();
    drawSuper(ctx, front);
    steam(ctx, 236, 990, lf, { h: 190, a: 0.42 });
    ctx.restore();
    specks(ctx, lf, 7, [1480, 40, 440, 640], 77);
    specks(ctx, lf, 4, [0, 0, 380, 420], 78);
  },
};

// =====================================================================================
// s7_owner — ref 35: macro of a cream property register, red ellipse pops round "City of Paris"
// =====================================================================================
const S7 = { paperX: 304, eqR: 742, valX: 812, ink: '#564E57', rows: [
  { y: 26, label: 'city', value: 'Paris' },
  { y: 222, label: 'name', value: 'Eiffel Tower' },
  { y: 418, label: 'height', value: '300 m' },
  { y: 616, label: 'weight', value: '7,300 t' },
  { y: 812, label: 'owner', value: 'City of Paris', circle: true },
  { y: 1010, label: 'built', value: '1889' },
] };
const LABEL_FONT = '400 86px Inter', VALUE_FONT = '400 94px Inter', SKEW = -0.2;
let s7Circle = null;
function s7Plate(x) {
  // wall strip + clock (left), wood board edge
  wallpaper(x, -P - 20, -P - 20, 260, H + 2 * P + 40, { base: '#644D3B', step: [120, 150] });
  wallClock(x, 52, 40, 1.0, -1.0, 0.1);
  x.fillStyle = '#2F4C3F'; x.fillRect(-P - 20, 300, P + 50, 420); x.fillStyle = '#B98A2E'; x.fillRect(16, 300, 14, 420);
  const wg = x.createLinearGradient(150, 0, 304, 0); wg.addColorStop(0, '#9A6A42'); wg.addColorStop(1, '#AE7A4D');
  x.fillStyle = wg; x.fillRect(150, -P - 20, 170, H + 2 * P + 40);
  x.fillStyle = 'rgba(252,235,189,0.10)'; poly(x, [[150, 560], [304, 470], [304, 1200], [150, 1200]]); x.fill();
  // paper
  x.fillStyle = 'rgba(40,25,15,0.30)'; x.fillRect(294, -P - 20, 20, H + 2 * P + 40);
  poly(x, [[310, -P - 20], [W + P + 20, -P - 20], [W + P + 20, H + P + 20], [290, H + P + 20]]);
  const pg = x.createLinearGradient(300, 0, W, 0); pg.addColorStop(0, '#F8DFB2'); pg.addColorStop(0.35, '#FAE2B6'); pg.addColorStop(1, '#F1DAB6');
  x.fillStyle = pg; x.fill();
  // fold crease
  x.fillStyle = '#F5DAAA'; x.fillRect(300, 466, W + P, 6); x.fillStyle = '#FDE7BE'; x.fillRect(300, 472, W + P, 2);
  // rows
  for (const r of S7.rows) {
    x.font = LABEL_FONT; x.fillStyle = S7.ink; x.textAlign = 'right'; x.textBaseline = 'alphabetic';
    x.fillText(r.label + ' =', S7.eqR, r.y);
    x.save(); x.translate(S7.valX, r.y); x.transform(1, 0, SKEW, 1, 0, 0); x.font = VALUE_FONT; x.textAlign = 'left'; x.fillText(r.value, 0, 0);
    const w = x.measureText(r.value).width; x.restore();
    if (r.circle) s7Circle = { cx: S7.valX + w / 2 - 6, cy: r.y - 35, rx: (w + 82) / 2, ry: 86 };
  }
  // line diagrams (navy, 8-9 px)
  x.strokeStyle = '#45414E'; x.fillStyle = '#45414E'; x.lineWidth = 8; x.lineCap = 'butt'; x.lineJoin = 'round';
  // compass ring cut at top
  x.beginPath(); x.arc(1690, -30, 92, 0, Math.PI * 2); x.stroke();
  x.beginPath(); x.arc(1690, -30, 58, 0, Math.PI * 2); x.stroke();
  for (let i = 0; i < 14; i++) { const a = i * Math.PI * 2 / 14 + 0.2; x.beginPath(); x.moveTo(1690 + Math.cos(a) * 98, -30 + Math.sin(a) * 98); x.lineTo(1690 + Math.cos(a) * 128, -30 + Math.sin(a) * 128); x.stroke(); }
  // tower line drawing (row 'name')
  { const cx = 1665, top = 118, base = 318;
    x.lineWidth = 8;
    x.beginPath(); x.moveTo(cx - 95, base); x.quadraticCurveTo(cx - 30, base - 90, cx - 10, top); x.lineTo(cx + 10, top); x.quadraticCurveTo(cx + 30, base - 90, cx + 95, base); x.stroke();
    x.beginPath(); x.moveTo(cx - 92, base - 4); x.quadraticCurveTo(cx, base - 120, cx + 92, base - 4); x.stroke();
    x.beginPath(); x.moveTo(cx - 64, base - 72); x.lineTo(cx + 64, base - 72); x.stroke();
    x.beginPath(); x.moveTo(cx - 30, base - 140); x.lineTo(cx + 30, base - 140); x.stroke();
    x.beginPath(); x.moveTo(cx, top); x.lineTo(cx, top - 26); x.stroke(); }
  // dimension bar + italic h (row 'height')
  x.beginPath(); x.moveTo(1560, 370); x.lineTo(1800, 370); x.stroke();
  x.beginPath(); x.moveTo(1560, 348); x.lineTo(1560, 392); x.moveTo(1800, 348); x.lineTo(1800, 392); x.stroke();
  x.save(); x.translate(1662, 452); x.transform(1, 0, SKEW, 1, 0, 0); x.font = '400 70px Inter'; x.textAlign = 'left'; x.fillText('h', 0, 0); x.restore();
  // load arrow onto bar (row 'weight')
  x.beginPath(); x.moveTo(1540, 668); x.lineTo(1820, 670); x.stroke();
  x.beginPath(); x.moveTo(1572, 668); x.lineTo(1572, 620); x.moveTo(1790, 670); x.lineTo(1790, 622); x.stroke();
  x.beginPath(); x.moveTo(1680, 540); x.lineTo(1680, 630); x.stroke();
  poly(x, [[1662, 618], [1698, 618], [1680, 660]], '#45414E');
  // ghost gold ring (row 'owner')
  x.strokeStyle = '#F4D59C'; x.lineWidth = 12; x.beginPath(); x.arc(1676, 800, 98, 0, Math.PI * 2); x.stroke();
  // wave (row 'built')
  x.strokeStyle = '#45414E'; x.lineWidth = 8; x.beginPath();
  for (let i = 0; i <= 60; i++) { const t = i / 60, px = 1540 + t * 300, py = 985 + Math.sin(t * Math.PI * 4.5) * 34; i ? x.lineTo(px, py) : x.moveTo(px, py); }
  x.stroke();
}
const s7_owner = {
  vignette: 'bright',
  draw(ctx, lf, S) {
    const u = lf / Math.max(1, S.dur - 1);
    const sp = superPlate('c_s7', s7Plate, 1.25);
    const s = 1.02 + 0.03 * u, tx = 30 - 58 * u, ty = -6 + 10 * u;
    ctx.save(); applyCam(ctx, s, tx, ty);
    drawSuper(ctx, sp);
    const own = S.cue.own ?? 12, ps = popOvershootScale(lf - own);
    if (s7Circle && ps > 0) redEllipse(ctx, s7Circle.cx, s7Circle.cy, s7Circle.rx, s7Circle.ry, ps, { stroke: 14, color: '#F14E3E' });
    ctx.restore();
  },
};

// =====================================================================================
// s9_letter — forged Ministry letterhead macro, gold glints, three green checks in the pause
// =====================================================================================
const S9 = { pX: 318, pY: 22, pW: 1290, pH: 1110, rot: -0.012 };
const S9_CX = S9.pX + S9.pW / 2;
const S9_SEAL = { x: S9.pX + S9.pW - 250, y: 868, R: 84 };
const S9_SIG = { x: S9.pX + 330, y: 884 };
const S9_CREST = { x: S9_CX, y: 168 };

function laurel(x, cx, cy, R, side) {
  // a branch of flat gold leaves along an arc
  for (let i = 0; i < 8; i++) {
    const a = Math.PI / 2 + side * (0.35 + i * 0.27), px = cx + Math.cos(a) * R, py = cy + Math.sin(a) * R * 0.95;
    const t = a + side * Math.PI / 2;
    ellipse(x, px + Math.cos(a) * 14, py + Math.sin(a) * 14, 20, 8, i % 2 ? '#E2B547' : '#D3A43C', t + side * 0.5);
    ellipse(x, px - Math.cos(a) * 12, py - Math.sin(a) * 12, 18, 7, i % 2 ? '#D3A43C' : '#E9C25A', t - side * 0.5);
  }
  x.strokeStyle = '#C79233'; x.lineWidth = 5; x.beginPath(); x.arc(cx, cy, R, Math.PI / 2 + side * 0.25, Math.PI / 2 + side * (0.35 + 7 * 0.27), side < 0); x.stroke();
}
function s9Plate(x) {
  // wood desk board + lamp warmth
  woodBoard(x, -P - 30, -P - 30, W + 2 * P + 60, H + 2 * P + 60, { base: '#7E5737', r: 0, planks: 7 });
  glow(x, 160, 120, 1100, '#FFD49A', 0.22);
  const { pX, pY, pW, pH, rot } = S9;
  x.save(); x.translate(S9_CX, pY + pH / 2); x.rotate(rot); x.translate(-S9_CX, -(pY + pH / 2));
  // second sheet behind
  x.save(); x.translate(pX + pW / 2 + 40, pY + pH / 2 + 10); x.rotate(0.02); x.fillStyle = 'rgba(30,18,10,0.28)'; x.fillRect(-pW / 2 + 10, -pH / 2 + 12, pW, pH); x.fillStyle = '#F5DBB0'; x.fillRect(-pW / 2, -pH / 2, pW - 30, pH); x.restore();
  x.fillStyle = 'rgba(30,18,10,0.30)'; x.fillRect(pX + 10, pY + 14, pW, pH);
  const pg = x.createLinearGradient(pX, pY, pX + pW, pY + pH); pg.addColorStop(0, '#FCE4C4'); pg.addColorStop(0.5, '#FADCBD'); pg.addColorStop(1, '#F5D4B2');
  x.fillStyle = pg; x.fillRect(pX, pY, pW, pH);
  goldBorder(x, pX + 44, pY + 44, pW - 88, 1000, { outer: 9, inner: 3, gap: 28, pitch: 66, dot: 24, diamond: 12 });
  // inner ornamental corner brackets
  x.strokeStyle = '#E9B65A'; x.lineWidth = 4;
  for (const [ex, ey, sx, sy] of [[pX + 100, pY + 100, 1, 1], [pX + pW - 100, pY + 100, -1, 1]]) { x.beginPath(); x.moveTo(ex, ey + sy * 70); x.lineTo(ex, ey); x.lineTo(ex + sx * 70, ey); x.stroke(); }
  // crest: laurel wreath + gold medallion "RF" + tricolour ribbon
  const { x: kx, y: ky } = S9_CREST;
  laurel(x, kx, ky, 88, 1); laurel(x, kx, ky, 88, -1);
  poly(x, [[kx - 62, ky + 64], [kx + 62, ky + 64], [kx + 72, ky + 92], [kx - 72, ky + 92]], '#F1E9DA');
  poly(x, [[kx - 72, ky + 92], [kx - 62, ky + 64], [kx - 22, ky + 64], [kx - 24, ky + 92]], '#3A5A9A');
  poly(x, [[kx + 24, ky + 92], [kx + 22, ky + 64], [kx + 62, ky + 64], [kx + 72, ky + 92]], '#B32B36');
  circle(x, kx, ky, 66, '#E2B547');
  x.save(); x.beginPath(); x.arc(kx, ky, 66, 0, Math.PI * 2); x.clip(); x.fillStyle = 'rgba(255,236,160,0.25)'; x.fillRect(kx - 70, ky - 70, 70, 140); x.restore();
  circle(x, kx, ky, 52, '#C79233');
  x.strokeStyle = '#F3CF6A'; x.lineWidth = 4; x.beginPath(); x.arc(kx, ky, 45, 0, Math.PI * 2); x.stroke();
  fitText(x, 'RF', kx, ky + 21, '900 {s}px Cinzel', 58, 90, '#FBF1D8', { tracking: 0 });
  // headings
  fitText(x, 'RÉPUBLIQUE FRANÇAISE', S9_CX, 352, '900 {s}px "Playfair Display"', 76, 900, INK_DARK, { tracking: 3 });
  fitText(x, 'MINISTÈRE DES POSTES ET TÉLÉGRAPHES', S9_CX, 408, '700 {s}px "Libre Baskerville"', 30, 820, INK_GOLD, { tracking: 2 });
  x.fillStyle = '#E2B547'; x.fillRect(S9_CX - 400, 436, 800, 5); x.fillStyle = RULE; x.fillRect(S9_CX - 360, 450, 720, 2);
  // body
  fitText(x, 'Paris, 1925', pX + pW - 150, 506, 'italic 400 {s}px "Playfair Display"', 38, 300, '#63555C', { align: 'right' });
  fitText(x, 'OBJET : ADJUDICATION — TOUR EIFFEL', pX + 150, 512, '700 {s}px "Libre Baskerville"', 20, 560, '#7A6A6E', { align: 'left', tracking: 1 });
  fitText(x, 'Monsieur,', pX + 150, 578, 'italic 400 {s}px "Playfair Display"', 44, 300, '#63555C', { align: 'left' });
  inkLines(x, pX + 150, 610, pW - 300, 4, { pitch: 34, th: 8, color: '#7B6D72', seed: 31, lastFrac: 0.62 });
  inkLines(x, pX + 150, 748, pW - 300, 1, { pitch: 34, th: 8, color: '#7B6D72', seed: 32, lastFrac: 0.5 });
  // signature block
  fitText(x, 'V. Lustig', S9_SIG.x, S9_SIG.y, '700 {s}px Caveat', 74, 360, '#4E4660', { align: 'center' });
  x.strokeStyle = '#4E4660'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(S9_SIG.x - 120, S9_SIG.y + 14); x.quadraticCurveTo(S9_SIG.x + 40, S9_SIG.y + 2, S9_SIG.x + 150, S9_SIG.y - 18); x.stroke();
  x.fillStyle = '#8E7C70'; x.fillRect(S9_SIG.x - 170, S9_SIG.y + 32, 340, 3);
  fitText(x, 'LE DIRECTEUR GÉNÉRAL ADJOINT', S9_SIG.x, S9_SIG.y + 66, '700 {s}px "Libre Baskerville"', 17, 340, INK_GOLD, { tracking: 1 });
  // wax seal + ribbons
  rosette(x, S9_SEAL.x, S9_SEAL.y, S9_SEAL.R);
  x.restore();
  // lamp cone from upper-left over the desk
  lampCone(x, -40, -60, 0.62, 0.38, 1500, 0.10);
}
// paper-space -> frame-space (paper is rotated by S9.rot about its centre)
function s9pt(px, py) {
  const cx = S9_CX, cy = S9.pY + S9.pH / 2, c = Math.cos(S9.rot), s = Math.sin(S9.rot), dx = px - cx, dy = py - cy;
  return [cx + dx * c - dy * s, cy + dx * s + dy * c];
}
const S9_CHECKS = [
  { at: 15, p: [S9_CREST.x + 196, S9_CREST.y + 8] },
  { at: 20, p: [S9_SEAL.x - 168, S9_SEAL.y - 64] },
  { at: 25, p: [S9_SIG.x + 248, S9_SIG.y - 26] },
];
const S9_GLINTS = [
  [S9.pX + 44, S9.pY + 44, 1.1], [S9_CX - 30, S9_CREST.y - 40, 1.0], [S9.pX + S9.pW - 44, S9.pY + 300, 0.8], [S9_SEAL.x + 40, S9_SEAL.y - 50, 1.1],
  [S9_CX + 380, S9.pY + 44, 0.8], [S9.pX + 44, S9.pY + 640, 0.7], [S9_SEAL.x - 30, S9_SEAL.y + 30, 0.7], [S9_CX + 50, S9_CREST.y + 40, 0.6],
];
const s9_letter = {
  vignette: 'bright',
  draw(ctx, lf, S) {
    const u = lf / Math.max(1, S.dur - 1);
    const sp = superPlate('c_s9', s9Plate, 1.2);
    const s = 1.0 + 0.05 * easeInOutSine(0.2 + 0.8 * u), tx = 6 - 12 * u, ty = 14 - 4 * u;
    ctx.save(); applyCam(ctx, s, tx, ty);
    drawSuper(ctx, sp);
    glintField(ctx, lf, S9_GLINTS.map(([x, y, k]) => [...s9pt(x, y), k]), { life: 11, period: 19, size: 30, seed: 909 });
    for (const c of S9_CHECKS) { const ps = popOvershootScale(lf - c.at); if (ps > 0) { const [px, py] = s9pt(c.p[0], c.p[1]); ctx.save(); ctx.translate(px, py); ctx.rotate(S9.rot); checkmark(ctx, 0, 0, ps); ctx.restore(); } }
    ctx.restore();
    specks(ctx, lf, 8, [0, 0, W, H], 99, ['#FFF4DC', '#FFE3A6']);
  },
};

export const shots = { s4_stamp, s7_owner, s9_letter };
