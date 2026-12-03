import React from "react";
import { AbsoluteFill, Composition, registerRoot } from "remotion";
import { GrannyBody, BoyBody, GrandpaBody, Figure, GRANNY_FOOT, BOY_FOOT, GRANDPA_FOOT } from "./Bodies";

const Sheet: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(#5a4a3a, #2a2018)" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1350, bottom: 0, background: "#3a2a1c" }} />
    <Figure x={250} y={1300} s={0.2} footY={GRANDPA_FOOT}><GrandpaBody u="d1" frame={0} /></Figure>
    <Figure x={760} y={1300} s={0.2} footY={GRANDPA_FOOT}><GrandpaBody u="d2" frame={0} sit={1} /></Figure>
    <Figure x={250} y={1880} s={0.2} footY={BOY_FOOT}><BoyBody u="b1" frame={0} /></Figure>
    <Figure x={560} y={1880} s={0.2} footY={BOY_FOOT}><BoyBody u="b2" frame={0} sit={1} /></Figure>
    <Figure x={880} y={1880} s={0.2} footY={GRANNY_FOOT}><GrannyBody u="g3" frame={0} sit={0.5} handL={[-200, 2600]} /></Figure>
  </AbsoluteFill>
);
const Root: React.FC = () => <Composition id="Body-sheet" component={Sheet} durationInFrames={1} fps={30} width={1080} height={1920} />;
registerRoot(Root);
