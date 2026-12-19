import React from "react";
import { AbsoluteFill, useCurrentFrame, Img, staticFile } from "remotion";
import { Hero, walkDist, HERO_H } from "./hero";
import { FACES, faceAt } from "./anim";

// лист: слева оригинал, рядом новый Гоша в том же размере
export const HeroCompare: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#9fd6f0" }}>
    <Img src={staticFile("anc/chars/gosha_k.png")} style={{ position: "absolute", left: 120, top: 20, height: 1040 }} />
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>
      <Hero x={1100} y={20 + 1290 * 1040 / 1376} s={(1205 * 1040 / 1376) / 330} f={f} still />
    </svg>
  </AbsoluteFill>;
};
const EM = ["neutral", "happy", "laugh", "shock", "scared", "sad", "angry", "think", "tired", "sleep"];
export const HeroEmo: React.FC = () => {
  return <AbsoluteFill style={{ background: "#9fd6f0" }}>
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>
      {EM.map((e, i) => <g key={e}><Hero x={190 + (i % 5) * 385} y={i < 5 ? 760 : 1300} s={1.9} f={40} face={FACES[e]} still shadow={false} uid={"e" + i} /></g>)}
    </svg>
  </AbsoluteFill>;
};
// живой показ: стоит, идёт, останавливается, машет, крупно эмоции
export const HeroTest: React.FC = () => {
  const f = useCurrentFrame();
  const W0 = 40, W1 = 190;
  const walking = f >= W0 && f < W1;
  const ph = Math.max(0, Math.min(f, W1) - W0) * 0.17;
  const S = 2.1;
  const x = 430 + walkDist(ph) * (330 / HERO_H) * S;
  const wave = f >= 205 && f < 285;
  const face = faceAt(f, [[0, "neutral"], [W0, "happy"], [W1, "neutral"], [205, "happy"], [222, "laugh"], [285, "happy"]], 10);
  const st = walking ? Math.min(1, (f - W0) / 8, (W1 - f) / 8) : 0;
  // крупный план эмоций
  const close = f >= 300;
  const emo = faceAt(f, [[300, "neutral"], [318, "happy"], [336, "laugh"], [354, "shock"], [372, "scared"], [390, "sad"], [408, "angry"], [426, "think"], [444, "tired"], [462, "sleep"]], 9);
  return <AbsoluteFill style={{ background: "linear-gradient(#9fd6f0, #d8f0ff 62%, #8cc46a 62%, #7ab35a)" }}>
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>
      {!close && <Hero x={x} y={930} s={S} f={f} face={face} talk={f > 222 && f < 280 ? Math.abs(Math.sin(f * 0.5)) * 0.35 : 0}
        pose={{ walk: walking ? ph : undefined, stride: st, dir: 1, handR: wave ? [340 + Math.sin(f * 0.45) * 45, -950] : undefined }} />}
      {close && <Hero x={960} y={1720} s={5.2} f={f} face={emo} />}
    </svg>
  </AbsoluteFill>;
};
