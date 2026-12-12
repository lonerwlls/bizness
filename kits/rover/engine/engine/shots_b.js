// Builder B shots: s5_arrive, s6_cu, s8_desk, s10_dusk.
import { W, H, FPS, clamp01, lerp, mulberry32, easeOutCubic, easeInOutSine, pose, mix, shade, rgba, poly, ellipse, circle,
  framePlate, drawFramePlate, drawMotes, drawCalloutArrow, getBlinkState, OVERSCAN } from './lib.js';
import { drawPerson, drawLustig, drawHand, taper, LUSTIG } from './b_char.js';
import { drawTower } from './a_tower.js';

// camera: zoom about (cx,cy) + translation, scaled by parallax depth (0 = locked far, 1 = hero)
function cam(ctx, z, tx, ty, depth = 1, cx = W / 2, cy = H / 2) {
  const s = 1 + (z - 1) * depth; ctx.translate(cx + tx * depth, cy + ty * depth); ctx.scale(s, s); ctx.translate(-cx, -cy);
}
const PAD = OVERSCAN;

// ======================================================================================
// Grand hotel lobby (ref 21/22 symmetric one-point; marble, gold trim, chandelier, emerald carpet)
// ======================================================================================
const VP = { x: 960, y: 430 }, FLOOR_Y = 700;
const GOLD = '#E6B44A', GOLD_D = '#9E7A26', GOLD_L = '#FAD27A';
function lobby(c) {
  const R = mulberry32(2104);
  // ceiling band + wall (warm marble, lighter toward the floor)
  const g = c.createLinearGradient(0, -PAD, 0, FLOOR_Y); g.addColorStop(0, '#DCD1BD'); g.addColorStop(1, '#EFE5D3');
  c.fillStyle = g; c.fillRect(-PAD, -PAD, W + 2 * PAD, FLOOR_Y + PAD);
  c.fillStyle = '#CFC3AD'; c.fillRect(-PAD, -PAD, W + 2 * PAD, 96 + PAD);
  c.fillStyle = '#C2B59E'; for (let x = -PAD; x < W + PAD; x += 46) c.fillRect(x, 70, 26, 22); // dentils
  c.fillStyle = GOLD_D; c.fillRect(-PAD, 96, W + 2 * PAD, 10); c.fillStyle = GOLD; c.fillRect(-PAD, 96, W + 2 * PAD, 5);
  // soft wall AO capsules behind pilasters
  c.save(); c.filter = 'blur(16px)'; c.fillStyle = 'rgba(60,40,20,0.07)';
  for (const px of [330, 610, 1310, 1590]) { c.beginPath(); c.roundRect(px + (px < 960 ? 40 : -100), 140, 60, 560, 30); c.fill(); }
  c.restore();
  // panels between pilasters: gold-framed emerald silk
  for (const [x0, x1] of [[60, 270], [400, 550], [1370, 1520], [1650, 1860]]) {
    c.fillStyle = GOLD_D; c.fillRect(x0, 200, x1 - x0, 360); c.fillStyle = GOLD; c.fillRect(x0 + 4, 200, x1 - x0 - 8, 356);
    c.fillStyle = '#2E5E46'; c.fillRect(x0 + 14, 214, x1 - x0 - 28, 332);
    c.fillStyle = '#356A50'; c.fillRect(x0 + 14, 214, (x1 - x0 - 28) * 0.5, 332);
    c.fillStyle = GOLD_L; const dx = (x0 + x1) / 2; poly(c, [[dx, 340], [dx + 22, 380], [dx, 420], [dx - 22, 380]], GOLD_L);
  }
  // central arch to the grand staircase
  const ax = 960, aw = 200, aTop = 420;
  c.save(); c.beginPath(); c.moveTo(ax - aw, FLOOR_Y); c.lineTo(ax - aw, aTop); c.arc(ax, aTop, aw, Math.PI, 0); c.lineTo(ax + aw, FLOOR_Y); c.closePath(); c.clip();
  const ig = c.createLinearGradient(0, 200, 0, FLOOR_Y); ig.addColorStop(0, '#F2D49A'); ig.addColorStop(1, '#E0B676'); c.fillStyle = ig; c.fillRect(ax - aw, 200, aw * 2, 520);
  // back window light in the arch
  c.fillStyle = '#FBEBC4'; c.beginPath(); c.moveTo(ax - 70, 520); c.lineTo(ax - 70, 380); c.arc(ax, 380, 70, Math.PI, 0); c.lineTo(ax + 70, 520); c.fill();
  c.fillStyle = '#E8C98C'; c.fillRect(ax - 3, 310, 6, 210); c.fillRect(ax - 70, 440, 140, 6);
  // stairs (stepped bands) with the carpet running up
  for (let i = 0; i < 8; i++) { const y = 540 + i * 20; c.fillStyle = i % 2 ? '#C9A574' : '#D9B98A'; c.fillRect(ax - aw, y, aw * 2, 20); c.fillStyle = i % 2 ? '#2C6347' : '#357552'; c.fillRect(ax - 60 - i * 6, y, 120 + i * 12, 20); }
  c.fillStyle = 'rgba(70,40,10,0.18)'; c.fillRect(ax - aw, 200, 34, 520); c.fillRect(ax + aw - 34, 200, 34, 520);
  c.restore();
  // arch frame (gold, lit rim + shadow side)
  c.save(); c.lineWidth = 22; c.strokeStyle = GOLD_D; c.beginPath(); c.moveTo(ax - aw - 11, FLOOR_Y); c.lineTo(ax - aw - 11, aTop); c.arc(ax, aTop, aw + 11, Math.PI, 0); c.lineTo(ax + aw + 11, FLOOR_Y); c.stroke();
  c.lineWidth = 9; c.strokeStyle = GOLD_L; c.beginPath(); c.moveTo(ax - aw - 15, FLOOR_Y); c.lineTo(ax - aw - 15, aTop); c.arc(ax, aTop, aw + 15, Math.PI, 0); c.lineTo(ax + aw + 15, FLOOR_Y); c.stroke();
  c.restore();
  poly(c, [[ax - 26, aTop - aw - 30], [ax + 26, aTop - aw - 30], [ax + 18, aTop - aw + 10], [ax - 18, aTop - aw + 10]], GOLD); // keystone
  // pilasters: marble with light/shade split, gold capitals + bases, sconces
  for (const px of [330, 610, 1310, 1590]) {
    c.fillStyle = '#F6EEE0'; c.fillRect(px - 45, 106, 90, 594); c.fillStyle = '#D9CFBD'; c.fillRect(px + 12, 106, 33, 594);
    c.fillStyle = 'rgba(150,130,100,0.25)'; for (const fx of [-24, -8, 8, 24]) c.fillRect(px + fx - 2, 170, 4, 470); // flutes
    c.fillStyle = GOLD_D; c.fillRect(px - 58, 106, 116, 50); c.fillStyle = GOLD; c.fillRect(px - 58, 106, 116, 30);
    c.fillStyle = GOLD_L; c.fillRect(px - 58, 106, 116, 6); circle(c, px - 38, 138, 10, GOLD_L); circle(c, px + 38, 138, 10, GOLD);
    c.fillStyle = GOLD_D; c.fillRect(px - 56, 660, 112, 40); c.fillStyle = GOLD; c.fillRect(px - 56, 660, 112, 12);
    // sconce
    c.fillStyle = GOLD_D; c.fillRect(px - 5, 300, 10, 50); poly(c, [[px - 22, 300], [px + 22, 300], [px + 14, 286], [px - 14, 286]], GOLD);
    const sg = c.createRadialGradient(px, 268, 0, px, 268, 90); sg.addColorStop(0, 'rgba(255,236,190,0.55)'); sg.addColorStop(1, 'rgba(255,236,190,0)'); c.fillStyle = sg; c.fillRect(px - 90, 178, 180, 180);
    ellipse(c, px, 270, 13, 19, '#FFF6DC');
  }
  // wainscot
  c.fillStyle = '#C2BAAA'; c.fillRect(-PAD, 600, 330 - 45 + PAD, 100); c.fillRect(375, 600, 190, 100); c.fillRect(1355, 600, 190, 100); c.fillRect(1635, 600, W - 1635 + PAD, 100);
  c.fillStyle = '#AAA69A'; c.fillRect(-PAD, 684, W + 2 * PAD, 16);
  c.fillStyle = GOLD; for (const [a, b] of [[-PAD, 285], [375, 565], [1355, 1545], [1635, W + PAD]]) c.fillRect(a, 600, b - a, 5);
  // floor: perspective marble checker
  const rowY = (k) => VP.y + (FLOOR_Y - VP.y) * (1 + 0.32 * k);
  const colX = (X, y) => VP.x + X * (y - VP.y) / (FLOOR_Y - VP.y);
  for (let k = 0; k < 6; k++) {
    const y0 = rowY(k), y1 = rowY(k + 1);
    for (let i = -14; i < 14; i++) {
      const X0 = i * 150, X1 = (i + 1) * 150;
      c.fillStyle = (i + k) % 2 ? '#CBC1AF' : '#D9D0BF';
      poly(c, [[colX(X0, y0), y0], [colX(X1, y0), y0], [colX(X1, y1), y1], [colX(X0, y1), y1]], c.fillStyle);
    }
  }
  // far floor band + seam
  c.fillStyle = 'rgba(80,60,40,0.12)'; c.fillRect(-PAD, FLOOR_Y, W + 2 * PAD, 14);
  // emerald carpet runner with gold edges
  const cw = 150;
  poly(c, [[colX(-cw, FLOOR_Y), FLOOR_Y], [colX(cw, FLOOR_Y), FLOOR_Y], [colX(cw, H + PAD), H + PAD], [colX(-cw, H + PAD), H + PAD]], '#E2B04A');
  poly(c, [[colX(-cw + 10, FLOOR_Y), FLOOR_Y], [colX(cw - 10, FLOOR_Y), FLOOR_Y], [colX(cw - 10, H + PAD), H + PAD], [colX(-cw + 10, H + PAD), H + PAD]], '#2F6A4A');
  poly(c, [[colX(-cw + 26, FLOOR_Y), FLOOR_Y], [colX(-cw + 30, FLOOR_Y), FLOOR_Y], [colX(-cw + 30, H + PAD), H + PAD], [colX(-cw + 26, H + PAD), H + PAD]], '#C99A3E');
  poly(c, [[colX(cw - 30, FLOOR_Y), FLOOR_Y], [colX(cw - 26, FLOOR_Y), FLOOR_Y], [colX(cw - 26, H + PAD), H + PAD], [colX(cw - 30, H + PAD), H + PAD]], '#C99A3E');
  // window-light patches on the floor (hard parallelograms, a 0.21)
  c.fillStyle = 'rgba(252,235,189,0.16)'; poly(c, [[860, 704], [1060, 704], [1150, 900], [770, 900]]);  c.fill();
  // potted palms at the sides (flat lineless fronds)
  for (const [px, s] of [[120, 1], [1800, -1]]) {
    c.fillStyle = '#F2EADA'; c.beginPath(); c.moveTo(px - 70, 760); c.lineTo(px + 70, 760); c.lineTo(px + 52, 880); c.lineTo(px - 52, 880); c.closePath(); c.fill();
    c.fillStyle = '#D6CCBA'; c.fillRect(px + 10 * s, 760, 50 * s, 120); c.fillStyle = GOLD; c.fillRect(px - 72, 756, 144, 12); c.fillRect(px - 56, 860, 112, 8);
    const fr = mulberry32(px);
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * 0.36 + (fr() - 0.5) * 0.1, L = 190 + fr() * 70;
      const ex = px + Math.cos(a) * L, ey = 740 + Math.sin(a) * L * 0.95;
      taper(c, [px, 750], [px + Math.cos(a) * L * 0.5, 750 + Math.sin(a) * L * 0.75 - 40], [ex, ey + 40], 36, i % 2 ? '#3E6E46' : '#4A7E50', 0.15);
    }
  }
  // chandelier (hangs from the top centre)
  const chx = 960, chy = 170;
  c.fillStyle = GOLD_D; c.fillRect(chx - 4, -PAD, 8, chy - 40 + PAD);
  ellipse(c, chx, chy - 40, 26, 12, GOLD);
  for (const tier of [{ y: chy, rx: 190, n: 8, s: 1 }, { y: chy - 52, rx: 110, n: 6, s: 0.75 }]) {
    ellipse(c, chx, tier.y + 8, tier.rx, 22 * tier.s, GOLD_D); ellipse(c, chx, tier.y + 2, tier.rx, 18 * tier.s, GOLD);
    for (let i = 0; i < tier.n; i++) {
      const a = (i + 0.5) / tier.n * Math.PI * 2, bx = chx + Math.cos(a) * tier.rx, by = tier.y + Math.sin(a) * 20 * tier.s;
      if (Math.sin(a) < -0.2) continue;
      c.fillStyle = '#F6EEDC'; c.fillRect(bx - 5 * tier.s, by - 30 * tier.s, 10 * tier.s, 30 * tier.s);
      const bg = c.createRadialGradient(bx, by - 40 * tier.s, 0, bx, by - 40 * tier.s, 60 * tier.s); bg.addColorStop(0, 'rgba(255,240,200,0.6)'); bg.addColorStop(1, 'rgba(255,240,200,0)');
      c.fillStyle = bg; c.fillRect(bx - 60, by - 100, 120, 120); ellipse(c, bx, by - 40 * tier.s, 7 * tier.s, 11 * tier.s, '#FFF7DE');
      poly(c, [[bx, by + 18 * tier.s], [bx + 6 * tier.s, by + 30 * tier.s], [bx, by + 44 * tier.s], [bx - 6 * tier.s, by + 30 * tier.s]], '#F6F2EE');
    }
    ellipse(c, chx, tier.y + 26 * tier.s, tier.rx * 0.35, 14 * tier.s, GOLD_D);
  }
  poly(c, [[chx, chy + 40], [chx + 14, chy + 70], [chx, chy + 100], [chx - 14, chy + 70]], '#F6F2EE');
  const cg = c.createRadialGradient(chx, chy, 0, chx, chy, 420); cg.addColorStop(0, 'rgba(255,230,180,0.18)'); cg.addColorStop(1, 'rgba(255,230,180,0)'); c.fillStyle = cg; c.fillRect(chx - 420, chy - 420, 840, 840);
  void R;
}

