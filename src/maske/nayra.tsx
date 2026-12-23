// Найра и «Молчун»: одна и та же одежда. masked — кожаная маска и капюшон из шерсти; cloak=false — без накидки (её забрал герой)
import React from "react";
import { Guy, GuyProps, wander } from "../kepka/guy";
import { Lock, Mass } from "../kepka/looks";
import { tufts } from "../kepka/fur";
import { INK, P, rn } from "../fell/rig";
const WOOL: [string, string, string] = ["#d9a463", "#b67d40", "#7c4f24"], CREAM = "#f1e4c8", RED = "#b23a26", DARK = "#4a2c1c";
const fr = (pts: P[], step: number, h: number, seed: number) => tufts(pts, step, h, 8, seed, 0, true);
const st = (d: string, c = CREAM, w = 6) => <path d={d} stroke={c} strokeWidth={w} fill="none" strokeDasharray="13 10" strokeLinecap="round" />;
// длинная рубаха из мягкой кожи с бахромой и поясом
const Tunic: React.FC<{ id: string; w: number }> = ({ id, w }) => <g strokeLinejoin="round">
  <defs><linearGradient id={id + "tu"}><stop offset="0" stopColor="#c98f5c" /><stop offset="0.6" stopColor="#a86f40" /><stop offset="1" stopColor="#744723" /></linearGradient></defs>
  <path d={`M -106 226 C -122 400 -142 560 ${-158 + w} 742 L ${158 + w} 742 C 142 560 122 400 106 226 Z`} fill={`url(#${id}tu)`} stroke={INK} strokeWidth={9} />
  {Array.from({ length: 17 }, (_, i) => { const u = i / 16 * 2 - 1, x = u * 148 + w, l = 44 + rn(i, 3) * 20; return <path key={i} d={`M ${x} 738 q ${u * 4 + w * 0.3} ${l * 0.5} ${u * 8 + w * 0.6} ${l}`} stroke={INK} strokeWidth={13} strokeLinecap="round" fill="none" />; })}
  {Array.from({ length: 17 }, (_, i) => { const u = i / 16 * 2 - 1, x = u * 148 + w, l = 44 + rn(i, 3) * 20; return <path key={i} d={`M ${x} 734 q ${u * 4 + w * 0.3} ${l * 0.5} ${u * 8 + w * 0.6} ${l}`} stroke="#c98f5c" strokeWidth={6} strokeLinecap="round" fill="none" />; })}
  <path d={`M ${-150 + w * 0.8} 690 Q 0 716 ${150 + w * 0.8} 690`} stroke={RED} strokeWidth={13} fill="none" />{st(`M ${-146 + w * 0.8} 664 Q 0 690 ${146 + w * 0.8} 664`)}
  <path d="M -138 540 Q 0 572 138 540" stroke={INK} strokeWidth={36} fill="none" /><path d="M -138 540 Q 0 572 138 540" stroke={RED} strokeWidth={23} fill="none" />{st("M -134 540 Q 0 572 134 540", "#f0c56b", 7)}
  <path d="M -50 262 L 0 372 L 50 262" stroke={INK} strokeWidth={8} fill="#e9d2a8" /></g>;
// накидка из шерсти викуньи: треугольник на плечах, спереди расходится, узор полосами
export const Poncho: React.FC<{ id: string; w: number }> = ({ id, w }) => { const hem = [[214 + w, 556], [96 + w, 628], [w, 668], [-96 + w, 628], [-214 + w, 556]] as P[]; return <g strokeLinejoin="round">
  <defs><linearGradient id={id + "po"}><stop offset="0" stopColor={WOOL[0]} /><stop offset="0.55" stopColor={WOOL[1]} /><stop offset="1" stopColor={WOOL[2]} /></linearGradient><clipPath id={id + "pc"}><path d={`M -104 222 C -168 330 -204 450 ${hem[4].join(" ")} L ${hem[2].join(" ")} L ${hem[0].join(" ")} C 204 450 168 330 104 222 Z`} /></clipPath></defs>
  <path d={`M -104 222 C -168 330 -204 450 ${hem[4].join(" ")} L ${hem[2].join(" ")} L ${hem[0].join(" ")} C 204 450 168 330 104 222 Z`} fill={`url(#${id}po)`} stroke={INK} strokeWidth={9} />
  <g clipPath={`url(#${id}pc)`} fill="none"><path d={`M ${-240 + w} 470 L ${w} 584 L ${240 + w} 470`} stroke={DARK} strokeWidth={30} /><path d={`M ${-240 + w} 470 L ${w} 584 L ${240 + w} 470`} stroke={CREAM} strokeWidth={9} strokeDasharray="20 16" /><path d={`M ${-240 + w} 420 L ${w} 534 L ${240 + w} 420`} stroke={RED} strokeWidth={13} />
    <path d={Array.from({ length: 70 }, (_, i) => `M ${-200 + rn(i, 11) * 400} ${280 + rn(i, 12) * 330} q 3 9 ${(rn(i, 13) - 0.5) * 10} 18`).join(" ")} stroke={WOOL[2]} strokeWidth={5} opacity={0.4} strokeLinecap="round" /></g>
  <path d={fr(hem, 22, 26, 5) + ` L ${hem[4][0]} ${hem[4][1] - 22} L ${hem[2][0]} ${hem[2][1] - 24} L ${hem[0][0]} ${hem[0][1] - 22} Z`} fill={CREAM} stroke={INK} strokeWidth={8} /></g>; };
