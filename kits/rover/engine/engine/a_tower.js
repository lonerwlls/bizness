// Builder A — low-poly flat-shaded Eiffel Tower, front elevation, lineless.
// drawTower(ctx, cx, baseY, height, { grade: 'day'|'dusk'|'night'|'globe', detail: 0..1 })
// Light from the left for day/dusk/night, from the right for 'globe' (space sun upper-right) — done by mirroring.
// Facets: left side face (A), front face light half (B) / dark half (C), right side face (D); X-bracing as 2–4 px seams.

const PROF = [[0, 0.19], [0.05, 0.163], [0.10, 0.139], [0.155, 0.118], [0.185, 0.104], [0.25, 0.086], [0.30, 0.073], [0.34, 0.063],
  [0.36, 0.057], [0.45, 0.044], [0.55, 0.035], [0.65, 0.029], [0.75, 0.024], [0.83, 0.0195]];
export function towerHW(yy) {
  if (yy <= 0) return PROF[0][1];
  for (let i = 1; i < PROF.length; i++) if (yy <= PROF[i][0]) { const [y0, w0] = PROF[i - 1], [y1, w1] = PROF[i]; return w0 + (w1 - w0) * (yy - y0) / (y1 - y0); }
  return PROF[PROF.length - 1][1];
}
// main arch opening half-width at yy (0 above the apex)
const ARCH_TOP = 0.128, ARCH_SPRING = 0.035, ARCH_W = 0.106;
export function archHW(yy) {
  if (yy < 0 || yy > ARCH_TOP) return 0;
  if (yy <= ARCH_SPRING) return 0.114 - (0.114 - ARCH_W) * (yy / ARCH_SPRING);
  const t = (yy - ARCH_SPRING) / (ARCH_TOP - ARCH_SPRING); return ARCH_W * Math.sqrt(Math.max(0, 1 - t * t));
}
const W1a = 0.188, W1b = 0.336; // window between 1st and 2nd platform
export function win1HW(yy) { if (yy < W1a || yy > W1b) return 0; const t = (yy - W1a) / (W1b - W1a); return 0.054 * (1 - t * t); }
const W2a = 0.362, W2b = 0.56;
export function win2HW(yy) { if (yy < W2a || yy > W2b) return 0; const t = (yy - W2a) / (W2b - W2a); return 0.009 * (1 - t) * Math.min(1, t * 8 + 0.2); }

export const TOWER_PAL = {
  day:   { A: '#B9875A', B: '#9A6A45', C: '#87593A', D: '#5F3E2A', seam: '#4E3222', seamHi: '#CFA06F', rib: '#B07D52', under: '#4A2F20', back: '#7C5B42', glass: '#E9D9B5' },
  globe: { A: '#C28F60', B: '#A57349', C: '#8E5F3D', D: '#633F2A', seam: '#523424', seamHi: '#DDB07C', rib: '#BC8858', under: '#4A2F20', back: '#6E4E3A', glass: '#F2E2BE' },
  dusk:  { A: '#9C6E7A', B: '#6E5274', C: '#5A4467', D: '#3E3050', seam: '#2E2342', seamHi: '#D49A84', rib: '#8A6680', under: '#2A2038', back: '#3A2D4C', glass: '#FBD490' },
  night: { A: '#4C4862', B: '#3C3954', C: '#323047', D: '#25233A', seam: '#19182A', seamHi: '#C9A060', rib: '#4A4560', under: '#17162A', back: '#2A283E', glass: '#FBC97A' },
};

function sampleEdge(f, y0, y1, n) { const pts = []; for (let i = 0; i <= n; i++) { const yy = y0 + (y1 - y0) * i / n; pts.push([f(yy), yy]); } return pts; }

