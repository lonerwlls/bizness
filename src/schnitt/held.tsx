// Герой канала «Was steckt da drin?»: три варианта одежды на то же лицо. Единицы как в Guy (голова R = 300)
import React from "react";
import { EMO, Guy, GuyProps } from "../kepka/guy";
const INK = "#161616", B = { stroke: INK, strokeWidth: 9, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const TORSO = "M -108 205 C -116 330 -146 450 -150 600 Q -150 640 -142 676 Q 0 706 142 676 Q 150 640 150 600 C 146 450 116 330 108 205 Z";

// 1 — исследователь: жёлтая куртка, налобный фонарь, верёвка
const Jacke = <g {...B}>
  <path d={TORSO} fill="#f6b912" /><path d="M 40 215 C 60 400 84 540 78 690 Q 116 686 142 676 Q 150 640 150 600 C 146 450 116 330 108 205 Z" fill="#c98a08" stroke="none" opacity={0.55} />
  <path d="M -100 250 Q 0 372 100 250 L 108 205 L -108 205 Z" fill="#d99a0b" /><path d="M 0 312 L 0 694" fill="none" />
  <path d="M -146 560 Q 0 588 146 560 L 150 602 Q 0 630 -150 602 Z" fill="#eef2f4" />
  {[372, 456, 520].map((y) => <circle key={y} cx={20} cy={y} r={8} fill="#fff" strokeWidth={6} />)}
  <path d="M -112 430 h 72 v 74 q -36 14 -72 0 Z" fill="#e5a70e" />
</g>;
const Seil = <g fill="none" strokeLinecap="round"><path d="M 96 268 Q 20 430 -134 512" stroke={INK} strokeWidth={36} /><path d="M 96 268 Q 20 430 -134 512" stroke="#e2562f" strokeWidth={20} /><path d="M 90 280 Q 18 432 -130 508" stroke="#8f2a12" strokeWidth={20} strokeDasharray="5 19" strokeLinecap="butt" /></g>;
export const Stirnlampe: React.FC<{ on?: boolean }> = ({ on = true }) => <g {...B}>
  <path d="M -318 -96 Q -200 -196 0 -204 Q 200 -196 318 -96 L 312 -48 Q 200 -148 0 -154 Q -200 -148 -312 -48 Z" fill="#2f3640" />
  {on && <><radialGradient id="lampglow"><stop offset="0" stopColor="#fff0a0" stopOpacity={0.85} /><stop offset="1" stopColor="#ffe98a" stopOpacity={0} /></radialGradient><circle cx={0} cy={-186} r={190} fill="url(#lampglow)" stroke="none" /></>}
  <rect x={-66} y={-238} width={132} height={104} rx={26} fill="#4b5563" /><circle cx={0} cy={-186} r={39} fill={on ? "#fff6c4" : "#aab"} /><circle cx={0} cy={-186} r={20} fill="#fff" stroke="none" />
</g>;
// 2 — мастер: синий комбинезон, полосатая футболка, пила — он и «разрезает» мир
const Overall = <g {...B}>
  <path d={TORSO} fill="#f2ede0" /><g stroke="#d9472f" strokeWidth={22} fill="none" strokeLinecap="butt"><path d="M -112 268 Q 0 300 112 268" /><path d="M -119 322 Q 0 352 119 322" /><path d="M -128 376 Q 0 408 128 376" /></g><path d={TORSO} fill="none" />
  <path d="M -92 208 L -52 206 L -44 372 L -84 372 Z M 92 208 L 52 206 L 44 372 L 84 372 Z" fill="#2f62b5" />
  <path d="M -92 366 Q 0 382 92 366 L 100 478 Q 128 486 143 500 L 150 600 Q 150 640 142 676 Q 0 706 -142 676 Q -150 640 -150 600 L -143 500 Q -128 486 -100 478 Z" fill="#3b78d6" />
  <path d="M 62 372 L 92 366 L 100 478 Q 128 486 143 500 L 150 600 Q 150 640 142 676 L 84 688 Q 96 520 62 372 Z" fill="#23509a" stroke="none" opacity={0.6} />
  <path d="M -48 420 h 96 v 82 q -48 22 -96 0 Z" fill="#336bc2" /><path d="M -14 412 v 48 M 6 408 v 52" stroke="#f6b912" strokeWidth={13} />
  <circle cx={-64} cy={392} r={13} fill="#f6b912" strokeWidth={6} /><circle cx={64} cy={392} r={13} fill="#f6b912" strokeWidth={6} />
</g>;
const T = 17;
export const Saege = <g transform="rotate(-82) scale(0.94)" {...B}>
  <path d={`M 40 -52 L 520 -20 L 520 34 ${Array.from({ length: T }, (_, i) => `L ${520 - (i + 0.5) * 480 / T} ${62 + i * 1.4} L ${520 - (i + 1) * 480 / T} ${36 + i * 1.4}`).join(" ")} Z`} fill="#dbe3ea" />
  <path d="M 70 -30 L 490 -6" stroke="#fff" strokeWidth={10} />
  <path d="M 66 -74 Q 60 0 76 84 Q 0 104 -58 62 Q -84 0 -50 -58 Q 0 -92 66 -74 Z M 22 -34 Q -6 -40 -22 -20 Q -34 10 -18 34 Q 6 46 26 36 Z" fill="#b5652c" fillRule="evenodd" />
</g>;
// 3 — любопытный сосед: красная толстовка, рюкзак, ручной фонарь
const Hoodie = <g {...B}>
  <path d={TORSO} fill="#e24a3b" /><path d="M 40 215 C 60 400 84 540 78 690 Q 116 686 142 676 Q 150 640 150 600 C 146 450 116 330 108 205 Z" fill="#a52a22" stroke="none" opacity={0.6} />
  <path d="M -128 236 Q -96 330 0 338 Q 96 330 128 236 L 108 200 L -108 200 Z" fill="#c33a2e" />
  <path d="M -30 336 q -6 50 2 84 M 30 336 q 8 44 -2 72" stroke="#fff" strokeWidth={9} fill="none" />
  <path d="M -86 646 L -58 520 Q 0 534 58 520 L 86 646 Q 0 664 -86 646 Z" fill="#cc3e31" />
  <path d="M -146 640 Q 0 670 146 640 L 142 678 Q 0 706 -142 678 Z" fill="#a52a22" />
  <path d="M -104 262 Q -120 380 -122 500 M 104 262 Q 120 380 122 500" stroke={INK} strokeWidth={46} fill="none" /><path d="M -104 262 Q -120 380 -122 500 M 104 262 Q 120 380 122 500" stroke="#2f9d8f" strokeWidth={28} fill="none" />
</g>;
export const Taschenlampe = <g transform="rotate(-24)" {...B}>
  <linearGradient id="beam"><stop offset="0" stopColor="#ffeb94" stopOpacity={0.75} /><stop offset="1" stopColor="#ffe98a" stopOpacity={0} /></linearGradient><path d="M 118 -46 L 560 -190 L 560 190 L 118 46 Z" fill="url(#beam)" stroke="none" />
  <rect x={-58} y={-24} width={128} height={48} rx={12} fill="#3b4350" /><path d="M 66 -26 L 118 -50 L 118 50 L 66 26 Z" fill="#59657a" /><ellipse cx={118} cy={0} rx={12} ry={49} fill="#fff6c4" />
</g>;
const Rucksack: React.FC = () => <g {...B}><rect x={-196} y={300} width={392} height={330} rx={74} fill="#23786d" /></g>;
type V = Partial<GuyProps> & { under?: React.ReactNode };
export const HELD: V[] = [
  { wear: Jacke, over: Seil, sleeve: ["#f6b912", "#d99a0b"], boots: ["#5b4636", "#7a604b"], hat: <Stirnlampe />, face: EMO.hope, handR: [214, 560], handL: [-96, 500] },
  { wear: Overall, sleeve: ["#f2ede0", "#d9472f"], boots: ["#6b4a2f", "#8a6442"], face: { ...EMO.calm, w: 58, kt: 15, kb: 15, yr: -12, browY: 6 }, handR: [262, 560], handL: [-150, 560], holdR: Saege },
  { wear: Hoodie, sleeve: ["#e24a3b", "#a52a22"], boots: ["#eceff2", "#cfd5db"], face: EMO.calm, handR: [262, 470], handL: [-196, 580], holdR: Taschenlampe, under: <Rucksack /> },
];
export const Held: React.FC<{ v: number; x: number; y: number; s: number; id: string; f?: number }> = ({ v, x, y, s, id, f = 0 }) => {
  const { under, ...p } = HELD[v];
  return <g>{under && <g transform={`translate(${x} ${y}) scale(${s}) translate(0 -968)`}>{under}</g>}<Guy x={x} y={y} s={s} f={f} id={id} still={!f} outfit="ancient" look="neo" plain {...p} /></g>;
};
// ── для обложки «Иглу»: замёрзший в куртке (снаружи) и он же в свитере с кружкой (внутри)
export const Pulli = <g {...B}>
  <path d={TORSO} fill="#f3e3c3" /><path d="M 40 215 C 60 400 84 540 78 690 Q 116 686 142 676 Q 150 640 150 600 C 146 450 116 330 108 205 Z" fill="#c9a871" stroke="none" opacity={0.6} />
  <g fill="none" stroke="#d9472f" strokeWidth={15}><path d="M -124 400 l 31 -28 l 31 28 l 31 -28 l 31 28 l 31 -28 l 31 28 l 31 -28 l 29 26" /></g><g fill="none" stroke="#f6b912" strokeWidth={13}><path d="M -132 456 Q 0 480 132 456 M -136 492 Q 0 516 136 492" /></g>
  <path d={TORSO} fill="none" /><path d="M -148 632 Q 0 662 148 632 L 142 678 Q 0 706 -142 678 Z" fill="#e3cd9f" />
</g>;
const Tasse = <g {...B}><path d="M 62 -26 q 58 -4 50 36 q -8 34 -58 26" fill="none" strokeWidth={20} /><path d="M -62 -58 L 66 -58 L 58 58 Q 2 74 -54 58 Z" fill="#e24a3b" /><ellipse cx={2} cy={-58} rx={64} ry={15} fill="#5b3420" /></g>;
export const Eis: React.FC = () => <g {...B}>
  <Stirnlampe on={false} />
  <path d="M -330 -196 Q -322 -300 -226 -338 Q -130 -410 10 -404 Q 170 -404 252 -322 Q 330 -280 326 -196 Q 296 -160 262 -206 Q 222 -168 186 -236 Q 140 -276 96 -250 Q 40 -290 -20 -252 Q -80 -282 -122 -240 Q -176 -178 -218 -214 Q -262 -154 -330 -196 Z" fill="#fff" />
  <path d="M -290 -210 Q -190 -330 -20 -336" fill="none" stroke="#cfe6f5" strokeWidth={16} />
</g>;
const Zapfen: React.FC = () => <g {...B}><circle cy={-30} r={294} fill="#4fb0f5" opacity={0.36} stroke="none" /><path d="M -14 82 L 14 82 L 4 140 Z" fill="#d6f1ff" strokeWidth={6} /></g>;
export const FROST: any = { ...EMO.scared, w: 40, kt: -8, kb: 12, wide: 0.7, browA: 1.5, yl: 4, yr: -4 };
export const Figur: React.FC<{ k: 0 | 1 | 2; x: number; y: number; s: number }> = ({ k, x, y, s }) => k === 0
  ? <Held v={0} x={x} y={y} s={s} id="c0" />
  : k === 1
    ? <g><Guy x={x} y={y} s={s} f={0} still id="c1" outfit="ancient" look="neo" plain {...HELD[0]} face={FROST} hat={<Eis />} mask={<Zapfen />} handR={[-64, 432]} handL={[70, 492]} over={<g fill="#fff" {...B}><path d="M -140 250 Q -96 206 -40 236 Q 20 214 64 238 Q 118 214 140 256 Q 124 330 70 312 Q 10 352 -44 316 Q -110 336 -140 250 Z" /></g>} /></g>
    : <Guy x={x} y={y} s={s} f={0} still id="c2" outfit="ancient" look="neo" plain wear={Pulli} sleeve={["#f3e3c3", "#e3cd9f"]} boots={["#5b4636", "#7a604b"]} face={{ ...EMO.happy, lid: 0.1 }} handR={[74, 470]} handL={[-66, 474]} over={<g transform="translate(4 468)">{Tasse}</g>} />;
// для обложки «Unter dem Bett»: не спит, вцепился в шкуру и косится вниз
const Decke = (() => { const n = 19, top = Array.from({ length: n }, (_, i) => { const x = -430 + i * 860 / (n - 1); return `L ${x} ${236 + Math.abs(x) * 0.12 + (i % 2) * 26}`; }).join(" ");
  return <g {...B}><path d={`M -470 330 ${top} L 480 330 Q 560 520 540 660 Q 0 730 -540 660 Q -560 520 -470 330 Z`} fill="#8c5f38" /><path d={Array.from({ length: 70 }, (_, i) => { const x = -470 + (i * 137 % 940), y = 350 + (i * 71 % 270); return `M ${x} ${y} l ${(i % 5) * 4 - 8} ${34 + i % 3 * 10}`; }).join(" ")} stroke={"#573619"} strokeWidth={9} fill="none" /><path d={Array.from({ length: 40 }, (_, i) => { const x = -450 + (i * 211 % 900), y = 340 + (i * 97 % 260); return `M ${x} ${y} l ${(i % 5) * 3 - 6} 30`; }).join(" ")} stroke="#b98a58" strokeWidth={7} fill="none" /></g>; })();
export const Wach: React.FC = () => <svg width={1400} height={1300} viewBox="0 0 1400 1300"><rect width={1400} height={1300} fill="#fff" /><g transform="translate(700 520)">
  <Guy x={0} y={968} s={1} f={0} still id="wa" outfit="ancient" look="neo" plain headOnly shadow={false} face={{ ...EMO.scared, up: -1.5, w: 30, kt: -10, kb: 20, browA: 1.6 }} />
  {Decke}{[-1, 1].map((q) => <g key={q} fill="#161616"><ellipse cx={q * 190} cy={262} rx={46} ry={34} transform={`rotate(${q * -12} ${q * 190} 262)`} /></g>)}
</g></svg>;
export const CoverFigur: React.FC<{ k: 0 | 1 | 2 }> = ({ k }) => <svg width={1400} height={1600} viewBox="0 0 1400 1600"><rect width={1400} height={1600} fill="#fff" /><Figur k={k} x={700} y={1490} s={1} /></svg>;
const BG = [["#2b3f63", "#14203a"], ["#4a3527", "#231711"], ["#1f5a63", "#0d2a31"]];
export const Blatt: React.FC = () => <svg width={2100} height={1500} viewBox="0 0 2100 1500">
  <defs>{BG.map((c, i) => <radialGradient key={i} id={"b" + i} cx={0.5} cy={0.42} r={0.75}><stop offset="0" stopColor={c[0]} /><stop offset="1" stopColor={c[1]} /></radialGradient>)}</defs>
  {[0, 1, 2].map((v) => <g key={v} transform={`translate(${v * 700} 0)`}><clipPath id={"k" + v}><rect width={700} height={1500} /></clipPath><g clipPath={`url(#k${v})`}>
    <rect width={700} height={1500} fill={`url(#b${v})`} /><rect y={1080} width={700} height={420} fill="#000" opacity={0.28} />
    <Held v={v} x={[350, 312, 335][v]} y={1130} s={0.72} id={"h" + v} />
    <Held v={v} x={350} y={1430} s={0.17} id={"m" + v} />
    <circle cx={76} cy={80} r={46} fill="#ffd60a" /><text x={76} y={101} fontSize={60} fontWeight={900} textAnchor="middle" fontFamily="DejaVu Sans" fill="#111">{v + 1}</text></g></g>)}
</svg>;
