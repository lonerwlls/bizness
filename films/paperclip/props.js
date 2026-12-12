// Props for "paperclip": lineless flat vector, 2–3 tones each, soft contact shadows. Pixel units, origin noted per prop.
import { W, H, FPS, mulberry32, circle, ellipse, poly, rrect, shade, mix, rgba, contactShadow, clamp01 } from '../../kits/rover/engine/engine/lib.js';

export const RED = '#E23A2E';

// Red paperclip. origin = centre, s = length in px.
export function paperclip(ctx, x, y, s, rot = 0, { color = RED } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(0.09, -0.14); ctx.lineTo(0.09, 0.27);
    ctx.arc(0, 0.27, 0.09, 0, Math.PI, false);
    ctx.lineTo(-0.09, -0.3);
    ctx.arc(0.03, -0.3, 0.12, Math.PI, 2 * Math.PI, false);
    ctx.lineTo(0.15, 0.36);
    ctx.arc(0, 0.36, 0.15, 0, Math.PI, false);
    ctx.lineTo(-0.15, -0.02);
  };
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.save(); ctx.translate(0.012, 0.02); path(); ctx.strokeStyle = 'rgba(30,15,10,0.22)'; ctx.lineWidth = 0.045; ctx.stroke(); ctx.restore();
  path(); ctx.strokeStyle = shade(color, -0.25); ctx.lineWidth = 0.042; ctx.stroke();
  path(); ctx.strokeStyle = color; ctx.lineWidth = 0.03; ctx.stroke();
  ctx.save(); ctx.translate(-0.006, -0.006); path(); ctx.strokeStyle = 'rgba(255,190,170,0.75)'; ctx.lineWidth = 0.008; ctx.stroke(); ctx.restore();
  ctx.restore();
}

// Two-storey white farmhouse. origin = ground centre, s = house width.
export function farmhouse(ctx, x, y, s, { dusk = false, lit = false } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 1000, s / 1000);
  contactShadow(ctx, 0, 0, 640, 60, 0.25);
  const wall = dusk ? '#D9CFD6' : '#F3EFE6', wallS = dusk ? '#B7AABB' : '#D9D2C4', roof = dusk ? '#4A4256' : '#5A5F6E', roofS = dusk ? '#3A3446' : '#474B58';
  // chimney
  rrect(ctx, 250, -930, 70, 200, 6, '#9A5A48'); ctx.fillStyle = '#7E4838'; ctx.fillRect(250, -930, 70, 22);
  // body
  ctx.fillStyle = wall; ctx.fillRect(-420, -640, 840, 640);
  ctx.fillStyle = wallS; ctx.fillRect(250, -640, 170, 640);
  // siding lines
  ctx.fillStyle = rgba('#000000', 0.05); for (let yy = -620; yy < 0; yy += 34) ctx.fillRect(-420, yy, 840, 4);
  // roof (gable)
  poly(ctx, [[-480, -620], [0, -1000], [480, -620]], roof);
  poly(ctx, [[0, -1000], [480, -620], [380, -620], [0, -925]], roofS);
  poly(ctx, [[-480, -620], [480, -620], [470, -598], [-470, -598]], shade(roof, -0.2));
  // attic window
  circle(ctx, 0, -760, 56, '#EDE6D8'); circle(ctx, 0, -760, 44, lit ? '#FFD98A' : '#6E9CC6'); ctx.fillStyle = '#EDE6D8'; ctx.fillRect(-4, -804, 8, 88); ctx.fillRect(-44, -764, 88, 8);
  // windows
  const win = (wx, wy) => {
    ctx.fillStyle = '#5B6A7E'; ctx.fillRect(wx - 66, wy - 12, 22, 150); ctx.fillRect(wx + 44, wy - 12, 22, 150); // shutters
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(wx - 46, wy - 16, 92, 158);
    ctx.fillStyle = lit ? '#FFD98A' : '#7FA9CF'; ctx.fillRect(wx - 36, wy - 6, 72, 138);
    if (!lit) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; poly(ctx, [[wx - 36, wy + 60], [wx - 36, wy + 20], [wx + 10, wy - 6], [wx + 36, wy - 6]]); ctx.fill(); }
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(wx - 3, wy - 6, 6, 138); ctx.fillRect(wx - 36, wy + 60, 72, 6);
  };
  for (const wx of [-260, 0, 260]) win(wx, -540);
  for (const wx of [-260, 260]) win(wx, -300);
  // porch roof + posts + steps + door
  ctx.fillStyle = '#7A5038'; ctx.fillRect(-140, -310, 280, 310);
  rrect(ctx, -70, -280, 140, 280, [70, 70, 0, 0], '#8E3A34'); circle(ctx, 40, -130, 9, '#E8C25A');
  poly(ctx, [[-200, -330], [200, -330], [230, -290], [-230, -290]], roofS);
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-200, -290, 16, 270); ctx.fillRect(184, -290, 16, 270);
  ctx.fillStyle = '#CFC6B6'; ctx.fillRect(-220, -24, 440, 24); ctx.fillStyle = '#BDB3A2'; ctx.fillRect(-180, -48, 360, 24);
  ctx.restore();
}

