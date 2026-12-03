import React from "react";
import { Composition, registerRoot } from "remotion";
import { GaragePart1, P1_END } from "./part1";

const Root: React.FC = () => (
  <>
    <Composition id="Garage-p1" component={GaragePart1} durationInFrames={P1_END} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
