import React from "react";
import { Composition, registerRoot } from "remotion";
import { GaragePart1, P1_END } from "./part1";
import { GarageFull, FULL_END } from "./full";

const Root: React.FC = () => (
  <>
    <Composition id="Garage-full" component={GarageFull} durationInFrames={FULL_END} fps={30} width={1080} height={1920} />
    <Composition id="Garage-p1" component={GaragePart1} durationInFrames={P1_END} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
