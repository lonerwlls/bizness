// Набор для фильма «Что под шкурой»: зимний фон, тон света, снег, ветер, актёры, ходьба и бег по снегу
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { EMO, Face, Guy, emoAt, wander } from "../kepka/guy";
import { LookId } from "../kepka/looks";
import { valAt } from "../anc/anim";
import { Puff } from "../brat/kit";
import { VOICE } from "./voice";
import { Runa } from "./runa";
import { Deer, Gait } from "./deer";
import { INK, Kick, cl, lerp, rn, ss } from "./rig";
export const FPS = 30;
export type S = React.FC<{ f: number; g: number; len: number }>;
export const B = (n: string) => staticFile(`anc/fell/bg/${n}${n.includes(".") ? "" : ".jpg"}`);
export const SVG: React.FC<{ children: React.ReactNode; st?: React.CSSProperties }> = ({ children, st }) => <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", ...st }}>{children}</svg>;
export type Cam = { bg: string; z?: number; ox?: number; oy?: number; blur?: number; flip?: boolean; dx?: number; dy?: number };
export const Bg: React.FC<Cam & { mask?: string }> = ({ bg, z = 1, ox = 50, oy = 50, blur = 0, flip, dx = 0, dy = 0, mask }) => <AbsoluteFill style={{ overflow: "hidden", maskImage: mask, WebkitMaskImage: mask }}><Img src={B(bg)} style={{ position: "absolute", width: 1920, height: 1080, transform: `translate(${dx}px,${dy}px) scale(${z * (flip ? -1 : 1)}, ${z})`, transformOrigin: `${ox}% ${oy}%`, filter: blur ? `blur(${blur}px)` : undefined }} /></AbsoluteFill>;
// ступни утопают: поверх ног кладём кусок того же снега с мягким краем
export const Sink: React.FC<{ c: Cam; x: number; y: number; s: number; w?: number; d?: number }> = ({ c, x, y, s, w = 260, d = 30 }) => <Bg {...c} mask={`radial-gradient(ellipse ${w * s}px ${58 * s}px at ${x}px ${y + (58 - d) * s}px, #000 62%, transparent 100%)`} />;
// тон: персонажи получают свет своего фона
const TONE: Record<string, string> = {
  day: ".90 .03 .02 0 0  .02 .92 .03 0 .004  .02 .05 .98 0 .02  0 0 0 1 0",
  shade: ".74 .06 .04 0 .012  .03 .78 .06 0 .02  .02 .07 .92 0 .05  0 0 0 1 0",
  storm: ".58 .10 .06 0 .13  .06 .62 .08 0 .15  .05 .09 .68 0 .19  0 0 0 1 0",
  night: ".46 .05 .03 0 .01  .03 .52 .06 0 .035  .03 .08 .70 0 .10  0 0 0 1 0",
  cave: ".96 .10 .02 0 .02  .06 .76 .03 0 .01  .03 .06 .54 0 .01  0 0 0 1 0",
  fire: ".98 .10 .02 0 .03  .05 .72 .03 0 .015  .03 .06 .56 0 .035  0 0 0 1 0",
  dusk: ".90 .06 .04 0 .025  .03 .78 .06 0 .015  .05 .08 .86 0 .055  0 0 0 1 0",
  gorge: ".60 .06 .04 0 .025  .03 .68 .07 0 .045  .03 .08 .84 0 .09  0 0 0 1 0",
  far: ".18 .05 .04 0 .50  .04 .19 .05 0 .55  .03 .05 .22 0 .61  0 0 0 1 0",
  haze: ".34 .07 .05 0 .33  .05 .36 .06 0 .37  .04 .06 .40 0 .43  0 0 0 1 0",
};
export const Tone: React.FC<{ m: string; children: React.ReactNode; id: string }> = ({ m, children, id }) => <g><filter id={id} filterUnits="userSpaceOnUse" x={-300} y={-400} width={2520} height={1900} colorInterpolationFilters="sRGB"><feColorMatrix values={TONE[m]} /></filter><g filter={`url(#${id})`}>{children}</g></g>;
export const Shade: React.FC<{ x: number; y: number; s: number; o?: number; w?: number; id: string }> = ({ x, y, s, o = 1, w = 1, id }) => <g><filter id={id} x="-40%" y="-200%" width="180%" height="500%"><feGaussianBlur stdDeviation={`${26 * s} ${9 * s}`} /></filter><ellipse cx={x - 130 * s * w} cy={y + 14 * s} rx={300 * s * w} ry={24 * s} fill="#2f4a6b" opacity={0.42 * o} filter={`url(#${id})`} /><ellipse cx={x} cy={y + 4 * s} rx={150 * s * w} ry={20 * s} fill="#1f3654" opacity={0.5 * o} filter={`url(#${id})`} /></g>;
// ——— снег в воздухе. wind — пикселей за кадр (минус — влево), у каждого полёта своя траектория
export const Flurry: React.FC<{ f: number; n?: number; wind?: number; fall?: number; size?: number; o?: number; seed?: number; streak?: number; blur?: number }> = ({ f, n = 40, wind = -2, fall = 2.6, size = 1, o = 0.8, seed = 0, streak = 0, blur = 0 }) => <SVG st={blur ? { filter: `blur(${blur}px)` } : undefined}><g opacity={o} strokeLinecap="round">{Array.from({ length: n }, (_, i) => {
  const z = 0.5 + rn(i, seed) * 1.1, vx = wind * z * (0.8 + rn(i, seed + 1) * 0.5), vy = fall * z * (0.6 + rn(i, seed + 2) * 0.8), T = Math.max(20, Math.min(1180 / Math.max(0.6, vy), 2300 / Math.max(0.6, Math.abs(vx)))), a = f + rn(i, seed + 3) * T, k = Math.floor(a / T), u = a - k * T, side = rn(i + k * 13, seed + 4);
  const hx = Math.abs(vx) * T > 1500, x0 = hx ? (vx < 0 ? 2060 : -140) : side * 2300 - 190 - vx * T / 2, y0 = hx ? side * 1250 - 140 - vy * T * 0.35 : -50, x = x0 + vx * u + wander(f, i, 26) * 16 * z, y = y0 + vy * u + wander(f, i + 50, 31) * 14 * z, r = (1.6 + rn(i, seed + 5) * 2.8) * z * size;
  return streak ? <path key={i} d={`M ${x} ${y} l ${-vx * streak} ${-vy * streak}`} stroke="#fff" strokeWidth={r * 1.5} opacity={0.35 + rn(i, seed + 6) * 0.5} /> : <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.5 + rn(i, seed + 6) * 0.5} />; })}</g></SVG>;
