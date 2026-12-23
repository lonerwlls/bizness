// Копьеметалка: рычаг с крючком. Бросок: шаг вперёд, замах, рука идёт вперёд, рычаг щёлкает и копьё уходит. Бросает влево.
import React from "react";
import { INK, P, cl, lerp, ss } from "../fell/rig";
import { EMO, Face, Guy } from "../kepka/guy";
import { Nayra } from "./nayra";
export const LEN = 300, DART = 960;
export const REL = 46; // кадр отрыва копья
const key = (t: number, K: [number, number][]) => { for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const [a, u] = K[i - 1], [b, v] = K[i]; return lerp(u, v, ss((t - a) / (b - a))); } return K[K.length - 1][1]; };
export const pose = (t: number) => ({ // координаты кисти в системе героя, рычаг: угол от кисти к крючку
  hx: key(t, [[0, 150], [20, 300], [36, 330], [47, -170], [60, -210], [80, -120]]), hy: key(t, [[0, 420], [20, 200], [36, 176], [42, 60], [47, 130], [60, 420], [80, 520]]),
  a: key(t, [[0, 8], [20, 2], [38, 4], [REL, -96], [54, -176], [80, -200]]), lean: key(t, [[0, 0], [22, 9], [36, 11], [48, -13], [62, -15], [84, -4]]),
  lx: key(t, [[0, -160], [20, -300], [36, -290], [50, -60], [84, -120]]), ly: key(t, [[0, 520], [20, 250], [36, 270], [50, 520], [84, 560]]),
  fl: key(t, [[0, -60], [22, -60], [36, -190]]), up: t > 22 && t < 36 ? Math.sin((t - 22) / 14 * Math.PI) * 60 : 0, heel: key(t, [[0, 0], [40, 0], [52, -34]]), turn: -0.9 });
export const Lever: React.FC = () => <g strokeLinejoin="round"><path d={`M -34 -11 L ${LEN - 26} -8 L ${LEN} -20 L ${LEN + 4} -4 L ${LEN - 6} 9 L -34 12 Q -46 0 -34 -11 Z`} fill="#8a5a30" stroke={INK} strokeWidth={8} /><path d={`M 30 -8 l 0 18 M 44 -8 l 0 18 M 58 -8 l 0 18`} stroke="#b23a26" strokeWidth={7} /><path d={`M 120 14 L 190 12 L 180 34 L 130 34 Z`} fill="#8b8d90" stroke={INK} strokeWidth={7} /></g>;
export const Dart: React.FC<{ bend?: number }> = ({ bend = 0 }) => { const d = `M 0 0 Q ${-DART / 2} ${bend} ${-DART} 0`; return <g strokeLinejoin="round" strokeLinecap="round" fill="none"><path d={d} stroke={INK} strokeWidth={21} /><path d={d} stroke="#c99a5b" strokeWidth={10} />{[-1, 1].map((q) => <path key={q} d={`M -30 ${q * 6} L -150 ${q * 6} L -120 ${q * 34} L -20 ${q * 30} Z`} fill={q > 0 ? "#efe7d6" : "#d9cfba"} stroke={INK} strokeWidth={7} />)}<path d={`M ${-DART + 14} -15 L ${-DART - 74} 0 L ${-DART + 14} 15 Z`} fill="#55595f" stroke={INK} strokeWidth={8} /><path d={`M ${-DART + 20} -14 l 0 28 M ${-DART + 34} -13 l 0 26`} stroke="#b23a26" strokeWidth={7} /></g>; };
const hook = (t: number): P => { const p = pose(t), r = p.a / 57.3; return [p.hx + Math.cos(r) * LEN, p.hy + Math.sin(r) * LEN - 14]; };
export const Thrower: React.FC<{ who: "hero" | "nayra" | "masked"; id: string; x: number; y: number; s: number; t: number; f: number; face?: Face; v?: number; hide?: boolean }> = ({ who, id, x, y, s, t, f, face = EMO.brave, v = 62, hide }) => {
  const p = pose(t), L = hook(Math.min(t, REL)), rot = (q: P): P => { const a = p.lean / 57.3, X = q[0], Y = q[1] - 640; return [X * Math.cos(a) - Y * Math.sin(a), X * Math.sin(a) + Y * Math.cos(a) + 640]; };
  const tl = Math.max(0, t - REL), fly = tl * v, dartA = t < 38 ? 5 : lerp(5, 1, cl((t - 38) / 8)) - tl * 0.16;
  const at = t <= REL ? rot(L) : (() => { const a = pose(REL).lean / 57.3, X = L[0], Y = L[1] - 640; return [X * Math.cos(a) - Y * Math.sin(a) - fly, X * Math.sin(a) + Y * Math.cos(a) + 640 + tl * tl * 0.16 - tl * 2] as P; })();
  const g = { id, x, y, s, f, face, turn: p.turn, tilt: -p.lean * 0.7, handR: [p.hx, p.hy] as P, handL: [p.lx, p.ly] as P, pose: { lean: p.lean }, feet: { l: [p.fl, p.up, p.up ? 10 : 0] as [number, number, number], r: [110, 0, p.heel] as [number, number, number] }, holdR: <g transform={`rotate(${p.a})`}><Lever /></g>, wind: -p.lean, backR: t > 36 && t < 53 };
  const FL = 960;
  return <><g transform={`translate(${x} ${y}) scale(${s}) translate(0 ${-FL})`}>{!hide && <g transform={`translate(${at[0]} ${at[1]}) rotate(${dartA})`}><Dart bend={t > 38 ? Math.sin((t - 38) * 0.9) * 40 * Math.exp(-tl / 12) : 0} /></g>}</g>
    {who === "hero" ? <Guy outfit="ancient" look="hero" {...g} /> : <Nayra masked={who === "masked"} {...g} />}</>;
};
