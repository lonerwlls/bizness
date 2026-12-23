// Викунья: тонкие ноги, длинная шея, белая грудь. Шаг и галоп, копыта стоят на земле. Смотрит влево.
import React from "react";
import { INK, P, cl, ik, lerp, Limb, rn, shape, ss, Kick } from "../fell/rig";
import { Gait, HX, hoof } from "../fell/deer";
import { tufts } from "../kepka/fur";
import { wander } from "../kepka/guy";
import { DUST } from "./puma";
export const VW: Gait = { T: 34, D: 330, duty: 0.64, ph: [0, 0.25, 0.5, 0.75], lift: 70 };
export const VR: Gait = { T: 15, D: 960, duty: 0.27, ph: [0, 0.42, 0.13, 0.56], lift: 180 };
export const VST: Gait = { T: 1e5, D: 0, duty: 2, ph: [0, 0, 0, 0], lift: 60 };
const C = { a: "#cf9351", b: "#a96f35", w: "#f6ecd8", d: "#6f4522", far: "#ad7739" };
// head: 1 — насторожена, 0 — спокойно, -1 — щиплет траву; look — поворот морды
export type VicP = { id: string; x: number; y: number; s: number; t: number; f: number; g?: Gait; seed?: number; head?: number; ears?: number; flip?: boolean; call?: number; stag?: boolean };
export const Vicuna: React.FC<VicP> = ({ id, x, y, s, t, f, g: G = VW, seed = 1, head = 0.6, ears = 0, flip, call = 0, stag }) => {
  const run = G.lift > 120, mv = G.D > 0, ft = [0, 1, 2, 3].map((i) => { const h = hoof(t, i, G, seed); return mv ? h : { ...h, x: HX[i] + [26, -20, -34, 30][i], pitch: 0 }; }), w = t / G.T * Math.PI * 2;
  const pr = (a: number, b: number) => mv ? [ft[a], ft[b]].reduce((m, q) => Math.max(m, q.down ? Math.sin(q.u / G.duty * Math.PI) : 0), 0) : 1, hang = run ? -40 * Math.max(0, Math.sin(w - 4.4)) : 0;
  const sh = (run ? 26 * Math.sin(w - 3.2) : 10 - pr(1, 3) * 16) + hang, hp = (run ? -28 * Math.sin(w - 3) : 9 - pr(0, 2) * 15) + hang, tl = Math.atan2(hp - sh, 470), dy = (sh + hp) / 2;
  const rot = (px: number, py: number): P => [px * Math.cos(tl) - (py + 470) * Math.sin(tl), -470 + px * Math.sin(tl) + (py + 470) * Math.cos(tl) + dy], B = (a: number, b: number) => rot(a, b).join(" ");
  const leg = (i: number, far: boolean, pass = 0) => { const q = ft[i], fore = i % 2 === 1, a = q.pitch / 57.3, toe: P = [q.x, q.y + 4], fet: P = [toe[0] + 12 * Math.cos(a) + 40 * Math.sin(a), toe[1] + 12 * Math.sin(a) - 40 * Math.cos(a)], sw = (q.x - HX[i]) * 0.2, top = rot(HX[i] + (fore ? -4 : -12) + sw, -372), j = fore ? ik(top, fet, 184, 162, 1) : ik(top, fet, 184, 196, -1), root = rot(HX[i] + (fore ? 8 : 24) + sw * 0.3, -450);
    const pts = [root, top, j, fet], W = fore ? [64, 36, 17, 12] : [88, 52, 20, 13], full = shape(pts, W); if (pass === 1) return <path key={i} d={full} fill={INK} stroke={INK} strokeWidth={17} strokeLinejoin="round" />;
    return <g key={i}>{pass === 2 ? <path d={full} fill={`url(#${id}vl)`} /> : <Limb p={pts} w={W} fill={C.far} />}<g transform={`translate(${toe[0]} ${toe[1]}) rotate(${q.pitch})`} strokeLinejoin="round"><path d="M 24 -40 L -4 -38 L -28 0 L 20 0 Z" fill="#241a14" stroke={INK} strokeWidth={7} /></g></g>; };
  const br = wander(f, seed, 26) * 3, nod = mv ? (run ? 20 * Math.sin(w - 2.2) : -14 * pr(1, 3) + 7) : br, S = rot(-236, -520);
  const hx = head < 0 ? lerp(-330, -470, -head) : run ? -500 : lerp(-380, -300, cl(head)), hy = (head < 0 ? lerp(-800, -108, -head) : run ? -800 : lerp(-800, -960, cl(head))) + nod + dy * 0.6;
  const gz = ss((-head + 0.1) / 0.8), M: P = [lerp(lerp(S[0], hx, 0.55) + (run ? 0 : 46), lerp(S[0], hx, 0.5) - 60, gz), lerp(S[1], hy, lerp(0.48, 0.4, gz))], nk: P[] = [rot(-190, -490), [lerp(S[0], M[0], 0.4), lerp(S[1], M[1], 0.4)], M, [lerp(M[0], hx, 0.55), lerp(M[1], hy, 0.55)], [hx + 6, hy]], nW = [96, 66, 47, 40, 38], neck = shape(nk, nW);
  const body = `M ${B(-250, -520)} C ${B(-226, -596)} ${B(-160, -600)} ${B(-60, -578)} C ${B(60, -566)} ${B(160, -606)} ${B(264, -582)} C ${B(346, -556)} ${B(344, -470)} ${B(322, -404)} C ${B(290, -366)} ${B(230, -366)} ${B(170, -384)} C ${B(70, -340)} ${B(-60, -326)} ${B(-170, -348)} C ${B(-260, -364)} ${B(-292, -440)} ${B(-250, -520)} Z`;
  const bib = tufts([[...rot(-300, -486)], rot(-316, -396), rot(-276, -306), rot(-206, -270), rot(-150, -318), rot(-124, -390)] as P[], 26, 30, 26, 7 + seed, 0, true), blink = Math.max(0, 1 - Math.abs((f + seed * 41) % 107 - 50) / 3), tw = rn(Math.floor(f / 27), seed + 5) > 0.7 ? Math.sin((f % 27) / 27 * Math.PI) * 24 : 0, tail = run ? -58 : rn(Math.floor(f / 41), seed) > 0.6 ? Math.sin((f % 41) / 41 * Math.PI) * -30 : 0;
  const hr = (head < 0 ? head * 64 + wander(f, seed + 2, 11) * 6 * gz : 0) + (run ? -8 : 0) + call * 16;
  const ear = (k: number) => <g transform={`translate(${k ? 58 : 34} ${k ? -40 : -46}) rotate(${lerp(k ? 14 : -2, 70, Math.max(ears, run ? 0.75 : 0)) + (k ? 0 : tw)})`}><path d="M -17 8 Q -30 -56 4 -104 Q 26 -50 18 8 Z" fill={k ? C.far : C.a} stroke={INK} strokeWidth={9} strokeLinejoin="round" />{!k && <path d="M -7 0 Q -14 -46 4 -76 Q 14 -42 9 0 Z" fill={C.w} />}</g>;
  return <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <defs><linearGradient id={id + "vb"} gradientUnits="userSpaceOnUse" x1="0" y1={-600} x2="0" y2={-340}><stop offset="0" stopColor={C.b} /><stop offset="0.3" stopColor={C.a} /><stop offset="0.7" stopColor={C.a} /><stop offset="1" stopColor={C.w} /></linearGradient><linearGradient id={id + "vl"} gradientUnits="userSpaceOnUse" x1="0" y1={-520} x2="0" y2={-40}><stop offset="0" stopColor={C.a} /><stop offset="0.6" stopColor={C.a} /><stop offset="1" stopColor={C.w} /></linearGradient><clipPath id={id + "vc"}><path d={body} /></clipPath><clipPath id={id + "vn"}><path d={neck} /></clipPath></defs>
    <ellipse cx={10} cy={14} rx={340} ry={22} fill="#3a2c14" opacity={run ? 0.2 : 0.3} />
    {leg(2, true)}{leg(3, true)}
    <g transform={`translate(${B(318, -548)}) rotate(${tail})`}><path d="M -14 -20 Q 40 -4 44 62 Q 40 104 24 122 Q 2 84 -14 34 Z" fill={C.a} stroke={INK} strokeWidth={9} strokeLinejoin="round" /><path d="M 40 60 Q 38 100 24 118 Q 12 96 6 78 Z" fill={C.w} /></g>
    {leg(0, false, 1)}{leg(1, false, 1)}
    <g transform={`translate(${hx} ${hy}) rotate(${hr})`}>{ear(1)}</g>
    <path d={neck} fill={INK} stroke={INK} strokeWidth={20} strokeLinejoin="round" />
    <path d={body} fill={`url(#${id}vb)`} stroke={INK} strokeWidth={11} strokeLinejoin="round" /><path d={neck} fill={C.a} />
    <g clipPath={`url(#${id}vn)`}><path d={`M ${nk[1][0] - 70} ${nk[1][1] + 30} L ${nk[2][0] - 46} ${nk[2][1]} L ${nk[3][0] - 40} ${nk[3][1]} L ${hx - 34} ${hy + 40}`} stroke={C.w} strokeWidth={34} fill="none" strokeLinejoin="round" /><path d={Array.from({ length: 40 }, (_, i) => { const u = rn(i, 5) * 3.6, k = Math.min(3, Math.floor(u)), v = u - k, a = lerp(nk[k][0], nk[k + 1][0], v) + rn(i, 6) * 70 - 24, b = lerp(nk[k][1], nk[k + 1][1], v); return `M ${a} ${b} q 8 12 ${10 + rn(i, 7) * 8} ${22}`; }).join(" ")} stroke={C.d} strokeWidth={4.5} opacity={0.35} fill="none" strokeLinecap="round" /></g>
    <g clipPath={`url(#${id}vc)`}><path d={Array.from({ length: 80 }, (_, i) => { const [a, b] = rot(-240 + rn(i, 1) * 560, -590 + rn(i, 2) * 220); return `M ${a} ${b} q 12 5 ${20 + rn(i, 3) * 16} ${10 + rn(i, 4) * 10}`; }).join(" ")} stroke={C.d} strokeWidth={4.5} strokeLinecap="round" fill="none" opacity={0.32} /></g>
    {leg(0, false, 2)}{leg(1, false, 2)}
    <path d={bib + ` Q ${B(-196, -470)} ${B(-300, -486)} Z`} fill={C.w} stroke="#a98a62" strokeWidth={5} strokeLinejoin="round" />
    <g transform={`translate(${hx} ${hy}) rotate(${hr})`} strokeLinejoin="round">{ear(0)}
      {call > 0.05 && <path d={`M -112 26 Q -96 ${38 + call * 34} -50 ${44 + call * 14} L -30 30 Z`} fill="#5a2420" stroke={INK} strokeWidth={8} />}
      <path d="M 66 -34 C 40 -62 -8 -58 -42 -34 C -74 -18 -118 -14 -130 6 C -134 26 -114 36 -88 36 C -50 46 -4 52 34 42 C 70 30 86 -8 66 -34 Z" fill={C.a} stroke={INK} strokeWidth={10} /><path d="M -82 -18 C -116 -12 -128 0 -126 14 C -122 32 -100 32 -78 32 C -68 14 -70 -4 -82 -18 Z" fill={C.w} /><path d="M -122 0 q -5 6 0 11" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />{call < 0.05 && <path d="M -120 22 Q -98 26 -80 20" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />}
      <ellipse cx={-14} cy={-14} rx={17} ry={18 * (1 - blink)} fill="#150e0a" /><circle cx={-20} cy={-21} r={5.5 * (1 - blink)} fill="#fff" /><path d="M -34 -30 Q -14 -44 8 -30 M 2 -30 l 9 -9 M -8 -35 l 5 -11" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      {stag && <path d="M -10 -58 Q 10 -86 30 -64 Q 44 -84 56 -46" fill={C.b} stroke={INK} strokeWidth={8} />}</g>
  </g>;
};
export const VKicks: React.FC<{ x0: number; y: number; s: number; t: number; seed?: number; g?: Gait }> = ({ x0, y, s, t, seed = 1, g: G = VR }) => { const o: React.ReactNode[] = []; for (const i of [0, 1, 2, 3]) for (let k = Math.max(100, Math.floor(100 + t / G.T) - 2); k < 102 + t / G.T; k++) { const t0 = (k - 100 + G.ph[i]) * G.T, t1 = t0 + G.duty * G.T; if (t >= t1) o.push(<Kick key={`${i}${k}`} x={x0 - t0 / G.T * G.D * s + hoof(t0 + 0.001, i, G, seed).x * s} y={y} t={t - t1} dx={0.9} s={s * 1.9} seed={i * 7 + k} c={DUST} />); } return <>{o}</>; };
