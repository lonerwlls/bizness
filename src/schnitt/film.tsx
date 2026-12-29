// Фильм «иглу»: планы по секундам озвучки. Fin-iglu1 — часть 1
import React from "react";
import { AbsoluteFill, Composition, Img, registerRoot, staticFile, useCurrentFrame } from "remotion";
import { ENDE1 as E1, PLAENE as P1 } from "./p1";
import { PL2 } from "./p2";
import { PL3 } from "./p3";
import { PL4 } from "./p4";
import { PL5 } from "./p5";
import { AUS, Filter } from "./welt";
const FPS = 30;
export const START = Math.round(E1 * FPS);
const ENDE = 368.2;
const REST = [...PL2, ...PL3, ...PL4, ...PL5];
export const Film: React.FC<{ aus?: string; teil?: number }> = ({ aus = "", teil = 1 }) => { AUS.v = aus; const PLAENE = teil === 1 ? P1 : REST, ENDE1 = teil === 1 ? E1 : ENDE, f = useCurrentFrame() + (teil === 1 ? 0 : START), T = f / FPS + 1e-4; let i = 0; while (i < PLAENE.length - 1 && T >= PLAENE[i + 1][0]) i++; const [a, C, art] = PLAENE[i], t = T - a, d = (PLAENE[i + 1]?.[0] ?? ENDE1) - a, next = PLAENE[i + 1]?.[2], r = d - t, A = 0.13;
  const w = art === "w" && t < A ? (1 - t / A) ** 2 : next === "w" && r < A * 0.8 ? -((1 - r / (A * 0.8)) ** 2) : 0, z = art === "z" && t < 0.18 ? (1 - t / 0.18) ** 2 : 0, o = next === "z" && r < 0.12 ? (1 - r / 0.12) ** 2 : 0;
  return <AbsoluteFill style={{ background: "#141a55" }}><Filter />{w !== 0 && <svg width={0} height={0} style={{ position: "absolute" }}><filter id="wisch"><feGaussianBlur stdDeviation={`${Math.abs(w) * 90 + 1} 0`} /></filter></svg>}<AbsoluteFill style={w || z || o ? { transform: `translateX(${w * 620}px) scale(${1 + Math.abs(w) * 0.75 + o * 0.6 + z * 0.35})`, filter: w ? "url(#wisch)" : `blur(${(z + o) * 9}px)` } : undefined}>{!aus.includes("x") && <C t={t} d={d} />}</AbsoluteFill><Img src={staticFile("korn.png")} style={{ position: "absolute" }} /></AbsoluteFill>; };
registerRoot(() => <><Composition id="Fin-iglu1" component={Film} durationInFrames={START} fps={FPS} width={1920} height={1080} /><Composition id="Fin-iglu2" component={Film} defaultProps={{ teil: 2 }} durationInFrames={Math.round(ENDE * FPS) - START} fps={FPS} width={1920} height={1080} /></>);
