import React from "react";
import { Composition, registerRoot } from "remotion";
import { SantaShort, SANTA_FRAMES } from "./santa";
import { SwagShort, SWAG_FRAMES } from "./swag";

const Root: React.FC = () => (
  <>
    <Composition id="Santa" component={SantaShort} durationInFrames={SANTA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Swag" component={SwagShort} durationInFrames={SWAG_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