// ======================================================================================
// s5_arrive — medium-wide lobby; Lustig walks in from screen-left, tips his hat
// ======================================================================================
function s5(ctx, lf, S) {
  const t = lf / FPS, z = 1 + 0.03 * easeInOutSine(lf / S.dur);
  const bg = framePlate('b_lobby', lobby);
  ctx.save(); cam(ctx, z, -6 * lf / S.dur, 0, 0.9); drawFramePlate(ctx, bg); ctx.restore();
  // walk: smooth 24 fps slide (eases to a stop at lf 14), hop-bob + waddle in drawPerson
  const stopF = 14, u = clamp01(lf / stopF);
  const x = lerp(-150, 700, 1 - (1 - u) ** 1.6), walking = lf < stopF;
  const dist = x + 150;
  const pf = pose(lf);
  let arm = 'down', hatLift = 0, facing = walking ? 'right' : 'front', mood = 'smug', hatTilt = 0, mouth;
  if (pf >= 14 && pf < 22) { arm = 'tip'; hatLift = pf >= 16 && pf < 20 ? 0.07 : 0.02; hatTilt = pf >= 16 && pf < 20 ? -0.12 : -0.04; mouth = pf >= 16 ? 'smile-s' : undefined; }
  ctx.save(); cam(ctx, z, -6 * lf / S.dur, 0, 1);
  drawLustig(ctx, x, 975, 540, { lf, walk: walking ? dist / 300 : undefined, facing, arm, armSide: 'right', hatLift, hatTilt, mood, mouth, light: 'warm', scleraC: '#FBF1E6', shadow: true, gaze: walking ? { x: 0.5, y: 0 } : { x: 0, y: 0.1 } });
  ctx.restore();
  drawMotes(ctx, lf, { seed: 55, n: 18, color: '#F0C060', alpha: 0.5, rMin: 1.5, rMax: 3, vx: 4, vy: -6 });
  void t;
}

