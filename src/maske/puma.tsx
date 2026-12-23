// Пума: шаг, бег, прыжок (присела → оттолкнулась задними → летит → приняла вес на передние). Земля y = 0, смотрит влево.
import React from "react";
import { INK, P, cl, ik, lerp, Limb, rn, shape, ss, Kick } from "../fell/rig";
import { wander } from "../kepka/guy";
export type PG = { T: number; D: number; duty: number; ph: number[]; lift: number; k: number };
export const PW: PG = { T: 42, D: 430, duty: 0.66, ph: [0, 0.23, 0.5, 0.73], lift: 58, k: 0 };
export const PRUN: PG = { T: 16, D: 980, duty: 0.26, ph: [0, 0.46, 0.1, 0.56], lift: 150, k: 1 };
export const PST: PG = { T: 1e5, D: 0, duty: 2, ph: [0, 0, 0, 0], lift: 0, k: 0 };
const HX = [226, -196, 226, -196], OFF = [30, -30, -52, 40];
type F = { x: number; y: number; a: number; down: boolean; u: number };
const paw = (t: number, i: number, G: PG, sd: number): F => { const c = t / G.T + 100 - G.ph[i], k = Math.floor(c), u = c - k, st = G.D * G.duty, j = (n: number) => G.D ? (rn(n * 4 + i, sd) - 0.5) * 20 : 0, off = G.D ? 0 : OFF[i];
  if (u < G.duty) { const q = u / G.duty; return { x: HX[i] - st / 2 + q * st + j(k) + off, y: 0, a: q > 0.8 && G.D ? -(q - 0.8) * 130 : 0, down: true, u: q }; }
  const q = (u - G.duty) / (1 - G.duty); return { x: HX[i] + lerp(st / 2 + j(k), -st / 2 + j(k + 1), ss(q)), y: -G.lift * Math.sin(Math.pow(q, 0.8) * Math.PI), a: -Math.sin(Math.pow(q, 0.7) * Math.PI) * 56, down: false, u: q }; };
// прыжок: L — длина, H — высота; фазы в кадрах
export const LEAP = { crouch: 16, push: 7, air: 17, land: 14 };
export const leapPos = (t: number, L: number, H: number) => { const { crouch: c, push: p, air: a } = LEAP, u = cl((t - c) / (p + a)); return { x: t < c ? 26 * ss(t / c) : lerp(26, -L, Math.pow(u, 1.12)), h: t < c || u >= 1 ? 0 : H * 4 * u * (1 - u), u }; };
const leapFeet = (t: number, L: number, H: number): { ft: F[]; sh: number; hp: number } => { const { crouch: c, push: p, air: a, land: l } = LEAP, B = leapPos(t, L, H), e1 = c + p, e2 = c + p + a;
  const ft = [0, 1, 2, 3].map((i): F => { const fore = i % 2 === 1, near = i < 2 ? 0 : 30, st = HX[i] + OFF[i] * 0.6;
    if (t < c) return { x: st - B.x, y: 0, a: 0, down: true, u: 0.5 };
    const landX = -L + HX[i] + (fore ? -46 : 10) + near;
    if (fore) { const q = cl((t - c) / (e2 - c)), out: P = [HX[i] - 150 + near, -B.h - 210 + 60 * q]; if (t >= e2 - 1) return { x: landX - B.x, y: 0, a: 0, down: true, u: 0.5 }; const w = ss(q * 3), v = ss((q - 0.72) / 0.28); return { x: lerp(lerp(st - B.x, out[0], w), landX - B.x, v), y: lerp(lerp(0, out[1], w), 0, v), a: lerp(-26 * w, 0, v), down: false, u: q }; }
    if (t < e1) return { x: st - B.x, y: 0, a: -46 * cl((t - c) / p), down: true, u: 0.9 };
    const q = cl((t - e1) / (a + 5)); if (q >= 1) return { x: landX - B.x, y: 0, a: 0, down: true, u: 0.5 };
    const back: P = [HX[i] + 220 - 180 * q, -B.h - 90], w = ss(q * 3.2), v = ss((q - 0.7) / 0.3); return { x: lerp(lerp(st - B.x, back[0], w), landX - B.x, v), y: lerp(lerp(0, back[1], w), 0, v), a: lerp(lerp(-46, -70, w), 0, v), down: false, u: q }; });
  const cr = ss(t / (c * 0.8)) * (1 - ss((t - c) / p)), ld = t > e2 - 2 ? Math.sin(cl((t - e2 + 2) / l) * Math.PI) : 0, up = cl((t - c) / p), dn = ss((t - e1 - a * 0.45) / (a * 0.5));
  const pitch = up * (1 - dn) * 74 - dn * (1 - ss((t - e2) / l)) * 52;
  return { ft, sh: cr * 118 + ld * 84 - B.h - pitch, hp: cr * 64 + ld * 24 - B.h + pitch }; };
