import React from "react";
import { Composition } from "remotion";
import { FPS, PROBE_END, WhatIfProbe } from "./probe";
export const WhatIfRoot: React.FC = () => (
  <>
    <Composition id="WhatIf-probe" component={WhatIfProbe} durationInFrames={Math.round(PROBE_END * FPS)} fps={FPS} width={1920} height={1080} />
  </>
);
