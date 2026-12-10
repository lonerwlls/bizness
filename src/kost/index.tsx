import React from "react";
import { Composition, registerRoot } from "remotion";
import { Sheet } from "./sheet";
import { KostFull, FULL_END } from "./full";
const Root: React.FC = () => (
  <>
    <Composition id="Kost-full" component={KostFull} durationInFrames={FULL_END} fps={30} width={1080} height={1920} />
    <Composition id="Kost-sheet" component={Sheet} durationInFrames={30} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
