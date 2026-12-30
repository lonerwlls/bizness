// Фильм «жвачка»: планы по секундам озвучки. Fin-gum1 — часть 1
import React from "react";
import { AbsoluteFill, Composition, Img, registerRoot, staticFile, useCurrentFrame } from "remotion";
import { PG1 } from "./kg1a";
import { PG2 } from "./kg1b";
import { PG3 } from "./kg2";
import { PG4 } from "./kg3";
import { PG5 } from "./kg4";
import { PG6 } from "./kg5";
import { PG7 } from "./kg6";
import { MannBlatt } from "./mann_blatt";
import { Filter } from "./welt";
const FPS = 30, E1 = 390;
const Film: React.FC = () => { const PL = [...PG1, ...PG2, ...PG3, ...PG4, ...PG5, ...PG6, ...PG7], f = useCurrentFrame(), T = f / FPS + 1e-4; let i = 0; while (i < PL.length - 1 && T >= PL[i + 1][0]) i++; const [a, C, art] = PL[i], t = T - a, d = (PL[i + 1]?.[0] ?? E1) - a, next = PL[i + 1]?.[2], r = d - t, A = 0.13;
  const w = art === "w" && t < A ? (1 - t / A) ** 2 : next === "w" && r < A * 0.8 ? -((1 - r / (A * 0.8)) ** 2) : 0, z = art === "z" && t < 0.18 ? (1 - t / 0.18) ** 2 : 0, o = next === "z" && r < 0.12 ? (1 - r / 0.12) ** 2 : 0;
  return <AbsoluteFill style={{ background: "#12163c" }}><Filter />{w !== 0 && <svg width={0} height={0} style={{ position: "absolute" }}><filter id="wisch"><feGaussianBlur stdDeviation={`${Math.abs(w) * 90 + 1} 0`} /></filter></svg>}<AbsoluteFill style={w || z || o ? { transform: `translateX(${w * 620}px) scale(${1 + Math.abs(w) * 0.75 + o * 0.6 + z * 0.35})`, filter: w ? "url(#wisch)" : `blur(${(z + o) * 9}px)` } : undefined}><C t={t} d={d} /></AbsoluteFill><Img src={staticFile("korn.png")} style={{ position: "absolute" }} /></AbsoluteFill>; };
registerRoot(() => <><Composition id="Fin-gum1" component={Film} durationInFrames={Math.round(E1 * FPS)} fps={FPS} width={1920} height={1080} /><Composition id="Fin-mann" component={MannBlatt} durationInFrames={8} fps={30} width={1920} height={1080} /></>);