// позёмка: полосы снежной пыли бегут по земле
export const Drift: React.FC<{ f: number; y?: number; h?: number; v?: number; o?: number; n?: number; seed?: number }> = ({ f, y = 820, h = 260, v = -26, o = 0.5, n = 16, seed = 0 }) => <SVG st={{ filter: "blur(9px)" }}>{Array.from({ length: n }, (_, i) => { const T = 2900 / Math.abs(v) / (0.7 + rn(i, seed) * 0.7), a = f + rn(i, seed + 1) * T, k = Math.floor(a / T), u = a / T - k, q = i + k * 17, X = v < 0 ? 2300 - u * 2900 : -400 + u * 2900, Y = y + rn(q, seed + 2) * h, L = 240 + rn(q, seed + 3) * 420; return <path key={i} d={`M ${X - L / 2} ${Y} q ${L * 0.25} ${-14 - rn(q, 5) * 20} ${L * 0.5} 0 t ${L * 0.5} ${rn(q, 6) * 14}`} stroke="#eef5fc" strokeWidth={8 + rn(q, seed + 4) * 20} fill="none" strokeLinecap="round" opacity={o * Math.sin(u * Math.PI) * (0.4 + rn(q, 7) * 0.6)} />; })}</SVG>;
export const Storm: React.FC<{ f: number; k?: number }> = ({ f, k = 1 }) => <><Drift f={f} y={560} h={520} v={-46} o={0.42 * k} n={20} /><Flurry f={f} n={Math.round(110 * k)} wind={-34} fall={7} streak={1.5} size={0.9} o={0.85} seed={3} /><Flurry f={f} n={Math.round(16 * k)} wind={-60} fall={13} streak={1.7} size={3.4} o={0.5} seed={9} blur={4} /></>;
// ——— актёр
export type K = [number, number][];
export type E = string | [number, string][];
const kv = (v: K | number | undefined, g: number, d: number) => v === undefined ? 0 : typeof v === "number" ? v : valAt(g, v, d);
const BOOT: Record<string, [string, string]> = { hero: ['#6a4c33', '#cbb48c'], woman: ['#6f5138', '#c9b494'], hunter: ['#4c392a', '#8f7c62'], elder: ['#56483c', '#a99d8b'], teen: ['#75543a', '#d3b98d'], kidHero: ['#7a5a3d', '#d8c29b'], kidBro: ['#58432f', '#b09c7e'] };
// точка мира → координаты наклонённого туловища (чтобы кисть стояла на земле)
export const loc = (w: [number, number], lean: number, drop: number): [number, number] => { const a = -lean / 57.3, x = w[0], y = w[1] - drop - 640; return [x * Math.cos(a) - y * Math.sin(a), 640 + x * Math.sin(a) + y * Math.cos(a)]; };
export type ActP = { id: string; w?: LookId | "R"; x: number; y: number; s: number; g: number; e?: E; ed?: number; tn?: K | number; ti?: K | number; d?: number; flip?: boolean; m?: string; sh?: number; seed?: number; fc?: Partial<Face>; [k: string]: any };
export const Act: React.FC<ActP> = ({ id, w = "hero", x, y, s, g, e = "calm", ed = 9, tn, ti, d = 10, flip, m = "day", sh = 1, seed = 0, fc, coat, ...q }) => {
  if (!seed) for (const c of id) seed = (seed * 7 + c.charCodeAt(0) * 13) % 211; // моргают и дышат не одновременно
  const face = { ...(typeof e === "string" ? EMO[e] : emoAt(g, e as any, ed)), ...fc } as Face, p: any = { id, x, y, s, f: g + 40 + seed, face, turn: kv(tn, g, d), tilt: kv(ti, g, d + 3), shadow: false, ...q };
  return <g>{sh > 0 && <Shade id={id + "sh"} x={x} y={y} s={s} o={sh} />}<Tone m={m} id={id + "tn"}><g transform={flip ? `translate(${2 * x} 0) scale(-1 1)` : undefined}>{w === "R" ? <Runa {...p} coat={coat} /> : <Guy outfit="ancient" look={w} boots={BOOT[w] ?? BOOT.hero} {...p} />}</g></Tone></g>;
};
// рот говорящего открывается на словах (секунды записи)
export const talk = (f: number, a: number, b: number) => { const t = f / FPS; if (t < a || t > b) return 0; for (const w of VOICE.words) if (t >= w.t && t <= w.e) return Math.abs(Math.sin((t - w.t) / (w.e - w.t) * Math.PI * Math.max(1, Math.round(w.w.length / 2.6)))) * 0.75; return 0; };
// ——— ходьба и бег: опорная ступня стоит, другая переносится; герой смотрит и идёт влево
export type G2 = { T: number; D: number; duty: number; lift: number; run?: boolean };
export const STEP: G2 = { T: 34, D: 300, duty: 0.6, lift: 92 }, RUNH: G2 = { T: 19, D: 640, duty: 0.4, lift: 190, run: true };
const foot2 = (t: number, i: number, G: G2, sd: number): [number, number, number] & { down?: boolean } => { const c = t / G.T + i * 0.5 + 100, k = Math.floor(c), u = c - k, st = G.D * G.duty, j = (n: number) => (rn(n * 2 + i, sd) - 0.5) * (G.run ? 46 : 26); let r: any;
  if (u < G.duty) { const q = u / G.duty; r = [lerp(-st / 2, st / 2, q) + j(k), 0, q > 0.65 ? -(q - 0.65) * 80 : 0]; r.down = true; } else { const q = (u - G.duty) / (1 - G.duty); r = [lerp(st / 2 + j(k), -st / 2 + j(k + 1), ss(q)), Math.sin(Math.pow(q, 0.8) * Math.PI) * G.lift * (0.88 + rn(k, sd + 3) * 0.24), G.run ? lerp(-60, 14, ss(q * 1.1)) : Math.sin(q * Math.PI * 2) * -20]; } return r; };
