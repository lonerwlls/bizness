// Персонажи на белом фоне (для ИИ-обложек): кадры 0–3
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Day, Svg } from "./ch1";
import { EMO } from "../kepka/guy";
const L: any[] = [["hero", EMO.scared, true], ["woman", EMO.scared, false], ["brother", EMO.calm, false], ["brother", EMO.calm, false]];
export const Chars: React.FC = () => { const f = useCurrentFrame(), [look, face, n] = L[f]; return <AbsoluteFill style={{ background: "#fff" }}><AbsoluteFill style={{ filter: f === 3 ? "brightness(0)" : undefined }}><Svg><Day id={"c" + f} look={look} x={960} y={1030} s={0.78} f={10} sh={0} face={face} necklace={n} /></Svg></AbsoluteFill></AbsoluteFill>; };
