// Волк: шаг, рысь, галоп; назад пятится той же походкой (t убывает). Земля y = 0, смотрит влево. Лапы стоят на месте, тело едет над ними.
import React from "react";
import { INK, P, cl, ik, lerp, Limb, rn, shape, ss, Kick } from "./rig";
import { tufts } from "../kepka/fur";
import { wander } from "../kepka/guy";
export type WG = { T: number; D: number; duty: number; ph: number[]; lift: number; k: number }; // зад-лев, перед-лев, зад-прав, перед-прав; k — размах спины
export const WW: WG = { T: 36, D: 400, duty: 0.63, ph: [0, 0.25, 0.5, 0.75], lift: 62, k: 0.5 };
export const TROT: WG = { T: 19, D: 560, duty: 0.42, ph: [0, 0.5, 0.5, 0], lift: 96, k: 0.8 };
export const LOPE: WG = { T: 15, D: 860, duty: 0.28, ph: [0, 0.44, 0.12, 0.56], lift: 150, k: 2 };
export const WST: WG = { T: 1e5, D: 0, duty: 2, ph: [0, 0, 0, 0], lift: 60, k: 0 };
const HX = [206, -186, 206, -186], OFF = [24, -26, -46, 34];
const paw = (t: number, i: number, G: WG, sd: number) => {
  const c = t / G.T + 100 - G.ph[i], k = Math.floor(c), u = c - k, st = G.D * G.duty, run = G.k > 1, off = G.D ? 0 : OFF[i], j = (n: number) => G.D ? (rn(n * 4 + i, sd) - 0.5) * (run ? 40 : 20) : 0;
  if (u < G.duty) { const q = u / G.duty; return { x: HX[i] - st / 2 + q * st + j(k) + off, y: 0, a: q > 0.8 && G.D ? -(q - 0.8) * 120 : 0, u, k, down: true }; }
  const q = (u - G.duty) / (1 - G.duty);
  return { x: HX[i] + lerp(st / 2 + j(k), -st / 2 + j(k + 1), ss(q)), y: -G.lift * Math.sin(Math.pow(q, 0.8) * Math.PI) * (i % 2 ? 1 : 0.8), a: -Math.sin(Math.pow(q, 0.7) * Math.PI) * 62 + (q > 0.85 ? (q - 0.85) * 60 : 0) - (q < 0.15 ? 24 * (1 - q / 0.15) : 0), u, k, down: false };
};
export const WPAL: [string, string, string, string][] = [["#6f7072", "#54555a", "#c9c5bb", "#3b3b40"], ["#8a8278", "#6d655d", "#d8d1c3", "#4c4640"], ["#5a5a5e", "#434348", "#b3b0a9", "#2f2f34"], ["#9a9389", "#7b746b", "#e2dccf", "#59524b"]];
export type WolfP = { id: string; x: number; y: number; s: number; t: number; f: number; g?: WG; seed?: number; head?: number; snarl?: number; ears?: number; tail?: number; look?: number; crouch?: number; pal?: [string, string, string, string]; flip?: boolean; sh?: number };
// head: 1 — высоко, 0 — на уровне спины, -1 — нос у земли; ears 0..1 — прижаты; tail -1 — поджат, 0 — висит, 1 — поднят
export const Wolf: React.FC<WolfP> = ({ id, x, y, s, t, f, g: G = WW, seed = 1, head = 0.15, snarl = 0, ears = 0, tail = 0, look = 0, crouch = 0, pal = WPAL[0], flip, sh: shO = 1 }) => {
  const run = G.k > 1, ft = [0, 1, 2, 3].map((i) => paw(t, i, G, seed)), w = t / G.T * Math.PI * 2, mv = G.D > 0;
  const pr = (a: number, b: number) => mv ? [ft[a], ft[b]].reduce((m, q) => Math.max(m, q.down ? Math.sin(q.u / G.duty * Math.PI) : 0), 0) : 1;
  const hang = run ? -26 * Math.max(0, Math.sin(w - 4.4)) : 0, br = wander(f, seed + 3, 24) * 3;
  const sh = (run ? 24 * Math.sin(w - 3.2) : 12 - pr(1, 3) * 16) + hang + crouch * 70, hp = (run ? -26 * Math.sin(w - 3) : 10 - pr(0, 2) * 14) + hang + crouch * 34;
  const tl = Math.atan2(hp - sh, 390), dy = (sh + hp) / 2, rot = (px: number, py: number): P => [px * Math.cos(tl) - (py + 370) * Math.sin(tl), -370 + px * Math.sin(tl) + (py + 370) * Math.cos(tl) + dy];
  const curl = run ? Math.sin(w - 1.4) * 26 : 0; // спина сгибается в прыжке
  const leg = (i: number, far: boolean, pass = 0) => { const q = ft[i], fore = i % 2 === 1, a = q.a / 57.3, sw = (q.x - HX[i]) * 0.22, toe: P = [q.x, q.y + 6];
    const pst: P = [toe[0] + 16 * Math.cos(a) + 34 * Math.sin(a), toe[1] + 12 * Math.sin(a) - 34 * Math.cos(a)];
    let pts: P[], W: number[];
    if (fore) { const top = rot(HX[i] - 6 + sw, -290), e = ik(top, pst, 140, 150, 1), root = rot(HX[i] + 6 + sw * 0.3, -370); pts = [root, top, e, pst]; W = [70, 42, 25, 19]; }
    else { const root = rot(HX[i] + 8 + sw * 0.3, -390), top = rot(HX[i] - 6 + sw * 0.8, -320), hk: P = [pst[0] + 40 * Math.cos(a) + 78 * Math.sin(a), pst[1] - 82 * Math.cos(a) + 40 * Math.sin(a)], kn = ik(top, hk, 118, 124, 1); pts = [root, top, kn, hk, pst]; W = [84, 60, 38, 19, 18]; }
    const full = shape(pts, W), col = far ? pal[3] : pal[1];
    if (pass === 1) return <path key={i} d={full} fill={INK} stroke={INK} strokeWidth={17} strokeLinejoin="round" />;
    const [h, l] = [pts[pts.length - 2], pts[pts.length - 1]];
    return <g key={i}>{pass === 2 ? <path d={full} fill={`url(#${id}l)`} /> : <Limb p={pts} w={W} fill={col} />}
      {!far && <Limb p={[h, l]} w={[16, 15]} fill={pal[0]} ink={0} />}
      <g transform={`translate(${toe[0]} ${toe[1]}) rotate(${q.a})`} strokeLinejoin="round"><path d="M 30 -40 L 34 -12 Q 34 2 20 2 L -36 2 Q -52 0 -46 -18 Q -34 -36 -6 -40 Z" fill={far ? pal[3] : pal[0]} stroke={INK} strokeWidth={8} /><path d="M -34 -14 l -4 14 M -16 -18 l -3 18" stroke={INK} strokeWidth={5} strokeLinecap="round" /></g></g>; };
  const nod = mv ? (run ? 14 * Math.sin(w - 2.2) : -9 * pr(1, 3) + 5) : br, hx = -372 + (head < 0 ? -head * 6 : -head * -30) - (run ? 26 : 0) - look * -6, hy = (head > 0 ? lerp(-420, -590, cl(head)) : lerp(-420, -96, cl(-head))) + nod + dy * 0.8;
  const top = [rot(-150, -520), rot(-40, -500 - curl), rot(90, -494 - curl), rot(200, -500), rot(268, -462)], bot = [rot(286, -380), rot(210, -330), rot(120, -318 + curl * 0.6), rot(0, -292 + curl * 0.4), rot(-130, -262), rot(-226, -300)];
  const body = tufts([rot(-236, -430), ...top, ...bot], 40, 17, 14, 5 + seed, 0, true) + " Z";
  const nk = tufts([rot(-60, -520), [lerp(-120, hx, 0.45), lerp(rot(-120, -530)[1], hy - 62, 0.5) - 26], [hx + 44, hy - 70], [hx - 4, hy + 40], [lerp(hx, -200, 0.5), lerp(hy + 60, -290, 0.6) + 24], rot(-160, -262)], 34, 24, 18, 11 + seed, 0, true);
  const wag = wander(f, seed + 9, 19) * 6 + (mv ? Math.sin(w) * 5 : 0), tb = rot(276, -452), ta = tail > 0 ? lerp(-4, -62, tail) : lerp(-4, 46, -tail);
  const pt = head < 0 ? -head * 30 : 0, blink = Math.max(0, 1 - Math.abs((f + seed * 37) % 103 - 50) / 3), sn = snarl * (1 + wander(f, seed, 2.6) * 0.14);
  const ear = (k: number) => <g transform={`translate(${k ? 60 : 34} ${k ? -54 : -58}) rotate(${lerp(k ? 6 : -4, 74, ears)}) scale(1 ${1 - ears * 0.12})`}><path d="M -30 14 Q -26 -50 2 -88 Q 34 -44 34 16 Z" fill={k ? pal[3] : pal[1]} stroke={INK} strokeWidth={9} strokeLinejoin="round" />{!k && <path d="M -12 8 Q -10 -34 3 -58 Q 18 -30 17 8 Z" fill="#2b2527" opacity={0.75} />}</g>;
  return <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <defs><linearGradient id={id + "b"} gradientUnits="userSpaceOnUse" x1="0" y1={-520} x2="0" y2={-270}><stop offset="0" stopColor={pal[3]} /><stop offset="0.3" stopColor={pal[1]} /><stop offset="0.68" stopColor={pal[0]} /><stop offset="1" stopColor={pal[2]} /></linearGradient><linearGradient id={id + "l"} gradientUnits="userSpaceOnUse" x1="0" y1={-440} x2="0" y2={-60}><stop offset="0" stopColor={pal[1]} /><stop offset="0.6" stopColor={pal[0]} /><stop offset="1" stopColor={pal[0]} /></linearGradient><clipPath id={id + "c"}><path d={body} /></clipPath><clipPath id={id + "n"}><path d={nk} /></clipPath></defs>
    <ellipse cx={0} cy={10} rx={330} ry={20} fill="#2c4058" opacity={0.32 * shO} />
    {leg(2, true)}{leg(3, true)}
    <g transform={`translate(${tb[0]} ${tb[1]}) rotate(${ta + wag * 0.5})`}><path d={tufts([[-20, -22], [50, 0], [84, 80], [86, 170], [60, 250], [30, 180], [14, 90], [-24, 40]], 30, 15, 14, 21, 0, true) + " Z"} fill={pal[1]} stroke={INK} strokeWidth={10} strokeLinejoin="round" /><path d="M 60 236 Q 40 200 46 160 Q 66 180 78 164 Q 84 210 60 236 Z" fill={pal[3]} /></g>
    {leg(0, false, 1)}{leg(1, false, 1)}
    <path d={body} fill={`url(#${id}b)`} stroke={INK} strokeWidth={11} strokeLinejoin="round" />
    <g clipPath={`url(#${id}c)`} strokeLinecap="round" fill="none">{[pal[3], pal[2]].map((c, m) => <path key={m} d={Array.from({ length: 60 }, (_, i) => { const [a, b] = rot(-230 + rn(i, m + 1) * 510, -510 + rn(i, m + 4) * 230); return `M ${a} ${b} q 14 4 ${20 + rn(i, 3) * 18} ${8 + rn(i, 6) * 10}`; }).join(" ")} stroke={c} strokeWidth={5} opacity={0.42} />)}</g>
    {leg(0, false, 2)}{leg(1, false, 2)}
    <g transform={`translate(${hx} ${hy}) rotate(${-pt * 0.9 + look * -6 + sn * 5}) `}>{ear(1)}</g>
    <path d={nk + " Z"} fill={pal[1]} /><path d={nk} fill="none" stroke={INK} strokeWidth={11} strokeLinejoin="round" strokeLinecap="round" />
    <g clipPath={`url(#${id}n)`} strokeLinecap="round" fill="none"><path d={`M ${hx - 10} ${hy + 30} Q ${lerp(hx, -200, 0.5)} ${lerp(hy + 50, -290, 0.6)} ${rot(-150, -270).join(" ")}`} stroke={pal[2]} strokeWidth={64} opacity={0.75} />{[pal[3], pal[2]].map((c, m) => <path key={m} d={Array.from({ length: 46 }, (_, i) => { const q = rn(i, m + 21), a = lerp(hx + 20, -70, q), b = lerp(hy, rot(-90, -420)[1], q) + (rn(i, m + 24) - 0.5) * 200; return `M ${a} ${b} q 12 8 ${20 + rn(i, 8) * 16} ${16 + rn(i, 9) * 12}`; }).join(" ")} stroke={c} strokeWidth={6} opacity={0.45} />)}</g>
    <g transform={`translate(${hx} ${hy}) rotate(${-pt * 0.9 + look * -6 + sn * 5})`} strokeLinejoin="round">
      {ear(0)}
      {/* нижняя челюсть */}
      <g transform={`rotate(${-sn * 15} 10 30)`}><path d="M 26 26 L -128 34 Q -152 40 -140 54 Q -80 66 -10 66 Q 30 56 26 26 Z" fill={pal[2]} stroke={INK} strokeWidth={9} />{sn > 0.15 && <path d="M -132 36 l 7 -24 l 9 22 M -92 34 l 5 -12 l 7 12 M -74 34 l 5 -11 l 7 10" fill="#fff" stroke={INK} strokeWidth={4} />}</g>
      {sn > 0.1 && <path d="M 16 20 L -124 22 L -122 40 L 10 40 Z" fill="#5a1f22" opacity={cl(sn * 2)} />}
      <path d={`M 78 -46 C 50 -86 -10 -84 -48 -44 C -80 -32 -130 ${-26 - sn * 6} -158 -16 C -174 -8 -172 12 -154 18 L -60 ${26 - sn * 8} Q -20 34 10 40 Q 58 52 84 34 Q 100 -6 78 -46 Z`} fill={pal[1]} stroke={INK} strokeWidth={10} />
      <path d={`M -60 ${22 - sn * 8} Q -110 ${20 - sn * 6} -150 14 Q -140 -2 -100 -2 Q -40 -4 -6 14 Q 30 30 60 34 Q 30 46 6 36 Q -26 28 -60 ${22 - sn * 8} Z`} fill={pal[2]} />
      {sn > 0.15 && <path d={`M -146 16 l 5 26 l 11 -24 M -112 18 l 5 12 l 7 -11 M -92 20 l 5 11 l 6 -10 M -72 21 l 5 10 l 6 -10`} fill="#fff" stroke={INK} strokeWidth={4} />}
      <path d="M -174 -4 Q -172 -22 -150 -20 Q -136 -14 -142 0 Q -158 10 -174 -4 Z" fill="#17130f" stroke={INK} strokeWidth={5} />
      {sn > 0.05 && <path d="M -118 -22 q 8 8 6 18 M -100 -26 q 8 8 7 20 M -82 -30 q 8 9 7 20" stroke={INK} strokeWidth={5} fill="none" opacity={sn} strokeLinecap="round" />}
      <g transform="translate(-26 -30)"><path d={`M -26 6 Q -6 ${-20 * (1 - blink)} 22 -6 Q 4 ${14 * (1 - blink)} -26 6 Z`} fill="#e0a63a" stroke={INK} strokeWidth={6} /><circle cx={-4 - look * 4} cy={-2} r={7 * (1 - blink)} fill="#140d08" /><path d={`M -32 ${-14 + sn * 8} Q -4 -30 28 ${-22 - sn * 4}`} stroke={INK} strokeWidth={9 + sn * 4} fill="none" strokeLinecap="round" /></g>
    </g>
    {ft.map((q, i) => q.down && shO > 0 ? <path key={i} d={`M ${q.x - 60} 20 Q ${q.x - 46} -6 ${q.x - 16} 0 Q ${q.x} -10 ${q.x + 18} 0 Q ${q.x + 46} -3 ${q.x + 58} 20 Z`} fill="#dfe8f0" opacity={0.95} /> : null)}
  </g>;
};
export const wolfX = (t: number, x0: number, s: number, G: WG = WW) => x0 - t / G.T * G.D * s;
export const WTracks: React.FC<{ x0: number; y: number; s: number; t: number; g?: WG; seed?: number }> = ({ x0, y, s, t, g: G = WW, seed = 1 }) => { const o: React.ReactNode[] = []; for (const i of [0, 1, 2, 3]) for (let k = 100; k < 102 + t / G.T; k++) { const t0 = (k - 100 + G.ph[i]) * G.T, t1 = t0 + G.duty * G.T; if (t < t0) continue; const X = wolfX(t0, x0, s, G) + paw(t0 + 0.001, i, G, seed).x * s; if (t > t1) o.push(<ellipse key={`${i}${k}`} cx={X} cy={y + (i > 1 ? -4 : 7) * s} rx={34 * s} ry={11 * s} fill="#6f89a3" opacity={0.75} />); if (t < t1 + 26) o.push(<Kick key={`k${i}${k}`} x={X} y={y} t={t - t1} dx={0.9} s={s * (G.k > 1 ? 1.9 : 0.8)} seed={i * 7 + k} />); } return <>{o}</>; };