// ======================================================================================
// s6_cu — chest-up close-up, lobby BG blurred (σ ≤ 3), callout "victor lustig" from lf 0, one blink
// ======================================================================================
// reverse angle in the same lobby, drawn natively at CU scale: big gold-framed emerald silk panel behind the
// callout (dark negative space for the light text), marble pilaster + sconce behind the head, chandelier glow.
function lobbyCU(c) {
  const g = c.createLinearGradient(0, -PAD, 0, H + PAD); g.addColorStop(0, '#D8CCB6'); g.addColorStop(1, '#E8DCC8');
  c.fillStyle = g; c.fillRect(-PAD, -PAD, W + 2 * PAD, H + 2 * PAD);
  // emerald silk panel (left), gold frame
  c.fillStyle = GOLD_D; c.fillRect(-40, 40, 1010, 900); c.fillStyle = GOLD; c.fillRect(-40, 40, 1000, 890);
  c.fillStyle = '#29563F'; c.fillRect(-10, 70, 940, 830); c.fillStyle = '#2F6047'; c.fillRect(-10, 70, 470, 830);
  c.fillStyle = 'rgba(255,255,255,0.05)'; for (let x = 20; x < 930; x += 90) c.fillRect(x, 70, 26, 830); // silk sheen stripes
  poly(c, [[470, 760], [520, 830], [470, 900], [420, 830]], GOLD_L);
  // pilaster behind the head
  c.fillStyle = '#F6EEE0'; c.fillRect(1100, -PAD, 230, H + 2 * PAD); c.fillStyle = '#D9CFBD'; c.fillRect(1250, -PAD, 80, H + 2 * PAD);
  c.fillStyle = 'rgba(150,130,100,0.22)'; for (const fx of [1140, 1180, 1220, 1260, 1300]) c.fillRect(fx, -PAD, 9, H + 2 * PAD);
  // wall panel right + sconce glow
  c.fillStyle = GOLD; c.fillRect(1450, 120, 500, 760); c.fillStyle = '#E2D6C0'; c.fillRect(1470, 140, 480, 720);
  const sg = c.createRadialGradient(1700, 260, 0, 1700, 260, 260); sg.addColorStop(0, 'rgba(255,236,190,0.7)'); sg.addColorStop(1, 'rgba(255,236,190,0)'); c.fillStyle = sg; c.fillRect(1440, 0, 520, 520);
  ellipse(c, 1700, 250, 30, 44, '#FFF6DC'); poly(c, [[1650, 300], [1750, 300], [1730, 330], [1670, 330]], GOLD); c.fillStyle = GOLD_D; c.fillRect(1690, 330, 20, 120);
  // wainscot + floor glimpse
  c.fillStyle = '#C2BAAA'; c.fillRect(-PAD, 960, W + 2 * PAD, 200); c.fillStyle = GOLD; c.fillRect(-PAD, 955, W + 2 * PAD, 8);
  // warm chandelier glow from the top
  const cg = c.createRadialGradient(700, -100, 0, 700, -100, 700); cg.addColorStop(0, 'rgba(255,226,170,0.35)'); cg.addColorStop(1, 'rgba(255,226,170,0)'); c.fillStyle = cg; c.fillRect(-PAD, -PAD, 1500, 700);
}
function s6(ctx, lf, S) {
  const u = lf / S.dur, z = 1 + 0.025 * u, dx = -10 + 20 * u;
  const bg = framePlate('b_lobby_cu', lobbyCU, { blur: 2.5 });
  ctx.save(); cam(ctx, 1 + (z - 1) * 0.6, dx * 0.4, 0, 1); drawFramePlate(ctx, bg); ctx.restore();
  ctx.save(); cam(ctx, z, dx, 0, 1);
  const pf = pose(lf), lustigF = S.cue.lustig ?? 9;
  const blinkAt = 18, d = lf - blinkAt;
  const blink = d >= 0 && d < 2 ? 'closed1' : d >= 2 && d < 4 ? 'closed2' : d === 4 ? 'blank' : 'open';
  const gaze = pf < lustigF ? { x: -0.25, y: 0.05 } : lf > blinkAt + 4 ? { x: 0.2, y: 0.1 } : { x: -0.05, y: 0.1 };
  drawLustig(ctx, 1330, 1830, 1650, { lf, hat: 'none', mood: 'smug', blink, gaze, light: 'warm', scleraC: '#FBF1E6', keyLeft: true,
    mouth: pf >= lustigF ? 'smirk' : 'smile-s', browUp: pf >= lustigF ? 1 : -1, headTilt: pf >= lustigF ? -0.03 : 0, rim: 'rgba(255,214,160,0.35)' });
  ctx.restore();
  // callout — bare lowercase Inter 700, x-height 74 px, present from lf 0, locked to the screen
  const xh = 70, fs = Math.round(xh / 0.546), word = 'victor lustig';
  ctx.save(); ctx.font = `700 ${fs}px Inter`; ctx.letterSpacing = (-0.015 * fs).toFixed(2) + 'px';
  // tip stops ~20 px short of the ear; tail drops from under "lu" of lustig (≈60 % along the word)
  const tipX = 985, span = 2.9 * xh, ax = tipX - span, tw = ctx.measureText(word).width, tx = ax - tw * 0.84, by = 380;
  ctx.fillStyle = '#F2EDE6'; ctx.textBaseline = 'alphabetic'; ctx.fillText(word, tx, by); ctx.restore();
  const ay = by + 0.42 * xh;
  drawCalloutArrow(ctx, { x: ax, y: ay }, { x: ax, y: ay + 1.4 * xh }, { x: tipX, y: ay + 1.4 * xh }, { x: xh });
  drawMotes(ctx, lf, { seed: 66, n: 10, color: '#F5E8B0', alpha: 0.45, rMin: 2, rMax: 4, vx: 5, vy: -8 });
}

