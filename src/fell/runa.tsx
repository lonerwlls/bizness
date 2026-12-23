// Руна: зимняя одежда. coat: closed — запахнута, collar — ворот приоткрыт на ладонь, open — плащ откинут, видны второй слой и юбка из шнуров
import React from "react";
import { Guy, GuyProps, wander } from "../kepka/guy";
import { Lock, Mass } from "../kepka/looks";
import { tufts } from "../kepka/fur";
import { INK, P, rn } from "./rig";
const COAT = ["#b98d5e", "#9a7046", "#6a4a2b"], CREAM = "#e9dcc1", SKIN2 = "#d6b48a";
const fringe = (pts: P[], step: number, h: number, seed: number) => tufts(pts, step, h, 8, seed, 0, true);
const Collar: React.FC<{ open: number }> = ({ open }) => { // пышный меховой ворот
  const L: Lock[] = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 13; i++) { const u = i / 12 * 2 - 1; if (open && Math.abs(u - 0.02) < 0.3) continue; const q = rn(i, r + 60), sp = open * Math.sign(u) * 16; L.push({ b: [u * (112 - r * 8) + sp, 262 - r * 26], t: [u * (178 - r * 22) + sp + (q - 0.5) * 22, 366 - r * 44 - Math.abs(u) * 46 + q * 26], w: 26, k: u * -12 }); }
  return <Mass locks={L} base={open ? "M -128 220 L -40 220 L -44 320 L -150 312 Z M 44 220 L 128 220 L 150 312 L 50 320 Z " : "M -128 220 L 128 220 L 158 312 L -158 312 Z "} fill={CREAM} hi="#fffaf0" lo="#b7a27e" />;
};
export const Toggle: React.FC<{ x: number; y: number }> = ({ x, y }) => <g transform={`translate(${x} ${y}) rotate(-7)`}><path d="M -46 0 Q 0 -14 46 2" stroke="#4b321c" strokeWidth={8} fill="none" /><path d="M -25 -8 L 25 -8 Q 33 0 25 9 L -25 9 Q -33 0 -25 -8 Z" fill="#f0e6cd" stroke={INK} strokeWidth={6} /></g>;
const stitch = (d: string, c = "#f3e6c6", w = 6) => <path d={d} stroke={c} strokeWidth={w} fill="none" strokeDasharray="13 10" strokeLinecap="round" />;
// второй слой: тонкая мягкая кожа по телу, мехом внутрь
export const Inner: React.FC<{ id: string }> = ({ id }) => <g strokeLinejoin="round">
  <defs><linearGradient id={id + "in"}><stop offset="0" stopColor="#ead0a8" /><stop offset="0.6" stopColor={SKIN2} /><stop offset="1" stopColor="#a98458" /></linearGradient></defs>
  <path d="M -112 236 C -112 400 -134 560 -146 720 L 146 720 C 134 560 112 400 112 236 Z" fill={`url(#${id}in)`} stroke={INK} strokeWidth={9} />
  <path d={fringe([[-104, 262], [-50, 282], [0, 288], [50, 282], [104, 262]].reverse() as P[], 17, 12, 7) + " L -104 240 L 104 240 Z"} fill="#fbf2df" stroke={INK} strokeWidth={5} />
  {stitch("M 0 300 C 4 440 -4 580 0 716", "#7a5732", 5)}{stitch("M -76 292 C -84 440 -96 600 -100 716", "#7a5732", 5)}{stitch("M 76 292 C 84 440 96 600 100 716", "#7a5732", 5)}
</g>;
// юбка из кручёных шнуров поверх кожи; have — какие шнуры ещё на месте
export const Cords: React.FC<{ have: (i: number) => boolean; sway: number }> = ({ have, sway }) => { const N = 21; return <g>
  {Array.from({ length: N }, (_, i) => { if (!have(i)) return null; const u = i / (N - 1) * 2 - 1, x = u * 134, l = 176 + rn(i, 2) * 20, b = u * 26 + sway * (0.7 + rn(i, 4) * 0.6), d = `M ${x} 536 q ${b * 0.2} ${l * 0.55} ${b} ${l}`; return <g key={i} fill="none" strokeLinecap="round"><path d={d} stroke={INK} strokeWidth={17} /><path d={d} stroke={["#c9553a", "#e2c07c", "#a33d2b"][i % 3]} strokeWidth={11} /><path d={d} stroke="#3a1d12" strokeWidth={9} strokeDasharray="2.5 9" opacity={0.4} /><path d={`M ${x + b} ${536 + l} l -6 20 M ${x + b} ${536 + l} l 1 22 M ${x + b} ${536 + l} l 8 18`} stroke={INK} strokeWidth={5} /><circle cx={x + b} cy={536 + l} r={8} fill="#d9b46a" stroke={INK} strokeWidth={4} /></g>; })}
  <path d="M -140 528 Q 0 562 140 528" stroke={INK} strokeWidth={36} fill="none" /><path d="M -140 528 Q 0 562 140 528" stroke="#8f3526" strokeWidth={23} fill="none" /><path d="M -138 528 Q 0 562 138 528" stroke="#e2c07c" strokeWidth={8} fill="none" strokeDasharray="10 9" /></g>; };
