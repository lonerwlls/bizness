// набор вертикальных Shorts: камера по точкам, фон, номер пункта, надпись, шторка
import React from "react";
import { K } from "./oma";
import { V } from "./oma_neu";
import { G } from "./neu";
import { Pt, lerp, rn } from "./tusche";
import { S, cl } from "./welt";
export const MINT = "#7CF5D0", KANT = "#f0e2c4", VIO = "#b48adf";
export type P = { T: number };
export const Tx: React.FC<{ x: number; y: number; s: number; f?: string; a?: "start" | "middle" | "end"; r?: number; k?: boolean; o?: number; children: React.ReactNode }> = ({ x, y, s, f = "#fff6ea", a = "middle", r = 0, k, o, children }) => <text transform={`translate(${x} ${y}) rotate(${r})`} textAnchor={a} fontFamily="Mo, Arial" fontWeight={900} fontSize={s} fill={f} opacity={o} stroke={k ? K : undefined} strokeWidth={k ? s * 0.2 : undefined} paintOrder="stroke" strokeLinejoin="round">{children}</text>;
/** камера: [[время, центр x, центр y, увеличение, наклон], …]; центр мира (540, 860) */
export const Kam9: React.FC<{ t: number; w: number[][]; children: React.ReactNode }> = ({ t, w, children }) => { let i = 0; while (i < w.length - 2 && t > w[i + 1][0]) i++; const a = w[i], b = w[Math.min(i + 1, w.length - 1)], u = S(t, a[0], Math.max(b[0], a[0] + 0.01)), q = [1, 2, 3, 4].map((j) => lerp(a[j], b[j], u)); return <g transform={`translate(540 860) rotate(${q[3]}) scale(${q[2]}) translate(${-q[0]} ${-q[1]})`}>{children}</g>; };
export const Hg: React.FC<{ id: string; c: string[]; y?: number; h?: number }> = ({ id, c, y = -900, h = 3700 }) => <g><defs><G id={id} c={c} /></defs><rect x={-1200} y={y} width={3500} height={h} fill={`url(#${id})`} /></g>;
export const Nr: React.FC<{ T: number; a: number; n: number; x?: number; y?: number; b?: number }> = ({ T, a, n, x = 170, y = 330, b = 99 }) => { const u = S(T, a, a + 0.22); return <g transform={`translate(${x} ${y}) scale(${u * (1 + 0.25 * (1 - S(T, a + 0.2, a + 0.45)))}) rotate(${-8 + 3 * (1 - u) * 20})`} opacity={1 - S(T, b, b + 0.5)}><circle r={104} fill={MINT} stroke={K} strokeWidth={14} /><Tx x={0} y={56} s={156} f="#1c1822">{n}</Tx></g>; };
export const Schild: React.FC<{ x: number; y: number; s?: number; r?: number; f?: string; c?: string; b?: number; o?: number; children: string }> = ({ x, y, s = 1, r = -3, f = "#fbf0dc", c = "#2a2430", b, o = 1, children }) => { const w = (b ?? children.length * 41 + 80) / 2; return <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={cl(o)}><V f={f} w={10} p={[[-w, -62, 10], [w, -62, 10], [w, 62, 10], [-w, 62, 10]] as Pt[]} /><Tx x={0} y={21} s={60} f={c}>{children}</Tx></g>; };
export const auf = (T: number, a: number, d = 0.25) => { const u = S(T, a, a + d); return u * (1 + 0.18 * Math.sin(Math.PI * cl((T - a) / (d * 1.8)))); };
/** брызги из точки в момент a */
export const Spr: React.FC<{ T: number; a: number; x: number; y: number; n?: number; r?: number; d?: number; f?: string; sd?: number; g?: number }> = ({ T, a, x, y, n = 22, r = 500, d = 0.9, f = "#cfeeff", sd = 1, g = 700 }) => { const u = (T - a) / d; return u <= 0 || u >= 1 ? null : <g>{Array.from({ length: n }, (_, i) => { const w = -Math.PI * (0.12 + 0.76 * rn(i, sd)), v = r * (0.5 + rn(i, sd + 2)); return <path key={i} d="M0 -26 q-20 30 0 42 q20 -12 0 -42Z" transform={`translate(${x + Math.cos(w) * v * u} ${y + Math.sin(w) * v * u * 1.4 + g * u * u}) scale(${0.6 + rn(i, sd + 4)})`} fill={f} stroke={K} strokeWidth={5} opacity={1 - S(u, 0.6, 1)} />; })}</g>; };
/** сцена, которой время даётся абсолютное */
export const abs = (a: number, C: React.FC<P>): React.FC<{ t: number }> => ({ t }) => <C T={t + a} />;
/** длинные числа словами показываем в субтитрах цифрами */
export const ZAHL = (W: any[], m: Record<string, string>) => W.map((x) => (m[x.w] ? { ...x, w: m[x.w] } : x));