// ======================================================================================
// s8_desk — night hotel room, green banker's lamp, Lustig at a desk holding up the forged letter
// ======================================================================================
function room(c) {
  c.fillStyle = '#4A3630'; c.fillRect(-PAD, -PAD, W + 2 * PAD, H + 2 * PAD);
  c.fillStyle = '#523C34'; // wallpaper diamonds +6 %
  for (let y = -PAD; y < 800; y += 64) for (let x = -PAD + ((y / 64) % 2 ? 0 : 20); x < W + PAD; x += 40) poly(c, [[x, y], [x + 15, y + 30], [x, y + 60], [x - 15, y + 30]], '#533F36');
  c.fillStyle = '#3A2A24'; c.fillRect(-PAD, 0, W + 2 * PAD, 26); c.fillStyle = '#6A4A32'; c.fillRect(-PAD, 26, W + 2 * PAD, 10);
  // wainscot
  c.fillStyle = '#3E2C22'; c.fillRect(-PAD, 640, W + 2 * PAD, 460); c.fillStyle = '#5A3E2A'; c.fillRect(-PAD, 640, W + 2 * PAD, 12);
  // window, night Paris
  const wx0 = 1330, wx1 = 1790, wy0 = 110, wy1 = 600;
  const sg = c.createLinearGradient(0, wy0, 0, wy1); sg.addColorStop(0, '#262C48'); sg.addColorStop(1, '#3A426E'); c.fillStyle = sg; c.fillRect(wx0, wy0, wx1 - wx0, wy1 - wy0);
  const R = mulberry32(808); for (let i = 0; i < 26; i++) circle(c, wx0 + R() * (wx1 - wx0), wy0 + R() * 300, 1 + R() * 2.2, '#E6EEFC');
  c.save(); c.beginPath(); c.rect(wx0, wy0, wx1 - wx0, wy1 - wy0); c.clip();
  circle(c, 1420, 190, 34, '#E6E2D6'); circle(c, 1408, 182, 7, '#CECABE');
  try { drawTower(c, 1610, 560, 330, { grade: 'night', detail: 0.6 }); } catch (e) { /* stub-safe */ }
  c.fillStyle = '#22263E'; let x = wx0 - 10; const r2 = mulberry32(99);
  while (x < wx1) { const w = 40 + r2() * 60, h = 30 + r2() * 50; c.fillRect(x, wy1 - h, w + 2, h); if (r2() < 0.5) { c.fillStyle = '#FBC97A'; c.fillRect(x + w * 0.4, wy1 - h + 12, 6, 8); c.fillStyle = '#22263E'; } x += w; }
  c.restore();
  c.fillStyle = '#E8DCC4'; c.fillRect(wx0 - 14, wy0 - 14, wx1 - wx0 + 28, 14); c.fillRect(wx0 - 14, wy1, wx1 - wx0 + 28, 18); c.fillRect(wx0 - 14, wy0, 14, wy1 - wy0); c.fillRect(wx1, wy0, 14, wy1 - wy0);
  c.fillRect((wx0 + wx1) / 2 - 5, wy0, 10, wy1 - wy0); c.fillRect(wx0, (wy0 + wy1) / 2 - 5, wx1 - wx0, 10);
  // curtains (crimson, fold seams)
  for (const [x0, x1] of [[wx0 - 70, wx0 + 40], [wx1 - 40, wx1 + 70]]) {
    c.fillStyle = '#823931'; c.beginPath(); c.moveTo(x0, 60); c.lineTo(x1, 60); c.lineTo(x1 - (x0 < wx0 ? 10 : -10), 640); c.lineTo(x0 + (x0 < wx0 ? -6 : 6), 640); c.closePath(); c.fill();
    c.fillStyle = '#6A2C26'; for (let i = 1; i < 3; i++) c.fillRect(x0 + (x1 - x0) * i / 3 - 3, 70, 6, 560);
  }
  c.fillStyle = '#6A4A32'; c.fillRect(wx0 - 100, 52, wx1 - wx0 + 200, 14); circle(c, wx0 - 100, 59, 12, '#BD923D'); circle(c, wx1 + 100, 59, 12, '#BD923D');
  // framed picture (left), brass + dark
  c.fillStyle = '#8F6825'; c.fillRect(170, 170, 260, 200); c.fillStyle = '#BD923D'; c.fillRect(176, 176, 248, 188); c.fillStyle = '#2E3B36'; c.fillRect(192, 192, 216, 156);
  c.fillStyle = '#4A5E52'; poly(c, [[192, 348], [262, 262], [320, 320], [360, 280], [408, 348]], '#4A5E52');
  // lamp glow on the dark wall (radial, rule 5)
  const lg = c.createRadialGradient(330, 560, 0, 330, 560, 420); lg.addColorStop(0, 'rgba(255,200,140,0.22)'); lg.addColorStop(1, 'rgba(255,200,140,0)'); c.fillStyle = lg; c.fillRect(-PAD, 140, 900, 900);
}
function deskFG(c) {
  // desk top (seen slightly from above) + front with drawers and brass pulls
  const top0 = 770, top1 = 850;
  c.fillStyle = '#7A5236'; poly(c, [[-PAD, top1], [-PAD, top0 + 10], [W + PAD, top0 + 10], [W + PAD, top1]], '#7A5236');
  c.fillStyle = '#8E6442'; c.fillRect(-PAD, top0, W + 2 * PAD, 10);
  // green leather blotter
  poly(c, [[470, 838], [520, 780], [1200, 780], [1250, 838]], '#2F5A44'); c.fillStyle = '#3B6A52'; c.fillRect(530, 782, 660, 6);
  c.fillStyle = '#4A3020'; c.fillRect(-PAD, top1, W + 2 * PAD, H + PAD - top1); c.fillStyle = '#5A3A26'; c.fillRect(-PAD, top1, W + 2 * PAD, 14);
  c.fillStyle = '#3A2418'; for (const x of [300, 960, 1620]) c.fillRect(x - 3, top1 + 14, 6, 260);
  for (const x of [630, 1290]) { c.fillStyle = '#3A2418'; c.fillRect(x - 160, 930, 320, 5); c.fillStyle = '#BD923D'; c.fillRect(x - 40, 960, 80, 12); c.fillStyle = '#8F6825'; c.fillRect(x - 40, 968, 80, 4); }
  // inkwell + quill (right)
  ctxInk(c, 1460, 800);
  // stack of letterhead
  c.fillStyle = '#E8D2A6'; poly(c, [[1560, 812], [1590, 782], [1800, 786], [1790, 818]], '#E8D2A6'); c.fillStyle = '#D6BE92'; c.fillRect(1560, 812, 230, 8);
  // banker's lamp (left): brass base + stem, green faceted shade with gold rim
  const lx = 330;
  ellipse(c, lx, 812, 120, 26, '#8F6825'); ellipse(c, lx, 804, 116, 22, '#BD923D'); ellipse(c, lx - 30, 798, 50, 8, '#D8B05A');
  c.fillStyle = '#8F6825'; c.fillRect(lx - 9, 560, 18, 240); c.fillStyle = '#BD923D'; c.fillRect(lx - 9, 560, 8, 240);
  c.fillStyle = '#BD923D'; c.fillRect(lx - 90, 556, 180, 12);
  // shade: half-cylinder seen from the front = trapezoid with facets
  poly(c, [[lx - 190, 600], [lx - 140, 480], [lx + 140, 480], [lx + 190, 600]], '#2E8A58');
  poly(c, [[lx - 140, 480], [lx - 60, 480], [lx - 70, 600], [lx - 190, 600]], '#46A872');
  poly(c, [[lx - 112, 500], [lx - 84, 500], [lx - 100, 560], [lx - 140, 560]], '#78C896');
  poly(c, [[lx + 60, 480], [lx + 140, 480], [lx + 190, 600], [lx + 80, 600]], '#22704A');
  c.fillStyle = '#F2B640'; c.fillRect(lx - 194, 596, 388, 14); c.fillStyle = '#C48A2A'; c.fillRect(lx - 194, 606, 388, 4);
  ellipse(c, lx, 612, 60, 12, '#FFF4D2');
}
function ctxInk(c, x, y) {
  ellipse(c, x, y + 4, 46, 12, '#1E1A22'); c.fillStyle = '#2A2630'; c.fillRect(x - 40, y - 50, 80, 54); ellipse(c, x, y - 50, 40, 10, '#3A3644'); ellipse(c, x, y - 52, 18, 5, '#0E0C12');
  c.fillStyle = '#BD923D'; c.fillRect(x - 40, y - 50, 80, 6);
  taper(c, [x + 4, y - 50], [x + 40, y - 150], [x + 110, y - 260], 26, '#F4EEE2', 0.15);
  taper(c, [x + 4, y - 50], [x + 30, y - 120], [x + 70, y - 200], 6, '#CFC6B4', 0.4);
}
function drawLetter(ctx, x, y, w, h, ang) { // forged ministry letterhead (matches builder C's macro)
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.fillStyle = 'rgba(20,10,10,0.25)'; ctx.fillRect(10, 12, w, h);
  ctx.fillStyle = '#FAE2B6'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(160,110,60,0.08)'; ctx.fillRect(0, h * 0.5 - 3, w, 6); // fold crease
  ctx.strokeStyle = '#F9BC4F'; ctx.lineWidth = 6; ctx.strokeRect(14, 14, w - 28, h - 28);
  ctx.strokeStyle = '#F1BA68'; ctx.lineWidth = 2.5; ctx.strokeRect(26, 26, w - 52, h - 52);
  for (const [cx, cy] of [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]]) circle(ctx, cx, cy, 9, '#F9BC4F');
  // crest: gold laurel ring + tricolour shield
  const cx = w / 2, cy = 92;
  circle(ctx, cx, cy, 40, '#E2B547'); circle(ctx, cx, cy, 32, '#FAE2B6');
  ctx.save(); ctx.beginPath(); ctx.moveTo(cx - 22, cy - 22); ctx.lineTo(cx + 22, cy - 22); ctx.lineTo(cx + 22, cy + 4); ctx.quadraticCurveTo(cx + 20, cy + 22, cx, cy + 30); ctx.quadraticCurveTo(cx - 20, cy + 22, cx - 22, cy + 4); ctx.closePath(); ctx.clip();
  ctx.fillStyle = '#2E4E9A'; ctx.fillRect(cx - 22, cy - 22, 15, 60); ctx.fillStyle = '#F6F2EE'; ctx.fillRect(cx - 7, cy - 22, 14, 60); ctx.fillStyle = '#C8323A'; ctx.fillRect(cx + 7, cy - 22, 15, 60); ctx.restore();
  for (let i = 0; i < 7; i++) { const a = Math.PI * (0.62 + i * 0.12); ellipse(ctx, cx + Math.cos(a) * 46, cy + Math.sin(a) * 46, 4, 9, '#E2B547', a); ellipse(ctx, cx - Math.cos(a) * 46, cy + Math.sin(a) * 46, 4, 9, '#E2B547', -a); }
  ctx.fillStyle = '#AC8B69'; ctx.textAlign = 'center'; ctx.font = '700 17px Cinzel'; ctx.fillText('RÉPUBLIQUE FRANÇAISE', cx, 166);
  ctx.font = '700 11px Cinzel'; ctx.fillText('MINISTÈRE DES POSTES ET TÉLÉGRAPHES', cx, 186);
  ctx.fillStyle = '#B49478'; for (let i = 0; i < 8; i++) { const lw = (i % 3 === 2 ? 0.55 : 0.78) * (w - 90); ctx.fillRect(45, 214 + i * 22, lw, 5); }
  ctx.fillStyle = '#6B5C5D'; ctx.font = '700 30px Caveat'; ctx.textAlign = 'left'; ctx.fillText('V. Lustig', w - 175, h - 52);
  // gold wax seal with ribbon tails
  const sx = 70, sy = h - 72;
  poly(ctx, [[sx - 8, sy + 10], [sx - 28, sy + 52], [sx - 14, sy + 46], [sx - 6, sy + 58]], '#C8323A'); poly(ctx, [[sx + 8, sy + 10], [sx + 26, sy + 52], [sx + 12, sy + 46], [sx + 4, sy + 58]], '#A82830');
  const pts = []; for (let i = 0; i < 24; i++) { const r = i % 2 ? 22 : 28, a = i / 24 * Math.PI * 2; pts.push([sx + Math.cos(a) * r, sy + Math.sin(a) * r]); } poly(ctx, pts, '#E2B547'); circle(ctx, sx, sy, 15, '#D2A539'); circle(ctx, sx - 4, sy - 4, 5, '#F2D27A');
  ctx.restore();
}
function s8(ctx, lf, S) {
  const u = lf / S.dur, z = 1 + 0.04 * easeInOutSine(u);
  const bg = framePlate('b_room', room), fg = framePlate('b_desk', deskFG);
  ctx.save(); cam(ctx, 1 + (z - 1) * 0.7, 0, 0, 1); drawFramePlate(ctx, bg); ctx.restore();
  const pf = pose(lf), up = pf >= (S.cue.just ?? 8), good = pf >= (S.cue.good ?? 27) - 1;
  ctx.save(); cam(ctx, z, 0, 0, 1);
  // letter + the arm that holds it up (screen-right arm, 5-finger hand gripping the lower-left corner)
  const Hp = 1000, px0 = 700, fy = 1130;
  const wr = up ? [0.37, -0.66] : [0.3, -0.5], el = up ? [0.34, -0.42] : [0.3, -0.36];
  const lx = px0 + wr[0] * Hp, ly = fy + wr[1] * Hp;
  drawLetter(ctx, lx - 40, ly - (up ? 360 : 300), 330, 450, up ? -0.06 : -0.02);
  drawLustig(ctx, px0, fy, Hp, { lf, hat: 'none', mood: 'smug', light: 'warm', scleraC: '#FAEADA', keyLeft: true, sideShade: 0.55,
    gaze: up ? { x: 0.25, y: 0.1 } : { x: 0.55, y: 0.25 }, mouth: up ? (good ? 'grin' : 'smile') : 'smirk', browUp: good ? 0 : 1, headTilt: up ? 0.04 : 0,
    armR: { pts: [[0.15, -0.55], el, wr], ha: -Math.PI / 2 + 0.55, kind: 'grip' }, armL: { pts: [[-0.15, -0.55], [-0.2, -0.38], [-0.12, -0.3]], ha: 0.4, kind: 'fist' },
    rim: 'rgba(120,230,160,0.0)' });
  // thumb over the front of the letter
  ctx.restore();
  drawFramePlate(ctx, (() => { return fg; })());
  // lamp cone (additive feathered trapezoid) + desk pool, warm
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const cg = ctx.createLinearGradient(0, 610, 0, 840); cg.addColorStop(0, 'rgba(252,235,189,0.16)'); cg.addColorStop(1, 'rgba(252,235,189,0.06)');
  ctx.fillStyle = cg; ctx.beginPath(); ctx.moveTo(150, 610); ctx.lineTo(510, 610); ctx.lineTo(760, 840); ctx.lineTo(-60, 840); ctx.closePath(); ctx.fill();
  const pg = ctx.createRadialGradient(330, 810, 0, 330, 810, 380); pg.addColorStop(0, 'rgba(255,220,160,0.22)'); pg.addColorStop(1, 'rgba(255,220,160,0)');
  ctx.save(); ctx.translate(330, 810); ctx.scale(1, 0.22); ctx.translate(-330, -810); ctx.fillStyle = pg; ctx.fillRect(-60, 430, 780, 760); ctx.restore();
  ctx.restore();
  // resting hand on the blotter (screen-left arm comes out over the desk edge)
  ctx.save(); cam(ctx, z, 0, 0, 1);
  const tap = good ? 1 : 0;
  ctx.restore();
  void tap;
  drawMotes(ctx, lf, { seed: 88, n: 14, color: '#F5E4B0', alpha: 0.5, rMin: 1.5, rMax: 3, vx: 3, vy: -5, region: [0, 300, 900, 600] });
}

