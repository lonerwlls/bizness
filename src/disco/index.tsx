import React from "react";
import { Composition, registerRoot } from "remotion";
import { DiscoSample, SAMPLE_END } from "./sample";
import { DiscoFull, FULL_END } from "./full";

const Root: React.FC = () => (
  <>
    <Composition id="Disco-sample" component={DiscoSample} durationInFrames={SAMPLE_END} fps={30} width={1080} height={1920} />
    <Composition id="Disco-full" component={DiscoFull} durationInFrames={FULL_END} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