// Prairie day sky + fields. Fill frame-plate ctx.
export function prairieSky(c, { top = '#7FB2E6', bot = '#CFE6F5' } = {}) {
  const g = c.createLinearGradient(0, -64, 0, 760); g.addColorStop(0, top); g.addColorStop(1, bot);
  c.fillStyle = g; c.fillRect(-64, -64, W + 128, H + 128);
}
export function flatCloud(c, x, y, s, col = '#FFFFFF') {
  c.fillStyle = col; c.beginPath();
  c.moveTo(x - 120 * s, y); c.arc(x - 70 * s, y, 50 * s, Math.PI, 1.5 * Math.PI); c.arc(x + 0, y - 30 * s, 70 * s, 1.15 * Math.PI, 1.9 * Math.PI);
  c.arc(x + 80 * s, y, 45 * s, 1.4 * Math.PI, 2 * Math.PI); c.closePath(); c.fill();
}
export function fields(c, y0, { colors = ['#9CC26A', '#B9CF6E', '#8DB45E', '#D7C77A'] } = {}) {
  c.fillStyle = colors[0]; c.fillRect(-64, y0, W + 128, H - y0 + 64);
  const r = mulberry32(31);
  for (let i = 0; i < 6; i++) { const yy = y0 + 12 + i * (i + 2) * 9; c.fillStyle = colors[(i + 1) % colors.length]; c.fillRect(-64, yy, W + 128, 6 + i * 6); }
  c.fillStyle = rgba('#FFFFFF', 0.12); c.fillRect(-64, y0, W + 128, 6);
}
export function treeBlob(c, x, y, s, col = '#5E9A4E') {
  c.fillStyle = shade(col, -0.25); c.fillRect(x - 6 * s, y - 40 * s, 12 * s, 40 * s);
  circle(c, x, y - 70 * s, 44 * s, col); circle(c, x - 30 * s, y - 50 * s, 30 * s, col); circle(c, x + 32 * s, y - 52 * s, 32 * s, shade(col, -0.12));
}

// Wood desk top (fills plate), planks
export function woodTop(c, y0, base = '#9A6A44') {
  c.fillStyle = base; c.fillRect(-64, y0, W + 128, H - y0 + 64);
  const r = mulberry32(5);
  for (let i = 0; i < 9; i++) { const yy = y0 + i * 130; c.fillStyle = shade(base, -0.12); c.fillRect(-64, yy, W + 128, 5); c.fillStyle = shade(base, (r() - 0.5) * 0.08); c.fillRect(-64, yy + 5, W + 128, 125); }
  c.fillStyle = rgba('#000000', 0.06); for (let i = 0; i < 40; i++) { c.fillRect(r() * W, y0 + r() * (H - y0), 120 + r() * 220, 3); }
}

// Empty wallet, open. origin = centre
export function wallet(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  contactShadow(ctx, 0, 150, 420, 40, 0.25);
  rrect(ctx, -400, -150, 800, 300, 30, '#6E4630');
  rrect(ctx, -380, -130, 370, 260, 20, '#835638'); rrect(ctx, 10, -130, 370, 260, 20, '#835638');
  ctx.fillStyle = '#5A3826'; ctx.fillRect(-6, -150, 12, 300);
  rrect(ctx, -350, -60, 310, 30, 8, '#6E4630'); rrect(ctx, 40, -60, 310, 30, 8, '#6E4630');
  rrect(ctx, -350, 0, 310, 30, 8, '#6E4630'); rrect(ctx, 40, 0, 310, 30, 8, '#6E4630');
  ctx.fillStyle = rgba('#FFFFFF', 0.08); ctx.fillRect(-380, -130, 760, 14);
  ctx.restore();
}

