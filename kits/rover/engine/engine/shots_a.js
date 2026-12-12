// Builder A — s1_globe, s2_tower, s3_crowd, s11_pullback
import { W, H, mulberry32, clamp01, lerp, easeOutCubic, easeOutBack, easeInOutSine, popOvershootScale, dollyScale,
  circle, ellipse, poly, rrect, framePlate, drawFramePlate, drawMotes, contactShadow, pose, text } from './lib.js';
import { drawTower, towerHW } from './a_tower.js';
import { drawGlobe, spaceSky, spaceNebula, spaceProps, sparkle, SPARKLES, drawComet, PLACES } from './a_globe.js';
import { drawParisSky, drawRooftops, drawFGTrees, drawGlint, drawCrowdSet, CROWD, drawPigeon } from './a_paris.js';
import { drawPerson } from './b_char.js';

// ---------- shared space helpers ----------
function layerTf(ctx, P, Q, Z) { ctx.translate(P[0], P[1]); ctx.scale(Z, Z); ctx.translate(-Q[0], -Q[1]); }
function twinkles(ctx, lf) {
  for (const [x, y, s, ph] of SPARKLES) { const k = 0.8 + 0.2 * Math.sin(lf * 0.35 + ph); sparkle(ctx, x, y, s * k, '#FBF0D8'); }
}
function plinth(ctx, cx, baseY, th) {
  const w = th * 0.5, s1 = th * 0.02;
  ctx.fillStyle = '#EADEBA'; ctx.fillRect(cx - w * 0.6, baseY - s1, w * 1.2, s1 * 2.2);
  ctx.fillStyle = '#F6EAD2'; ctx.fillRect(cx - w * 0.6, baseY - s1, w * 1.2, s1 * 0.5);
  ctx.fillStyle = '#E2D4AC'; ctx.fillRect(cx + w * 0.36, baseY - s1, w * 0.24, s1 * 2.2);
  ctx.fillStyle = '#EADEBA'; ctx.fillRect(cx - w * 0.48, baseY - s1 * 2, w * 0.96, s1 * 1.05);
  ctx.fillStyle = '#F6EAD2'; ctx.fillRect(cx - w * 0.48, baseY - s1 * 2, w * 0.96, s1 * 0.4);
  return baseY - s1 * 2;
}
// gold sunburst halo (part1 rule 12)
function halo(ctx, x, y, r, lf, sc) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  const g = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.5); g.addColorStop(0, 'rgba(255,214,150,0.10)'); g.addColorStop(0.6, 'rgba(255,214,150,0.06)'); g.addColorStop(1, 'rgba(255,214,150,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 1.5, 0, Math.PI * 2); ctx.fill();
  const rot = lf * 0.006;
  ctx.lineCap = 'butt';
  ctx.strokeStyle = '#F8D576'; ctx.lineWidth = r * 0.1; ctx.setLineDash([r * 0.42, r * 0.21]); ctx.lineDashOffset = -rot * r;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#FBF5CB'; ctx.lineWidth = r * 0.04; ctx.setLineDash([r * 0.3, r * 0.14]); ctx.lineDashOffset = rot * r;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  for (let k = 0; k < 12; k++) {
    const a = (15 + 30 * k) * Math.PI / 180 + rot * 0.3, ca = Math.cos(a), sa = Math.sin(a), bw = r * 0.095;
    poly(ctx, [[ca * r * 1.12 - sa * bw, sa * r * 1.12 + ca * bw], [ca * r * 1.36, sa * r * 1.36], [ca * r * 1.12 + sa * bw, sa * r * 1.12 - ca * bw]], '#FED47C');
  }
  ctx.restore();
}
function puffs(ctx, cx, y, s, t, lf) {
  if (t <= 0) return;
  const e = easeOutCubic(t / 14), fade = clamp01(1 - (t - 10) / 30), r = mulberry32(55);
  for (const side of [-1, 1]) for (let i = 0; i < 9; i++) {
    const ox = (40 + r() * 120) * s, oy = (r() - 0.6) * 50 * s, rad = (8 + r() * 12) * s, d = r();
    const x = cx + side * (25 * s + ox * e + t * 0.5 * s * d), yy = y + oy * e - t * 0.25 * s;
    const rr = rad * Math.min(1, t / 3) * (0.55 + 0.45 * fade);
    ctx.globalAlpha = Math.min(1, 0.3 + fade); circle(ctx, x, yy, rr, i % 3 ? '#F3EED8' : '#F0E4CA'); ctx.globalAlpha = 1;
  }
}

