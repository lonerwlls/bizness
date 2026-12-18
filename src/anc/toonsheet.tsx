// Лист персонажей в новом стиле (как у Луаны) — для согласования.
import React from "react";
import { AbsoluteFill, useCurrentFrame, staticFile, Img } from "remotion";
import { HERO, WOMAN, ELDER, KID } from "./caveman";
import { Toon } from "./toon";
import { faceAt, FACES } from "./anim";

export const ToonSheet: React.FC = () => {
  const f = useCurrentFrame();
  const exprs = ["neutral", "happy", "laugh", "shock", "scared", "sad", "angry", "think", "sleep"] as const;
  const face = faceAt(f % (30 * exprs.length), exprs.map((e, i) => [i * 30, e] as [number, string]), 10);
  return <AbsoluteFill>
    <AbsoluteFill style={{ background: "#8fd0f5" }} /><Img src={staticFile("anc/bg/camp_k.png")} style={{ position: "absolute", width: 1920, height: 1080 }} />
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>
      <Toon x={330} y={1000} s={1.7} f={f} look={HERO} face={face} blinkOff={1} />
      <Toon x={760} y={1000} s={1.7} f={f} look={{ ...WOMAN, hair: "#b8452f", hair2: "#86301f", eye: "#3f6a3a" }} face={FACES.happy} blinkOff={5} pose={{ handR: [78, -290], handL: [-30, -110] }} />
      <Toon x={1180} y={1000} s={1.7} f={f} look={{ ...ELDER, eye: "#4a5a6a" }} face={FACES.think} blinkOff={8} gaze={-0.6} />
      <Toon x={1590} y={1000} s={1.7} f={f} look={{ ...KID, lashes: true, eye: "#2f2a6a" }} face={FACES.laugh} blinkOff={11} pose={{ armL: [2.6, 0.3], armR: [2.6, 0.3] }} />
    </svg>
  </AbsoluteFill>;
};
export const ToonFaces: React.FC = () => {
  const f = useCurrentFrame();
  const exprs = ["neutral", "happy", "laugh", "shock", "scared", "sad", "angry", "think", "sleep", "tired"] as const;
  return <AbsoluteFill style={{ background: "#bfe6f7" }}>
    <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
      {exprs.map((e, i) => <g key={e}><Toon x={190 + (i % 5) * 385} y={(i < 5 ? 560 : 1100)} s={1.25} f={f} look={HERO} face={FACES[e]} blinkOff={20 + i} still />
        <text x={190 + (i % 5) * 385} y={i < 5 ? 600 : 1070} textAnchor="middle" fontFamily="AncMont" fontWeight={800} fontSize={34} fill="#1d1b1a">{e}</text></g>)}
    </svg>
  </AbsoluteFill>;
};