export const Neck: React.FC = () => { const L: Lock[] = Array.from({ length: 13 }, (_, i) => { const u = i / 12 * 2 - 1, q = rn(i, 33); return { b: [u * 112, 250], t: [u * 164 + (q - 0.5) * 20, 330 - Math.abs(u) * 40 + q * 22], w: 25, k: u * -12 }; }); return <Mass locks={L} base="M -126 214 L 126 214 L 146 292 L -146 292 Z " fill={CREAM} hi="#fffaf0" lo="#bda67e" />; };
// маска: твёрдая тёмная кожа, прорези, охряная полоса, стежки, клыки по низу; claw — следы когтей
export const MaskD = "M -252 -112 Q -262 70 -166 190 Q -76 256 0 258 Q 76 256 166 190 Q 262 70 252 -112 Q 120 -186 0 -178 Q -120 -186 -226 -112 Z";
const SLIT = "M -150 4 Q -92 -44 -34 8 Q -92 44 -150 4 Z M 150 4 Q 92 -44 34 8 Q 92 44 150 4 Z";
export const Mask: React.FC<{ claw?: number; eyes?: boolean; id: string; tn?: number }> = ({ claw = 0, eyes = true, id, tn }) => <g strokeLinejoin="round" strokeLinecap="round">
  <defs><linearGradient id={id + "mk"} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f0e2c2" /><stop offset="0.55" stopColor="#dcc598" /><stop offset="1" stopColor="#a98a5a" /></linearGradient><clipPath id={id + "mc"}><path d={MaskD} /></clipPath></defs>
  {tn !== undefined && <path d={`M ${-tn * 62 - 294} -30 a 294 294 0 1 0 588 0 a 294 294 0 1 0 -588 0 Z ` + SLIT} fillRule="evenodd" fill="#3d2415" stroke={INK} strokeWidth={4} />}
  <path d={MaskD + SLIT} fillRule="evenodd" fill={`url(#${id}mk)`} />
  <g clipPath={`url(#${id}mc)`} fill="none"><path d="M 0 -200 L 0 -40 M 0 70 L 0 260" stroke="#8d6d42" strokeWidth={8} />{st("M -15 -190 L -15 -44 M 15 -190 L 15 -44", "#5b3a20", 6)}
    <path d="M -260 78 Q -120 116 0 98 Q 120 116 260 78" stroke={RED} strokeWidth={34} /><path d="M -250 122 Q -110 156 0 138 Q 110 156 250 122" stroke={DARK} strokeWidth={10} />
    <path d="M -92 -76 L -120 -130 M -92 -76 L -64 -132 M 92 -76 L 120 -130 M 92 -76 L 64 -132" stroke={DARK} strokeWidth={13} /></g>
  <path d={SLIT} fill={eyes ? "#0c0808" : "none"} opacity={eyes ? 0.5 : 1} /><path d={SLIT} fill="none" stroke={INK} strokeWidth={12} />
  <path d={MaskD} fill="none" stroke={INK} strokeWidth={12} />
  {[-0.8, -0.48, -0.16, 0.16, 0.48, 0.8].map((u, i) => <path key={i} d="M -13 -8 L 13 -8 Q 8 30 0 46 Q -8 30 -13 -8 Z" transform={`translate(${u * 160} ${256 - u * u * 72}) rotate(${u * -34})`} fill="#f4ecd6" stroke={INK} strokeWidth={6} />)}
  {claw > 0 && <g opacity={claw}>{[0, 1, 2].map((i) => { const d = `M ${196 - i * 58} ${46 + i * 8} Q ${160 - i * 56} ${112 + i * 12} ${84 - i * 54} ${196 + i * 6}`; return <g key={i} fill="none"><path d={d} stroke={INK} strokeWidth={24} /><path d={d} stroke="#6b4327" strokeWidth={9} /></g>; })}</g>}
