// Film timeline: global frame -> shot; passes local frame + word cues; applies per-shot vignette.
// Shots live in shots_a.js / shots_b.js / shots_c.js (written in parallel). Each exports
//   export const shots = { <id>: { draw(ctx, lf, S), vignette?: 'none'|'bright'|'standard'|'dramatic' } }
// S = { id, f0, dur, cue: {name: localFrame}, tl, global }
import { W, H, FPS, drawVignette } from './lib.js';

// Global frames at 24 fps. Cuts on word onsets from audio/timeline.json (see SHOTS.md).
export const SHOTS = [
  { id: 's1_globe',     f0: 0,   f1: 51,  cue: { paris: 5, tower: 33 } },                          // "In Paris, there is a tower made of"
  { id: 's2_tower',     f0: 51,  f1: 104, cue: { seven: 51, tons: 72, iron: 87 } },                // "seven thousand tons of iron."
  { id: 's3_crowd',     f0: 104, f1: 149, cue: { millions: 104, visit: 131 } },                    // "Millions of people visit it."
  { id: 's4_stamp',     f0: 149, f1: 204, cue: { one: 160, sold: 181 } },                          // "Only one man ever sold it."
  { id: 's5_arrive',    f0: 204, f1: 228, cue: { name: 214 } },                                    // "His name was"
  { id: 's6_cu',        f0: 228, f1: 262, cue: { victor: 228, lustig: 237 } },                     // "Victor Lustig." (callout 0f + sub boom)
  { id: 's7_owner',     f0: 262, f1: 299, cue: { not: 267, own: 274, tower: 283 } },              // "He did not own the tower."
  { id: 's8_desk',      f0: 299, f1: 331, cue: { just: 307, good: 326 } },                         // "He just had very good"
  { id: 's9_letter',    f0: 331, f1: 368, cue: { stationery: 331 } },                              // "stationery." + 0.8 s deadpan pause
  { id: 's10_dusk',     f0: 368, f1: 431, cue: { how: 382, man: 394, sell: 404, tower: 411 } },    // "So how does a man sell a tower?"
  { id: 's11_pullback', f0: 431, f1: 515, cue: { answer: 436, that: 443, leave: 469, paris: 476 } }, // "To answer that, we have to leave Paris." + tail
];

export async function buildFilm(tl) {
  const mods = {}, errors = [];
  for (const m of ['shots_a.js', 'shots_b.js', 'shots_c.js']) {
    try { Object.assign(mods, (await import('./' + m + '?v=' + Date.now())).shots); }
    catch (e) { errors.push(m + ': ' + (e.stack || e)); console.error(m, e); }
  }
  const frames = SHOTS[SHOTS.length - 1].f1;
  const shotAt = (f) => SHOTS.find(s => f >= s.f0 && f < s.f1) || SHOTS[SHOTS.length - 1];
  function renderGlobal(ctx, f) {
    const sh = shotAt(f), mod = mods[sh.id], lf = f - sh.f0;
    const S = { id: sh.id, f0: sh.f0, dur: sh.f1 - sh.f0, cue: Object.fromEntries(Object.entries(sh.cue).map(([k, v]) => [k, v - sh.f0])), tl, global: f };
    ctx.save();
    if (mod) mod.draw(ctx, lf, S);
    else { ctx.fillStyle = '#222'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#888'; ctx.font = '700 60px Montserrat'; ctx.textAlign = 'center'; ctx.fillText(sh.id + '  lf ' + lf, W / 2, H / 2); }
    ctx.restore();
    drawVignette(ctx, (mod && mod.vignette) ?? 'standard');
  }
  return { info: { fps: FPS, frames, shots: SHOTS.map(s => ({ ...s })), errors, loaded: Object.keys(mods) }, render: renderGlobal };
}
