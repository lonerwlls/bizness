import React from "react";
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "remotion";
import { Guy, EMO, emoAt, walkState } from "./guy";
import { valAt } from "../anc/anim";
const Stage: React.FC<{ children: React.ReactNode; floor?: number }> = ({ children, floor = 800 }) => <AbsoluteFill style={{ background: `linear-gradient(#cfd6d8 0px, #e6e4dc ${floor}px, #b9b4a6 ${floor}px, #a39d8e 1080px)` }}>
  <svg viewBox="0 0 1920 1080" width={1920} height={1080}>{children}</svg></AbsoluteFill>;
const One: React.FC<{ outfit: "kepka" | "ancient" }> = ({ outfit }) => <Stage><Guy x={960} y={985} s={0.66} f={0} still outfit={outfit} /></Stage>;
const Emo: React.FC<{ outfit: "kepka" | "ancient" }> = ({ outfit }) => <AbsoluteFill style={{ background: "#dcdcd6" }}><svg viewBox="0 0 1920 1080">
  {Object.keys(EMO).map((e, i) => <svg key={e} x={(i % 4) * 480} y={Math.floor(i / 4) * 540} width={480} height={540}><Guy x={262} y={790} s={0.5} f={0} still face={EMO[e]} outfit={outfit} id={"e" + i} /></svg>)}</svg></AbsoluteFill>;
const Test: React.FC = () => {
  const f = useCurrentFrame();
  const S = 0.62;
  const ws = walkState(f, { t0: -20, T: 15, n: 12, from: 2150 / S, to: 960 / S });
  const wave = valAt(f, [[0, 0], [198, 1], [262, 0]], 12), hands = valAt(f, [[0, 0], [284, 1], [322, 0]], 9);
  const face = emoAt(f, [[0, "tired"], [196, "joy"], [264, "tired"], [282, "shock"], [324, "worry"], [362, "smirk"], [400, "pout"], [436, "angry"], [472, "sleep"]]);
  const hx = 168, hy = 588;
  return <Stage><Guy x={ws.x * S} y={985} s={S} f={f} face={face} walk={ws.walk} feet={ws.feet} swing={ws.swing} bob={ws.bob}
    tilt={wave * 4 + valAt(f, [[0, 0], [362, -5], [400, 0], [472, 7]], 12)} back={hands * 0.3} talk={wave > 0.9 ? Math.max(0, Math.sin(f * 0.6)) * 0.3 : 0}
    handR={wave > 0.001 || hands > 0.001 ? [hx + wave * (128 + Math.sin(f * 0.42) * 34) + hands * 72, hy - wave * 440 - hands * 470] : undefined}
    handL={hands > 0.001 ? [-hx - hands * 72, hy - hands * 470] : undefined} /></Stage>;
};
registerRoot(() => <>
  <Composition id="K-one" component={One} defaultProps={{ outfit: "kepka" as const }} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="K-old" component={One} defaultProps={{ outfit: "ancient" as const }} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="K-emo" component={Emo} defaultProps={{ outfit: "kepka" as const }} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="K-test" component={Test} durationInFrames={510} fps={30} width={1920} height={1080} />
</>);