// Tear-off calendar. origin = centre. cur/next = {m:'ИЮЛЬ', y:'2005'}; flip 0..1 = current page tearing away to reveal next
export function calendar(ctx, x, y, s, cur, { flip = 0, next = null } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  contactShadow(ctx, 0, 330, 300, 30, 0.22);
  rrect(ctx, -260, -320, 520, 640, 24, '#E9E2D6');
  const page = (pg) => {
    rrect(ctx, -260, -170, 520, 490, [0, 0, 24, 24], '#F2ECE2');
    ctx.fillStyle = '#D7473C'; ctx.font = '800 84px Montserrat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(pg.m, 0, -70);
    ctx.fillStyle = '#3A3440'; ctx.font = '900 210px Montserrat'; ctx.fillText(pg.y, 0, 110);
  };
  if (next && flip > 0) page(next); else page(cur);
  if (flip > 0 && flip < 1) {
    ctx.save(); ctx.translate(-260, -170); ctx.rotate(-flip * 0.7); ctx.translate(260 - flip * 120, 170 - flip * 420); ctx.globalAlpha = 1 - flip * 0.5; page(cur); ctx.restore();
  }
  rrect(ctx, -260, -320, 520, 160, [24, 24, 0, 0], '#D7473C');
  ctx.fillStyle = '#B83A31'; ctx.fillRect(-260, -170, 520, 10);
  for (const rx of [-150, 150]) { circle(ctx, rx, -320, 22, '#4A4450'); circle(ctx, rx, -320, 10, '#2A2630'); }
  ctx.restore();
}

// Laptop seen from the front-top: base + screen. origin = base front centre, s = width
export function laptop(ctx, x, y, s, screen) {
  ctx.save(); ctx.translate(x, y); const k = s / 1000; ctx.scale(k, k);
  contactShadow(ctx, 0, 0, 560, 40, 0.25);
  poly(ctx, [[-520, 0], [520, 0], [470, -70], [-470, -70]], '#B9BEC6');
  poly(ctx, [[-430, -20], [430, -20], [400, -60], [-400, -60]], '#9EA4AE');
  rrect(ctx, -480, -660, 960, 600, 26, '#3A3E48');
  ctx.save(); ctx.beginPath(); ctx.rect(-450, -630, 900, 540); ctx.clip(); ctx.translate(-450, -630); screen && screen(ctx, 900, 540); ctx.restore();
  ctx.restore();
}

// Fish-shaped pen. origin = centre, s = length
export function fishPen(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s / 100, s / 100);
  rrect(ctx, -50, -5, 70, 10, 5, '#3E7FC4'); poly(ctx, [[20, -5], [34, 0], [20, 5]], '#C9CDD4'); circle(ctx, 34, 0, 1.4, '#2A2A30');
  // fish body on the cap end
  ellipse(ctx, -36, 0, 20, 12, '#F2A63A'); poly(ctx, [[-54, 0], [-66, -12], [-64, 12]], '#E58A2A'); poly(ctx, [[-40, -10], [-30, -18], [-26, -9]], '#E58A2A');
  circle(ctx, -26, -3, 3.6, '#FFFFFF'); circle(ctx, -25.4, -3, 1.8, '#1A1614');
  ctx.fillStyle = rgba('#FFFFFF', 0.35); ctx.fillRect(-46, -4, 60, 2);
  ctx.restore();
}

// Ceramic doorknob with a painted face. origin = centre, s = diameter
export function faceKnob(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 100, s / 100);
  rrect(ctx, -10, 30, 20, 50, 4, '#B89A4E'); rrect(ctx, -30, 74, 60, 14, 6, '#A88A40');
  circle(ctx, 0, 0, 50, '#E9D9B8'); ellipse(ctx, 14, 12, 30, 34, '#D8C6A0'); circle(ctx, 0, 0, 50 * 0.0001, '#000');
  circle(ctx, -16, -8, 9, '#F7F2EA'); circle(ctx, 14, -8, 9, '#F7F2EA'); circle(ctx, -14, -7, 4.2, '#2A1E18'); circle(ctx, 16, -7, 4.2, '#2A1E18');
  ctx.strokeStyle = '#6E3A2A'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 8, 16, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  ellipse(ctx, -22, -24, 12, 6, 'rgba(255,255,255,0.55)', -0.5);
  ctx.restore();
}

