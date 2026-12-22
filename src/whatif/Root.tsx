import React from "react";
import { Composition } from "remotion";
import { FPS, PROBE_END, WhatIfProbe } from "./probe";
import { P1_END, Part1, Part1Sound } from "./part1";
export const WhatIfRoot: React.FC = () => (
  <>
    <Composition id="WhatIf-probe" component={WhatIfProbe} durationInFrames={Math.round(PROBE_END * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="WhatIf-p1" component={Part1} durationInFrames={Math.round(P1_END * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="WhatIf-p1-sound" component={Part1Sound} durationInFrames={Math.round(P1_END * FPS)} fps={FPS} width={320} height={180} />
  </>
);
