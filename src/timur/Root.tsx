import React from "react";
import { Composition } from "remotion";
import { FPS, GolosaProof, PROOF_END } from "./golosa";
export const TimurRoot: React.FC = () => (
  <Composition id="Golosa-proof" component={GolosaProof} durationInFrames={Math.round(PROOF_END * FPS)} fps={FPS} width={1080} height={1920} />
);
