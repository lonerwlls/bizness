import React from "react";
import { Composition, registerRoot } from "remotion";
import { GrannyFull, FULL_END } from "./full";

const Root: React.FC = () => (
  <>
    <Composition id="Granny-full" component={GrannyFull} durationInFrames={FULL_END} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