// Camping stove with a blue flame. origin = base centre, s = width
export function campStove(ctx, x, y, s, lf = 0, { flame = true } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 100, s / 100);
  contactShadow(ctx, 0, 0, 60, 7, 0.28);
  rrect(ctx, -50, -36, 100, 36, 5, '#2E7A4E'); ctx.fillStyle = '#25643F'; ctx.fillRect(-50, -12, 100, 12);
  rrect(ctx, -54, -42, 108, 8, 3, '#C9CDD4'); ctx.fillStyle = '#9EA4AE'; for (const gx of [-30, 0, 30]) ctx.fillRect(gx - 2, -52, 4, 12);
  rrect(ctx, 36, -30, 12, 10, 3, '#E0B440');
  if (flame) {
    const f = Math.floor(lf / 2), r = mulberry32(f * 31 + 3);
    for (let i = -2; i <= 2; i++) { const hgt = 16 + r() * 8; poly(ctx, [[i * 9 - 4, -44], [i * 9, -44 - hgt], [i * 9 + 4, -44]], '#5AA8F0'); poly(ctx, [[i * 9 - 2, -44], [i * 9, -44 - hgt * 0.55], [i * 9 + 2, -44]], '#D6EEFF'); }
  }
  ctx.restore();
}

// Portable generator. origin = base centre, s = width
export function generator(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 100, s / 100);
  contactShadow(ctx, 0, 0, 62, 8, 0.3);
  ctx.fillStyle = '#2A2A30'; ctx.fillRect(-50, -70, 6, 64); ctx.fillRect(44, -70, 6, 64); ctx.fillRect(-50, -74, 100, 6);
  rrect(ctx, -42, -64, 84, 58, 6, '#D93A2E'); ctx.fillStyle = '#B42F25'; ctx.fillRect(-42, -26, 84, 20);
  rrect(ctx, -34, -56, 34, 24, 3, '#2E2E36'); for (let i = 0; i < 4; i++) { ctx.fillStyle = '#4A4A54'; ctx.fillRect(-31, -52 + i * 5, 28, 2); }
  circle(ctx, 20, -46, 7, '#E8E2D6'); circle(ctx, 20, -46, 3, '#2A2A30');
  rrect(ctx, 6, -24, 26, 10, 2, '#F0D25A');
  ellipse(ctx, -30, -2, 9, 5, '#1E1E24'); ellipse(ctx, 30, -2, 9, 5, '#1E1E24');
  ctx.restore();
}

// Beer keg. origin = base centre, s = height
export function keg(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 100, s / 100);
  contactShadow(ctx, 0, 0, 40, 6, 0.3);
  rrect(ctx, -32, -100, 64, 100, 8, '#B9BEC6'); ctx.fillStyle = '#9EA4AE'; ctx.fillRect(14, -100, 18, 100);
  ctx.fillStyle = '#8A909A'; for (const yy of [-82, -50, -18]) ctx.fillRect(-32, yy, 64, 5);
  rrect(ctx, -10, -108, 20, 10, 3, '#6E747E'); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(-24, -96, 6, 90);
  ctx.restore();
}

// Neon sign (beer mug), origin = centre, s = width, on 0..1
export function neonSign(ctx, x, y, s, on = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 100, s / 100);
  rrect(ctx, -50, -36, 100, 72, 8, '#26203A');
  const col = on > 0.5 ? '#FF6FB0' : '#6E4A5E', col2 = on > 0.5 ? '#FFD45A' : '#6E604A';
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (on > 0.5) { ctx.shadowColor = col; ctx.shadowBlur = 18; }
  ctx.strokeStyle = col2; ctx.lineWidth = 3.5; ctx.strokeRect(-20, -18, 26, 34);
  ctx.beginPath(); ctx.moveTo(6, -10); ctx.quadraticCurveTo(20, -10, 20, 0); ctx.quadraticCurveTo(20, 10, 6, 10); ctx.stroke();
  ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(-14, -20, 6, Math.PI, 2 * Math.PI); ctx.arc(-2, -22, 7, Math.PI, 2 * Math.PI); ctx.arc(8, -20, 5, Math.PI, 2 * Math.PI); ctx.stroke();
  ctx.shadowBlur = 0; ctx.restore();
}

