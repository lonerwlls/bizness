import React from "react";
import { Composition, registerRoot } from "remotion";
import { GrannyFull, FULL_END } from "./full";
import { GrannyLux, LUX_END } from "./lux";
import { GrannyLux2 } from "./lux2";

const Root: React.FC = () => (
  <>
    <Composition id="Granny-full" component={GrannyFull} durationInFrames={FULL_END} fps={30} width={1080} height={1920} />
    <Composition id="Granny-lux2" component={GrannyLux2} durationInFrames={LUX_END} fps={30} width={1080} height={1920} />
    <Composition id="Granny-lux" component={GrannyLux} durationInFrames={LUX_END} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
