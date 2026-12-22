// «Was trugen Steinzeitfrauen WIRKLICH unter dem Fell?» — планы привязаны к секундам озвучки. Звук добавляется отдельно (scripts/fell_sound.py)
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FPS, S } from "./w";
import { PLAN1A } from "./p1a";
import { PLAN1B, END1 } from "./p1b";
const mk = (plan: [number, S, string][], end: number) => { const T = plan.map(([t, C, n]): [number, S, string] => [Math.round(t * FPS), C, n]), total = Math.round(end * FPS);
  const C: React.FC = () => { const f = useCurrentFrame(); let i = 0; while (i + 1 < T.length && f >= T[i + 1][0]) i++; const [t0, X] = T[i], len = (T[i + 1]?.[0] ?? total) - t0; return <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}><X f={f} g={f - t0} len={len} /></AbsoluteFill>; };
  return { C, total, marks: { ...Object.fromEntries(T.map(([t, , n]) => [n, t])), TOTAL: total } as Record<string, number> }; };
export const PART1 = mk([...PLAN1A, ...PLAN1B], END1);
