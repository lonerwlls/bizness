// Северный олень: шаг и галоп. Земля y = 0, смотрит влево. Копыта стоят на месте, тело едет над ними.
import React from "react";
import { INK, P, cl, ik, lerp, Limb, rn, shape, ss, Kick } from "./rig";
import { tufts } from "../kepka/fur";
export type Gait = { T: number; D: number; duty: number; ph: [number, number, number, number]; lift: number; off?: number[] }; // порядок: зад-лев, перед-лев, зад-прав, перед-прав
export const WALK: Gait = { T: 40, D: 372, duty: 0.64, ph: [0, 0.25, 0.5, 0.75], lift: 78 };
export const RUN: Gait = { T: 17, D: 900, duty: 0.27, ph: [0, 0.42, 0.13, 0.56], lift: 190 };
export const HX = [262, -212, 262, -212]; // где нога стоит под телом
// состояние ноги i в момент t: точка копыта относительно тела, наклон, номер шага
export const hoof = (t: number, i: number, G: Gait, seed: number) => {
  const c = t / G.T + 100 - G.ph[i], k = Math.floor(c), u = c - k, st = G.D * G.duty, run = G.lift > 120;
  const jit = (n: number) => (rn(n * 4 + i, seed) - 0.5) * (run ? 40 : 22); // шаги чуть разные
  if (u < G.duty) { const q = u / G.duty; return { x: HX[i] - st / 2 + q * st + jit(k) + (G.off?.[i] ?? 0), y: 0, pitch: q > 0.8 ? -(q - 0.8) * 150 : q < 0.1 ? (0.1 - q) * 130 : 0, k, u, down: true }; }
  const q = (u - G.duty) / (1 - G.duty), e = ss(q);
  return { x: HX[i] + lerp(st / 2 + jit(k), -st / 2 + jit(k + 1), e), y: -G.lift * Math.sin(Math.pow(q, 0.8) * Math.PI) * (i % 2 ? 1 : 0.8), pitch: -Math.sin(Math.pow(q, 0.75) * Math.PI) * (run ? 78 : 58) + (q > 0.85 ? (q - 0.85) * 87 : 0) - (q < 0.15 ? 30 * (1 - q / 0.15) : 0), k, u, down: false };
};
export type DeerP = { x: number; y: number; s: number; t: number; g?: Gait; seed?: number; id: string; head?: number; look?: number; pal?: [string, string, string, string]; snow?: boolean; antl?: number };
export const Deer: React.FC<DeerP> = ({ x, y, s, t, g: G = WALK, seed = 1, id, head = 0, look = 0, pal = ["#8b7460", "#65503f", "#dccfb8", "#4a392d"], antl = 1 }) => {
  const run = G.lift > 120, ft = [0, 1, 2, 3].map((i) => hoof(t, i, G, seed)), w = t / G.T * Math.PI * 2;
  // плечи и таз поднимаются, когда тело проходит над опорной ногой
  const pr = (a: number, b: number) => [ft[a], ft[b]].reduce((m, q, j) => { const L = G.duty, v = q.down ? Math.sin(q.u / L * Math.PI) : 0; return Math.max(m, v * (j ? 1 : 1)); }, 0);
  const hang = run ? -34 * Math.max(0, Math.sin(w - 4.4)) : 0;
  const sh = (run ? 26 * Math.sin(w - 3.2) : 12 - pr(1, 3) * 20) + hang, hp = (run ? -28 * Math.sin(w - 3.0) : 11 - pr(0, 2) * 19) + hang;
  const tilt = Math.atan2(hp - sh, 480) * 57.3, dy = (sh + hp) / 2;
  const rot = (px: number, py: number): P => { const a = tilt / 57.3; return [px * Math.cos(a) - (py + 450) * Math.sin(a), -450 + px * Math.sin(a) + (py + 450) * Math.cos(a) + dy]; };
  const leg = (i: number, far: boolean, pass = 0) => { // near: сначала контур (под телом), потом заливка поверх — без «шаров»
    const f = ft[i], fore = i % 2 === 1, a = f.pitch / 57.3, sink = 10;
    const toe: P = [f.x, f.y + (f.down ? sink : sink * 0.4)], fet: P = [toe[0] + 17 * Math.cos(a) + 46 * Math.sin(a), toe[1] + 17 * Math.sin(a) - 46 * Math.cos(a)];
    const swing = (f.x - HX[i]) * 0.2, top = rot(HX[i] + (fore ? -6 : -14) + swing, fore ? -352 : -366);
    const j = fore ? ik(top, fet, 172, 156, 1) : ik(top, fet, 172, 192, -1);
    const col = far ? "#3b2d24" : pal[3], up = far ? "#55443a" : pal[1];
    const root = rot(HX[i] + (fore ? 10 : 30) + swing * 0.3, fore ? -440 : -470);
    const W = fore ? [74, 44, 21, 14] : [100, 62, 23, 15], full = shape([root, top, j, fet], W);
    if (pass === 1) return <path key={i} d={full} fill={INK} stroke={INK} strokeWidth={18} strokeLinejoin="round" />;
    return <g key={i}>
      {pass === 2 ? <><path d={full} fill={`url(#${id}l)`} /><g clipPath={`url(#${id}c)`}><path d={fore ? `M ${root[0] - 62} ${root[1] + 20} Q ${top[0] - 52} ${top[1] - 20} ${top[0] - 44} ${top[1] + 30}` : `M ${root[0] - 84} ${root[1] - 30} Q ${root[0] - 104} ${root[1] + 50} ${top[0] - 60} ${top[1] + 20}`} stroke="#2c1e14" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.55} /></g></> : <Limb p={[root, top, j, fet]} w={W} fill={up} />}
      <Limb p={[lerpP(j, fet, 0.04), fet]} w={[17, 14]} fill={col} ink={0} />
      <g transform={`translate(${toe[0]} ${toe[1]}) rotate(${f.pitch})`} strokeLinejoin="round"><path d="M 34 -50 L 0 -46 L -34 0 L 26 0 Z" fill={col} stroke={INK} strokeWidth={7} /><path d="M -10 -26 L 28 -24 L 26 0 L -34 0 Z" fill="#1c1714" stroke={INK} strokeWidth={6} /><path d="M 30 -34 l 16 12 l -12 6 Z" fill="#1c1714" stroke={INK} strokeWidth={5} /></g>
    </g>;
  };
  const nod = (run ? 16 * Math.sin(w - 2.2) : -12 * pr(1, 3) + 6), N = rot(-232, -512), hx = -500 - (run ? 46 : 0) + head * 30, hy = lerp(-560, -760, cl(head)) + (head < 0 ? -head * 470 : 0) + nod + dy * 0.6 + (run ? 40 : 0);
  const neckUp: P[] = [rot(-150, -612), [lerp(-300, hx + 60, 0.35), hy - 14 + (N[1] - hy) * 0.25 - 40], [hx + 46, hy - 62]], neckLo: P[] = [[hx + 40, hy + 48], [lerp(-300, hx + 40, 0.45), lerp(N[1] + 90, hy + 60, 0.45)], rot(-292, -398)];
  const mane = tufts([[hx + 34, hy + 44], ...neckLo.slice(1), rot(-250, -352)].reverse().reverse() as P[], 34, 20, 26, 9 + seed, 0, false);
  const B = (a: number, b: number) => rot(a, b).join(" ");
  const body = `M ${B(-262, -560)} C ${B(-190, -640)} ${B(-120, -622)} ${B(-10, -596)} C ${B(110, -584)} ${B(200, -628)} ${B(300, -596)} C ${B(376, -566)} ${B(372, -480)} ${B(350, -400)} C ${B(320, -350)} ${B(260, -352)} ${B(190, -372)} C ${B(90, -330)} ${B(-60, -312)} ${B(-190, -334)} C ${B(-290, -350)} ${B(-330, -440)} ${B(-262, -560)} Z`;
  const ear = (rn(Math.floor(t / 23), seed + 5) > 0.7 ? Math.sin((t % 23) / 23 * Math.PI) * 26 : 0), tail = Math.sin(cl((t % 71) / 14) * Math.PI) * 22 + (run ? -40 : 0);
  const ant = (k: number) => <g fill="none" strokeLinecap="round" strokeLinejoin="round">{[[INK, 32], [k ? "#a08462" : "#c7ab84", 17]].map(([c, q], i) => <path key={i} d="M 0 0 C 60 -60 120 -110 118 -210 C 116 -290 60 -340 -20 -372 M 118 -214 l 62 -28 M 108 -284 l 44 -44 M 52 -338 l 20 -56 M -8 -4 C -40 -50 -84 -66 -128 -62 M -78 -60 l -26 -36 M 46 -50 C 10 -96 -30 -118 -70 -150 M -20 -112 l 2 -44" stroke={c as string} strokeWidth={(q as number)} />)}</g>;
  const hr = (run ? -16 : -4) + look * -14 + (head < 0 ? 28 : 0);
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={20} cy={16} rx={390} ry={26} fill="#4d6479" opacity={0.3 - (run ? 0.1 : 0)} />
    {leg(2, true)}{leg(3, true)}
    <g transform={`translate(${hx + 44} ${hy - 58}) rotate(${hr - 8}) scale(${antl * 0.8}) translate(16 4)`}>{ant(1)}</g>
    <defs><linearGradient id={id + "l"} gradientUnits="userSpaceOnUse" x1="0" y1={-620} x2="0" y2={-60}><stop offset="0" stopColor={pal[0]} /><stop offset="0.34" stopColor={pal[1]} /><stop offset="0.6" stopColor={pal[1]} /><stop offset="0.85" stopColor={pal[3]} /></linearGradient><linearGradient id={id + "b"} gradientUnits="userSpaceOnUse" x1="0" y1={-620} x2="0" y2={-330}><stop offset="0" stopColor={pal[0]} /><stop offset="0.62" stopColor={pal[1]} /><stop offset="1" stopColor={pal[2]} /></linearGradient><clipPath id={id + "c"}><path d={body} /></clipPath></defs>
    <g transform={`translate(${rot(346, -548).join(" ")}) rotate(${tail})`}><path d="M -10 -14 Q 44 0 40 66 Q 14 62 -14 30 Z" fill={pal[2]} stroke={INK} strokeWidth={9} strokeLinejoin="round" /></g>
    {leg(0, false, 1)}{leg(1, false, 1)}
    <path d={body} fill={`url(#${id}b)`} stroke={INK} strokeWidth={11} strokeLinejoin="round" />
    <g clipPath={`url(#${id}c)`}><path d={`M ${B(330, -620)} Q ${B(286, -500)} ${B(352, -380)} L ${B(420, -380)} L ${B(420, -620)} Z`} fill={pal[2]} opacity={0.85} />
      <path d={Array.from({ length: 90 }, (_, i) => { const [a, b] = rot(-280 + rn(i, 1) * 600, -610 + rn(i, 2) * 250); return `M ${a} ${b} q 14 4 ${22 + rn(i, 3) * 20} ${8 + rn(i, 4) * 10}`; }).join(" ")} stroke="#3a2a1e" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.33} /></g>
    {/* шея с белой гривой */}
    <path d={`M ${neckUp[0].join(" ")} Q ${neckUp[1].join(" ")} ${neckUp[2].join(" ")} L ${hx + 34} ${hy + 44} ${mane} Q ${B(-190, -450)} ${neckUp[0].join(" ")} Z`} fill={pal[2]} />
    <path d={`M ${neckUp[0].join(" ")} Q ${neckUp[1].join(" ")} ${neckUp[2].join(" ")}`} stroke={INK} strokeWidth={11} fill="none" strokeLinecap="round" />
    <path d={`M ${hx + 34} ${hy + 44} ${mane}`} stroke={INK} strokeWidth={11} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    <path d={`M ${neckUp[0].join(" ")} Q ${neckUp[1].join(" ")} ${neckUp[2].join(" ")} L ${hx + 40} ${hy - 20} Q ${lerp(-300, hx + 60, 0.35) + 20} ${neckUp[1][1] + 66} ${B(-120, -500)} Z`} fill={pal[0]} opacity={0.9} />
    {leg(0, false, 2)}{leg(1, false, 2)}
    <g transform={`translate(${hx} ${hy}) rotate(${hr})`} strokeLinejoin="round">
      <g transform={`translate(66 -44) rotate(${28 + ear})`}><path d="M 0 0 Q 30 -30 78 -18 Q 54 20 6 22 Z" fill={pal[0]} stroke={INK} strokeWidth={9} /></g>
      <path d="M 74 -52 C 30 -84 -30 -66 -76 -28 C -120 -2 -168 4 -176 34 C -178 62 -150 74 -112 68 C -60 72 -20 74 24 62 C 70 50 98 -10 74 -52 Z" fill={pal[1]} stroke={INK} strokeWidth={10} />
      <path d="M -120 6 C -160 10 -172 30 -170 44 C -166 62 -140 68 -110 62 C -96 40 -100 20 -120 6 Z" fill={pal[2]} /><path d="M -160 20 q -10 6 -4 14" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" /><path d="M -166 50 Q -136 56 -108 50" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      <ellipse cx={-18} cy={-18} rx={17} ry={16 * (1 - Math.max(0, 1 - Math.abs((t + seed * 31) % 97 - 40) / 3))} fill="#17100c" /><circle cx={-23} cy={-24} r={5} fill="#fff" />
      <g transform={`translate(44 -58) scale(${antl * 0.86})`}>{ant(0)}</g>
    </g>
    {/* копыта тонут в снегу */}
    {ft.map((q, i) => q.down ? <path key={i} d={`M ${q.x - 62} 22 Q ${q.x - 46} -2 ${q.x - 16} 4 Q ${q.x} -8 ${q.x + 18} 4 Q ${q.x + 48} 0 ${q.x + 60} 22 Z`} fill="#e9eff4" stroke="#a5b8c8" strokeWidth={3} /> : null)}
  </g>;
};
const lerpP = (a: P, b: P, t: number): P => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
// где тело в кадре t и следы, оставленные копытами
export const deerX = (t: number, x0: number, s: number, G: Gait = WALK) => x0 - t / G.T * G.D * s;
export const Tracks: React.FC<{ x0: number; y: number; s: number; t: number; g?: Gait; seed?: number }> = ({ x0, y, s, t, g: G = WALK, seed = 1 }) => {
  const o: React.ReactNode[] = [];
  for (const i of [0, 1, 2, 3]) for (let k = 99; k < 102 + t / G.T; k++) {
    const t0 = (k - 100 + G.ph[i]) * G.T, t1 = t0 + G.duty * G.T; if (t < t0 || t0 < -G.T) continue;
    const f = hoof(t0 + 0.001, i, G, seed), X = deerX(t0, x0, s, G) + f.x * s;
    if (t > t1) o.push(<g key={`${i}${k}`} transform={`translate(${X} ${y + (i > 1 ? -4 : 8) * s}) scale(${s})`}><ellipse cx={2} cy={6} rx={42} ry={13} fill="#7f97ad" /><ellipse cx={6} cy={11} rx={36} ry={7} fill="#c6d3de" /></g>);
    o.push(<Kick key={`k${i}${k}`} x={X} y={y} t={t - t1} dx={0.8} s={s * (G.lift > 120 ? 2 : 1)} seed={i * 7 + k} />);
  }
  return <>{o}</>;
};
