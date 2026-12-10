/* Helpers used with Toon in every scene (copied from cartoon/impostor and daily/typhoid).
   S = character scale; world = the 1920×1080 (or 1080×1920) scene coordinates. */

export const kk = (x: number, a: number, b: number) => Math.max(0, Math.min(1, (x - a) / (b - a)));

/* walking: x moves from x0 to x1 between frames t0..t1, legs swing, body bobs */
export const walk = (f: number, t0: number, t1: number, x0: number, x1: number, speed = 3) => {
	const k = kk(f, t0, t1);
	return {x: x0 + (x1 - x0) * k, step: k > 0 && k < 1 ? Math.sin(f / speed) : 0, bob: k > 0 && k < 1 ? Math.abs(Math.sin(f / speed)) * 6 : 0};
};

/* world point of a hand: toon feet at (x, y), local hand coords h, facing, scale s */
export const hp = (x: number, y: number, h: [number, number], facing: 1 | -1 = 1, s = 1.18): [number, number] => [x + facing * h[0] * s, y + h[1] * s];
/* local hand coords that reach a world point p (for "the hand holds the item that lies there") */
export const lh = (x: number, y: number, p: [number, number], facing: 1 | -1 = 1, s = 1.18): [number, number] => [((p[0] - x) / s) * facing, (p[1] - y) / s];

/* colour mix: aging hair (#6a4030 → #b8b2b0), a sick green skin (skin → #b8d8a0, 0.5), an angry red face */
export const mixHex = (a: string, b: string, k: number) => {
	const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
	const [x, y] = [p(a), p(b)];
	return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('');
};

/* mouth from the voice: loudness of the speaker's line, held 3 frames (no jitter)
   import {talkOf} from '../kit/core';  const talk = (sp, gf) => talkOf(sp, gf - (gf % 3));
   <Toon face={{mouth: 'smile', talk: talk('MARY', gf)}} /> */
