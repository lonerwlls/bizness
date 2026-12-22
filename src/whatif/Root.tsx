import React from "react";
import { Composition } from "remotion";
import { FPS, PROBE_END, WhatIfProbe } from "./probe";
import { P1_END, Part1, Part1Sound } from "./part1";
import { P2_END, P2_START, Part2, Part2Sound } from "./part2";
import { P3_END, P3_START, Part3, Part3Sound } from "./part3";
import { P4_END, P4_START, Part4, Part4Sound } from "./part4";
import { P5_END, P5_START, Part5, Part5Sound } from "./part5";
import { P6_END, P6_START, Part6, Part6Sound } from "./part6";
import { P7_END, P7_START, Part7, Part7Sound } from "./part7";
import { Refs } from "./oblozhka";
const Part: React.FC<{ id: string; c: React.FC; s: React.FC; d: number }> = ({ id, c, s, d }) => <>
  <Composition id={id} component={c} durationInFrames={Math.round(d * FPS)} fps={FPS} width={1920} height={1080} />
  <Composition id={id + "-sound"} component={s} durationInFrames={Math.round(d * FPS)} fps={FPS} width={320} height={180} />
</>;
export const WhatIfRoot: React.FC = () => (
  <>
    <Composition id="WhatIf-probe" component={WhatIfProbe} durationInFrames={Math.round(PROBE_END * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="WhatIf-refs" component={Refs} durationInFrames={4} fps={FPS} width={1920} height={1080} />
    <Part id="WhatIf-p1" c={Part1} s={Part1Sound} d={P1_END} />
    <Part id="WhatIf-p2" c={Part2} s={Part2Sound} d={P2_END - P2_START} />
    <Part id="WhatIf-p3" c={Part3} s={Part3Sound} d={P3_END - P3_START} />
    <Part id="WhatIf-p4" c={Part4} s={Part4Sound} d={P4_END - P4_START} />
    <Part id="WhatIf-p5" c={Part5} s={Part5Sound} d={P5_END - P5_START} />
    <Part id="WhatIf-p6" c={Part6} s={Part6Sound} d={P6_END - P6_START} />
    <Part id="WhatIf-p7" c={Part7} s={Part7Sound} d={P7_END - P7_START} />
  </>
);