const Coat: React.FC<{ id: string; mode: "closed" | "collar" | "open"; have?: (i: number) => boolean; f: number; sway: number }> = ({ id, mode, have = () => true, f, sway }) => {
  const w = wander(f, 6, 37) * 3 + sway, hem = (pts: P[], seed: number) => <path d={fringe(pts, 24, 30, seed) + ` L ${pts[pts.length - 1][0]} ${pts[pts.length - 1][1] - 30} L ${pts[0][0]} ${pts[0][1] - 30} Z`} fill={CREAM} stroke={INK} strokeWidth={8} strokeLinejoin="round" />;
  const G = <defs><linearGradient id={id + "ct"}><stop offset="0" stopColor={COAT[0]} /><stop offset="0.55" stopColor={COAT[1]} /><stop offset="1" stopColor={COAT[2]} /></linearGradient></defs>;
  if (mode === "open") return <g strokeLinejoin="round">{G}
    <path d={`M -112 232 C -190 420 -236 640 ${-262 + w} 846 L ${262 + w} 846 C 236 640 190 420 112 232 Z`} fill="#6b4c2e" stroke={INK} strokeWidth={9} />
    <path d={Array.from({ length: 90 }, (_, i) => `M ${-220 + rn(i, 71) * 440} ${330 + rn(i, 72) * 480} q 3 14 ${(rn(i, 73) - 0.5) * 14} 26`).join(" ")} stroke="#e8d5ae" strokeWidth={5} opacity={0.4} fill="none" strokeLinecap="round" />
    <Inner id={id} /><Cords have={have} sway={w * 0.6} />
    {[-1, 1].map((q) => <g key={q}><path d={`M ${q * 88} 230 C ${q * 118} 420 ${q * 168} 640 ${q * 176 + w} 850 L ${q * 278 + w} 846 C ${q * 250} 640 ${q * 206} 420 ${q * 118} 230 Z`} fill={`url(#${id}ct)`} stroke={INK} strokeWidth={9} />{stitch(`M ${q * 108} 330 C ${q * 134} 480 ${q * 180} 660 ${q * 196 + w} 812`)}
      {hem((q > 0 ? [[286 + w, 836], [170 + w, 846]] : [[-170 + w, 846], [-286 + w, 836]]) as P[], 20 + q)}</g>)}
  </g>;
  return <g strokeLinejoin="round">{G}
    <path d={`M -112 226 C -146 420 -176 640 ${-190 + w} 838 L ${190 + w} 838 C 176 640 146 420 112 226 Z`} fill={`url(#${id}ct)`} stroke={INK} strokeWidth={9} />
    <path d={Array.from({ length: 60 }, (_, i) => `M ${-150 + rn(i, 61) * 300} ${380 + rn(i, 62) * 420} q 3 9 ${(rn(i, 63) - 0.5) * 9} 18`).join(" ")} stroke="#5a3d22" strokeWidth={4} opacity={0.35} fill="none" strokeLinecap="round" />
    <path d={`M 30 300 C 40 480 34 660 ${28 + w} 830`} stroke={INK} strokeWidth={7} fill="none" />{stitch(`M 50 320 C 60 480 56 660 ${50 + w} 800`)}
    {/* вышивка мастерицы по подолу */}
    {stitch(`M ${-176 + w * 0.8} 742 Q 0 768 ${176 + w * 0.8} 742`, "#b5472f", 9)}<path d={Array.from({ length: 12 }, (_, i) => { const u = i / 11 * 2 - 1; return `M ${u * 158 + w * 0.8 - 11} ${788 - u * u * 14} l 11 -18 l 11 18`; }).join(" ")} stroke="#f3e6c6" strokeWidth={7} fill="none" />
    {hem([[196 + w, 830], [0 + w, 850], [-196 + w, 830]], 11)}
    {mode !== "collar" && <Toggle x={32} y={428} />}<Toggle x={37} y={642} />
    <path d="M -148 540 Q 0 574 148 540" stroke={INK} strokeWidth={30} fill="none" /><path d="M -148 540 Q 0 574 148 540" stroke="#7a4a2a" strokeWidth={17} fill="none" />
    {mode === "collar" && <g><path d="M -62 236 L 66 236 L 58 350 Q 34 450 8 486 Q -34 446 -54 350 Z" fill={SKIN2} stroke={INK} strokeWidth={8} /><path d={fringe([[62, 268], [0, 296], [-58, 268]], 15, 13, 5) + " L -58 238 L 62 238 Z"} fill="#fbf2df" stroke={INK} strokeWidth={5} />{stitch("M 4 306 L 8 466", "#7a5732", 5)}</g>}
  </g>;
};
// футляр с иглой на шнурке — знак мастерицы
const NeedleCase = () => <g strokeLinejoin="round"><path d="M -88 306 Q -76 440 -66 474" stroke={INK} strokeWidth={8} fill="none" /><g transform="translate(-64 500) rotate(8)"><path d="M -13 -34 L 13 -34 L 11 38 Q 0 46 -11 38 Z" fill="#f0e6cd" stroke={INK} strokeWidth={6} /><path d="M -12 -14 L 12 -14 M -11 20 L 11 20" stroke="#8f3526" strokeWidth={5} /></g></g>;
const Braids: React.FC<{ sway: number }> = ({ sway }) => <g>{[-1, 1].map((q) => { const at = (i: number): P => [q * (236 + Math.sin(i * 0.5) * 12 - i * 9) + sway * i * 0.5, 150 + i * 45]; const n = 7; return <g key={q} strokeLinejoin="round">
  {Array.from({ length: n }, (_, i) => { const [a, b] = at(i), w = 43 - i * 2.6; return <g key={i}><path d={`M ${a - w} ${b - 14} Q ${a - w * 0.9} ${b + 32} ${a + 2} ${b + 42} Q ${a + w * 0.9} ${b + 32} ${a + w} ${b - 14} Q ${a} ${b + 14} ${a - w} ${b - 14} Z`} fill={i % 2 ? "#8c4421" : "#a4552c"} stroke={INK} strokeWidth={8} /><path d={`M ${a - w * 0.5} ${b + 8} q 12 16 ${w * 0.45} 22`} stroke="#d0804c" strokeWidth={5} fill="none" strokeLinecap="round" /></g>; }).reverse()}
  {(() => { const [a, b] = at(n); return <><path d={`M ${a - 17} ${b + 8} L ${a - 24} ${b + 70} L ${a - 6} ${b + 56} L ${a + 4} ${b + 80} L ${a + 12} ${b + 54} L ${a + 24} ${b + 64} L ${a + 17} ${b + 8} Z`} fill="#a4552c" stroke={INK} strokeWidth={8} /><path d={`M ${a - 24} ${b - 6} L ${a + 24} ${b - 6} L ${a + 22} ${b + 14} L ${a - 22} ${b + 14} Z`} fill="#d9b46a" stroke={INK} strokeWidth={7} /></>; })()}</g>; })}</g>;
export type RunaP = Omit<GuyProps, "wear" | "look" | "outfit"> & { coat?: "closed" | "collar" | "open"; have?: (i: number) => boolean; cape?: React.ReactNode };
export const Runa: React.FC<RunaP> = ({ coat = "closed", have, cape, ...g }) => { const wd = g.wind ?? 0, sw = (g.swing ?? 0) * (g.walk ?? 0) * 14 + wd * 0.5; return <Guy {...g} outfit="ancient" look="runa" boots={["#7b5636", CREAM]} sleeve={[COAT[1], CREAM]}
  wear={<><Coat id={g.id ?? "r"} mode={coat} have={have} f={g.f} sway={sw} />{cape}</>} over={<g><Collar open={coat === "closed" ? 0 : 1} />{coat !== "open" && <NeedleCase />}<Braids sway={wander(g.f, 8, 33) * 1.4 + sw * 0.4 + wd * 0.35} /></g>} />; };
