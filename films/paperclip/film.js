// Film timeline for "paperclip". Shot starts in seconds (word onsets from src/paperclip/voice.ts), cues in seconds.
import { W, H, FPS, drawVignette } from '../../kits/rover/engine/engine/lib.js';

// [id, start s, cues {name: s}, views [[s, {z, fx, fy}], ...]] — views = in-shot cuts to closer angles (camera keeps drifting)
const T = [
  ['s01_clip', 0.0, { red: 1.3 }, [[0, { z: 1.0 }], [1.25, { z: 2.0, fx: 1010, fy: 430 }]]],
  ['s02_house', 2.7, { canada: 5.0 }, [[2.7, { z: 1.0 }], [4.4, { z: 1.6, fx: 960, fy: 560 }], [4.95, { z: 2.0, fx: 1620, fy: 520 }]]],
  ['s03_vs', 6.0, { trade: 6.7, other: 7.9 }, [[6.0, { z: 1.0 }], [7.55, { z: 1.6, fx: 1400, fy: 540 }]]],
  ['s04_nomoney', 8.8, { money: 9.1 }, [[8.8, { z: 1.25, fy: 500 }]]],
  ['s05_year', 9.8, { year: 10.5 }, [[9.8, { z: 1.1 }]]],
  ['s06_how', 11.4, {}, [[11.4, { z: 1.0 }], [12.35, { z: 1.5, fx: 920, fy: 360 }]]],
  ['s07_pull', 13.7, { first: 16.3, year: 18.1 }, [[13.7, { z: 1.0, still: true }], [17.95, { z: 1.6, fx: 1040, fy: 520 }]]],
  ['s09_name', 19.5, { age: 20.8 }, [[19.5, { z: 1.0 }], [20.75, { z: 1.15, fx: 900, fy: 520 }]]],
  ['s10_flat', 22.6, { nohome: 24.2 }, [[22.6, { z: 1.0 }], [23.95, { z: 2.1, fx: 900, fy: 470 }]]],
  ['s11_hand', 26.1, { clip: 27.3 }, [[26.1, { z: 1.0 }], [27.25, { z: 1.6, fx: 1000, fy: 450 }]]],
  ['s12_laptop', 28.5, { post: 29.4, ask: 30.9, bigger: 32.4 }, [[28.5, { z: 1.0 }], [30.05, { z: 1.45, fx: 1000, fy: 470 }], [30.85, { z: 2.1, fx: 1040, fy: 570 }], [32.35, { z: 1.5, fx: 1180, fy: 600 }]]],
  ['s13_women', 33.6, { gave: 34.5, fish: 36.1 }, [[33.6, { z: 1.0 }], [35.15, { z: 2.0, fx: 720, fy: 590 }], [36.0, { z: 1.35, fx: 900, fy: 560 }]]],
  ['s14_knob', 37.2, { swap: 38.45 }, [[37.2, { z: 1.0 }], [38.4, { z: 1.8, fx: 820, fy: 520 }], [39.35, { z: 2.6, fx: 870, fy: 600 }]]],
  ['s15_stove', 40.5, { swap: 41.75 }, [[40.5, { z: 1.0 }], [41.7, { z: 2.0, fx: 1180, fy: 820 }], [42.4, { z: 1.4, fx: 900, fy: 620 }]]],
  ['s16_gen', 43.3, { swap: 44.05 }, [[43.3, { z: 1.0 }], [44.0, { z: 1.5, fx: 1080, fy: 640 }]]],
  ['s17_keg', 45.1, { swap: 46.55, neon: 47.85 }, [[45.1, { z: 1.0 }], [46.5, { z: 1.5, fx: 1050, fy: 680 }], [47.8, { z: 2.1, fx: 1300, fy: 420 }], [48.6, { z: 2.2, fx: 830, fy: 460 }]]],
  ['s18_snow', 49.6, { swap: 50.35 }, [[49.6, { z: 1.0 }], [50.3, { z: 1.4, fx: 1250, fy: 740 }]]],
  ['s19_trip', 51.3, { swap: 52.15 }, [[51.3, { z: 1.0 }], [52.1, { z: 1.35, fx: 850, fy: 520 }]]],
  ['s20_van', 53.1, { swap: 53.85 }, [[53.1, { z: 1.0 }], [53.8, { z: 1.3, fx: 1100, fy: 700 }]]],
  ['s21_contract', 54.9, { swap: 56.25, sign: 57.0 }, [[54.9, { z: 1.1 }], [56.2, { z: 1.0 }], [56.95, { z: 2.2, fx: 860, fy: 800 }]]],
  ['s22_rent', 58.0, { swap: 59.25, phoenix: 60.75 }, [[58.0, { z: 1.0 }], [59.2, { z: 1.9, fx: 790, fy: 580 }], [60.55, { z: 1.25, fx: 1150, fy: 520 }]]],
  ['s23_alice', 61.6, { swap: 62.65 }, [[61.6, { z: 1.0 }], [62.6, { z: 1.8, fx: 780, fy: 560 }], [63.45, { z: 1.5, fx: 1150, fy: 600 }]]],
  ['s24_globe', 64.8, { swap: 66.65 }, [[64.8, { z: 1.0 }], [67.05, { z: 1.5, fx: 960, fy: 560 }]]],
  ['s25_crowd', 68.0, { bad: 69.35 }, [[68.0, { z: 1.0 }], [69.3, { z: 1.7, fx: 1300, fy: 560 }]]],
  ['s26_bad', 70.7, { very: 71.15, bad: 71.6 }, [[70.7, { z: 1.0 }], [71.1, { z: 1.45, fx: 990, fy: 600 }], [71.55, { z: 1.3, fx: 1100, fy: 700 }]]],
  ['s27_director', 73.0, { wanted: 74.75, globe: 75.55 }, [[73.0, { z: 1.0 }], [74.7, { z: 2.0, fx: 1150, fy: 560 }], [75.5, { z: 2.2, fx: 780, fy: 620 }]]],
  ['s28_role', 76.8, { role: 77.55 }, [[76.8, { z: 1.0 }], [77.5, { z: 1.25, fx: 820, fy: 560 }]]],
  ['s29_town', 79.2, { canada: 80.25, wanted: 81.25 }, [[79.2, { z: 1.0 }], [80.2, { z: 2.1, fx: 380, fy: 760 }], [81.2, { z: 1.15, fx: 1200, fy: 560 }]]],
  ['s30_house', 82.8, { house: 84.15 }, [[82.8, { z: 1.0 }], [84.1, { z: 1.9, fx: 680, fy: 620 }]]],
  ['s31_chain', 85.3, {}, [[85.3, { z: 1.0, still: true }]]],
  ['s32_year', 87.1, { year: 87.6 }, [[87.1, { z: 1.1 }]]],
  ['s33_porch', 88.4, { never: 89.8 }, [[88.4, { z: 1.0 }], [89.75, { z: 2.0, fx: 650, fy: 520 }]]],
  ['s34_end', 91.2, { more: 93.8 }, [[91.2, { z: 1.0, still: true }], [93.4, { z: 1.45, fx: 840, fy: 520 }]]],
];
const END = 95.6;
const fr = (s) => Math.round(s * FPS);
export const SHOTS = T.map(([id, t0, cue, views], i) => ({ id, f0: fr(t0), f1: fr(i + 1 < T.length ? T[i + 1][1] : END), cue: Object.fromEntries(Object.entries(cue).map(([k, v]) => [k, fr(v)])), views: (views || [[t0, { z: 1 }]]).map(([t, v]) => ({ f: fr(t), ...v })) }));