export function drawTower(ctx, cx, baseY, height, { grade = 'day', detail = 1 } = {}) {
  const P = TOWER_PAL[grade] || TOWER_PAL.day, H = height;
  const X = (xx) => xx * H, Y = (yy) => -yy * H;
  ctx.save();
  ctx.translate(cx, baseY);
  if (grade === 'globe') ctx.scale(-1, 1); // light from the right
  const lw = Math.max(1, H * 0.0021);

  // ---- silhouette path (outer, minus openings, evenodd) ----
  const body = new Path2D();
  const N = 40;
  const left = sampleEdge(yy => -towerHW(yy), 0, 0.83, N), right = sampleEdge(yy => towerHW(yy), 0.83, 0, N);
  body.moveTo(X(left[0][0]), Y(0));
  for (const [x, y] of left) body.lineTo(X(x), Y(y));
  for (const [x, y] of right) body.lineTo(X(x), Y(y));
  body.closePath();
  const hole = (f, y0, y1) => {
    const n = 24; body.moveTo(X(-f(y0 + 1e-6)), Y(y0));
    for (let i = 0; i <= n; i++) { const yy = y0 + (y1 - y0) * i / n; body.lineTo(X(-f(yy)), Y(yy)); }
    for (let i = n; i >= 0; i--) { const yy = y0 + (y1 - y0) * i / n; body.lineTo(X(f(yy)), Y(yy)); }
    body.closePath();
  };
  hole(archHW, 0, ARCH_TOP); hole(win1HW, W1a, W1b); hole(win2HW, W2a, W2b);

  // ---- back structure seen through the openings (rear legs + rear arch, darker) ----
  if (detail > 0.3) {
    ctx.fillStyle = P.back;
    // rear arch rib, a little higher/narrower than the front one
    ctx.beginPath();
    const rb = 0.016;
    for (let i = 0; i <= 24; i++) { const a = Math.PI * i / 24; ctx.lineTo(X(Math.cos(a) * (ARCH_W - 0.012)), Y(ARCH_SPRING + 0.012 + Math.sin(a) * (ARCH_TOP - ARCH_SPRING))); }
    for (let i = 24; i >= 0; i--) { const a = Math.PI * i / 24; ctx.lineTo(X(Math.cos(a) * (ARCH_W - 0.012 - rb)), Y(ARCH_SPRING + 0.012 + Math.sin(a) * (ARCH_TOP - ARCH_SPRING - rb))); }
    ctx.closePath(); ctx.fill();
    // rear leg inner faces
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(X(s * 0.086), Y(0)); ctx.lineTo(X(s * 0.104), Y(0)); ctx.lineTo(X(s * 0.094), Y(0.06)); ctx.lineTo(X(s * 0.08), Y(0.06)); ctx.closePath(); ctx.fill(); }
    // rear legs in the upper window
    // (rear legs in the upper window: a thin cross girder only)
    ctx.fillRect(X(-0.05), Y(0.262), X(0.1), Math.max(1, 0.006 * H));
  }

  // ---- facets (clipped to body) ----
  ctx.save(); ctx.clip(body, 'evenodd');
  ctx.fillStyle = P.B; ctx.fillRect(X(-0.2), Y(1), X(0.4), H * 1.01);
  const strip = (fa, fb, y0, y1, col) => {
    ctx.beginPath(); const n = 30;
    for (let i = 0; i <= n; i++) { const yy = y0 + (y1 - y0) * i / n; ctx.lineTo(X(fa(yy)), Y(yy)); }
    for (let i = n; i >= 0; i--) { const yy = y0 + (y1 - y0) * i / n; ctx.lineTo(X(fb(yy)), Y(yy)); }
    ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  };
  const K = 0.58; // side-face fraction boundary
  strip(yy => 0, yy => 0.3, -0.01, 0.84, P.C);                                   // right half of front face
  strip(yy => -0.3, yy => -towerHW(yy) * K, -0.01, 0.84, P.A);                    // left side face (lit)
  strip(yy => towerHW(yy) * K, yy => 0.3, -0.01, 0.84, P.D);                      // right side face (shadow)
  // leg inner faces around the openings (left leg's inner face is in shadow, right leg's inner face catches light)
  const inner = (f, y0, y1, w) => {
    strip(yy => -f(yy) - w, yy => -f(yy), y0, y1, shadeMix(P.C, P.D, 0.5));
    strip(yy => f(yy), yy => f(yy) + w, y0, y1, shadeMix(P.B, P.A, 0.5));
  };
  inner(archHW, 0, ARCH_TOP * 0.55, 0.014); inner(win1HW, W1a, W1b - 0.03, 0.01);
  // decorative arch rib on the front face
  if (detail > 0.2) {
    ctx.beginPath();
    for (let i = 0; i <= 30; i++) { const a = Math.PI * i / 30; ctx.lineTo(X(Math.cos(a) * (ARCH_W + 0.004)), Y(ARCH_SPRING + Math.sin(a) * (ARCH_TOP - ARCH_SPRING + 0.004))); }
    for (let i = 30; i >= 0; i--) { const a = Math.PI * i / 30; ctx.lineTo(X(Math.cos(a) * (ARCH_W + 0.016)), Y(ARCH_SPRING + Math.sin(a) * (ARCH_TOP - ARCH_SPRING + 0.016))); }
    ctx.closePath(); ctx.fillStyle = P.rib; ctx.fill();
  }

  // ---- X-bracing lattice seams ----
  if (detail > 0.15) {
    ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
    const lattice = (fa, fb, y0, y1, col, w) => {
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
      let ya = y0, guard = 0;
      while (ya < y1 - 1e-4 && guard++ < 60) {
        const width = Math.abs(fb(ya) - fa(ya)); let yb = Math.min(y1, ya + Math.max(0.012, width * 1.15));
        if (y1 - yb < 0.01) yb = y1;
        ctx.moveTo(X(fa(ya)), Y(ya)); ctx.lineTo(X(fb(yb)), Y(yb));
        ctx.moveTo(X(fb(ya)), Y(ya)); ctx.lineTo(X(fa(yb)), Y(yb));
        ctx.moveTo(X(fa(yb)), Y(yb)); ctx.lineTo(X(fb(yb)), Y(yb));
        ya = yb;
      }
      ctx.stroke();
    };
    const hw = towerHW;
    const zones = [
      // legs (below the arch apex) — each leg split in an outer and inner sub-strip
      [yy => -hw(yy), yy => -hw(yy) * K, 0, 0.152, P.seamHi], [yy => -hw(yy) * K, yy => -Math.max(archHW(yy), 0.0), 0.0, 0.152, P.seam],
      [yy => Math.max(archHW(yy), 0.0), yy => hw(yy) * K, 0.0, 0.152, P.seam], [yy => hw(yy) * K, yy => hw(yy), 0, 0.152, P.seam],
      // between 1st and 2nd platforms
      [yy => -hw(yy), yy => -hw(yy) * K, 0.188, 0.338, P.seamHi], [yy => -hw(yy) * K, yy => -win1HW(yy), 0.188, 0.338, P.seam],
      [yy => win1HW(yy), yy => hw(yy) * K, 0.188, 0.338, P.seam], [yy => hw(yy) * K, yy => hw(yy), 0.188, 0.338, P.seam],
      // upper shaft
      [yy => -hw(yy), yy => -hw(yy) * K, 0.362, 0.826, P.seamHi], [yy => -hw(yy) * K, yy => 0, 0.362, 0.826, P.seam],
      [yy => 0, yy => hw(yy) * K, 0.362, 0.826, P.seam], [yy => hw(yy) * K, yy => hw(yy), 0.362, 0.826, P.seam],
    ];
    for (const [fa, fb, y0, y1, col] of zones) {
      if (fa === undefined) continue;
      lattice(fa, fb, y0, y1, col, lw * (col === P.seamHi ? 0.9 : 1));
    }
    // corner (leg-edge) seams: dark line on the facet boundaries
    ctx.strokeStyle = P.seam; ctx.lineWidth = lw * 1.3; ctx.beginPath();
    for (const s of [-1, 1]) { ctx.moveTo(X(s * hw(0) * K), Y(0)); for (let i = 1; i <= 40; i++) { const yy = 0.83 * i / 40; ctx.lineTo(X(s * hw(yy) * K), Y(yy)); } }
    ctx.moveTo(0, Y(0.14)); ctx.lineTo(0, Y(0.83)); ctx.stroke();
  }
  ctx.restore();

  // ---- platforms (drawn over the body) ----
  const band = (y0, y1, hwB, cols, scallops = 0) => {
    const [under, front, top] = cols, hu = (y1 - y0) * 0.22, ht = (y1 - y0) * 0.16;
    ctx.fillStyle = under; ctx.fillRect(X(-hwB * 0.96), Y(y0 + hu), X(hwB * 1.92), hu * H);
    ctx.fillStyle = front; ctx.fillRect(X(-hwB), Y(y1 - ht), X(hwB * 2), (y1 - ht - y0 - hu) * H);
    // shaded right end / lit left end
    ctx.fillStyle = P.D; ctx.fillRect(X(hwB * 0.72), Y(y1 - ht), X(hwB * 0.28), (y1 - ht - y0 - hu) * H);
    ctx.fillStyle = P.A; ctx.fillRect(X(-hwB), Y(y1 - ht), X(hwB * 0.28), (y1 - ht - y0 - hu) * H);
    ctx.fillStyle = top; ctx.fillRect(X(-hwB * 1.03), Y(y1), X(hwB * 2.06), ht * H);
    if (scallops && detail > 0.25) {
      const n = scallops, w = hwB * 2 / n, r = w * 0.36, yb = y0 + hu;
      ctx.fillStyle = under;
      for (let i = 0; i < n; i++) { const xc = -hwB + w * (i + 0.5); ctx.beginPath(); ctx.moveTo(X(xc - r), Y(yb)); ctx.lineTo(X(xc - r), Y(yb + r * 0.6)); ctx.arc(X(xc), Y(yb + r * 0.6), r * H, Math.PI, 0); ctx.lineTo(X(xc + r), Y(yb)); ctx.closePath(); ctx.fill(); }
    }
  };
  band(0.150, 0.190, 0.128, [P.under, P.rib, P.seamHi], 16);
  band(0.334, 0.364, 0.074, [P.under, P.rib, P.seamHi], 8);
  // top platform + cabin + lantern + antenna
  band(0.822, 0.842, 0.031, [P.under, P.rib, P.seamHi], 0);
  ctx.fillStyle = P.B; ctx.fillRect(X(-0.019), Y(0.878), X(0.038), 0.036 * H);
  ctx.fillStyle = P.D; ctx.fillRect(X(0.008), Y(0.878), X(0.011), 0.036 * H);
  if (detail > 0.3) { ctx.fillStyle = P.glass; for (let i = -2; i <= 1; i++) ctx.fillRect(X(i * 0.0085 + 0.0015), Y(0.872), X(0.0045), 0.018 * H); }
  ctx.fillStyle = P.seamHi; ctx.fillRect(X(-0.024), Y(0.888), X(0.048), 0.01 * H);
  poly(ctx, [[X(-0.013), Y(0.888)], [X(0.013), Y(0.888)], [X(0.007), Y(0.93)], [X(-0.007), Y(0.93)]], P.C);
  poly(ctx, [[X(-0.013), Y(0.888)], [X(0), Y(0.888)], [X(0), Y(0.93)], [X(-0.007), Y(0.93)]], P.A);
  const aw = Math.max(1.5, H * 0.0035);
  ctx.fillStyle = P.C; ctx.fillRect(-aw / 2, Y(1.0), aw, 0.072 * H);
  ctx.fillStyle = P.seamHi; ctx.fillRect(-aw, Y(0.95), aw * 2, Math.max(1, H * 0.004)); ctx.fillRect(-aw * 0.8, Y(0.975), aw * 1.6, Math.max(1, H * 0.003));
  ctx.restore();
}
function poly(ctx, pts, fill) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
function shadeMix(a, b, t) {
  const p = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
// Screen position of a tower-relative point (xx, yy in units of height) — for glints, pins, etc.
export function towerPt(cx, baseY, height, xx, yy) { return [cx + xx * height, baseY - yy * height]; }
