// «Dein Stamm hält dich für tot» — планы привязаны к секундам озвучки
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { S } from "./w";
import { PLAN1A } from "./p1a";
import { PLAN1B, END1 } from "./p1b";
import { PLAN2, END2 } from "./p2";
import { PLAN3, END3 } from "./p3";
import { PLAN4, END4 } from "./p4";
import { PLAN5, END5 } from "./p5";
const FPS = 30;
const mk = (plan: [number, S, string][], end: number, from = 0) => { const F0 = Math.round(from * FPS), T = plan.map(([t, C, n]): [number, S, string] => [Math.round(t * FPS), C, n]), total = Math.round(end * FPS);
  const C: React.FC = () => { const f = useCurrentFrame() + F0; let i = 0; while (i + 1 < T.length && f >= T[i + 1][0]) i++; const [t0, X] = T[i], len = (T[i + 1]?.[0] ?? total) - t0; return <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}><X f={f} g={f - t0} len={len} /></AbsoluteFill>; };
  return { C, total: total - F0, marks: { ...Object.fromEntries(T.map(([t, , n]) => [n, t - F0])), TOTAL: total - F0 } as Record<string, number> }; };
export const PART1 = mk([...PLAN1A, ...PLAN1B], END1);
export const PART2 = mk(PLAN2, END2, 117.1);
export const PART3 = mk(PLAN3, END3, END2);
export const PART4 = mk(PLAN4, END4, END3);
export const PART5 = mk(PLAN5, END5, END4);
