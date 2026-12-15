import React from "react";
import { Composition } from "remotion";
import { Cast } from "./cast";
export const RRRoot: React.FC = () => (<>
  <Composition id="RR-cast" component={Cast} durationInFrames={60} fps={30} width={1080} height={1920} />
  <Composition id="RR-cast-wide" component={Cast} durationInFrames={60} fps={30} width={1600} height={1100} />
</>);
