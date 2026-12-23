// «Der beste Jäger des Stammes zeigt nie sein Gesicht» — планы привязаны к секундам озвучки
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FPS, S } from "./w";
import { PLAN1A } from "./p1a";
import { PLAN3 } from "./p3";
import { PLAN4 } from "./p4";
import { PLAN5 } from "./p5";
import { PLAN6 } from "./p6";
import { PLAN7 } from "./p7";
import { PLAN2 } from "./p2";
import { PLAN1B, END1 } from "./p1b";
const mk = (plan: [number, S, string][], end: number, from = 0) => { const F0 = Math.round(from * FPS), T = plan.map(([t, C, n]): [number, S, string] => [Math.round(t * FPS), C, n]), total = Math.round(end * FPS);
  const C: React.FC = () => { const f = useCurrentFrame() + F0; let i = 0; while (i + 1 < T.length && f >= T[i + 1][0]) i++; const [t0, X] = T[i], len = (T[i + 1]?.[0] ?? total) - t0; return <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}><X f={f} g={f - t0} len={len} /></AbsoluteFill>; };
  return { C, total: total - F0, marks: { ...Object.fromEntries(T.map(([t, , n]) => [n, t - F0])), TOTAL: total - F0 } as Record<string, number> }; };
export const PART1 = mk([...PLAN1A, ...PLAN1B], END1);

export const T2 = mk(PLAN2, 197.55, 116.9);
export const T3 = mk(PLAN3, 303.3, 197.55);
export const T4 = mk(PLAN4, 377.75, 303.3);
export const T5 = mk(PLAN5, 454.45, 377.75);
export const T6 = mk(PLAN6, 531.7, 454.45);
export const T7 = mk(PLAN7, 588.4, 531.7);