// Snowmobile, side view facing right. origin = ground centre, s = length
export function snowmobile(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 100, s / 100);
  contactShadow(ctx, 0, 0, 55, 6, 0.28);
  // ski
  ctx.fillStyle = '#2A2A30'; ctx.fillRect(10, -4, 44, 4); ctx.beginPath(); ctx.arc(54, -8, 4, -Math.PI / 2, Math.PI / 2); ctx.fill(); ctx.fillRect(28, -16, 4, 12);
  // track
  rrect(ctx, -46, -14, 54, 14, 7, '#2E2E36'); for (let i = -40; i < 6; i += 8) circle(ctx, i, -7, 3, '#4A4A54');
  // body
  poly(ctx, [[-48, -16], [30, -16], [52, -22], [44, -34], [20, -36], [8, -44], [-30, -36], [-48, -30]], '#F2C22E');
  poly(ctx, [[-48, -16], [30, -16], [52, -22], [46, -26], [-48, -24]], '#D9A61E');
  rrect(ctx, -34, -44, 36, 9, 4, '#2A2A30'); // seat
  poly(ctx, [[12, -44], [24, -58], [30, -54], [22, -40]], 'rgba(170,215,240,0.8)'); // windshield
  ctx.fillStyle = '#2A2A30'; ctx.fillRect(4, -50, 3, 8); ctx.fillRect(0, -52, 14, 3);
  ctx.restore();
}

// Cube van facing right. origin = ground centre, s = length
export function cubeVan(ctx, x, y, s, lf = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 100, s / 100);
  contactShadow(ctx, 0, 0, 56, 6, 0.3);
  rrect(ctx, -50, -52, 64, 44, 3, '#F2EEE6'); ctx.fillStyle = '#D9D2C4'; ctx.fillRect(-50, -16, 64, 8);
  poly(ctx, [[14, -42], [32, -42], [44, -26], [46, -8], [14, -8]], '#3E78B8');
  poly(ctx, [[18, -38], [30, -38], [39, -26], [18, -26]], '#A9D3F0');
  ctx.fillStyle = '#2E5E94'; ctx.fillRect(14, -12, 32, 4); rrect(ctx, 42, -18, 5, 4, 1, '#F7E07A');
  for (const wx of [-34, 30]) { circle(ctx, wx, -6, 8, '#2A2A30'); circle(ctx, wx, -6, 3.5, '#9EA4AE'); ctx.save(); ctx.translate(wx, -6); ctx.rotate(lf * 0.4); ctx.fillStyle = '#6E747E'; ctx.fillRect(-0.8, -3.5, 1.6, 7); ctx.restore(); }
  ctx.restore();
}

// Paper document (rounded sheet with lines), origin = top-left, w x h
export function paperSheet(ctx, x, y, w, h, { base = '#F6EBD6', edge = '#E2D2B4' } = {}) {
  ctx.save(); ctx.shadowColor = 'rgba(40,25,10,0.28)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  rrect(ctx, x, y, w, h, 10, base); ctx.restore();
  ctx.fillStyle = edge; ctx.fillRect(x + 24, y + 24, w - 48, 4); ctx.fillRect(x + 24, y + h - 28, w - 48, 4);
}

// Key on ring. origin = ring centre, s = length
export function houseKey(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s / 100, s / 100);
  ctx.strokeStyle = '#B9BEC6'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 14, 0, 7); ctx.stroke();
  circle(ctx, 30, 0, 16, '#E8B64A'); circle(ctx, 30, 0, 6, rgba('#000000', 0.0)); circle(ctx, 24, -4, 4, '#F7E3A2');
  ctx.fillStyle = '#E8B64A'; ctx.fillRect(44, -5, 54, 10); ctx.fillRect(80, 5, 6, 10); ctx.fillRect(90, 5, 6, 8);
  ctx.fillStyle = '#C99A32'; ctx.fillRect(44, 2, 54, 3);
  circle(ctx, 30, 0, 5, '#C99A32');
  ctx.restore();
}

