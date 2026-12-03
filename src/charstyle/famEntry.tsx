import React from "react";
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "remotion";
import { GrannyPortrait, BoyPortrait, PortraitBG } from "./Family";
import { GrandpaPortrait } from "./Grandpa";

const Grain: React.FC = () => (
  <AbsoluteFill style={{ opacity: 0.1, mixBlendMode: "overlay" }}>
    <svg width={1080} height={1920}><filter id="fg"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} /></filter><rect width={1080} height={1920} filter="url(#fg)" /></svg>
  </AbsoluteFill>
);
const Vig: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 45%, rgba(0,0,0,0) 45%, rgba(4,3,2,0.7) 100%)" }} />;
const G: React.FC = () => { const f = useCurrentFrame(); return <AbsoluteFill><PortraitBG /><GrannyPortrait frame={f} /><Grain /><Vig /></AbsoluteFill>; };
const B: React.FC = () => { const f = useCurrentFrame(); return <AbsoluteFill><PortraitBG hue="#5a4a2a" /><BoyPortrait frame={f} /><Grain /><Vig /></AbsoluteFill>; };
const D: React.FC = () => { const f = useCurrentFrame(); return <AbsoluteFill><PortraitBG hue="#4a4a3a" /><GrandpaPortrait frame={f} /><Grain /><Vig /></AbsoluteFill>; };
const Root: React.FC = () => (
  <>
    <Composition id="Fam-granny" component={G} durationInFrames={30} fps={30} width={1080} height={1920} />
    <Composition id="Fam-grandpa" component={D} durationInFrames={30} fps={30} width={1080} height={1920} />
    <Composition id="Fam-boy" component={B} durationInFrames={30} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
