// Ползком: рука тянется и цепляется, колено подтягивается, тело рывком едет вслед. Смотрит влево, земля y = 0.
import React from "react";
import { Guy, Face, FLOOR, wander } from "../kepka/guy";
import { LOOKS, LookId } from "../kepka/looks";
import { tufts } from "../kepka/fur";
import { INK, Kick, Limb, P, cl, ik, lerp, rn, shape, ss } from "./rig";
export const H = 30; // кадров на один перехват
const step = (k: number) => 118 + rn(k, 9) * 34; // перехваты разной длины
const adv = (t: number) => { const c = Math.max(0, t / H), k = Math.floor(c), u = c - k; let d = 0; for (let i = 0; i < k; i++) d += step(i); return d + step(k) * ss((u - 0.42) / 0.5); };
// конечность стоит на месте два перехвата, потом сама переставляется, пока тело замерло. par: 0/1 — чья очередь
const planted = (t: number, par: number, off: number) => {
  const c = Math.max(0, t / H), k = Math.floor(c), u = c - k, my = k % 2 === par, last = my ? k : k - 1; // последний перехват, где она двигалась
  const at = (i: number) => adv(Math.max(0, i) * H) + off + (rn(i, par + 20) - 0.5) * 26;
  if (!my) return { x: at(last < 0 ? 0 : last), lift: 0, q: 1, k: last };
  const q = cl(u / 0.42); return { x: lerp(at(k - 2 < 0 ? 0 : k - 2) - (k < 2 ? 130 : 0), at(k), ss(q)), lift: Math.sin(q * Math.PI), q, k };
};
export const crawlX = (t: number, x0: number, s: number) => x0 - adv(t) * s;
export const Crawler: React.FC<{ x0: number; y: number; s: number; t: number; f: number; face: Face; id: string; look?: LookId; spear?: boolean; sl?: string; mask?: React.ReactNode; coat?: boolean }> = ({ x0, y, s, t, f, face, id, look = "hero", spear, sl, mask, coat }) => {
  const A = adv(t), c = Math.max(0, t / H), k = Math.floor(c), u = c - k, lk = LOOKS[look], pal = coat ? ["#a47a4e", "#8f6640", "#6f4c2d"] : lk.fur;
  const pull = Math.sin(cl((u - 0.42) / 0.5) * Math.PI); // рывок тела
  const reach = Math.sin(cl(u / 0.5) * Math.PI);
  // тело: грудь приподнята, живот у земли, таз перекатывается
  const br = wander(f, 4, 30) * 3;
  const chest: P = [70 - reach * 10, -112 - pull * 20 + br], mid: P = [292 - pull * 20, -92 - pull * 5], hip: P = [500 - pull * 38, -112 - pull * 30 - reach * 10];
  const arm = (par: number, far: boolean) => {
    const p = planted(t, par, 330), hx = A - p.x, a: P = [chest[0] + (far ? 26 : -8), chest[1] - 8], h: P = [cl(hx, -385, 110), -16 - p.lift * (far ? 104 : 80)];
    const e = ik(a, h, 214, 206, hx < -120 ? -1 : -1); if (e[1] > -14) e[1] = -14;
    return { a, e, h, p, el: <g><Limb p={[a, e, h]} w={[13, 12, 11]} fill={INK} ink={2} />{sl && <><Limb p={[a, e, [lerp(e[0], h[0], 0.8), lerp(e[1], h[1], 0.8)]]} w={[34, 27, 23]} fill={sl} ink={8} /><circle cx={lerp(e[0], h[0], 0.82)} cy={lerp(e[1], h[1], 0.82)} r={27} fill="#fbf2df" stroke={INK} strokeWidth={6} /></>}<Limb p={[a, [lerp(a[0], e[0], 0.62), lerp(a[1], e[1], 0.62)]]} w={[52, 36]} fill={far ? pal[2] : pal[1]} />{!far && <path d={Array.from({ length: 9 }, (_, i) => { const q = 0.05 + rn(i, 81) * 0.5, m = (rn(i, 82) - 0.5) * 50; return `M ${lerp(a[0], e[0], q) + m} ${lerp(a[1], e[1], q)} l ${(e[0] - a[0]) * 0.12} ${(e[1] - a[1]) * 0.12}`; }).join(" ")} stroke="#3a2412" strokeWidth={5} strokeLinecap="round" opacity={0.5} />}<g transform={`translate(${h[0]} ${h[1]}) rotate(${p.lift * 24})`} fill={INK}><ellipse rx={29} ry={20} />{[-1, 0, 1].map((q) => <path key={q} d={`M -14 ${q * 9} L ${-42 + p.lift * 6} ${q * 11 + 8 - p.lift * 14}`} stroke={INK} strokeWidth={12} strokeLinecap="round" />)}</g></g> };
  };
  const leg = (par: number, far: boolean, pass = 0) => {
    const p = planted(t, par, -575), fx = A - p.x, a: P = [hip[0] + 8, hip[1] + 14], b: P = [cl(fx, 500, 845), -26 - p.lift * 30];
    let n = ik(a, b, 172, 176, 1); if (n[1] > -30) n = [n[0], -30]; // колено не проваливается
    const kn: P = [n[0], Math.min(-28, n[1])];
    const tp: P[] = [[a[0] - 14, a[1] - 10], [lerp(a[0], kn[0], 0.7), lerp(a[1], kn[1], 0.7) - 6]], td = shape(tp, [78, 50]);
    if (pass === 1) return <path d={td} fill={INK} stroke={INK} strokeWidth={18} />;
    return <g><Limb p={[a, kn, b]} w={[13, 13, 12]} fill={INK} ink={2} />
      {far ? <Limb p={[a, [lerp(a[0], kn[0], 0.5), lerp(a[1], kn[1], 0.5)]]} w={[60, 40]} fill={pal[2]} /> : <><path d={td} fill={`url(#${id}f)`} />{["#f0d9b4", "#24160a", "#3a2412"].map((c, m0) => <path key={c} d={Array.from({ length: 40 }, (_, i) => { const q = rn(i, 91 + m0 * 7) * 1.4 - 0.3, m = (rn(i, 92 + m0 * 7) - 0.5) * 170; return `M ${lerp(tp[0][0], tp[1][0], q) + (rn(i, 93) - 0.5) * 50} ${lerp(tp[0][1], tp[1][1], q) + m * 0.8} q 12 3 ${20 + rn(i, 94) * 14} ${8 + rn(i, 95) * 8}`; }).join(" ")} stroke={c} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.42} clipPath={`url(#${id}tc)`} />)}<clipPath id={id + "tc"}><path d={td} /></clipPath></>}
      <g transform={`translate(${b[0]} ${b[1]}) rotate(${lerp(62, 30, p.lift)})`} strokeLinejoin="round"><path d="M -60 -30 L 6 -32 Q 34 -24 30 40 Q 4 52 -10 24 L -60 26 Z" fill="#6a4c33" stroke={INK} strokeWidth={9} /><path d="M -74 -40 L -46 -36 L -50 -14 L -42 2 L -50 18 L -44 34 L -74 36 Z" fill="#cbb48c" stroke={INK} strokeWidth={8} /></g></g>;
  };
  const fur = coat ? 0.1 : 1; const near = arm(0, false), far = arm(1, true);
  const bz = (q: number): P => { const m = 1 - q; return [m * m * chest[0] + 2 * m * q * mid[0] + q * q * hip[0], m * m * chest[1] + 2 * m * q * mid[1] + q * q * hip[1]]; };
  const th = (q: number) => 92 + Math.sin(q * Math.PI) * -6 + q * 14;
  const top = Array.from({ length: 7 }, (_, i): P => { const q = i / 6, [a, b] = bz(q); return [a, b - th(q) * 0.92 - (i === 0 ? -14 : 0)]; }), bot = [...top].reverse().map(([a], i): P => { const q = 1 - i / 6, [, b] = bz(q); return [a, Math.min(-6, b + th(q))]; });
  const sway = -reach * 5 + pull * 9;
  const d = tufts([...top, [hip[0] + 96, hip[1] + 8 + sway], ...bot], 44, coat ? 5 : 20, coat ? 4 : 16, 5, 0, true) + " Z";
  const hx = chest[0] - 128 - reach * 14 + pull * 10, hy = chest[1] - 222 - reach * 10 + pull * 8;
  return <g transform={`translate(${x0 - A * s} ${y}) scale(${s})`}>
    <defs><linearGradient id={id + "f"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={pal[0]} /><stop offset="0.5" stopColor={pal[1]} /><stop offset="1" stopColor={pal[2]} /></linearGradient><clipPath id={id + "fc"}><path d={d} /></clipPath></defs>
    <ellipse cx={330} cy={2} rx={470} ry={24} fill="#4d6479" opacity={0.35} />
    {leg(1, true)}{far.el}
    {leg(0, false, 1)}
    <path d={d} fill={`url(#${id}f)`} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <g clipPath={`url(#${id}fc)`} strokeLinecap="round" fill="none">{[0, 1, 2].map((m) => <path key={m} d={Array.from({ length: 70 }, (_, i) => { const q = rn(i, m + 40), [a, b] = bz(q), v = rn(i, m + 50) * 1.8 - 0.9; return `M ${a} ${b + v * 95} q 14 2 ${22 + rn(i, 6) * 18} ${10 + rn(i, 8) * 8 + sway * 0.4}`; }).join(" ")} stroke={["#24160a", "#3a2412", "#f0d9b4"][m]} strokeWidth={[7, 5, 4.5][m]} opacity={[0.45, 0.42, 0.4][m] * fur} />)}{coat && (() => { const [a, b] = bz(0.97), q = th(0.97) + 20; return <><path d={`M ${a + 30} ${b - q} L ${a + 30} ${b + q}`} stroke={INK} strokeWidth={62} /><path d={`M ${a + 34} ${b - q} L ${a + 34} ${b + q}`} stroke="#fbf2df" strokeWidth={50} /><path d={`M ${a - 24} ${b - q} L ${a - 24} ${b + q}`} stroke="#c9553a" strokeWidth={9} strokeDasharray="14 9" /></>; })()}</g>
    <g>{(() => { const [a, b] = bz(0.66), q = th(0.66); return <><path d={`M ${a + 8} ${b - q * 0.95} Q ${a - 22} ${b} ${a + 10} ${b + q * 0.86}`} stroke={INK} strokeWidth={26} fill="none" /><path d={`M ${a + 8} ${b - q * 0.95} Q ${a - 22} ${b} ${a + 10} ${b + q * 0.86}`} stroke="#b79a6a" strokeWidth={13} fill="none" /><path d={`M ${a + 8} ${b - q * 0.95} Q ${a - 22} ${b} ${a + 10} ${b + q * 0.86}`} stroke="#6e5631" strokeWidth={13} fill="none" strokeDasharray="4 15" /></>; })()}</g>
    {leg(0, false)}
    {/* голова поднята, ведёт взглядом */}
    <Guy outfit="ancient" headOnly mask={mask} shadow={false} look={look} face={face} f={f} id={id + "h"} x={hx} y={hy + FLOOR * 0.76} s={0.76} hairRot={-58 + pull * 7 - reach * 4} turn={-0.95} tilt={-5 - reach * 3 + pull * 5} />
    {coat && <g strokeLinejoin="round">{Array.from({ length: 7 }, (_, i) => { const q = i / 6, bx = hx + 118 + q * 150 + Math.sin(q * 3) * 10, by = hy + 40 + q * 172 + (pull - reach) * q * 16; return <path key={i} transform={`translate(${bx} ${by}) rotate(-42)`} d="M -27 -20 Q 0 -4 27 -20 Q 30 10 0 26 Q -30 10 -27 -20 Z" fill={i % 2 ? "#8a3d22" : "#a04a2a"} stroke={INK} strokeWidth={7} />; })}</g>}
    {spear && <g transform={`translate(${near.h[0]} ${near.h[1] - 6}) rotate(${-4 - near.p.lift * 4})`} strokeLinejoin="round"><path d="M -330 0 L 520 0" stroke={INK} strokeWidth={22} strokeLinecap="round" /><path d="M -330 0 L 520 0" stroke="#8a6844" strokeWidth={11} strokeLinecap="round" /><path d="M -330 -20 L -432 0 L -330 20 L -312 0 Z" fill="#a9adb0" stroke={INK} strokeWidth={8} /><path d="M -326 -14 l 0 28 M -310 -14 l 0 28 M -294 -12 l 0 24" stroke="#d9c79f" strokeWidth={8} /></g>}
    {near.el}
  </g>;
};
// борозда в снегу за телом и комья из-под рук и ступней
export const Furrow: React.FC<{ x0: number; y: number; s: number; t: number }> = ({ x0, y, s, t }) => { const X = crawlX(t, x0, s), c = Math.max(0, t / H), k = Math.floor(c); return <g>
  <g style={{ filter: "blur(5px)" }} opacity={0.6}><path d={`M ${X + 40 * s} ${y - 18 * s} L ${x0 + 3400 * s} ${y - 22 * s} L ${x0 + 3400 * s} ${y + 30 * s} L ${X + 40 * s} ${y + 26 * s} Z`} fill="#8fa6ba" /><path d={`M ${X + 40 * s} ${y + 10 * s} L ${x0 + 3400 * s} ${y + 8 * s} L ${x0 + 3400 * s} ${y + 40 * s} L ${X + 40 * s} ${y + 34 * s} Z`} fill="#d3dee7" /></g>
  {[k - 1, k].filter((q) => q >= 0).map((q) => <React.Fragment key={q}><Kick x={X - 215 * s} y={y} t={t - (q + 0.42) * H} dx={1.1} s={s * 1.1} seed={q} /><Kick x={X + 700 * s} y={y} t={t - (q + 0.6) * H} dx={1.4} s={s * 1.2} seed={q + 40} /></React.Fragment>)}</g>; };
