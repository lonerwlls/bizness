// Главы 3–8 одним куском: планы привязаны к секундам общей озвучки
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { CUTS, FPS, SRC0, SRC1, TOTAL3, CALL_AT, VOICE_END, at } from "./time";
import { PLAN3 } from "./ch3";
import { PLAN5 } from "./ch5";
import { PLAN7 } from "./ch7";
import { S } from "./kit";
const PLAN: [number, S, string][] = [...PLAN3, ...PLAN5, ...PLAN7].map(([t, C, n]) => [n === "down" ? 0 : at(t), C, n]);
export const MARKS3: Record<string, number> = { ...Object.fromEntries(PLAN.map(([t, , n]) => [n, t])), CALL: CALL_AT, VEND: VOICE_END, TOTAL: TOTAL3 };
const Voice: React.FC = () => { let from = SRC0; const c = [...CUTS.map(([t]) => t).filter((t) => t < SRC1), SRC1]; return <>{c.map((b, i) => { const a = from; from = b; return <Sequence key={i} from={at(a + 0.002)} durationInFrames={Math.max(1, Math.round((b - a) * FPS))}><Audio src={staticFile("anc/brat/voice3.mp3")} startFrom={Math.round((a - SRC0) * FPS)} /></Sequence>; })}</>; };
export const Ch3: React.FC = () => { const f = useCurrentFrame(); let i = 0; while (i + 1 < PLAN.length && f >= PLAN[i + 1][0]) i++; const [t0, C] = PLAN[i], len = (PLAN[i + 1]?.[0] ?? TOTAL3) - t0;
  return <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}><C f={f + 2871} g={f - t0} len={len} />{f < 14 && <AbsoluteFill style={{ background: "#000", opacity: 1 - f / 14 }} />}<Voice /><Audio src={staticFile("anc/brat/mix3.wav")} /></AbsoluteFill>; };
export { TOTAL3 };