// in-shot view camera: each view cuts to its framing, then keeps drifting (push-in + slow lateral glide)
const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, u)));
function viewCam(sh, f) {
  const vs = sh.views; let k = 0; for (let i = 0; i < vs.length; i++) if (f >= vs[i].f) k = i;
  const v = vs[k], vEnd = k + 1 < vs.length ? vs[k + 1].f : sh.f1, u = ease((f - v.f) / Math.max(1, vEnd - v.f));
  const dir = (sh.f0 + k) % 2 ? 1 : -1, still = v.still;
  const z = (v.z ?? 1) * (still ? 1 : 1 + 0.07 * u + 0.02);
  let fx = (v.fx ?? 960) + (still ? 0 : dir * 50 * (u - 0.5) / Math.sqrt(v.z ?? 1)), fy = (v.fy ?? 540) + (still ? 0 : -12 * (u - 0.5));
  const hw = 960 / z, hh = 540 / z; fx = Math.min(W + 50 - hw, Math.max(hw - 50, fx)); fy = Math.min(H + 50 - hh, Math.max(hh - 50, fy));
  return { z, fx, fy };
}

export async function buildFilm() {
  const mods = {}, errors = [];
  for (const m of ['shots_a.js', 'shots_b.js', 'shots_c.js']) {
    try { Object.assign(mods, (await import('./' + m + '?v=' + Date.now())).shots); }
    catch (e) { errors.push(m + ': ' + (e.stack || e)); console.error(m, e); }
  }
  const frames = SHOTS[SHOTS.length - 1].f1;
  const shotAt = (f) => SHOTS.find(s => f >= s.f0 && f < s.f1) || SHOTS[SHOTS.length - 1];
  function render(ctx, f) {
    const sh = shotAt(f), mod = mods[sh.id], lf = f - sh.f0;
    const S = { id: sh.id, f0: sh.f0, dur: sh.f1 - sh.f0, cue: Object.fromEntries(Object.entries(sh.cue).map(([k, v]) => [k, v - sh.f0])), global: f };
    ctx.save();
    const vc = viewCam(sh, f); ctx.translate(W / 2, H / 2); ctx.scale(vc.z, vc.z); ctx.translate(-vc.fx, -vc.fy);
    if (mod) mod.draw(ctx, lf, S);
    else { ctx.fillStyle = '#222'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#888'; ctx.font = '700 60px Montserrat'; ctx.textAlign = 'center'; ctx.fillText(sh.id + '  lf ' + lf, W / 2, H / 2); }
    ctx.restore();
    drawVignette(ctx, (mod && mod.vignette) ?? 'standard');
  }
  return { info: { fps: FPS, frames, shots: SHOTS, errors, loaded: Object.keys(mods) }, render };
}