// ======================================================================================
// s10_dusk — purple twilight, Trocadéro terrace; Lustig small lower-left looks up at the tower
// ======================================================================================
function duskSky(c) {
  const g = c.createLinearGradient(0, -PAD, 0, 760);
  g.addColorStop(0, '#3E2E5E'); g.addColorStop(0.35, '#5E4479'); g.addColorStop(0.62, '#8A5584'); g.addColorStop(0.8, '#C26E84'); g.addColorStop(0.92, '#EE9E80'); g.addColorStop(1, '#F6C08C');
  c.fillStyle = g; c.fillRect(-PAD, -PAD, W + 2 * PAD, H + 2 * PAD);
  // sun low on the horizon, concentric disc + thin rays
  const sx = 980, sy = 700;
  c.save(); c.globalAlpha = 0.06; c.fillStyle = '#FBE0B0';
  for (let i = 0; i < 9; i++) { const a = Math.PI + (i + 0.5) / 9 * Math.PI; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.cos(a - 0.02) * 700, sy + Math.sin(a - 0.02) * 700); c.lineTo(sx + Math.cos(a + 0.02) * 700, sy + Math.sin(a + 0.02) * 700); c.closePath(); c.fill(); }
  c.restore();
  const sg = c.createRadialGradient(sx, sy, 0, sx, sy, 260); sg.addColorStop(0, 'rgba(255,226,170,0.55)'); sg.addColorStop(1, 'rgba(255,226,170,0)'); c.fillStyle = sg; c.fillRect(sx - 260, sy - 260, 520, 520);
  circle(c, sx, sy, 85, '#F8D2A0'); circle(c, sx, sy, 52, '#FCEED2');
  // flat-bottomed lobed clouds
  for (const [x, y, s] of [[300, 260, 1], [1500, 190, 1.3], [760, 120, 0.8]]) {
    c.fillStyle = '#7A5688'; for (const [dx, dy, r] of [[0, 0, 40], [50, -20, 52], [110, -6, 44], [160, 6, 30]]) circle(c, x + dx * s, y + dy * s, r * s, '#7A5688');
    c.fillStyle = '#6A4A7C'; c.fillRect(x - 40 * s, y + 6 * s, 230 * s, 30 * s);
    c.fillStyle = '#C47A8C'; c.fillRect(x - 30 * s, y - 2 * s, 200 * s, 6 * s);
  }
  // far hills band
  c.fillStyle = '#7C5A86'; c.beginPath(); c.moveTo(-PAD, 700); for (let x = -PAD; x <= W + PAD; x += 120) c.lineTo(x, 650 + Math.sin(x * 0.006) * 18 + Math.sin(x * 0.017) * 8); c.lineTo(W + PAD, 760); c.lineTo(-PAD, 760); c.fill();
}
function skyline(c, y0, col, win, seed, hMin, hMax, domes) {
  const R = mulberry32(seed); let x = -PAD - 20;
  c.fillStyle = col;
  while (x < W + PAD) {
    const w = 60 + R() * 90, h = hMin + R() * (hMax - hMin);
    c.fillStyle = col; c.fillRect(x, y0 - h, w + 1, h + 400);
    poly(c, [[x - 4, y0 - h], [x + 10, y0 - h - 22], [x + w - 10, y0 - h - 22], [x + w + 4, y0 - h]], col); // mansard
    if (R() < 0.6) c.fillRect(x + w * 0.3, y0 - h - 36, 10, 16);
    if (win) { c.fillStyle = win; for (let i = 0; i < 4; i++) if (R() < 0.3) c.fillRect(x + 10 + R() * (w - 24), y0 - h + 14 + R() * (h - 26), 7, 10); }
    x += w;
  }
  for (const [dx, r] of domes || []) { c.fillStyle = col; c.beginPath(); c.arc(dx, y0 - hMax - 10, r, Math.PI, 0); c.fill(); c.fillRect(dx - r * 0.9, y0 - hMax - 10, r * 1.8, 60); c.fillRect(dx - 3, y0 - hMax - 10 - r - 30, 6, 30); }
}
function duskCity(c) {
  skyline(c, 770, '#5F4779', null, 31, 20, 60, [[420, 46]]);
  c.fillStyle = 'rgba(150,100,140,0.35)'; c.fillRect(-PAD, 730, W + 2 * PAD, 30); // haze band
  try { drawTower(c, 1360, 800, 760, { grade: 'dusk', detail: 1 }); } catch (e) { /* stub-safe */ }
  // trees of the Champ de Mars around the tower base
  const R = mulberry32(7);
  for (let i = 0; i < 40; i++) { const x = 1000 + R() * 760, y = 790 + R() * 30; circle(c, x, y, 20 + R() * 18, i % 3 ? '#3A2E52' : '#43365C'); }
  skyline(c, 840, '#392F4D', '#FBD490', 77, 30, 80, []);
  // the Seine, pink, with darker ripple dashes
  c.fillStyle = '#EBA59C'; c.fillRect(-PAD, 860, W + 2 * PAD, 70);
  const r2 = mulberry32(12); c.fillStyle = '#D88E90'; for (let i = 0; i < 40; i++) c.fillRect(r2() * W, 868 + r2() * 56, 30 + r2() * 50, 4);
  c.fillStyle = '#F6C4A8'; for (let i = 0; i < 14; i++) c.fillRect(900 + r2() * 300, 868 + r2() * 56, 20 + r2() * 30, 3);
  c.fillStyle = '#2E2640'; c.fillRect(-PAD, 926, W + 2 * PAD, 20);
}
function duskTerrace(c) {
  // terrace floor (stone, lit by the dusk)
  c.fillStyle = '#4E4A5E'; c.fillRect(-PAD, 940, W + 2 * PAD, H);
  c.fillStyle = '#5A5468'; for (let y = 960, k = 0; y < H + PAD; y += 34, k++) for (let x = -PAD + (k % 2) * 60; x < W + PAD; x += 120) c.fillRect(x, y, 116, 30);
  // balustrade (rail + face with diamond inlays + balusters) — right two thirds, Lustig stands at the open left end
  const x0 = 640;
  c.fillStyle = '#4A4E56'; c.fillRect(x0, 830, W + PAD - x0, 110);
  for (let x = x0 + 30; x < W + PAD; x += 70) { c.fillStyle = '#3E4250'; c.beginPath(); c.moveTo(x - 16, 860); c.quadraticCurveTo(x - 30, 900, x - 14, 940); c.lineTo(x + 14, 940); c.quadraticCurveTo(x + 30, 900, x + 16, 860); c.fill(); }
  c.fillStyle = '#5A5E66'; c.fillRect(x0 - 10, 800, W + PAD - x0 + 10, 34); c.fillStyle = '#6E6A7C'; c.fillRect(x0 - 10, 800, W + PAD - x0 + 10, 8);
  // end pillar
  c.fillStyle = '#545866'; c.fillRect(x0 - 40, 760, 80, 190); c.fillStyle = '#62667A'; c.fillRect(x0 - 40, 760, 34, 190); c.fillStyle = '#6E6A7C'; c.fillRect(x0 - 50, 750, 100, 16);
  // terrace lamps (housing #363532, glass #FCE5BA, halo r 27 a .10, cone a .15)
  for (const lx of [x0, 140]) {
    const top = lx === x0 ? 560 : 480;
    c.fillStyle = '#4C463A'; c.fillRect(lx - 7, top + 50, 14, (lx === x0 ? 750 : 960) - top - 50);
    c.fillStyle = '#363532'; c.fillRect(lx - 22, top + 44, 44, 10); poly(c, [[lx - 22, top], [lx + 22, top], [lx + 14, top - 14], [lx - 14, top - 14]], '#363532');
    c.fillStyle = '#FCE5BA'; c.fillRect(lx - 18, top, 36, 44); c.fillStyle = '#363532'; c.fillRect(lx - 2, top, 4, 44);
    const hg = c.createRadialGradient(lx, top + 22, 0, lx, top + 22, 70); hg.addColorStop(0, 'rgba(252,229,186,0.28)'); hg.addColorStop(1, 'rgba(252,229,186,0)'); c.fillStyle = hg; c.fillRect(lx - 70, top - 48, 140, 140);
  }
  c.fillStyle = 'rgba(252,229,186,0.10)'; poly(c, [[110, 540], [170, 540], [330, 1080], [-60, 1080]]); c.fill();
}
function birds(ctx, lf) {
  const R = mulberry32(404);
  for (let i = 0; i < 6; i++) {
    const x0 = R() * W * 0.8, y0 = 140 + R() * 260, sp = 1.4 + R() * 1.2, ph = R() * 6.28, s = 0.7 + R() * 0.6;
    const x = x0 + lf * sp * 2, y = y0 + Math.sin(lf * 0.15 + ph) * 4, flap = Math.sin(lf * 0.9 + ph) * 8 * s;
    taper(ctx, [x - 16 * s, y - flap], [x - 7 * s, y - 4 * s - flap * 0.3], [x, y], 3.4 * s, '#2E2440', 0.3);
    taper(ctx, [x, y], [x + 7 * s, y - 4 * s - flap * 0.3], [x + 16 * s, y - flap], 3.4 * s, '#2E2440', 0.3);
  }
}
function s10(ctx, lf, S) {
  const u = lf / S.dur, e = easeInOutSine(u), z = 1 + 0.06 * e, zc = { x: 900, y: 640 };
  const sky = framePlate('b_dusk_sky', duskSky), city = framePlate('b_dusk_city', duskCity), ter = framePlate('b_dusk_ter', duskTerrace);
  ctx.save(); cam(ctx, z, 0, 0, 0.2, zc.x, zc.y); drawFramePlate(ctx, sky); ctx.restore();
  ctx.save(); cam(ctx, z, 0, 0, 0.6, zc.x, zc.y); drawFramePlate(ctx, city); ctx.restore();
  ctx.save(); cam(ctx, z, 0, 0, 0.45, zc.x, zc.y); birds(ctx, lf); ctx.restore();
  // 4-pt cream embers/lights twinkling over the town (behind the terrace)
  ctx.save(); cam(ctx, z, 0, 0, 0.6, zc.x, zc.y);
  const R = mulberry32(29);
  for (let i = 0; i < 18; i++) { const x = R() * W, y = 620 + R() * 200, ph = R() * 6.28, s = 4 + R() * 5, a = 0.5 + 0.5 * Math.sin(lf * 0.25 + ph); ctx.globalAlpha = a; poly(ctx, [[x, y - s], [x + s * 0.55, y], [x, y + s], [x - s * 0.55, y]], '#FADAA7'); }
  ctx.restore();
  ctx.save(); cam(ctx, z, 0, 0, 1, zc.x, zc.y); drawFramePlate(ctx, ter);
  const pf = pose(lf), sell = (S.cue.sell ?? 36), how = S.cue.how ?? 14;
  let arm = 'down', mood = 'neutral', gaze = { x: 0.5, y: -0.9 }, mouth, headTilt = -0.05, lidDrop = 0;
  if (pf >= how) { mood = 'neutral'; }
  if (pf >= sell) { arm = 'chin'; mood = 'smug'; gaze = { x: 0.55, y: -0.6 }; mouth = 'flat'; headTilt = -0.08; }
  if (pf >= (S.cue.tower ?? 43)) mouth = 'smirk';
  // chin-stroke: two keys alternating every 4 f (held on 2s)
  const stroke = pf >= sell ? (Math.floor((pf - sell) / 4) % 2) : 0;
  const armR = pf >= sell ? { pts: [[0.15, -0.55], [0.2, -0.47], [0.05 + stroke * 0.015, -0.6 + stroke * 0.012]], ha: -Math.PI / 2 - 0.9, kind: 'fist' } : undefined;
  const armL = pf >= sell ? { pts: [[-0.15, -0.55], [-0.12, -0.44], [0.06, -0.44]], ha: -0.1, kind: 'fist' } : undefined;
  drawLustig(ctx, 420, 1000, 340, { lf, facing: 'right', mood, gaze, mouth, headTilt, lidDrop, light: 'dusk', scleraC: '#EADCD8', rim: 'rgba(250,180,130,0.55)', keyLeft: false,
    armR, armL, arm: armR ? undefined : arm, shadow: true });
  ctx.restore();
}

export const shots = {
  s5_arrive: { draw: s5, vignette: 'standard' },
  s6_cu: { draw: s6, vignette: 'standard' },
  s8_desk: { draw: s8, vignette: 'dramatic' },
  s10_dusk: { draw: s10, vignette: 'standard' },
};
