// Film timeline for "paperclip". Shot starts in seconds (word onsets from src/paperclip/voice.ts), cues in seconds.
import { W, H, FPS, drawVignette } from '../../kits/rover/engine/engine/lib.js';

const T = [
  ['s01_clip', 0.0, { red: 1.3 }],
  ['s02_house', 2.7, { canada: 5.0 }],
  ['s03_vs', 6.0, { trade: 6.7, other: 7.9 }],
  ['s04_nomoney', 8.8, { money: 9.1 }],
  ['s05_year', 9.8, { year: 10.5 }],
  ['s06_how', 11.4, {}],
  ['s07_pull', 13.7, { first: 16.3, year: 18.1 }],
  ['s09_name', 19.5, { age: 20.8 }],
  ['s10_flat', 22.6, { nohome: 24.2 }],
  ['s11_hand', 26.1, { clip: 27.3 }],
  ['s12_laptop', 28.5, { post: 29.4, ask: 30.9, bigger: 32.4 }],
  ['s13_women', 33.6, { gave: 34.5, fish: 36.1 }],
  ['s14_knob', 37.2, { swap: 38.45 }],
  ['s15_stove', 40.5, { swap: 41.75 }],
  ['s16_gen', 43.3, { swap: 44.05 }],
  ['s17_keg', 45.1, { swap: 46.55, neon: 47.85 }],
  ['s18_snow', 49.6, { swap: 50.35 }],
  ['s19_trip', 51.3, { swap: 52.15 }],
  ['s20_van', 53.1, { swap: 53.85 }],
  ['s21_contract', 54.9, { swap: 56.25, sign: 57.0 }],
  ['s22_rent', 58.0, { swap: 59.25, phoenix: 60.75 }],
  ['s23_alice', 61.6, { swap: 62.65 }],
  ['s24_globe', 64.8, { swap: 66.65 }],
  ['s25_crowd', 68.0, { bad: 69.35 }],
  ['s26_bad', 70.7, { very: 71.15, bad: 71.6 }],
  ['s27_director', 73.0, { wanted: 74.75, globe: 75.55 }],
  ['s28_role', 76.8, { role: 77.55 }],
  ['s29_town', 79.2, { canada: 80.25, wanted: 81.25 }],
  ['s30_house', 82.8, { house: 84.15 }],
  ['s31_chain', 85.3, {}],
  ['s32_year', 87.1, { year: 87.6 }],
  ['s33_porch', 88.4, { never: 89.8 }],
  ['s34_end', 91.2, { more: 93.8 }],
];
const END = 95.6;
const fr = (s) => Math.round(s * FPS);
export const SHOTS = T.map(([id, t0, cue], i) => ({ id, f0: fr(t0), f1: fr(i + 1 < T.length ? T[i + 1][1] : END), cue: Object.fromEntries(Object.entries(cue).map(([k, v]) => [k, fr(v)])) }));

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
    if (mod) mod.draw(ctx, lf, S);
    else { ctx.fillStyle = '#222'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#888'; ctx.font = '700 60px Montserrat'; ctx.textAlign = 'center'; ctx.fillText(sh.id + '  lf ' + lf, W / 2, H / 2); }
    ctx.restore();
    drawVignette(ctx, (mod && mod.vignette) ?? 'standard');
  }
  return { info: { fps: FPS, frames, shots: SHOTS, errors, loaded: Object.keys(mods) }, render };
}