// Snow globe with a little house inside. origin = base centre, s = height, lf for snow
export function snowGlobe(ctx, x, y, s, lf = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 100, s / 100);
  contactShadow(ctx, 0, 0, 44, 6, 0.3);
  poly(ctx, [[-36, 0], [36, 0], [30, -20], [-30, -20]], '#7A4A30'); ctx.fillStyle = '#5E3826'; ctx.fillRect(-34, -6, 68, 6);
  ctx.fillStyle = '#E8C25A'; ctx.fillRect(-30, -22, 60, 4);
  ctx.save(); ctx.beginPath(); ctx.arc(0, -58, 40, 0, 7); ctx.clip();
  const g = ctx.createLinearGradient(0, -98, 0, -18); g.addColorStop(0, '#6E8FCB'); g.addColorStop(1, '#B9D3F0'); ctx.fillStyle = g; ctx.fillRect(-40, -98, 80, 80);
  ellipse(ctx, 0, -24, 46, 14, '#F4F6FA');
  // tiny house + tree
  ctx.fillStyle = '#C24A3A'; ctx.fillRect(-14, -46, 24, 18); poly(ctx, [[-18, -46], [-2, -60], [14, -46]], '#F4F6FA'); ctx.fillStyle = '#FFD98A'; ctx.fillRect(-6, -40, 7, 7);
  poly(ctx, [[20, -28], [27, -50], [34, -28]], '#3E7A4E'); poly(ctx, [[22, -38], [27, -56], [32, -38]], '#4E8E5A');
  const r = mulberry32(19);
  for (let i = 0; i < 26; i++) { const sx = (r() - 0.5) * 76, sy0 = r() * 80, sp = 0.15 + r() * 0.3; const yy = -98 + ((sy0 + lf * sp * 1.6) % 80); circle(ctx, sx + Math.sin(lf * 0.08 + i) * 3, yy, 1.4 + r() * 1.4, '#FFFFFF'); }
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.arc(0, -58, 40, 0, 7); ctx.fillStyle = 'rgba(220,240,255,0.10)'; ctx.fill(); ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -58, 32, 1.1 * Math.PI, 1.45 * Math.PI); ctx.stroke();
  circle(ctx, -18, -82, 3, 'rgba(255,255,255,0.9)');
  ctx.restore();
}

// Film clapperboard. origin = centre, s = width, open 0..1 (0 closed)
export function clapper(ctx, x, y, s, open = 0, label = 'РОЛЬ В ФИЛЬМЕ') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 100, s / 100);
  rrect(ctx, -50, -24, 100, 64, 4, '#2A2A30');
  ctx.fillStyle = '#F2EDE6'; ctx.fillRect(-46, -2, 92, 2); ctx.fillRect(-46, 18, 92, 2); ctx.fillRect(0, -2, 2, 20);
  ctx.font = '800 9px Montserrat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 30);
  ctx.font = '700 7px Montserrat'; ctx.fillText('СЦЕНА 1', -24, 9); ctx.fillText('ДУБЛЬ 1', 24, 9);
  const stripes = (yy) => { for (let i = 0; i < 6; i++) poly(ctx, [[-50 + i * 17, yy], [-41 + i * 17, yy], [-49 + i * 17, yy + 12], [-58 + i * 17, yy + 12]], '#F2EDE6'); };
  ctx.save(); ctx.beginPath(); ctx.rect(-50, -24, 100, 12); ctx.clip(); ctx.fillStyle = '#2A2A30'; ctx.fillRect(-50, -24, 100, 12); stripes(-24); ctx.restore();
  ctx.save(); ctx.translate(-50, -24); ctx.rotate(-open * 0.5);
  ctx.beginPath(); ctx.rect(0, -12, 100, 12); ctx.clip(); ctx.fillStyle = '#2A2A30'; ctx.fillRect(0, -12, 100, 12); ctx.translate(50, 0); stripes(-12);
  ctx.restore();
  ctx.restore();
}

// Backstage pass on a lanyard. origin = card centre, s = card width
export function backstagePass(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s / 100, s / 100);
  ctx.strokeStyle = '#2A2A30'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-20, -70); ctx.lineTo(-6, -68); ctx.moveTo(20, -70); ctx.lineTo(6, -68); ctx.stroke();
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5; rrect(ctx, -50, -66, 100, 140, 8, '#F2EDE6'); ctx.restore();
  rrect(ctx, -50, -66, 100, 36, [8, 8, 0, 0], '#1E1A26');
  ctx.fillStyle = '#FFD45A'; ctx.font = '900 15px Montserrat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BACKSTAGE', 0, -48);
  ctx.fillStyle = '#2A2A30'; ctx.font = '800 11px Montserrat'; ctx.fillText('ОДИН ДЕНЬ', 0, -12); ctx.fillText('С ЭЛИСОМ', 0, 6); ctx.fillText('КУПЕРОМ', 0, 24);
  // star
  ctx.fillStyle = '#E23A2E'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 6 : 14; ctx.lineTo(Math.cos(a) * rr, 50 + Math.sin(a) * rr); } ctx.closePath(); ctx.fill();
  rrect(ctx, -12, -64, 24, 6, 3, '#9EA4AE');
  ctx.restore();
}

