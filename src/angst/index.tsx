import React from "react";
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "remotion";
import { HR, HW, Hyena, LR, LW, Lioness, ST } from "./beasts";
import { MW, Mammoth } from "./mammoth";
import { Test } from "./test";
const P = { fps: 30, width: 1920, height: 1080 };
const Sheet: React.FC = () => { const f = useCurrentFrame(); return <AbsoluteFill style={{ background: "#fff" }}><svg viewBox="0 0 1920 1080">
  {f === 0 ? <><Lioness id="a" x={560} y={520} s={0.62} t={0} f={10} head={0.35} scar /><Lioness id="b" x={1430} y={520} s={0.62} t={0} f={10} head={-0.05} jaw={1} ears={0.9} crouch={0.55} scar tail={-0.4} /><Lioness id="c" x={560} y={1040} s={0.62} t={12} f={10} g={LW} scar /><Lioness id="d" x={1430} y={1040} s={0.62} t={7} f={10} g={LR} /></>
    : f === 2 ? <><Mammoth id="a" x={560} y={1000} s={0.8} t={0} f={10} g={ST} /><Mammoth id="b" x={1500} y={1000} s={0.72} t={20} f={40} g={MW} trunk={0.8} head={0.5} /></> : <><Hyena id="a" x={560} y={520} s={0.62} t={0} f={10} head={0.35} /><Hyena id="b" x={1430} y={520} s={0.62} t={0} f={10} head={-0.1} jaw={1} ears={0.5} crouch={0.2} /><Hyena id="c" x={560} y={1040} s={0.62} t={12} f={10} g={HW} /><Hyena id="d" x={1430} y={1040} s={0.62} t={7} f={10} g={HR} /></>}</svg></AbsoluteFill>; };
registerRoot(() => <><Composition id="Fin-beasts" component={Sheet} durationInFrames={3} {...P} /><Composition id="Fin-angsttest" component={Test} durationInFrames={674} {...P} /></>);