// ================= s1 — globe master + tower pop =================
const G1 = { cx: 962, cy: 744, R: 291, lon0: 15, lat0: 28, mapZoom: 1 };
const s1_globe = {
  vignette: 'none',
  draw(ctx, lf, S) {
    const z = 1 + 0.026 * lf / 24, piv = [960, 610];
    const L = (d, fn) => { ctx.save(); layerTf(ctx, piv, piv, z ** d); fn(); ctx.restore(); };
    L(0.25, () => { drawFramePlate(ctx, spaceSky('s1')); twinkles(ctx, lf); });
    L(0.45, () => drawFramePlate(ctx, spaceNebula('s1')));
    L(0.6, () => {
      drawFramePlate(ctx, spaceProps('s1'));
      const d = lf * 0.55, ux = 155 / 159, uy = -36 / 159;
      drawComet(ctx, 370 + ux * d, 244 + uy * d, 215 + ux * d * 0.8, 280 + uy * d * 0.8, 10);
    });
    L(1, () => {
      drawGlobe(ctx, G1);
      const tc = S.cue.tower ?? 33, t = lf - tc, crown = G1.cy - G1.R, th = 330;
      if (t >= 0) {
        const hs = popOvershootScale(t - 2, 1.2);
        halo(ctx, G1.cx, crown - th * 0.5, th * 0.4, lf, hs);
        puffs(ctx, G1.cx, crown - 4, 1, t, lf);
        const e = easeOutBack(t / 8, 2.0), sx = 0.55 + 0.45 * Math.min(1.1, e);
        ctx.save(); ctx.translate(G1.cx, crown + G1.R * 0.05); ctx.scale(sx, Math.max(0.001, e)); ctx.translate(-G1.cx, -(crown + G1.R * 0.05));
        const top = plinth(ctx, G1.cx, crown + G1.R * 0.05, th);
        drawTower(ctx, G1.cx, top, th, { grade: 'globe', detail: 0.8 });
        ctx.restore();
      }
    });
  },
};

// ================= s11 — pull-back to the globe, Paris pin, travel arc =================
const G11 = { cx: 960, cy: 1130, R: 700, lon0: 10, lat0: 33, mapZoom: 1.8 };
const FE = 21, Q11 = [960, 360];
function flagFR(ctx, x, y, w, h) {
  ctx.fillStyle = '#2B4FA0'; ctx.fillRect(x, y, w / 3 + 0.5, h);
  ctx.fillStyle = '#F4F1EA'; ctx.fillRect(x + w / 3, y, w / 3 + 0.5, h);
  ctx.fillStyle = '#E8423A'; ctx.fillRect(x + 2 * w / 3, y, w / 3, h);
}
const s11_pullback = {
  vignette: 'none',
  draw(ctx, lf, S) {
    const t0 = S.cue.that ?? 12, f = Math.max(0, Math.min(FE, lf - t0));
    const Zk = (k) => dollyScale(f, k) / dollyScale(FE, k);
    const Z1_0 = 1 / dollyScale(FE, 1), Z1 = Zk(1), u = (Z1_0 - Z1) / (Z1_0 - 1);
    const pre = lf < t0 ? 1 + 0.004 * (t0 - lf) : 1, post = lf > t0 + FE ? 1 + 0.0016 * (lf - t0 - FE) : 1;
    const P = [960, lerp(540, Q11[1], u)];
    const L = (k, fn) => {
      const z = Zk(k), w = Z1 > 1.0001 ? (z - 1) / (Z1 - 1) : (k > 1 ? 0 : 1), Pk = [Q11[0] + (P[0] - Q11[0]) * w, Q11[1] + (P[1] - Q11[1]) * w];
      ctx.save(); layerTf(ctx, Pk, Q11, z * (k > 1 ? Math.pow(pre * post, 1 / Math.sqrt(k)) : pre * post)); fn(); ctx.restore();
    };
    L(32, () => { drawFramePlate(ctx, spaceSky('s11')); twinkles(ctx, lf); });
    L(8, () => drawFramePlate(ctx, spaceNebula('s11')));
    L(4, () => {
      drawFramePlate(ctx, spaceProps('s11'));
      const d = lf * 0.6; drawComet(ctx, 330 + d * 0.97, 92 - d * 0.22, 120 + d * 0.8, 150 - d * 0.18, 11);
    });
    L(1, () => {
      const crown = G11.cy - G11.R, th = 350;
      const pr = drawGlobe(ctx, G11);
      const top = plinth(ctx, G11.cx, crown + G11.R * 0.04, th);
      drawTower(ctx, G11.cx, top, th, { grade: 'globe', detail: 1 });
      // ---- pin + arc (after settle) ----
      const [px, py] = pr(...PLACES.paris), [bx, by] = pr(...PLACES.bohemia);
      const settle = t0 + FE, tp = lf - (settle + 1);
      const tl = lf - (S.cue.leave ?? 38);
      // travel arc: cream dots along a gentle rising arc Paris -> Bohemia
      if (tl >= 0) {
        const cxm = (px + bx) / 2, cym = Math.min(py, by) - 60, N = 8;
        const B = (t) => [(1 - t) ** 2 * px + 2 * (1 - t) * t * cxm + t * t * bx, (1 - t) ** 2 * py + 2 * (1 - t) * t * cym + t * t * by];
        for (let i = 1; i < N; i++) {
          const ti = i / N, a = tl - i * 1.0; if (a < 0) continue;
          const [x, y] = B(ti), sc = Math.min(1, 0.4 + a * 0.3);
          ellipse(ctx, x, y, 7.5 * sc, 7 * sc, '#F3EDC2');
        }
        const ta = tl - N * 1.0;
        if (ta >= 0) {
          const s = popOvershootScale(ta);
          circle(ctx, bx, by, 23 * s, '#FBEBC4'); circle(ctx, bx, by, 17 * s, '#F64D3B');
        }
      }
      if (tp >= 0) {
        const e = easeOutCubic((tp + 1) / 6);
        // gold origin dot
        ellipse(ctx, px, py, 9 * e, 11 * e, '#F6D680');
        const cap = 74, fh = cap * 0.86, fw = fh * 1.9;
        const fx = px - 12 - fw, fy = py - 16 - fh;
        ctx.save(); ctx.translate(fx + fw / 2, fy + fh / 2); ctx.scale(e, e); ctx.translate(-(fx + fw / 2), -(fy + fh / 2));
        flagFR(ctx, fx, fy, fw, fh);
        ctx.restore();
        const lx = fx - cap * 0.44, ly = fy + fh / 2 - 19 + cap / 2;
        ctx.save(); ctx.translate(lx, ly - cap / 2); ctx.scale(e, e); ctx.translate(-lx, -(ly - cap / 2));
        text(ctx, 'Paris', lx, ly, { font: `700 ${Math.round(cap / 0.727)}px Inter`, color: '#F7F4EC', align: 'right', tracking: -0.015 * cap / 0.727 });
        ctx.restore();
      }
    });
  },
};