</g>;
// капюшон поверх волос: пушистый край вокруг маски
export const Hood: React.FC = () => { const n = 30, L: Lock[] = Array.from({ length: n }, (_, i) => { const a = (150 + i * 240 / (n - 1)) * Math.PI / 180, q = rn(i, 44), c = Math.cos(a), s = Math.sin(a), sw = (c > 0 ? 1 : -1) * 0.13; return { b: [c * 262, s * 262 + 4], t: [Math.cos(a + sw) * (346 + q * 34), Math.sin(a + sw) * (352 + q * 30)], w: 32, k: c > 0 ? -12 : 12 }; });
  return <><path d="M -262 126 C -330 -30 -262 -300 0 -304 C 262 -300 330 -30 262 126 L 226 96 C 262 -20 226 -186 0 -196 C -226 -186 -262 -20 -226 96 Z" fill={WOOL[2]} stroke={INK} strokeWidth={10} /><Mass locks={L} fill={WOOL[1]} hi={WOOL[0]} lo={WOOL[2]} />
    {[-1, 1].map((q) => <g key={q} transform={`translate(${q * 186} -300) rotate(${q * 24})`}><path d="M -44 34 Q -46 -40 0 -74 Q 46 -40 44 34 Z" fill={WOOL[1]} stroke={INK} strokeWidth={11} strokeLinejoin="round" /><path d="M -20 24 Q -22 -14 0 -38 Q 22 -14 20 24 Z" fill={DARK} /></g>)}</>; };
// костяная шпилька и бусины на прядях
const Pin: React.FC = () => <g strokeLinejoin="round" strokeLinecap="round"><g transform="translate(150 -262) rotate(58)"><path d="M -150 -7 L 96 -11 Q 112 0 96 11 L -150 7 L -176 0 Z" fill="#f2e8cf" stroke={INK} strokeWidth={9} /><circle cx={112} cy={0} r={27} fill={RED} stroke={INK} strokeWidth={9} /><circle cx={112} cy={0} r={9} fill="#f0c56b" /><path d="M 40 -8 l 0 16 M 62 -9 l 0 18" stroke={INK} strokeWidth={5} /></g>
  {[-1, 1].map((q) => <g key={q} transform={`translate(${q * 297} 214) rotate(${q * 3})`}><path d="M -24 -30 L 24 -30 L 22 2 L -22 2 Z" fill={RED} stroke={INK} strokeWidth={8} /><path d="M -23 8 L 23 8 L 21 34 L -21 34 Z" fill="#f2e8cf" stroke={INK} strokeWidth={8} /></g>)}</g>;
export type NayraP = Omit<GuyProps, "wear" | "look" | "outfit"> & { masked?: boolean; cloak?: boolean; claw?: number; torn?: boolean; hood?: boolean };
export const Nayra: React.FC<NayraP> = ({ masked, cloak = true, claw = 0, torn, hood, ...g }) => { const id = g.id ?? "n", w = wander(g.f, 6, 37) * 3 + (g.swing ?? 0) * (g.walk ?? 0) * 14 + (g.wind ?? 0) * 0.5;
  return <Guy {...g} outfit="ancient" look={masked ? "stille" : "nayra"} boots={["#6b4327", CREAM]} sleeve={[torn ? "#a86f40" : "#a86f40", CREAM]} wear={<><Tunic id={id} w={w * 0.6} />{cloak && <Poncho id={id} w={w} />}</>} over={cloak ? <Neck /> : undefined}
    mask={masked ? <Mask id={id} claw={claw} tn={(g.turn ?? 0) * (1 - (g.walk ?? 0)) - 0.9 * (g.walk ?? 0)} /> : undefined} hat={g.rear ? (masked ? <Hood /> : undefined) : masked || hood ? <Hood /> : <Pin />} />; };
