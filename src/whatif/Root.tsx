import React from "react";
import { Composition } from "remotion";
import { FPS, PROBE_END, WhatIfProbe } from "./probe";
import { P1_END, Part1, Part1Sound } from "./part1";
import { P2_END, P2_START, Part2, Part2Sound } from "./part2";
const Part: React.FC<{ id: string; c: React.FC; s: React.FC; d: number }> = ({ id, c, s, d }) => <>
  <Composition id={id} component={c} durationInFrames={Math.round(d * FPS)} fps={FPS} width={1920} height={1080} />
  <Composition id={id + "-sound"} component={s} durationInFrames={Math.round(d * FPS)} fps={FPS} width={320} height={180} />
</>;
export const WhatIfRoot: React.FC = () => (
  <>
    <Composition id="WhatIf-probe" component={WhatIfProbe} durationInFrames={Math.round(PROBE_END * FPS)} fps={FPS} width={1920} height={1080} />
    <Part id="WhatIf-p1" c={Part1} s={Part1Sound} d={P1_END} />
    <Part id="WhatIf-p2" c={Part2} s={Part2Sound} d={P2_END - P2_START} />
  </>
);
