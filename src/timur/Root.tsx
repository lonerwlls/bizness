import React from "react";
import { Composition } from "remotion";
import { FPS, FULL_END, Golosa, GolosaProof, PROOF_END } from "./golosa";
import { KOMNATA_END, Komnata } from "./komnata";
export const TimurRoot: React.FC = () => (
  <>
    <Composition id="Golosa" component={Golosa} durationInFrames={Math.round(FULL_END * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Golosa-proof" component={GolosaProof} durationInFrames={Math.round(PROOF_END * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Komnata" component={Komnata} durationInFrames={Math.round(KOMNATA_END * FPS)} fps={FPS} width={1080} height={1920} />
  </>
);
