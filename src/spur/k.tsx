import { onCam } from "./w";
// Набор для частей 2–8: уголёк в руке, горящая ветка, хромающий герой, крупные планы, ночь, снег
import React from "react";
import { AbsoluteFill, Act, Bg, Cam, Fire, Fog, HERO, INK, Kick, LG, LIMP, P, Puff, S, SVG, Sink, Snowfall, Staff, Tinder, Tone, Wind, cl, gait, gx, h2, lerp, limp, loc, lx, rn, ss, wander } from "./w";
import { LEAF, Bro } from "./p1a";
export * from "./w";
export { LEAF, Bro };
export const Ap = AbsoluteFill;
export const rL: P = [-168, 588], rR: P = [168, 588];
// точка тела (местные единицы) → точка кадра
export const wp = (x: number, y: number, s: number, lean: number, drop: number, p: P, flip = false): P => { const a = lean / 57.3, X = p[0], Y = p[1] - 640, q = X * Math.cos(a) - Y * Math.sin(a), r = 640 + X * Math.sin(a) + Y * Math.cos(a) + drop; return [x + (flip ? -q : q) * s, y + (r - 968) * s]; };
// трутовик с угольком в кулаке
export const Emb: React.FC<{ id: string; f: number; k?: number; s?: number; r?: number }> = ({ id, f, k = 0.7, s = 0.42, r = 0 }) => <g transform={`translate(0 -34) rotate(${r}) scale(${s})`}><Tinder id={id} k={k} f={f} /></g>;
export const Dk: React.FC<{ o?: number; c?: string }> = ({ o = 0.7, c = "9,16,34" }) => <Ap style={{ background: `rgba(${c},${o})`, mixBlendMode: "multiply" }} />;
export const Lit: React.FC<{ x: number; y: number; r?: number; o?: number; f: number; c?: string }> = ({ x, y, r = 700, o = 0.4, f, c = "255,140,50" }) => <Ap style={{ background: `radial-gradient(circle at ${x}px ${y}px, rgba(${c},${o * (0.88 + wander(f, 7, 5) * 0.12)}), rgba(${c},${o * 0.3}) ${r * 0.45}px, rgba(${c},0) ${r}px)`, mixBlendMode: "screen" }} />;
// герой: краска на лице всегда с ним
export const Man: React.FC<any> = (p) => <Act {...HERO} {...p} />;
// идёт, хромая: x0 — где был при g = 0; t0 — сдвиг шага; stop — плавная остановка
export const Lim: React.FC<{ id: string; c: Cam; x0: number; y: number; s: number; g: number; m?: string; t0?: number; stop?: number; ember?: boolean; sink?: boolean; G?: LG; flip?: boolean; [k: string]: any }> = ({ id, c, x0, y, s, g, m = "storm", t0 = 0, stop, ember = true, sink = true, G = LIMP, flip, ...q }) => { const tt = (stop === undefined ? g : Math.min(g, stop)) + t0, st = stop === undefined ? 0 : ss((g - stop) / 13), L = limp(tt, G, st), x = lx(tt, 0, s, G) - lx(t0, 0, s, G), X = x0 + (flip ? -x : x); return <><SVG><Man id={id} x={X} y={y} s={s} g={g} m={m} flip={flip} {...L} {...(ember ? { holdL: <Emb id={id + "e"} f={g} /> } : {})} {...q} /></SVG>{sink && <Sink c={c} x={X} y={y} s={s} />}</>; };
// крупный план: размытый фон, лицо по центру
export const Big: React.FC<{ bg: Cam; id: string; g: number; f: number; children?: React.ReactNode; back?: React.ReactNode; w?: string; [k: string]: any }> = ({ bg, id, g, f, children, back, w = "hero", ...q }) => { const P0: any = w === "hero" ? Man : w === "brother" ? Bro : Act; void f; return <Ap><Bg blur={7} {...bg} />{back}<SVG><P0 id={id} w={w} x={960} y={1700} s={1.22} g={g} sh={0} m="storm" {...q} /></SVG>{children}</Ap>; };
// горящая ветка в руке: h — кисть (местная точка), a — угол ветки (градусы, -90 вверх), L — длина. Возвращает палку и огонь отдельно
export const brand = (x: number, y: number, s: number, lean: number, drop: number, h: P, a: number, L = 300, flip = false) => { const t: P = [h[0] + Math.cos(a / 57.3) * L, h[1] + Math.sin(a / 57.3) * L]; return { tip: wp(x, y, s, lean, drop, t, flip), stick: <Brand a={a} L={L} /> }; };
export const Brand: React.FC<{ a: number; L?: number; back?: number }> = ({ a, L = 300, back = 90 }) => <g transform={`rotate(${a})`} strokeLinecap="round" strokeLinejoin="round"><path d={`M ${-back} 4 Q ${L * 0.4} -14 ${L} 2 M ${L * 0.45} -8 L ${L * 0.6} -46`} stroke={INK} strokeWidth={36} fill="none" /><path d={`M ${-back} 4 Q ${L * 0.4} -14 ${L} 2 M ${L * 0.45} -8 L ${L * 0.6} -46`} stroke="#6b4a2e" strokeWidth={21} fill="none" /><path d={`M ${L * 0.72} -2 L ${L} 2`} stroke="#241812" strokeWidth={23} /></g>;
export const Flm: React.FC<{ p: P; h: number; f: number; glow?: number; k?: number }> = ({ p, h, f, glow = 0.55, k = 0 }) => <><Ap style={{ background: `radial-gradient(circle at ${p[0]}px ${p[1] - h * 0.35}px, rgba(255,150,60,${glow * (0.9 + wander(f, 4, 4) * 0.12)}), rgba(255,120,40,${glow * 0.28}) ${h * 1.7}px, rgba(255,110,30,0) ${h * 4}px)`, mixBlendMode: "screen" }} />{[[0, 1.45, 0], [-0.13, 1.05, 31], [0.13, 0.95, 52], [0.02, 0.8, 17]].map(([dx, q, n]) => <Fire key={n} x={p[0] + dx * h} y={p[1] + h * 0.13} h={h * q} f={f} k={n + k} />)}</>;
// сучок/сапог для ноги, нарисованной отдельно поверх бревна или спины. pts: бедро, колено, щиколотка
export const Leg: React.FC<{ p: [P, P, P]; r?: number; s: number }> = ({ p, r = 0, s }) => <g strokeLinecap="round" strokeLinejoin="round"><path d={`M ${p.map((q) => q.join(" ")).join(" L ")}`} stroke={INK} strokeWidth={19 * s} fill="none" /><g transform={`translate(${p[2][0]} ${p[2][1]}) scale(${s}) rotate(${r})`}><path d="M -34 -112 L 34 -112 L 36 -10 Q 38 24 10 24 L -66 24 Q -80 2 -52 -12 L -34 -30 Z" fill="#6a4c33" stroke={INK} strokeWidth={9} /><path d="M -44 -128 L -30 -92 L -18 -104 L -6 -86 L 6 -102 L 18 -88 L 30 -102 L 44 -90 L 42 -130 Q 0 -142 -44 -128 Z" fill="#cbb48c" stroke={INK} strokeWidth={8} /><path d="M -30 -66 L 32 -54 M -30 -40 L 32 -28" stroke="#d9c79f" strokeWidth={7} /></g></g>;
// остановка: движение замирает плавно
export const slow = (f: number, a: number, d: number) => { const u = cl((f - a) / d); return f < a ? f : a + d * (u - u * u / 2); };
export const Pf: React.FC<{ id: string; x: number; y: number; g: number; at: number[]; dx?: number; dy?: number; s?: number; T?: number; o?: number; c?: string }> = ({ id, at, ...q }) => <>{at.map((t, i) => <Puff key={i} id={id + i} t0={t} {...q} dx={(q.dx ?? 60) + i * 17} />)}</>;
// пар изо рта
export const Breath: React.FC<{ id: string; x: number; y: number; g: number; at: number[]; dx?: number; s?: number }> = ({ id, x, y, g, at, dx = -160, s = 1.7 }) => <>{at.map((t, i) => <Puff key={i} id={id + i} x={x} y={y} g={g} t0={t} dx={dx - i * 13} dy={-46} s={s} T={34} o={0.32} c="#dfe7ee" />)}</>;
export const Storm: React.FC<{ f: number; n?: number; v?: number; o?: number }> = ({ f, n = 70, v = -13, o = 0.95 }) => <><Snowfall f={f} n={n} wind={v} size={1.4} o={o} /><Snowfall f={f + 300} n={Math.round(n * 0.35)} wind={v * 1.7} size={2.8} o={o * 0.8} /></>;
// заснеженная земля поверх ног: снег до колен. d — глубина в единицах роста
export const Drift: React.FC<{ x: number; y: number; s: number; d: number; w?: number; c?: string; id: string; g?: number }> = ({ x, y, s, d, w = 520, c = "#dfe6ee", id }) => { const W = w * s, D = d * s; return <g><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} /><stop offset="0.72" stopColor={c} stopOpacity={0.98} /><stop offset="1" stopColor={c} stopOpacity={0} /></linearGradient></defs><path d={`M ${x - W} ${y + 120 * s} C ${x - W * 0.7} ${y - D * 0.35} ${x - W * 0.42} ${y - D * 0.8} ${x - W * 0.2} ${y - D} Q ${x - W * 0.1} ${y - D * 0.86} ${x} ${y - D * 0.96} Q ${x + W * 0.12} ${y - D * 0.84} ${x + W * 0.24} ${y - D * 0.98} C ${x + W * 0.46} ${y - D * 0.76} ${x + W * 0.7} ${y - D * 0.3} ${x + W} ${y + 120 * s} Z`} fill={`url(#${id})`} style={{ filter: `blur(${3 * s}px)` }} /></g>; };
// огонь в стойбище (фон tribe)
export const TFire: React.FC<{ c: Cam; f: number }> = ({ c, f }) => { const p = onCam(c, 958, 796), z = p.z; return <><Flm p={[p.x - 34 * z, p.y]} h={90 * z} f={f} glow={0} k={9} /><Flm p={[p.x + 34 * z, p.y]} h={80 * z} f={f} glow={0} k={40} /><Flm p={[p.x, p.y]} h={135 * z} f={f} glow={0.3} /></>; };
void Fog; void Tone; void Kick; void Wind; void gait; void gx; void h2; void loc; void lerp; void rn; void Staff;
export type { S };