// Electric guitar, origin = body centre, s = length
export function guitar(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s / 100, s / 100);
  ctx.fillStyle = '#6E4A30'; ctx.fillRect(-3, -70, 6, 60); rrect(ctx, -6, -82, 12, 14, 3, '#2A2A30');
  ctx.beginPath(); ctx.moveTo(0, -14); ctx.bezierCurveTo(16, -22, 24, -6, 16, 4); ctx.bezierCurveTo(28, 14, 20, 30, 0, 30); ctx.bezierCurveTo(-20, 30, -28, 14, -16, 4); ctx.bezierCurveTo(-24, -6, -16, -22, 0, -14); ctx.fillStyle = '#B8262E'; ctx.fill();
  ctx.fillStyle = '#F2EDE6'; ctx.fillRect(-8, 8, 16, 4); ctx.fillRect(-6, -2, 12, 3); circle(ctx, 12, 18, 2.4, '#E8C25A');
  ctx.restore();
}

// Red rubber stamp text box (opaque), call after positioning. d = frames since slam
export function stampBox(ctx, x, y, label, d, { size = 70, rot = 0.11, color = '#E8382E' } = {}) {
  if (d < 1) return;
  let s = d === 1 ? 1.9 : d === 2 ? 1.0 : d === 3 ? 0.982 : d === 4 ? 1.008 : 1;
  ctx.save(); ctx.globalAlpha = d === 1 ? 0.3 : 1; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.font = `900 ${size}px Montserrat`; const tw = ctx.measureText(label).width, bw = tw + size * 0.9, bh = size * 1.35;
  ctx.strokeStyle = color; ctx.lineWidth = size * 0.11; ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
  ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, size * 0.04);
  ctx.restore();
}

// Town sign on two posts. origin = ground centre
export function townSign(ctx, x, y, s, top, bottom) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 100, s / 100);
  ctx.fillStyle = '#6E4A30'; ctx.fillRect(-46, -70, 6, 70); ctx.fillRect(40, -70, 6, 70);
  rrect(ctx, -56, -100, 112, 46, 4, '#2E6E4A'); ctx.fillStyle = '#F2EDE6'; ctx.fillRect(-52, -96, 104, 2); ctx.fillRect(-52, -60, 104, 2);
  ctx.fillStyle = '#F2EDE6'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '800 15px Montserrat'; ctx.fillText(top, 0, -82);
  ctx.font = '600 8px Montserrat'; ctx.fillText(bottom, 0, -67);
  ctx.restore();
}

// Simple grain silo / elevator (prairie landmark). origin = ground centre
export function grainElevator(c, x, y, s, col = '#C2533E') {
  c.save(); c.translate(x, y); c.scale(s / 100, s / 100);
  c.fillStyle = col; c.fillRect(-30, -150, 60, 150); c.fillStyle = shade(col, -0.18); c.fillRect(12, -150, 18, 150);
  poly(c, [[-34, -150], [0, -176], [34, -150]], '#8E8E96'); c.fillStyle = '#A84634'; c.fillRect(-14, -196, 28, 30); poly(c, [[-18, -196], [0, -210], [18, -196]], '#8E8E96');
  c.fillStyle = '#F2EDE6'; c.font = '800 13px Montserrat'; c.textAlign = 'center'; c.save(); c.translate(-4, -80); c.rotate(-Math.PI / 2); c.fillText('KIPLING', 0, 0); c.restore();
  c.restore();
}

// Rooftop silhouettes row (for windows/backgrounds). colors
export function skyline(c, y, { col = '#7E8CA8', seed = 3, h0 = 80, h1 = 260, w0 = 60, w1 = 160, x0 = -64, x1 = W + 64 } = {}) {
  const r = mulberry32(seed); let x = x0; c.fillStyle = col;
  while (x < x1) { const w = w0 + r() * (w1 - w0), h = h0 + r() * (h1 - h0); c.fillRect(x, y - h, w - 6, h + 400); x += w; }
}
