import React from "react";
import { AbsoluteFill, Composition, Img, registerRoot, staticFile, useCurrentFrame } from "remotion";
import { Guy, EMO, emoAt, walkState } from "./guy";
import { valAt } from "../anc/anim";
const Stage: React.FC<{ children: React.ReactNode; floor?: number }> = ({ children, floor = 800 }) => <AbsoluteFill style={{ background: `linear-gradient(#cfd6d8 0px, #e6e4dc ${floor}px, #b9b4a6 ${floor}px, #a39d8e 1080px)` }}>
  <svg viewBox="0 0 1920 1080" width={1920} height={1080}>{children}</svg></AbsoluteFill>;
const One: React.FC<{ outfit: "kepka" | "ancient" }> = ({ outfit }) => <Stage><Guy x={960} y={985} s={0.66} f={0} still outfit={outfit} /></Stage>;
const Emo: React.FC<{ outfit: "kepka" | "ancient" }> = ({ outfit }) => <AbsoluteFill style={{ background: "#dcdcd6" }}><svg viewBox="0 0 1920 1080">
  {Object.keys(EMO).slice(outfit === "ancient" ? 8 : 0, outfit === "ancient" ? 16 : 8).map((e, i) => <svg key={e} x={(i % 4) * 480} y={Math.floor(i / 4) * 540} width={480} height={540}><Guy x={262} y={790} s={0.5} f={0} still face={EMO[e]} outfit={outfit} id={"e" + i} /></svg>)}</svg></AbsoluteFill>;
const Test: React.FC<{ outfit?: "kepka" | "ancient" }> = ({ outfit = "kepka" }) => {
  const f = useCurrentFrame();
  const S = 0.62;
  const ws = walkState(f, { t0: -20, T: 15, n: 12, from: 2150 / S, to: 960 / S });
  const wave = valAt(f, [[0, 0], [198, 1], [262, 0]], 12), hands = valAt(f, [[0, 0], [284, 1], [322, 0]], 9);
  const face = emoAt(f, [[0, "tired"], [196, "joy"], [264, "tired"], [282, "shock"], [324, "worry"], [362, "smirk"], [400, "pout"], [436, "angry"], [472, "sleep"]]);
  const hx = 168, hy = 588;
  return <Stage><Guy outfit={outfit} x={ws.x * S} y={985} s={S} f={f} face={face} walk={ws.walk} feet={ws.feet} swing={ws.swing} bob={ws.bob}
    tilt={wave * 4 + valAt(f, [[0, 0], [362, -5], [400, 0], [472, 7]], 12)} back={hands * 0.3} talk={wave > 0.9 ? Math.max(0, Math.sin(f * 0.6)) * 0.3 : 0}
    handR={wave > 0.001 || hands > 0.001 ? [hx + wave * (128 + Math.sin(f * 0.42) * 34) + hands * 72, hy - wave * 440 - hands * 470] : undefined}
    handL={hands > 0.001 ? [-hx - hands * 72, hy - hands * 470] : undefined} /></Stage>;
};
// тлеющая ветка и посох: рисуются от кисти
export const Ember: React.FC = () => <g strokeLinecap="round"><path d="M -14 60 Q 6 -40 -4 -170" stroke="#161616" strokeWidth={24} fill="none" /><path d="M -14 60 Q 6 -40 -4 -170" stroke="#6b4a2e" strokeWidth={11} fill="none" /><circle cx={-4} cy={-172} r={60} fill="#ff7a1e" opacity={0.16} /><circle cx={-4} cy={-172} r={34} fill="#ff8a2a" opacity={0.3} /><path d="M -4 -160 L -5 -190" stroke="#ff7a1e" strokeWidth={17} /><path d="M -4 -170 L -5 -188" stroke="#ffe08a" strokeWidth={8} /></g>;
export const Staff: React.FC = () => <g strokeLinecap="round" strokeLinejoin="round" fill="none"><path d="M 10 370 Q -10 60 6 -260 Q 10 -330 -34 -372" stroke="#161616" strokeWidth={32} /><path d="M 10 370 Q -10 60 6 -260 Q 10 -330 -34 -372" stroke="#7a5b3c" strokeWidth={16} /></g>;
const Cast: React.FC = () => <AbsoluteFill style={{ background: "linear-gradient(#cfd6d8 0px, #e6e4dc 830px, #b9b4a6 830px, #a39d8e 1080px)" }}><svg viewBox="0 0 1920 1080">
  <Guy outfit="ancient" look="elder" id="a" x={270} y={1000} s={0.6} f={0} still face={{ ...EMO.calm, lid: 0.2, kt: -5, kb: -5, browA: -0.5 }} handR={[215, 560]} holdR={<Staff />} />
  <Guy outfit="ancient" look="hero" id="b" x={760} y={1000} s={0.62} f={0} still />
  <Guy outfit="ancient" look="brother" id="c" x={1255} y={1000} s={0.67} f={0} still necklace face={{ ...EMO.calm, browA: -0.6, lid: 0.12, browY: -2 }} />
  <Guy outfit="ancient" look="teen" id="d" x={1690} y={1000} s={0.5} f={0} still face={{ ...EMO.scared, wide: 0.4, w: 34, kt: -2, kb: -2, h: 0.5 }} handR={[190, 470]} holdR={<Ember />} />