// ================= s2 — daylight tower, tilt up the lattice, glints on 'iron' =================
const GLINTS = [[-0.9, 0.50, 0], [0.8, 0.56, 2], [-0.85, 0.66, 4], [0.9, 0.72, 1], [-1.5, 0.836, 3], [0.3, 0.62, 5], [1.5, 0.836, 6], [-0.6, 0.77, 2]];
const s2_tower = {
  vignette: 'bright',
  draw(ctx, lf, S) {
    const e = easeInOutSine(lf / (S.dur - 1)), tilt = 940 * e;
    const th = 2000, cx = 990, base = 1170 + tilt;
    ctx.save(); ctx.translate(0, tilt * 0.06); drawParisSky(ctx, lf); ctx.restore();
    drawTower(ctx, cx, base, th, { grade: 'day', detail: 1 });
    // rooftops in front of the tower foot, then FG trees (nearer → faster)
    ctx.save(); ctx.translate(-lf * 0.5, tilt * 1.25); drawRooftops(ctx); ctx.restore();
    ctx.save(); ctx.translate(-lf * 0.9, tilt * 1.7); drawFGTrees(ctx); ctx.restore();
    // glints on rivets at 'iron'
    const gi = S.cue.iron ?? 36;
    for (const [xx, yy, d] of GLINTS) {
      const t = lf - gi - d; if (t < 0 || t > 8) continue;
      const k = Math.sin(Math.PI * t / 8);
      drawGlint(ctx, cx + xx * towerHW(yy) * th, base - yy * th, 58 * k, t * 0.06);
    }
    drawMotes(ctx, lf, { seed: 21, n: 9, color: '#FFFFFF', alpha: 0.5, rMin: 1.5, rMax: 2.5, vx: 8, vy: -6 });
  },
};

// ================= s3 — crowd at the tower's base =================
const s3_crowd = {
  vignette: 'bright',
  draw(ctx, lf, S) {
    const pan = -1.15 * lf;
    drawCrowdSet(ctx, lf, pan);
    // people (sorted back-to-front)
    for (const p of CROWD) {
      let x = p.x + pan * 1.0, bob = 0;
      if (p.walk) { x += p.walk * lf; const ph = pose(lf) / 2; bob = (ph % 2) * p.h * 0.018; }
      contactShadow(ctx, x, p.y, p.h * 0.17, p.h * 0.035, 0.16);
      drawPerson(ctx, x, p.y - bob, p.h, { ...p.o, lf });
    }
    // ground pigeons in the front row
    for (const [x, y, s, dir, ph] of [[300, 1032, 1, 1, 0], [360, 1046, 0.9, -1, 1], [1500, 1040, 1, -1, 0], [1585, 1028, 0.85, 1, 1], [980, 1062, 1.05, 1, 1]])
      drawPigeon(ctx, x + pan, y, 50 * s, dir, (pose(lf) / 2 + ph) % 3 === 0 ? 'peck' : 'stand');
    // two flying pigeons crossing the arch
    for (const [x0, y0, vx, ph] of [[420, 250, 6.5, 0], [300, 310, 6.0, 1]]) drawPigeon(ctx, x0 + vx * lf + pan * 0.6, y0 - lf * 1.4 + Math.sin(lf * 0.5 + ph) * 4, 44, 1, (pose(lf) / 2 + ph) % 2 ? 'flyUp' : 'flyDown');
    drawMotes(ctx, lf, { seed: 31, n: 10, color: '#FFFFFF', alpha: 0.45, rMin: 1.5, rMax: 2.5, vx: 8, vy: -5 });
  },
};

export const shots = { s1_globe, s2_tower, s3_crowd, s11_pullback };