export const gx = (t: number, x0: number, s: number, G: G2 = STEP) => x0 - t / G.T * G.D * s;
export const gait = (t: number, G: G2 = STEP, sd = 1) => { const ph = t / G.T * Math.PI * 2, sw = Math.cos(ph - G.duty * Math.PI); return { walk: 1, feet: { l: foot2(t, 0, G, sd), r: foot2(t, 1, G, sd) }, swing: sw * (G.run ? 1.1 : 0.7), bob: G.run ? 20 * Math.cos(ph * 2 - G.duty * 2 * Math.PI) + 14 : 9 * Math.cos(ph * 2 - 0.4) }; };
export const Prints: React.FC<{ x0: number; y: number; s: number; t: number; G?: G2; sd?: number; kick?: boolean; from?: number }> = ({ x0, y, s, t, G = STEP, sd = 1, kick = true, from = -4 }) => { const o: React.ReactNode[] = []; for (const i of [0, 1]) for (let k = 100 + from; k < 102 + t / G.T; k++) { const t0 = (k - 100 - i * 0.5) * G.T, t1 = t0 + G.duty * G.T; if (t < t0) continue; const X = gx(t0, x0, s, G) + foot2(t0 + 0.001, i, G, sd)[0] * s, Y = y + (i ? 6 : -9) * s; o.push(<g key={`${i}${k}`} transform={`translate(${X} ${Y}) scale(${s})`}><ellipse cx={4} cy={4} rx={58} ry={17} fill="#5d7b9b" opacity={0.75} /><ellipse cx={10} cy={11} rx={46} ry={8} fill="#c9d8e6" opacity={0.8} /></g>); if (kick) { o.push(<Kick key={"a" + i + k} x={X} y={y} t={t - t0} dx={-0.7} s={s * (G.run ? 1.5 : 0.9)} seed={i * 9 + k} n={8} />); o.push(<Kick key={"b" + i + k} x={X} y={y} t={t - t1} dx={1.2} s={s * (G.run ? 2 : 1)} seed={i * 5 + k + 60} n={G.run ? 14 : 6} />); } } return <>{o}</>; };
// ——— копьё: остриё влево от кисти
export const Spear: React.FC<{ rot?: number; a?: number; b?: number }> = ({ rot = 0, a = 330, b = 520 }) => <g transform={`rotate(${rot})`} strokeLinejoin="round"><path d={`M ${-a} 0 L ${b} 0`} stroke={INK} strokeWidth={24} strokeLinecap="round" /><path d={`M ${-a} 0 L ${b} 0`} stroke="#8a6844" strokeWidth={12} strokeLinecap="round" /><path d={`M ${-a} -22 L ${-a - 112} 0 L ${-a} 22 L ${-a + 20} 0 Z`} fill="#a9adb0" stroke={INK} strokeWidth={8} /><path d={`M ${-a - 70} -8 L ${-a - 20} -4`} stroke="#d5d9db" strokeWidth={6} /><path d={`M ${-a + 4} -14 l 0 28 M ${-a + 20} -14 l 0 28 M ${-a + 36} -12 l 0 24`} stroke="#d9c79f" strokeWidth={8} /></g>;
// пар изо рта героя, стоящего в x, y (dir — куда смотрит): идёт сбоку от лица, глаза не закрывает
export const Breath: React.FC<{ x: number; y: number; g: number; ts: number[]; s?: number; dir?: number; id: string; o?: number }> = ({ x, y, g, ts, s = 1, dir = -1, id, o = 0.7 }) => <>{ts.map((t, i) => <Puff key={i} id={id + i} x={x + dir * 325 * s} y={y - 790 * s} g={g} t0={t} dx={dir * 230 * s} dy={-30 * s} s={s * 1.5} o={o} T={40} c="#f4f9ff" />)}</>;
// ——— олени: стоят (пасутся), спокойные и разные
export const STAND: Gait = { T: 1e5, D: 0, duty: 2, ph: [0, 0, 0, 0], lift: 78, off: [26, -34, -58, 30] };
export const PAL: [string, string, string, string][] = [["#8b7460", "#65503f", "#dccfb8", "#4a392d"], ["#a08a74", "#77614e", "#e6dbc6", "#574536"], ["#75604f", "#523f31", "#cbbca2", "#3b2d23"], ["#b3a08b", "#8a7562", "#efe6d4", "#665344"]];
export const Rein: React.FC<{ id: string; x: number; y: number; s: number; g: number; i: number; head: number; look?: number; flip?: boolean; go?: { G: Gait; t: number } }> = ({ id, x, y, s, g, i, head, look, flip, go }) => <g transform={flip ? `translate(${2 * x} 0) scale(-1 1)` : undefined}><Deer id={id} x={x} y={y} s={s} t={go ? go.t : 5e4 + g + i * 37} g={go ? go.G : STAND} seed={i + 1} head={head} look={look} pal={PAL[i % 4]} antl={[1, 0.62, 0.8, 0.5, 0.95, 0.7][i % 6]} /></g>;
// где на экране окажется точка фона
export const onCam = (c: Cam, px: number, py: number) => { const z = c.z ?? 1, ox = (c.ox ?? 50) * 19.2, oy = (c.oy ?? 50) * 10.8; return { x: ox + (px - ox) * z + (c.dx ?? 0), y: oy + (py - oy) * z + (c.dy ?? 0), z }; };
export const near = (z: number, px: number, py: number, sx = 960, sy = 540) => ({ z, ox: cl((z * px - sx) / (z - 1) / 19.2, 0, 100), oy: cl((z * py - sy) / (z - 1) / 10.8, 0, 100) }); // точка фона px,py попадает в sx,sy (без пустых краёв)
export const Black: React.FC<{ o: number; c?: string }> = ({ o, c = "#000" }) => o > 0.003 ? <AbsoluteFill style={{ background: c, opacity: o }} /> : null;
// живой огонь на светлом снегу: яркость кадра пламени работает как прозрачность
export const Fire: React.FC<{ x: number; y: number; h: number; f: number; k?: number }> = ({ x, y, h, f, k = 0 }) => { const u = staticFile(`anc/brat/flame/${String(Math.floor(f * 0.8 + k) % 72).padStart(3, "0")}.jpg`); return <Img src={u} style={{ position: "absolute", left: x - h * 0.328, top: y - h, width: h * 0.656, height: h, filter: "brightness(1.35) saturate(1.1)", maskImage: `url(${u})`, WebkitMaskImage: `url(${u})`, maskMode: "luminance", maskSize: "100% 100%" } as any} />; };
export const Hand: React.FC<{ c: string; cuff?: string; grip?: boolean; r?: number; bare?: boolean }> = ({ c, cuff = "#e9dcc1", grip, r = 0, bare }) => <g transform={`rotate(${r})`} strokeLinejoin="round" strokeLinecap="round">{bare ? <path d="M 40 0 Q 700 -30 2000 40" stroke={INK} strokeWidth={74} fill="none" /> : <><path d="M 60 -78 L 2000 -190 L 2000 190 L 60 78 Z" fill={c} stroke={INK} strokeWidth={14} /><path d={Array.from({ length: 60 }, (_, i) => `M ${130 + rn(i, 3) * 1300} ${-90 + rn(i, 4) * 170} q 18 5 34 16`).join(" ")} stroke="#3a2412" strokeWidth={6} opacity={0.35} fill="none" /><path d="M 96 -104 L 62 -86 L 78 -56 L 48 -34 L 72 -8 L 46 20 L 74 42 L 56 74 L 98 104 L 124 84 L 126 -84 Z" fill={cuff} stroke={INK} strokeWidth={11} /></>}
  <path d="M 66 -50 C 10 -72 -60 -66 -84 -30 C -98 0 -84 40 -50 54 C -6 66 40 60 66 46 Z" fill={INK} />{grip ? [-34, -8, 18, 42].map((q, i) => <path key={i} d={`M -70 ${q} q -46 -4 -44 20 q 6 16 34 10`} stroke={INK} strokeWidth={26} fill="none" />) : [-1, 0, 1].map((q) => <path key={q} d={`M -66 ${q * 24} q -46 ${q * 6 + 8} -78 ${q * 10 + 30}`} stroke={INK} strokeWidth={26} fill="none" />)}<path d={grip ? "M -20 -52 Q -70 -92 -106 -58" : "M 0 -50 Q -40 -92 -92 -78"} stroke={INK} strokeWidth={28} fill="none" /><path d="M -56 -34 Q -10 -54 36 -40" stroke="#4a4a50" strokeWidth={8} fill="none" opacity={0.8} /></g>;
export { AbsoluteFill, EMO, INK, Puff, cl, lerp, ss, rn, valAt, wander };
