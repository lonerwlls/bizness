import React from "react";
import { Composition, registerRoot } from "remotion";
import { BliniFull, FULL_END } from "./full";

const Root: React.FC = () => (
  <Composition id="Blini-full" component={BliniFull} durationInFrames={FULL_END} fps={30} width={1080} height={1920} />
);
registerRoot(Root);
