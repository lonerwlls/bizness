import React from "react";
import { Composition, registerRoot } from "remotion";
import { ExpelledSample, SAMPLE_END } from "./sample";
import { ExpelledFull, FULL_END } from "./full";

const Root: React.FC = () => (
  <>
    <Composition id="Expelled-sample" component={ExpelledSample} durationInFrames={SAMPLE_END} fps={30} width={1080} height={1920} />
    <Composition id="Expelled-full" component={ExpelledFull} durationInFrames={FULL_END} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