</svg></AbsoluteFill>;
// ночной свет: холодная луна со всего кадра + тёплый костёр с одной стороны (warm: где огонь, в единицах героя)
const Lit: React.FC<{ id: string; x: number; y: number; s: number; side?: 1 | -1; k?: number; children: (id: string) => React.ReactNode }> = ({ id, x, y, s, side = 1, k = 1, children }) => <g>
  <defs>
    <filter id={id + "c"} colorInterpolationFilters="sRGB" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix values=".34 .05 .02 0 0  .04 .41 .03 0 .003  .05 .07 .42 0 .012  0 0 0 1 0" /></filter>
    <filter id={id + "w"} colorInterpolationFilters="sRGB" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix values=".98 .08 0 0 .01  .05 .66 0 0 0  .02 .05 .34 0 0  0 0 0 1 0" /></filter>
    <filter id={id + "s"} x="-30%" y="-150%" width="160%" height="400%"><feGaussianBlur stdDeviation="11 5" /></filter>
    <linearGradient id={id + "g"} gradientUnits="userSpaceOnUse" x1={x - side * 330 * s} y1={y - 560 * s} x2={x + side * 330 * s} y2={y - 330 * s}><stop offset="0.18" stopColor="#000" /><stop offset="0.62" stopColor="#a8a8a8" /><stop offset="1" stopColor="#fff" /></linearGradient>
    <mask id={id + "m"} maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}><rect width={1920} height={1080} fill={`url(#${id}g)`} opacity={k} /></mask>
  </defs>
  <ellipse cx={x - side * 190 * s} cy={y + 6 * s} rx={330 * s} ry={30 * s} fill="#050608" opacity={0.6} filter={`url(#${id}s)`} />
  <ellipse cx={x} cy={y} rx={150 * s} ry={20 * s} fill="#050608" opacity={0.6} filter={`url(#${id}s)`} />
  <g filter={`url(#${id}c)`}>{children(id + "1")}</g>
  <g mask={`url(#${id}m)`}><g filter={`url(#${id}w)`}>{children(id + "2")}</g></g>
</g>;
const BgTry: React.FC<{ bg: string }> = ({ bg }) => <AbsoluteFill>
  <Img src={staticFile(bg + ".jpg")} style={{ position: "absolute", width: 1920, height: 1080 }} />
  <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>
    <Lit id="h" x={1090} y={948} s={0.36}>{(id) => <Guy outfit="ancient" id={id} x={1090} y={948} s={0.36} f={0} still shadow={false} face={EMO.alert} turn={-0.7} tilt={-3} />}</Lit>
  </svg></AbsoluteFill>;
// герой древних историй: идёт, слышит шорох, пугается, решается, зовёт, радуется
const OldTest: React.FC = () => {
  const f = useCurrentFrame(), S = 0.62;
  const w = walkState(f, { t0: -20, T: 14, n: 12, from: 2150 / S, to: 960 / S });
  const face = emoAt(f, [[0, "calm"], [172, "alert"], [226, "scared"], [276, "brave"], [330, "shout"], [366, "alert"], [398, "happy"], [452, "calm"]]);
  const fear = valAt(f, [[0, 0], [228, 1], [272, 0]], 9), call = valAt(f, [[0, 0], [326, 1], [366, 0]], 10), wave = valAt(f, [[0, 0], [402, 1], [450, 0]], 12);
  const turn = valAt(f, [[0, 0], [170, -0.8], [226, 0], [328, -0.7], [398, 0]], 10);
  const any = Math.max(fear, call, wave) > 0.001;
  return <Stage><Guy outfit="ancient" x={w.x * S} y={985} s={S} f={f} face={face} walk={w.walk} feet={w.feet} swing={w.swing} bob={w.bob} turn={turn}
    tilt={valAt(f, [[0, 0], [172, -5], [226, 2], [276, 0], [402, 4], [450, 0]], 12)} talk={call > 0.9 ? Math.abs(Math.sin(f * 0.32)) * 0.35 : 0}
    handR={any ? [168 + fear * 72 + call * 32 + wave * (128 + Math.sin(f * 0.42) * 34), 588 - fear * 470 - call * 400 - wave * 440] : undefined}
    handL={fear > 0.001 || call > 0.001 ? [-168 - fear * 72 - call * 32, 588 - fear * 470 - call * 400] : undefined} /></Stage>;
};
registerRoot(() => <>
  <Composition id="K-one" component={One} defaultProps={{ outfit: "kepka" as const }} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="K-old" component={One} defaultProps={{ outfit: "ancient" as const }} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="K-emo" component={Emo} defaultProps={{ outfit: "kepka" as const }} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="K-oldtest" component={OldTest} durationInFrames={510} fps={30} width={1920} height={1080} />
  <Composition id="K-oldemo" component={Emo} defaultProps={{ outfit: "ancient" as const }} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="K-cast" component={Cast} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="K-bg" component={BgTry} defaultProps={{ bg: "photo" }} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="K-test" component={Test} durationInFrames={510} fps={30} width={1920} height={1080} />
</>);