export type PumaP = { id: string; x: number; y: number; s: number; t: number; f: number; g?: PG; seed?: number; head?: number; snarl?: number; ears?: number; tail?: number; look?: number; crouch?: number; leap?: [number, number]; slit?: boolean; flip?: boolean; night?: boolean; kit?: boolean };
const C = { a: "#c99a63", b: "#a87643", d: "#7a5230", w: "#f0e0c4", k: "#33241a", far: "#b5854f", belly: "#dcb98a" };
// head: 1 — высоко, 0 — на уровне спины, -1 — нос у земли; crouch 0..1 — крадётся; leap [длина, высота] — t идёт по прыжку
export const Puma: React.FC<PumaP> = ({ id, x, y, s, t, f, g: G = PW, seed = 1, head = 0.1, snarl = 0, ears = 0, tail = 0, look = 0, crouch = 0, leap, slit = true, flip, kit }) => {
  const run = G.k > 0, w = t / G.T * Math.PI * 2, mv = G.D > 0 && !leap, J = leap && leapFeet(t, leap[0], leap[1]), ft = J ? J.ft : [0, 1, 2, 3].map((i) => paw(t, i, G, seed));
  const pr = (a: number, b: number) => mv ? [ft[a], ft[b]].reduce((m, q) => Math.max(m, q.down ? Math.sin(q.u * Math.PI) : 0), 0) : 1, br = wander(f, seed + 3, 26) * 3;
  const sh = J ? J.sh : (run ? 26 * Math.sin(w - 3.2) - 14 : 14 - pr(1, 3) * 20) + crouch * 104, hp = J ? J.hp : (run ? -28 * Math.sin(w - 3) - 14 : 10 - pr(0, 2) * 14) + crouch * 62;
  const tl = Math.atan2(hp - sh, 420), dy = (sh + hp) / 2, rot = (px: number, py: number): P => [px * Math.cos(tl) - (py + 350) * Math.sin(tl), -350 + px * Math.sin(tl) + (py + 350) * Math.cos(tl) + dy], B = (a: number, b: number) => rot(a, b).join(" ");
  const curl = run ? Math.sin(w - 1.4) * 30 : J ? (t < LEAP.crouch ? 20 * ss(t / 12) : -16) : 0;
  // лопатки кошки ходят над спиной
  const blade = mv && !run ? [ft[1], ft[3]].map((q) => q.down ? Math.sin(q.u * Math.PI) * 26 : -6) : [crouch * 34, crouch * 26];
  const leg = (i: number, far: boolean, pass = 0) => { const q = ft[i], fore = i % 2 === 1, a = q.a / 57.3, sw = cl((q.x - HX[i]) * 0.2, -46, 46), toe: P = [q.x, q.y + 4], pst: P = [toe[0] + 14 * Math.cos(a) + 32 * Math.sin(a), toe[1] + 10 * Math.sin(a) - 32 * Math.cos(a)]; let pts: P[], W: number[];
    if (fore) { const top = rot(HX[i] + sw, -280), e = ik(top, pst, 138, 146, 1), root = rot(HX[i] + 16 + sw * 0.4, -350); pts = [root, top, e, pst]; W = [80, 54, 36, 29]; }
    else { const root = rot(HX[i] - 14 + sw * 0.3, -350), top = rot(HX[i] - 10 + sw * 0.8, -290), hk: P = [pst[0] + 42 * Math.cos(a) + 70 * Math.sin(a), pst[1] - 74 * Math.cos(a) + 42 * Math.sin(a)], kn = ik(top, hk, 124, 128, 1); pts = [root, top, kn, hk, pst]; W = [84, 76, 50, 26, 25]; }
    const full = shape(pts, W);
    if (pass === 1) return <g key={i}><path d={full} fill={INK} stroke={INK} strokeWidth={18} strokeLinejoin="round" /><path d={full} fill={C.a} /></g>;
    return <g key={i}>{pass === 2 ? <path d={full} fill={`url(#${id}${fore ? "lf" : "lh"})`} /> : <Limb p={pts} w={W} fill={C.far} />}
      <g transform={`translate(${toe[0]} ${toe[1]}) rotate(${q.a})`} strokeLinejoin="round"><path d="M 38 -44 L 42 -14 Q 42 2 26 2 L -42 2 Q -64 0 -58 -22 Q -44 -44 -8 -46 Z" fill={far ? C.far : C.a} stroke={INK} strokeWidth={9} /><path d="M -42 -18 q -4 8 -3 18 M -22 -22 q -4 10 -2 22" stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none" /></g></g>; };
  const nod = mv ? (run ? 12 * Math.sin(w - 2.2) : -8 * pr(1, 3) + 4) : br, S = rot(-210, -430), hx = S[0] - 172 - (run || J ? 30 : 0), hy = (head > 0 ? lerp(-440, -580, cl(head)) : lerp(-440, -120, cl(-head))) + nod + (S[1] + 430) * (J ? 1 : 0.75);
  const body = `M ${B(-250, -400)} C ${B(-236, -470)} ${B(-190, -486)} ${B(-130, -474)} C ${B(-40, -452 - curl)} ${B(60, -446 - curl)} ${B(150, -478)} C ${B(250, -500)} ${B(322, -450)} ${B(322, -370)} C ${B(320, -300)} ${B(270, -286)} ${B(200, -300)} C ${B(110, -316 + curl * 0.6)} ${B(20, -276 + curl * 0.4)} ${B(-70, -250)} C ${B(-170, -226)} ${B(-250, -270)} ${B(-250, -400)} Z`;
  const neck = `M ${B(-30, -452 - curl * 0.6)} Q ${lerp(S[0], hx, 0.25) + 30} ${lerp(S[1] - 50, hy - 84, 0.3)} ${hx + 30} ${hy - 78} L ${hx + 6} ${hy + 60} Q ${lerp(hx, S[0], 0.6)} ${lerp(hy + 90, S[1] + 150, 0.6)} ${B(-190, -262)} Z`;
  // хвост: длинный, конец догоняет корень
  const tb = rot(296, -432), seg = 16, ta0 = (tail > 0 ? lerp(38, -34, tail) : lerp(38, 74, -tail)) + (run || J ? -34 : 0); let tx = tb[0], ty = tb[1], an = ta0; const tp: P[] = [[tb[0] - 30, tb[1] + 8], [tx, ty]];
  for (let k = 1; k <= seg; k++) { an += (-10 * ss((k - 5) / 4) + 3) * (1 - 0.5 * Math.abs(tail)) + wander(f - k * 1.8, seed + 9, 17) * (2 + k * 0.5) + (mv ? Math.sin(w - k * 0.22) * 1.3 : 0); tx += Math.cos(an / 57.3) * 25.5; ty += Math.sin(an / 57.3) * 25.5; ty = Math.min(ty, -16); tp.push([tx, ty]); }
  const tw = tp.map((_, i) => 27 - i * 0.48), blink = Math.max(0, 1 - Math.abs((f + seed * 37) % 111 - 50) / 3), sn = snarl * (1 + wander(f, seed, 2.6) * 0.12);
  const ear = (k: number) => <g transform={`translate(${k ? 66 : 14} ${k ? -72 : -84}) rotate(${lerp(k ? 20 : -6, k ? 84 : 66, ears)})`}><path d="M -34 18 Q -38 -34 -2 -52 Q 36 -36 34 18 Z" fill={k ? C.d : C.b} stroke={INK} strokeWidth={10} strokeLinejoin="round" />{!k && <path d="M -16 14 Q -18 -16 -1 -28 Q 18 -16 16 14 Z" fill={C.k} opacity={0.75} />}{!k && slit && <path d="M 8 -54 L 1 -14 L 24 -44 Z" fill="#fff" stroke={INK} strokeWidth={0} />}{!k && slit && <path d="M 4 -53 L -1 -10 L 26 -40" stroke={INK} strokeWidth={9} fill={INK} strokeLinejoin="round" />}</g>;
  const shY = J ? 0 : 0;
  return <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <defs><linearGradient id={id + "b"} gradientUnits="userSpaceOnUse" x1="0" y1={-500 + dy} x2="0" y2={-240 + dy}><stop offset="0" stopColor={C.b} /><stop offset="0.45" stopColor={C.a} /><stop offset="0.75" stopColor={C.a} /><stop offset="1" stopColor={C.belly} /></linearGradient>{[["lf", sh], ["lh", hp]].map(([n, d]) => <linearGradient key={n} id={id + n} gradientUnits="userSpaceOnUse" x1="0" y1={-400 + Number(d)} x2="0" y2={-275 + Number(d)}><stop offset="0" stopColor={C.a} stopOpacity={0} /><stop offset="1" stopColor={C.a} /></linearGradient>)}<clipPath id={id + "c"}><path d={body} /></clipPath></defs>
    <ellipse cx={0} cy={12 + shY} rx={340 - (J ? leapPos(t, leap![0], leap![1]).h * 0.3 : 0)} ry={20} fill="#3a2c14" opacity={0.3} />
    <Limb p={tp} w={tw} fill={C.b} /><Limb p={tp.slice(-4)} w={tw.slice(-4)} fill={C.k} ink={0} />
    {leg(2, true)}{leg(3, true)}{leg(0, false, 1)}{leg(1, false, 1)}
    {blade.map((q, i) => { const [a, b] = rot(-168 + i * 30, -452); return <ellipse key={i} cx={a} cy={b - q + 26} rx={62} ry={44} fill={i ? C.b : C.a} stroke={INK} strokeWidth={10} />; }).reverse()}
    <path d={body} fill={`url(#${id}b)`} stroke={INK} strokeWidth={11} strokeLinejoin="round" />
    <g clipPath={`url(#${id}c)`} strokeLinecap="round" fill="none">{kit && Array.from({ length: 26 }, (_, i) => { const [a, b] = rot(-215 + (i % 9) * 62 + rn(i, 71) * 26, -452 + Math.floor(i / 9) * 62 + rn(i, 72) * 24); return <ellipse key={"k" + i} cx={a} cy={b} rx={17 + rn(i, 73) * 9} ry={13 + rn(i, 74) * 6} fill={C.k} opacity={0.72} />; })}{[C.d, C.w].map((c, m) => <path key={m} d={Array.from({ length: 46 }, (_, i) => { const [a, b] = rot(-230 + rn(i, m + 1) * 520, -480 + rn(i, m + 4) * 220); return `M ${a} ${b} q 14 3 ${20 + rn(i, 3) * 16} ${6 + rn(i, 6) * 8}`; }).join(" ")} stroke={c} strokeWidth={4.5} opacity={0.34} />)}</g>
    {blade.map((q, i) => { const [a, b] = rot(-168 + i * 30, -452); return i ? null : <ellipse key={i} cx={a} cy={b - q + 34} rx={54} ry={42} fill={C.a} />; })}
    {leg(0, false, 2)}{leg(1, false, 2)}
    <g transform={`translate(${hx} ${hy}) rotate(${look * -6 + (head < 0 ? head * 24 : 0)}) scale(${kit ? 1.45 : 1})`}>{ear(1)}</g>
    <clipPath id={id + "n"}><path d={neck} /></clipPath><path d={neck} fill={`url(#${id}b)`} /><g clipPath={`url(#${id}n)`} strokeLinecap="round" fill="none">{[C.d, C.w].map((c, m) => <path key={m} d={Array.from({ length: 34 }, (_, i) => { const q = rn(i, m + 31), a = lerp(hx + 20, rot(-40, -400)[0], q), b = lerp(hy - 10, rot(-60, -390)[1], q) + (rn(i, m + 34) - 0.5) * 170; return `M ${a} ${b} q 14 4 ${20 + rn(i, 3) * 16} ${8 + rn(i, 6) * 8}`; }).join(" ")} stroke={c} strokeWidth={4.5} opacity={0.34} />)}</g><path d={`M ${B(-30, -452 - curl * 0.6)} Q ${lerp(S[0], hx, 0.25) + 30} ${lerp(S[1] - 50, hy - 84, 0.3)} ${hx + 30} ${hy - 78} M ${hx + 6} ${hy + 60} Q ${lerp(hx, S[0], 0.6)} ${lerp(hy + 90, S[1] + 150, 0.6)} ${B(-190, -262)}`} fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" />
    <g transform={`translate(${hx} ${hy}) rotate(${look * -6 + (head < 0 ? head * 24 : 0) + sn * 6}) scale(${kit ? 1.45 : 1})`} strokeLinejoin="round">
      {ear(0)}
      <g transform={`rotate(${-sn * 24} 10 34)`}><path d="M 40 30 L -92 36 Q -118 44 -104 66 Q -60 84 0 80 Q 44 66 40 30 Z" fill={C.w} stroke={INK} strokeWidth={9} />{sn > 0.15 && <path d="M -96 40 l 7 -30 l 11 28 M -62 38 l 5 -11 l 7 11" fill="#fff" stroke={INK} strokeWidth={4.5} />}</g>
      {sn > 0.1 && <path d="M 26 16 L -88 18 L -92 46 L 20 48 Z" fill="#5a1f22" opacity={cl(sn * 2)} />}
      <path d={`M 92 -30 C 78 -92 10 -112 -36 -88 C -70 -68 -78 -46 ${-98} ${-34 - sn * 5} C -128 -24 -138 4 -122 24 C -100 ${40 - sn * 8} -60 ${40 - sn * 10} -30 34 Q 20 56 68 40 Q 100 10 92 -30 Z`} fill={C.a} stroke={INK} strokeWidth={10} />
      <path d={`M -56 ${-8 - sn * 4} Q -100 -26 -124 0 Q -128 20 -112 26 Q -70 ${38 - sn * 10} -36 28 Q -26 6 -56 ${-8 - sn * 4} Z`} fill={C.w} /><path d="M -62 -14 Q -48 6 -58 30" stroke={C.k} strokeWidth={13} fill="none" strokeLinecap="round" opacity={0.85} />
      {sn > 0.15 && <path d="M -108 24 l 6 36 l 12 -33 M -70 27 l 6 13 l 7 -13 M -50 25 l 5 12 l 7 -12" fill="#fff" stroke={INK} strokeWidth={4.5} />}
      <path d="M -132 -10 Q -130 -28 -104 -26 Q -92 -16 -104 -4 Q -120 8 -132 -10 Z" fill="#a8615a" stroke={INK} strokeWidth={6} />
      {sn > 0.05 && <path d="M -84 -34 q 10 6 8 16 M -68 -46 q 12 8 10 20" stroke={INK} strokeWidth={5} fill="none" opacity={sn} strokeLinecap="round" />}
      <path d="M -84 10 l -50 14 M -82 16 l -44 26 M -84 4 l -54 0" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.9} />
      {kit ? <g transform="translate(-16 -36)"><ellipse rx={27} ry={26 * (1 - blink) + 2} fill="#f0cf62" stroke={INK} strokeWidth={7} /><circle cx={-6 - look * 4} cy={-1} r={15 * (1 - blink)} fill="#120c07" /><circle cx={-11 - look * 4} cy={-7} r={5 * (1 - blink)} fill="#fff" /></g> : <g transform="translate(-18 -40)"><path d={`M -34 4 Q -10 ${-30 * (1 - blink)} 24 -10 Q 8 ${22 * (1 - blink)} -34 4 Z`} fill="#e9c14c" stroke={INK} strokeWidth={8} /><circle cx={-8 - look * 5} cy={-5} r={8.5 * (1 - blink)} fill="#120c07" /><path d={`M -42 ${-18 + sn * 9} Q -8 ${-40 + sn * 4} 30 ${-32 - sn * 3}`} stroke={C.k} strokeWidth={10 + sn * 3} fill="none" strokeLinecap="round" /></g>}
    </g></g>;
};
export const pumaX = (t: number, x0: number, s: number, G: PG = PW) => x0 - t / G.T * G.D * s;
export const DUST: [string, string] = ["#cbb083", "#8d7446"];
export const PDust: React.FC<{ x: number; y: number; s: number; t: number; L: number }> = ({ x, y, s, t, L }) => <><Kick x={x + 226 * s} y={y} t={t - LEAP.crouch - 3} dx={2} s={s * 2.4} seed={4} n={14} c={DUST} /><Kick x={x - (L + 230) * s} y={y} t={t - LEAP.crouch - LEAP.push - LEAP.air} dx={-1.4} s={s * 2} seed={9} n={12} c={DUST} /></>;
