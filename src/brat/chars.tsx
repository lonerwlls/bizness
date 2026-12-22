// Персонажи на белом фоне (для ИИ-обложек): кадры 0–5
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Day, Svg } from "./ch1";
import { BeastBody } from "./kit";
import { EMO } from "../kepka/guy";
const L: any[] = [["hero", EMO.scared, true], ["woman", EMO.scared, false], ["brother", EMO.calm, false], ["brother", EMO.calm, false], ["brother", EMO.happy, false], ["hero", EMO.happy, true]];
export const Chars: React.FC = () => { const f = useCurrentFrame(); if (f === 6) return <AbsoluteFill style={{ background: "#fff" }}><AbsoluteFill style={{ filter: "brightness(1.35)" }}><Svg><g transform="translate(1020 920) scale(1.05)"><BeastBody t={6} D={260} jaw={0.5} hd={4} /></g></Svg></AbsoluteFill></AbsoluteFill>;
  const [look, face, n] = L[f]; return <AbsoluteFill style={{ background: "#fff" }}><AbsoluteFill style={{ filter: f === 3 ? "brightness(0)" : undefined }}><Svg><Day id={"c" + f} look={look} x={960} y={1030} s={0.7} f={10} sh={0} face={face} necklace={n} /></Svg></AbsoluteFill></AbsoluteFill>; };
